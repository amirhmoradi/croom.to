"""
The room's state for building systems (spec 2026-12-07 building systems): a few facts published to an MQTT broker the organization
names, which Home Assistant finds by its MQTT discovery. **Off by default: no connection is opened and nothing is sent until Send the
room's state to an MQTT broker (building.enabled) is on.**

What is sent, under croom/<room id>/, retained, at QoS 1, and nothing else (tests/unit/building/test_publisher.py holds the list):

    status      online; offline as the will and at a clean stop
    booked      ON while a booking of the room's calendar is under way, else OFF
    in_use      ON while a call is joined or joining, the laptop has the room's camera and microphone, or the people counter saw
                someone at its last look; else OFF
    people      the number counted at the last look, or None when it is not known: only while Count the people in the room is on
    next_start  the start of today's next booking (ISO 8601 with the room's offset), or None
    next_title  its title, or None: only while Send the next booking's title is on (off by default)

Never a picture, a sound, a person's name, a meeting link or an address. A fact that is off (the counter, the title) has its discovery
config and its state removed from the broker by an empty retained message, at each connection and when it is turned off.

**The broker** is reached with TLS (1.2 at least, the certificate and its name verified against the room computer's trusted
authorities, no way to skip it), or with no encryption only when it is on this network (croom.notes.network's rule), judged by its
text when Settings saves and by what its name resolves to at each connection; the room connects to the very address it judged.

**Reconnection** after 5 seconds, doubled up to 60, as the dashboard client does. The facts come from the room page's state
(ControlService.building_facts), looked at every POLL_S; what changed is sent.
"""

import asyncio
import hashlib
import json
import logging
import socket
import ssl
import time
from typing import Any, Callable, Dict, List, Optional, Tuple

from croom import __version__
from croom.building import keys, mqtt
from croom.core.service import Service
from croom.notes import network

logger = logging.getLogger(__name__)

TOPIC_ROOT = "croom"
POLL_S = 5.0
FIRST_WAIT_S = 5.0
MAX_WAIT_S = 60.0
MAX_TITLE = 200
NONE = "None"               # a sensor's unknown, as Home Assistant reads it
SECURITY = ("tls", "none")
MACHINE_ID = "/etc/machine-id"
CLEAR_OUTSIDE = "{host} is outside this network, so it must be reached with TLS: choose TLS in Settings"
NOT_FOUND = "{host} cannot be found on the network: check the broker in Settings"
FACTS = ("booked", "in_use", "people", "next_start", "next_title")
OPTIONAL = {"people": "counting", "next_title": "send_title"}

# What each fact is to Home Assistant: (component, name, extra config)
ENTITIES: Dict[str, Tuple[str, str, Dict[str, Any]]] = {
    "booked": ("binary_sensor", "Booked", {"icon": "mdi:calendar-check"}),
    "in_use": ("binary_sensor", "In use", {"device_class": "occupancy"}),
    "people": ("sensor", "People", {"unit_of_measurement": "people", "state_class": "measurement", "icon": "mdi:account-group"}),
    "next_start": ("sensor", "Next booking", {"device_class": "timestamp"}),
    "next_title": ("sensor", "Next booking's title", {"icon": "mdi:calendar-text"}),
}


def room_id(machine_id_file: str = MACHINE_ID) -> str:
    """croom_ and 12 hex digits of the SHA-256 of the machine's id (of its host name when it has none): stable when the room is renamed,
    and not the machine id itself."""
    try:
        with open(machine_id_file, encoding="utf-8") as f:
            seed = f.read().strip()
    except OSError:
        seed = ""
    seed = seed or socket.gethostname()
    return "croom_" + hashlib.sha256(seed.encode("utf-8")).hexdigest()[:12]


def host_of(text: Any) -> str:
    value = text.strip() if isinstance(text, str) else ""
    return value.strip("[]").lower().rstrip(".")


def text_problem(host: Any, security: Any) -> Optional[str]:
    """What the broker's text alone says is wrong (for Settings when it saves): an address outside this network with no encryption."""
    name = host_of(host)
    if name and security == "none" and network.by_text(name) is False:
        return CLEAR_OUTSIDE.format(host=name)
    return None


def place(host: str, resolver: network.Resolver = network.resolve) -> network.Destination:
    """Where the broker is, and the addresses to connect to (it blocks when a name must be resolved: call it in a thread)."""
    name = host_of(host)
    placed = network.by_text(name)
    if placed is not None:
        return network.Destination(name, placed, True, (name,))
    found = resolver(name)
    if not found:
        return network.Destination(name, None, True)
    on_network = True
    for ip in found:
        try:
            on_network = on_network and network.ip_on_network(ip)
        except ValueError:
            on_network = False
    return network.Destination(name, on_network, True, found)


def refusal(destination: network.Destination, security: str) -> Optional[str]:
    """Why the room may not connect to the broker at `destination`, in words; None when it may."""
    if destination.on_network is None:
        return NOT_FOUND.format(host=destination.host)
    if security != "tls" and not destination.on_network:
        return CLEAR_OUTSIDE.format(host=destination.host)
    return None


