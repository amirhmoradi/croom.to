"""The reference's "Meeting notes" held to the code (spec 2026-11-30 AI in the room, phases 1 and 2): the settings by their labels and
config names with their defaults, the ranges an address is placed by, the key file, Check's recording and numbers, the routes, the
notes of a meeting in the room (the numbers, the files, the link, the words on the screens), and that it is verified against stand-ins
only, wherever it is said."""

import dataclasses
import json
from pathlib import Path

from croom.core.config import NotesConfig
from croom.notes import keys, network
from croom.notes.check import CHARS_PER_TOKEN_AT_MOST, RECORDING, WORDS_OF_AN_HOUR
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH, GROUPS, NOTES, settings_of

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FLAT = " ".join(REFERENCE.split())
SECTION = REFERENCE.split("\n## Meeting notes\n", 1)[1].split("\n## ", 1)[0]
SECTION_FLAT = " ".join(SECTION.split())
SECURITY = " ".join((REPO / "SECURITY.md").read_text(encoding="utf-8").split())


def test_every_setting_of_the_group_is_in_the_section_by_its_label_and_its_config_name():
    notes = [s for s in settings_of("ai") if s.group == NOTES]
    assert {s.path.split(".", 1)[1] for s in notes} == {field.name for field in dataclasses.fields(NotesConfig)}
    for setting in notes:
        assert f"**{setting.label}**" in SECTION, setting.label
        assert f"`{setting.path.split('.', 1)[1]}`" in SECTION, setting.path
    row = next(line for line in REFERENCE.splitlines() if line.startswith("| `notes` |"))
    for field in dataclasses.fields(NotesConfig):
        assert f"`{field.name}`" in row, field.name


def test_the_defaults_and_the_range_are_the_configs():
    defaults = NotesConfig()
    assert (defaults.enabled, defaults.allow_outside, defaults.keep_words, defaults.language) == (False, False, True, "any")
    assert defaults.speech_address == defaults.text_address == defaults.speech_model == defaults.text_model == ""
    assert BY_PATH["notes.keep_hours"].range == (1, 168) and defaults.keep_hours == 24
    for words in ("`enabled` (`false`)", "`allow_outside` (`false`)", "`keep_hours` (24, 1 to 168)", "`keep_words` (`true`)",
                  "`language` (`any`)", "The room ships no address and no model's name: you type both."):
        assert words in SECTION_FLAT, words


def test_the_group_and_every_document_say_which_meetings_and_verified_against_stand_ins_only():
    title, words = GROUPS[NOTES]
    assert title == "Meeting notes" and "take notes of one meeting: one held in the room with no call, or a call on a Jitsi Meet server your organization runs" in words
    assert "Verified against stand-in services only." in words
    assert ("**This version takes notes of a meeting held in the room, with no call, and of a call on a Jitsi Meet server your "
            "organization runs and names in Settings**") in SECTION_FLAT
    assert ("No other call allows notes: a room in a Zoom, Google Meet or Teams call, or in a Jitsi Meet call on any other server, "
            "offers no **Take notes**") in SECTION_FLAT
    assert ("**Verified against stand-ins only**: a stand-in for `pw-record` and stand-in services, never a real microphone in a real "
            "room, never a real hosted provider, never on a Raspberry Pi.") in SECTION_FLAT
    assert ("**Meeting notes**, when switched on, are kept on the room device for a set time, encrypted with a key that is only in the "
            "link shown on the table screen.") in SECURITY
    assert "a way to read meeting notes without their link" in SECURITY
    assert ("In a call, notes are taken only of a Jitsi Meet call on a server you name as your organization's own, judged by the server "
            "the meeting's frame comes from") in SECURITY
    assert ("Meeting notes are taken of a meeting held in the room, with no call, and of a call on a Jitsi Meet server the organization "
            "runs and names in **Settings**, never of a Zoom, Google Meet or Teams call") in FLAT
    agents = " ".join((REPO / "AGENTS.md").read_text(encoding="utf-8").split())
    assert ("Meeting notes are taken of a meeting held in the room with no call, and of a call on a Jitsi Meet server the organization "
            "runs (told in the room's name and in the chat before anything is recorded), never of a Zoom, Google Meet or Teams call; "
            "the silence is cut out on the room computer before the sound is sent, and the notes may also be mailed to the booking's "
            "organizer, and sent to a WebDAV folder or signed webhook the organization names, when the person at the table ticks it; "
            "verified against stand-in services, a stand-in for `pw-record`, a stand-in mail server and a stand-in WebDAV server and "
            "receiver, the destinations once against Nextcloud and a webhook receiver in containers, and the telling of a call against a "
            "self-hosted Jitsi Meet in containers, never with a real microphone in a real room, a real mail relay, a real organization's "
            "Nextcloud or a Raspberry Pi.") in agents
    # Phase 4: the mail, wherever it is said, against a stand-in mail server only, and a copy the room cannot delete
    assert "verified against a stand-in mail server only" in SECTION_FLAT and "**A real mail relay or mailbox** | **Never.**" in SECTION_FLAT
    assert "a mail is a copy the room cannot delete, it never holds the notes' link" in SECURITY
    assert "the password of the mail relay that mails them" in SECURITY
    assert "a stand-in mail server only" in " ".join((REPO / "README.md").read_text(encoding="utf-8").split())
    readme = " ".join((REPO / "README.md").read_text(encoding="utf-8").split())
    assert "No Zoom, Google Meet or Teams call allows notes." in readme
    # The notes sent to your own tools (spec 2026-12-08), wherever it is said: tested against stand-ins and Nextcloud in a container
    assert "**A real organization's Nextcloud or WebDAV server, a webhook receiver in production** | **Never.**" in SECTION_FLAT
    assert "a copy there is your organization's, the room cannot delete it, and it never holds the notes' link or any sound" in SECURITY
    assert "is reached only over HTTPS whose certificate is verified, at the address the room judged" in SECURITY
    assert "the password or secret of the folder or webhook they may be sent to" in SECURITY
    assert "and their text to the folder or webhook you named" in readme
    assert "never in a real room, never with a real hosted provider, a real mail relay or a real organization's Nextcloud" in readme
    assert ("sent to a folder or a webhook your organization names, tested against stand-ins and against Nextcloud in a container"
            in SECTION_FLAT)


