"""The reference's "Join Element Call on a server of your own" held to the code (spec 2026-12-08 Element Call): the settings by their names,
the key file, the words the table says, the numbers, the links the room joins, and how far it is verified, which is said wherever the
feature is claimed."""

import json
import re
from pathlib import Path

import yaml

from croom.core.config import DEFAULT_PLATFORMS, Config
from croom.links import element_call_journal, link_element_call
from croom.meeting import element_call_auth
from croom.meeting.providers.element_call import (BANNED, HOMESERVER_OFF_LIST, LOST, NOBODY_LET_IN, NOT_FOUND, NOT_LET_IN, NOT_OPENED,
                                                  OFF_LIST, OTHER_HOMESERVER, PRIVATE, REMOVED, SIGN_IN_REFUSED, ElementCallProvider)
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("## Join Element Call on a server of your own", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
README = (REPO / "README.md").read_text(encoding="utf-8")
README_FLAT = " ".join(README.split())
APP = (REPO / "src" / "croom" / "control" / "static" / "app.js").read_text(encoding="utf-8")
SPEC = (REPO / "docs" / "superpowers" / "specs" / "2026-12-08-element-call-design.md").read_text(encoding="utf-8")


def test_the_settings_are_named_as_the_page_names_them():
    assert BY_PATH["meeting.element_call_domains"].label == "Element Call servers"
    assert BY_PATH["meeting.element_call_credentials_path"].label == "Element Call room account"
    assert ("element_call", "Element Call") in BY_PATH["meeting.platforms"].options()
    for words in ("Under **Platforms**, turn on **Element Call**.", "Under **Element Call servers**, type each server the TV reaches in a call",
                  "Under **Element Call room account**, **Upload** the account's file from a laptop, or **From USB stick**."):
        assert words in SECTION_FLAT, words
    assert ("the **Element Call servers** and the **Element Call room account** "
            "([Join Element Call on a server of your own](#join-element-call-on-a-server-of-your-own))") in FLAT
    assert 'element_call: "Element Call"' in APP


def test_the_config_example_is_a_room_that_joins_element_call_and_no_default_does():
    example = yaml.safe_load(re.search(r"```yaml\n(.*?)```", SECTION, re.DOTALL).group(1))
    config = Config.from_dict(example)
    assert config.meeting.platforms == ["zoom", "google_meet", "element_call"]
    assert config.meeting.element_call_domains == ["call.example.org", "matrix.example.org", "rtc.example.org"]
    assert config.meeting.element_call_credentials_path == f"/etc/croom/{KINDS['element_call'].file_name}"
    assert "element_call" not in DEFAULT_PLATFORMS and Config().meeting.element_call_domains == []


def test_the_key_file_shown_is_one_the_room_takes_and_its_summary_is_the_page_s():
    shown = json.loads(re.search(r"```json\n(.*?)```", SECTION, re.DOTALL).group(1))
    assert element_call_auth.problem_with(shown) is None
    assert f'"{element_call_auth.summary(shown)}"' in SECTION_FLAT
    assert f"`/etc/croom/{KINDS['element_call'].file_name}`, for the room's user only (mode 600)" in SECTION_FLAT
    example = json.loads((REPO / "deploy" / "rooms" / "element-call-credentials.example.json").read_text(encoding="utf-8"))
    assert set(example) == set(element_call_auth.FIELDS) and element_call_auth.problem_with(example)   # placeholders are refused
    assert "`deploy/rooms/element-call-credentials.example.json`" in SECTION_FLAT
    assert "`element-call-credentials.json`" in FLAT


def test_the_links_it_names_are_the_links_the_room_joins_and_does_not():
    servers = ["call.example.org"]
    link = "https://call.example.org/room/#/standup?roomId=!abc123:example.org&password=secret"
    found = link_element_call(link, servers)
    assert found is not None and found.room_id == "!abc123:example.org" and "lang=en" in found.url
    assert "`https://call.example.org/room/#/standup?roomId=!abc123:example.org&password=…`" in SECTION_FLAT
    assert element_call_journal(link, servers) == "standup on call.example.org" and '("standup on call.example.org")' in SECTION_FLAT
    for refused in ("https://call.example.org/", "https://call.example.org/room/", "https://call.example.org/standup",
                    "https://matrix.to/#/!abc123:example.org", "https://call.example.org/room/#?roomId=abc123:example.org",
                    "https://call.example.org/room/#/standup?widgetId=w1&parentUrl=https://app.example.org"):
        assert link_element_call(refused, servers) is None, refused
    assert "`https://call.example.org/standup`" in SECTION_FLAT


def test_the_table_s_words_are_the_provider_s():
    server, homeserver = "call.example.org", "matrix.example.org"
    for words in (NOT_LET_IN, NOBODY_LET_IN.format(minutes=5), REMOVED, PRIVATE, BANNED, NOT_FOUND.format(server=server),
                  NOT_OPENED.format(server=server), LOST.format(server=server), OFF_LIST.format(host="rtc2.example.org"),
                  HOMESERVER_OFF_LIST.format(server=server, homeserver="matrix.example.net"),
                  OTHER_HOMESERVER.format(server=server, homeserver="matrix.example.net", account=homeserver),
                  SIGN_IN_REFUSED.format(homeserver=homeserver), "Element Call did not unmute the microphone",
                  "Element Call's microphone button is busy or disabled"):
        assert f'"{words}"' in SECTION_FLAT, words


def test_the_waits_are_the_provider_s():
    assert ElementCallProvider.LOBBY_TIMEOUT_S == 300 and "for five minutes" in SECTION_FLAT
    assert ElementCallProvider.CONFIRM_S == 5 and "A press that changes nothing within five seconds" in SECTION_FLAT
    assert ElementCallProvider.RECONNECT_S == 30 and "stays open for 30 seconds" in SECTION_FLAT


def test_the_room_page_says_what_a_waiting_room_waits_for_as_the_reference_does():
    assert '"Waiting for the host to let the room in."' in SECTION_FLAT and '"Waiting for the host to let the room in."' in APP


def test_how_far_it_is_verified_is_said_wherever_it_is_claimed():
    assert "**Where this stands:** it is tested against a stand-in for Element Call and its homeserver." in SECTION_FLAT
    assert "Element Call's own page never ran there, so the room has never joined a real Element Call call" in SECTION_FLAT
    assert "**Not run there: Element Call's own page.**" in SECTION_FLAT
    assert "Tested against a stand-in, and its servers' answers in containers; never in a real call or a real room" in README_FLAT
    assert ("| Element Call, on servers you name | Tested against a stand-in for Element Call and its homeserver. A real Element Call, "
            "Synapse and LiveKit in containers answered the room's sign-in, sign-out and server checks; Element Call's own page never ran "
            "there, so the room never joined a real call.") in FLAT
    assert (REPO / "tests" / "unit" / "meeting" / "element_call_stub.py").exists()
    assert "What was not run: Element Call's own page" in " ".join(SPEC.split())


def test_the_room_never_joins_as_a_guest_and_says_so():
    assert "**the room joins as its own Matrix account**" in SECTION_FLAT and "a guest join (not built)" in SECTION_FLAT
    assert "Name in meetings** is not used" in SECTION_FLAT


def test_no_notes_are_claimed_of_an_element_call_call():
    assert "Meeting notes are never taken of an Element Call call." in SECTION_FLAT
    for text in (REFERENCE, README):        # a sentence, a list item or a table cell
        for sentence in re.split(r"(?<=[.!?;])\s|\|\s|\n\s*\n|\n-\s", text):
            if "Element Call" in sentence and "notes" in sentence.lower() and "notes services' keys" not in sentence:   # not the key files' list
                assert "never" in sentence or "without notes" in sentence, sentence


def test_the_readme_names_the_servers_the_room_talks_to():
    assert ("With Element Call switched on, it talks to the Element Call servers you list (the call server, the homeserver and the media "
            "server), signed in as the room's own Matrix account, and the TV reaches no other host in those calls.") in README_FLAT
