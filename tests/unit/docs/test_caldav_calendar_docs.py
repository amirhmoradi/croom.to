"""
The reference's CalDAV section and the spec, held to the code (spec 2026-12-07): the Settings fields by the labels the page draws,
the file the password is saved in, the configuration keys, the words the screens and the check say, and what is said to be tried.
"""

import inspect
from pathlib import Path

import yaml

from croom.calendar import service
from croom.calendar.bookings import INTERACTIVE_WAIT_S
from croom.calendar.providers import caldav
from croom.calendar.providers.microsoft import choose_link
from croom.core.config import CalendarConfig, Config
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH, CALENDARS

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
SPEC = (REPO / "docs" / "superpowers" / "specs" / "2026-12-07-caldav-calendar-design.md").read_text(encoding="utf-8")
STATIC = REPO / "src" / "croom" / "control" / "static"
HEADING = "## Read a calendar on your own server (CalDAV)\n"
ANCHOR = "](#read-a-calendar-on-your-own-server-caldav)"


def section():
    start = REFERENCE.index(HEADING)
    return REFERENCE[start:REFERENCE.index("\n## ", start + len(HEADING))]


def flat(text):
    return " ".join(text.split())


def test_the_section_sits_with_the_other_calendars_and_is_pointed_at():
    assert REFERENCE.index("## Read a Microsoft 365 room calendar") < REFERENCE.index(HEADING) < REFERENCE.index(
        "## Join Jitsi Meet on a server of your own")
    assert REFERENCE.count(ANCHOR) >= 5     # the guides list, the pieces, the quick path, the config table, Settings' pages


def test_the_settings_fields_are_named_as_the_page_draws_them():
    text = section()
    assert f"**{dict(CALENDARS)['caldav']}**" in text
    for path in ("calendar.caldav_url", "calendar.caldav_username", "calendar.caldav_credentials_path"):
        assert f"| **{BY_PATH[path].label}** |" in text, path
        assert f"`{path}`" in text, path
    assert "**Type the password**" in text
    assert (STATIC / "settings-pages.js").read_text(encoding="utf-8").count("Type the password") >= 1


def test_the_password_file_and_the_bookings_folder_are_the_code_s():
    kind = KINDS["caldav"]
    text = flat(section())
    assert f"`/etc/croom/{kind.file_name}`" in text and "mode 600" in text
    assert f'{{"{caldav.PASSWORD_KEY}": "…"}}' in text
    assert f"`{service.CALDAV_FOLDER}/` under its data directory" in text
    assert f"`/var/lib/croom/{service.CALDAV_FOLDER}/bookings.json`" in REFERENCE
    files_row = next(line for line in REFERENCE.splitlines() if line.startswith("| `/etc/croom/google-service-account.json`, "))
    assert f"`{kind.file_name}`" in files_row and "CalDAV server" in files_row


def test_the_yaml_example_is_a_config_the_room_reads():
    text = section()
    block = text[text.index("```yaml\n") + 8:]
    data = yaml.safe_load(block[:block.index("```")])
    assert set(data["calendar"]) <= set(CalendarConfig.__dataclass_fields__)
    config = Config()
    for key, value in data["calendar"].items():
        setattr(config.calendar, key, value)
    assert config.calendar.providers == ["caldav"] and caldav.url_problem(config.calendar.caldav_url) is None
    assert config.calendar.caldav_credentials_path == f"/etc/croom/{KINDS['caldav'].file_name}"


def test_the_words_the_room_says_are_quoted_as_they_are():
    text = flat(section())
    assert "The calendar server refused the user name or the password" in text
    assert "The calendar server's certificate is not trusted by this device" in text
    assert flat(service.CALDAV_REFUSED) in text
    assert "Bookings: the door sign and the room page can book this calendar." in text
    assert "That time was just booked in the calendar: " in text
    pending = "The calendar can't be reached right now; the room will send it when it can."
    assert pending in text and pending in (STATIC / "booking.js").read_text(encoding="utf-8")
    assert '"Not in the calendar yet"' in text and "Not in the calendar yet" in (STATIC / "app.js").read_text(encoding="utf-8")
    assert f"silent for {INTERACTIVE_WAIT_S:g} seconds" in text
    assert f"after {caldav.CONFLICT_TRIES} tries" in text.replace("three tries", f"{caldav.CONFLICT_TRIES} tries")
    assert "checked every 15 seconds" in text and CalendarConfig().sync_interval_seconds == 15


def test_the_link_properties_named_are_the_ones_read():
    text = section()
    for name in caldav.LINK_PROPERTIES:
        assert f"`{name}`" in text, name


# The platforms whose servers the room names, by the list choose_link takes, as the section names them
SERVER_LISTS = {"jitsi_domains": "Jitsi Meet", "bigbluebutton_domains": "BigBlueButton", "lasuite_meet_domains": "La Suite Meet",
                "nextcloud_talk_domains": "Nextcloud Talk", "element_call_domains": "Element Call"}


def test_join_now_names_every_platform_whose_servers_a_booking_s_link_may_be_on():
    lists = sorted(name for name in inspect.signature(choose_link).parameters if name.endswith("_domains"))
    assert lists == sorted(SERVER_LISTS)       # a new platform's servers: name them here and in the section's Join now sentence
    sentence = flat(section()).split("**Join now** joins a booking", 1)[1].split(". ", 1)[0]
    for name in lists:
        assert SERVER_LISTS[name] in sentence, name
        assert f"{name}=self.{name}" in Path(caldav.__file__).read_text(encoding="utf-8"), name   # and the provider passes it
    claim = "on one of the room's Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call servers"
    assert claim in flat(SPEC)


def test_what_is_tried_is_said_and_nothing_more():
    text = flat(section())
    claim = "tested against a stand-in CalDAV server and tried by hand against Radicale and Nextcloud in containers, not in a real room"
    assert claim in text
    assert "SOGo, Baïkal, Open-Xchange and Zimbra are not tried" in text
    row = next(line for line in REFERENCE.splitlines() if line.startswith("| A calendar on your own server (CalDAV)"))
    assert "Radicale and Nextcloud in containers, not in a real room" in row and "not tried" in row
    for version in ("Radicale 3.9.3", "Nextcloud 35.0.3"):
        assert version in SPEC
    assert "Radicale** 3.9.3" in text and "Nextcloud** 35.0.3" in text
    for word in ("verified in a real room", "works with SOGo", "works with Zimbra"):
        assert word not in text
    # The servers not tried are named only where they are said to be not tried
    for line in flat(section()).replace(". ", ".\n").replace("; ", ";\n").splitlines():
        if any(name in line for name in ("SOGo", "Baïkal", "Open-Xchange", "Zimbra")):
            assert "not tried" in line.lower(), line


def test_the_tv_pi_manual_names_a_caldav_calendar_in_both_its_forms():
    """AGENTS.md rule 2: the manual's Markdown and HTML change together (and its PDF is rendered from the HTML)."""
    for path in (REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md", REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html"):
        text = path.read_text(encoding="utf-8")
        assert "Google Calendar, Microsoft 365, your own server (CalDAV) or no calendar" in text, path.name
        assert f"/etc/croom/{KINDS['caldav'].file_name}" in text and "CalDAV password, only for a CalDAV calendar" in text, path.name
        assert "calendar.caldav_url, caldav_username, caldav_credentials_path" in text, path.name
        assert "your CalDAV server" in text and "Could not sign in to the calendar server" in text, path.name
        assert "Radicale and Nextcloud in containers, not in a real room" in text, path.name
