"""
The quick start of installer/install.sh (docs/quick-start.md), without root or apt: the script read from a pipe, as the one-line
command reads it; --name; the config it writes for a single room when the machine has none; the mark of a room on its first run;
and what the installer says last. An install with --config, and a second run on a room that has a config, are as they were.

The whole of it, for real, is .github/scripts/pc_install_check.sh quick, which CI runs in a Debian 13 container.
"""

import logging
import os
import subprocess
from pathlib import Path

import pytest
import yaml

from croom.core.config import Config
from croom.settings import schema

REPO = Path(__file__).resolve().parents[3]
SCRIPT = REPO / "installer" / "install.sh"


def run_bash(snippet, *args, env=None):
    merged = dict(os.environ)
    merged.update(env or {})
    return subprocess.run(["bash", "-c", snippet, "_", *args], capture_output=True, text=True, env=merged, cwd=REPO)


def piped(*options):
    """The installer read from a pipe with these options, as `curl ... | sudo bash -s -- OPTIONS` reads it."""
    with open(SCRIPT, "rb") as script:
        return subprocess.run(["bash", "-s", "--", *options], stdin=script, capture_output=True, text=True, cwd=REPO)


def write_config(tmp_path, name=None, hostname="raspberrypi", before=""):
    """create_config and mark_first_run with the folders in tmp_path, on a machine called `hostname`; `name` is --name's."""
    result = run_bash(
        f'source {SCRIPT}; MACHINE="$2"; hostname() {{ echo "$MACHINE"; }}; CONFIG_DIR={tmp_path}/etc; DATA_DIR={tmp_path}/data; CROOM_USER=$(id -un); '
        f'ROOM_NAME="$1"; {before} create_config; mark_first_run; echo "fresh=$FRESH_CONFIG"', name or "", hostname)
    assert result.returncode == 0, result.stderr
    return result


def config_of(tmp_path):
    return yaml.safe_load((tmp_path / "etc" / "config.yaml").read_text())


# --- The one-line command


def test_read_from_a_pipe_the_installer_runs():
    """`curl ... | sudo bash` (the command the project's issues use): bash then names no source file, and the script's last lines used
    to take that for being sourced by a test, so the whole script was read and nothing ran, without a word."""
    result = piped("--help")
    assert result.returncode == 0
    assert "--name NAME" in result.stdout and "--config FILE" in result.stdout
    assert "Usage: curl -fsSL <this script's address> | sudo bash -s -- [options]" in result.stdout


def test_read_from_a_pipe_its_options_are_checked_before_anything_is_done():
    result = piped("--no-such-option")
    assert result.returncode == 1 and "Unknown option: --no-such-option" in result.stdout + result.stderr
    result = piped("--name", "")
    assert result.returncode == 1 and "--name needs the room's name" in result.stdout + result.stderr


def test_sourced_the_installer_runs_nothing():
    """The tests source it for its functions: nothing may run then, with or without arguments."""
    result = run_bash(f"source {SCRIPT}; echo sourced", "--help")
    assert result.returncode == 0 and result.stdout == "sourced\n"


def test_run_as_a_file_it_still_runs():
    result = run_bash(f"bash {SCRIPT} --help")
    assert result.returncode == 0 and result.stdout.startswith(f"Usage: {SCRIPT} [options]")


# --- --name


@pytest.mark.parametrize("name, words", [("", "--name needs the room's name"), ("   ", "--name needs the room's name"),
                                         ("two\nlines", "one line of plain text"), ("tab\there", "one line of plain text"),
                                         ("x" * 81, "80 characters at most")])
def test_a_name_that_cannot_be_a_rooms_is_refused_before_the_install(name, words):
    result = run_bash(f'bash {SCRIPT} --name "$1"', name)
    assert result.returncode == 1 and words in result.stdout + result.stderr
    assert "Checking platform" not in result.stdout                                   # refused at the options: nothing was begun


def test_name_without_a_value_is_refused():
    result = run_bash(f"bash {SCRIPT} --name")
    assert result.returncode == 1 and "--name needs the room's name" in result.stdout + result.stderr


