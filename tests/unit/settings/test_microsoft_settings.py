"""A Microsoft 365 room in Settings (spec 2026-11-29): the client secret as a key file (typed, or a file of one value), what the page
is told of it, and the Calendar page's settings: one calendar chosen, and each calendar's own settings shown only for it."""

import json
import os

import pytest
import yaml

from croom.calendar.providers.microsoft import read_client_secret
from croom.core.config import Config
from croom.settings.config_edit import ConfigEditor, default_of
from croom.settings.credentials import KINDS, CredentialError, describe, summary, typed_microsoft, what_it_is
from croom.settings.schema import BY_PATH, SettingError, check_config, config_errors, settings_of, validate
from tests.unit.settings.test_credentials import GOOGLE_KEY, ZOOM

SECRET = "abc8Q~s3cr3t.Value_of-the-client-secret"
SECRET_ID = "0a1b2c3d-1111-2222-3333-444455556666"
TENANT = "0a1b2c3d-aaaa-bbbb-cccc-444455556666"
CLIENT = "9f8e7d6c-aaaa-bbbb-cccc-ddddeeeeffff"


# --- the client secret


def test_the_secret_is_a_kind_of_key_on_the_calendar_page_with_a_file_of_its_own():
    kind = KINDS["microsoft"]
    assert (kind.setting, kind.page, kind.file_name) == ("calendar.microsoft_credentials_path", "calendar", "microsoft-credentials.json")
    assert BY_PATH[kind.setting].kind == "credential"
    assert default_of("calendar.microsoft_credentials_path") == ""


def test_its_summary_says_what_it_is_and_nothing_of_it():
    assert summary("microsoft", {"client_secret": SECRET}) == "Client secret"


@pytest.mark.parametrize("data, words", [
    ({}, 'This file has no client_secret: a Microsoft 365 credentials file is {"client_secret": "the secret\'s Value"}'),
    ({"client_secret": "  "}, 'This file has no client_secret: a Microsoft 365 credentials file is {"client_secret": "the secret\'s Value"}'),
    ({"client_secret": 5}, 'This file has no client_secret: a Microsoft 365 credentials file is {"client_secret": "the secret\'s Value"}'),
    ({"client_secret": "two words"}, "The client secret is one word of at most 200 characters, as the app registration shows its Value"),
    ({"client_secret": "x" * 201}, "The client secret is one word of at most 200 characters, as the app registration shows its Value"),
    ({"client_secret": SECRET_ID}, "This is the secret's ID, not the secret: copy the Value shown beside it when the secret was made"),
    (GOOGLE_KEY, "This is a Google service-account key, not a Microsoft 365 client secret"),
    (ZOOM, "This is a Zoom credentials file, not a Microsoft 365 client secret"),
])
def test_a_file_that_is_not_the_secret_is_refused_in_words_that_never_repeat_it(data, words):
    with pytest.raises(CredentialError) as refused:
        summary("microsoft", data)
    assert str(refused.value) == words


def test_the_other_keys_name_a_microsoft_secret_uploaded_as_theirs():
    assert what_it_is({"client_secret": SECRET}) == "a Microsoft 365 client secret"
    with pytest.raises(CredentialError, match="^This is a Microsoft 365 client secret, not a Google service-account key$"):
        summary("google", {"client_secret": SECRET})
    with pytest.raises(CredentialError, match="These Zoom credentials have no sdk_client_id"):
        summary("zoom", {"client_secret": SECRET})


def test_a_typed_secret_becomes_the_file_the_provider_reads(tmp_path):
    text = typed_microsoft(f"  {SECRET}\n")
    assert json.loads(text) == {"client_secret": SECRET}
    path = tmp_path / "microsoft-credentials.json"
    path.write_text(text)
    assert read_client_secret(str(path)) == SECRET          # what Settings saves is what the calendar signs in with


@pytest.mark.parametrize("typed, words", [
    ("", "The client secret can't be blank"),
    (None, "The client secret can't be blank"),
    ("two words", "The client secret is one word of at most 200 characters, as the app registration shows its Value"),
    (SECRET_ID, "This is the secret's ID, not the secret: copy the Value shown beside it when the secret was made"),
])
def test_a_typed_secret_is_refused_by_its_field(typed, words):
    with pytest.raises(SettingError) as refused:
        typed_microsoft(typed)
    assert str(refused.value) == words and refused.value.errors == {"secret": words}


