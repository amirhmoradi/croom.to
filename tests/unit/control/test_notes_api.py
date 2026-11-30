"""Meeting notes in Settings (spec 2026-11-30 AI in the room, phase 1): the services' keys saved through the root helper as the room's
other keys are, and never in config.yaml, a log or a page; an address outside this network refused while Allow services outside this
network is off; and Check, against the stand-in services, with the settings as they are saved.

The helper is its real jobs on a temporary folder (JobsAdmin); the services are the stand-in (tests/unit/notes/stand_in.py)."""

import json
import logging

import pytest
import yaml
from aiohttp.test_utils import TestServer

from tests.unit.control.test_service import StubMeeting, client_factory, make_service  # noqa: F401  (client_factory is a fixture)
from tests.unit.control.test_settings_credentials_api import admin, pins, unlocked, upload  # noqa: F401  (fixtures)
from tests.unit.notes.stand_in import KEY, Services

TEXT_KEY = "sk-ant-api03-notes0123456789SECRET"
NAMES = {"whisper.lan": ("192.168.1.20",), "api.example.com": ("203.0.113.9",)}


@pytest.fixture
async def services():
    stand_in = Services()
    server = TestServer(stand_in.app, host="127.0.0.1")
    await server.start_server()
    stand_in.base = str(server.make_url("")).rstrip("/")
    yield stand_in
    await server.close()


@pytest.fixture
async def client(client_factory, admin, pins):  # noqa: F811
    service = make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=StubMeeting())
    service._notes_resolver = lambda host: NAMES.get(host, ())          # no name is ever resolved by the system here
    return await client_factory(service)


def config_of(admin):  # noqa: F811
    return yaml.safe_load(admin.config.read_text())


async def save_ai(client, unlocked, values):  # noqa: F811
    return await client.post("/api/settings/config/ai", json={"values": values}, headers=unlocked)


async def test_the_notes_routes_ask_for_the_pin_first(client, admin):  # noqa: F811
    for path, body in (("/api/settings/notes/check", {}), ("/api/settings/credentials/notes/typed", {"text_key": TEXT_KEY})):
        response = await client.post(path, json=body)
        assert response.status == 401 and (await response.json())["error"] == "Enter the PIN", path
    assert admin.calls == []


async def test_typed_keys_are_saved_by_the_helper_and_never_in_the_config_a_log_or_a_page(client, admin, unlocked, caplog):  # noqa: F811
    caplog.set_level(logging.DEBUG)
    response = await client.post("/api/settings/credentials/notes/typed", json={"speech_key": KEY, "text_key": ""}, headers=unlocked)
    assert response.status == 200
    body = await response.json()
    saved = admin.paths.config_dir / "notes-credentials.json"
    assert body["summary"] == "Key for the speech service" and body["path"] == str(saved) and body["restart"] is True
    response = await client.post("/api/settings/credentials/notes/typed", json={"speech_key": "", "text_key": TEXT_KEY}, headers=unlocked)
    assert (await response.json())["summary"] == "Keys for the speech service and the language model"   # the speech key is kept
    assert json.loads(saved.read_text()) == {"speech_key": KEY, "text_key": TEXT_KEY} and (saved.stat().st_mode & 0o777) == 0o600
    assert config_of(admin)["notes"] == {"credentials_path": str(saved)}
    pages = [await (await client.get(path, headers=unlocked)).text()
             for path in ("/api/settings/credentials", "/api/settings/config/ai")]
    assert "Keys for the speech service and the language model" in pages[0]
    for secret in (KEY, TEXT_KEY):
        assert secret not in admin.config.read_text() and secret not in caplog.text and all(secret not in page for page in pages)
        assert all(secret not in json.dumps(args) for job, args in admin.calls if job == "write_config")


async def test_a_typed_key_that_is_not_one_is_refused_under_its_field(client, admin, unlocked):  # noqa: F811
    response = await client.post("/api/settings/credentials/notes/typed", json={"speech_key": "", "text_key": "two words"},
                                 headers=unlocked)
    assert response.status == 400
    body = await response.json()
    assert list(body["errors"]) == ["text_key"] and "two words" not in json.dumps(body)
    response = await client.post("/api/settings/credentials/notes/typed", json={}, headers=unlocked)
    assert (await response.json())["error"] == "Type the speech service's key, the language model's key, or both"
    assert admin.calls == []


