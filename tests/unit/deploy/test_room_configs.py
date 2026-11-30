"""
Every shipped room config must load through the agent's Config so a typo
surfaces here and not at first boot on a Pi.
"""

import json
import logging
import subprocess
from pathlib import Path

import pytest
import yaml

from croom.core.config import (
    DEFAULT_ACKNOWLEDGE,
    DEFAULT_REACTIONS,
    Config,
    ControlsConfig,
    DialogsConfig,
)

ROOMS = sorted((Path(__file__).resolve().parents[3] / "deploy" / "rooms").glob("room-*.yaml"))


@pytest.mark.parametrize("path", ROOMS, ids=lambda p: p.name)
def test_room_configs_load(path):
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    config = Config.from_dict(data)
    assert config.control.enabled is True
    assert config.control.port == 8080
    assert config.dashboard.enabled is True
    assert config.dashboard.enrollment_token == "REPLACE_WITH_TOKEN_FROM_DASHBOARD"
    assert "REPLACE_WITH_DASHBOARD_ADDRESS" in config.dashboard.url
    assert config.meeting.platforms == ["zoom", "google_meet"]
    assert config.ai.enabled is False
    assert config.calendar.providers == ["google"]
    assert config.calendar.google_credentials_path == "/etc/croom/google-service-account.json"
    assert config.calendar.google_calendar_id == "REPLACE_WITH_ROOM_CALENDAR_ID"
    assert config.meeting.zoom_credentials_path == "/etc/croom/zoom-credentials.json"
    assert config.meeting.google_profile_dir == "/var/lib/croom/meet-profile"


@pytest.mark.parametrize("path", ROOMS, ids=lambda p: p.name)
def test_room_configs_write_out_the_dialog_and_control_settings_at_their_defaults(path, caplog):
    """The room setup guide copies these files: they carry the dialogs and controls settings (spec 2026-10-13, section 8) as the agent
    would default them (Zoom's own reaction names, the notices it acknowledges), so an admin edits what is there."""
    text = path.read_text(encoding="utf-8")
    data = yaml.safe_load(text)
    assert data["meeting"]["dialogs"] == {"acknowledge": DEFAULT_ACKNOWLEDGE, "ask_everything": False}
    assert data["meeting"]["controls"] == {"reactions": DEFAULT_REACTIONS}
    assert "Dialogs Zoom draws over the TV" in text and "ask_everything: true makes them all wait" in text
    caplog.set_level(logging.WARNING, logger="croom.core.config")
    config = Config.from_dict(data)
    assert config.meeting.dialogs == DialogsConfig() and config.meeting.controls == ControlsConfig()
    assert not caplog.records


def test_there_are_three_rooms():
    assert [p.name for p in ROOMS] == ["room-1.yaml", "room-2.yaml", "room-3.yaml"]


@pytest.mark.parametrize("path", ROOMS, ids=lambda p: p.name)
def test_unfilled_room_configs_never_poll_google(path):
    # A device installed with the placeholders left in must log one line and serve the room page,
    # never poll Google (spec 2026-09-25 section 4.2).
    from croom.calendar.service import google_not_configured_reason
    config = Config.from_dict(yaml.safe_load(path.read_text(encoding="utf-8")))
    assert google_not_configured_reason(config.calendar) is not None


def test_git_ignores_a_real_service_account_key():
    repo = Path(__file__).resolve().parents[3]
    for name in ("google-service-account.json", "deploy/rooms/google-service-account.json"):
        assert subprocess.run(["git", "check-ignore", "-q", name], cwd=repo).returncode == 0, name


def test_zoom_credentials_template_is_all_placeholders():
    from croom.meeting.zoom_auth import zoom_not_configured_reason
    template = Path(__file__).resolve().parents[3] / "deploy" / "rooms" / "zoom-credentials.example.json"
    data = json.loads(template.read_text(encoding="utf-8"))
    assert set(data) == {"sdk_client_id", "sdk_client_secret", "account_id", "s2s_client_id", "s2s_client_secret", "room_user"}
    assert all(value.startswith("REPLACE_") for value in data.values())
    assert zoom_not_configured_reason(str(template)).startswith("sdk_client_id is missing or still REPLACE")


