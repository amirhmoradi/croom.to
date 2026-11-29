"""
The Android Debug Bridge over the network, as far as a TV's remote needs it: connect, prove who we are with an RSA key the
person at the TV allowed once, and run one shell command at a time. A Fire TV is told everything this way (croom.tv.firetv).

Wire format reference: AOSP's packages/modules/adb protocol.txt and its android_pubkey encoding. Every message is a 24-byte
header (command, two arguments, the payload's length, its checksum, the command inverted) and a payload. The TV asks for a
signature of a token it sends; a key it does not know may be offered to it once, and it then asks the person at its screen.
Nothing here waits without a limit of the caller's, and a connection that was cut short in the middle of a command is closed:
what the TV would say next belongs to that command and to no other.
"""

import asyncio
import base64
import contextlib
import struct
from typing import Dict, Optional, Tuple

CNXN, AUTH, OPEN, OKAY, CLSE, WRTE, STLS = (
    0x4E584E43, 0x48545541, 0x4E45504F, 0x59414B4F, 0x45534C43, 0x45545257, 0x534C5453,
)
AUTH_TOKEN, AUTH_SIGNATURE, AUTH_PUBLIC_KEY = 1, 2, 3
VERSION = 0x01000000                    # the version that still checks a payload's checksum: every TV speaks it
MAX_PAYLOAD = 256 * 1024                # what we tell the TV it may send in one message, and the most we read of one
MAX_OUTPUT = 1024 * 1024                # a command's whole answer is read as far as this
KEY_BITS = 2048                         # the only size adbd accepts
KEY_OWNER = b"croom@room"               # the name the TV shows beside the key's fingerprint
PORT = 5555
CONNECT_TIMEOUT_S = 3.0                 # the TV has this long to take the connection, and as long again to say hello

_HEADER = struct.Struct("<6I")


class AdbError(ConnectionError):
    """The TV's debug bridge did not do it: it is gone, it spoke out of turn, or it refused the command."""


class AdbUnauthorized(AdbError):
    """The TV does not know this key, and was not asked to learn it."""


def new_key() -> str:
    """A fresh private key, as PEM text. It takes a moment on a Pi: call it off the event loop."""
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import rsa

    key = rsa.generate_private_key(public_exponent=65537, key_size=KEY_BITS)
    return key.private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption(),
    ).decode("ascii")


def _private(pem: str):
    from cryptography.hazmat.primitives import serialization

    try:
        key = serialization.load_pem_private_key(pem.encode("ascii"), password=None)
    except (ValueError, TypeError, UnicodeError) as e:
        raise AdbError("The key kept for this TV cannot be read: Forget TV, then Pair") from e
    if getattr(key, "key_size", None) != KEY_BITS:
        raise AdbError("The key kept for this TV is not one a TV accepts: Forget TV, then Pair")
    return key


def sign(pem: str, token: bytes) -> bytes:
    """The signature the TV asks for. Its token stands where a SHA-1 digest would: it is signed as one, not hashed again."""
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import padding, utils

    if len(token) != 20:
        raise AdbError("The TV asked for a signature of something that is not a token")
    return _private(pem).sign(token, padding.PKCS1v15(), utils.Prehashed(hashes.SHA1()))