def test_describe_tells_that_a_secret_is_saved_and_when_never_the_secret(tmp_path):
    path = tmp_path / "microsoft-credentials.json"
    path.write_text(json.dumps({"client_secret": SECRET}))
    os.utime(path, (1_800_000_000, 1_800_000_000))
    described = describe("microsoft", str(path))
    assert described["summary"] == "Client secret" and described["saved_at"].startswith("2027-01-15") and described["path"] == str(path)
    assert SECRET not in json.dumps(described)
    path.write_text(json.dumps(GOOGLE_KEY))
    assert describe("microsoft", str(path))["problem"] == "This is a Google service-account key, not a Microsoft 365 client secret: upload the key again"


# --- the Calendar page


def test_the_calendar_page_is_the_calendar_then_each_calendars_own_settings():
    page = settings_of("calendar")
    assert [s.path for s in page] == [
        "calendar.providers", "calendar.google_calendar_id", "calendar.google_credentials_path", "calendar.microsoft_tenant_id",
        "calendar.microsoft_client_id", "calendar.microsoft_room_mailbox", "calendar.microsoft_credentials_path",
        "calendar.caldav_url", "calendar.caldav_username", "calendar.caldav_credentials_path",      # spec 2026-12-07 CalDAV
        "calendar.booking_start", "calendar.booking_end"]
    shown_for = {s.path: s.when for s in page}
    assert shown_for["calendar.providers"] is None
    assert all(shown_for[f"calendar.{name}"] == ("calendar.providers", "google") for name in ("google_calendar_id", "google_credentials_path"))
    assert all(shown_for[f"calendar.microsoft_{name}"] == ("calendar.providers", "microsoft")
               for name in ("tenant_id", "client_id", "room_mailbox", "credentials_path"))
    # the booking hours: for every calendar, since the room's screens book in each (spec 2026-11-29 booking, 2026-12-07 CalDAV)
    assert all(shown_for[f"calendar.{name}"] == ("calendar.providers", ("google", "microsoft", "caldav"))
               for name in ("booking_start", "booking_end"))


def test_the_calendar_setting_is_one_choice_and_says_when_a_microsoft_365_room_books():
    entry = BY_PATH["calendar.providers"].describe()
    assert entry["kind"] == "single" and entry["label"] == "Calendar" and entry["live"] is False
    assert entry["choices"] == [{"value": "google", "label": "Google Calendar"}, {"value": "microsoft", "label": "Microsoft 365"},
                                {"value": "caldav", "label": "Your own server (CalDAV)"}, {"value": "", "label": "No calendar"}]
    assert "where Use now, Book room and End now at the room's screens write them" in entry["help"]
    assert "A Microsoft 365 room books once its application may write to the room mailbox" in entry["help"]
    assert "people book it in Outlook" in entry["help"]
    assert BY_PATH["calendar.microsoft_room_mailbox"].describe()["when"] == {"path": "calendar.providers", "value": "microsoft"}
    assert BY_PATH["calendar.booking_start"].describe()["when"] == {"path": "calendar.providers", "values": ["google", "microsoft", "caldav"]}
    assert "when" not in entry


@pytest.mark.parametrize("value, written", [
    ("google", ["google"]), ("microsoft", ["microsoft"]), ("", []),
    (["microsoft"], ["microsoft"]), ([], []),
    (["google", "microsoft"], ["google"]),      # the installer's list: the room uses the first, and that one is the choice
])
def test_one_calendar_is_written_as_a_list_of_one(value, written):
    assert validate("calendar.providers", value) == written


@pytest.mark.parametrize("value", ["exchange", ["exchange"], 5, None, {"google": True}])
def test_a_calendar_the_room_does_not_read_is_refused(value):
    with pytest.raises(SettingError, match="^Calendar: choose one of the list$"):
        validate("calendar.providers", value)


