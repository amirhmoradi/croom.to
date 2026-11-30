"""The touch Pi's agent and a room on HTTPS (spec 2026-11-29 HTTPS on the room's pages, section 5.2): its check-ins go over TLS and are
checked against the room's own authority, the one the installer kept, and no other. The room here is the real control service on a real
HTTPS listener; only the touch Pi's machine is a stand-in (fakes.py)."""

import json
from datetime import datetime, timezone

import pytest

from croom.control import authority
from tests.unit.control.https_room import RoomOnHttps
from tests.unit.kiosk_agent.fakes import USER, Device, agent

TOKEN_HEADER = "X-Croom-Device-Token"


@pytest.fixture
def room():
    with RoomOnHttps() as server:
        yield server


def on_https(tmp_path, room, authority_file):
    """A touch Pi set up with the room's HTTPS address, as install-kiosk.sh leaves it: its agent, with the agent's own HTTP."""
    device = Device(tmp_path)
    config = {"url": f"https://127.0.0.1:{room.https_port}/", "user": USER}
    if authority_file is not None:
        config["authority"] = str(authority_file)
    device.paths.config.write_text(json.dumps(config))
    host = device.host()
    host.post, host.room_status = agent.http_post, agent.room_answers     # the real ones: urllib, over TLS
    return agent.Agent(device.paths, host, device.running())


def test_the_agent_checks_in_over_https_with_the_rooms_own_authority(tmp_path, room):
    me = on_https(tmp_path, room, room.authority_file)
    me.start()
    assert me.checkin() == {"state": "pending", "interval": 5}             # the room's real registry, reached over TLS
    waiting = room.service.registry.waiting()
    assert [d["id"] for d in waiting] == [me.identity["id"]]
    room.service.registry.allow(me.identity["id"])
    assert me.checkin()["state"] == "allowed"                              # its token went over TLS, and was taken
    assert me.host.room_status(me.url, **me._trust) is True                # what a Wi-Fi change asks: does the room answer?


def test_a_room_that_is_not_the_one_the_installer_learnt_is_refused(tmp_path, room, caplog):
    """Another authority's certificate at the room's address (someone in between, or a room whose authority was made anew): the
    agent sends nothing to it, not its token and not a report."""
    _, strangers = authority.make_authority("croom-room", datetime.now(timezone.utc))
    (tmp_path / "learnt.pem").write_bytes(strangers)
    me = on_https(tmp_path, room, tmp_path / "learnt.pem")
    me.start()
    assert me.checkin() is None
    assert "Can't reach the room" in caplog.text and "CERTIFICATE_VERIFY_FAILED" in caplog.text
    assert room.service.registry.waiting() == []                           # the room never saw a check-in
    assert me.host.room_status(me.url, **me._trust) is False


def test_an_https_address_with_no_authority_kept_is_never_taken_unchecked(tmp_path, room, caplog):
    me = on_https(tmp_path, room, None)
    me.start()
    assert me.checkin() is None and "CERTIFICATE_VERIFY_FAILED" in caplog.text
    assert room.service.registry.waiting() == []


def test_an_authority_file_that_is_gone_is_said_in_words(tmp_path, room, caplog):
    me = on_https(tmp_path, room, tmp_path / "gone.pem")
    me.start()
    assert me.checkin() is None
    assert "the room's certificate authority in" in caplog.text and "cannot be read" in caplog.text


def test_an_http_room_is_asked_exactly_as_before(tmp_path):
    """No authority, no TLS settings: the stand-in room of every other test takes the three things it always took."""
    device = Device(tmp_path)
    me = device.agent()
    me.start()
    assert me._trust == {} and me.checkin() == {"state": "pending", "interval": 5}
    assert agent.room_context("http://croom-room-3.local:8080/", "/etc/croom-kiosk/room-authority.pem") is None


def test_an_update_sets_the_kiosk_up_again_with_the_https_address_and_fetches_no_authority(tmp_path, room):
    """The update runs the new version's install-kiosk.sh in its agent mode (KIOSK_FROM_AGENT), which keeps the authority it has."""
    me = on_https(tmp_path, room, room.authority_file)
    device_runner = me.host.run
    from tests.unit.kiosk_agent.fakes import A
    code, _ = me.setup(A)
    assert code == 0
    assert device_runner.calls[-1][-2:] == ["--url", f"https://127.0.0.1:{room.https_port}/"]
    assert device_runner.envs[-1]["KIOSK_FROM_AGENT"] == "1"
