"""Element Call in Settings (spec 2026-12-08 Element Call, decisions 2, 4 and 5): the platform, the servers, and the room's Matrix account,
a key file saved by the root helper as the room's other keys are (mode 600, never in config.yaml, a log or a page). Its file has a
password, as CalDAV's and the MQTT broker's do, so the upload slot decides the kind. The helper is its real jobs on a temporary folder
(JobsAdmin)."""

import json
import logging
import re

import pytest
import yaml

from croom.meeting.element_call_auth import problem_with, read_account
from croom.settings.credentials import ELEMENT_CALL_ACCOUNT, KINDS, PASSWORD_FILE, CredentialError, summary, what_it_is
from croom.settings.schema import BY_PATH, config_errors
from tests.unit.control.test_service import StubMeeting, client_factory, make_service  # noqa: F401
from tests.unit.control.test_settings_credentials_api import admin, config_of, pins, unlocked, upload  # noqa: F401  (fixtures)

PASSWORD = "the room's Matrix password, with spaces"
ACCOUNT = {"homeserver": "matrix.example.org", "user": "@room-4:example.org", "password": PASSWORD}


# --- the settings


def test_the_platform_the_servers_and_the_key_are_meetings_settings():
    assert ("element_call", "Element Call") in BY_PATH["meeting.platforms"].options()
    servers = BY_PATH["meeting.element_call_domains"]
    assert servers.page == "meetings" and servers.kind == "list" and servers.label == "Element Call servers"
    assert "the call server, the homeserver its config.json names" in servers.help
    key = BY_PATH["meeting.element_call_credentials_path"]
    assert key.kind == "credential" and key.label == "Element Call room account" and key.page == "meetings"
    assert config_errors({"meeting": {"element_call_domains": ["call.example.org", "matrix.example.org:8448"]}}) == {}
    assert "meeting.element_call_domains" in config_errors({"meeting": {"element_call_domains": ["https://call.example.org/room/#/x"]}})


# --- the key file


def test_the_account_is_a_kind_of_key_saved_as_element_call_credentials():
    kind = KINDS["element_call"]
    assert (kind.file_name, kind.setting, kind.page) == ("element-call-credentials.json", "meeting.element_call_credentials_path", "meetings")
    assert summary("element_call", ACCOUNT) == "Room account @room-4:example.org on matrix.example.org"
    assert what_it_is(ACCOUNT) == ELEMENT_CALL_ACCOUNT == "an Element Call room account"


def test_the_upload_slot_decides_the_kind_both_ways():
    # an account file in the CalDAV or the MQTT slot is named for what it is
    with pytest.raises(CredentialError, match="^This is an Element Call room account, not a CalDAV password$"):
        summary("caldav", ACCOUNT)
    with pytest.raises(CredentialError, match="^This is an Element Call room account, not the MQTT broker's password$"):
        summary("mqtt", ACCOUNT)
    # and a password file alone in the Element Call slot is refused: it needs all three keys
    with pytest.raises(CredentialError, match=re.escape(f"This is {PASSWORD_FILE}, not an Element Call room account: it needs homeserver, "
                                                        "user and password")):
        summary("element_call", {"password": PASSWORD})
    with pytest.raises(CredentialError, match="not an Element Call room account"):
        summary("element_call", {"type": "service_account", "client_email": "x", "private_key": "y"})


@pytest.mark.parametrize("data, words", [
    ({"homeserver": "matrix.example.org", "user": "@room:example.org"}, "it has no password"),
    ({"homeserver": "matrix.example.org", "password": PASSWORD, "user": " "}, "it has no user"),
    ({"homeserver": "matrix.example.org", "user": "@room:example.org", "password": "REPLACE"}, "it has no password"),
    ({"homeserver": "https://matrix.example.org/_matrix", "user": "room", "password": PASSWORD}, "its user is not a Matrix user ID"),
    ({"homeserver": "not a server", "user": "@room:example.org", "password": PASSWORD}, "its homeserver is not a server's name"),
    ({"homeserver": "matrix.example.org", "user": "@room:example.org", "password": "two\nlines"}, "its password is not one line"),
])
def test_what_is_wrong_is_said_and_the_password_never(data, words):
    problem = problem_with(data)
    assert problem and problem.startswith(words)
    with pytest.raises(CredentialError) as raised:
        summary("element_call", data)
    assert PASSWORD not in str(raised.value) and "two\nlines" not in str(raised.value)


def test_the_room_reads_the_account_back_as_it_compares_hosts(tmp_path):
    path = tmp_path / "element-call-credentials.json"
    path.write_text(json.dumps(dict(ACCOUNT, homeserver="https://Matrix.Example.org/")))
    assert read_account(str(path)) == {"homeserver": "matrix.example.org", "user": "@room-4:example.org", "password": PASSWORD}
    path.write_text(json.dumps({"password": PASSWORD}))
    assert read_account(str(path)) is None
    assert read_account(str(tmp_path / "none.json")) is None and read_account("") is None