def test_jitsi_credentials_template_is_all_placeholders_and_a_real_one_is_ignored():
    # The key of a Jitsi Meet server that asks for a token (spec 2026-11-29): the template is no key, and a real one is never committed
    from croom.meeting.jitsi_auth import jitsi_not_configured_reason
    repo = Path(__file__).resolve().parents[3]
    template = repo / "deploy" / "rooms" / "jitsi-credentials.example.json"
    data = json.loads(template.read_text(encoding="utf-8"))
    assert set(data) == {"domain", "app_id", "app_secret"}
    assert all(value.startswith("REPLACE_") for value in data.values())
    assert jitsi_not_configured_reason(str(template)).startswith("it does not name its server")
    for name in ("jitsi-credentials.json", "deploy/rooms/jitsi-credentials.json"):
        assert subprocess.run(["git", "check-ignore", "-q", name], cwd=repo).returncode == 0, name
    assert subprocess.run(["git", "check-ignore", "-q", "deploy/rooms/jitsi-credentials.example.json"], cwd=repo).returncode == 1
    readme = (repo / "deploy" / "rooms" / "README.md").read_text(encoding="utf-8")
    assert "`jitsi-credentials.example.json`" in readme and "not yet in a real room" in readme


def test_the_room_configs_join_no_jitsi_server_until_one_is_named():
    from croom.core.config import load_config
    repo = Path(__file__).resolve().parents[3]
    for number in (1, 2, 3):
        config = load_config(str(repo / "deploy" / "rooms" / f"room-{number}.yaml"))
        assert config.meeting.jitsi_domains == [] and "jitsi" not in config.meeting.platforms


def test_git_ignores_real_zoom_credentials():
    repo = Path(__file__).resolve().parents[3]
    for name in ("zoom-credentials.json", "deploy/rooms/zoom-credentials.json"):
        assert subprocess.run(["git", "check-ignore", "-q", name], cwd=repo).returncode == 0, name
    assert subprocess.run(["git", "check-ignore", "-q", "deploy/rooms/zoom-credentials.example.json"], cwd=repo).returncode == 1


@pytest.mark.parametrize("path", ROOMS, ids=lambda p: p.name)
def test_room_configs_carry_one_tv_block_switched_off_with_a_real_line(path):
    """Every room file ships the room's LG TV switched off, so a room without one behaves as it did, and the guide says to change the
    block that is there: the file has one tv: key (two load with the last silently winning), and its first line is a real
    `enabled: false`, because a tv: block of only comments is null and the agent's config refuses it."""
    text = path.read_text(encoding="utf-8")
    assert [line for line in text.splitlines() if line.startswith("tv:")] == ["tv:"]
    data = yaml.safe_load(text)
    assert data["tv"] == {"enabled": False}
    config = Config.from_dict(data)
    assert config.tv.enabled is False
    assert config.tv == Config().tv            # the other keys are the defaults: nothing is set until the room's TV is


def test_a_tv_block_of_only_comments_is_read_as_the_tv_defaults_and_the_rest_of_the_file_stands():
    """YAML reads a block whose keys are all commented out as null; the config takes an empty section as that section's defaults
    (the TV switched off) and keeps the rest of the file. The room files still write `enabled: false` out, so it is plain to read."""
    data = yaml.safe_load("room:\n  name: \"Boardroom\"\ntv:\n  # host: \"10.0.0.41\"\n")
    assert data == {"room": {"name": "Boardroom"}, "tv": None}
    config = Config.from_dict(data)
    assert config.tv == Config().tv and config.tv.enabled is False
    assert config.room.name == "Boardroom"