def test_name_with_a_config_file_is_refused_before_the_install(tmp_path):
    """The file names its own room: two names for one room would leave a person guessing which was kept."""
    room = tmp_path / "room.yaml"
    room.write_text("version: 2\nroom:\n  name: Room 9\n")
    for options in (f'--name "Board room" --config {room}', f'--config {room} --name "Board room"'):
        result = run_bash(f"bash {SCRIPT} {options}")
        assert result.returncode == 1, options
        assert "with --config the room's name is the file's own" in result.stdout + result.stderr
        assert "Checking platform" not in result.stdout


def test_help_says_what_no_options_does():
    result = run_bash(f"bash {SCRIPT} --help")
    assert "--name NAME     The room's name, for an install without --config (default: this machine's name)" in result.stdout
    assert "this sets up a single room that needs no file edited" in result.stdout
    assert "docs/quick-start.md" in result.stdout


# --- The config the installer writes


def test_the_room_is_named_after_the_machine_when_nobody_names_it(tmp_path):
    write_config(tmp_path, hostname="raspberrypi")
    assert config_of(tmp_path)["room"]["name"] == "raspberrypi"


def test_only_the_first_label_of_the_machines_name_is_the_rooms(tmp_path):
    write_config(tmp_path, hostname="room-12.office.example.com")
    assert config_of(tmp_path)["room"]["name"] == "room-12"


def test_a_machine_with_no_name_gives_a_conference_room(tmp_path):
    write_config(tmp_path, hostname="")
    assert config_of(tmp_path)["room"]["name"] == "Conference Room"


@pytest.mark.parametrize("name", ["Board room", 'Salle "Zoé" & co: #1', "back\\slash's", "{braces}, [brackets] and a - dash", "yes", "0123", "~",
                                  "Größe 100% $HOME `id` $(id)", "x" * 80, "-n", "-e \\t", "%s %d"])
def test_a_name_is_written_as_it_was_given_whatever_it_holds(tmp_path, name):
    """A YAML string in double quotes: quotes, a backslash, a colon, a hash, a word YAML reads as true or a number, and what a shell
    would expand all come back as the letters that were typed."""
    result = write_config(tmp_path, name=name)
    assert config_of(tmp_path)["room"]["name"] == name
    assert Config.from_dict(config_of(tmp_path)).room.name == name
    assert "for a single room named" in result.stdout


def test_a_names_outer_spaces_are_dropped(tmp_path):
    write_config(tmp_path, name="  Board room  ")
    assert config_of(tmp_path)["room"]["name"] == "Board room"


def test_the_config_is_a_single_rooms_with_no_dashboard_no_calendar_and_no_tv_control(tmp_path, caplog):
    write_config(tmp_path, name="Board room")
    data = config_of(tmp_path)
    caplog.set_level(logging.WARNING, logger="croom.core.config")
    config = Config.from_dict(data)
    assert not caplog.records                                                         # the file loads without a word from the config
    assert config.dashboard.enabled is False and config.dashboard.url == "" and config.dashboard.enrollment_token == ""
    assert config.calendar.providers == []                                            # no calendar: the calendar service stays idle, and says nothing
    assert config.tv.enabled is False and config.laptop.enabled is False and config.ai.enabled is False
    assert config.meeting.platforms == ["zoom", "google_meet"]
    assert config.meeting.zoom_credentials_path == ""
    assert config.control.enabled is True and config.control.host == "0.0.0.0" and config.control.port == 8080
    text = (tmp_path / "etc" / "config.yaml").read_text()
    assert "REPLACE" not in text                                                      # nothing for a person to fill in
    assert "A single room reports to no dashboard. To add one: Settings, AI & dashboard." in text
    assert "A single room reads no calendar. To add one: Settings, Calendar" in text


