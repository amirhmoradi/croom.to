"""A stand-in for the meeting notes services (spec 2026-11-30 AI in the room, phase 1): an aiohttp server that answers
POST /v1/audio/transcriptions and POST /v1/chat/completions in the shapes OpenAI documents, and POST /v1/messages in the shape Anthropic
documents (and its Python package reads), and misbehaves on request. No real provider and no real server is ever called.

`misbehave` maps a path's last word ("transcriptions", "completions", "messages") to what goes wrong there:

    "401"         the key is refused, in the provider's own error shape (the body repeats part of the key, as OpenAI's does)
    "404", "429", "500"   that status, in the same shape
    "timeout"     the answer comes after `delay` seconds
    "slow_long"   the answer to a long text (one with both code words) comes after `delay` seconds; a short one at once
    "refusal"     the model declines (OpenAI: message.refusal; Anthropic: stop_reason "refusal" with stop_details)
    "filtered"    OpenAI's finish_reason "content_filter"
    "cut"         the reply stops at the length limit (finish_reason "length", stop_reason "max_tokens")
    "short_read"  the model read only the last 4,096 tokens: it says so in its usage, and knows only the last code word
    "too_long"    a text of more than 4,096 tokens is refused with a 400, as llama.cpp's server refuses it
    "no_count"    the model's answer has no usage
    "forgetful"   the model reads it all and answers something else than the code words (as a 0.5-billion-parameter model did)
    "no_times"    the transcription has no segments (as Ollama's has none)
    "no_verbose"  verbose_json is refused with a 400, plain json answered
    "empty"       an empty reply, or a transcription with no words
    "redirect"    a 307 to the same path at `elsewhere` (another server: the room must never follow it)
    "not_json"    a transcription answered with a body that is not JSON (the start of a verbose_json answer, cut off), as
                  whisper.cpp's server once answered a ten-minute piece on a workstation's processor
    "json_string" a transcription answered with a JSON string, not an object

`key` is the key each service takes (None: a server that asks for none). Every request is kept in `requests`: (path, headers, body),
the body as JSON or the multipart form's fields (the file as its size).
"""

import asyncio
import re
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from aiohttp import web

KEY = "sk-standin-0123456789abcdefSECRET"
SENTENCE = ("This is the room checking its speech service. The meeting will start at ten, and the notes go to everyone who was "
            "there.")
FIRST = re.compile(r"The first code word is (\w+)\.")
LAST = re.compile(r"The last code word is (\w+)\.")
SHORT_REPLY = "The launch moves to Thursday, and Sam tells the customer by Monday."
# Phase 3: what the far end of a call says, in call-recording.wav (six seconds of silence, then this, read by Flite's voice slt). A
# piece cut from that recording is "heard" as this sentence, and a piece of nothing but silence as no words; any other, as SENTENCE.
CALL_SENTENCE = ("This is the far end of the call. We agree to ship the new release on Friday, and Ana sends the notes to the "
                 "customer.")
CALL_RECORDING = Path(__file__).with_name("call-recording.wav")


def samples_of(wav: bytes) -> bytes:
    """A 16 kHz WAV file's samples (after its 44-byte header, as the room's pieces are written)."""
    return wav[44:] if wav[:4] == b"RIFF" else wav


def heard(wav: bytes) -> str:
    """What the stand-in speech service hears in a piece."""
    if wav[8:12] != b"WAVE":
        return SENTENCE
    samples = samples_of(wav)
    if samples and not samples.strip(b"\x00"):
        return ""
    if samples and samples in samples_of(CALL_RECORDING.read_bytes()):
        return CALL_SENTENCE
    return SENTENCE


