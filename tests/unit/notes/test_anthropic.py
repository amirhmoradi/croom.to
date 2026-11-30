"""Anthropic's own interface (spec 2026-11-30 AI in the room, section 7.3, decision 10), through Anthropic's real Python package (one of
the room software's dependencies) sent at the stand-in's address. The stand-in is held to the package: the package's own client makes a
request the stand-in takes, and reads the stand-in's reply with its strict validation, so the shapes the provider is tested on are the
package's. No request ever goes to Anthropic."""

import anthropic
import pytest

from croom.notes.providers import TEXT, provider_class
from croom.notes.providers.anthropic import MAX_TOKENS, AnthropicProvider
from croom.notes.providers.base import NotesError, Written
from tests.unit.notes.stand_in import KEY, SHORT_REPLY


def provider(services, key=KEY, model="claude-haiku-5-5", **kwargs):
    return AnthropicProvider(services.anthropic_address, model, key, **kwargs)


async def test_the_real_package_and_the_stand_in_agree_on_the_request_and_the_reply(services):
    async with anthropic.AsyncAnthropic(api_key=KEY, base_url=services.anthropic_address, max_retries=0,
                                        _strict_response_validation=True) as client:
        message = await client.messages.create(model="claude-haiku-5-5", max_tokens=100, system="Answer briefly.",
                                               messages=[{"role": "user", "content": "In the room: hello."}])
    assert message.stop_reason == "end_turn" and message.content[0].text == SHORT_REPLY and message.usage.input_tokens > 0
    path, headers, body = services.requests[-1]
    assert path == "/v1/messages" and headers["Authorization"] == f"Bearer {KEY}" and headers["anthropic-version"]
    assert body == {"model": "claude-haiku-5-5", "max_tokens": 100, "system": "Answer briefly.",
                    "messages": [{"role": "user", "content": "In the room: hello."}]}
    for what in ("refusal", "cut"):              # the replies that are failures are ones the package reads too
        services.misbehave["messages"] = what
        async with anthropic.AsyncAnthropic(api_key=KEY, base_url=services.anthropic_address, max_retries=0,
                                            _strict_response_validation=True) as client:
            message = await client.messages.create(model="claude-haiku-5-5", max_tokens=100,
                                                   messages=[{"role": "user", "content": "x"}])
        assert message.stop_reason == {"refusal": "refusal", "cut": "max_tokens"}[what]
    assert message.stop_details is None
    services.misbehave["messages"] = "refusal"
    async with anthropic.AsyncAnthropic(api_key=KEY, base_url=services.anthropic_address, max_retries=0,
                                        _strict_response_validation=True) as client:
        refused = await client.messages.create(model="m", max_tokens=10, messages=[{"role": "user", "content": "x"}])
    assert refused.stop_details.category == "cyber"


def test_the_file_answers_write_only_and_needs_a_key():
    assert provider_class("anthropic") is AnthropicProvider
    assert ("anthropic", "Anthropic") in TEXT
    assert AnthropicProvider("https://api.anthropic.com", "m").needs() == {"text": {"address": "required", "model": "required",
                                                                                     "key": "required"}}


@pytest.mark.parametrize("address", ["https://api.anthropic.com", "https://api.anthropic.com/", "https://api.anthropic.com/v1",
                                     "https://api.anthropic.com/v1/"])
def test_the_address_is_given_to_the_package_without_the_v1_it_adds(address):
    assert AnthropicProvider(address, "m").base_url() == "https://api.anthropic.com"


