"""Four things the reference says about a room computer, held to the code: the time zone is the machine's own and Settings sets it
through the root helper; the Qt touch UI is enabled when it is asked for and never by itself; --no-service creates no service; and
the room joins Zoom and Google Meet by default, with Jitsi Meet and Teams offered and Webex neither a default nor a choice of Settings."""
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


def test_no_service_is_said_to_do_what_the_installer_does():
    """--no-service was parsed and did nothing, and the documents said so. It now creates no service, and they say that."""
    for sentence in (
        "`--no-service` installs everything and creates no systemd service: no unit is written, enabled or started, a Raspberry Pi "
        "gets no Start Croom desktop icon, and units that an earlier install left are not touched and are named with the command "
        "that stops them.",
        "The installer then ends with the two commands that start the root helper and the room software by hand, which are the "
        "units' own.",
        "Nothing starts such a room at boot, and **Settings** restarts the room through systemd, so its **Restart** and the restart "
        "after a saved change or an update do not happen there. It cannot be combined with `--enable-ui`;",
        "`--no-service` is verified by tests of the installer's steps against stand-ins, for a Raspberry Pi and a PC, and by one run "
        "in the PC's containers over an install that had its units already.",
    ):
        assert sentence in FLAT, sentence
    for gone in ("is accepted and changes nothing", "parsed but not honoured"):
        assert gone not in FLAT, gone
    row = "Installs everything and creates no systemd service: nothing starts the room at boot, and the installer ends with the two"
    assert row in MANUAL and row in MANUAL_COPY
    assert "not honoured" not in MANUAL and "not honoured" not in MANUAL_COPY
    # The installer: the step that makes the services is the one the option turns off, and the words are the installer's own
    step = INSTALL[INSTALL.index("set_up_services() {"):]
    step = step[:step.index("\n}")]
    for part in ('if [[ "$NO_SERVICE" != "yes" ]]; then', "create_service", "install_desktop_launcher", "enable_services",
                 "sudo systemctl disable --now $unit"):
        assert part in step, part
    assert "--enable-ui enables a systemd service, and --no-service creates none. Use one of the two." in INSTALL
    assert "Settings restarts the room through systemd" in INSTALL
    # Settings does restart through systemd: the helper's restart is systemctl's
    from croom.admin import jobs
    assert '["systemctl", "restart", "croom"]' in Path(jobs.__file__).read_text(encoding="utf-8")


def test_the_room_joins_zoom_and_google_meet_and_teams_and_jitsi_are_offered_but_no_default():
    assert sorted(DEFAULT_PLATFORMS) == ["google_meet", "zoom"] and UNSUPPORTED_PLATFORMS == ("webex",)
    setting = BY_PATH["meeting.platforms"]
    assert [value for value, _ in setting.options()] == ["zoom", "google_meet", "jitsi", "teams", "bigbluebutton", "lasuite_meet", "nextcloud_talk", "element_call"]   # offered, and no default
    assert [value for value, _ in setting.kept] == list(UNSUPPORTED_PLATFORMS)
    for sentence in (
        "replaced by the default list, `google_meet` and `zoom`, with a warning in the journal. Those two are the platforms a room joins "
        "unless its config names more: `jitsi` joins Jitsi Meet on the servers `jitsi_domains` names, and `teams` joins Teams",
        "no default names it (`teams` was in the default list until November 2026, with the first prototype's code; it is no default "
        "now either).",
        "| **Meetings** | The platforms, Zoom, Google Meet, Jitsi Meet, Microsoft Teams, BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call (Webex is shown, marked **not supported**, "
        "only where the config file names it, so that it can be taken off)",
    ):
        assert sentence in FLAT, sentence


def test_the_tv_pi_manual_says_the_same_in_both_its_forms():
    for text in (MANUAL, MANUAL_COPY):
        assert "Settings offers Zoom, Google Meet, Jitsi Meet, Microsoft Teams, BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call; jitsi joins meetings only on the servers meeting.jitsi_domains names" in text
        assert "a link to any other server is never opened. Jitsi Meet is tested against a stand-in and a self-hosted server in containers, not yet in a real room." in text
        assert "it is tested against a stand-in, never in a real Teams meeting." in text
        assert "Webex is shown there, marked not supported, only where the config names it" in text
        assert ("Platforms (Zoom, Google Meet, Jitsi Meet, Microsoft Teams, BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call), the Jitsi Meet servers and "
                "the Jitsi server key, the BigBlueButton servers, the La Suite Meet servers, the Nextcloud Talk servers, the Element Call servers, the Element Call room account and Element Call guest join, the Teams key and the Teams "
                "calling library") in text
        assert "bigbluebutton joins meetings only on the servers meeting.bigbluebutton_domains names" in text
        assert "lasuite_meet joins calls only on the servers meeting.lasuite_meet_domains names" in text
        assert "element_call joins calls only on the servers meeting.element_call_domains names" in text
        assert ("it is tested against a stand-in, and in calls on a real La Suite Meet in containers, with a made-up camera and microphone "
                "and a host in the call on the same machine; never in a real room.") in text
        assert "nextcloud_talk joins Talk calls only on the servers meeting.nextcloud_talk_domains names" in text
        assert "it is tested against a stand-in, and in meetings on a real BigBlueButton 4.0 in containers, with a made-up camera and microphone; never in a real room." in text
        assert "A Greenlight room is joined only once its owner turns recording off" in text
        assert "The Pi's own time zone drives every clock and event time. Settings shows it and sets it, through the root helper" in text
        assert "Name, location, company, the Pi's own time zone, and the language of the room's screens." in text
        assert "nothing reads it" not in text and "also lists Teams" not in text and "also offers Teams" not in text