def test_notes_of_a_call_are_the_codes():
    """The reference's "Notes of a call on your own Jitsi Meet server" held to the code (phase 3)."""
    from croom.meeting.providers import jitsi
    from croom.notes import call, recorder, writing
    section = " ".join(REFERENCE.split("\n### Notes of a call on your own Jitsi Meet server\n", 1)[1].split("\n### ", 1)[0].split())
    assert "**Jitsi servers your organization runs** (`notes.jitsi_servers`, empty until you name one)" in section
    assert BY_PATH["notes.jitsi_servers"].label == "Jitsi servers your organization runs" and NotesConfig().jitsi_servers == []
    words = call.told("Room name")
    assert f"to “{words['name']}”" in section or f"“{words['name']}”" in section
    assert f'"{words["started"]}"' in section and f'"{words["stopped"]}"' in section
    assert jitsi.JitsiProvider.PAGE_WAITS["confirmMs"] == 5000 and "Each has five seconds." in section
    assert call.NAME_MAX == 50 and "Jitsi keeps the first 50 characters of a name" in section
    assert recorder.CAPTURE_SINK == '{ "stream.capture.sink": true }'
    assert recorder.command(Path("x.wav"), None, capture_sink=True)[:9] == [
        "pw-record", "--rate", "16000", "--channels", "1", "--format", "s16", "-P", recorder.CAPTURE_SINK]
    assert "`pw-record --rate 16000 --channels 1 --format s16 -P '{ \"stream.capture.sink\": true }'`" in section
    assert (writing.IN_THE_ROOM, writing.ON_THE_CALL) == ("In the room", "On the call")
    assert ("The room's microphone may also have picked up the call from the room's speaker, so the same words may appear under both "
            "marks") in writing.CALL_INSTRUCTIONS
    assert "the room's microphone may also have picked up the call from the room's speaker, so the same words may appear under both marks" in section
    assert '"The call could not be told, so nothing was recorded: Jitsi did not confirm the chat message."' in section
    from croom.notes.room import NOT_TOLD
    assert NOT_TOLD["chat"] + "." == "The call could not be told, so nothing was recorded: Jitsi did not confirm the chat message."