async def test_the_model_writes_with_a_plain_call_and_says_how_much_it_read(services):
    written = await provider(services, model="claude-opus-5-5").write("Write notes.", "In the room: hello.")
    assert written == Written(SHORT_REPLY, len("Write notes.\nIn the room: hello.") // 4)
    _, headers, body = services.requests[-1]
    assert headers["Authorization"] == f"Bearer {KEY}"
    # Plain text in, plain text out: no thinking setting, no tools, no fallback to a model the organization did not name
    assert body == {"model": "claude-opus-5-5", "max_tokens": MAX_TOKENS, "system": "Write notes.",
                    "messages": [{"role": "user", "content": "In the room: hello."}]}


async def test_an_address_typed_with_v1_reaches_the_same_place(services):
    provider_v1 = AnthropicProvider(services.anthropic_address + "/v1/", "m", KEY)
    assert (await provider_v1.write("i", "t")).text == SHORT_REPLY and services.paths()[-1] == "/v1/messages"


@pytest.mark.parametrize("what, kind, words", [
    ("401", "key", "The service refused the room's key (401): check the key in Settings"),
    ("429", "busy", "The service answered that there are too many requests, or no credit left (429): try again later"),
    ("404", "missing", "The service has no such address or model (404): check the address and the model's name"),
    ("500", "refused", "The service had a problem of its own (500): try again later"),
    ("refusal", "refusal", "The model declined to answer"),
    ("cut", "cut", "The model's reply stopped at the length limit, before its end"),
    ("empty", "answer", "The model's reply is empty"),
])
async def test_a_refusal_a_reply_cut_short_and_each_error_is_a_failure_never_notes(services, what, kind, words):
    services.misbehave["messages"] = what
    with pytest.raises(NotesError) as failed:
        await provider(services).write("i", "t")
    assert (failed.value.kind, str(failed.value)) == (kind, words)
    assert len(services.requests) == 1                                       # the package retries nothing: the room says what happened


async def test_a_wrong_key_is_refused_and_no_key_is_never_sent(services):
    with pytest.raises(NotesError, match=r"refused the room's key \(401\)"):
        await provider(services, key="sk-ant-wrong").write("i", "t")
    with pytest.raises(NotesError) as failed:
        await provider(services, key=None).write("i", "t")
    assert failed.value.kind == "key" and len(services.requests) == 1


async def test_a_service_that_does_not_answer_in_time_is_a_timeout(services):
    services.misbehave["messages"] = "timeout"
    with pytest.raises(NotesError) as failed:
        await provider(services, timeout_s=0.3).write("i", "t")
    assert (failed.value.kind, str(failed.value)) == ("timeout", "The service did not answer within 0.3 seconds")


async def test_a_server_that_is_not_there_cannot_be_reached():
    with pytest.raises(NotesError) as failed:
        await AnthropicProvider("http://127.0.0.1:9", "m", KEY, timeout_s=5).write("i", "t")
    assert failed.value.kind == "unreachable"


async def test_there_is_no_speech_service():
    with pytest.raises(NotesError, match="^Anthropic has no speech service$"):
        await AnthropicProvider("https://api.anthropic.com", "m", KEY).transcribe(b"", None)


async def test_a_redirect_to_another_host_is_never_followed(services, elsewhere):
    """Phase 2: the package's client follows redirects by default; the room's does not, so the words never reach a host the table did
    not name."""
    services.elsewhere = elsewhere.base
    services.misbehave["messages"] = "redirect"
    with pytest.raises(NotesError) as refused:
        await provider(services).write("Answer briefly.", "In the room: hello.")
    assert refused.value.kind == "refused" and "(307)" in str(refused.value)
    assert elsewhere.requests == []


async def test_a_proxy_from_the_environment_is_not_used(services, elsewhere, monkeypatch):
    """Phase 2: the package's client takes HTTPS_PROXY, HTTP_PROXY and ALL_PROXY from the environment by default; the room's does not."""
    for name in ("HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY", "https_proxy", "http_proxy", "all_proxy"):
        monkeypatch.setenv(name, elsewhere.base)
    for name in ("NO_PROXY", "no_proxy"):
        monkeypatch.delenv(name, raising=False)
    written = await provider(services).write("Answer briefly.", "In the room: hello.")
    assert written.text == SHORT_REPLY and elsewhere.requests == [] and services.paths() == ["/v1/messages"]
