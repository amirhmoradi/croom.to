"""A room whose calendar is on a CalDAV server, at Settings and the room page's API (spec 2026-12-07 CalDAV): the Calendar page's
choice and fields, the password saved from Settings (typed, or a file) in a private file outside the config and never read back, and
the words a room page shows of a CalDAV calendar. The root helper is its real jobs on a temporary folder (JobsAdmin); no server is
asked anything here."""

import json
import logging

import pytest

from croom.settings.credentials import KINDS, CredentialError, summary, typed_caldav, what_it_is
from croom.settings.schema import BY_PATH, SettingError, validate
from tests.unit.control.test_microsoft_calendar_api import admin, client, config_of, pins, unlocked  # noqa: F401  (fixtures)
from tests.unit.control.test_service import client_factory  # noqa: F401  (a fixture)
from tests.unit.control.test_settings_credentials_api import CONFIG, upload

PASSWORD = "Tr0ub4dor & 3 horses"


# --- the Calendar page


def test_the_calendar_page_offers_caldav_and_its_three_fields_when_it_is_chosen():
    choices = [c["value"] for c in BY_PATH["calendar.providers"].describe()["choices"]]
    assert choices == ["google", "microsoft", "caldav", ""]
    for path, label in (("calendar.caldav_url", "Calendar address"), ("calendar.caldav_username", "User name"),
                        ("calendar.caldav_credentials_path", "Password")):
        entry = BY_PATH[path].describe()
        assert entry["label"] == label and entry["when"] == {"path": "calendar.providers", "value": "caldav"}, path
        assert "group" not in entry
    assert BY_PATH["calendar.caldav_credentials_path"].kind == "credential"
    assert "caldav" in BY_PATH["calendar.booking_start"].describe()["when"]["values"]
    assert validate("calendar.providers", "caldav") == ["caldav"]


@pytest.mark.parametrize("value", ["https://cloud.example.org", "https://cloud.example.org/remote.php/dav/calendars/room1/personal/",
                                   "https://cal.example.org:8443/dav/room%40example.org/", "https://10.0.0.5/radicale/room1/cal/", ""])
def test_a_calendar_address_is_an_https_address(value):
    assert validate("calendar.caldav_url", value) == value


@pytest.mark.parametrize("value", ["http://cloud.example.org", "cloud.example.org", "https://room:pw@cloud.example.org/",
                                   "https://cloud example.org", "ftp://x"])
def test_a_calendar_address_that_is_not_https_or_carries_a_password_is_refused(value):
    with pytest.raises(SettingError, match="^Calendar address is an https:// address, such as https://cloud.example.org$"):
        validate("calendar.caldav_url", value)


def test_a_user_name_has_no_colon():
    assert validate("calendar.caldav_username", "room1@example.org") == "room1@example.org"
    with pytest.raises(SettingError, match="^User name is a user name with no colon$"):
        validate("calendar.caldav_username", "room:1")


# --- the password as a key file


def test_the_password_is_a_kind_of_key_saved_beside_the_others():
    kind = KINDS["caldav"]
    assert (kind.setting, kind.page, kind.file_name, kind.label) == (
        "calendar.caldav_credentials_path", "calendar", "caldav-credentials.json", "CalDAV password")
    assert summary("caldav", {"password": PASSWORD}) == "Password" and what_it_is({"password": "x"}) == "a password file (CalDAV or the MQTT broker's)"
    assert json.loads(typed_caldav(PASSWORD)) == {"password": PASSWORD}          # its spaces are its own
    with pytest.raises(CredentialError, match="^This is a Microsoft 365 client secret, not a CalDAV password$"):
        summary("caldav", {"client_secret": "abc"})
    with pytest.raises(CredentialError, match="^This file has no password"):
        summary("caldav", {"password": ""})
    with pytest.raises(SettingError, match="^The password can't be blank$"):
        typed_caldav("")
    with pytest.raises(SettingError, match="no line breaks"):
        typed_caldav("one\ntwo")


async def test_the_password_routes_ask_for_the_pin_first(client, admin):  # noqa: F811
    for path, kwargs in (("/api/settings/credentials/caldav/typed", {"json": {"password": PASSWORD}}),
                         ("/api/settings/credentials/caldav", {"data": upload({"password": PASSWORD})})):
        response = await client.post(path, **kwargs)
        assert response.status == 401 and (await response.json())["error"] == "Enter the PIN", path
    assert admin.calls == []


async def test_a_typed_password_is_saved_in_a_private_file_outside_the_config_and_never_said_again(client, admin, unlocked, caplog):  # noqa: F811
    with caplog.at_level(logging.DEBUG):
        response = await client.post("/api/settings/credentials/caldav/typed", json={"password": PASSWORD}, headers=unlocked)
        text = await response.text()
        told = await (await client.get("/api/settings/credentials", headers=unlocked)).text()
        page = await (await client.get("/api/settings/config/calendar", headers=unlocked)).text()
    assert response.status == 200, text
    body = json.loads(text)
    saved = admin.paths.config_dir / "caldav-credentials.json"
    assert body["kind"] == "caldav" and body["summary"] == "Password" and body["path"] == str(saved)
    assert json.loads(saved.read_text()) == {"password": PASSWORD} and (saved.stat().st_mode & 0o777) == 0o600
    assert config_of(admin)["calendar"]["caldav_credentials_path"] == str(saved)
    for where in (admin.config.read_text(), text, told, page, caplog.text):
        assert PASSWORD not in where


async def test_a_blank_typed_password_is_refused_and_nothing_is_saved(client, admin, unlocked):  # noqa: F811
    response = await client.post("/api/settings/credentials/caldav/typed", json={"password": ""}, headers=unlocked)
    assert response.status == 400
    assert await response.json() == {"error": "The password can't be blank", "errors": {"password": "The password can't be blank"}}
    assert admin.calls == [] and admin.config.read_text() == CONFIG


async def test_a_password_file_is_saved_as_an_upload(client, admin, unlocked):  # noqa: F811
    response = await client.post("/api/settings/credentials/caldav", data=upload({"password": PASSWORD}), headers=unlocked)
    assert response.status == 200 and (await response.json())["summary"] == "Password"
    assert json.loads((admin.paths.config_dir / "caldav-credentials.json").read_text()) == {"password": PASSWORD}
