"""
A publish-only MQTT 3.1.1 client (spec 2026-12-07 building systems, decision 1), standard library only: asyncio streams and ssl.

It does what the room needs and nothing more: CONNECT with a will, a user name and a password; PUBLISH at QoS 1, each answered by its
PUBACK; PINGREQ to keep the connection alive; DISCONNECT. It never subscribes, so nothing the broker sends can reach the room but the
answers to what it sent (CONNACK, PUBACK, PINGRESP); anything else ends the connection.

Section numbers are MQTT 3.1.1's (OASIS Standard, 29 October 2014). Clean session is always set: at each connection the room sends
everything again, so it needs no session kept across one.
"""

import asyncio
import logging
import ssl
import struct
from dataclasses import dataclass
from typing import Dict, Optional, Tuple, Union

logger = logging.getLogger(__name__)

CONNECT, CONNACK, PUBLISH, PUBACK, PINGREQ, PINGRESP, DISCONNECT = 1, 2, 3, 4, 12, 13, 14
KEEP_ALIVE_S = 60
ANSWER_S = 15.0                  # how long a CONNACK, a PUBACK or a PINGRESP is waited for
MAX_REMAINING = 268_435_455      # 2.2.3: four bytes of remaining length at most
MAX_STRING = 65_535              # 1.5.3: a length-prefixed string
MAX_ANSWER = 16                  # what a broker sends this client (CONNACK, PUBACK, PINGRESP) is 2 bytes or none: never read more

# CONNACK's return codes (3.2.2.3), in the room's words
REFUSED: Dict[int, str] = {
    1: "the broker does not speak MQTT 3.1.1",
    2: "the broker refused the room's client identifier",
    3: "the broker is not available now",
    4: "the broker refused the room's user name or password",
    5: "the broker does not allow the room to connect: check the user name and the password",
}


class MqttError(Exception):
    """A connection that could not be made or kept, in words; `code` names what happened."""

    def __init__(self, words: str, code: str = "error"):
        super().__init__(words)
        self.code = code


@dataclass(frozen=True)
class Will:
    """What the broker publishes when the connection ends without a DISCONNECT (3.1.2.5)."""
    topic: str
    payload: bytes
    retain: bool = True
    qos: int = 1


# --- the bytes


def _string(text: Union[str, bytes]) -> bytes:
    data = text.encode("utf-8") if isinstance(text, str) else bytes(text)
    if len(data) > MAX_STRING:
        raise ValueError("an MQTT string is at most 65535 bytes")
    return struct.pack("!H", len(data)) + data


def remaining_length(n: int) -> bytes:
    """2.2.3: seven bits a byte, the high bit set while more follow."""
    if not 0 <= n <= MAX_REMAINING:
        raise ValueError("too long for one MQTT packet")
    out = bytearray()
    while True:
        byte, n = n % 128, n // 128
        out.append(byte | (0x80 if n else 0))
        if not n:
            return bytes(out)


def _packet(first: int, body: bytes) -> bytes:
    return bytes([first]) + remaining_length(len(body)) + body


def connect_packet(client_id: str, *, user: str = "", password: str = "", will: Optional[Will] = None,
                   keep_alive: int = KEEP_ALIVE_S) -> bytes:
    """CONNECT (3.1): protocol MQTT level 4, clean session; a password only with a user name (3.1.2.9)."""
    flags = 0x02
    payload = _string(client_id)
    if will is not None:
        flags |= 0x04 | (will.qos << 3) | (0x20 if will.retain else 0)
        payload += _string(will.topic) + _string(will.payload)
    if user:
        flags |= 0x80
        payload += _string(user)
        if password:
            flags |= 0x40
            payload += _string(password)
    variable = _string("MQTT") + bytes([4, flags]) + struct.pack("!H", keep_alive)
    return _packet(CONNECT << 4, variable + payload)


def publish_packet(topic: str, payload: bytes, packet_id: int, retain: bool = True) -> bytes:
    """PUBLISH at QoS 1 (3.3): the topic, the packet identifier, the payload as it is (it may be empty: 3.3.3)."""
    if not topic or any(c in topic for c in "+#\x00"):
        raise ValueError("a topic to publish to has no wildcard")
    return _packet((PUBLISH << 4) | 0x02 | (0x01 if retain else 0), _string(topic) + struct.pack("!H", packet_id) + payload)


