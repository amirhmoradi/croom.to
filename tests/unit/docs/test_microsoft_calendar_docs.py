"""
The reference's Microsoft 365 section, the spec and the Teams research note, held to the code (spec 2026-11-29): the permission and
the commands an admin is given, the Settings fields by the labels the page draws, the file the secret is saved in, the words the
screens and the check say, and what is said to be verified. Teams stays unsupported everywhere.
"""

import re
from pathlib import Path

import yaml

from croom.calendar.providers import microsoft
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
    assert "**This is verified against a stand-in for Microsoft Graph only, never against a real tenant.**" in flat(section())
    limits = REFERENCE[REFERENCE.index("Known limitations"):]
    assert ("The Microsoft 365 calendar is verified against a stand-in for Microsoft Graph and Entra only, never against a real tenant"
            in limits)
    assert "`tests/unit/calendar/test_microsoft_provider.py`" in limits
    assert (REPO / "tests" / "unit" / "calendar" / "test_microsoft_provider.py").is_file()
    assert "The room does not book in a Microsoft 365 calendar." in limits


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
    assert "Calendars.ReadWrite" not in text                    # the room never writes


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
    note = "Book this room in Outlook: booking here needs Google Calendar."
    assert f'"{note}"' in text
    for page in ("app.js", "sign.js"):
        assert f'READ_ONLY_NOTE = "{note}"' in (STATIC / page).read_text(encoding="utf-8"), page
    check = (REPO / "src" / "croom" / "calendar" / "check.py").read_text(encoding="utf-8")
    assert '"Teams link (the room does not join Teams)"' in text and '"Teams link (the room does not join Teams)"' in check
    assert '"Bookings: the room reads this calendar and does not book in it."' in text
    assert '"Bookings: the room reads this calendar and does not book in it. ' in check
    assert '"Room mailbox … not found or not open to this application"' in text
    assert "not found or not open to this application" in microsoft.MicrosoftCalendarProvider().unreadable_words("x@example.com")
    assert '"the client secret has expired"' in text and "the client secret has expired" in microsoft.SIGN_IN_CODES[7000222]
    assert '"Calendar offline since"' in text and '"Calendar offline since "' in (STATIC / "app.js").read_text(encoding="utf-8")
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


def test_what_a_microsoft_room_does_not_do_is_said_plainly():
    text = flat(section())
    assert "The room reads this calendar and does not book in it." in text
    assert ("**Use now**, **Book room**, **End now**, the booking Laptop mode makes and the release of a booking nobody came to need "
            "Google Calendar") in text
    assert "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join" in text
    assert "it keeps them in memory only" in text


def test_the_spec_and_the_research_note_are_linked_and_teams_stays_unsupported():
    assert SPEC.is_file() and RESEARCH.is_file()
    assert "docs/superpowers/specs/2026-11-29-microsoft-365-calendar-design.md" in REFERENCE
    assert "docs/superpowers/research/2026-11-29-teams-join-findings.md" in REFERENCE
    assert "Teams and Webex are not supported." in REFERENCE
    note = RESEARCH.read_text(encoding="utf-8")
    assert "**Croom does not join Teams.**" in note and "Nothing is built." in note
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
