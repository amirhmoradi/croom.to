"""A room's first run (docs/quick-start.md), at the API: the mark the installer leaves, /api/status's `setup`, /api/setup's reading of
the room (where the room page is, and where each thing a single room may want stands), the two ways the first run ends for good (the
room's first call, Get started hidden), and what a join that fails is told first while the room lacks what its platform needs."""

import json
import logging
import threading

import pytest
import yaml

from croom.control.qr import matrix
from croom.control.service import ADD_ZOOM_KEYS_HINT, SIGN_IN_TO_GOOGLE_HINT, ControlService
from croom.core.config import Config
from croom.meeting.providers.base import MeetingState
from croom.settings.pin import PinStore
from tests.unit.control.test_service import StubCalendar, StubMeeting, StubTv, client_factory, make_service, wait_until  # noqa: F401  (client_factory is a fixture)
from tests.unit.settings.test_credentials import ZOOM

JSON = {"Content-Type": "application/json"}
HOME = {"url": "http://192.168.1.20:8080/", "name_url": "http://raspberrypi.local:8080/"}
SHOWN = dict(HOME, qr=matrix(HOME["url"]))     # what the room answers: the two addresses, and the first as a QR code
NOWHERE = {"url": None, "name_url": None, "qr": None}


class SignedMeeting(StubMeeting):
    """A meeting service whose Google sign-in can be read, as the real one's is (sign_in_state)."""

    def __init__(self, signed_in=False, **kwargs):
        super().__init__(**kwargs)
        self.signed_in = signed_in
        self.fail_sign_in = None

    def sign_in_state(self):
        if self.fail_sign_in is not None:
            raise self.fail_sign_in
        return {"configured": True, "profile_dir": "/var/lib/croom/meet-profile", "active": False, "last": None,
                "signed_in": self.signed_in, "address": "room@example.com" if self.signed_in else None}


def first_run_room(tmp_path, marked=True, **kwargs):
    """A service whose data files are in tmp_path, on its first run when `marked` (the installer's mark is there)."""
    mark = tmp_path / "first-run"
    if marked:
        mark.write_text("")
    kwargs.setdefault("meeting", SignedMeeting())
    kwargs.setdefault("addresses", lambda port, host: dict(HOME))
    return make_service(settings_file=str(tmp_path / "control-settings.json"), config_file=str(tmp_path / "config.yaml"),
                        first_run_file=str(mark), **kwargs), mark


def with_zoom_keys(tmp_path):
    """The room's config names a Zoom keys file that is one (as Settings, Meetings leaves it)."""
    keys = tmp_path / "zoom-credentials.json"
    keys.write_text(json.dumps(ZOOM))
    (tmp_path / "config.yaml").write_text(yaml.safe_dump({"version": 2, "meeting": {"zoom_credentials_path": str(keys)}}))


async def test_a_room_with_the_installers_mark_is_on_its_first_run_and_any_other_is_not(tmp_path, client_factory):  # noqa: F811
    service, _ = first_run_room(tmp_path)
    client = await client_factory(service)
    assert (await (await client.get("/api/status")).json())["setup"] == {"first_run": True}
    (tmp_path / "b").mkdir()
    unmarked, _ = first_run_room(tmp_path / "b", marked=False)                      # a room set up before, or given its config
    assert (await (await (await client_factory(unmarked)).get("/api/status")).json())["setup"] == {"first_run": False}
    plain = await client_factory(make_service(meeting=StubMeeting()))             # a config that names no mark at all (a developer's)
    assert (await (await plain.get("/api/status")).json())["setup"] == {"first_run": False}
    assert (await (await plain.get("/api/setup")).json())["first_run"] is False


def test_the_agent_looks_for_the_mark_in_the_data_directory(tmp_path):
    """from_config: first-run beside the room's other data files, where installer/install.sh leaves it (mark_first_run)."""
    config = Config()
    config.data_dir = str(tmp_path)
    (tmp_path / "first-run").write_text("")
    service = ControlService.from_config(config, meeting=StubMeeting())
    assert service.config["first_run_file"] == str(tmp_path / "first-run") and service._status()["setup"] == {"first_run": True}


async def test_setup_reads_the_room_where_the_page_is_and_where_each_thing_stands(tmp_path, client_factory):  # noqa: F811
    service, _ = first_run_room(tmp_path, calendar=StubCalendar(connected=False), tv=StubTv(configured=False, paired=False))
    client = await client_factory(service)
    answer = await (await client.get("/api/setup")).json()
    assert answer == {"first_run": True, "addresses": SHOWN,
                      "items": {"pin": False, "google": False, "zoom": False, "calendar": False, "tv": False}}
    assert len(answer["addresses"]["qr"]) == 25 and set("".join(answer["addresses"]["qr"])) == {"0", "1"}   # version 2: 25 modules a side


