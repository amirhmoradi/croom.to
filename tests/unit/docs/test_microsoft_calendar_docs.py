"""
The reference's Microsoft 365 section, the spec and the Teams research note, held to the code (spec 2026-11-29): the permission and
the commands an admin is given, the Settings fields by the labels the page draws, the file the secret is saved in, the words the
screens and the check say, and what is said to be verified. Teams stays unsupported everywhere.
"""

import inspect
import re
from datetime import datetime, timezone
from pathlib import Path

import yaml

from croom.calendar import service
from croom.calendar.bookings import INTERACTIVE_WAIT_S
from croom.calendar.providers import microsoft
from croom.calendar.providers.base import MeetingPlatform
from croom.calendar.service import MICROSOFT_GRANT
from croom.core.config import CalendarConfig, Config
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH, check_config

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
SPEC = REPO / "docs" / "superpowers" / "specs" / "2026-11-29-microsoft-365-calendar-design.md"
RESEARCH = REPO / "docs" / "superpowers" / "research" / "2026-11-29-teams-join-findings.md"
STATIC = REPO / "src" / "croom" / "control" / "static"
HEADING = "## Read a Microsoft 365 room calendar\n"


def section():
    start = REFERENCE.index(HEADING)
    return REFERENCE[start:REFERENCE.index("\n## ", start + len(HEADING))]


def flat(text):
    return " ".join(text.split())


def test_the_reference_has_the_section_where_a_room_is_set_up_and_points_at_it():
    assert REFERENCE.index("## Set up a room") < REFERENCE.index(HEADING) < REFERENCE.index("## Settings on the table screen")
    assert REFERENCE.count("](#read-a-microsoft-365-room-calendar)") >= 4      # the pieces, the guides list, Settings' pages, the config table
    assert "A room whose bookings are in Microsoft 365 skips guide 3" in REFERENCE


def test_it_says_what_is_verified_and_the_old_sentence_is_gone():
    assert "Microsoft 365 are untested" not in REFERENCE
    assert ("**This is verified against a stand-in for Microsoft Graph only, never against a real tenant**, the reading and the "
            "booking alike.") in flat(section())
    limits = REFERENCE[REFERENCE.index("Known limitations"):]
    assert ("The Microsoft 365 calendar is verified against a stand-in for Microsoft Graph and Entra only, never against a real tenant"
            in limits)
    for tests in ("test_microsoft_provider.py", "test_microsoft_bookings.py"):
        assert f"`tests/unit/calendar/{tests}`" in limits and (REPO / "tests" / "unit" / "calendar" / tests).is_file(), tests
    assert "The room does not book in a Microsoft 365 calendar." not in REFERENCE       # it does, when it may write (spec 2026-11-29 booking)
    assert "Booking in a Microsoft 365 calendar from the room's screens is tested the same way and no further" in limits
    assert "A Microsoft 365 room whose application may only read its mailbox does not book: people book it in Outlook." in limits


def test_it_gives_the_permission_scoped_to_the_room_mailboxes():
    text = section()
    for needle in (
        "RBAC for Applications in Exchange Online](https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac)",
        "replaces application access policies",
        "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application>",
        'New-ManagementScope -Name "Croom rooms" -RecipientRestrictionFilter "CustomAttribute1 -eq \'CroomRoom\'"',
        'New-ManagementRoleAssignment -App <Application ID> -Role "Application Calendars.Read" -CustomResourceScope "Croom rooms"',
        "Test-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com",
        "from 30 minutes to 2 hours",
        "Do **not** add the Microsoft Graph application permission `Calendars.Read` under **API permissions**",
        "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
    ):
        assert needle in text, needle
    # the role the reference names is the one the room's own words name when a mailbox cannot be read
    assert "Application Calendars.Read" in microsoft.MicrosoftCalendarProvider().unreadable_words("room1@example.com")
    assert "with this role alone it never writes" in flat(text)


