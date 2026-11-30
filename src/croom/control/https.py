"""
The room's HTTPS (spec 2026-11-29 HTTPS on the room's pages): the authority and the certificate as files in the data directory, the
look that keeps the certificate right, and the TLS context the listener serves with.

The folder (`https/` in the data directory, mode 700) holds `authority-key.pem` and `server-key.pem` (mode 600 from their first
byte), `authority.pem` and `server.pem`. A room with none of them makes them; a room whose authority cannot be read makes nothing by
itself, because a new authority ends every screen's trust: it says so, and **Make a new authority** in Settings is a person's choice.
The server's certificate is the room's to replace whenever it likes, and it does: when 30 days or fewer are left, when one of the
device's names is missing from it, or when it is not the authority's.

Nothing here raises but HttpsProblem, in words for the Settings page and the log, and the keys never leave this module but as the
files and the context.
"""

import logging
import os
import re
import socket
import ssl
import tempfile
import threading
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

from croom.control import authority
from croom.control.addresses import own_addresses

logger = logging.getLogger(__name__)

DEFAULT_PORT = 8443
RENEW_BEFORE = timedelta(days=30)        # the certificate is replaced once this little of it is left
AUTHORITY_WARN = timedelta(days=90)      # the check warns once this little of the authority is left
LOOK_S = 60.0                            # how often the room looks at its certificate and its addresses
AUTHORITY_KEY, AUTHORITY_CERT = "authority-key.pem", "authority.pem"
SERVER_KEY, SERVER_CERT = "server-key.pem", "server.pem"
HOST_LABEL = re.compile(r"^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", re.IGNORECASE)
ALWAYS = ("127.0.0.1", "localhost")      # the room device itself: the check connects there


class HttpsProblem(Exception):
    """Why the room has no HTTPS, in words."""


def room_names(own: Callable[[], List[str]] = own_addresses, hostname: Optional[str] = None) -> List[str]:
    """The names a person can reach this device by, for its certificate: its addresses (the default route's first), its `.local`
    name, and the device itself."""
    names = list(own())
    label = (hostname if hostname is not None else socket.gethostname()).split(".")[0].lower()
    if HOST_LABEL.match(label):
        names.append(f"{label}.local")
    return names + list(ALWAYS)


def _now() -> datetime:
    return datetime.now(timezone.utc)