async def test_setup_follows_the_room_as_each_thing_is_done(tmp_path, client_factory):  # noqa: F811
    meeting, calendar, tv = SignedMeeting(), StubCalendar(connected=False), StubTv(configured=False, paired=False)
    service, _ = first_run_room(tmp_path, meeting=meeting, calendar=calendar, tv=tv)
    client = await client_factory(service)

    async def items():
        return (await (await client.get("/api/setup")).json())["items"]

    PinStore(tmp_path / "settings-pin.json").set_pin("2468")
    assert (await items())["pin"] is True
    meeting.signed_in = True
    assert (await items())["google"] is True
    with_zoom_keys(tmp_path)
    assert (await items())["zoom"] is True
    calendar.connected = True
    assert (await items())["calendar"] is True
    tv.configured = True                                   # found, and not paired yet: not done
    assert (await items())["tv"] is False
    tv.paired = True
    assert await items() == {"pin": True, "google": True, "zoom": True, "calendar": True, "tv": True}


async def test_setup_tells_no_secret(tmp_path, client_factory):  # noqa: F811
    """Open to all, as the status is: it says that the room is signed in and has keys, never as whom or what they are."""
    with_zoom_keys(tmp_path)
    PinStore(tmp_path / "settings-pin.json").set_pin("2468")
    service, _ = first_run_room(tmp_path, meeting=SignedMeeting(signed_in=True))
    client = await client_factory(service)
    text = await (await client.get("/api/setup")).text()
    for secret in ("room@example.com", "2468", ZOOM["sdk_client_id"], ZOOM["sdk_client_secret"], "zoom-credentials.json", "meet-profile"):
        assert secret not in text, secret


async def test_a_zoom_keys_file_that_is_not_one_is_not_done(tmp_path, client_factory):  # noqa: F811
    keys = tmp_path / "zoom-credentials.json"
    keys.write_text("{}")
    (tmp_path / "config.yaml").write_text(yaml.safe_dump({"version": 2, "meeting": {"zoom_credentials_path": str(keys)}}))
    service, _ = first_run_room(tmp_path)
    assert (await (await (await client_factory(service)).get("/api/setup")).json())["items"]["zoom"] is False


async def test_a_platform_the_room_does_not_join_has_no_row_and_one_it_cannot_read_neither(tmp_path, client_factory):  # noqa: F811
    service, _ = first_run_room(tmp_path, meeting=SignedMeeting(platforms=("zoom",)))
    client = await client_factory(service)
    assert set((await (await client.get("/api/setup")).json())["items"]) == {"pin", "zoom", "calendar", "tv"}
    (tmp_path / "b").mkdir()
    meeting = SignedMeeting()
    meeting.fail_sign_in = OSError("the profile cannot be read")
    service, _ = first_run_room(tmp_path / "b", meeting=meeting)
    assert "google" not in (await (await (await client_factory(service)).get("/api/setup")).json())["items"]
    (tmp_path / "c").mkdir()
    bare = StubMeeting()
    bare.sign_in_state = None                                                      # a meeting service with no sign-in to read
    service, _ = first_run_room(tmp_path / "c", meeting=bare)
    assert "google" not in (await (await (await client_factory(service)).get("/api/setup")).json())["items"]


async def test_the_address_is_looked_up_off_the_loop_and_kept_for_a_while(tmp_path, client_factory, monkeypatch):  # noqa: F811
    looks = []

    def look(port, host):
        looks.append((port, host, threading.current_thread() is threading.main_thread()))
        return dict(HOME)

    service, _ = first_run_room(tmp_path, addresses=look, port=8080)
    client = await client_factory(service)
    for _ in range(3):
        assert (await (await client.get("/api/setup")).json())["addresses"] == SHOWN
    assert looks == [(8080, "127.0.0.1", False)]                                   # once for the three, and not on the loop's thread
    monkeypatch.setattr("croom.control.service.ADDRESSES_KEPT_S", 0.0)             # the keeping time is over: asked again
    await client.get("/api/setup")
    assert len(looks) == 2


async def test_a_look_for_the_address_that_fails_leaves_the_screen_without_one(tmp_path, client_factory, caplog):  # noqa: F811
    def broken(port, host):
        raise RuntimeError("no interfaces today")

    service, _ = first_run_room(tmp_path, addresses=broken)
    client = await client_factory(service)
    answer = await (await client.get("/api/setup")).json()
    assert answer["addresses"] == NOWHERE and answer["first_run"] is True
    assert "Could not work out this device's address" in caplog.text


