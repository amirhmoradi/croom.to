"""A TV's debug bridge for the tests: the device's side of ADB on a real socket of this machine, written from AOSP's
protocol.txt and not from croom.tv.adb, so that the two check each other. It checks signatures with the keys it was told, or
learned when "the person at the TV" allowed one, and answers shell commands from a table."""

import asyncio
import base64
import os
import struct
from typing import Callable, Dict, List, Optional, Union

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa, utils

CNXN, AUTH, OPEN, OKAY, CLSE, WRTE = 0x4E584E43, 0x48545541, 0x4E45504F, 0x59414B4F, 0x45534C43, 0x45545257
HEADER = struct.Struct("<6I")
BANNER = b"device::ro.product.name=sheldon;ro.product.model=AFTMM;ro.product.device=sheldon;features=cmd,shell_v2\x00"

Answer = Union[str, Callable[[str], str]]


def decode_public_key(offered: bytes) -> rsa.RSAPublicKey:
    """The key in Android's layout (android_pubkey.cpp): the word count, n0inv, the modulus and R squared little-endian, the
    exponent. Each part is checked, as adbd's decoder and its Montgomery arithmetic need them right."""
    blob = base64.b64decode(offered.split(b" ")[0])
    words, n0inv = struct.unpack_from("<II", blob)
    size = words * 4
    assert words == 64 and len(blob) == 8 + 2 * size + 4
    n = int.from_bytes(blob[8:8 + size], "little")
    rr = int.from_bytes(blob[8 + size:8 + 2 * size], "little")
    (e,) = struct.unpack_from("<I", blob, 8 + 2 * size)
    assert (n * n0inv + 1) % (1 << 32) == 0, "n0inv is not -1/n mod 2^32"
    assert rr == pow(1 << (size * 8), 2, n), "rr is not R squared mod n"
    return rsa.RSAPublicNumbers(e, n).public_key()


class AdbDevice:
    def __init__(self, answers: Optional[Dict[str, Answer]] = None):
        self.answers: Dict[str, Answer] = dict(answers or {})
        self.known: List[rsa.RSAPublicKey] = []     # the keys with "Always allow" ticked
        self.offered: List[bytes] = []              # every key that was offered, as it came
        self.commands: List[str] = []               # every shell command, in order
        self.allow = asyncio.Event()                # set: the person at the TV chooses Allow
        self.prompting = asyncio.Event()            # set while the TV shows its prompt
        self.silent = False                         # True: commands are taken and never answered
        self.connections = 0
        self.errors: List[str] = []                 # what the other side got wrong, for the test to assert is nothing
        self.port = 0
        self._server: Optional[asyncio.AbstractServer] = None
        self._writers: List[asyncio.StreamWriter] = []

    async def __aenter__(self) -> "AdbDevice":
        self._server = await asyncio.start_server(self._serve, "127.0.0.1", 0)
        self.port = self._server.sockets[0].getsockname()[1]
        return self

    async def __aexit__(self, *args) -> None:
        self.drop()
        self._server.close()
        await self._server.wait_closed()

    def drop(self) -> None:
        """The TV goes away: every connection is cut."""
        for writer in self._writers:
            writer.close()
        self._writers.clear()

    @staticmethod
    def _send(writer: asyncio.StreamWriter, command: int, arg0: int, arg1: int, payload: bytes = b"") -> None:
        writer.write(HEADER.pack(command, arg0, arg1, len(payload), sum(payload) & 0xFFFFFFFF, command ^ 0xFFFFFFFF) + payload)

    @staticmethod
    async def _receive(reader: asyncio.StreamReader):
        command, arg0, arg1, length, checksum, magic = HEADER.unpack(await reader.readexactly(HEADER.size))
        payload = await reader.readexactly(length)
        assert magic == command ^ 0xFFFFFFFF, "the magic is not the command inverted"
        assert checksum == sum(payload) & 0xFFFFFFFF, "the checksum is not the payload's"
        return command, arg0, arg1, payload

    def _accepts(self, token: bytes, signature: bytes) -> bool:
        for key in self.known:
            try:
                key.verify(signature, token, padding.PKCS1v15(), utils.Prehashed(hashes.SHA1()))
                return True
            except InvalidSignature:
                continue
        return False

    async def _serve(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        self.connections += 1
        self._writers.append(writer)
        try:
            command, version, _, payload = await self._receive(reader)
            assert command == CNXN and version == 0x01000000 and payload.startswith(b"host::")
            token = os.urandom(20)
            self._send(writer, AUTH, 1, 0, token)
            while True:
                command, kind, _, payload = await self._receive(reader)
                assert command == AUTH
                if kind == 2 and self._accepts(token, payload):
                    break
                if kind == 3:
                    assert payload.endswith(b"\x00")
                    self.offered.append(payload)
                    key = decode_public_key(payload)
                    self.prompting.set()
                    try:
                        await self.allow.wait()
                    finally:
                        self.prompting.clear()
                    self.known.append(key)
                    break
                token = os.urandom(20)
                self._send(writer, AUTH, 1, 0, token)
            self._send(writer, CNXN, 0x01000000, 4096, BANNER)
            await writer.drain()
            remote = 0
            while True:
                command, theirs, ours, payload = await self._receive(reader)
                if command == OPEN:
                    assert payload.startswith(b"shell:") and payload.endswith(b"\x00")
                    asked = payload[6:-1].decode("utf-8")
                    self.commands.append(asked)
                    if self.silent:
                        continue
                    answer = self.answers.get(asked, "")
                    text = (answer(asked) if callable(answer) else answer).encode("utf-8")
                    remote += 1
                    self._send(writer, OKAY, remote, theirs)
                    for start in range(0, len(text), 4096):     # as adbd does: no more in one message than was agreed
                        self._send(writer, WRTE, remote, theirs, text[start:start + 4096])
                        await writer.drain()
                        command, _, _, _ = await self._receive(reader)
                        assert command == OKAY, "every WRTE is acknowledged before the next"
                    self._send(writer, CLSE, remote, theirs)
                    await writer.drain()
                elif command == CLSE:
                    continue
                else:
                    raise AssertionError(f"unexpected message {command:#x}")
        except (asyncio.IncompleteReadError, ConnectionError):
            pass
        except AssertionError as e:                 # nobody awaits this task: the test reads it from the list
            self.errors.append(str(e) or "the client broke the protocol")
        finally:
            writer.close()