def trusted() -> ssl.SSLContext:
    """The room computer's trusted authorities, with the broker's name checked: never anything less."""
    context = ssl.create_default_context()
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    return context


# --- what is sent


def base(room: str) -> str:
    return f"{TOPIC_ROOT}/{room}"


def shown(facts: Dict[str, Any], send_title: bool) -> List[str]:
    """The facts sent now: the four always, the count while the counter is on, the title while the setting allows it."""
    out = ["booked", "in_use", "next_start"]
    if facts.get("counting"):
        out.append("people")
    if send_title:
        out.append("next_title")
    return out


def payload_of(fact: str, facts: Dict[str, Any]) -> str:
    value = facts.get(fact)
    if fact in ("booked", "in_use"):
        return "ON" if value else "OFF"
    if fact == "people":
        return str(int(value)) if isinstance(value, int) and not isinstance(value, bool) and value >= 0 else NONE
    if fact == "next_title":
        text = " ".join(str(value).split())[:MAX_TITLE] if isinstance(value, str) else ""
        return text or NONE
    return value if isinstance(value, str) and value else NONE


def states(room: str, facts: Dict[str, Any], send_title: bool) -> Dict[str, str]:
    """{topic: payload} of the facts sent now."""
    return {f"{base(room)}/{fact}": payload_of(fact, facts) for fact in shown(facts, send_title)}


def config_topic(prefix: str, room: str, fact: str) -> str:
    return f"{prefix}/{ENTITIES[fact][0]}/{room}/{fact}/config"


def discovery(prefix: str, room: str, room_name: str, version: str, fact: str) -> str:
    """Home Assistant's discovery config of one fact, as JSON."""
    component, name, extra = ENTITIES[fact]
    config = {
        "name": name,
        "unique_id": f"{room}_{fact}",
        "object_id": f"{room}_{fact}",
        "state_topic": f"{base(room)}/{fact}",
        "availability_topic": f"{base(room)}/status",
        "device": {"identifiers": [room], "name": room_name, "manufacturer": "Croom", "model": "Croom room", "sw_version": version},
        "origin": {"name": "Croom", "sw_version": version},
    }
    config.update(extra)
    return json.dumps(config, separators=(",", ":"), sort_keys=True)


def messages(prefix: str, room: str, room_name: str, version: str, facts: Dict[str, Any], send_title: bool) -> List[Tuple[str, str]]:
    """Everything sent at a connection, in order: online, then for each fact its config and state, or for a fact that is off the empty
    messages that remove both."""
    out = [(f"{base(room)}/status", "online")]
    sent = shown(facts, send_title)
    for fact in FACTS:
        if fact in sent:
            out.append((config_topic(prefix, room, fact), discovery(prefix, room, room_name, version, fact)))
            out.append((f"{base(room)}/{fact}", payload_of(fact, facts)))
        else:
            out.append((config_topic(prefix, room, fact), ""))
            out.append((f"{base(room)}/{fact}", ""))
    return out


# --- the service


