"""Three things the reference says about a room computer, held to the code: the time zone is the machine's own and Settings sets it
through the root helper; the Qt touch UI is enabled when it is asked for and never by itself; and the room joins Zoom and Google Meet,
with Teams and Webex neither a default nor a choice of Settings."""
import re
from pathlib import Path

from croom.admin.jobs import Jobs
from croom.core.config import DEFAULT_PLATFORMS, UNSUPPORTED_PLATFORMS, Config
from croom.settings.schema import BY_PATH, SCHEMA

ROOT = Path(__file__).resolve().parents[3]
REFERENCE = (ROOT / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())            # the reference's paragraphs are wrapped: sentences are looked for on one line
INSTALL = (ROOT / "installer" / "install.sh").read_text(encoding="utf-8")
MANUAL = (ROOT / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")
MANUAL_COPY = (ROOT / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8")


def test_the_time_zone_is_the_machines_own_and_the_helper_sets_it():
    assert [s.path for s in SCHEMA if s.system] == ["room.timezone"]
    for sentence in (
        "The time zone is the room computer's own and not a line of the config: the page shows the zone the system is in and, when "
        "another is chosen, the root helper sets it (`timedatectl set-timezone`), in force for the room software after a restart.",
        "The times on the TV and the booking hours follow it.",
        "Every other screen of the room (a table Pi, a door sign, a phone) shows times in its own device's time zone.",
        "`set_timezone` (one of the time zones the machine knows, by name, handed to `timedatectl set-timezone`)",
        "The room's time zone is not sent: it is the room computer's own, which **Settings**, **Room** on the room page sets.",
    ):
        assert sentence in FLAT, sentence
    assert "set_timezone" in Jobs().table
    assert BY_PATH["room.timezone"].help == "The room computer's own: the times on the TV and the booking hours follow it"
    # The config the installer writes for a room has no line for it, and one in an older file still loads
    written = INSTALL[INSTALL.index("# Croom room configuration (croom), as the installer writes it"):]
    assert "timezone" not in written[:written.index("\nmeeting:")]
    assert Config.from_dict({"room": {"name": "Lab", "timezone": "America/Chicago"}}).room.name == "Lab"
    for room in sorted((ROOT / "deploy" / "rooms").glob("room-*.yaml")):
        assert "timezone" not in room.read_text(encoding="utf-8"), room.name


def test_every_job_of_the_helper_is_named_where_the_reference_lists_them():
    listed = FLAT[FLAT.index("It does a fixed list of jobs and refuses any other:"):FLAT.index("It never runs a shell")]
    named = set(re.findall(r"`([a-z_]+)`", listed))
    assert set(Jobs().table) <= named, sorted(set(Jobs().table) - named)


def test_the_touch_ui_is_enabled_for_its_option_alone():
    assert ("`--enable-ui` enables `croom-ui.service`, the first prototype's Qt touch UI, which is untested and is not the table screen "
            "(the installer enables it for this option alone; one that an earlier install enabled by itself, on a Raspberry Pi with a "
            "touchscreen, is left as it is and named with the command that turns it off, `sudo systemctl disable --now croom-ui.service`; "
            "on a PC the option is refused)") in FLAT
    enable = INSTALL[INSTALL.index("enable_services() {"):]
    enable = enable[:enable.index("\n}")]
    assert "/dev/input" not in enable and enable.count("systemctl enable croom-ui.service") == 1
    assert 'if [[ "${ENABLE_UI:-}" == "yes" ]]; then\n        systemctl enable croom-ui.service' in enable
    assert "sudo systemctl disable --now croom-ui.service" in enable


def test_the_room_joins_zoom_and_google_meet_and_teams_is_neither_a_default_nor_offered():
    assert sorted(DEFAULT_PLATFORMS) == ["google_meet", "zoom"] and UNSUPPORTED_PLATFORMS == ("teams", "webex")
    setting = BY_PATH["meeting.platforms"]
    assert [value for value, _ in setting.options()] == ["zoom", "google_meet"]
    assert [value for value, _ in setting.kept] == list(UNSUPPORTED_PLATFORMS)
    for sentence in (
        "replaced by the default list, `google_meet` and `zoom`, with a warning in the journal. Those two are the platforms the room joins.",
        "no default names them (`teams` was in the default list until November 2026, so a config with no `platforms` line no longer "
        "tries Teams links).",
        "| **Meetings** | The platforms, Zoom and Google Meet (Teams or Webex is shown, marked **not supported**, only where the config "
        "file names it, so that it can be taken off)",
    ):
        assert sentence in FLAT, sentence


def test_the_tv_pi_manual_says_the_same_in_both_its_forms():
    for text in (MANUAL, MANUAL_COPY):
        assert "Settings offers Zoom and Google Meet. Teams or Webex is shown there, marked not supported, only where the config names it" in text
        assert "Platforms (Zoom and Google Meet), camera" in text
        assert "The Pi's own time zone drives every clock and event time. Settings shows it and sets it, through the root helper" in text
        assert "Name, location, company, and the Pi's own time zone." in text
        assert "nothing reads it" not in text and "also lists Teams" not in text and "also offers Teams" not in text
