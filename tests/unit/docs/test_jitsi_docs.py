"""The reference's "Join Jitsi Meet on a server of your own" held to the code (spec 2026-11-29): the settings by their names, the
words the table says, the numbers, the key file, and how far it is verified, which is said wherever the feature is claimed."""

import json
import re
from pathlib import Path

import yaml

from croom.control.service import BAD_JITSI_PASSWORD, JITSI_PASSWORD_MAX
from croom.core.config import DEFAULT_PLATFORMS, Config
from croom.meeting.jitsi_auth import TOKEN_TTL_S, JitsiCredentials, jitsi_token, problem_with
from croom.meeting.providers.jitsi import KEY_REFUSED, PASSWORD_ASKED, PASSWORD_WRONG, RECORDED, REFUSALS, TRANSCRIBED, JitsiProvider
from croom.settings.credentials import KINDS, summary
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("## Join Jitsi Meet on a server of your own", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
README = (REPO / "README.md").read_text(encoding="utf-8")
VERIFIED = "tested against a stand-in"
NOT_IN_A_ROOM = re.compile(r"(not yet|never) (run |tried )?in a real room", re.IGNORECASE)


def test_the_settings_are_named_as_the_page_names_them():
    assert BY_PATH["meeting.jitsi_domains"].label == "Jitsi Meet servers" and BY_PATH["meeting.jitsi_credentials_path"].label == "Jitsi server key"
    assert ("jitsi", "Jitsi Meet") in BY_PATH["meeting.platforms"].options()
    for words in ("Under **Platforms**, turn on **Jitsi Meet**.", "Under **Jitsi Meet servers**, type the server's name, one a line",
                  "**Settings**, then **Meetings**, then **Jitsi server key**: **Upload** the file from a laptop, or **From USB stick**."):
        assert words in SECTION_FLAT, words
    assert "the **Jitsi Meet servers** and the **Jitsi server key**" in FLAT          # the Settings pages' table


def test_the_config_example_is_a_room_that_joins_jitsi_on_that_server_and_no_default_does():
    example = yaml.safe_load(re.search(r"```yaml\n(.*?)```", SECTION, re.DOTALL).group(1))
    config = Config.from_dict(example)
    assert config.meeting.platforms == ["zoom", "google_meet", "jitsi"] and config.meeting.jitsi_domains == ["meet.example.org"]
    assert "jitsi" not in DEFAULT_PLATFORMS and Config().meeting.jitsi_domains == []
    assert "The list is empty until someone names a server." in SECTION_FLAT
    assert "`jitsi_domains`, `jitsi_credentials_path`" in REFERENCE                   # the config table


def test_the_words_the_table_says_are_the_code_s():
    assert PASSWORD_ASKED == "Jitsi needs the meeting password" and PASSWORD_WRONG.startswith(PASSWORD_ASKED)
    for words in (f'"{PASSWORD_ASKED}"', '"Unsupported meeting link"', f'"{REFUSALS["conference.connectionError.accessDenied"]}"',
                  '"Waiting for the host to let the room in."',
                  f'"{REFUSALS["connection.passwordRequired"].format(server="meet.example.org")}"',
                  f'"{KEY_REFUSED.format(server="meet.example.org")}"', f'"{RECORDED}"', f'"{TRANSCRIBED}"',
                  '"Jitsi did not unmute the microphone (a moderator may have to allow it)"', '"Jitsi Meet on meet.example.org lost the meeting"'):
        assert words in SECTION_FLAT, words
    app = (REPO / "src/croom/control/static/app.js").read_text(encoding="utf-8")
    assert '"Waiting for the host to let the room in."' in app and f'"{PASSWORD_ASKED}"' in app
    page = (REPO / "src/croom/meeting/providers/jitsi_page/meeting.js").read_text(encoding="utf-8")
    assert '"Jitsi did not unmute the microphone (a moderator may have to allow it)"' in page


def test_the_numbers_are_the_code_s():
    assert JitsiProvider.LOBBY_TIMEOUT_S == 5 * 60 and "for up to five minutes" in SECTION_FLAT
    assert JitsiProvider.PAGE_WAITS["confirmMs"] == 5000 and "no confirmation within five seconds" in SECTION_FLAT
    assert TOKEN_TTL_S == 3 * 3600 and "good for three hours" in SECTION_FLAT
    assert JITSI_PASSWORD_MAX == 64 and BAD_JITSI_PASSWORD == "A Jitsi Meet password is one line of up to 64 characters"
    assert "A password is one line of up to 64 characters" in SECTION_FLAT


def test_the_key_file_of_the_reference_is_a_key_and_is_kept_as_it_says():
    examples = [json.loads(block) for block in re.findall(r"```json\n(.*?)```", SECTION, re.DOTALL)]
    assert examples and all(problem_with(example) is None for example in examples)
    key = examples[0]
    assert summary("jitsi", key) == "Application croom on meet.example.org" and '"Application croom on meet.example.org"' in SECTION_FLAT
    assert KINDS["jitsi"].file_name == "jitsi-credentials.json" and "`/etc/croom/jitsi-credentials.json`" in SECTION_FLAT
    assert "`/etc/croom/google-service-account.json`, `zoom-credentials.json`, `microsoft-credentials.json`, `jitsi-credentials.json`" in REFERENCE
    assert (REPO / "deploy/rooms/jitsi-credentials.example.json").is_file() and "`deploy/rooms/jitsi-credentials.example.json`" in SECTION_FLAT
    # What the reference says of the token the room signs
    token = jitsi_token(JitsiCredentials(domain="meet.example.org", app_id=key["app_id"], app_secret=key["app_secret"]), "WeeklyReview", "Room 1")
    import base64
    payload = token.split(".")[1]
    claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
    assert (claims["iss"], claims["aud"], claims["sub"], claims["room"]) == ("croom", "croom", "*", "weeklyreview")
    assert "`iss` and `aud` are the application's ID, `sub` is `*`, `room` is the meeting's name" in SECTION_FLAT
    assert "**The key goes to the server it names and to no other.**" in SECTION_FLAT


def test_what_is_hidden_is_said_and_is_not_offered():
    from croom.meeting.magnify import Magnifier
    from croom.meeting.providers.jitsi import PAGE_CONTROLS, jitsi_controls
    model = jitsi_controls({"role": "host", "tile": False, "commands": ["toggleAudio", "toggleVideo", "toggleRaiseHand", "setTileView", "sendChatMessage",
                                                                         "muteEveryone", "muteRemoteParticipant", "kickParticipant"]},
                           muted=False, camera_on=True, magnify=Magnifier().state())
    for hidden in ("reactions", "captions", "hide_self", "pin"):
        assert model[hidden]["available"] is False
    for hidden in ("record", "lock", "end", "waiting_room", "ask_unmute"):
        assert model["host"][hidden]["available"] is False
    assert PAGE_CONTROLS == ("raise_hand", "layout", "chat.send", "host.mute_all", "host.mute_one", "host.remove")
    for words in ("**Reactions**", "**Captions**", "**Hide self view**", "**Pin**", "the lobby's list with **Admit**",
                  "**Start recording**, **Lock meeting** and **End meeting for everyone**", "The room does not share its screen."):
        assert words in SECTION_FLAT.split("Not offered, because Jitsi's interface gives no way:", 1)[1], words
    # The camera's live picture is taken from the top document of the call's page (the camera view's tap), and Jitsi's camera is in its frame
    tap = (REPO / "src/croom/meeting/camera_view.py").read_text(encoding="utf-8")
    assert "if (window !== window.top || window.__croomTap) return;" in tap
    assert "The camera's live picture on the table does not show during a Jitsi meeting" in SECTION_FLAT


def test_the_page_s_policy_is_as_the_reference_says():
    from croom.meeting.providers.jitsi_site import DELEGATED, WITHHELD, page_policies
    policy = page_policies("meet.example.org")["Content-Security-Policy"]
    assert "script-src 'self' https://meet.example.org" in policy and "frame-src https://meet.example.org" in policy
    assert {"camera", "microphone", "speaker-selection", "fullscreen", "autoplay"} <= set(DELEGATED) and "display-capture" in WITHHELD
    for words in ("lets it load a script and a frame from `https://<that server>` and from nowhere else",
                  "hands the camera, the microphone, the speakers, full screen and autoplay to that server's origin and to no other; it does not hand over the screen",
                  "The join's parameters, which may hold the token and the password, are handed to the page once and never cached",
                  "the meeting page inside the frame is the server's, under the server's own rules"):
        assert words in SECTION_FLAT, words


def test_how_far_it_is_verified_is_said_wherever_it_is_claimed():
    # In the section itself, in the project's one table of what is verified, in the known limitations, in the specs' table and in the README
    assert "It has never run in a real room, with a camera, a microphone and a TV." in SECTION_FLAT
    row = next(line for line in REFERENCE.splitlines() if line.startswith("| Jitsi Meet, on a server you name |"))
    assert "Tested against a stand-in for a Jitsi Meet server" in row and "Never in a real room" in row
    assert "- Jitsi Meet has never run in a real room:" in REFERENCE
    spec_row = next(line for line in REFERENCE.splitlines() if line.startswith("| Jitsi Meet on a server the organization names:"))
    assert "Tested against a stand-in, and tried against a self-hosted server in containers; never in a real room" in spec_row
    readme_row = next(line for line in README.splitlines() if line.startswith("| **Jitsi Meet, on a server you name** |"))
    assert "Tested against a stand-in, and tried against a self-hosted server in containers; not yet in a real room" in readme_row
    for text in (SECTION_FLAT, row, spec_row, readme_row):
        assert VERIFIED in text.lower() and NOT_IN_A_ROOM.search(text), text[:80]
    for words in ("nothing checked the sound or the picture", "`meet.jit.si`", "a Raspberry Pi's Chromium"):
        assert words in SECTION_FLAT.split("**Never verified:**", 1)[1], words


def test_what_the_real_server_showed_is_kept_where_the_reference_points():
    for path in ("tests/unit/meeting/jitsi_stub.py", "experiments/jitsi/real_join.py", "experiments/jitsi/up.sh",
                 "docs/superpowers/specs/2026-11-29-jitsi-meet-design.md", "docs/superpowers/plans/2026-11-29-jitsi-meet.md"):
        assert (REPO / path).is_file(), path
    assert "`tests/unit/meeting/jitsi_stub.py`" in SECTION_FLAT and "`experiments/jitsi/`" in SECTION_FLAT
    release = re.search(r'RELEASE=(stable-[\w-]+)', (REPO / "experiments/jitsi/up.sh").read_text(encoding="utf-8")).group(1)
    assert f"the release `{release}`" in SECTION_FLAT
    stub = (REPO / "tests/unit/meeting/jitsi_stub.py").read_text(encoding="utf-8")
    assert "readLagMs" in stub and 'mutedEventKey: "id"' in stub          # the stand-in behaves as the real server did


def test_meet_jit_si_is_never_a_default_and_the_reference_says_what_it_is():
    assert "meet.jit.si" not in json.dumps(Config().to_dict())
    for source in ("src/croom/links.py", "src/croom/meeting/providers/jitsi.py", "src/croom/meeting/providers/jitsi_site.py",
                   "src/croom/meeting/providers/jitsi_page/meeting.js", "src/croom/control/static/app.js"):
        code = (REPO / source).read_text(encoding="utf-8")
        assert not re.search(r"""["']meet\.jit\.si["']""", code), source       # named in comments at most, never as a value
    assert "`meet.jit.si`, Jitsi's own public service, is on the list only if you type it, and it is not a server of yours" in SECTION_FLAT
    assert "Nothing was tried against it." in SECTION_FLAT
