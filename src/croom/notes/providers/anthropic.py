"""
Anthropic's own interface (spec 2026-11-30 AI in the room, section 7.3, decision 10): the Messages call, made with Anthropic's Python
package (`anthropic`, one of the room software's dependencies), because Anthropic says its OpenAI-compatible layer is "not considered
a long-term or production-ready solution for most use cases". It answers `write` only: Anthropic sells no speech service.

The organization types the address (Anthropic's is https://api.anthropic.com; the package adds /v1/messages, so a /v1 typed at its
end is taken off) and the model's name: the room ships neither. The call is plain: a system text, one user message, `max_tokens`, and
nothing else (no thinking setting, no tools, no fallback to another model than the one the organization named). A reply whose
`stop_reason` is "refusal", "max_tokens" or "model_context_window_exceeded" is a failure, never notes. `usage.input_tokens` (with the cache's counts, when any) is how
many tokens the model read.

The package retries nothing here (`max_retries=0`): the room says what happened, and Check is pressed again. Phase 2: the package's own
HTTP client follows redirects and takes a proxy from the environment (HTTPS_PROXY, ALL_PROXY) by default; the room gives it one that
does neither (`follow_redirects=False`, `trust_env=False`), as the OpenAI-compatible calls are made (aiohttp, which reads no proxy from
the environment, with redirects off): the words go to the host the table named and to no other, and a redirect is a refusal (its
status, in the room's words). Tested against a stand-in of /v1/messages held to the package's own request and reply shapes, never
against Anthropic's service.
"""

from typing import Dict, Optional

from croom.notes.providers.base import NotesError, Provider, Written, number, status_error, timeout_error, unreachable_error

MAX_TOKENS = 16000          # the notes of a meeting are a few thousand tokens, the model's thinking included
NO_KEY = "Anthropic needs a key: type the language model's key in Settings, AI & dashboard"


def _library():
    try:
        import anthropic
    except ImportError as e:
        raise NotesError("Anthropic's Python package is not installed on this room: update the room's software in Settings, Software",
                         "library") from e
    return anthropic


class AnthropicProvider(Provider):
    name = "anthropic"
    label = "Anthropic"

    def needs(self) -> Dict[str, Dict[str, str]]:
        return {"text": {"address": "required", "model": "required", "key": "required"}}

    def base_url(self) -> str:
        """The address as the package takes it: without a final slash, and without a /v1 it adds itself."""
        url = self.address.rstrip("/")
        return url[: -len("/v1")] if url.endswith("/v1") else url

    async def write(self, instructions: str, text: str) -> Written:
        library = _library()
        if not self.key:
            raise NotesError(NO_KEY, "key")
        try:
            # The words go to the host the table named, and to no other: no redirect followed, no proxy from the environment
            http_client = library.DefaultAsyncHttpxClient(follow_redirects=False, trust_env=False)
            async with library.AsyncAnthropic(api_key=self.key, base_url=self.base_url(), timeout=self.timeout_s,
                                              max_retries=0, http_client=http_client) as client:
                message = await client.messages.create(
                    model=self.model, max_tokens=MAX_TOKENS, system=instructions,
                    messages=[{"role": "user", "content": text}])
        except library.APIStatusError as e:              # 401, 403, 404, 429, 5xx and the rest, each in its words
            raise status_error(e.status_code) from None
        except library.APITimeoutError:                  # before APIConnectionError, of which it is one
            raise timeout_error(self.timeout_s) from None
        except library.APIConnectionError:
            raise unreachable_error() from None
        except library.APIError:                         # an answer that is not a Message
            raise NotesError("The service's answer is not a model's reply", "answer") from None
        if message.stop_reason == "refusal":
            raise NotesError("The model declined to answer", "refusal")
        if message.stop_reason in ("max_tokens", "model_context_window_exceeded"):
            raise NotesError("The model's reply stopped at the length limit, before its end", "cut")
        reply = "".join(block.text for block in message.content if getattr(block, "type", "") == "text").strip()
        if not reply:
            raise NotesError("The model's reply is empty", "answer")
        return Written(reply, tokens_read(message))


def tokens_read(message) -> Optional[int]:
    """What the model read: its input tokens, with those read from or written to the cache (none, since the room asks for no cache)."""
    usage = getattr(message, "usage", None)
    counts = [number(getattr(usage, name, None)) for name in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens")]
    if counts[0] is None:
        return None
    return sum(count for count in counts if count is not None)


PROVIDER = AnthropicProvider