PINGREQ_PACKET = bytes([PINGREQ << 4, 0])
DISCONNECT_PACKET = bytes([DISCONNECT << 4, 0])


async def read_packet(reader: asyncio.StreamReader, limit: int = MAX_ANSWER) -> Tuple[int, int, bytes]:
    """(type, flags, body) of the next packet; MqttError, before reading it, for one longer than `limit` bytes."""
    first = (await reader.readexactly(1))[0]
    length, shift = 0, 0
    for _ in range(4):
        byte = (await reader.readexactly(1))[0]
        length += (byte & 0x7F) << shift
        shift += 7
        if not byte & 0x80:
            break
    else:
        raise MqttError("the broker sent a packet the room cannot read", "protocol")
    if length > limit:     # the room subscribes to nothing: a longer packet is no answer of the broker's, and is not read
        raise MqttError("the broker sent the room something it did not ask for", "protocol")
    return first >> 4, first & 0x0F, await reader.readexactly(length) if length else b""


# --- the client


async def open_stream(address: str, port: int, context: Optional[ssl.SSLContext], server_name: Optional[str]):
    """A connection to `address`, with TLS under `context` checked against `server_name` when there is one."""
    return await asyncio.open_connection(address, port, ssl=context, server_hostname=server_name if context else None)


class Client:
    """One connection to a broker. `connect` opens it (to `address`, the one the room judged for the broker's name), `publish` sends a
    retained message at QoS 1 and waits for its PUBACK, `close` sends DISCONNECT. `closed` is set when the connection is over, for
    whatever reason; `problem` then says why in words when it was not the room's own close."""

    def __init__(self, client_id: str, *, user: str = "", password: str = "", keep_alive: int = KEEP_ALIVE_S,
                 answer_s: float = ANSWER_S, opener=open_stream):
        self.client_id = client_id
        self._user, self._password = user, password
        self.keep_alive = keep_alive
        self._answer_s = answer_s
        self._opener = opener
        self._reader: Optional[asyncio.StreamReader] = None
        self._writer: Optional[asyncio.StreamWriter] = None
        self._waiting: Dict[int, asyncio.Future] = {}
        self._pong: Optional[asyncio.Future] = None
        self._next_id = 0
        self._tasks: list = []
        self._last_sent = 0.0
        self.closed = asyncio.Event()
        self.problem: Optional[str] = None
        self.tls_version: Optional[str] = None

    async def connect(self, address: str, port: int, *, context: Optional[ssl.SSLContext], server_name: str,
                      will: Optional[Will] = None) -> None:
        """Open the connection and send CONNECT; MqttError, in words, when it is not accepted."""
        try:
            self._reader, self._writer = await asyncio.wait_for(self._opener(address, port, context, server_name), self._answer_s)
        except ssl.SSLCertVerificationError as e:
            raise MqttError(f"{server_name}'s certificate could not be verified ({e.verify_message})", "certificate") from None
        except ssl.SSLError:
            raise MqttError(f"The encrypted connection to {server_name} could not be made", "tls") from None
        except (OSError, asyncio.TimeoutError):
            raise MqttError(f"{server_name} could not be reached on port {port}", "unreachable") from None
        if context is not None:
            tls = self._writer.get_extra_info("ssl_object")
            self.tls_version = tls.version() if tls is not None else None
        try:
            await self._send(connect_packet(self.client_id, user=self._user, password=self._password, will=will,
                                            keep_alive=self.keep_alive))
            kind, _, body = await asyncio.wait_for(read_packet(self._reader), self._answer_s)
        except (OSError, asyncio.IncompleteReadError, asyncio.TimeoutError):
            await self._abort()
            raise MqttError(f"{server_name} did not answer the room's connection as an MQTT broker", "no_answer") from None
        except MqttError as e:
            await self._abort()
            raise MqttError(f"{server_name} did not answer the room's connection as an MQTT broker", e.code) from None
        if kind != CONNACK or len(body) != 2:
            await self._abort()
            raise MqttError(f"{server_name} did not answer the room's connection as an MQTT broker", "protocol")
        if body[1] != 0:
            await self._abort()
            raise MqttError(f"{server_name} refused the connection: {REFUSED.get(body[1], 'it gave no reason the room knows')}",
                            "refused")
        self._tasks = [asyncio.create_task(self._read()), asyncio.create_task(self._ping())]

    async def publish(self, topic: str, payload: Union[str, bytes], retain: bool = True) -> None:
        """Send one message at QoS 1 and wait for the broker's PUBACK; MqttError when the connection ends first."""
        if self.closed.is_set() or self._writer is None:
            raise MqttError(self.problem or "not connected", "closed")
        self._next_id = self._next_id % 65535 + 1         # 2.3.1: a non-zero identifier
        packet_id = self._next_id
        done = asyncio.get_running_loop().create_future()
        self._waiting[packet_id] = done
        data = payload.encode("utf-8") if isinstance(payload, str) else payload
        try:
            await self._send(publish_packet(topic, data, packet_id, retain))
            await asyncio.wait_for(asyncio.shield(done), self._answer_s)
        except asyncio.TimeoutError:
            await self._lose("the broker did not confirm a message in time")
            raise MqttError(self.problem or "", "timeout") from None
        except OSError:
            await self._lose("the connection to the broker was lost")
            raise MqttError(self.problem or "", "dropped") from None
        finally:
            self._waiting.pop(packet_id, None)

    async def close(self) -> None:
        """DISCONNECT, then close: the broker discards the will (3.14.4)."""
        if self.closed.is_set():
            return
        try:
            await self._send(DISCONNECT_PACKET)
        except OSError:
            pass
        await self._abort()

    # --- inside

    async def _send(self, data: bytes) -> None:
        assert self._writer is not None
        self._writer.write(data)
        await self._writer.drain()
        self._last_sent = asyncio.get_running_loop().time()

    async def _read(self) -> None:
        assert self._reader is not None
        try:
            while True:
                kind, _, body = await read_packet(self._reader)
                if kind == PUBACK and len(body) == 2:
                    done = self._waiting.get(struct.unpack("!H", body)[0])
                    if done is not None and not done.done():
                        done.set_result(None)
                elif kind == PINGRESP:
                    if self._pong is not None and not self._pong.done():
                        self._pong.set_result(None)
                else:     # the room subscribes to nothing: anything else is not for it
                    await self._lose("the broker sent the room something it did not ask for")
                    return
        except asyncio.CancelledError:
            raise
        except (OSError, asyncio.IncompleteReadError, MqttError):
            await self._lose("the broker closed the connection")

    async def _ping(self) -> None:
        """PINGREQ when nothing was sent for the keep alive, and the PINGRESP waited for (3.1.2.10)."""
        loop = asyncio.get_running_loop()
        try:
            while True:
                quiet = loop.time() - self._last_sent
                if quiet < self.keep_alive:
                    await asyncio.sleep(self.keep_alive - quiet)
                    continue
                self._pong = loop.create_future()
                await self._send(PINGREQ_PACKET)
                await asyncio.wait_for(asyncio.shield(self._pong), self._answer_s)
        except asyncio.CancelledError:
            raise
        except asyncio.TimeoutError:
            await self._lose("the broker stopped answering")
        except OSError:
            await self._lose("the connection to the broker was lost")

    async def _lose(self, why: str) -> None:
        if self.problem is None and not self.closed.is_set():
            self.problem = why
        await self._abort()

    async def _abort(self) -> None:
        if self.closed.is_set():
            return
        self.closed.set()
        for done in self._waiting.values():
            if not done.done():
                done.set_exception(MqttError(self.problem or "the connection was closed", "closed"))
                done.exception()          # retrieved here: a publish that already gave up must not leave it unread
        current = asyncio.current_task()
        for task in self._tasks:
            if task is not current:
                task.cancel()
        if self._writer is not None:
            self._writer.close()
            try:
                await asyncio.wait_for(self._writer.wait_closed(), 2.0)
            except (OSError, asyncio.TimeoutError, ssl.SSLError):
                pass
