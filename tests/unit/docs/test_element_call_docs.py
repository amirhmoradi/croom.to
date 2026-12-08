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
from croom.meeting.providers.element_call import (AGREEMENT, BANNED, GUEST_NEEDS, GUEST_REFUSED, HOMESERVER_OFF_LIST, LOST, NOBODY_LET_IN,
                                                  NOT_FOUND, NOT_LET_IN, NOT_OPENED, NOT_OPENED_GUEST, OFF_LIST, OTHER_HOMESERVER, PRIVATE,
                                                  PRIVATE_GUEST, REMOVED, SIGN_IN_REFUSED, STEPS, ElementCallProvider)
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
    assert BY_PATH["meeting.element_call_guest"].label == "Element Call guest join"
    assert "Only to join as a guest where the room has no account (below), turn on **Element Call guest join**." in SECTION_FLAT
    assert ("the **Element Call servers**, the **Element Call room account** and **Element Call guest join** "
            "([Join Element Call on a server of your own](#join-element-call-on-a-server-of-your-own))") in FLAT
    assert "`element_call_guest`, false by default" in FLAT and Config().meeting.element_call_guest is False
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
            "Synapse and LiveKit in containers answered the room's sign-in, sign-out and server checks, and a guest's registration and "
            "sign-out; Element Call's own page never ran "
            "there, so the room never joined a real call.") in FLAT
    assert (REPO / "tests" / "unit" / "meeting" / "element_call_stub.py").exists()
    assert "What was not run: Element Call's own page" in " ".join(SPEC.split())


def test_a_guest_join_is_said_as_the_provider_does_it():
    """Way (a) (spec section 12): off by default, the account first, the homeserver's registration, the agreement a person accepts,
    the room's name, an account left on the homeserver each time, and the guest's words."""
    assert "**the room joins as its own Matrix account**" in SECTION_FLAT and "**as a guest**" in SECTION_FLAT
    assert "Name in meetings** is not used (as a guest it is, above)" in SECTION_FLAT
    assert "a guest join (not built)" not in FLAT and "no guest join yet" not in FLAT
    guest = SECTION_FLAT.split("### Joining as a guest", 1)[1].split("###", 1)[0]
    server, homeserver = "call.example.org", "matrix.example.org"
    for words in (GUEST_REFUSED.format(homeserver=homeserver), GUEST_NEEDS.format(homeserver=homeserver, what="a captcha"),
                  AGREEMENT.format(server=server, address="https://…"), PRIVATE_GUEST, NOT_OPENED_GUEST.format(server=server)):
        assert f'"{words}"' in guest, words
    for what in STEPS.values():
        assert what in guest, what
    for words in ("`enable_registration: true` with `enable_registration_without_verification: true`", "**Accept and join**",
                  "Every guest join asks again", "**Each guest join leaves an account on the homeserver.**",
                  "a sign-in that is refused never turns into a guest join", "offers only **Dismiss**"):
        assert words in guest, words
    assert '"Accept and join"' in APP and "meeting.accept_and_join" in APP


def test_no_notes_are_claimed_of_an_element_call_call():
    assert "Meeting notes are never taken of an Element Call call." in SECTION_FLAT
    for text in (REFERENCE, README):        # a sentence, a list item or a table cell
        for sentence in re.split(r"(?<=[.!?;])\s|\|\s|\n\s*\n|\n-\s", text):
            if "Element Call" in sentence and "notes" in sentence.lower() and "notes services' keys" not in sentence:   # not the key files' list
                assert "never" in sentence or "without notes" in sentence, sentence


def test_the_readme_names_the_servers_the_room_talks_to():
    assert ("With Element Call switched on, it talks to the Element Call servers you list (the call server, the homeserver and the media "
            "server), signed in as the room's own Matrix account, or, with guest join on, as a guest Element Call's page registers on the "
            "homeserver under the room's name; the room refuses the TV's requests addressed to any other host in those "
            "calls (a listed server can still redirect one there), and ends the join when the call's page goes to one.") in README_FLAT
    assert "the password of the room's Matrix account for Element Call" in README_FLAT
    for text in (FLAT, README_FLAT):
        assert "reaches no host" not in text and "reaches no other host" not in text


