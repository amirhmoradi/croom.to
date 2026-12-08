"""Building systems over MQTT in Settings (spec 2026-12-07): the group and its settings, the broker's password saved through the root
helper as the room's other keys are and never in config.yaml, a log or a page, the Check, and the facts the room page gives the
publisher. The helper is its real jobs on a temporary folder (JobsAdmin)."""

import json
import logging
import re
from datetime import datetime
from types import SimpleNamespace

import pytest
import yaml

from croom.core.config import Config
from croom.meeting.providers.base import MeetingState
from croom.settings.checks import NAMES, Checks
from croom.settings.credentials import KINDS, PASSWORD_FILE, CredentialError, summary, what_it_is
from croom.settings.schema import BY_PATH, GROUPS, SCHEMA, config_errors
from tests.unit.control.test_service import StubCalendar, StubMeeting, client_factory, event, make_service  # noqa: F401
from tests.unit.control.test_settings_credentials_api import admin, pins, unlocked  # noqa: F401  (fixtures)

PASSWORD = "the broker's password, with spaces"


# --- the settings


def test_the_group_and_its_settings_are_off_by_default_and_wait_for_a_restart():
    building = [s for s in SCHEMA if s.path.startswith("building.")]
    assert [s.path for s in building] == ["building.enabled", "building.broker_host", "building.broker_port", "building.security",
                                          "building.user", "building.credentials_path", "building.discovery_prefix",
                                          "building.send_title"]
    assert all(s.page == "ai" and s.group == "building" and not s.live for s in building)
    title, words = GROUPS["building"]
    assert title == "Building systems (MQTT)" and "Never a picture, a sound or a person's name" in words
    assert [value for value, _ in BY_PATH["building.security"].options()] == ["tls", "none"]
    assert BY_PATH["building.credentials_path"].kind == "credential"


def test_no_encryption_to_a_broker_outside_this_network_is_refused_when_settings_saves():
    errors = config_errors({"building": {"broker_host": "203.0.113.7", "security": "none"}})
    assert errors == {"building.broker_host": "203.0.113.7 is outside this network, so it must be reached with TLS: choose TLS in Settings"}
    assert config_errors({"building": {"broker_host": "203.0.113.7", "security": "tls"}}) == {}
    assert config_errors({"building": {"broker_host": "192.168.1.5", "security": "none"}}) == {}
    assert "building.discovery_prefix" in config_errors({"building": {"discovery_prefix": "home/#"}})


# --- the key file


def test_the_password_file_is_a_kind_of_key_saved_as_mqtt_credentials():
    assert KINDS["mqtt"].file_name == "mqtt-credentials.json" and KINDS["mqtt"].setting == "building.credentials_path"
    assert summary("mqtt", {"password": PASSWORD}) == "Password for the MQTT broker"
    with pytest.raises(CredentialError, match="not the MQTT broker's password"):
        summary("mqtt", {"speech_key": "x"})
    # CalDAV's password file has the same {"password"} shape: a wrong slot names both kinds, never one the person may not have
    assert what_it_is({"password": PASSWORD}) == PASSWORD_FILE == "a password file (CalDAV or the MQTT broker's)"
    with pytest.raises(CredentialError, match=re.escape("This is a password file (CalDAV or the MQTT broker's), not a Google service-account key")):
        summary("google", {"password": PASSWORD})
    with pytest.raises(CredentialError, match=re.escape("This is a password file (CalDAV or the MQTT broker's), not Zoom credentials")):
        summary("zoom", {"password": PASSWORD})