def test_it_gives_the_permission_to_book_for_the_same_room_mailboxes_and_no_setting():
    """Step 5 (spec 2026-11-29 booking): the write role with the scope of step 2, never in Entra, and what the room's own words name."""
    text = section()
    step = text[text.index("### 5. Book the room from its screens (optional)"):]
    for needle in (
        'New-ManagementRoleAssignment -App <Application ID> -Role "Application Calendars.ReadWrite" -CustomResourceScope "Croom rooms"',
        "There is no setting to turn on: the permission is the switch.",
        "do not grant `Calendars.ReadWrite` in Entra",
        "so the read role of step 2 may stay or be removed",
        "(nor `Calendars.ReadWrite`, for a room that books)",
    ):
        assert needle in flat(text), needle
    assert "Application Calendars.ReadWrite" in MICROSOFT_GRANT and "(a new grant can take up to two hours)" in MICROSOFT_GRANT
    assert text.index("### 4. Put the values on the room") < text.index("### 5. Book the room from its screens (optional)")
    assert "](#5-book-the-room-from-its-screens-optional)" in text and "Microsoft says 30 minutes to 2 hours" in flat(step)
    assert not [s for s in BY_PATH if "microsoft" in s and "book" in s]         # no setting: the permission is the switch


def test_how_the_room_finds_out_that_it_may_book_is_the_codes_way():
    step = flat(section()[section().index("### 5. Book the room from its screens (optional)"):])
    assert 'a quarter hour named "Croom booking check" on January 1, 2000' in step
    provider = (REPO / "src" / "croom" / "calendar" / "providers" / "microsoft.py").read_text(encoding="utf-8")
    assert '"Croom booking check"' in provider and "datetime(2000, 1, 1, tzinfo=timezone.utc)" in provider
    assert "then every 10 minutes while it does not book" in step and service.PROVE_EVERY_S == 600
    assert "`microsoft/can-book.json`" in step and (service.MICROSOFT_FOLDER, service.PROOF_FILE) == ("microsoft", "can-book.json")
    assert "`microsoft/bookings.json`, `calendar-cache.json` and `ended-early.json`" in step
    assert "| `/var/lib/croom/microsoft/bookings.json`, `ended-early.json`, `calendar-cache.json`, `can-book.json` |" in REFERENCE
    assert "With the read role alone Microsoft answers HTTP 403 and nothing is written." in step


def test_what_the_room_writes_is_said_as_the_provider_writes_it():
    step = flat(section()[section().index("### 5. Book the room from its screens (optional)"):])
    assert "Graph's `transactionId`, set to `croom-` and the room's id for the booking" in step and microsoft.BOOKING_TAG == "croom-"
    assert microsoft.booking_tag("9f2c1a7b3d4e") == "croom-9f2c1a7b3d4e" and "transactionId" in microsoft.SELECT.split(",")
    assert "its times in UTC" in step and microsoft.graph_moment(datetime(2026, 11, 30, 9, tzinfo=timezone.utc))["timeZone"] == "UTC"
    assert '"Booked on the <room> door sign" or "Started on the <room> room page"' in step
    bookings = (REPO / "src" / "croom" / "calendar" / "bookings.py").read_text(encoding="utf-8")
    assert 'f"{verb} on the {self.room_name} {booking.source}"' in bookings and 'verb = "Started" if' in bookings
    assert "it is shown as **Free** (`showAs`)" in step and '{"showAs": "free"}' in (
        REPO / "src" / "croom" / "calendar" / "providers" / "microsoft.py").read_text(encoding="utf-8")
    assert "Nothing is deleted or declined and nobody is mailed" in step
    assert "The room never writes an all-day or a recurring booking." in step


