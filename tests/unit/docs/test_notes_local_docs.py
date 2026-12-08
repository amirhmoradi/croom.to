"""Meeting notes on your own network (deploy/meeting-notes-local) held to the room's code and to itself: the Compose file pins every
image by digest and every model by a revision and a SHA-256, starts the servers only after the models are fetched, and serves the
paths the room adds; the README's settings are the Settings labels, its ports are the Compose file's, its quoted Check lines are the
room's own words, its limit is the room's; and it is said, wherever it is said, that it was run in containers on one workstation and
not with a real room."""

import re
from pathlib import Path

import yaml

from croom.core.config import NotesConfig
from croom.notes import check
from croom.notes.providers import OPENAI_COMPATIBLE
from croom.notes.providers.base import DEFAULT_TIMEOUT_S, status_error, timeout_error, unreachable_error
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
HERE = REPO / "deploy" / "meeting-notes-local"
COMPOSE_TEXT = (HERE / "compose.yaml").read_text(encoding="utf-8")
COMPOSE = yaml.safe_load(COMPOSE_TEXT)
SERVICES = COMPOSE["services"]
README = (HERE / "README.md").read_text(encoding="utf-8")
README_FLAT = " ".join(README.split())
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
REFERENCE_FLAT = " ".join(REFERENCE.split())
SAID = "Run in containers on one workstation, not with a real room"


def command_of(name):
    command = SERVICES[name]["command"]
    return " ".join(command) if isinstance(command, list) else command


def test_two_profiles_each_a_fetch_a_speech_service_and_a_language_model():
    for profile in ("cpu", "gpu"):
        names = {name for name, service in SERVICES.items() if profile in service.get("profiles", [])}
        assert names == {f"models-{profile}", f"speech-{profile}", f"text-{profile}"}, profile
        for server in (f"speech-{profile}", f"text-{profile}"):
            assert SERVICES[server]["depends_on"] == {f"models-{profile}": {"condition": "service_completed_successfully"}}
            assert SERVICES[server]["volumes"] == ["models:/models:ro"]
    assert all(service.get("profiles") for service in SERVICES.values())          # without --profile, nothing starts
    assert "Without `--profile`, Compose starts nothing." in README


def test_every_image_is_pinned_by_its_digest():
    images = [service["image"] for service in SERVICES.values()]
    assert len(images) == 6
    for image in images:
        assert re.fullmatch(r"[\w./-]+:[\w.-]+@sha256:[0-9a-f]{64}", image), image
    assert "llama.cpp:server-b13043@" in SERVICES["text-cpu"]["image"] and "server-cuda-b13043@" in SERVICES["text-gpu"]["image"]


def test_every_model_is_fetched_from_one_revision_and_checked_against_its_sha256():
    for profile in ("cpu", "gpu"):
        environment = SERVICES[f"models-{profile}"]["environment"]
        for kind in ("SPEECH", "TEXT"):
            default = {key: re.fullmatch(r"\$\{\w+:-(.*)\}", environment[f"{kind}_MODEL_{key}"]).group(1)
                       for key in ("FILE", "URL", "SHA256")}
            assert re.fullmatch(r"https://huggingface\.co/[\w.-]+/[\w.-]+/resolve/[0-9a-f]{40}/" + re.escape(default["FILE"]),
                                default["URL"]), default["URL"]
            assert re.fullmatch(r"[0-9a-f]{64}", default["SHA256"])
            assert default["FILE"] in README, default["FILE"]
    script = (HERE / "fetch-models.sh").read_text(encoding="utf-8")
    assert 'fetch "$SPEECH_MODEL_FILE" "$SPEECH_MODEL_URL" "$SPEECH_MODEL_SHA256"' in script
    assert 'fetch "$TEXT_MODEL_FILE" "$TEXT_MODEL_URL" "$TEXT_MODEL_SHA256"' in script
    assert "sha256sum" in script and '.part"' in script and "exit 1" in script and "set -eu" in script