class BuildingService(Service):
    """The connection to the broker ("building" under the ServiceManager). `facts` gives the room's state as
    ControlService.building_facts does; `resolver`, `context`, `opener`, `sleep` and the times are the tests' own when they give them."""

    def __init__(self, config, *, room_name: str, facts: Callable[[], Dict[str, Any]], password: Optional[str] = None,
                 room: Optional[str] = None, version: str = __version__, resolver: network.Resolver = network.resolve,
                 context: Callable[[], ssl.SSLContext] = trusted, opener=mqtt.open_stream, sleep=asyncio.sleep,
                 poll_s: float = POLL_S, first_wait_s: float = FIRST_WAIT_S, max_wait_s: float = MAX_WAIT_S,
                 keep_alive: int = mqtt.KEEP_ALIVE_S, answer_s: float = mqtt.ANSWER_S):
        super().__init__("building")
        self.config = config
        self._room_name = " ".join(str(room_name or "").split())[:80] or "Croom room"
        self._facts = facts
        self._password = keys.read_password(config.credentials_path) if password is None else password
        self.room = room or room_id()
        self._version = version
        self._resolver, self._context, self._opener, self._sleep = resolver, context, opener, sleep
        self._poll_s, self._first_wait_s, self._max_wait_s = poll_s, first_wait_s, max_wait_s
        self._keep_alive, self._answer_s = keep_alive, answer_s
        self._task: Optional[asyncio.Task] = None
        self._client: Optional[mqtt.Client] = None
        self._wake = asyncio.Event()
        self._sent: Dict[str, str] = {}
        self._connected_at: Optional[float] = None
        self._problem: Optional[str] = None
        self._where: Optional[str] = None
        self._stopping = False

    @classmethod
    def from_config(cls, config, facts: Callable[[], Dict[str, Any]]) -> "BuildingService":
        return cls(config.building, room_name=config.room.name, facts=facts)

    # --- what Check says

    def status(self) -> Dict[str, Any]:
        """Where the room stands with the broker: never the password."""
        connected = self._client is not None and not self._client.closed.is_set() and self._connected_at is not None
        return {
            "enabled": bool(self.config.enabled),
            "broker": host_of(self.config.broker_host),
            "port": self.config.broker_port,
            "security": self.config.security,
            "where": self._where,
            "connected": connected,
            "since": self._connected_at if connected else None,
            "tls": self._client.tls_version if connected and self._client is not None else None,
            "problem": None if connected else self._problem,
            "room": self.room,
            "topics": sorted(t for t in self._sent if t.startswith(base(self.room) + "/") and self._sent[t]) if connected else [],
            "user": bool(self.config.user),
            "password": bool(self._password),
        }

    # --- lifecycle

    async def start(self) -> None:
        if not self.config.enabled or not host_of(self.config.broker_host):
            logger.info("Building systems over MQTT are off: nothing is sent")
            return
        if self._task is None:
            self._stopping = False
            self._task = asyncio.create_task(self._run())

    async def stop(self) -> None:
        self._stopping = True
        client = self._client
        if self._task is not None:
            self._task.cancel()
            try:
                await self._task
            except (asyncio.CancelledError, Exception):
                pass
            self._task = None
        if client is not None and not client.closed.is_set():
            try:
                await asyncio.wait_for(client.publish(f"{base(self.room)}/status", "offline"), 5)
            except (mqtt.MqttError, asyncio.TimeoutError, OSError):
                pass
            await client.close()
        self._client = None

    def _say(self, words: Optional[str]) -> None:
        if words and words != self._problem:
            logger.warning(f"Building systems over MQTT: {words}")
        self._problem = words

    async def _run(self) -> None:
        wait = self._first_wait_s
        while not self._stopping:
            accepted = False
            try:
                accepted = await self._session()
            except asyncio.CancelledError:
                raise
            except mqtt.MqttError as e:
                self._say(str(e))
            except Exception as e:  # noqa: BLE001 - whatever it is, the room tries again later and the rest of it runs on
                logger.exception("Building systems over MQTT stopped")
                self._say(f"The room had a problem of its own ({type(e).__name__}): its log says what")
            # (a stop cancels this task and closes the client itself, after its "offline")
            self._connected_at = None
            if self._client is not None:
                await self._client.close()
            if accepted:
                wait = self._first_wait_s
            await self._sleep(wait)
            wait = min(wait * 2, self._max_wait_s)

    async def _session(self) -> bool:
        """One connection: judged, opened, everything sent, then what changes. Returns True when the broker had accepted it."""
        config = self.config
        destination = await asyncio.to_thread(place, config.broker_host, self._resolver)
        self._where = destination.words
        refused = refusal(destination, config.security)
        if refused:
            raise mqtt.MqttError(refused, "refused_here")
        user = config.user
        self._client = client = mqtt.Client(self.room.replace("_", "-"), user=user, password=self._password if user else "",
                                            keep_alive=self._keep_alive, answer_s=self._answer_s, opener=self._opener)
        await client.connect(destination.addresses[0], config.broker_port,
                             context=self._context() if config.security == "tls" else None, server_name=destination.host,
                             will=mqtt.Will(f"{base(self.room)}/status", b"offline"))
        if user and not self._password:
            logger.info("Building systems over MQTT: a user name is set and there is no password: connected without one")
        self._sent = {}
        facts = self._read_facts() or {}
        for topic, payload in messages(config.discovery_prefix, self.room, self._room_name, self._version, facts, config.send_title):
            await client.publish(topic, payload)
            self._sent[topic] = payload
        self._connected_at = time.time()
        self._problem = None
        logger.info(f"Building systems over MQTT: connected to {destination.host}:{config.broker_port}"
                    f"{' with ' + client.tls_version if client.tls_version else ' with no encryption'}")
        while not client.closed.is_set():
            try:
                await asyncio.wait_for(client.closed.wait(), self._poll_s)
            except asyncio.TimeoutError:
                pass
            if client.closed.is_set():
                break
            facts = self._read_facts()
            if facts is not None:
                await self._send_changes(client, facts)
        self._say(client.problem or "the connection to the broker ended")
        return True

    def _read_facts(self) -> Optional[Dict[str, Any]]:
        try:
            facts = self._facts()
        except Exception as e:  # noqa: BLE001 - a state that cannot be read now is read again at the next look
            logger.warning(f"Building systems over MQTT: the room's state could not be read: {type(e).__name__}: {e}")
            return None
        return facts if isinstance(facts, dict) else None

    async def _send_changes(self, client: mqtt.Client, facts: Dict[str, Any]) -> None:
        wanted = dict(messages(self.config.discovery_prefix, self.room, self._room_name, self._version, facts, self.config.send_title))
        for topic, payload in wanted.items():
            if self._sent.get(topic) != payload:
                await client.publish(topic, payload)
                self._sent[topic] = payload