async def test_a_key_file_is_uploaded_as_the_other_keys_are(client, admin, unlocked):  # noqa: F811
    response = await client.post("/api/settings/credentials/notes", data=upload({"text_key": TEXT_KEY}), headers=unlocked)
    assert response.status == 200 and (await response.json())["summary"] == "Key for the language model"
    response = await client.post("/api/settings/credentials/notes", data=upload({"client_secret": "abc"}), headers=unlocked)
    assert response.status == 400
    assert (await response.json())["error"] == "This is a Microsoft 365 client secret, not the meeting notes services' keys"


async def test_an_address_outside_this_network_is_refused_until_the_switch_is_on(client, admin, unlocked):  # noqa: F811
    response = await save_ai(client, unlocked, {"notes.speech_address": "https://203.0.113.5/v1"})
    assert response.status == 400
    assert (await response.json())["errors"] == {
        "notes.speech_address": "203.0.113.5 is outside this network: switch on Allow services outside this network to use it"}
    assert "notes" not in config_of(admin)
    response = await save_ai(client, unlocked, {"notes.speech_address": "https://203.0.113.5/v1", "notes.allow_outside": True})
    assert response.status == 200 and config_of(admin)["notes"]["speech_address"] == "https://203.0.113.5/v1"
    response = await save_ai(client, unlocked, {"notes.allow_outside": False})            # off again, with the address still there
    assert response.status == 400 and list((await response.json())["errors"]) == ["notes.speech_address"]
    response = await save_ai(client, unlocked, {"notes.text_address": "http://203.0.113.6/v1"})
    assert (await response.json())["errors"]["notes.text_address"] == (
        "203.0.113.6 is outside this network, so its address must start with https://")
    response = await save_ai(client, unlocked, {"notes.text_address": "http://192.168.1.30:11434/v1", "notes.text_model": "llama3.3"})
    assert response.status == 200                                                          # on this network, http:// is allowed


async def test_a_name_is_placed_by_what_it_resolves_to_when_settings_saves(client, admin, unlocked):  # noqa: F811
    response = await save_ai(client, unlocked, {"notes.text_address": "https://api.example.com/v1"})
    assert response.status == 400 and (await response.json())["errors"] == {
        "notes.text_address": "api.example.com is outside this network: switch on Allow services outside this network to use it"}
    assert (await save_ai(client, unlocked, {"notes.speech_address": "http://whisper.lan:8000/v1"})).status == 200
    assert (await save_ai(client, unlocked, {"notes.text_address": "http://not-found.lan/v1"})).status == 200   # Check will say


async def test_check_uses_the_saved_settings_and_the_key_file_and_says_what_came_back(client, admin, unlocked, services, caplog):  # noqa: F811
    caplog.set_level(logging.DEBUG)
    await client.post("/api/settings/credentials/notes/typed", json={"speech_key": KEY, "text_key": KEY}, headers=unlocked)
    response = await save_ai(client, unlocked, {"notes.speech_address": services.openai_address, "notes.speech_model": "whisper-1",
                                                "notes.text_address": services.openai_address, "notes.text_model": "llama3.3"})
    assert response.status == 200
    response = await client.post("/api/settings/notes/check", json={}, headers=unlocked)
    assert response.status == 200
    answer = await response.json()
    assert answer["ok"] is True and [s["where"] for s in answer["services"]] == ["127.0.0.1, on this network"] * 2
    assert services.paths() == ["/v1/audio/transcriptions", "/v1/chat/completions", "/v1/chat/completions"]
    assert services.requests[0][1]["Authorization"] == f"Bearer {KEY}"
    assert KEY not in json.dumps(answer) and KEY not in caplog.text
    assert "Meeting notes check: the speech service at 127.0.0.1, on this network: answered" in caplog.text


async def test_check_says_a_refused_key_in_its_own_words(client, admin, unlocked, services):  # noqa: F811
    await client.post("/api/settings/credentials/notes/typed", json={"text_key": "sk-wrong"}, headers=unlocked)
    await save_ai(client, unlocked, {"notes.text_address": services.openai_address, "notes.text_model": "m"})
    answer = await (await client.post("/api/settings/notes/check", json={}, headers=unlocked)).json()
    speech, text = answer["services"]
    assert speech["lines"] == ["Not set: type its address and its model's name, and save"]
    assert text["lines"] == ["The service refused the room's key (401): check the key in Settings"]
    assert "Incorrect API key" not in json.dumps(answer)                     # the server's own words never reach the page
