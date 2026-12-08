"""
An OpenAI-compatible address (spec 2026-11-30 AI in the room, section 7.3): `POST <address>/audio/transcriptions` for the words and
`POST <address>/chat/completions` for the notes, with `Authorization: Bearer <key>` when a key is set. One file is then OpenAI,
Mistral, Google's compatible address, Azure's v1 address, and Speaches, vLLM, LocalAI, Ollama, llama.cpp and LM Studio on the
organization's network, as far as each keeps to the shapes OpenAI documents. Tested against a stand-in written from those shapes,
never against a real provider.

The transcription asks for times with each piece of text (`response_format=verbose_json`, `timestamp_granularities[]=segment`). A
server that refuses that format (400) is asked again for plain `json`, and one that gives no times (Ollama gives none) is used without
them; an answer that is not a JSON object is a failure, never words. The model's reply is a failure when it is a refusal (`message.refusal`, or `finish_reason` "content_filter") or stopped at the
length limit (`finish_reason` "length"). `usage.prompt_tokens` is how many tokens the model says it read. A text longer than the
model's context is refused by some servers outright (a 400 that says so): that is said as such.
"""

import asyncio
import json
from typing import Any, Dict, List, Optional, Tuple

import aiohttp

from croom.notes.providers.base import (NotesError, Provider, Segment, Written, number, status_error, timeout_error,
                                        unreachable_error)

MAX_ANSWER = 8 * 1024 * 1024      # the words of a ten-minute piece, or a model's reply, are far less


class OpenAICompatible(Provider):
    name = "openai_compatible"
    label = "An OpenAI-compatible address"

    def needs(self) -> Dict[str, Dict[str, str]]:
        sentence = {"address": "required", "model": "required", "key": "optional"}
        return {"speech": dict(sentence), "text": dict(sentence)}

    def _url(self, path: str) -> str:
        return self.address.rstrip("/") + path

    def _headers(self) -> Dict[str, str]:
        return {"Authorization": f"Bearer {self.key}"} if self.key else {}

    async def _post(self, path: str, **body: Any) -> Tuple[int, Any]:
        """(status, the answer as JSON, or as text when it is not JSON). NotesError for a timeout or a server that can't be reached."""
        timeout = aiohttp.ClientTimeout(total=self.timeout_s)
        try:
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.post(self._url(path), headers=self._headers(), allow_redirects=False, **body) as response:
                    raw = await response.content.read(MAX_ANSWER + 1)
                    status = response.status
        except asyncio.TimeoutError:
            raise timeout_error(self.timeout_s) from None
        except (aiohttp.ClientError, OSError, ValueError):
            raise unreachable_error() from None
        if len(raw) > MAX_ANSWER:
            raise NotesError("The service's answer is far longer than any answer to this request", "answer")
        text = raw.decode("utf-8", errors="replace")
        try:
            return status, json.loads(text)
        except ValueError:
            return status, text

    async def transcribe(self, wav: bytes, language: Optional[str]) -> List[Segment]:
        for response_format in ("verbose_json", "json"):
            form = aiohttp.FormData()
            form.add_field("file", wav, filename="speech.wav", content_type="audio/wav")
            form.add_field("model", self.model)
            form.add_field("response_format", response_format)
            if response_format == "verbose_json":
                form.add_field("timestamp_granularities[]", "segment")
            if language:
                form.add_field("language", language)
            status, answer = await self._post("/audio/transcriptions", data=form)
            if status == 400 and response_format == "verbose_json":
                continue                     # a server that gives no times: asked once more, for the words alone
            if not 200 <= status < 300:
                raise status_error(status)
            return segments_of(answer)
        raise status_error(400)

    async def write(self, instructions: str, text: str) -> Written:
        body = {"model": self.model, "messages": [{"role": "system", "content": instructions}, {"role": "user", "content": text}]}
        status, answer = await self._post("/chat/completions", json=body)
        if status == 400 and too_long(answer):
            raise NotesError("The text is longer than the model's context: raise its context length", "context")
        if not 200 <= status < 300:
            raise status_error(status)
        return written_of(answer)


def too_long(answer: Any) -> bool:
    """Whether a 400 says the text did not fit the model's context: llama.cpp's server answers `"type":
    "exceed_context_size_error"` (seen against a real one in a container), OpenAI documents the code `context_length_exceeded`."""
    error = answer.get("error") if isinstance(answer, dict) else None
    return isinstance(error, dict) and (error.get("type") == "exceed_context_size_error" or error.get("code") == "context_length_exceeded")


def segments_of(answer: Any) -> List[Segment]:
    """The pieces of a transcription's answer: its segments with their times, or its text alone when it has no segments. The room
    asks for verbose_json or json, both a JSON object: an answer that is not one (text that is not JSON, as whisper.cpp's server
    once sent for a ten-minute piece on a workstation's processor, or a JSON string) is refused, never taken for words, since its
    text would go into the transcript as it is (spec 2026-11-30, section 7.3, 2026-12-08)."""
    if isinstance(answer, str):
        raise NotesError("The speech service's answer could not be read as a transcription", "answer")
    if not isinstance(answer, dict):
        raise NotesError("The service's answer is not a transcription", "answer")
    pieces = []
    for segment in answer.get("segments") or []:
        if not isinstance(segment, dict) or not isinstance(segment.get("text"), str):
            continue
        start, end = (segment.get(key) for key in ("start", "end"))
        timed = all(isinstance(t, (int, float)) and not isinstance(t, bool) for t in (start, end))
        if segment["text"].strip():
            pieces.append(Segment(segment["text"].strip(), float(start) if timed else None, float(end) if timed else None))
    if pieces:
        return pieces
    words = answer.get("text")
    if not isinstance(words, str):
        raise NotesError("The service's answer is not a transcription", "answer")
    return [Segment(words.strip())] if words.strip() else []


def written_of(answer: Any) -> Written:
    """The model's reply in a chat completion's answer; NotesError for a refusal, a reply cut short, or no reply."""
    try:
        choice = answer["choices"][0]
        message = choice.get("message") or {}
    except (KeyError, IndexError, TypeError, AttributeError):
        raise NotesError("The service's answer is not a model's reply", "answer") from None
    finish = choice.get("finish_reason")
    if message.get("refusal") or finish == "content_filter":
        raise NotesError("The model declined to answer", "refusal")
    if finish == "length":
        raise NotesError("The model's reply stopped at the length limit, before its end", "cut")
    content = message.get("content")
    if isinstance(content, list):          # a reply in parts, as some servers give it
        content = "".join(part.get("text", "") for part in content if isinstance(part, dict) and isinstance(part.get("text"), str))
    if not isinstance(content, str) or not content.strip():
        raise NotesError("The model's reply is empty", "answer")
    usage = answer.get("usage") if isinstance(answer.get("usage"), dict) else {}
    return Written(content.strip(), number(usage.get("prompt_tokens")))


PROVIDER = OpenAICompatible
