"""What the dashboard may ask of a room (spec 2026-11-29 dashboard device authentication, section 5): its status, and its name and
location through the Settings pages' own editor, on a real ConfigEditor with the root helper's stand-in. Nothing else."""

import json

import pytest
import yaml

from croom import __version__
from croom.dashboard.client import CommandError, DashboardClient
from croom.dashboard.commands import (
    NO_HELPER,
    NO_SETTINGS,
    ONLY_NAME_AND_LOCATION,
    configure_room,
    register_room_commands,
    room_status,
)
from croom.meeting.providers.base import MeetingState
from croom.settings.config_edit import ConfigEditor
from tests.unit.settings.test_schema import HAND_WRITTEN, FakeAdmin


@pytest.fixture
def config_file(tmp_path):
    path = tmp_path / "config.yaml"
    path.write_text(HAND_WRITTEN)
    return path


@pytest.fixture
def admin(config_file):
    return FakeAdmin(config_file)


@pytest.fixture
def editor(config_file, admin):
    return ConfigEditor(config_file, admin)


def client() -> DashboardClient:
    return DashboardClient(config={"url": "http://localhost:3001", "device_info": {"name": "Lab", "platform": "rpi5"}})


async def test_the_rooms_name_and_location_are_saved_as_the_settings_page_saves_them(editor, admin, config_file):
    answer = await configure_room(editor, {"name": "  Board Room ", "location": "Floor 3"})
    assert answer == {"saved": ["room.name", "room.location"], "restart": True, "pending_restart": True}
    # One write, by the root helper, of the whole file: what no page shows is kept as it was
    assert [job for job, _ in admin.calls] == ["write_config"]
    written = yaml.safe_load(config_file.read_text())
    assert written["room"] == {"name": "Board Room", "timezone": "America/Chicago", "location": "Floor 3"}
    assert written["dashboard"] == {"enrollment_token": "s3cret"} and written["tv"] == {"enabled": True, "host": "10.0.0.40"}
    # Settings › Room on the table screen now shows what the dashboard set, and offers the restart it waits for
    assert editor.values("room")["room.name"] == "Board Room" and editor.values("room")["room.location"] == "Floor 3"
    assert editor.pending_restart is True


async def test_one_of_the_two_is_enough_and_no_change_writes_nothing(editor, admin):
    assert await configure_room(editor, {"location": "Floor 3"}) == {"saved": ["room.location"], "restart": True, "pending_restart": True}
    admin.calls.clear()
    assert await configure_room(editor, {"name": "Conference A", "location": "Floor 3"}) == {
        "saved": [], "restart": False, "pending_restart": True}
    assert admin.calls == []


@pytest.mark.parametrize("params, words", [
    ({"name": ""}, "Name can't be blank"),
    ({"name": "   "}, "Name can't be blank"),
    ({"name": "x" * 81}, "Name is at most 80 characters"),
    ({"location": "x" * 81}, "Location is at most 80 characters"),
    ({"name": "two\nlines"}, "Name must be one line of text"),
    ({"name": 7}, "Name must be text"),
    ({"location": ["a"]}, "Location must be text"),
])
async def test_a_value_settings_would_refuse_is_refused_in_the_same_words(editor, admin, config_file, params, words):
    with pytest.raises(CommandError) as refused:
        await configure_room(editor, params)
    assert str(refused.value) == words
    assert admin.calls == [] and config_file.read_text() == HAND_WRITTEN


@pytest.mark.parametrize("params", [
    {}, None, "name", ["name"],
    {"timezone": "Europe/Paris"},                       # not the dashboard's to set: it is the room computer's own (see commands.py)
    {"name": "A", "timezone": "Europe/Paris"},
    {"company": "Acme"},
    {"room.name": "A"},
    {"dashboard.url": "http://evil.example"}, {"control.port": 9000}, {"security.admin_pin": "0000"},
    {"name": "A", "command": "reboot"},
])
async def test_nothing_but_the_name_and_the_location_can_be_set(editor, admin, config_file, params):
    with pytest.raises(CommandError) as refused:
        await configure_room(editor, params)
    assert str(refused.value) == ONLY_NAME_AND_LOCATION
    assert admin.calls == [] and config_file.read_text() == HAND_WRITTEN


async def test_a_room_that_cannot_save_says_why(editor, admin, config_file):
    admin.gone = True
    with pytest.raises(CommandError, match="its settings helper is not running") as refused:
        await configure_room(editor, {"name": "Board Room"})
    assert str(refused.value) == NO_HELPER
    admin.gone, admin.refuse = False, "The settings file changed on the device: load the page again"
    with pytest.raises(CommandError, match="The settings file changed on the device"):
        await configure_room(editor, {"name": "Board Room"})
    with pytest.raises(CommandError) as refused:
        await configure_room(None, {"name": "Board Room"})     # a room whose room page, and so its Settings, is off
    assert str(refused.value) == NO_SETTINGS
    assert config_file.read_text() == HAND_WRITTEN


def test_the_status_says_how_the_room_is_and_nothing_secret(editor, config_file):
    class Meeting:
        state = MeetingState.CONNECTED
        current_meeting = "https://zoom.us/j/123?pwd=secret"

    status = room_status(client(), editor, Meeting(), started=None)
    assert status["software_version"] == __version__ and status["platform"] == "rpi5"
    assert status["room"] == {"name": "Conference A", "location": ""}
    assert status["meeting"] == "connected" and status["pending_restart"] is False
    assert sorted(status) == ["meeting", "pending_restart", "platform", "room", "software_version", "time"]
    said = json.dumps(status)
    assert "s3cret" not in said and "zoom.us" not in said and "10.0.0.40" not in said     # no token, no meeting link, no address


def test_the_status_of_a_room_without_settings_or_meetings_is_still_a_status():
    status = room_status(client())
    assert sorted(status) == ["platform", "software_version", "time"]


async def test_the_room_has_these_two_commands_and_no_others(editor, admin):
    room = client()
    register_room_commands(room, editor=editor)
    assert sorted(room._command_handlers) == ["configure_room", "get_status"]
    assert (await room._command_handlers["configure_room"]({"name": "Board Room"}))["saved"] == ["room.name"]
    status = room._command_handlers["get_status"]({})
    assert status["room"]["name"] == "Board Room" and status["pending_restart"] is True and status["uptime_seconds"] >= 0