def test_the_servers_answer_the_paths_the_room_adds_and_download_nothing():
    for profile in ("cpu", "gpu"):
        speech, text = command_of(f"speech-{profile}"), command_of(f"text-{profile}")
        assert len(SERVICES[f"speech-{profile}"]["command"]) == 1          # the image's entrypoint is bash -c: one string
        assert "--inference-path /v1/audio/transcriptions" in speech and "--language auto" in speech
        assert "--alias ${TEXT_MODEL_NAME:-notes}" in text and "--parallel 1" in text and "--jinja" in text
        for command in (speech, text):
            assert " -hf " not in command and "--hf-repo" not in command and "http" not in command
    assert "The room adds `/audio/transcriptions` and `/chat/completions` to the addresses." in README_FLAT
    assert "The room adds `/audio/transcriptions`." in REFERENCE_FLAT


def test_the_settings_in_the_readme_are_the_settings_labels_and_the_compose_files_ports():
    for path in ("notes.speech_kind", "notes.speech_address", "notes.speech_model", "notes.text_kind", "notes.text_address",
                 "notes.text_model", "notes.language", "notes.allow_outside"):
        assert f"| **{BY_PATH[path].label}** |" in README, path
    assert f"| **Speech service** | {OPENAI_COMPATIBLE[1]} |" in README
    assert '"${SPEECH_PORT:-8000}:8080"' in COMPOSE_TEXT and '"${TEXT_PORT:-8080}:8080"' in COMPOSE_TEXT
    assert "`http://192.168.1.40:8000/v1`" in README and "`http://192.168.1.40:8080/v1`" in README
    assert "| **Language model** | `notes` |" in README
    assert "**Check the services**" in README


def test_the_limit_and_the_quoted_check_lines_are_the_rooms():
    # 2026-12-08: the speech service keeps 180 seconds a piece; the language model has a limit of its own, from the 681 s run here
    assert DEFAULT_TIMEOUT_S == check.CHECK_TIMEOUT_S == 180
    assert "The room gives the speech service 180 seconds for each ten-minute piece of sound" in README_FLAT
    assert f"**{BY_PATH['notes.text_timeout_seconds'].label}** in Settings, {NotesConfig().text_timeout_seconds} by default" in README_FLAT
    assert "read an hour's words in 681 seconds, which is why its limit is 1200 seconds and no longer 180" in README_FLAT
    assert f"\"A text as long as an hour's meeting: {timeout_error(check.CHECK_TIMEOUT_S)}\"" in README_FLAT
    assert '"With times for each piece of text"' in README_FLAT and "With times for each piece of text" in Path(check.__file__).read_text()
    assert str(unreachable_error()).split(":")[0] in README_FLAT
    assert str(status_error(401)).split(":")[0] in README_FLAT
    assert check.WORDS_OF_AN_HOUR == 9000


def test_it_says_what_was_tried_and_what_was_not_wherever_it_is_said():
    assert f"**{SAID}.**" in README
    for words in ("**Not tried**: the workstation this was written on has no graphics card.",
                  "**The machine was running other work at the same time**",
                  "the room cannot know what the machine at the address does with what it receives",
                  "**Not tried:** the GPU profile, a real room, a real microphone, speech by a person, Ollama, and several rooms at once."):
        assert words in README_FLAT, words
    section = " ".join(REFERENCE.split("\n### Both services on a computer of your own\n", 1)[1].split("\n### ", 1)[0].split())
    assert "[deploy/meeting-notes-local](../deploy/meeting-notes-local/README.md)" in section
    assert f"**{SAID}**" in section and "The graphics card profile was not tried." in section
    assert "| The Compose file in `deploy/meeting-notes-local` | Run in containers on one workstation with no graphics card, not with a real room" in REFERENCE
    assert "| Meeting notes' services on a computer of your own (`deploy/meeting-notes-local`) | Run in containers on one workstation" in REFERENCE
    readme = (REPO / "README.md").read_text(encoding="utf-8")
    assert "[deploy/meeting-notes-local](deploy/meeting-notes-local/README.md) (run in containers on one workstation, not with a real room)" in readme