def test_words_from_the_jitsi_server_s_own_transcription_are_the_codes():
    """The reference's "Words from your Jitsi server's own transcription" held to the code (spec 2026-12-08)."""
    from croom.notes import lines, room, writing
    section = " ".join(REFERENCE.split("\n### Words from your Jitsi server's own transcription\n", 1)[1].split("\n### ", 1)[0].split())
    setting = BY_PATH["notes.jitsi_transcripts"]
    assert setting.label == "Take a call's words from your Jitsi server's transcription" and NotesConfig().jitsi_transcripts is False
    assert f"**{setting.label}** switched on (`notes.jitsi_transcripts`, off until you switch it on)" in section
    assert lines.NO_LINE_S == 180 and "no line at all within 3 minutes of the telling stops them and writes nothing" in section
    table = " ".join((REPO / "src" / "croom" / "control" / "static" / "notes.js").read_text(encoding="utf-8").split())
    page = " ".join((REPO / "src" / "croom" / "control" / "static" / "notes-page.js").read_text(encoding="utf-8").split())
    for said, where in (
        ("The words come from {host}'s own transcription, which is running in this call: the room records nothing.", table),
        ("Where that server sends the sound is set on the server; the room cannot see it.", table),
        ("The room keeps nothing while notes are paused", table),
        ("Notes stopped when the Jitsi server stopped transcribing the call.", table),
        ("No words came from {host}'s transcription in 3 minutes, so the room stopped. The server may not be sending its lines to the "
         "people in the call.", table),
        ("Written by a language model from the transcription made by {server}. Check it against what you remember.", page),
        ("How the room would take these notes changed since the card opened, so nothing started: read the card again.", table),
    ):
        assert f'"{said}"' in where, said
        assert said.replace("{host}", "meet.example.org").replace("{server}", "meet.example.org") in section, said
    assert "`transcriptionChunkReceived`" in section and "`transcribingStatusChanged`" in section and "`sendBack=true`" in section
    assert "A name after \"On the call\" is the name that person typed in the call, which nobody checked." in writing.LINES_INSTRUCTIONS
    assert "**Never against a Jitsi server that transcribes**" in section
    assert room.WAY_CHANGED + "." in section and "and `way_changed` when the body's `way`" in REFERENCE


def test_the_notes_of_a_meeting_in_the_room_are_the_codes():
    from croom.notes import pieces, recorder, room, store, writing
    from croom.control.access_log import HIDDEN
    assert room.LIMIT_S == 3 * 3600 and "Three hours after the start the room stops and writes the notes" in SECTION_FLAT
    assert (store.ID_BYTES * 8, store.KEY_BYTES * 8) == (96, 128) and "the id is 96 random bits and the key 128" in SECTION_FLAT
    assert "`/var/lib/croom/notes/`, mode 600 in a folder of mode 700, encrypted with AES-GCM" in SECTION_FLAT
    assert recorder.FOLDER_NAME == "croom-notes" and recorder.IN_MEMORY == ("tmpfs", "ramfs")
    assert "`$XDG_RUNTIME_DIR/croom-notes/`" in SECTION_FLAT and "(`tmpfs` or `ramfs`, read from `/proc/self/mountinfo`)" in SECTION_FLAT
    assert recorder.command(Path("x.wav"), None)[:7] == ["pw-record", "--rate", "16000", "--channels", "1", "--format", "s16"]
    assert "`pw-record --rate 16000 --channels 1 --format s16`" in SECTION_FLAT
    assert room.MEMORY_LEFT == 24 * 1024 * 1024 and "less than 24 MB is left there" in SECTION_FLAT
    assert pieces.MAX_PIECE_S == 600 and pieces.LOOK_S == 60 and pieces.WINDOW_S == 0.5
    assert "pieces of ten minutes at most, each cut at the quietest half second of the minute before the limit" in SECTION_FLAT
    assert (writing.WAITS_S[0], writing.WAITS_S[-1], writing.GIVE_UP_S) == (5, 300, 3600)
    assert "after waits of 5 seconds growing to 5 minutes, until an hour has passed since the first failure" in SECTION_FLAT
    assert writing.IN_THE_ROOM == "In the room" and CHARS_PER_TOKEN_AT_MOST == 6
    assert "(one for each 6 characters) read only the first part of the meeting" in SECTION_FLAT
    static = REPO / "src/croom/control/static"
    caution = "Written by a language model from this room's recording. Check it against what you remember."
    assert caution in (static / "notes.html").read_text(encoding="utf-8") and f'"{caution}"' in SECTION_FLAT.replace("line ", "line ")
    assert '"This room is taking notes"' in (static / "tv.js").read_text(encoding="utf-8") and '"This room is taking notes"' in SECTION_FLAT
    assert '"The notes will be here when the meeting is over."' in SECTION_FLAT
    assert "The notes will be here when the meeting is over." in (static / "notes.html").read_text(encoding="utf-8")
    assert HIDDEN == "/notes/…" and "writes a notes page's path as `/notes/…` and no Referer" in SECTION_FLAT
    service = (REPO / "src/croom/control/service.py").read_text(encoding="utf-8")
    for route in ("/api/notes", "/api/notes/start", "/api/notes/pause", "/api/notes/stop", "/notes/{link_id}/{key}",
                  "/notes/{link_id}/{key}/delete"):
        assert f'"{route}"' in service, route
    for words in ("`GET /api/notes`", "`POST /api/notes/pause`", "`POST /api/notes/stop`", "`POST /api/notes/start`",
                  "`GET /notes/{id}/{key}`", "`POST /notes/{id}/{key}/delete`"):
        assert words in FLAT, words
    assert "| `/var/lib/croom/notes/` |" in REFERENCE and "| `$XDG_RUNTIME_DIR/croom-notes/` (`/run/user/<uid>/croom-notes/`) |" in REFERENCE