@pytest.mark.parametrize("path, value", [
    ("calendar.microsoft_tenant_id", TENANT), ("calendar.microsoft_tenant_id", "contoso.onmicrosoft.com"),
    ("calendar.microsoft_tenant_id", ""), ("calendar.microsoft_client_id", CLIENT), ("calendar.microsoft_client_id", ""),
    ("calendar.microsoft_room_mailbox", "room1@example.com"), ("calendar.microsoft_room_mailbox", ""),
    ("calendar.microsoft_credentials_path", "/etc/croom/microsoft-credentials.json"),
])
def test_the_microsoft_settings_take_what_entra_shows(path, value):
    assert validate(path, f" {value} ") == value


@pytest.mark.parametrize("path, value, words", [
    ("calendar.microsoft_tenant_id", "common", "Directory (tenant) ID is the tenant's ID as the app registration's Overview shows it, or its domain"),
    ("calendar.microsoft_tenant_id", "a/b", "Directory (tenant) ID is the tenant's ID as the app registration's Overview shows it, or its domain"),
    ("calendar.microsoft_client_id", "my-app", "Application (client) ID is the ID as the app registration's Overview shows it (8-4-4-4-12 letters and digits)"),
    ("calendar.microsoft_room_mailbox", "Room 1", "Room mailbox is the room mailbox's address, such as room@example.com"),
    ("calendar.microsoft_room_mailbox", "room@example.com/calendar", "Room mailbox is the room mailbox's address, such as room@example.com"),
    ("calendar.microsoft_credentials_path", "secret.json", "Client secret is a file's full path"),
])
def test_the_microsoft_settings_refuse_in_words(path, value, words):
    with pytest.raises(SettingError) as refused:
        validate(path, value)
    assert str(refused.value) == words


def test_the_configs_rooms_have_today_still_pass_the_whole_config_check():
    """What the installer writes (both names, Google first), a room's own list of one, and a file that says nothing."""
    for calendar in ({"providers": ["google", "microsoft"], "sync_interval_seconds": 60}, {"providers": ["google"]}, {"providers": []}, {}):
        assert config_errors({"room": {"name": "Lab"}, "calendar": calendar}) == {}
    check_config(Config().to_dict())           # and the config's own defaults, written out


class _Helper:
    """The root helper, as far as a save needs it: the config it was asked to write."""

    def __init__(self, path):
        self.path = path

    async def call(self, job, **args):
        assert job == "write_config"
        self.path.write_text(args["yaml"])
        return {"ok": True}


async def test_the_page_shows_the_calendar_in_use_and_a_change_to_microsoft_is_written_as_a_list_of_one(tmp_path):
    path = tmp_path / "config.yaml"
    path.write_text("room:\n  name: Lab\ncalendar:\n  providers:\n    - google\n    - microsoft\n  sync_interval_seconds: 60\n")
    editor = ConfigEditor(path, _Helper(path))
    assert editor.values("calendar")["calendar.providers"] == ["google"]
    answer = await editor.save("calendar", {"calendar.providers": ["microsoft"], "calendar.microsoft_tenant_id": TENANT,
                                            "calendar.microsoft_client_id": CLIENT, "calendar.microsoft_room_mailbox": "room1@example.com"})
    assert answer["restart"] is True and set(answer["saved"]) == {"calendar.providers", "calendar.microsoft_tenant_id",
                                                                   "calendar.microsoft_client_id", "calendar.microsoft_room_mailbox"}
    written = yaml.safe_load(path.read_text())["calendar"]
    assert written == {"providers": ["microsoft"], "sync_interval_seconds": 60, "microsoft_tenant_id": TENANT,
                       "microsoft_client_id": CLIENT, "microsoft_room_mailbox": "room1@example.com"}
    loaded = editor.config().calendar
    assert loaded.providers == ["microsoft"] and loaded.microsoft_room_mailbox == "room1@example.com"


def test_a_file_that_says_nothing_shows_the_configs_own_default_which_is_google(tmp_path):
    path = tmp_path / "config.yaml"
    path.write_text("room:\n  name: Lab\n")
    values = ConfigEditor(path, _Helper(path)).values("calendar")
    assert values["calendar.providers"][0] == "google"
