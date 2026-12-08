"""An OpenAI-compatible address (spec 2026-11-30 AI in the room, section 7.3), against the stand-in: POST <address>/audio/transcriptions
and <address>/chat/completions in the shapes OpenAI documents, a bearer key when one is set, times with the words when the server gives
them and none when it does not, and each failure in the room's own words, never the server's."""

import pytest

from croom.notes.providers import SPEECH, TEXT, provider_class
from croom.notes.providers.base import NotesError, Segment, Written
from croom.notes.providers.openai_compatible import OpenAICompatible
from tests.unit.notes.stand_in import KEY, SENTENCE, SHORT_REPLY

WAV = b"RIFF" + b"\0" * 2000


def speech(services, key=KEY, **kwargs):
    return OpenAICompatible(services.openai_address, "whisper-large-v3", key, **kwargs)


def test_the_file_is_the_one_settings_names_for_both_sentences():
    assert provider_class("openai_compatible") is OpenAICompatible
    assert ("openai_compatible", OpenAICompatible.label) in SPEECH and ("openai_compatible", OpenAICompatible.label) in TEXT
    assert OpenAICompatible("http://x/v1", "m").needs() == {
        "speech": {"address": "required", "model": "required", "key": "optional"},
        "text": {"address": "required", "model": "required", "key": "optional"}}


async def test_the_words_come_with_their_times_and_the_request_is_the_documented_one(services):
    segments = await speech(services).transcribe(WAV, "en")
    assert segments == [Segment("This is the room checking its speech service.", 0.0, 2.9),
                        Segment(SENTENCE.split(". ", 1)[1], 2.9, 6.37)]
    path, headers, fields = services.requests[-1]
    assert path == "/v1/audio/transcriptions" and headers["Authorization"] == f"Bearer {KEY}"
    assert fields == {"file": len(WAV), "model": "whisper-large-v3", "response_format": "verbose_json",
                      "timestamp_granularities[]": "segment", "language": "en"}


async def test_a_server_that_gives_no_times_is_used_without_them(services):
    services.misbehave["transcriptions"] = "no_times"
    assert await speech(services).transcribe(WAV, None) == [Segment(SENTENCE)]
    assert "language" not in services.requests[-1][2]                   # "any": the service finds the language


async def test_a_server_that_refuses_verbose_json_is_asked_for_plain_json(services):
    services.misbehave["transcriptions"] = "no_verbose"
    assert await speech(services).transcribe(WAV, None) == [Segment(SENTENCE)]
    assert [fields["response_format"] for _, _, fields in services.requests] == ["verbose_json", "json"]


async def test_a_server_with_no_key_is_sent_none(services):
    services.key = None
    await speech(services, key=None).transcribe(WAV, None)
    assert "Authorization" not in services.requests[-1][1]


async def test_the_model_writes_and_says_how_much_it_read(services):
    written = await OpenAICompatible(services.openai_address, "llama3.3", KEY).write("Answer briefly.", "In the room: hello.")
    assert written == Written(SHORT_REPLY, len("Answer briefly.\nIn the room: hello.") // 4)
    path, headers, body = services.requests[-1]
    assert path == "/v1/chat/completions" and headers["Authorization"] == f"Bearer {KEY}"
    assert body == {"model": "llama3.3", "messages": [{"role": "system", "content": "Answer briefly."},
                                                      {"role": "user", "content": "In the room: hello."}]}


async def test_a_model_that_does_not_count_is_used_without_a_count(services):
    services.misbehave["completions"] = "no_count"
    assert (await OpenAICompatible(services.openai_address, "m", KEY).write("i", "t")).tokens_read is None


@pytest.mark.parametrize("where, what, kind, words", [
    ("completions", "401", "key", "The service refused the room's key (401): check the key in Settings"),
    ("completions", "429", "busy", "The service answered that there are too many requests, or no credit left (429): try again later"),
    ("completions", "404", "missing", "The service has no such address or model (404): check the address and the model's name"),
    ("completions", "500", "refused", "The service had a problem of its own (500): try again later"),
    ("completions", "refusal", "refusal", "The model declined to answer"),
    ("completions", "filtered", "refusal", "The model declined to answer"),
    ("completions", "cut", "cut", "The model's reply stopped at the length limit, before its end"),
    ("completions", "empty", "answer", "The model's reply is empty"),
    ("transcriptions", "401", "key", "The service refused the room's key (401): check the key in Settings"),
    ("transcriptions", "429", "busy", "The service answered that there are too many requests, or no credit left (429): try again later"),
])
async def test_each_failure_is_said_in_the_rooms_words_and_never_the_servers(services, where, what, kind, words):
    services.misbehave[where] = what
    provider = speech(services)
    with pytest.raises(NotesError) as failed:
        if where == "transcriptions":
            await provider.transcribe(WAV, None)
        else:
            await provider.write("i", "t")
    assert (failed.value.kind, str(failed.value)) == (kind, words)
    assert KEY[-4:] not in str(failed.value)                                    # the stand-in's 401 repeats the key's end, as OpenAI's does


async def test_a_wrong_key_is_refused(services):
    with pytest.raises(NotesError, match=r"refused the room's key \(401\)"):
        await speech(services, key="sk-wrong").transcribe(WAV, None)


async def test_a_service_that_does_not_answer_in_time_is_a_timeout(services):
    services.misbehave["completions"] = "timeout"
    services.delay = 2.0
    with pytest.raises(NotesError) as failed:
        await OpenAICompatible(services.openai_address, "m", KEY, timeout_s=0.3).write("i", "t")
    assert (failed.value.kind, str(failed.value)) == ("timeout", "The service did not answer within 0.3 seconds")


async def test_a_server_that_is_not_there_cannot_be_reached():
    with pytest.raises(NotesError) as failed:
        await OpenAICompatible("http://127.0.0.1:9/v1", "m", timeout_s=5).write("i", "t")
    assert failed.value.kind == "unreachable"


async def test_a_redirect_to_another_host_is_never_followed_for_the_sound_or_the_words(services, elsewhere):
    services.elsewhere = elsewhere.base
    services.misbehave.update(transcriptions="redirect", completions="redirect")
    with pytest.raises(NotesError) as refused:
        await speech(services).transcribe(WAV, None)
    assert refused.value.kind == "refused"
    with pytest.raises(NotesError):
        await speech(services).write("Answer briefly.", "In the room: hello.")
    assert elsewhere.requests == []


async def test_a_proxy_from_the_environment_is_not_used(services, elsewhere, monkeypatch):
    for name in ("HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY", "https_proxy", "http_proxy", "all_proxy"):
        monkeypatch.setenv(name, elsewhere.base)
    for name in ("NO_PROXY", "no_proxy"):
        monkeypatch.delenv(name, raising=False)
    written = await speech(services).write("Answer briefly.", "In the room: hello.")
    assert written.text and elsewhere.requests == []


@pytest.mark.parametrize("what", ["not_json", "json_string"])
async def test_a_transcription_that_is_not_the_json_asked_for_is_refused_and_never_taken_for_words(services, what):
    # Seen once from whisper.cpp's server on a workstation's processor (a ten-minute piece): its text must never become the transcript
    services.misbehave["transcriptions"] = what
    with pytest.raises(NotesError) as failed:
        await speech(services).transcribe(WAV, None)
    assert (failed.value.kind, str(failed.value)) == ("answer", "The speech service's answer could not be read as a transcription")
    assert [fields["response_format"] for _, _, fields in services.requests] == ["verbose_json"]
