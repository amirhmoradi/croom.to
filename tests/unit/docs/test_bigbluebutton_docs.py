"""The reference's "Join BigBlueButton on a server of your own" held to the code (spec 2026-12-07): the settings by their names, the
words the table says, the numbers, the links the room joins, and how far it is verified, which is said wherever the feature is claimed."""

import re
from pathlib import Path

import yaml

from croom.control.service import BAD_BBB_CODE
from croom.core.config import DEFAULT_PLATFORMS, Config
from croom.links import link_bigbluebutton
from croom.meeting.providers.bigbluebutton import (CODE_ASKED, NOT_LET_IN, OFF_LIST, ONLY_LISTEN, RECORDING_ASKED, REMOVED,
                                                   BigBlueButtonProvider)
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("## Join BigBlueButton on a server of your own", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
README = (REPO / "README.md").read_text(encoding="utf-8")
APP = (REPO / "src" / "croom" / "control" / "static" / "app.js").read_text(encoding="utf-8")


def test_the_settings_are_named_as_the_page_names_them():
    assert BY_PATH["meeting.bigbluebutton_domains"].label == "BigBlueButton servers"
    assert ("bigbluebutton", "BigBlueButton") in BY_PATH["meeting.platforms"].options()
    for words in ("Under **Platforms**, turn on **BigBlueButton**.", "Under **BigBlueButton servers**, type each server's name, one a line"):
        assert words in SECTION_FLAT, words
    assert "the **BigBlueButton servers** ([Join BigBlueButton on a server of your own](#join-bigbluebutton-on-a-server-of-your-own))" in FLAT


def test_the_config_example_is_a_room_that_joins_bigbluebutton_on_that_server_and_no_default_does():
    example = yaml.safe_load(re.search(r"```yaml\n(.*?)```", SECTION, re.DOTALL).group(1))
    config = Config.from_dict(example)
    assert config.meeting.platforms == ["zoom", "google_meet", "bigbluebutton"] and config.meeting.bigbluebutton_domains == ["bbb.example.org"]
    assert "bigbluebutton" not in DEFAULT_PLATFORMS and Config().meeting.bigbluebutton_domains == []


def test_the_links_it_names_are_the_links_the_room_joins_and_does_not():
    servers = ["bbb.example.org"]
    assert "`https://bbb.example.org/rooms/abc-def-ghi/join` (or `/rooms/abc-def-ghi`," in SECTION_FLAT
    for link in ("https://bbb.example.org/rooms/abc-def-ghi/join", "https://bbb.example.org/rooms/abc-def-ghi"):
        assert link_bigbluebutton(link, servers).kind == "greenlight"
    assert "`https://bbb.example.org/bigbluebutton/api/join?fullName=…&meetingID=…&checksum=…`" in SECTION_FLAT
    assert link_bigbluebutton("https://bbb.example.org/bigbluebutton/api/join?fullName=A&meetingID=m&checksum=c", servers).kind == "signed"
    assert "Greenlight 2's links (`/b/…`)" in SECTION_FLAT and link_bigbluebutton("https://bbb.example.org/b/ana-x7k", servers) is None
    assert link_bigbluebutton("https://bbb.example.org/html5client/join?sessionToken=abc", servers) is None


def test_the_table_s_words_are_the_provider_s():
    for words in (ONLY_LISTEN, CODE_ASKED, NOT_LET_IN, RECORDING_ASKED, REMOVED,
                  OFF_LIST.format(host="bbb3.example.org"), "BigBlueButton did not unmute the microphone (a moderator may have to allow it)"):
        assert f'"{words}"' in SECTION_FLAT, words
    assert BAD_BBB_CODE == "A BigBlueButton access code is one line of up to 64 characters"


def test_the_waits_are_the_provider_s():
    assert BigBlueButtonProvider.LOBBY_TIMEOUT_S == 300 and "for five minutes" in SECTION_FLAT
    assert BigBlueButtonProvider.STATUS_EVERY_S == 5 and "every five seconds" in SECTION_FLAT
    assert BigBlueButtonProvider.CONFIRM_S == 5 and "A press that changes nothing within five seconds" in SECTION_FLAT


def test_the_room_page_says_what_a_waiting_room_waits_for_as_the_reference_does():
    for words in ("Waiting for the meeting to start.", "Waiting for the host to let the room in."):
        assert f'"{words}"' in SECTION_FLAT and f'"{words}"' in APP, words
    assert '"BigBlueButton needs the room\'s access code"' in APP          # the passcode card


def test_how_far_it_is_verified_is_said_wherever_it_is_claimed():
    assert ("**Where this stands:** it is tested against a stand-in for a BigBlueButton server and its Greenlight, and against a real "
            "BigBlueButton 4.0 with Greenlight 3 in containers") in SECTION_FLAT
    assert "it has never run in a real room" in SECTION_FLAT
    assert "joined meetings on a real BigBlueButton 4.0 in containers with a made-up camera and microphone; never in a real room" in README
    assert ("| BigBlueButton, on servers you name | Tested against a stand-in for a BigBlueButton server and its Greenlight. On a real "
            "BigBlueButton 4.0 with Greenlight 3 in containers the room joined meetings") in FLAT
    assert (REPO / "tests" / "unit" / "meeting" / "bigbluebutton_stub.py").exists()
    assert (REPO / "experiments" / "bigbluebutton" / "real_join.py").exists()


def test_greenlight_s_recording_default_is_said_where_the_recording_question_is():
    # Greenlight 3 makes each new room with recording allowed, and its join page then asks each person to agree (seen on 3.9, T-016)
    assert "**Greenlight 3 makes each new room with recording allowed**" in SECTION_FLAT
    assert "it joins a Greenlight room only when the room's owner has turned off Allow room to be recorded" in SECTION_FLAT
    # and the table and Settings say so: Greenlight's room only allows recording, and it is Greenlight that asks (T-016 review)
    from croom.meeting.providers.bigbluebutton import GREENLIGHT_RECORDING
    assert f'The table says so, in the room\'s language: "{GREENLIGHT_RECORDING}". Settings says it too' in SECTION_FLAT
    assert BY_PATH["meeting.bigbluebutton_domains"].help.endswith(
        "A Greenlight room is joined only once its owner turns off Allow room to be recorded (Greenlight asks each person to agree, "
        "and the room does not)")


def test_the_microphone_s_spacing_is_the_provider_s():
    assert BigBlueButtonProvider.MIC_SPACING_S > 0.5
    assert "drops a press of its microphone button that comes within half a second of the one before" in SECTION_FLAT
    assert (REPO / "docs" / "superpowers" / "specs" / "2026-12-07-bigbluebutton-design.md").exists()


def test_the_readme_names_the_servers_the_room_talks_to():
    assert "With BigBlueButton switched on, it talks to the BigBlueButton servers you list" in README


def test_no_copy_claims_that_no_page_off_the_list_loads():
    """A server's redirect is seen by the guard only by its first address: the page off the list loads before the room reads it and
    ends the join (T-009). Every copy says so, never that no page off the list is loaded or opened."""
    readme_flat = " ".join(README.split())
    manuals = [(REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8"),
               (REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")]
    assert "a page a server itself redirects elsewhere does load, and the room ends the join or the meeting as soon as it reads it" in SECTION_FLAT
    row = readme_flat.split("| **BigBlueButton, on a server you name** |", 1)[1].split(" |", 1)[0]
    assert "A page of the meeting that leaves the servers you list ends the join (a redirect from the server loads before the room ends it)." in row
    assert "a page of those meetings that leaves them ends the join, though a redirect from the server loads first." in readme_flat
    for manual in manuals:
        assert "a page of those meetings that leaves them ends the join (a redirect from the server loads first)" in manual
    # the guard watches the page's address, not what the page asks for: said, never promised
    assert "The room watches the page's address only: what the page itself asks for" in SECTION_FLAT
    help_text = BY_PATH["meeting.bigbluebutton_domains"].help
    assert "and a page of the meeting that leaves them ends the join." in help_text
    for text in [FLAT, readme_flat, help_text] + manuals:
        for claim in ("loads no page", "opens no page", "no page of the meeting on any other", "page off the list never loaded"):
            assert claim not in text, claim