class RoomHttps:
    """
    Args:
        folder: where the four files are kept (the data directory's `https/`).
        names: the device's names now (room_names unless a test stands in for it).
        now: the time (UTC) unless a test stands in for it.
        hostname: what the authority is named after (the machine's own unless a test says).
    """

    def __init__(self, folder, names: Callable[[], List[str]] = room_names, now: Callable[[], datetime] = _now,
                 hostname: Optional[str] = None):
        self._folder = Path(folder)
        self._names = names
        self._now = now
        self._hostname = hostname
        self._context: Optional[ssl.SSLContext] = None
        self._loaded: Optional[bytes] = None      # the certificate the context serves now
        self._problem: Optional[str] = None
        self._left_out: List[str] = []
        # One at a time: the look every minute and Settings' new authority run off the loop, each in a thread of its own, and a
        # certificate and its key are two files. Whoever writes them, or loads them, has all four to itself meanwhile.
        self._lock = threading.RLock()

    @property
    def folder(self) -> Path:
        return self._folder

    @property
    def authority_file(self) -> Path:
        return self._folder / AUTHORITY_CERT

    @property
    def problem(self) -> Optional[str]:
        """Why the last ensure() could not give the room a certificate; None when it could."""
        return self._problem

    # --- the files

    def _read(self, name: str) -> Optional[bytes]:
        """A file's bytes, or None when there is none. HttpsProblem when it is there and cannot be read."""
        try:
            return (self._folder / name).read_bytes()
        except FileNotFoundError:
            return None
        except OSError as e:
            raise HttpsProblem(f"{self._folder / name} cannot be read: {e.strerror or e}") from e

    def _write(self, name: str, content: bytes) -> None:
        """Write one file atomically, mode 600 from its first byte, on the disk before it takes its name."""
        try:
            self._folder.mkdir(parents=True, exist_ok=True)
            os.chmod(self._folder, 0o700)
            fd, temp = tempfile.mkstemp(dir=str(self._folder), prefix=f".{name}-")   # mkstemp makes it 600
        except OSError as e:
            raise HttpsProblem(f"{self._folder} cannot be written: {e.strerror or e}") from e
        try:
            with os.fdopen(fd, "wb") as handle:
                handle.write(content)
                handle.flush()
                os.fsync(handle.fileno())
            os.replace(temp, self._folder / name)
        except OSError as e:
            try:
                os.unlink(temp)
            except OSError:
                pass
            raise HttpsProblem(f"{self._folder / name} cannot be written: {e.strerror or e}") from e

    # --- the authority

    def _authority(self, make: bool) -> tuple:
        """(the authority's key, its certificate), PEM. With neither file, or with a key whose certificate was never written (the
        power went between the two), a new authority is made when `make`. Anything else that is wrong is a problem for a person:
        the room does not replace an authority that screens may trust."""
        key, cert = self._read(AUTHORITY_KEY), self._read(AUTHORITY_CERT)
        if cert is None:
            if not make:
                raise HttpsProblem("This room has no authority yet")
            return self._new_authority()
        if key is None:
            raise HttpsProblem(f"The authority's key is missing from {self._folder}: make a new authority (Settings, then Security)")
        try:
            if not authority.key_matches(key, cert):
                raise authority.AuthorityError("the key is not the certificate's")
            authority.describe(cert)
        except authority.AuthorityError as e:
            raise HttpsProblem(f"The authority in {self._folder} cannot be used ({e}): make a new authority (Settings, then Security)") from e
        return key, cert

    def _new_authority(self) -> tuple:
        key, cert = authority.make_authority(self._hostname if self._hostname is not None else socket.gethostname(), self._now())
        # The certificate last: an authority whose key is there without it was never shown to anyone, and is made again
        try:
            (self._folder / AUTHORITY_CERT).unlink(missing_ok=True)
        except OSError as e:
            raise HttpsProblem(f"{self._folder} cannot be written: {e.strerror or e}") from e
        self._write(AUTHORITY_KEY, key)
        self._write(AUTHORITY_CERT, cert)
        logger.info(f"Made this room's certificate authority: {authority.fingerprint(cert)}")
        return key, cert

    # --- the certificate

    def _due(self, cert: Optional[bytes], key: Optional[bytes], authority_cert: bytes, wanted: List[str]) -> Optional[str]:
        """Why the server's certificate must be made again, or None when it is good as it is."""
        if cert is None or key is None:
            return "there is none"
        try:
            if not authority.key_matches(key, cert):
                return "its key is not its own"
            if not authority.belongs(cert, authority_cert):
                return "it is not this authority's"
            about = authority.describe(cert)
        except authority.AuthorityError as e:
            return f"it cannot be read ({e})"
        now = self._now()
        if about["until"] - now <= RENEW_BEFORE:
            return f"it ends on {about['until']:%Y-%m-%d}"
        if about["from"] > now:
            return "it is not valid yet by this device's clock"
        missing = [name for name in wanted if name not in about["names"]]
        if missing:
            return f"it does not name {', '.join(missing)}"
        return None

    def ensure(self, new_authority: bool = False) -> bool:
        """Make what is missing and replace what is due. True when the certificate on the disk is another than the one the context
        serves (reload() then puts it in). HttpsProblem, kept as `problem`, when the room cannot have a certificate now.

        `new_authority` makes a new authority first, whatever the state of the one there is (Settings › Security)."""
        with self._lock:
            return self._ensure(new_authority)

    def _ensure(self, new_authority: bool) -> bool:
        try:
            authority_key, authority_cert = self._new_authority() if new_authority else self._authority(make=True)
            try:
                found = list(self._names())
            except Exception as e:  # noqa: BLE001 - a device whose addresses cannot be read still serves the names it has
                logger.warning(f"Could not read this device's names for its certificate: {type(e).__name__}: {e}")
                found = list(ALWAYS)
            wanted, self._left_out = authority.split_names(found)
            cert, key = self._read(SERVER_CERT), self._read(SERVER_KEY)
            why = self._due(cert, key, authority_cert, wanted)
            if why is not None:
                try:
                    key, cert = authority.issue(authority_key, authority_cert, wanted, self._now())
                except authority.AuthorityError as e:
                    raise HttpsProblem(f"The room's certificate could not be made: {e}") from e
                self._write(SERVER_KEY, key)
                self._write(SERVER_CERT, cert)
                logger.info(f"Made the room's HTTPS certificate ({why}): for {', '.join(wanted)}")
        except HttpsProblem as e:
            self._problem = str(e)
            raise
        self._problem = None
        return cert != self._loaded

    def context(self) -> ssl.SSLContext:
        """The listener's TLS context, serving the certificate on the disk. One context for the life of the listener: reload() puts
        a new certificate into it, and the connections that open after that get it."""
        if self._context is None:
            context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            context.minimum_version = ssl.TLSVersion.TLSv1_2
            self._context = context
        self.reload()
        return self._context

    def reload(self) -> None:
        """Put the certificate on the disk into the context. Called on the listener's own thread, never beside a handshake."""
        if self._context is None:
            return
        with self._lock:
            cert = self._read(SERVER_CERT)
            if cert is None:
                raise HttpsProblem("The room has no certificate yet")
            try:
                self._context.load_cert_chain(str(self._folder / SERVER_CERT), str(self._folder / SERVER_KEY))
            except (ssl.SSLError, OSError) as e:
                raise HttpsProblem(f"The room's certificate in {self._folder} cannot be loaded: {e}") from e
            self._loaded = cert

    # --- what the pages and the check say

    def authority_pem(self) -> Optional[bytes]:
        """The authority's certificate (never its key), or None while there is none that can be read."""
        try:
            cert = self._read(AUTHORITY_CERT)
            if cert is not None:
                authority.describe(cert)
            return cert
        except (HttpsProblem, authority.AuthorityError):
            return None

    def status(self) -> Dict[str, Any]:
        """What the room can say of its HTTPS without a secret: {"fingerprint", "authority_until", "certificate_until", "names",
        "left_out", "problem"}; the dates are ISO, None where there is nothing to read."""
        answer: Dict[str, Any] = {"fingerprint": None, "authority_until": None, "certificate_until": None, "names": [],
                                  "left_out": list(self._left_out), "problem": self._problem}
        cert = self.authority_pem()
        if cert is not None:
            about = authority.describe(cert)
            answer.update(fingerprint=about["fingerprint"], authority_until=about["until"].isoformat())
        try:
            served = self._loaded or self._read(SERVER_CERT)
            if served is not None:
                about = authority.describe(served)
                answer.update(names=about["names"], certificate_until=about["until"].isoformat())
        except (HttpsProblem, authority.AuthorityError):
            pass
        return answer