def test_what_a_refused_or_busy_microsoft_looks_like_is_quoted_from_the_code():
    step = flat(section()[section().index("### 5. Book the room from its screens (optional)"):])
    assert f'"{service.MICROSOFT_REFUSED}"' in step
    assert service.MICROSOFT_REFUSED == "The room may no longer change its Microsoft 365 calendar: book, end and cancel in Outlook"
    assert "\"Outlook can't be reached right now; the room will send it when it can.\"" in step
    booking_js = (STATIC / "booking.js").read_text(encoding="utf-8")
    assert "can't be reached right now; the room will send it when it can.\"" in booking_js and 'data.calendar || "Google Calendar"' in booking_js
    assert '"Not in Outlook yet"' in step
    for page in ("app.js", "sign.js"):
        script = (STATIC / page).read_text(encoding="utf-8")
        assert '"Not in {calendar} yet", { calendar: calendarName() }' in script, page
        assert '"microsoft" ? "Outlook" : T("calendar.google", "Google Calendar")' in script, page
    assert '"That time was just booked in Outlook: "' in step
    assert 'f"That time was just booked in {name}: {taken[0].title}"' in (
        REPO / "src" / "croom" / "calendar" / "bookings.py").read_text(encoding="utf-8")
    assert "`Retry-After` of 10 seconds or less" in step and microsoft.WAIT_AT_MOST_S == 10
    assert "silent for 10 seconds" in step and INTERACTIVE_WAIT_S == 10.0
    assert "the proof is tried again every 10 minutes" in step
    assert "**Not yet tried on a real tenant.**" in step


def test_the_booking_spec_and_plan_are_there_linked_and_say_what_is_not_verified():
    spec = REPO / "docs" / "superpowers" / "specs" / "2026-11-29-microsoft-365-booking-design.md"
    plan = REPO / "docs" / "superpowers" / "plans" / "2026-11-29-microsoft-365-booking.md"
    assert spec.is_file() and plan.is_file()
    assert "docs/superpowers/specs/2026-11-29-microsoft-365-booking-design.md" in REFERENCE
    assert "docs/superpowers/plans/2026-11-29-microsoft-365-booking.md" in REFERENCE
    text = flat(spec.read_text(encoding="utf-8"))
    assert "## 7. Not verified" in text and "There is still no Microsoft 365 tenant to test with." in text
    assert f'"{service.MICROSOFT_REFUSED}"' in text or service.MICROSOFT_REFUSED in text
    assert "every 10 minutes" in text and "`Application Calendars.ReadWrite`" in text and "`croom-`" in text
    assert "`microsoft/can-book.json`" in text and "from eight days back to eight days ahead" in text and microsoft.FIND_DAYS == 8
    assert "2026-11-29-microsoft-365-booking-design.md" in SPEC.read_text(encoding="utf-8")       # the first spec points on to it


def test_the_settings_table_names_each_field_by_the_label_the_page_draws():
    text = section()
    for path in ("calendar.providers", "calendar.microsoft_tenant_id", "calendar.microsoft_client_id", "calendar.microsoft_room_mailbox",
                 "calendar.microsoft_credentials_path"):
        assert f"| **{BY_PATH[path].label}** |" in text, path
        if path != "calendar.providers":
            assert f"`{path}`" in text, path
            assert hasattr(CalendarConfig(), path.split(".")[1])
    assert "**Microsoft 365**" in text and ("microsoft", "Microsoft 365") in BY_PATH["calendar.providers"].options()
    pages = (STATIC / "settings-pages.js").read_text(encoding="utf-8")
    for label in ("Type the secret", "Upload", "From USB stick"):
        assert f"**{label}**" in text and f'"{label}"' in pages, label


def test_the_secret_is_said_to_be_where_the_helper_saves_it():
    text = flat(section())
    assert f"/etc/croom/{KINDS['microsoft'].file_name}" in text and KINDS["microsoft"].file_name == "microsoft-credentials.json"
    assert "readable by the room's user only (mode 600)" in text
    assert "The secret is never written to `config.yaml`, never logged, and never shown again" in text
    assert '`{"client_secret": "the Value"}`' in text and microsoft.SECRET_KEY == "client_secret"
    jobs = (REPO / "src" / "croom" / "admin" / "jobs.py").read_text(encoding="utf-8")
    assert "self._place(target, content.encode(\"utf-8\"), 0o600)" in jobs