async def test_hiding_get_started_ends_the_first_run_for_good(tmp_path, client_factory, caplog):  # noqa: F811
    caplog.set_level(logging.INFO, logger="croom.control.service")
    service, mark = first_run_room(tmp_path)
    client = await client_factory(service)
    assert (await client.post("/api/setup/dismiss", data="{}")).status == 415       # not JSON: a cross-site form cannot hide it
    assert mark.exists()
    response = await client.post("/api/setup/dismiss", json={})
    assert response.status == 200 and await response.json() == {"first_run": False}
    assert not mark.exists()
    assert (await (await client.get("/api/status")).json())["setup"] == {"first_run": False}
    assert "The room's first run is over: Get started was hidden on the room page" in caplog.text
    assert (await (await client.post("/api/setup/dismiss", json={})).json()) == {"first_run": False}   # again: nothing to do, no error
    restarted, _ = first_run_room(tmp_path, marked=False)                             # the room restarts: the mark is gone, and so is the first run
    assert restarted._status()["setup"] == {"first_run": False}


async def test_the_rooms_first_call_ends_the_first_run_for_good(tmp_path, client_factory):  # noqa: F811
    meeting = SignedMeeting(signed_in=True)
    service, mark = first_run_room(tmp_path, meeting=meeting)
    await service.start()
    try:
        meeting.set_state(MeetingState.JOINING)
        assert mark.exists() and service._status()["setup"] == {"first_run": True}     # joining is not a call yet
        meeting.set_state(MeetingState.ERROR)
        assert mark.exists()                                                           # nor is a join that failed
        meeting.set_state(MeetingState.CONNECTED)
        assert not mark.exists() and service._status()["setup"] == {"first_run": False}
        meeting.set_state(MeetingState.IDLE)
        assert service._status()["setup"] == {"first_run": False}                      # the call is over: it does not come back
    finally:
        await service.stop()


async def test_a_mark_that_cannot_be_removed_still_ends_the_first_run_and_says_why(tmp_path, client_factory, caplog, monkeypatch):  # noqa: F811
    service, mark = first_run_room(tmp_path)

    def refuse(self, missing_ok=False):
        raise PermissionError(13, "Permission denied")

    monkeypatch.setattr(type(mark), "unlink", refuse)
    client = await client_factory(service)
    assert await (await client.post("/api/setup/dismiss", json={})).json() == {"first_run": False}
    assert "the first-run screen comes back when the room restarts" in caplog.text


async def test_a_join_that_fails_on_a_first_run_says_what_the_room_lacks_first(tmp_path, client_factory):  # noqa: F811
    meeting = SignedMeeting()
    service, _ = first_run_room(tmp_path, meeting=meeting)
    client = await client_factory(service)

    async def failed_join(url, words):
        meeting.fail_with = RuntimeError(words)
        assert (await client.post("/api/meeting/join", json={"url": url})).status == 202
        await wait_until(lambda: service._task.done())
        error = (await (await client.get("/api/status")).json())["meeting"]["error"]
        await client.post("/api/meeting/leave", json={})
        return error

    meet = await failed_join("abc-defg-hij", "Could not find Meet's join button")
    assert meet == f"{SIGN_IN_TO_GOOGLE_HINT} Could not find Meet's join button"
    assert meet.startswith("The room is not signed in to Google, which Google Meet needs: open Options, Settings, Meetings, then Sign in to Google.")
    zoom = await failed_join("5590000559", "Zoom join button stayed disabled")
    assert zoom == f"{ADD_ZOOM_KEYS_HINT} Zoom join button stayed disabled"
    # With what the platform needs in place, the refusal is the platform's own words
    meeting.signed_in = True
    with_zoom_keys(tmp_path)
    assert await failed_join("abc-defg-hij", "The host did not admit the room in time") == "The host did not admit the room in time"
    assert await failed_join("5590000559", "Zoom needs the meeting passcode") == "Zoom needs the meeting passcode"


async def test_a_room_past_its_first_run_is_told_the_platforms_own_words_alone(tmp_path, client_factory):  # noqa: F811
    """Nothing changes for a room that was set up before: no hint, whatever it has or lacks."""
    meeting = SignedMeeting()
    meeting.fail_with = RuntimeError("Could not find Meet's join button")
    service, _ = first_run_room(tmp_path, marked=False, meeting=meeting)
    client = await client_factory(service)
    await client.post("/api/meeting/join", json={"url": "abc-defg-hij"})
    await wait_until(lambda: service._task.done())
    assert (await (await client.get("/api/status")).json())["meeting"]["error"] == "Could not find Meet's join button"


async def test_an_address_too_long_for_a_qr_code_is_given_in_words_alone(tmp_path, client_factory):  # noqa: F811
    long = {"url": "http://" + "a-very-long-name-for-one-room." * 4 + "example.com:8080/", "name_url": None}
    service, _ = first_run_room(tmp_path, addresses=lambda port, host: dict(long))
    client = await client_factory(service)
    assert (await (await client.get("/api/setup")).json())["addresses"] == dict(long, qr=None)
