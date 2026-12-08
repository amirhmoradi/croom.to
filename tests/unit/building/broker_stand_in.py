"""A stand-in MQTT 3.1.1 broker for the tests of the room's state for building systems (spec 2026-12-07): asyncio streams speaking
enough of MQTT for a publish-only client, plain or with TLS under a certificate the test makes, with a user name and password, and
able to misbehave. No real broker is ever used.

It keeps what a broker keeps: `retained` (topic -> payload, a zero-byte retained message removes the topic's, 3.3.1.3) and publishes a
client's will into it when the connection ends without a DISCONNECT (3.1.2.5). Every CONNECT is kept in `connects` (the parsed fields),
every PUBLISH in `published` as (topic, payload, qos, retain).

`misbehave` is a set of:

    "refuse"        CONNACK return code 4 (bad user name or password)
    "no_puback"     PUBLISH is never answered
    "no_pingresp"   PINGREQ is never answered
    "silent"        CONNECT is never answered
    "drop_after_n"  the connection closed after `drop_after` PUBLISHes
"""

import asyncio
import ssl
import struct
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

from croom.building import mqtt

USER, PASSWORD = "croom-room", "correct horse battery staple"


def _string(body: bytes, at: int) -> Tuple[bytes, int]:
    (n,) = struct.unpack_from("!H", body, at)
    return body[at + 2:at + 2 + n], at + 2 + n


def parse_connect(body: bytes) -> Dict[str, Any]:
    name, at = _string(body, 0)
    level, flags = body[at], body[at + 1]
    (keep_alive,) = struct.unpack_from("!H", body, at + 2)
    at += 4
    client_id, at = _string(body, at)
    out: Dict[str, Any] = {"protocol": name.decode(), "level": level, "flags": flags, "keep_alive": keep_alive,
                           "client_id": client_id.decode(), "clean": bool(flags & 0x02), "will": None, "user": None, "password": None}
    if flags & 0x04:
        topic, at = _string(body, at)
        message, at = _string(body, at)
        out["will"] = {"topic": topic.decode(), "payload": message, "qos": (flags >> 3) & 3, "retain": bool(flags & 0x20)}
    if flags & 0x80:
        user, at = _string(body, at)
        out["user"] = user.decode()
    if flags & 0x40:
        password, at = _string(body, at)
        out["password"] = password.decode()
    return out


class Broker:
    def __init__(self, paths: Optional[Dict[str, Path]] = None, misbehave: Optional[Set[str]] = None, user: Optional[str] = None,
                 password: Optional[str] = None, drop_after: int = 0):
        self.context = None
        if paths is not None:
            self.context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
            self.context.load_cert_chain(paths["cert"], paths["key"])
        self.misbehave = set(misbehave or ())
        self.user, self.password = user, password
        self.drop_after = drop_after
        self.retained: Dict[str, bytes] = {}
        self.published: List[Tuple[str, bytes, int, bool]] = []
        self.connects: List[Dict[str, Any]] = []
        self.pings = 0
        self.disconnects = 0
        self.port = 0
        self._server = None
        self._writers: List[asyncio.StreamWriter] = []
        self.connected = asyncio.Event()

    async def start(self, port: int = 0) -> int:
        self._server = await asyncio.start_server(self._client, "127.0.0.1", port, ssl=self.context)
        self.port = self._server.sockets[0].getsockname()[1]
        return self.port

    async def drop_all(self) -> None:
        """Close every open connection as a broker that went away does (no DISCONNECT from the client: its will is published)."""
        for writer in list(self._writers):
            writer.close()

    async def close(self) -> None:
        if self._server is not None:
            self._server.close()
            await self.drop_all()
            await self._server.wait_closed()

    def topics(self) -> Dict[str, str]:
        return {topic: payload.decode() for topic, payload in self.retained.items()}

    async def _client(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
        self._writers.append(writer)
        will = None
        clean_end = False
        count = 0
        try:
            kind, _, body = await mqtt.read_packet(reader, mqtt.MAX_REMAINING)
            assert kind == mqtt.CONNECT
            fields = parse_connect(body)
            self.connects.append(fields)
            if "silent" in self.misbehave:
                await reader.read()
                return
            refused = "refuse" in self.misbehave or (self.user is not None and (fields["user"], fields["password"]) != (self.user, self.password))
            writer.write(bytes([mqtt.CONNACK << 4, 2, 0, 4 if refused else 0]))
            await writer.drain()
            if refused:
                return
            will = fields["will"]
            self.connected.set()
            while True:
                kind, flags, body = await mqtt.read_packet(reader, mqtt.MAX_REMAINING)
                if kind == mqtt.PUBLISH:
                    topic, at = _string(body, 0)
                    qos, retain = (flags >> 1) & 3, bool(flags & 1)
                    packet_id = body[at:at + 2] if qos else b""
                    payload = body[at + (2 if qos else 0):]
                    self.published.append((topic.decode(), payload, qos, retain))
                    if retain:
                        if payload:
                            self.retained[topic.decode()] = payload
                        else:
                            self.retained.pop(topic.decode(), None)
                    count += 1
                    if "drop_after_n" in self.misbehave and count >= self.drop_after:
                        return
                    if qos == 1 and "no_puback" not in self.misbehave:
                        writer.write(bytes([mqtt.PUBACK << 4, 2]) + packet_id)
                        await writer.drain()
                elif kind == mqtt.PINGREQ:
                    self.pings += 1
                    if "no_pingresp" not in self.misbehave:
                        writer.write(bytes([mqtt.PINGRESP << 4, 0]))
                        await writer.drain()
                elif kind == mqtt.DISCONNECT:
                    self.disconnects += 1
                    clean_end = True
                    return
        except (ConnectionError, ssl.SSLError, asyncio.IncompleteReadError, AssertionError):
            pass
        finally:
            if will is not None and not clean_end:
                self.published.append((will["topic"], will["payload"], will["qos"], will["retain"]))
                if will["retain"]:
                    self.retained[will["topic"]] = will["payload"]
            if writer in self._writers:
                self._writers.remove(writer)
            writer.close()
