"""The reference's "Join La Suite Meet on a server of your own" held to the code (spec 2026-12-08): the settings by their names, the
words the table says, the numbers, the links the room joins, and how far it is verified, which is said wherever the feature is claimed."""

import re
from pathlib import Path

import yaml

from croom.core.config import DEFAULT_PLATFORMS, Config
from croom.links import link_lasuite_meet
from croom.meeting.providers.lasuite_meet import (NO_MEDIA, NO_SUCH_MEETING, NOBODY_LET_IN, NOT_LET_IN, OFF_LIST, REMOVED, SIGN_IN,
                                                  LaSuiteMeetProvider)
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("## Join La Suite Meet on a server of your own", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
README = (REPO / "README.md").read_text(encoding="utf-8")
APP = (REPO / "src" / "croom" / "control" / "static" / "app.js").read_text(encoding="utf-8")


def test_the_settings_are_named_as_the_page_names_them():
    assert BY_PATH["meeting.lasuite_meet_domains"].label == "La Suite Meet servers"
    assert ("lasuite_meet", "La Suite Meet") in BY_PATH["meeting.platforms"].options()
    for words in ("Under **Platforms**, turn on **La Suite Meet**.", "Under **La Suite Meet servers**, type each server's name, one a line"):
        assert words in SECTION_FLAT, words
    assert "the **La Suite Meet servers** ([Join La Suite Meet on a server of your own](#join-la-suite-meet-on-a-server-of-your-own))" in FLAT
    assert 'lasuite_meet: "La Suite Meet"' in APP


def test_the_config_example_is_a_room_that_joins_la_suite_meet_on_that_server_and_no_default_does():
    example = yaml.safe_load(re.search(r"```yaml\n(.*?)```", SECTION, re.DOTALL).group(1))
    config = Config.from_dict(example)
    assert config.meeting.platforms == ["zoom", "google_meet", "lasuite_meet"] and config.meeting.lasuite_meet_domains == ["visio.example.org"]
    assert "lasuite_meet" not in DEFAULT_PLATFORMS and Config().meeting.lasuite_meet_domains == []


def test_the_links_it_names_are_the_links_the_room_joins_and_does_not():
    servers = ["visio.example.org"]
    assert "`https://visio.example.org/abc-defg-hij`" in SECTION_FLAT and "the hyphens may be left out" in SECTION_FLAT
    for link in ("https://visio.example.org/abc-defg-hij", "https://visio.example.org/abcdefghij", "https://visio.example.org/ABC-DEFG-HIJ?x=1#y"):
        assert link_lasuite_meet(link, servers).url == "https://visio.example.org/abc-defg-hij?silentLogin=false"
    for link in ("https://visio.example.org/", "https://visio.example.org/recordings/abc", "https://other.example.org/abc-defg-hij"):
        assert link_lasuite_meet(link, servers) is None, link


def test_the_table_s_words_are_the_provider_s():
    for words in (NOT_LET_IN, NOBODY_LET_IN.format(minutes=5), REMOVED, OFF_LIST.format(host="visio2.example.org"), SIGN_IN.format(server="visio.example.org"),
                  NO_SUCH_MEETING.format(code="abc-defg-hij", server="visio.example.org"), NO_MEDIA.format(server="visio.example.org"),
                  "La Suite Meet did not unmute the microphone",
                  "La Suite Meet's microphone button is disabled: the call's host does not let participants use theirs"):
        assert f'"{words}"' in SECTION_FLAT, words


def test_the_waits_are_the_provider_s():
    assert LaSuiteMeetProvider.LOBBY_TIMEOUT_S == 300 and "for five minutes" in SECTION_FLAT
    assert LaSuiteMeetProvider.CONFIRM_S == 5 and "A press that changes nothing within five seconds" in SECTION_FLAT


def test_the_room_page_says_what_a_waiting_room_waits_for_as_the_reference_does():
    assert '"Waiting for the host to let the room in."' in SECTION_FLAT and '"Waiting for the host to let the room in."' in APP


def test_how_far_it_is_verified_is_said_wherever_it_is_claimed():
    """T-017: the room joined calls through La Suite Meet's page on a real server in containers; never in a real room."""
    assert ("**Where this stands:** it is tested against a stand-in for a La Suite Meet server, and against a real La Suite Meet in "
            "containers, where the room joined calls through La Suite Meet's own page with a made-up camera and microphone") in SECTION_FLAT
    row = " ".join(README.split()).split("| **La Suite Meet, on a server you name** |", 1)[1].split("\n", 1)[0]
    assert ("Tested against a stand-in, and in calls on a real La Suite Meet in containers, with a made-up camera and microphone and a "
            "host on the same machine; never in a real room") in row
    assert ("| La Suite Meet, on servers you name | Tested against a stand-in for a La Suite Meet server. On a real La Suite Meet 1.39.0 "
            "in containers the room joined calls through its page") in FLAT
    assert "Tested against a stand-in; in calls on a real La Suite Meet 1.39.0 in containers | [spec]" in FLAT
    for gone in ("It has never joined a call on a real La Suite Meet server", "La Suite Meet has never joined a call on a real server",
                 "the room never joined its page there", "Tested against a stand-in for a La Suite Meet server only"):
        assert gone not in FLAT, gone
    assert (REPO / "tests" / "unit" / "meeting" / "lasuite_meet_stub.py").exists()
    spec = (REPO / "docs" / "superpowers" / "specs" / "2026-12-08-la-suite-meet-design.md").read_text(encoding="utf-8")
    assert "**A second run**, the same day (T-017, `experiments/lasuite-meet/`)" in spec
    for manual in ((REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8"),
                   (REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")):
        assert ("it is tested against a stand-in, and in calls on a real La Suite Meet in containers, with a made-up camera and microphone "
                "and a host in the call on the same machine; never in a real room.") in manual


def test_the_stack_in_containers_can_be_run_again_and_prints_no_secret():
    folder = REPO / "experiments" / "lasuite-meet"
    for name in ("up.sh", "compose.yml", "front.conf", "realm.json", "real_join.py", "README.md"):
        assert (folder / name).is_file(), name
    assert "`experiments/lasuite-meet/`" in SECTION_FLAT
    join = (folder / "real_join.py").read_text(encoding="utf-8")
    assert "LaSuiteMeetProvider(" in join and "--use-fake-device-for-media-stream" in join and "xvfb-run" in join
    # the host's password is read to be typed into Keycloak's form, and no line printed names it, a token or a key
    assert 'account["password"]' in join
    for line in (line for line in join.splitlines() if "print(" in line):
        assert not any(word in line.lower() for word in ("account", "password", "token", "secret", "key")), line
    realm = (folder / "realm.json").read_text(encoding="utf-8")
    assert "@CLIENT@" in realm and "@HOST@" in realm
    up = (folder / "up.sh").read_text(encoding="utf-8")
    assert "echo \"$host\"" not in up and "cat host.json" not in up
    # the release the reference names is the one the stack runs
    compose = (folder / "compose.yml").read_text(encoding="utf-8")
    assert "lasuite/meet-backend:v1.39.0" in compose and "lasuite/meet-frontend:v1.39.0" in compose and "1.39.0" in SECTION_FLAT


def test_a_lost_connection_waits_for_la_suite_meet_s_own_give_up():
    assert LaSuiteMeetProvider.RECONNECT_S == 240 and LaSuiteMeetProvider.RECONNECT_S > 180
    assert "the page gives up after three minutes on a server with La Suite Meet's default settings" in SECTION_FLAT


def test_a_call_for_signed_in_people_is_the_waiting_room_and_a_sign_in_is_never_something_to_list():
    """Any guest may ask to come into a trusted or restricted call (backend core/services/lobby.py), and the room never signs in."""
    assert "is joined through the waiting room, as any guest's is" in SECTION_FLAT
    assert "with nothing to add in Settings" in SECTION_FLAT and "add it" not in SIGN_IN
    for text in (FLAT, " ".join(README.split())):
        assert "sends the page to the server's sign-in" not in text and "a call only signed-in people may join is not joined" not in text
    assert "La Suite Meet are on the" not in " ".join(README.split())


def test_no_notes_are_claimed_of_a_la_suite_meet_call():
    assert "Meeting notes are never taken of a La Suite Meet call." in SECTION_FLAT
    for text in (REFERENCE, README):        # a sentence, a list item or a table cell
        for sentence in re.split(r"(?<=[.!?;])\s|\|\s|\n\s*\n|\n-\s", text):
            if "La Suite Meet" in sentence and "notes" in sentence.lower():
                assert "never" in sentence or "without notes" in sentence, sentence


def test_the_readme_names_the_servers_the_room_talks_to():
    assert ("With La Suite Meet switched on, it talks to the La Suite Meet servers you list and to the LiveKit server each call names"
            in README)


def test_no_copy_claims_that_no_page_off_the_list_loads():
    """A server's redirect is seen by the guard only by its first address: the page off the list loads before the room reads it and
    ends the join (T-009). Every copy says so, never that no page off the list is loaded or opened."""
    readme_flat = " ".join(README.split())
    manuals = [(REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8"),
               (REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")]
    assert "a page a server itself redirects elsewhere does load, and the room ends the join or the call as soon as it reads it" in SECTION_FLAT
    row = readme_flat.split("| **La Suite Meet, on a server you name** |", 1)[1].split(" |", 1)[0]
    assert "A page of the call that leaves the servers you list ends the join (a redirect from the server loads before the room ends it)." in row
    assert "a page of those calls that leaves them ends the join, though a redirect from the server loads first." in readme_flat
    for manual in manuals:
        assert "a page of those calls that leaves them ends the join (a redirect from the server loads first)" in manual
    # the guard watches the page's address, not what the page asks for: said, never promised
    assert "The room watches the page's address only: what the page itself asks for" in SECTION_FLAT
    help_text = BY_PATH["meeting.lasuite_meet_domains"].help
    assert help_text.endswith("and a page of the call that leaves them ends the join")
    for text in [FLAT, readme_flat, help_text] + manuals:
        for claim in ("loads no page", "opens no page", "no page of the call on any other", "page off the list never loaded"):
            assert claim not in text, claim