def public_key(pem: str) -> bytes:
    """The public half as the TV wants it offered: Android's own layout of the modulus (android_pubkey), in base64, then a
    space, the owner's name and a zero byte."""
    numbers = _private(pem).public_key().public_numbers()
    words = KEY_BITS // 32
    n0inv = (-pow(numbers.n, -1, 1 << 32)) % (1 << 32)
    rr = pow(1 << KEY_BITS, 2, numbers.n)
    blob = (
        struct.pack("<II", words, n0inv)
        + numbers.n.to_bytes(KEY_BITS // 8, "little")
        + rr.to_bytes(KEY_BITS // 8, "little")
        + struct.pack("<I", numbers.e)
    )
    return base64.b64encode(blob) + b" " + KEY_OWNER + b"\x00"


def _packed(command: int, arg0: int, arg1: int, payload: bytes = b"") -> bytes:
    return _HEADER.pack(command, arg0, arg1, len(payload), sum(payload) & 0xFFFFFFFF, command ^ 0xFFFFFFFF) + payload


class AdbConnection:
    """One connection to a TV's debug bridge. `open` makes it, `shell` runs a command on it, `close` ends it."""

    def __init__(self, host: str, port: int = PORT):
        self.host, self.port = host, port
        self.properties: Dict[str, str] = {}    # what the TV said of itself as it said hello (ro.product.model and so on)
        self._reader: Optional[asyncio.StreamReader] = None
        self._writer: Optional[asyncio.StreamWriter] = None
        self._turn = asyncio.Lock()             # one command at a time: the answers come back on the one connection
        self._next_id = 0

    def is_open(self) -> bool:
        return self._writer is not None and not self._writer.is_closing()

    async def open(self, key: str, offer: bool = False, accept_wait: float = 60.0) -> None:
        """Connect and be let in with `key`. A TV that does not know the key raises AdbUnauthorized, unless `offer`: then the
        key is offered to it, the TV asks the person at its screen, and they have `accept_wait` seconds to allow it. A failure
        of any kind leaves nothing connected."""
        await self.close()
        try:
            self._reader, self._writer = await asyncio.wait_for(
                asyncio.open_connection(self.host, self.port), CONNECT_TIMEOUT_S,
            )
            await self._send(CNXN, VERSION, MAX_PAYLOAD, b"host::\x00")
            signed = offered = False
            while True:
                limit = accept_wait if offered else CONNECT_TIMEOUT_S
                command, arg0, _, payload = await asyncio.wait_for(self._receive(), limit)
                if command == CNXN:
                    self.properties = _properties(payload)
                    return
                if command == STLS:
                    raise AdbError("The TV wants an encrypted debug connection, which is not supported")
                if command != AUTH or arg0 != AUTH_TOKEN:
                    raise AdbError("The TV did not answer as a debug bridge does")
                if not signed:
                    signed = True
                    await self._send(AUTH, AUTH_SIGNATURE, 0, sign(key, payload))
                elif offer and not offered:
                    offered = True
                    await self._send(AUTH, AUTH_PUBLIC_KEY, 0, public_key(key))
                else:
                    raise AdbUnauthorized("The TV does not accept this key")
        except BaseException:
            await self.close()
            raise

    async def close(self) -> None:
        writer, self._reader, self._writer = self._writer, None, None
        if writer is not None:
            writer.close()
            with contextlib.suppress(Exception):
                await writer.wait_closed()

    async def shell(self, command: str) -> str:
        """Run one command on the TV and return what it printed. The caller sets the time it may take; a command that is cut
        short, or answered out of turn, ends the connection."""
        async with self._turn:
            if not self.is_open():
                raise AdbError("The TV's debug bridge is not connected")
            self._next_id = self._next_id % 0xFFFF + 1
            local = self._next_id
            try:
                await self._send(OPEN, local, 0, b"shell:" + command.encode("utf-8") + b"\x00")
                remote, output = 0, bytearray()
                while True:
                    kind, theirs, ours, payload = await self._receive()
                    if ours != local:
                        continue                        # the last word of a stream that is over
                    if kind == OKAY:
                        remote = theirs
                    elif kind == WRTE:
                        output += payload
                        if len(output) > MAX_OUTPUT:
                            raise AdbError("The TV answered with more than can be read")
                        await self._send(OKAY, local, theirs)
                    elif kind == CLSE:
                        if not remote and not output:
                            raise AdbError("The TV refused the command")
                        await self._send(CLSE, local, theirs)
                        return output.decode("utf-8", errors="replace")
                    else:
                        raise AdbError("The TV did not answer as a debug bridge does")
            except BaseException:
                await self.close()
                raise

    async def _send(self, command: int, arg0: int, arg1: int, payload: bytes = b"") -> None:
        if self._writer is None:
            raise AdbError("The TV's debug bridge is not connected")
        try:
            self._writer.write(_packed(command, arg0, arg1, payload))
            await self._writer.drain()
        except OSError as e:
            raise AdbError(f"The TV's debug bridge is gone: {e}") from e

    async def _receive(self) -> Tuple[int, int, int, bytes]:
        if self._reader is None:
            raise AdbError("The TV's debug bridge is not connected")
        try:
            command, arg0, arg1, length, _, magic = _HEADER.unpack(await self._reader.readexactly(_HEADER.size))
            if magic != command ^ 0xFFFFFFFF or length > MAX_PAYLOAD:
                raise AdbError("The TV did not answer as a debug bridge does")
            return command, arg0, arg1, await self._reader.readexactly(length) if length else b""
        except (asyncio.IncompleteReadError, OSError) as e:
            raise AdbError("The TV closed its debug bridge") from e


def _properties(banner: bytes) -> Dict[str, str]:
    """`device::ro.product.name=x;ro.product.model=y;features=…` as a dictionary; what does not read as one is left out."""
    text = banner.rstrip(b"\x00").decode("utf-8", errors="replace")
    found: Dict[str, str] = {}
    for part in text.partition("::")[2].split(";"):
        name, equals, value = part.partition("=")
        if equals and name:
            found[name.strip()] = value.strip()
    return found
