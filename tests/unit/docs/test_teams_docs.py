"""The reference's "Join Microsoft Teams through Azure Communication Services" held to the code (spec 2026-11-29 Teams): the settings by
their names, the words the table says, the numbers, the key file, the library's version and where it is kept, and how far it is
verified, which is said wherever Teams is claimed."""

import json
import re
from pathlib import Path

import yaml

from croom.core.config import DEFAULT_PLATFORMS, UNSUPPORTED_PLATFORMS, Config
from croom.links import TEAMS_HOSTS, TEAMS_INCOMPLETE, TEAMS_PERSONAL
from croom.meeting import teams_library
from croom.meeting.providers.teams import CONSENT, DENIED, LOBBY_WAIT, NO_KEY, NO_LIBRARY, RECORDED, REMOVED, TRANSCRIBED, TeamsProvider
from croom.meeting.providers.teams_site import MICROSOFT
from croom.meeting.teams_auth import KEY_REFUSED, TOKEN_MINUTES, credentials_from, parse_connection_string
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("## Join Microsoft Teams through Azure Communication Services", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
README = (REPO / "README.md").read_text(encoding="utf-8")
SPEC = REPO / "docs/superpowers/specs/2026-11-29-teams-and-webex-design.md"


def test_the_settings_are_named_as_the_page_names_them():
    assert ("teams", "Microsoft Teams") in BY_PATH["meeting.platforms"].options()
    assert BY_PATH["meeting.teams_credentials_path"].label == "Teams key"
    for words in ("**Options**, **Settings**, the PIN, **Meetings**, **Teams key**: **Upload** the file from a laptop, or **From USB stick**.",
                  "**Teams calling library**, **Download from npm**", "under **Platforms**, **Microsoft Teams**"):
        assert words in SECTION_FLAT, words
    pages = (REPO / "src/croom/control/static/settings-pages.js").read_text(encoding="utf-8")
    assert '"Download from npm"' in pages and "Microsoft's calling library is not part of Croom." in pages


def test_the_config_example_joins_teams_and_no_default_does():
    example = yaml.safe_load(re.search(r"```yaml\n(.*?)```", SECTION, re.DOTALL).group(1))
    config = Config.from_dict(example)
    assert config.meeting.platforms == ["zoom", "google_meet", "teams"]
    assert config.meeting.teams_credentials_path == "/etc/croom/teams-credentials.json"
    assert "teams" not in DEFAULT_PLATFORMS and "teams" not in UNSUPPORTED_PLATFORMS and UNSUPPORTED_PLATFORMS == ("webex",)
    assert "`teams_credentials_path`" in REFERENCE


def test_the_key_file_and_the_library_are_kept_where_the_reference_says():
    [example] = [json.loads(block) for block in re.findall(r"```json\n(.*?)```", SECTION, re.DOTALL)]
    endpoint, _ = parse_connection_string(example["connection_string"])
    assert endpoint == "https://croom-rooms.communication.azure.com/"
    assert credentials_from({"endpoint": endpoint, "access_key": "a2V5"}).resource == "croom-rooms"
    assert '"Key for croom-rooms"' in SECTION_FLAT
    assert KINDS["teams"].file_name == "teams-credentials.json" and "`/etc/croom/teams-credentials.json`" in SECTION_FLAT
    assert (REPO / "deploy/rooms/teams-credentials.example.json").is_file() and "`deploy/rooms/teams-credentials.example.json`" in SECTION_FLAT
    assert teams_library.VERSION == "2.0.0" and teams_library.PACKAGE == "@azure/communication-calling"
    assert "`@azure/communication-calling` version 2.0.0" in SECTION_FLAT
    assert "`/var/lib/croom/teams-library/2.0.0/`" in SECTION_FLAT and "`/var/lib/croom/teams-library/2.0.0/`" in FLAT
    assert "pressing the button accepts Microsoft's licence terms for it" in SECTION_FLAT


def test_the_words_the_table_says_are_the_code_s():
    for words in (TEAMS_PERSONAL, TEAMS_INCOMPLETE, NO_KEY, NO_LIBRARY, LOBBY_WAIT, DENIED, REMOVED, KEY_REFUSED, RECORDED, TRANSCRIBED, CONSENT):
        assert f'"{words}"' in SECTION_FLAT, words
    assert ('"Teams did not let the room in (code 403/…). The meeting\'s organization may not let guests join: use Laptop mode for '
            'this meeting"') in SECTION_FLAT
    page = (REPO / "src/croom/meeting/providers/teams_page/meeting.js").read_text(encoding="utf-8")
    assert f'"{LOBBY_WAIT}"' in page


def test_the_numbers_and_the_links_are_the_code_s():
    assert TeamsProvider.LOBBY_TIMEOUT_S == 5 * 60 and "for up to five minutes" in SECTION_FLAT
    assert TOKEN_MINUTES == 60
    assert TEAMS_HOSTS == ("teams.microsoft.com", "teams.cloud.microsoft")
    assert "its host is `teams.microsoft.com` or `teams.cloud.microsoft`" in SECTION_FLAT
    for domain in MICROSOFT:
        assert f"`{domain}`" in SECTION_FLAT, domain
    assert "USD 0.004 per participant-minute" in SECTION_FLAT and "about USD 0.24 per room" in SECTION_FLAT


def test_how_far_it_is_verified_is_said_wherever_teams_is_claimed():
    assert "**No Croom room has ever joined a real Teams meeting**" in SECTION_FLAT
    assert "Tested against a stand-in for Microsoft's library; never in a real Teams meeting" in README
    assert "| Microsoft Teams, through Azure Communication Services | Tested against a stand-in for Microsoft's calling library" in FLAT
    assert "Microsoft Teams has never been joined for real" in FLAT
    for path in ("AGENTS.md", "CONTRIBUTING.md"):
        text = " ".join((REPO / path).read_text(encoding="utf-8").split())
        assert "tested against a stand-in for Microsoft's library and never in a real Teams meeting; Webex is not supported." in text, path


def test_the_spec_says_what_was_decided_for_each_vendor_and_its_links_lead_somewhere():
    spec = " ".join(SPEC.read_text(encoding="utf-8").split())
    assert "**Teams: built, opt-in, through Azure Communication Services (ACS).**" in spec
    assert "**Webex: not built.**" in spec
    assert "docs/superpowers/specs/2026-11-29-teams-and-webex-design.md" in REFERENCE
    for target in re.findall(r"\]\(([^)\s#]+)", SECTION):
        if not target.startswith(("http://", "https://")):
            assert (REPO / "docs" / target).resolve().exists(), target
