"""The room's state for building systems (spec 2026-12-07): what is sent, and only that, against a stand-in broker written for the tests
(broker_stand_in.py). No real broker, no real building system."""

import asyncio
import json
import logging
import ssl

import pytest

from croom.building import keys, publisher
from croom.building.publisher import BuildingService
from croom.core.config import BuildingConfig, Config
from tests.unit.building.broker_stand_in import PASSWORD, USER, Broker
from tests.unit.notes.smtp_stand_in import certificates

ROOM = "croom_0123456789ab"
FACTS = {"booked": True, "in_use": False, "counting": False, "people": None, "next_start": "2026-12-07T14:00:00+01:00",
         "next_title": "Budget review with Anna"}


def trusting(paths):
    def make():
        context = ssl.create_default_context(cafile=str(paths["authority"]))
        context.minimum_version = ssl.TLSVersion.TLSv1_2
        return context
    return make


def service(port, facts, *, security="none", paths=None, host="127.0.0.1", **kwargs):
    config = BuildingConfig(enabled=True, broker_host=host, broker_port=port, security=security,
                            user=kwargs.pop("user", ""), send_title=kwargs.pop("send_title", False))
    sleeps = []

    async def sleep(seconds):
        sleeps.append(seconds)
        await asyncio.sleep(0.01)

    built = BuildingService(config, room_name="Room A", facts=lambda: dict(facts), room=ROOM, version="2.0.0-test",
                            password=kwargs.pop("password", ""), context=trusting(paths) if paths else publisher.trusted,
                            sleep=sleep, poll_s=0.05, **kwargs)
    built.sleeps = sleeps
    return built


async def until(condition, seconds=3.0):
    for _ in range(int(seconds / 0.02)):
        if condition():
            return
        await asyncio.sleep(0.02)
    raise AssertionError("not in time")


# --- the list of what is sent: change it only with the spec's table


def test_what_is_sent_is_the_status_and_four_facts_and_nothing_else():
    sent = dict(publisher.messages("homeassistant", ROOM, "Room A", "2.0.0", FACTS, send_title=False))
    states = {topic: payload for topic, payload in sent.items() if topic.startswith("croom/")}
    assert states == {
        f"croom/{ROOM}/status": "online",
        f"croom/{ROOM}/booked": "ON",
        f"croom/{ROOM}/in_use": "OFF",
        f"croom/{ROOM}/next_start": "2026-12-07T14:00:00+01:00",
        f"croom/{ROOM}/people": "",          # the counter is off: removed, never a number
        f"croom/{ROOM}/next_title": "",      # the title is off by default: removed, never the title
    }
    configs = {topic: payload for topic, payload in sent.items() if topic.startswith("homeassistant/")}
    assert set(configs) == {f"homeassistant/binary_sensor/{ROOM}/booked/config", f"homeassistant/binary_sensor/{ROOM}/in_use/config",
                            f"homeassistant/sensor/{ROOM}/next_start/config", f"homeassistant/sensor/{ROOM}/people/config",
                            f"homeassistant/sensor/{ROOM}/next_title/config"}
    assert configs[f"homeassistant/sensor/{ROOM}/people/config"] == "" == configs[f"homeassistant/sensor/{ROOM}/next_title/config"]
    assert "Anna" not in json.dumps(sent) and "Budget" not in json.dumps(sent)


def test_the_count_only_while_counting_and_the_title_only_when_allowed():
    sent = dict(publisher.messages("homeassistant", ROOM, "Room A", "2.0.0", dict(FACTS, counting=True, people=3), send_title=True))
    assert sent[f"croom/{ROOM}/people"] == "3"
    assert sent[f"croom/{ROOM}/next_title"] == "Budget review with Anna"
    unknown = dict(publisher.messages("homeassistant", ROOM, "Room A", "2.0.0", dict(FACTS, counting=True, people=None, next_start=None,
                                                                                     next_title=None), send_title=True))
    assert unknown[f"croom/{ROOM}/people"] == unknown[f"croom/{ROOM}/next_start"] == unknown[f"croom/{ROOM}/next_title"] == "None"