def test_the_room_has_the_folder_its_google_sign_in_is_kept_in(tmp_path):
    """Sign in to Google (Settings, Meetings) works from the room's first start: no folder to choose, no restart for it. It is the
    folder create_directories makes, mode 700, and the one the room page offers a room that has none."""
    from croom.control.service import DEFAULT_GOOGLE_PROFILE
    write_config(tmp_path)
    assert Config.from_dict(config_of(tmp_path)).meeting.google_profile_dir == DEFAULT_GOOGLE_PROFILE == "/var/lib/croom/meet-profile"
    text = SCRIPT.read_text()
    assert 'mkdir -p "$DATA_DIR/meet-profile"' in text and 'DATA_DIR="/var/lib/croom"' in text


def test_zoom_keys_given_to_the_installer_are_the_rooms_from_its_first_start(tmp_path):
    """--zoom-credentials with no --config: the keys file is installed, and the config the installer writes names it. (It did not
    before: the file sat in /etc/croom and the room went on without it.)"""
    from croom.meeting.zoom_auth import zoom_not_configured_reason
    keys = tmp_path / "my-zoom.json"
    keys.write_text('{"sdk_client_id": "sdkid", "sdk_client_secret": "sdksecret"}')
    write_config(tmp_path, before=f"ZOOM_CREDENTIALS_FILE={keys}; mkdir -p $CONFIG_DIR; install_zoom_credentials;")
    config = Config.from_dict(config_of(tmp_path))
    assert config.meeting.zoom_credentials_path == str(tmp_path / "etc" / "zoom-credentials.json")
    assert zoom_not_configured_reason(config.meeting.zoom_credentials_path) is None      # the room joins Zoom through the SDK with them
    assert config.meeting.google_profile_dir == "/var/lib/croom/meet-profile" and config.meeting.dialogs.ask_everything is False   # the rest of the section is whole


def test_without_zoom_keys_the_config_names_no_keys_file(tmp_path):
    write_config(tmp_path)
    assert "zoom_credentials_path" not in (tmp_path / "etc" / "config.yaml").read_text()


def test_settings_takes_every_value_of_the_config_so_that_its_pages_can_save(tmp_path):
    """A value Settings refuses blocks every save from every page until it is put right: the config the installer writes must hold none."""
    write_config(tmp_path, name="Board room")
    data = config_of(tmp_path)
    refused = {}
    for setting in schema.SCHEMA:
        value = data
        for part in setting.path.split("."):
            value = value.get(part) if isinstance(value, dict) else None
        if value is None:
            continue
        try:
            schema.validate(setting.path, value)
        except schema.SettingError as e:
            refused[setting.path] = str(e)
    assert refused == {}


def test_the_config_is_the_room_users_alone_to_read(tmp_path):
    write_config(tmp_path)
    assert oct((tmp_path / "etc" / "config.yaml").stat().st_mode & 0o777) == "0o640"


# --- The mark of a room on its first run


def test_a_room_the_installer_wrote_the_config_for_is_marked_as_on_its_first_run(tmp_path):
    result = write_config(tmp_path)
    mark = tmp_path / "data" / "first-run"
    assert "fresh=yes" in result.stdout
    assert mark.is_file() and mark.read_text() == "" and oct(mark.stat().st_mode & 0o777) == "0o644"
    assert "This room is on its first run" in result.stdout


def test_a_room_that_has_a_config_is_left_as_it_is_and_is_not_marked(tmp_path):
    """An update, or a second run: the config is kept to the letter, and the first run does not come back."""
    (tmp_path / "etc").mkdir()
    (tmp_path / "etc" / "config.yaml").write_text("version: 2\nroom:\n  name: Room 9\n")
    result = write_config(tmp_path)
    assert (tmp_path / "etc" / "config.yaml").read_text() == "version: 2\nroom:\n  name: Room 9\n"
    assert "fresh=\n" in result.stdout and "Configuration already exists, skipping" in result.stdout
    assert not (tmp_path / "data").exists()


def test_a_name_given_to_a_room_that_has_a_config_changes_nothing_and_says_so(tmp_path):
    (tmp_path / "etc").mkdir()
    (tmp_path / "etc" / "config.yaml").write_text("version: 2\nroom:\n  name: Room 9\n")
    result = write_config(tmp_path, name="Board room")
    assert config_of(tmp_path)["room"]["name"] == "Room 9"
    assert "--name changed nothing: change its name on the room page, under Options, Settings, Room" in result.stdout + result.stderr