def test_the_yaml_it_shows_is_a_config_the_room_loads():
    text = section()
    block = re.search(r"```yaml\n(.*?)```", text, re.DOTALL).group(1)
    data = yaml.safe_load(block)
    check_config(data)                                           # every value passes the schema
    calendar = Config.from_dict(data).calendar
    assert calendar.providers == ["microsoft"] and calendar.microsoft_room_mailbox == "room1@example.com"
    assert calendar.microsoft_credentials_path == "/etc/croom/microsoft-credentials.json"


def test_the_words_of_the_screens_and_of_the_check_are_the_ones_quoted():
    text = flat(section())
    note = "Book this room in Outlook: booking here is not set up."
    assert f'"{note}"' in text
    for page in ("app.js", "sign.js"):
        assert f'READ_ONLY_NOTE = "{note}"' in (STATIC / page).read_text(encoding="utf-8"), page
    check = (REPO / "src" / "croom" / "calendar" / "check.py").read_text(encoding="utf-8")
    assert '"Teams link (the room does not join Teams)"' in text and '"Teams link (the room does not join Teams)"' in check
    assert ('"Bookings: the application may only read this room mailbox, so the door sign and the room page do not book it" and what '
            "to grant") in text
    assert ('"Bookings: the application may only read this room mailbox, so the door sign and the room page do not book it: "'
            in check)
    assert '"Bookings: the door sign and the room page can book this calendar."' in text
    assert check.count('"Bookings: the door sign and the room page can book this calendar."') == 3      # Google's check, Microsoft's and CalDAV's
    assert "a room that only reads is not a failure" in text
    assert '"Room mailbox … not found or not open to this application"' in text
    assert "not found or not open to this application" in microsoft.MicrosoftCalendarProvider().unreadable_words("x@example.com")
    assert '"the client secret has expired"' in text and "the client secret has expired" in microsoft.SIGN_IN_CODES[7000222]
    assert '"Calendar offline since"' in text and '"Calendar offline since {time}."' in (STATIC / "app.js").read_text(encoding="utf-8")
    assert '"Private meeting"' in text


def test_the_numbers_are_the_codes():
    text = flat(section())
    assert "checked every 15 seconds" in text and CalendarConfig().sync_interval_seconds == 15
    assert "asks for a new one five minutes before the old one runs out" in text and microsoft.TOKEN_MARGIN_S == 300
    assert "sends its token to `graph.microsoft.com` only" in text and microsoft.GRAPH_URL == "https://graph.microsoft.com/v1.0"
    spec = flat(SPEC.read_text(encoding="utf-8"))
    assert "`Retry-After` is ten seconds or less (twice at most)" in spec and (microsoft.WAIT_AT_MOST_S, microsoft.RETRIES) == (10, 2)
    assert "No `Retry-After` counts as five seconds" in spec and microsoft.RETRY_DEFAULT_S == 5
    assert "asked for again five minutes before it runs out" in spec
    assert 'Prefer: outlook.timezone="UTC", outlook.body-content-type="text"' in spec and microsoft.PREFER in spec


def test_what_a_microsoft_room_does_and_does_not_do_is_said_plainly():
    text = flat(section())
    assert "**Booking is by permission.**" in text
    assert "A room whose application may only read the room mailbox reads it and does not book in it" in text
    assert ("A room whose application may also write to the room mailbox has **Use now**, **Book room**, **Cancel**, **End now**, the "
            "booking Laptop mode makes and the release of a booking nobody came to, as a Google room does") in text
    assert "need Google Calendar" not in text and "needs Google Calendar" not in text
    assert ("A booking that has only a Webex link, or only a Teams link in a room that does not join Teams, is shown as a booking and "
            "is not offered to join") in text
    assert "When the room joins Teams, the Teams meeting Outlook attaches is joined too" in text
    assert "it keeps them in memory only" in text