def tokens_of(text: str) -> int:
    """About as many tokens as a tokenizer finds in English: one for each 4 characters."""
    return max(1, len(text) // 4)


def reply_to(text: str, short_read: bool) -> str:
    """What the stand-in model answers: the code words of a long text (only the last, when it read only the end), else a sentence."""
    first, last = FIRST.search(text), LAST.search(text)
    if first and last:
        return last.group(1) if short_read else f"{first.group(1)} {last.group(1)}"
    return SHORT_REPLY


class Services:
    def __init__(self, key: Optional[str] = KEY):
        self.key = key
        self.misbehave: Dict[str, str] = {}
        self.delay = 2.0
        self.elsewhere = ""             # where "redirect" sends a request (another stand-in's base)
        self.requests: List[Tuple[str, Dict[str, str], Any]] = []
        self.base = ""
        self.app = web.Application(client_max_size=64 * 1024 * 1024)
        self.app.router.add_post("/v1/audio/transcriptions", self.transcriptions)
        self.app.router.add_post("/v1/chat/completions", self.completions)
        self.app.router.add_post("/v1/messages", self.messages)

    @property
    def openai_address(self) -> str:
        return self.base + "/v1"

    @property
    def anthropic_address(self) -> str:
        return self.base

    def _what(self, request) -> str:
        return self.misbehave.get(request.path.rsplit("/", 1)[-1], "")

    def _openai_error(self, status: int):
        kinds = {401: "invalid_api_key", 404: "model_not_found", 429: "insufficient_quota", 500: "server_error"}
        message = f"Incorrect API key provided: {(self.key or 'sk-none')[:6]}...{(self.key or '')[-4:]}" if status == 401 else "error"
        return web.json_response({"error": {"message": message, "type": "invalid_request_error", "code": kinds.get(status)}},
                                 status=status)

    def _anthropic_error(self, status: int):
        kinds = {401: "authentication_error", 403: "permission_error", 404: "not_found_error", 429: "rate_limit_error",
                 500: "api_error", 400: "invalid_request_error"}
        return web.json_response({"type": "error", "error": {"type": kinds.get(status, "api_error"),
                                                              "message": f"invalid x-api-key {(self.key or '')[-4:]}"}}, status=status)

    async def _misbehaved(self, request, error):
        what = self._what(request)
        if what == "redirect":
            raise web.HTTPTemporaryRedirect(self.elsewhere + request.path)
        if what == "timeout":
            await asyncio.sleep(self.delay)
        if what in ("401", "404", "429", "500"):
            return error(int(what))
        return None

    # --- OpenAI's shapes

    def _bearer_refused(self, request) -> bool:
        return self.key is not None and request.headers.get("Authorization") != f"Bearer {self.key}"

    async def transcriptions(self, request):
        form = await request.post()
        uploaded = form["file"].file.read() if hasattr(form.get("file"), "file") else b""
        fields = {name: (len(uploaded) if name == "file" else len(value.file.read()) if hasattr(value, "file") else value)
                  for name, value in form.items()}
        self.requests.append((request.path, dict(request.headers), fields))
        if self._bearer_refused(request):
            return self._openai_error(401)
        misbehaved = await self._misbehaved(request, self._openai_error)
        if misbehaved is not None:
            return misbehaved
        what = self._what(request)
        if not fields.get("file") or not fields.get("model"):
            return web.json_response({"error": {"message": "file and model are required"}}, status=400)
        text = "" if what == "empty" else heard(uploaded)
        if what == "not_json":
            return web.Response(text='{"task": "transcribe", "language": "english", "text": "' + text + '", "segments": [{"id": 0, ',
                                content_type="application/json")
        if what == "json_string":
            return web.json_response(text)
        if fields.get("response_format") == "verbose_json":
            if what == "no_verbose":
                return web.json_response({"error": {"message": "response_format verbose_json is not supported"}}, status=400)
            if what != "no_times":
                first, second = (text or SENTENCE).split(". ", 1)
                return web.json_response({"task": "transcribe", "language": "english", "duration": 6.37, "text": text, "segments": [
                    {"id": 0, "seek": 0, "start": 0.0, "end": 2.9, "text": " " + first + ".", "tokens": [], "temperature": 0.0},
                    {"id": 1, "seek": 0, "start": 2.9, "end": 6.37, "text": " " + second, "tokens": [], "temperature": 0.0},
                ] if text else []})
        return web.json_response({"text": text})

    async def completions(self, request):
        body = await request.json()
        self.requests.append((request.path, dict(request.headers), body))
        if self._bearer_refused(request):
            return self._openai_error(401)
        misbehaved = await self._misbehaved(request, self._openai_error)
        if misbehaved is not None:
            return misbehaved
        what = self._what(request)
        text = "\n".join(m["content"] for m in body["messages"])
        if what == "slow_long" and FIRST.search(text) and LAST.search(text):
            await asyncio.sleep(self.delay)
        if what == "too_long" and tokens_of(text) > 4096:      # as llama.cpp's server answered in a container, with -c 4096
            return web.json_response({"error": {"code": 400, "message": f"request ({tokens_of(text)} tokens) exceeds the available "
                                                "context size (4096 tokens), try increasing it", "type": "exceed_context_size_error",
                                                "n_prompt_tokens": tokens_of(text), "n_ctx": 4096}}, status=400)
        read = 4096 if what == "short_read" else tokens_of(text)
        reply = SHORT_REPLY if what == "forgetful" else reply_to(text, what == "short_read")
        message: Dict[str, Any] = {"role": "assistant", "content": reply, "refusal": None}
        finish = "stop"
        if what == "refusal":
            message.update(content=None, refusal="I can't help with that.")
        elif what == "filtered":
            message["content"], finish = "", "content_filter"
        elif what == "cut":
            message["content"], finish = message["content"][:5], "length"
        elif what == "empty":
            message["content"] = ""
        answer = {"id": "chatcmpl-1", "object": "chat.completion", "created": 1764460800, "model": body.get("model"),
                  "choices": [{"index": 0, "message": message, "finish_reason": finish, "logprobs": None}]}
        if what != "no_count":
            answer["usage"] = {"prompt_tokens": read, "completion_tokens": 12, "total_tokens": read + 12}
        return web.json_response(answer)

    # --- Anthropic's shape

    async def messages(self, request):
        body = await request.json()
        self.requests.append((request.path, dict(request.headers), body))
        # A key in x-api-key, as Anthropic's documentation of the call shows, or as a bearer token, as its package (2.x) sends it
        if self.key is not None and self.key not in (request.headers.get("x-api-key"),
                                                     request.headers.get("Authorization", "").removeprefix("Bearer ")):
            return self._anthropic_error(401)
        if not request.headers.get("anthropic-version"):
            return self._anthropic_error(400)
        misbehaved = await self._misbehaved(request, self._anthropic_error)
        if misbehaved is not None:
            return misbehaved
        what = self._what(request)
        text = body.get("system", "") + "\n" + "\n".join(m["content"] for m in body["messages"])
        read = 4096 if what == "short_read" else tokens_of(text)
        content = [{"type": "text", "text": reply_to(text, what == "short_read"), "citations": None}]
        stop, details = "end_turn", None
        if what == "refusal":
            content, stop = [], "refusal"
            details = {"type": "refusal", "category": "cyber", "explanation": "This request was declined."}
        elif what == "cut":
            content[0]["text"], stop = content[0]["text"][:5], "max_tokens"
        elif what == "empty":
            content = []
        return web.json_response({"id": "msg_01standin", "type": "message", "role": "assistant", "model": body.get("model"),
                                  "content": content, "stop_reason": stop, "stop_sequence": None, "stop_details": details,
                                  "usage": {"input_tokens": read, "output_tokens": 12, "cache_creation_input_tokens": 0,
                                            "cache_read_input_tokens": 0}})

    def paths(self) -> List[str]:
        return [path for path, _, _ in self.requests]


class Elsewhere:
    """Another server: a host the table never named. It answers anything (as a proxy would be asked, with the whole address) and
    keeps what it was asked in `requests`."""

    def __init__(self):
        self.requests: List[str] = []
        self.base = ""
        self.app = web.Application()
        self.app.router.add_route("*", "/{tail:.*}", self.anything)

    async def anything(self, request):
        self.requests.append(f"{request.method} {request.url}")
        return web.json_response({"error": {"message": "not here"}}, status=502)


class ServicesThread:
    """The stand-in on a port of its own, from a thread, for the browser tests (whose room runs in another thread)."""

    def __init__(self, services: Optional[Services] = None):
        self.services = services or Services()
        self._loop = asyncio.new_event_loop()
        self._ready = threading.Event()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._runner = None

    def _run(self):
        asyncio.set_event_loop(self._loop)
        self._loop.run_until_complete(self._start())
        self._ready.set()
        self._loop.run_forever()
        self._loop.run_until_complete(self._runner.cleanup())
        self._loop.close()

    async def _start(self):
        self._runner = web.AppRunner(self.services.app)
        await self._runner.setup()
        site = web.TCPSite(self._runner, "127.0.0.1", 0)
        await site.start()
        port = site._server.sockets[0].getsockname()[1]
        self.services.base = f"http://127.0.0.1:{port}"

    def __enter__(self) -> Services:
        self._thread.start()
        assert self._ready.wait(5), "the stand-in did not start"
        return self.services

    def __exit__(self, *exc):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join(5)
