"""A stand-in mail relay for the tests of the notes by mail (spec 2026-11-30 AI in the room, phase 4): asyncio streams speaking enough of
SMTP (RFC 5321) for smtplib, with STARTTLS (RFC 3207) and implicit TLS under a certificate the test makes, AUTH PLAIN and LOGIN, and
able to misbehave. No real relay and no real mailbox is ever used.

`misbehave` is a set of:

    "refuse_login"      535 to every sign-in
    "refuse_recipient"  550 to RCPT TO
    "later_recipient"   450 to RCPT TO (a refusal that may pass)
    "drop"              the connection closed after RCPT TO, before DATA
    "no_starttls"       STARTTLS not offered in the EHLO answer
    "busy"              421 at the greeting, and the connection closed

Every message handed over is kept in `received`: {"mail_from", "rcpt_to", "data", "tls", "user"}; every connection in `connections`.
"""

import asyncio
import base64
import datetime
import ipaddress
import ssl
from pathlib import Path
from typing import Any, Dict, List, Optional, Set

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID

NAMES = ("mail.example.org", "smtp.example.com", "localhost")
USER, PASSWORD = "rooms@example.org", "correct horse battery staple"


def certificates(folder: Path, names=NAMES) -> Dict[str, Path]:
    """A test authority and a relay's certificate from it for NAMES and 127.0.0.1, written into `folder`: {"authority", "cert", "key"}."""
    now = datetime.datetime.now(datetime.timezone.utc)
    ca_key = ec.generate_private_key(ec.SECP256R1())
    ca_name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Croom test mail authority")])
    ca = (x509.CertificateBuilder().subject_name(ca_name).issuer_name(ca_name).public_key(ca_key.public_key())
          .serial_number(x509.random_serial_number()).not_valid_before(now - datetime.timedelta(hours=1))
          .not_valid_after(now + datetime.timedelta(days=2)).add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
          .add_extension(x509.KeyUsage(digital_signature=True, key_cert_sign=True, crl_sign=True, content_commitment=False,
                                       key_encipherment=False, data_encipherment=False, key_agreement=False, encipher_only=False,
                                       decipher_only=False), critical=True)
          .sign(ca_key, hashes.SHA256()))
    key = ec.generate_private_key(ec.SECP256R1())
    dns = [x509.DNSName(n) for n in names] + [x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]
    cert = (x509.CertificateBuilder().subject_name(x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, names[0])])).issuer_name(ca_name)
            .public_key(key.public_key()).serial_number(x509.random_serial_number()).not_valid_before(now - datetime.timedelta(hours=1))
            .not_valid_after(now + datetime.timedelta(days=2)).add_extension(x509.SubjectAlternativeName(dns), critical=False)
            .add_extension(x509.ExtendedKeyUsage([x509.oid.ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
            .sign(ca_key, hashes.SHA256()))
    paths = {"authority": folder / "authority.pem", "cert": folder / "relay.pem", "key": folder / "relay-key.pem"}
    paths["authority"].write_bytes(ca.public_bytes(serialization.Encoding.PEM))
    paths["cert"].write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    paths["key"].write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                                               serialization.NoEncryption()))
    return paths