def test_the_stack_in_containers_can_be_run_again_and_prints_no_secret():
    folder = REPO / "experiments/element-call"
    for name in ("up.sh", "real_checks.py", "front.conf", "synapse-extra.yaml", "config.json", "README.md"):
        assert (folder / name).is_file(), name
    assert "`experiments/element-call/`" in FLAT
    checks = (folder / "real_checks.py").read_text(encoding="utf-8")
    # one line a check: the only prints are the check's own words and the count
    assert [line.strip() for line in checks.splitlines() if "print(" in line] == [
        'print(("PASS " if ok else "FAIL ") + what, flush=True)',
        'print(f"{len(failed)} check(s) failed" if failed else "All checks passed", flush=True)']
    up = (folder / "up.sh").read_text(encoding="utf-8")
    assert "echo \"$room\"" not in up and "echo \"$member\"" not in up and "@SECRET@" in (folder / "synapse-extra.yaml").read_text()
    # the releases the reference names are the ones the stack runs
    for release in re.findall(r"^(?:SYNAPSE|ELEMENT_CALL|LK_JWT|LIVEKIT)=\S+:(\S+)$", up, re.M):
        assert release.removeprefix("v") in FLAT, release


def test_a_session_the_room_could_not_sign_out_is_said_as_the_code_keeps_it():
    """Task T-014: the file, its mode, when the room tries again, the journal's warning and the Check, in the reference, the TV Pi
    manual and the spec, as the code has them."""
    from croom.meeting import element_call_kept
    from croom.settings.checks import NAMES
    provider = (REPO / "src/croom/meeting/providers/element_call.py").read_text(encoding="utf-8")
    assert element_call_kept.FILE_NAME == "element-call-sign-out.json" and "element_call" in NAMES
    assert ("is taken out of the TV's browser and kept in `/var/lib/croom/element-call-sign-out.json` (mode 600, readable only by the "
            "room's user), and the browser's storage is cleared all the same. The room tries again, from a page of the homeserver "
            "itself, when the room software starts and before each Element Call join") in SECTION_FLAT
    # the warning as the journal has it (the provider's own words), never the token
    assert '("Could not sign out the Matrix session of @room:example.org on matrix.example.org (the homeserver could not be reached): the room keeps it in …")' in SECTION_FLAT
    assert 'f"Could not sign out the Matrix session of {session.get(\'user_id\') or \'the room\'} on {homeserver} ({reason}): "' in provider
    assert "the room keeps it in {where}, readable only by the room's user" in provider
    assert "If the homeserver or the call server cannot be reached then, the session is kept as above and signed out at a later start or before the next join; until then it stays alive on the homeserver." in SECTION_FLAT
    assert "**Settings › Check › Element Call** lists each session waiting, with since when and why." in SECTION_FLAT
    assert "| `/var/lib/croom/element-call-sign-out.json` | The Matrix sessions of the room's Element Call account" in REFERENCE
    for path in (REPO / "docs/guides/confluence/92-tv-pi-manual.md", REPO / "docs/guides/croom-tv-pi-manual/index.html"):
        text = " ".join(path.read_text(encoding="utf-8").split())
        assert "element-call-sign-out.json" in text and "Check › Element Call" in text, path
    assert "`/var/lib/croom/element-call-sign-out.json`, mode 600" in " ".join(SPEC.split())


def test_no_copy_claims_a_redirected_request_is_refused():
    """The guard is a route, which sees a request's first address only, and Element Call's page sends no policy: a request a listed
    server redirects to another host is followed (T-009). The copy says the room refuses requests addressed to another host."""
    assert ("The room sees only where a request is addressed: a request a listed server redirects to another host (a script, a "
            "picture, an answer of its API) is followed, since Element Call's page sets no policy of its own that would stop it.") in FLAT
    manuals = [(REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8"),
               (REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")]
    for manual in manuals:
        assert manual.count("the room refuses the TV's requests addressed to") == 2
    for text in [FLAT, README_FLAT, " ".join(SPEC.split())] + manuals:
        for claim in ("refuses the TV's requests to any", "refuses the TV's requests to other", "refuses every request to a host",
                      "refuses every request and WebSocket to a host"):
            assert claim not in text, claim
