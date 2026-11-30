"""The reference's "Meeting notes: the services, and no recording yet" held to the code (spec 2026-11-30 AI in the room, phase 1): the
settings by their labels and config names with their defaults, the ranges an address is placed by, the key file, Check's recording
and numbers, the routes, and that this version takes no notes and is verified against stand-ins only, wherever it is said."""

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
SECTION = REFERENCE.split("## Meeting notes: the services, and no recording yet", 1)[1].split("\n## ", 1)[0]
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


def test_the_group_says_this_version_cannot_take_notes_and_so_does_every_document():
    title, words = GROUPS[NOTES]
    assert title == "Meeting notes" and "It cannot take notes yet: nothing is recorded, the room's microphone is not used" in words
    assert ("It cannot take notes yet: nothing is recorded, the room's microphone is not used, there is no **Take notes** on the "
            "table") in SECTION_FLAT
    assert "Meeting notes cannot be taken yet." in SECURITY
    assert "Meeting notes cannot be taken yet: this version sets up and checks the services, and records nothing" in FLAT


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