async def test_an_uploaded_account_is_saved_by_the_helper_and_never_in_the_config_a_log_or_a_page(  # noqa: F811
        client_factory, admin, pins, unlocked, caplog):  # noqa: F811
    caplog.set_level(logging.DEBUG)
    client = await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=StubMeeting()))
    response = await client.post("/api/settings/credentials/element_call", data=upload(ACCOUNT), headers=unlocked)
    assert response.status == 200
    body = await response.json()
    saved = admin.paths.config_dir / "element-call-credentials.json"
    assert body["summary"] == "Room account @room-4:example.org on matrix.example.org" and body["path"] == str(saved)
    assert json.loads(saved.read_text()) == ACCOUNT and (saved.stat().st_mode & 0o777) == 0o600
    assert yaml.safe_load(admin.config.read_text())["meeting"] == {"element_call_credentials_path": str(saved)}
    pages = [await (await client.get(path, headers=unlocked)).text() for path in ("/api/settings/credentials", "/api/settings/config/meetings")]
    assert "Room account @room-4:example.org on matrix.example.org" in pages[0]
    assert PASSWORD not in admin.config.read_text() and PASSWORD not in caplog.text and all(PASSWORD not in page for page in pages)
    # a password file alone is refused in this slot, and nothing is saved
    response = await client.post("/api/settings/credentials/element_call", data=upload({"password": PASSWORD}), headers=unlocked)
    assert response.status == 400 and "not an Element Call room account" in (await response.json())["error"]
    assert config_of(admin)["meeting"] == {"element_call_credentials_path": str(saved)}


# --- Settings › Check › Element Call (task T-014): the account, and the sessions the room could not sign out yet


def ec_config(tmp_path, platform=True, account=True):
    from croom.core.config import Config
    config = Config()
    config.data_dir = str(tmp_path / "data")
    config.meeting.platforms = ["zoom", "element_call"] if platform else ["zoom"]
    config.meeting.element_call_domains = ["call.example.org", "matrix.example.org"]
    if account:
        path = tmp_path / "element-call-credentials.json"
        path.write_text(json.dumps(ACCOUNT))
        config.meeting.element_call_credentials_path = str(path)
    return config


async def test_the_check_says_the_account_and_that_no_session_is_waiting(tmp_path):
    from croom.settings.checks import NAMES, Checks
    assert "element_call" in NAMES
    config = ec_config(tmp_path)
    answer = await Checks(lambda: config).run("element_call")
    assert answer["ok"] is True
    assert answer["text"].splitlines() == [
        "Element Call servers: call.example.org, matrix.example.org",
        "Room account @room-4:example.org on matrix.example.org",
        "No Matrix session of the room's account is waiting to be signed out."]
    assert PASSWORD not in answer["text"]


async def test_the_check_says_each_session_waiting_and_never_its_token(tmp_path):
    from croom.meeting import element_call_kept
    from croom.settings.checks import Checks
    config = ec_config(tmp_path)
    (tmp_path / "data").mkdir()
    element_call_kept.write(element_call_kept.path_in(tmp_path / "data"), [
        element_call_kept.entry("matrix.example.org", {"user_id": "@room-4:example.org", "device_id": "OLDDEVICE",
                                                       "access_token": "syt_secret_token"}, "the homeserver could not be reached"),
        element_call_kept.entry("matrix.gone.org", {"user_id": "@room-4:gone.org", "device_id": "GONE", "access_token": "syt_gone"},
                                "the homeserver answered 502")])
    answer = await Checks(lambda: config).run("element_call")
    text = answer["text"]
    assert answer["ok"] is False and "syt_secret_token" not in text and "syt_gone" not in text
    assert ("Not signed out yet: the Matrix session of @room-4:example.org (device OLDDEVICE) on matrix.example.org, kept since "
            in text) and "(the homeserver could not be reached)." in text
    assert "the Matrix session of @room-4:gone.org (device GONE) on matrix.gone.org" in text
    assert ("The room tries again when it starts and before each Element Call join. The homeserver's administrator can sign these "
            "devices out now (in Synapse's admin API, or from any Matrix client signed in as the room's account)") in text
    assert ("matrix.gone.org is not one of the room's Element Call servers, so the room does not try it again: sign the device out "
            "there, then delete " + element_call_kept.path_in(tmp_path / "data")) in text
    assert "guest" not in text                                   # the room's own sessions only


async def test_the_check_says_a_guest_s_account_is_deactivated_when_its_homeserver_answers_and_never_its_password(tmp_path):
    from croom.meeting import element_call_kept
    from croom.settings.checks import Checks
    config = ec_config(tmp_path)
    (tmp_path / "data").mkdir()
    element_call_kept.write(element_call_kept.path_in(tmp_path / "data"), [
        element_call_kept.entry("matrix.example.org", {"user_id": "@guestx:example.org", "device_id": "G1", "access_token": "syt_g",
                                                       "password": "pw-random"}, "the homeserver answered 502")])
    answer = await Checks(lambda: config).run("element_call")
    text = answer["text"]
    assert answer["ok"] is False and "pw-random" not in text and "syt_g" not in text
    assert ("Not signed out yet: the Matrix session of @guestx:example.org (device G1) on matrix.example.org, kept since " in text
            and "(the homeserver answered 502). A guest's: the room deactivates its account first." in text)
    assert ("A guest's account can be deactivated by the homeserver's administrator now instead (in Synapse's admin API); the room "
            "then forgets its session at its next try.") in text


async def test_the_check_says_what_is_missing(tmp_path):
    from croom.settings.checks import Checks
    answer = await Checks(lambda: ec_config(tmp_path, platform=False, account=False)).run("element_call")
    assert answer["ok"] is False
    assert answer["text"].splitlines()[0] == ("Element Call is not one of the room's platforms (the Meetings page): the room joins no "
                                              "Element Call call.")
    assert ("No Element Call room account the room can read: upload it on the Meetings page (Element Call room account)."
            in answer["text"])