def test_a_room_given_its_config_is_not_marked(tmp_path):
    """--config is the fleet's way: the guides lead that room, and its TV and room page are as they always were."""
    room = tmp_path / "room.yaml"
    room.write_text("version: 2\nroom:\n  name: Room 9\n")
    result = write_config(tmp_path, before=f"ROOM_CONFIG={room};")
    assert (tmp_path / "etc" / "config.yaml").read_text() == room.read_text()
    assert "fresh=\n" in result.stdout and not (tmp_path / "data").exists()


def test_both_installs_mark_the_first_run_right_after_the_config_is_written():
    text = SCRIPT.read_text()
    for start in ("\nmain() {", "\nmain_pc() {"):
        body = text.split(start, 1)[1].split("\n}\n", 1)[0]
        assert body.index("create_directories") < body.index("create_config") < body.index("mark_first_run") < body.index("keep_good_config"), start


# --- What the installer says last


def test_a_quick_start_ends_with_a_reboot_and_the_tv_and_no_file_to_edit():
    result = run_bash(f"source {SCRIPT}; hostname() {{ echo room; }}; FRESH_CONFIG=yes; print_completion")
    assert result.returncode == 0, result.stderr
    assert "1. Reboot this device: sudo reboot. The room starts by itself, and the TV says where to open the room page." in result.stdout
    assert "2. Open that address on a phone or laptop on the same network, and follow Get started there:" in result.stdout
    assert "Sign in to Google to join Google Meet, or add Zoom keys to join Zoom. The rest is optional." in result.stdout
    assert "This room reports to no dashboard and reads no calendar." in result.stdout
    assert "docs/quick-start.md" in result.stdout
    for old in ("Edit configuration", "nano", "enrollment token", "To connect to the dashboard"):
        assert old not in result.stdout, old
    assert "The keyboard layout is now US" in result.stdout                           # what every Raspberry Pi install says is still said


def test_a_pcs_quick_start_ends_the_same_way():
    result = run_bash(f"source {SCRIPT}; hostname() {{ echo room; }}; FRESH_CONFIG=yes; ROOM_COMPUTER=pc; CROOM_USER=room; print_completion")
    assert result.returncode == 0, result.stderr
    assert "1. Reboot this PC: sudo reboot. The room starts by itself, and the TV says where to open the room page." in result.stdout
    assert "After the reboot room is signed in by itself to a bare desktop (labwc) on the TV" in result.stdout
    assert "A PC has no laptop switch" in result.stdout
    assert "Edit the configuration" not in result.stdout and "nano" not in result.stdout
    assert "Check Zoom" not in result.stdout
    with_keys = run_bash(f"source {SCRIPT}; hostname() {{ echo room; }}; FRESH_CONFIG=yes; ROOM_COMPUTER=pc; CROOM_USER=room; ZOOM_CREDENTIALS_FILE=/tmp/zoom.json; print_completion")
    assert "Check Zoom: /opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml" in with_keys.stdout   # keys given to a quick start are still checked by name


def test_a_second_run_and_an_install_with_a_config_end_as_they_did():
    """Only a room on its first run is told of one."""
    second = run_bash(f"source {SCRIPT}; hostname() {{ echo room; }}; print_completion")
    assert "Edit configuration" in second.stdout and "Get started" not in second.stdout
    given = run_bash(f"source {SCRIPT}; hostname() {{ echo room; }}; ROOM_CONFIG=/tmp/room.yaml; print_completion")
    assert "1. Start service: sudo systemctl start croom" in given.stdout and "Get started" not in given.stdout
    pc = run_bash(f"source {SCRIPT}; hostname() {{ echo room; }}; ROOM_COMPUTER=pc; CROOM_USER=room; ROOM_CONFIG=/tmp/room.yaml; print_completion")
    assert "- Reboot this PC: sudo reboot. room is then signed in by itself" in pc.stdout and "Get started" not in pc.stdout