async def test_the_typed_password_is_saved_by_the_helper_and_never_in_the_config_a_log_or_a_page(  # noqa: F811
        client_factory, admin, pins, unlocked, caplog):  # noqa: F811
    caplog.set_level(logging.DEBUG)
    client = await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=StubMeeting()))
    response = await client.post("/api/settings/credentials/mqtt/typed", json={"password": PASSWORD})
    assert response.status == 401
    response = await client.post("/api/settings/credentials/mqtt/typed", json={"password": PASSWORD}, headers=unlocked)
    assert response.status == 200
    body = await response.json()
    saved = admin.paths.config_dir / "mqtt-credentials.json"
    assert body["summary"] == "Password for the MQTT broker" and body["path"] == str(saved) and body["restart"] is True
    assert json.loads(saved.read_text()) == {"password": PASSWORD} and (saved.stat().st_mode & 0o777) == 0o600
    assert yaml.safe_load(admin.config.read_text())["building"] == {"credentials_path": str(saved)}
    pages = [await (await client.get(path, headers=unlocked)).text() for path in ("/api/settings/credentials", "/api/settings/config/ai")]
    assert "Password for the MQTT broker" in pages[0]
    assert PASSWORD not in admin.config.read_text() and PASSWORD not in caplog.text and all(PASSWORD not in page for page in pages)
    response = await client.post("/api/settings/credentials/mqtt/typed", json={"password": " "}, headers=unlocked)
    assert response.status == 400 and list((await response.json())["errors"]) == ["password"]


# --- the Check


class Running:
    def __init__(self, **status):
        self._status = {"enabled": True, "broker": "mqtt.example.lan", "port": 8883, "security": "tls",
                        "where": "mqtt.example.lan, on this network", "connected": True, "since": None, "tls": "TLSv1.3",
                        "problem": None, "room": "croom_0123456789ab", "topics": ["croom/croom_0123456789ab/booked"], "user": True,
                        "password": True}
        self._status.update(status)

    def status(self):
        return dict(self._status)


async def test_the_check_says_where_the_publisher_stands_and_never_the_password():
    assert "building" in NAMES
    checks = Checks(Config, building=lambda: Running())
    answer = await checks.run("building")
    assert answer["ok"] and "Connected, with TLSv1.3: the broker's certificate and name were verified." in answer["text"]
    assert "croom/croom_0123456789ab/booked" in answer["text"] and "MQTT broker: mqtt.example.lan, port 8883" in answer["text"]
    down = await Checks(Config, building=lambda: Running(connected=False, problem="mqtt.example.lan refused the connection: x")).run("building")
    assert not down["ok"] and "refused the connection" in down["text"]
    off = await Checks(Config, building=lambda: None).run("building")
    assert not off["ok"] and "Building systems over MQTT are off" in off["text"]
    on = Config()
    on.building.enabled, on.building.broker_host = True, "mqtt.example.lan"
    pending = await Checks(lambda: on, building=lambda: None).run("building")
    assert "has not started them yet" in pending["text"]


# --- the facts the room page gives


class Counting:
    def __init__(self, count, on=True):
        self.occupancy = SimpleNamespace(state=lambda: {"enabled": on, "count": count if on else None, "at": None})


def test_the_facts_are_booked_in_use_people_and_the_next_booking(midday):
    now_booking = event("a", "Stand-up", -10, url=None)          # a booking with no link is a booking all the same
    later = event("b", "Budget review", 60)
    service = make_service(calendar=StubCalendar([now_booking, later]), meeting=StubMeeting(), devices=Counting(0))
    facts = service.building_facts()
    assert facts["booked"] is True and facts["in_use"] is False and facts["counting"] is True and facts["people"] == 0
    assert datetime.fromisoformat(facts["next_start"]) == later.start_time.replace(microsecond=0)
    assert facts["next_title"] == "Budget review"
    assert set(facts) == {"booked", "in_use", "counting", "people", "next_start", "next_title"}
    assert make_service(calendar=StubCalendar([later]), devices=Counting(2)).building_facts()["in_use"] is True
    meeting = StubMeeting()
    meeting.state = MeetingState.CONNECTED
    idle = make_service(calendar=StubCalendar([]), meeting=meeting, devices=Counting(None, on=False)).building_facts()
    assert idle == {"booked": False, "in_use": True, "counting": False, "people": None, "next_start": None, "next_title": None}
