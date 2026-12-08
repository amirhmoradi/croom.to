"""The reference's "Join Nextcloud Talk on a server of your own" held to the code (spec 2026-12-08): the settings by their names, the
words the table says, the numbers, the links the room joins, the places a room talks to, and how far it is verified, which is said
wherever the feature is claimed."""

import re
from pathlib import Path

import yaml

from croom.core.config import DEFAULT_PLATFORMS, Config
from croom.links import link_nextcloud_talk
from croom.meeting.providers.nextcloud_talk import (CONSENT, DROPPED, NOBODY_LET_IN, NOT_ENGLISH, NOT_FOR_GUESTS, NOT_FOUND, OFF_LIST,
                                                    PASSWORD_ASKED, PASSWORD_WRONG, RECORDED, REMOVED, NextcloudTalkProvider)
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("## Join Nextcloud Talk on a server of your own", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
README = (REPO / "README.md").read_text(encoding="utf-8")
README_FLAT = " ".join(README.split())
APP = (REPO / "src" / "croom" / "control" / "static" / "app.js").read_text(encoding="utf-8")
MANUALS = [(REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8"),
           (REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")]


def test_the_settings_are_named_as_the_page_names_them():
    assert BY_PATH["meeting.nextcloud_talk_domains"].label == "Nextcloud Talk servers"
    assert ("nextcloud_talk", "Nextcloud Talk") in BY_PATH["meeting.platforms"].options()
    for words in ("Under **Platforms**, turn on **Nextcloud Talk**.", "Under **Nextcloud Talk servers**, type each Nextcloud server's name, one a line"):
        assert words in SECTION_FLAT, words
    assert ("the **Nextcloud Talk servers** ([Join Nextcloud Talk on a server of your own](#join-nextcloud-talk-on-a-server-of-your-own))"
            in FLAT)
    assert 'nextcloud_talk: "Nextcloud Talk"' in APP


def test_the_config_example_is_a_room_that_joins_talk_on_that_server_and_no_default_does():
    example = yaml.safe_load(re.search(r"```yaml\n(.*?)```", SECTION, re.DOTALL).group(1))
    config = Config.from_dict(example)
    assert config.meeting.platforms == ["zoom", "google_meet", "nextcloud_talk"]
    assert config.meeting.nextcloud_talk_domains == ["cloud.example.org"]
    assert "nextcloud_talk" not in DEFAULT_PLATFORMS and Config().meeting.nextcloud_talk_domains == []


def test_the_links_it_names_are_the_links_the_room_joins_and_does_not():
    servers = ["cloud.example.org"]
    for words in ("`https://cloud.example.org/call/abc123de`", "`https://cloud.example.org/index.php/call/abc123de`", "`/nextcloud`",
                  "lowercase letters and digits", "`email=`", "`access=`"):
        assert words in SECTION_FLAT, words
    assert link_nextcloud_talk("https://cloud.example.org/call/abc123de?x=1#y", servers).url == \
        "https://cloud.example.org/call/abc123de?forceLanguage=en"
    assert link_nextcloud_talk("https://cloud.example.org/index.php/call/abc123de", servers).url == \
        "https://cloud.example.org/index.php/call/abc123de?forceLanguage=en"
    assert link_nextcloud_talk("https://cloud.example.org/nextcloud/call/abc123de", servers).url == \
        "https://cloud.example.org/nextcloud/call/abc123de?forceLanguage=en"
    for link in ("https://cloud.example.org/", "https://cloud.example.org/apps/files/", "https://cloud.example.org/call/abc123de?email=a@b.c",
                 "https://cloud.example.org/call/abc123de?access=x", "https://other.example.org/call/abc123de",
                 "https://talk.cloud.example.org/call/abc123de"):
        assert link_nextcloud_talk(link, servers) is None, link


def test_the_table_s_words_are_the_provider_s():
    for words in (PASSWORD_ASKED, PASSWORD_WRONG, NOT_ENGLISH, NOT_FOR_GUESTS, CONSENT, REMOVED, DROPPED, RECORDED,
                  NOBODY_LET_IN.format(minutes=5), OFF_LIST.format(host="cloud2.example.org"), NOT_FOUND.format(button="Start call"),
                  "Nextcloud Talk did not unmute the microphone"):
        assert f'"{words}"' in SECTION_FLAT, words
    assert "Nextcloud Talk needs the conversation's password" in APP


def test_the_waits_are_the_provider_s():
    assert NextcloudTalkProvider.LOBBY_TIMEOUT_S == 300 and "for five minutes" in SECTION_FLAT
    assert NextcloudTalkProvider.CONFIRM_S == 5 and "A press that changes nothing within five seconds" in SECTION_FLAT
    assert NextcloudTalkProvider.BUTTON_WAIT_S == 20 and "does not appear within 20 seconds" in SECTION_FLAT
    assert NextcloudTalkProvider.PAGE_REFRESH_S == 30 and "20 seconds after the 30 that Talk's page may take to show it" in SECTION_FLAT
    assert "up to 30 seconds later without Talk's high-performance backend" in SECTION_FLAT


def test_the_room_page_says_what_each_wait_waits_for_as_the_reference_does():
    for words in ("Waiting for the host to let the room in.", "Waiting for the meeting to start."):
        assert f'"{words}"' in SECTION_FLAT and f'"{words}"' in APP, words


def test_the_password_is_one_line_of_up_to_64_characters_as_the_control_service_says():
    from croom.control.service import BAD_TALK_PASSWORD
    assert "64" in BAD_TALK_PASSWORD and "one line of up to 64 characters" in SECTION_FLAT


def test_the_places_a_room_talks_to_are_named_wherever_they_are_listed():
    """A Talk page reaches the servers its Nextcloud names, and Talk's default STUN server is Nextcloud GmbH's (spec, decision 14)."""
    for words in ("`stun.nextcloud.com`", "run by Nextcloud GmbH", "OpenStreetMap's tile servers"):
        assert words in SECTION_FLAT, words
    assert ("With Nextcloud Talk switched on, it talks to the Nextcloud servers you list and to the signaling, STUN and TURN servers "
            "they name for Talk (Nextcloud GmbH's `stun.nextcloud.com` when your server keeps Talk's default)") in README_FLAT
    for manual in MANUALS:
        assert "meeting.nextcloud_talk_domains" in manual and "stun.nextcloud.com" in manual and "*.tile.openstreetmap.org" in manual


def test_how_far_it_is_verified_is_said_wherever_it_is_claimed():
    assert "**Where this stands:** it is tested against a stand-in for a Nextcloud Talk server" in SECTION_FLAT
    talk_row = README_FLAT.split("| **Nextcloud Talk, on a server you name** |", 1)[1].split("\n", 1)[0]
    assert "in calls on a real Nextcloud in containers, with a made-up camera and microphone and nobody else in them; never in a real room" in talk_row
    assert "in calls on a real server in containers" in REFERENCE and "where the room joined calls with a made-up camera and microphone" in SECTION_FLAT
    assert "| Nextcloud Talk, on servers you name | Tested against a stand-in for a Nextcloud Talk server" in FLAT
    assert (REPO / "tests" / "unit" / "meeting" / "nextcloud_talk_stub.py").exists()
    assert (REPO / "experiments" / "nextcloud-talk" / "real_join.py").exists()
    for manual in MANUALS:
        assert "nextcloud_talk joins Talk calls only on the servers meeting.nextcloud_talk_domains names" in manual


def test_no_notes_are_claimed_of_a_talk_call():
    assert "Meeting notes are never taken of a Nextcloud Talk call." in SECTION_FLAT
    for text in (REFERENCE, README):        # a sentence, a list item or a table cell
        for sentence in re.split(r"(?<=[.!?;])\s|\|\s|\n\s*\n|\n-\s", text):
            if "Talk" in sentence and "notes" in sentence.lower():
                assert "never" in sentence or "without notes" in sentence, sentence


def test_a_host_on_both_lists_is_said_to_be_talk():
    assert "A host on both this list and the Jitsi Meet list is read as Nextcloud Talk." in SECTION_FLAT


def test_no_copy_of_talk_claims_that_no_page_off_the_list_loads():
    """A server's redirect (its sign-in, another host) loads before the room ends the join (the real run, spec section 8)."""
    assert "a page the server itself redirects elsewhere (its sign-in, another host) does load" in SECTION_FLAT
    talk_row = README_FLAT.split("| **Nextcloud Talk, on a server you name** |", 1)[1].split(" |", 1)[0]
    assert "opens no page" not in talk_row and "a redirect from the server loads before the room ends it" in talk_row
    assert "Talk's default); a page of those calls that leaves them ends the join, though a redirect from the server loads first." in README_FLAT
    assert "loads no page" not in SECTION_FLAT and "not Nextcloud's sign-in" not in FLAT
    spec = (REPO / "docs" / "superpowers" / "specs" / "2026-12-08-nextcloud-talk-design.md").read_text(encoding="utf-8")
    assert "never loaded" not in " ".join(spec.split())
    assert "as it does there when a page asks for a camera" not in SECTION_FLAT
    for manual in MANUALS:
        assert "a page of those calls that leaves them ends the join (a redirect from the server loads first)" in manual


def test_the_lobby_line_is_the_host_s_as_a_real_server_showed_it():
    """A real Talk 25 gave the host's line once the room read its own participant's state, not Talk's defaults (spec, section 8)."""
    assert 'A conversation with a lobby**: the table says "Waiting for the host to let the room in.", for five minutes' in SECTION_FLAT
    assert 'the table said "Waiting for the meeting to start." while it waited there' not in SECTION_FLAT
