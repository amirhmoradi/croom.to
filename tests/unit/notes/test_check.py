"""Settings' Check of the meeting notes services (spec 2026-11-30 AI in the room, section 7.4), against the stand-in: the recording that
ships with the room goes to the speech service and fixed texts to the language model; the answer says what came back, where each one
is, and whether the model read a text as long as an hour's meeting whole. An address outside this network is refused while that is not
allowed, and nothing is sent."""

import json
import wave

import pytest

from croom.core.config import NotesConfig
from croom.notes.check import CHECK_TIMEOUT_S, RECORDING, RECORDING_SENTENCE, check, check_speech, check_text, long_text, read_whole
from croom.notes.providers.openai_compatible import OpenAICompatible
from tests.unit.notes.stand_in import KEY, SENTENCE, SHORT_REPLY

KEYS = {"speech": KEY, "text": KEY}


def notes(services, **changes):
    values = dict(speech_address=services.openai_address, speech_model="whisper-large-v3", text_address=services.openai_address,
                  text_model="llama3.3")
    values.update(changes)
    return NotesConfig(**values)


def test_the_recording_that_ships_with_the_room_is_a_sentence_of_16_khz_sound_on_one_channel():
    with wave.open(str(RECORDING)) as recording:
        assert (recording.getframerate(), recording.getnchannels(), recording.getsampwidth()) == (16000, 1, 2)
        assert 3 < recording.getnframes() / 16000 < 10
    assert RECORDING_SENTENCE == SENTENCE                    # what the stand-in hears is what the recording says


