"""The meeting notes services' key file (spec 2026-11-30 AI in the room, section 7.4): one key for each service that asks for one, either
alone; what Settings is told of it names the services and never a key."""

import json

import pytest

from croom.notes import keys
from croom.settings.credentials import CredentialError, describe, summary, what_it_is

SPEECH, TEXT = "sk-speech-0123456789SECRET", "sk-ant-text-0123456789SECRET"


@pytest.mark.parametrize("data, words", [
    ({"speech_key": SPEECH, "text_key": TEXT}, "Keys for the speech service and the language model"),
    ({"speech_key": SPEECH}, "Key for the speech service"),
    ({"text_key": TEXT, "speech_key": ""}, "Key for the language model"),
])
def test_a_key_file_is_said_by_the_services_it_holds_a_key_for(data, words):
    assert keys.problem_with(data) is None and keys.summary(data) == words == summary("notes", data)
    assert SPEECH not in words and TEXT not in words


@pytest.mark.parametrize("data, words", [
    ({}, "This is not a meeting notes key file: it holds no key"),
    ({"speech_key": "two words"}, "This is not a meeting notes key file: its speech_key is not one word of at most 512 characters"),
    ({"text_key": "x" * 513}, "This is not a meeting notes key file: its text_key is not one word of at most 512 characters"),
    ({"client_secret": "abc"}, "This is a Microsoft 365 client secret, not the meeting notes services' keys"),
])
def test_what_is_not_a_key_file_is_refused_in_words_that_repeat_no_key(data, words):
    with pytest.raises(CredentialError) as refused:
        summary("notes", data)
    assert str(refused.value).startswith(words) and "two words" not in str(refused.value)


def test_the_example_file_holds_no_key_until_its_placeholders_are_replaced():
    from pathlib import Path
    example = json.loads((Path(__file__).parents[3] / "deploy/rooms/notes-credentials.example.json").read_text())
    assert set(example) == set(keys.FIELDS) and keys.problem_with(example) == keys.NO_KEY
    assert keys.summary({**example, "text_key": TEXT}) == "Key for the language model"


def test_a_notes_key_file_given_as_another_kind_of_key_is_named():
    assert what_it_is({"speech_key": SPEECH}) == "a meeting notes key file"
    with pytest.raises(CredentialError, match="^This is a meeting notes key file, not a Teams key$"):
        summary("teams", {"speech_key": SPEECH})


def test_typed_keys_keep_the_key_left_blank_and_need_one_at_least():
    assert json.loads(keys.typed(SPEECH, "", None)) == {"speech_key": SPEECH}
    assert json.loads(keys.typed("", TEXT, {"speech_key": SPEECH})) == {"speech_key": SPEECH, "text_key": TEXT}
    assert json.loads(keys.typed("sk-new", "  ", {"speech_key": SPEECH, "text_key": TEXT})) == {"speech_key": "sk-new", "text_key": TEXT}
    with pytest.raises(keys.KeyProblem, match="^Type the speech service's key, the language model's key, or both$"):
        keys.typed("", " ", None)
    with pytest.raises(keys.KeyProblem) as refused:
        keys.typed("", "has a space", None)
    assert refused.value.field == "text_key" and "has a space" not in str(refused.value)


def test_the_room_reads_the_keys_by_service_and_nothing_from_a_file_that_is_not_one(tmp_path):
    path = tmp_path / "notes-credentials.json"
    assert keys.read("") == {} and keys.read(str(path)) == {}
    path.write_text(json.dumps({"speech_key": SPEECH, "text_key": TEXT}))
    assert keys.read(str(path)) == {"speech": SPEECH, "text": TEXT}
    path.write_text(json.dumps({"text_key": TEXT}))
    assert keys.read(str(path)) == {"text": TEXT}
    path.write_text("not json")
    assert keys.read(str(path)) == {}


def test_settings_is_told_what_the_file_is_and_since_when_never_the_keys(tmp_path):
    path = tmp_path / "notes-credentials.json"
    path.write_text(json.dumps({"speech_key": SPEECH, "text_key": TEXT}))
    told = describe("notes", str(path))
    assert told["summary"] == "Keys for the speech service and the language model" and told["saved_at"] and told["path"] == str(path)
    assert SPEECH not in json.dumps(told) and TEXT not in json.dumps(told)


# 2026-12-08: the notes destination's password or secret (spec 2026-12-08 notes to your tools), the fourth field
SECRET = "whsec_AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8="


def test_the_destinations_secret_is_a_fourth_field_said_and_never_shown(tmp_path):
    assert keys.problem_with({"send_secret": SECRET}) is None
    assert keys.summary({"send_secret": SECRET}) == "Password or secret of the notes destination" == summary("notes", {"send_secret": SECRET})
    assert keys.summary({"mail_password": "pw", "send_secret": SECRET}) == ("Password of the mail relay, and the notes destination's "
                                                                           "password or secret")
    assert keys.summary({"speech_key": SPEECH, "send_secret": SECRET}) == ("Key for the speech service, and the notes destination's "
                                                                          "password or secret")
    assert what_it_is({"send_secret": SECRET}) == "a meeting notes key file"
    path = tmp_path / "notes-credentials.json"
    path.write_text(json.dumps({"speech_key": SPEECH, "send_secret": "a share's password with spaces"}))
    assert keys.read(str(path)) == {"speech": SPEECH, "send": "a share's password with spaces"}
    told = describe("notes", str(path))
    assert "spaces" not in json.dumps(told)


def test_a_typed_secret_is_one_line_and_a_blank_one_keeps_the_rooms():
    assert json.loads(keys.typed("", "", {"speech_key": SPEECH}, None, SECRET)) == {"speech_key": SPEECH, "send_secret": SECRET}
    assert json.loads(keys.typed("", "", {"send_secret": SECRET}, "pw", "")) == {"mail_password": "pw", "send_secret": SECRET}
    with pytest.raises(keys.KeyProblem) as refused:
        keys.typed("", "", None, None, "two\nlines")
    assert refused.value.field == "send_secret" and "two" not in str(refused.value)