def test_each_discovery_config_names_the_device_the_state_and_the_availability():
    config = json.loads(publisher.discovery("homeassistant", ROOM, "Room A", "2.0.0", "in_use"))
    assert config == {
        "name": "In use", "unique_id": f"{ROOM}_in_use", "object_id": f"{ROOM}_in_use", "state_topic": f"croom/{ROOM}/in_use",
        "availability_topic": f"croom/{ROOM}/status", "device_class": "occupancy",
        "device": {"identifiers": [ROOM], "name": "Room A", "manufacturer": "Croom", "model": "Croom room", "sw_version": "2.0.0"},
        "origin": {"name": "Croom", "sw_version": "2.0.0"},
    }
    assert json.loads(publisher.discovery("homeassistant", ROOM, "Room A", "2.0.0", "next_start"))["device_class"] == "timestamp"
    people = json.loads(publisher.discovery("homeassistant", ROOM, "Room A", "2.0.0", "people"))
    assert people["state_class"] == "measurement" and people["unit_of_measurement"] == "people"


def test_the_room_id_is_a_hash_of_the_machine_id_not_the_id_itself(tmp_path):
    machine = tmp_path / "machine-id"
    machine.write_text("4f1c1d2a9b8e4c3d8e7f6a5b4c3d2e1f\n")
    found = publisher.room_id(str(machine))
    assert found.startswith("croom_") and len(found) == 18 and "4f1c1d2a" not in found
    assert publisher.room_id(str(machine)) == found
    assert publisher.room_id(str(tmp_path / "none")).startswith("croom_")


# --- off by default


def test_off_by_default_in_the_config():
    building = Config().building
    assert building.enabled is False and building.send_title is False and building.security == "tls"
    assert building.broker_port == 8883 and building.discovery_prefix == "homeassistant"
    assert Config.from_dict({"building": {"enabled": "yes", "security": "plain", "broker_port": "x"}}).building.security == "tls"


async def test_nothing_connects_while_it_is_off():
    broker = Broker()
    port = await broker.start()
    built = service(port, FACTS)
    built.config.enabled = False
    try:
        await built.start()
        await asyncio.sleep(0.2)
        assert broker.connects == [] and built._task is None
    finally:
        await built.stop()
        await broker.close()


# --- against the stand-in broker


async def test_connects_over_tls_with_a_password_sends_everything_then_what_changes(tmp_path):
    paths = certificates(tmp_path)
    broker = Broker(paths, user=USER, password=PASSWORD)
    port = await broker.start()
    facts = dict(FACTS)
    built = service(port, facts, security="tls", paths=paths, host="localhost", user=USER, password=PASSWORD)
    built._facts = lambda: dict(facts)
    try:
        await built.start()
        await until(lambda: broker.topics().get(f"croom/{ROOM}/booked") == "ON")
        assert broker.connects[0]["user"] == USER and broker.connects[0]["password"] == PASSWORD
        assert broker.connects[0]["will"] == {"topic": f"croom/{ROOM}/status", "payload": b"offline", "qos": 1, "retain": True}
        assert broker.connects[0]["client_id"] == "croom-0123456789ab"
        assert broker.topics()[f"croom/{ROOM}/status"] == "online"
        assert all(qos == 1 and retain for _, _, qos, retain in broker.published)
        status = built.status()
        assert status["connected"] and status["tls"] in ("TLSv1.2", "TLSv1.3") and "password" not in json.dumps(status).replace('"password"', "")
        first = len(broker.published)
        await asyncio.sleep(0.2)
        assert len(broker.published) == first          # nothing changed: nothing sent
        facts.update(in_use=True, counting=True, people=4)
        await until(lambda: broker.topics().get(f"croom/{ROOM}/people") == "4")
        assert broker.topics()[f"croom/{ROOM}/in_use"] == "ON"
        assert f"homeassistant/sensor/{ROOM}/people/config" in broker.retained
        facts.update(counting=False, people=None)
        await until(lambda: f"croom/{ROOM}/people" not in broker.retained)
        assert f"homeassistant/sensor/{ROOM}/people/config" not in broker.retained
    finally:
        await built.stop()
        await broker.close()
    assert broker.topics()[f"croom/{ROOM}/status"] == "offline"     # said at the clean stop
    assert broker.disconnects == 1