def test_the_ranges_an_address_is_placed_by_are_the_rules():
    for network_range in network.NETWORKS:
        assert f"`{network_range}`" in SECTION.replace("`::1`", "`::1/128`"), network_range
    assert "a `.local` name or `localhost`" in SECTION_FLAT
    assert network.REFUSED_OUTSIDE.endswith("switch on Allow services outside this network to use it")
    assert "must be `https://`, and the room refuses it until **Allow services outside this network** is switched on" in SECTION_FLAT


def test_the_key_file_is_the_one_the_helper_saves_and_its_example_is_its_shape():
    assert KINDS["notes"].file_name == "notes-credentials.json" and KINDS["notes"].setting == "notes.credentials_path"
    assert "`/etc/croom/notes-credentials.json`, mode 600" in SECTION_FLAT
    shown = json.loads(SECTION.split("```json\n", 1)[1].split("```", 1)[0])
    assert set(shown) == set(keys.FIELDS)
    assert "notes-credentials.json" in next(line for line in REFERENCE.splitlines() if "zoom-credentials.json`, `microsoft-" in line)
    assert "the meeting notes services' keys" in SECURITY


def test_checks_recording_and_numbers_are_the_codes():
    assert "`src/croom/notes/check-recording.wav`" in SECTION and RECORDING.name == "check-recording.wav"
    assert "Flite 2.2" in SECTION_FLAT and "voice `slt`; 16 kHz, one channel, 6.4 seconds" in SECTION_FLAT
    assert f"about {WORDS_OF_AN_HOUR:,} words" in SECTION_FLAT and f"one for each {CHARS_PER_TOKEN_AT_MOST} characters" in SECTION_FLAT
    assert "never the room's microphone" in SECTION_FLAT


def test_the_routes_are_the_services():
    service = (REPO / "src/croom/control/service.py").read_text(encoding="utf-8")
    for route in ("/api/settings/notes/check", "/api/settings/credentials/notes/typed"):
        assert f'"{route}"' in service, route
    assert "`POST /api/settings/notes/check`" in SECTION_FLAT
    assert "`credentials/notes/typed`" in FLAT and "`notes/check` (Meeting notes' Check)" in FLAT


def test_it_is_said_to_be_verified_against_stand_ins_only():
    assert ("**A hosted provider (OpenAI, Anthropic, Mistral and the others), Speaches, vLLM, Ollama, a Raspberry Pi** | **Never.** "
            "No real provider was called.") in SECTION_FLAT
    assert "Tried once by hand, outside the tests, in containers on a development machine" in SECTION_FLAT
    row = next(line for line in REFERENCE.splitlines() if line.startswith("| Meeting notes' services and **Check** |"))
    assert "Tested against a stand-in" in row and "No real provider" in row


def test_the_time_limits_are_the_codes():
    # 2026-12-08: the language model's limit is a setting; the speech service and Check's short requests keep 180 seconds
    from croom.notes.check import CHECK_TIMEOUT_S
    from croom.notes.providers.base import DEFAULT_TIMEOUT_S

    defaults = NotesConfig()
    assert BY_PATH["notes.text_timeout_seconds"].range == (60, 3600) and defaults.text_timeout_seconds == 1200
    assert "`text_timeout_seconds` (1200, 60 to 3600)" in SECTION_FLAT
    assert DEFAULT_TIMEOUT_S == CHECK_TIMEOUT_S == 180
    assert "Each request to the speech service, a piece of ten minutes at most, is given 180 seconds" in SECTION_FLAT
    assert ("The long text is given **Language model time limit (seconds)**; the speech service and the short text, 180 seconds"
            in SECTION_FLAT)
    assert ("\"A text as long as an hour's meeting: the model did not answer within 1200 seconds, the Language model time limit. "
            "Notes of a long meeting may not be written in that time: raise the limit in Settings, or use a faster server or a smaller "
            "model\"") in SECTION_FLAT
    assert "\"The speech service's answer could not be read as a transcription\"" in SECTION_FLAT