class Relay:
    def __init__(self, paths: Dict[str, Path], implicit: bool = False, misbehave: Optional[Set[str]] = None):
        self.context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
        self.context.load_cert_chain(paths["cert"], paths["key"])
        self.implicit = implicit
        self.misbehave = set(misbehave or ())
        self.received: List[Dict[str, Any]] = []
        self.connections = 0
        self.port = 0
        self._server = None

    async def start(self) -> int:
        self._server = await asyncio.start_server(self._client, "127.0.0.1", 0, ssl=self.context if self.implicit else None)
        self.port = self._server.sockets[0].getsockname()[1]
        return self.port

    async def close(self):
        if self._server is not None:
            self._server.close()
            await self._server.wait_closed()

    async def _client(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
        self.connections += 1
        tls, user = self.implicit, None
        envelope: Dict[str, Any] = {"mail_from": None, "rcpt_to": []}

        async def say(line: str):
            writer.write((line + "\r\n").encode())
            await writer.drain()

        try:
            if "busy" in self.misbehave:
                await say("421 4.3.2 mail.example.org busy, try later")
                return
            await say("220 mail.example.org ESMTP stand-in")
            while True:
                raw = await reader.readline()
                if not raw:
                    return
                line = raw.decode("utf-8", "replace").rstrip("\r\n")
                verb = line.split(" ", 1)[0].upper()
                if verb in ("EHLO", "HELO"):
                    lines = ["mail.example.org", "8BITMIME", "SMTPUTF8", "SIZE 10485760"]
                    if not tls and "no_starttls" not in self.misbehave:
                        lines.append("STARTTLS")
                    if tls or "no_starttls" in self.misbehave:
                        lines.append("AUTH PLAIN LOGIN")
                    for n, text in enumerate(lines):
                        await say(("250 " if n == len(lines) - 1 else "250-") + text)
                elif verb == "STARTTLS":
                    if tls or "no_starttls" in self.misbehave:
                        await say("502 5.5.1 not here")
                        continue
                    await say("220 2.0.0 go ahead")
                    await writer.start_tls(self.context)
                    tls, user, envelope = True, None, {"mail_from": None, "rcpt_to": []}
                elif verb == "AUTH":
                    parts = line.split(" ")
                    if parts[1].upper() == "PLAIN":
                        blob = parts[2] if len(parts) > 2 else None
                        if blob is None:
                            await say("334 ")
                            blob = (await reader.readline()).decode().strip()
                        _, name, secret = base64.b64decode(blob).decode().split("\0")
                    else:
                        await say("334 " + base64.b64encode(b"Username:").decode())
                        name = base64.b64decode((await reader.readline()).strip()).decode()
                        await say("334 " + base64.b64encode(b"Password:").decode())
                        secret = base64.b64decode((await reader.readline()).strip()).decode()
                    if "refuse_login" in self.misbehave or (name, secret) != (USER, PASSWORD):
                        await say("535 5.7.8 Authentication credentials invalid")
                    else:
                        user = name
                        await say("235 2.7.0 Authentication successful")
                elif verb == "MAIL":
                    envelope = {"mail_from": line.split(":", 1)[1].split()[0].strip("<>"), "rcpt_to": []}
                    await say("250 2.1.0 OK")
                elif verb == "RCPT":
                    if "refuse_recipient" in self.misbehave:
                        await say("550 5.1.1 no such mailbox here")
                        continue
                    if "later_recipient" in self.misbehave:
                        await say("450 4.2.1 mailbox busy, try later")
                        continue
                    envelope["rcpt_to"].append(line.split(":", 1)[1].strip().strip("<>"))
                    if "drop" in self.misbehave:
                        writer.close()
                        return
                    await say("250 2.1.5 OK")
                elif verb == "DATA":
                    await say("354 End data with <CR><LF>.<CR><LF>")
                    data = []
                    while True:
                        chunk = await reader.readline()
                        if chunk in (b".\r\n", b".\n", b""):
                            break
                        data.append(chunk[1:] if chunk.startswith(b"..") else chunk)
                    self.received.append({**envelope, "data": b"".join(data), "tls": tls, "user": user})
                    await say("250 2.0.0 queued")
                elif verb in ("RSET", "NOOP"):
                    await say("250 2.0.0 OK")
                elif verb == "QUIT":
                    await say("221 2.0.0 bye")
                    return
                else:
                    await say("502 5.5.2 command not recognized")
        except (ConnectionError, ssl.SSLError, asyncio.IncompleteReadError):
            return
        finally:
            try:
                writer.close()
            except Exception:  # noqa: BLE001
                pass