async def test_a_dropped_connection_comes_back_after_its_wait_and_sends_everything_again():
    broker = Broker()
    port = await broker.start()
    built = service(port, FACTS)
    try:
        await built.start()
        await until(lambda: len(broker.connects) == 1 and built.status()["connected"])
        await broker.drop_all()
        await until(lambda: (f"croom/{ROOM}/status", b"offline", 1, True) in broker.published)   # the will
        await until(lambda: len(broker.connects) == 2 and broker.topics().get(f"croom/{ROOM}/status") == "online")
        assert built.sleeps[0] == publisher.FIRST_WAIT_S
    finally:
        await built.stop()
        await broker.close()


async def test_the_wait_doubles_up_to_a_minute_and_the_refusal_is_said_once(caplog):
    broker = Broker(user=USER, password=PASSWORD)
    port = await broker.start()
    built = service(port, FACTS, user=USER, password="wrong")
    try:
        with caplog.at_level(logging.WARNING, logger="croom.building.publisher"):
            await built.start()
            await until(lambda: len(built.sleeps) >= 6)
        assert built.sleeps[:6] == [5.0, 10.0, 20.0, 40.0, 60.0, 60.0]
        assert "user name or password" in built.status()["problem"]
        assert sum("user name or password" in r.getMessage() for r in caplog.records) == 1
        assert "wrong" not in caplog.text
    finally:
        await built.stop()
        await broker.close()


async def test_no_encryption_to_a_broker_outside_this_network_is_refused_before_any_connection():
    broker = Broker()
    port = await broker.start()
    built = service(port, FACTS, host="broker.example.com", resolver=lambda name: ("203.0.113.7",))
    try:
        await built.start()
        await until(lambda: built.sleeps)
        assert broker.connects == []
        assert "must be reached with TLS" in built.status()["problem"]
        assert publisher.text_problem("203.0.113.7", "none") and not publisher.text_problem("203.0.113.7", "tls")
        assert not publisher.text_problem("192.168.1.10", "none") and not publisher.text_problem("mqtt.example.com", "none")
    finally:
        await built.stop()
        await broker.close()


async def test_a_name_resolved_on_this_network_is_connected_to_at_the_address_judged():
    broker = Broker()
    port = await broker.start()
    built = service(port, FACTS, host="mqtt.example.lan", resolver=lambda name: ("127.0.0.1",))
    try:
        await built.start()
        await until(lambda: built.status()["connected"])
        assert built.status()["where"] == "mqtt.example.lan, on this network"
    finally:
        await built.stop()
        await broker.close()


async def test_a_state_that_cannot_be_read_is_skipped_not_fatal():
    broker = Broker()
    port = await broker.start()
    calls = {"n": 0}

    def facts():
        calls["n"] += 1
        if calls["n"] == 2:
            raise RuntimeError("calendar busy")
        return dict(FACTS)

    built = service(port, FACTS)
    built._facts = facts
    try:
        await built.start()
        await until(lambda: calls["n"] >= 4)
        assert built.status()["connected"] and len(broker.connects) == 1
    finally:
        await built.stop()
        await broker.close()


# --- the key file


def test_the_key_file_holds_the_password_and_says_nothing_of_it(tmp_path):
    assert keys.problem_with({}) == keys.NO_PASSWORD
    assert keys.problem_with({"password": "REPLACE_WITH_THE_PASSWORD"}) == keys.NO_PASSWORD
    assert keys.problem_with({"password": "two words"}) is None
    assert "line" in keys.problem_with({"password": "a\nb"})
    assert keys.summary({"password": "secret"}) == "Password for the MQTT broker"
    path = tmp_path / "mqtt-credentials.json"
    path.write_text(keys.typed("two words"))
    assert keys.read_password(str(path)) == "two words"
    assert keys.read_password(str(tmp_path / "none.json")) == ""
    with pytest.raises(ValueError):
        keys.typed("  ")