def test_the_spec_and_the_research_note_are_linked_and_the_note_says_how_teams_is_joined_now():
    assert SPEC.is_file() and RESEARCH.is_file()
    assert "docs/superpowers/specs/2026-11-29-microsoft-365-calendar-design.md" in REFERENCE
    assert "docs/superpowers/research/2026-11-29-teams-join-findings.md" in REFERENCE
    assert "Webex is not supported: a Webex booking is shown and not offered to join." in REFERENCE
    # Not planned (owner, 2026-12-08), for the reason the Teams and Webex design note found.
    assert ("It is not planned either: Webex's SDK loads, but a room can join only as the guest of a Service App, which a developer "
            "of a paid Webex organization creates and its Full Admin authorizes in Control Hub, and the project has no such "
            "organization to build or test it with.") in REFERENCE
    note = RESEARCH.read_text(encoding="utf-8")
    assert "When it was written **Croom did not join Teams**; it now joins through Azure Communication Services" in " ".join(note.split())
    assert "Nothing is built." in note and "../specs/2026-11-29-teams-and-webex-design.md" in note
    for commit in ("8c9116564e291cb0c4f91de1885daa224dec42c2", "e3fe77b6cf2a73bac73923f71969e051ada59cd9",
                   "2e814d723ad816bc1eb948352421c68850ba292b", "85f1ef45cb70e2c056e53682b020eac263b45e22",
                   "14811d0cc8fe7ca1e0fe36049020491e06f89c33"):
        assert commit in note, commit
    for finding in ('data-tid="toggle-video"', 'data-tid="toggle-mute"', "selected-microphone-display",
                    "Someone will let you in when the meeting starts", '[data-tid="call-controls"]', "Browser.setWindowBounds",
                    "## 8. What remained unverified"):
        assert finding in note, finding


def test_every_relative_link_in_the_note_and_the_spec_leads_somewhere():
    for page in (SPEC, RESEARCH):
        text = page.read_text(encoding="utf-8")
        for target in re.findall(r"\]\(([^)\s]+)\)", text):
            if target.startswith(("#", "http://", "https://", "mailto:")):
                continue
            assert (page.parent / target.split("#")[0]).exists(), (page.name, target)


# The platforms whose servers the room names, by the list choose_link takes, as the section names them (as CalDAV's are held)
SERVER_LISTS = {"jitsi_domains": "Jitsi Meet", "bigbluebutton_domains": "BigBlueButton", "lasuite_meet_domains": "La Suite Meet",
                "nextcloud_talk_domains": "Nextcloud Talk", "element_call_domains": "Element Call"}


def test_join_now_names_every_platform_whose_servers_a_booking_s_link_may_be_on():
    lists = sorted(name for name in inspect.signature(microsoft.choose_link).parameters if name.endswith("_domains"))
    assert lists == sorted(SERVER_LISTS)       # a new platform's servers: name them here and in the section's Join now sentence
    sentence = flat(section()).split("**Join now** joins a booking", 1)[1].split(". ", 1)[0]
    source = Path(microsoft.__file__).read_text(encoding="utf-8")
    for name in lists:
        assert SERVER_LISTS[name] in sentence, name
        assert f"{name}=self.{name}" in source, name       # and the provider passes it
    # Teams' section: a link the room joins otherwise, typed into a Teams invitation, still wins (JOINABLE is tried before Teams)
    assert ("a Zoom or Google Meet link, or a link on one of the room's Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or "
            "Element Call servers, typed into the invitation still wins") in flat(REFERENCE)
    assert {MeetingPlatform.BIGBLUEBUTTON, MeetingPlatform.LASUITE_MEET, MeetingPlatform.NEXTCLOUD_TALK,
            MeetingPlatform.ELEMENT_CALL} <= set(microsoft.JOINABLE)
