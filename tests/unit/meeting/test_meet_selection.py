"""
The google_meet platform is built from the config: the signed-in profile folder
and the room's name (spec 2026-10-07 Google Meet, section 4.2).
"""

from pathlib import Path

from croom.core.config import Config
from croom.meeting.providers import build_provider
from croom.meeting.providers.google_meet import GoogleMeetProvider


def test_config_round_trips_the_profile_dir():
    config = Config.from_dict({"meeting": {"google_profile_dir": "/var/lib/croom/meet-profile"}})
    assert config.meeting.google_profile_dir == "/var/lib/croom/meet-profile"
    assert Config.from_dict(config.to_dict()).meeting.google_profile_dir == "/var/lib/croom/meet-profile"
    assert Config().meeting.google_profile_dir == ""


def test_meet_provider_gets_the_display_and_the_room_name():
    from croom.meeting.display import TvDisplay
    config = Config.from_dict({"room": {"name": "Room 3"}, "meeting": {"google_profile_dir": "/tmp/meet-profile"}})
    display = TvDisplay.from_config(config)
    provider = build_provider("google_meet", config, display)
    assert isinstance(provider, GoogleMeetProvider)
    assert provider.display is display and display.profile_dir == Path("/tmp/meet-profile")
    assert provider.room_name == "Room 3"


def test_meet_knows_its_own_tile_by_the_name_it_joined_under_then_the_room_s_name():
    provider = build_provider("google_meet", Config.from_dict({"room": {"name": "Room 3"}}), None)
    assert provider._own_names() == ["Room 3"]
    provider._name_in_call = "Boardroom"        # Name in meetings, which a guest browser types into Meet's name field
    assert provider._own_names() == ["Boardroom", "Room 3"]
    provider._name_in_call = "Room 3"
    assert provider._own_names() == ["Room 3"]


def test_meet_provider_without_a_room_name_is_called_conference_room():
    provider = build_provider("google_meet", Config.from_dict({"room": {"name": ""}}), None)
    assert provider.display is None
    assert provider.room_name == "Conference Room"