def test_the_long_text_is_as_long_as_an_hours_meeting_with_a_code_word_at_each_end():
    text = long_text("amber", "zephyr")
    assert 9000 <= len(text.split()) < 9100
    assert text.startswith("The first code word is amber.") and text.endswith("The last code word is zephyr.")
    assert read_whole(len(text) // 4, text) is True and read_whole(4096, text) is False and read_whole(None, text) is None


async def test_both_services_answer_and_the_page_is_told_what_came_back_and_where(services):
    answer = await check(notes(services), KEYS)
    speech, text = answer["services"]
    assert answer["ok"] is True and answer["enabled"] is False
    assert speech["title"] == "Speech service" and speech["ok"] and speech["where"] == "127.0.0.1, on this network"
    assert speech["lines"][0].startswith("Answered in ") and speech["lines"][0].endswith(f": “{SENTENCE}”")
    assert speech["lines"][1:] == [f"The recording says: “{SENTENCE}”", "With times for each piece of text"]
    assert text["title"] == "Language model" and text["ok"] and text["where"] == "127.0.0.1, on this network"
    assert text["lines"][0].endswith(f": “{SHORT_REPLY}”")
    assert text["lines"][1].startswith("Read a text as long as an hour's meeting whole (") and text["lines"][1].endswith(" tokens)")
    sent = services.requests[0][2]
    assert sent["file"] == RECORDING.stat().st_size                      # the recording that ships with the room, never a microphone
    assert services.paths() == ["/v1/audio/transcriptions", "/v1/chat/completions", "/v1/chat/completions"]
    assert KEY not in json.dumps(answer)


async def test_a_model_that_read_only_the_first_part_is_told_to_raise_its_context_length(services):
    services.misbehave["completions"] = "short_read"
    text = await check_text(notes(services), KEY)
    assert text.ok is False
    assert text.lines[-1] == "The model read only the first part of a text as long as an hour's meeting (4,096 tokens): raise its context length"


async def test_a_server_that_refuses_a_text_longer_than_its_context_is_told_to_raise_it(services):
    services.misbehave["completions"] = "too_long"
    text = await check_text(notes(services), KEY)
    assert text.ok is False and text.lines[0].startswith("Answered in ")
    assert text.lines[-1] == "A text as long as an hour's meeting is longer than the model's context: raise its context length"


async def test_a_model_that_read_it_all_but_cannot_give_back_the_code_words_does_not_pass(services):
    services.misbehave["completions"] = "forgetful"
    text = await check_text(notes(services), KEY)
    assert text.ok is False and text.lines[-1].startswith("The model read the whole of a text as long as an hour's meeting (")
    assert text.lines[-1].endswith("tokens), but did not give back the two code words it was asked for: a model that cannot do that "
                                   "may not write good notes")


async def test_a_model_that_does_not_count_passes_by_the_code_words(services):
    services.misbehave["completions"] = "no_count"
    text = await check_text(notes(services), KEY)
    assert text.ok and text.lines[-1] == "Read a text as long as an hour's meeting whole (the model does not say how many tokens)"


async def test_anthropic_writes_through_its_own_call(services):
    text = await check_text(notes(services, text_kind="anthropic", text_address=services.anthropic_address,
                                  text_model="claude-haiku-5-5"), KEY)
    assert text.ok and services.paths() == ["/v1/messages", "/v1/messages"]


@pytest.mark.parametrize("what, line", [
    ("401", "The service refused the room's key (401): check the key in Settings"),
    ("429", "The service answered that there are too many requests, or no credit left (429): try again later"),
    ("refusal", "The model declined to answer"),
    ("cut", "The model's reply stopped at the length limit, before its end"),
])
async def test_a_model_that_fails_is_said_and_the_long_text_is_not_sent(services, what, line):
    services.misbehave["completions"] = what
    text = await check_text(notes(services), KEY)
    assert not text.ok and text.lines == [line] and len(services.requests) == 1


async def test_a_speech_service_without_times_is_said_and_one_that_does_not_answer_in_time_too(services):
    services.misbehave["transcriptions"] = "no_times"
    speech = await check_speech(notes(services), KEY)
    assert speech.ok and speech.lines[-1] == "Without times: the notes would have none"
    services.misbehave["transcriptions"] = "timeout"
    speech = await check_speech(notes(services), KEY, timeout_s=0.3)
    assert not speech.ok and speech.lines == ["The service did not answer within 0.3 seconds"]


async def test_an_address_outside_this_network_is_refused_while_the_switch_is_off_and_nothing_is_sent(services):
    outside = notes(services, speech_address="https://203.0.113.5/v1", text_address="https://api.example.com/v1")
    answer = await check(outside, KEYS, resolver=lambda host: ("198.51.100.7",))
    speech, text = answer["services"]
    assert answer["ok"] is False and services.requests == []
    assert speech["where"] == "203.0.113.5, outside this network"
    assert speech["lines"] == ["203.0.113.5 is outside this network: switch on Allow services outside this network to use it. "
                               "Nothing was sent"]
    assert text["where"] == "api.example.com, outside this network"
    plain = notes(services, speech_address="http://203.0.113.5/v1", allow_outside=True)
    speech = await check_speech(plain, KEY)
    assert speech.lines == ["203.0.113.5 is outside this network, so its address must start with https://. Nothing was sent"]


async def test_a_service_that_is_not_set_or_needs_a_key_it_does_not_have_is_said_and_sent_nothing(services):
    answer = await check(NotesConfig(), {})
    assert [s["lines"] for s in answer["services"]] == [["Not set: type its address and its model's name, and save"]] * 2
    text = await check_text(notes(services, text_kind="anthropic", text_address=services.anthropic_address, text_model="m"), None)
    assert text.lines == ["Anthropic needs a key: type it in Settings. Nothing was sent"] and services.requests == []


async def test_a_model_that_takes_longer_than_its_time_limit_on_the_long_text_is_told_what_to_change(services):
    services.misbehave["completions"] = "slow_long"
    services.delay = 2.0
    text = await check_text(notes(services), KEY, long_timeout_s=0.3)
    assert text.ok is False and text.lines[0].startswith("Answered in ")              # the short text was answered at once
    assert text.lines[-1] == ("A text as long as an hour's meeting: the model did not answer within 0.3 seconds, the Language model "
                              "time limit. Notes of a long meeting may not be written in that time: raise the limit in Settings, or "
                              "use a faster server or a smaller model")


async def test_the_long_text_is_given_the_language_model_time_limit_and_the_rest_checks_180_seconds(services, monkeypatch):
    given = []

    class Recording(OpenAICompatible):
        async def write(self, instructions, text):
            given.append(("write", self.timeout_s))
            return await super().write(instructions, text)

        async def transcribe(self, wav, language):
            given.append(("transcribe", self.timeout_s))
            return await super().transcribe(wav, language)

    monkeypatch.setattr("croom.notes.check.provider_class", lambda kind: Recording)
    answer = await check(notes(services, text_timeout_seconds=900), KEYS)
    assert answer["ok"] is True
    assert given == [("transcribe", CHECK_TIMEOUT_S), ("write", CHECK_TIMEOUT_S), ("write", 900)] and CHECK_TIMEOUT_S == 180


@pytest.mark.parametrize("value, kept", [(1200, 1200), (60, 60), (3600, 3600), ("900", 900), (59, 1200), (3601, 1200),
                                         ("soon", 1200), (None, 1200), (True, 1200), (90.5, 1200)])
def test_the_language_model_time_limit_is_a_whole_number_of_seconds_from_60_to_3600_or_its_default(value, kept):
    assert NotesConfig(text_timeout_seconds=value).text_timeout_seconds == kept
