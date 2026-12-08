"""
The notes sent to one destination the organization names (spec 2026-12-08 notes to your tools), in addition to the room's own encrypted
copy and to the mail, never instead of them: a WebDAV folder (Nextcloud first) or a webhook signed by Standard Webhooks 1.0.0.

**Off by default.** Settings' Meeting notes group: Send the notes to (notes.send_kind: off, webdav, webhook), the address
(notes.send_address), a user name for WebDAV (notes.send_user: anonymous for a file drop) and what the table calls it (notes.send_name).
The password or secret is the notes key file's fourth field, send_secret (croom.notes.keys): never in config.yaml, never logged, never
read back.

**Named at the table, ticked for each meeting.** The ready card names the destination in the administrator's words and the host in the
room's own ("on this network", "outside this network"), with a tick that is off each time the card opens.

**Where it is** follows the rule of the services (croom.notes.network): by its text, or by every address its name resolves to. Outside
this network it must be https:// and is refused until Allow services outside this network is on. The room judges it again before each
try and connects to the very address it judged (an aiohttp resolver that answers that address alone), with the certificate checked
against the name and the room computer's trusted authorities, on this network as well. No redirect is followed, and no proxy is taken
from the environment.

**What is sent**: the content the room keeps (the notes, the silent stretches, the words only when they are kept, the line that a model
wrote them, the hour the room deletes its own copy), in the room's language from the room screens' catalogs. Never the notes link,
never the organizer's address, never the booking's title, never the call's address, never sound. A WebDAV folder receives one Markdown
file named by the room and the minute; a webhook a signed JSON body of `type` meeting_notes.written.

**Tries**: as the mail's (WAITS_S), each request given TIMEOUT_S; a failure that may pass is tried again, a refusal that will not pass
ends the tries. The failure is said in the room's own words, never in what the server answered (which may repeat an address or a token).
"""

import asyncio
import base64
import binascii
import hashlib
import hmac
import json
import logging
import secrets
import socket
import ssl
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Any, Callable, Dict, List, Optional, Tuple
from urllib.parse import quote, urlsplit

from croom.notes import network
from croom.notes.mail import _lookup, trusted

logger = logging.getLogger(__name__)

KINDS = ("off", "webdav", "webhook")
TIMEOUT_S = 30.0
WAITS_S = (30.0, 90.0, 180.0)        # between the four tries, as the mail's: about five minutes in all
LONGEST_WAIT_S = 300.0               # a Retry-After up to this is waited for; a longer one ends the tries
MAX_BODY = 1024 * 1024               # what is sent, at most: three hours of words fit under it
MAX_NAME = 60                        # what the table calls it
MAX_ROOM_IN_NAME = 80                # the room's name in a file's name
OTHER_NAMES = 8                      # a name taken in an account's folder: "… (2).md" up to "… (9).md"
FILE_DROP_USER = "anonymous"
USER_AGENT = "Croom"

# Why notes were not sent, by code: the English is the journal's and the API's (the table's and the notes page's catalogs word them).
# True: another try may mend it.
WHY: Dict[str, Tuple[str, bool]] = {
    "unreachable": ("{host} could not be reached", True),
    "dropped": ("{host} closed the connection before it answered", True),
    "temporary": ("{host} asked the room to try again later", True),
    "certificate": ("{host}'s certificate could not be verified, so nothing was sent", False),
    "tls": ("The encrypted connection to {host} could not be made, so nothing was sent", False),
    "secret_refused": ("{host} refused the room's password or secret", False),
    "no_folder": ("The folder does not exist on {host}: make it, or check the address", False),
    "no_room": ("{host} has no room left for the notes", False),
    "too_large": ("The notes are too large for {host}", False),
    "gone": ("{host} says this webhook is gone", False),
    "answer": ("{host} answered in a way the room does not send to", False),
    "names_taken": ("Every name the room tried is taken in the folder on {host}", False),
    "no_secret": ("The room has no password or secret for {host}: save it in Settings", False),
    "send_outside": (network.REFUSED_OUTSIDE, False),
    "send_clear": (network.NOT_HTTPS, False),
    "send_not_found": ("{host} cannot be found on the network: check the address in Settings", True),
    "error": ("The room had a problem of its own: its log says what", False),
}
RETRIED = (408, 429, 500, 502, 503, 504)


def words_of(code: str, host: str) -> str:
    return WHY.get(code, WHY["error"])[0].format(host=host)


# --- The destination, as Settings has it


@dataclass(frozen=True)
class Address:
    """The destination's address, as the room reads it: scheme, host (lower case, no brackets), port, and the path and query."""
    scheme: str
    host: str
    port: int
    path: str
    query: str

    @property
    def https(self) -> bool:
        return self.scheme == "https"

    @property
    def file_drop(self) -> bool:
        """A Nextcloud public share (a file drop), which renames a name that exists rather than refusing it."""
        return "/public.php/" in self.path


def parse(text: Any) -> Optional[Address]:
    """The address in `text` when it is an http:// or https:// address with a host and no user name, password or fragment in it; None
    otherwise."""
    value = text.strip() if isinstance(text, str) else ""
    if not value or len(value) > 2000 or any(ch.isspace() or ord(ch) < 32 for ch in value):
        return None
    try:
        parts = urlsplit(value)
        host, port = parts.hostname or "", parts.port
    except ValueError:
        return None
    if parts.scheme not in ("http", "https") or not host or parts.username is not None or parts.password is not None or parts.fragment:
        return None
    return Address(parts.scheme, host.lower().rstrip("."), port or (443 if parts.scheme == "https" else 80), parts.path or "/",
                   parts.query)


def user_of(config) -> str:
    """The WebDAV user name: Settings' own, or anonymous for a file drop when Settings names none."""
    user = (config.send_user or "").strip()
    address = parse(config.send_address)
    if not user and address is not None and address.file_drop:
        return FILE_DROP_USER
    return user


def offered(config) -> bool:
    """Whether a destination may be offered at all: a kind chosen, an address that is one, and a user name for WebDAV."""
    kind = getattr(config, "send_kind", "off")
    if kind not in ("webdav", "webhook") or parse(config.send_address) is None:
        return False
    return kind == "webhook" or bool(user_of(config))


def name_of(config) -> str:
    """What the table calls it: the administrator's words, or the host when there are none."""
    name = " ".join(str(config.send_name or "").split())[:MAX_NAME]
    address = parse(config.send_address)
    return name or (address.host if address else "")


def webhook_key(secret: Any) -> Optional[bytes]:
    """The key of a Standard Webhooks secret (whsec_ and base64, 24 to 64 bytes); None when it is not one."""
    text = secret.strip() if isinstance(secret, str) else ""
    if text.startswith("whsec_"):
        text = text[len("whsec_"):]
    try:
        key = base64.b64decode(text, validate=True)
    except (binascii.Error, ValueError):
        return None
    return key if 24 <= len(key) <= 64 else None


def secret_problem(kind: str, secret: Any) -> bool:
    """Whether the room lacks the password or secret `kind` needs (a webhook's must be a Standard Webhooks secret)."""
    if kind == "webhook":
        return webhook_key(secret) is None
    return not (isinstance(secret, str) and secret)


@dataclass(frozen=True)
class Refusal:
    code: str
    words: str
    host: str = ""


def place(address: Address, resolver: network.Resolver = network.resolve) -> network.Destination:
    """Where the destination is, with the addresses to connect to (it blocks when a name must be resolved: call it in a thread). A name
    its text places (a .local name, localhost) is resolved too, so that the room has an address to connect to."""
    placed = network.by_text(address.host)
    if placed is not None and _is_ip(address.host):
        return network.Destination(address.host, placed, address.https, (address.host,))
    found = resolver(address.host)
    if not found:
        return network.Destination(address.host, None, address.https)
    on_network = True if placed else all(_on_network(ip) for ip in found)
    return network.Destination(address.host, on_network, address.https, tuple(found))


def _is_ip(host: str) -> bool:
    try:
        network.ip_on_network(host)
        return True
    except ValueError:
        return False


def _on_network(ip: str) -> bool:
    try:
        return network.ip_on_network(ip)
    except ValueError:
        return False


def refusal(destination: network.Destination, allow_outside: bool) -> Optional[Refusal]:
    """Why nothing may be sent to `destination`, or None when it may."""
    host = destination.host
    if destination.on_network is None:
        return Refusal("send_not_found", words_of("send_not_found", host), host)
    if destination.on_network:
        return None
    if not destination.https:
        return Refusal("send_clear", words_of("send_clear", host), host)
    if not allow_outside:
        return Refusal("send_outside", words_of("send_outside", host), host)
    return None


def text_problem(text: Any, allow_outside: bool) -> Optional[str]:
    """What the address's text alone says is wrong with it (for Settings when it saves): not an address, a user name or a fragment in
    it, or an address outside this network that is http:// or while that is not allowed. A name its text does not place is left to
    `place`."""
    address = parse(text)
    if address is None:
        return "This is not an http:// or https:// address with a host (and no user name, password or # in it)"
    if network.by_text(address.host) is not False:
        return None
    found = refusal(network.Destination(address.host, False, address.https), allow_outside)
    return found.words if found else None


# --- What is sent


def _clean_room(room: str) -> str:
    text = "".join(ch for ch in str(room or "") if ch not in "/\\" and ord(ch) >= 32 and ord(ch) != 127)
    return " ".join(text.split())[:MAX_ROOM_IN_NAME].strip() or "Croom"


def file_name(room: str, written_at: float, number: int = 1) -> str:
    """"2026-12-08 14-05 Room 3.md": the room and the minute the notes were written, never a booking's title; "… (2).md" and on for a
    name taken."""
    day = datetime.fromtimestamp(written_at).astimezone()
    other = f" ({number})" if number > 1 else ""
    return f"{day:%Y-%m-%d %H-%M} {_clean_room(room)}{other}.md"


_MARKDOWN_SIGNS = "\\`*_[]()<>#!|~"


def _plain_markdown(text: str) -> str:
    """A name typed in a call, as plain text in Markdown: each sign that could make a link, an image, HTML or emphasis is escaped, and
    line breaks are gone, so that a guest's name cannot become a link or a heading in the reader's renderer."""
    return "".join("\\" + ch if ch in _MARKDOWN_SIGNS else ch for ch in " ".join(str(text or "").split()))


def _caution(T: Any, transcribed_by: str) -> str:
    """The line under the notes: from this room's recording, or (spec 2026-12-08) from the Jitsi server's own transcription."""
    if transcribed_by:
        return T("notes_page.caution_server",
                 "Written by a language model from the transcription made by {server}. Check it against what you remember.",
                 server=transcribed_by)
    return T("notes_page.caution", "Written by a language model from this room's recording. Check it against what you remember.")


def markdown(*, room: str, notes: str, words: List[Dict[str, Any]], silent: List[Dict[str, Any]], delete_at: float, written_at: float,
             language: str = "en", transcribed_by: str = "") -> str:
    """The Markdown file of a meeting's notes. `words` are given only when they are kept; the notes link is never in it.
    `transcribed_by` (spec 2026-12-08): the Jitsi server whose own transcription the words came from, and each word's `who`, the name
    typed in the call, is written after its mark."""
    T = _lookup(language)
    room = " ".join(str(room or "").split())[:120]
    day = datetime.fromtimestamp(written_at).astimezone()
    gone = datetime.fromtimestamp(delete_at).astimezone()
    lines = ["# " + T("notes.mail.subject", "Notes of the meeting in {room}, {date}", room=room, date=day.strftime("%Y-%m-%d")), "",
             T("notes.send.sent_by", "Sent by the room {room}, because a person at its table asked for these notes to be sent here.", room=room), "",
             _caution(T, transcribed_by), "",
             notes.strip(), ""]
    for s in silent:
        if s.get("where") == "On the call":
            lines.append(T("notes_page.silent_call", "From {from} to {to} no speech was heard on the call, so nothing of it was sent.", **{"from": s["at"], "to": s["until"]}))
        else:
            lines.append(T("notes_page.silent_room", "From {from} to {to} no speech was heard in the room, so nothing of it was sent.", **{"from": s["at"], "to": s["until"]}))
    if silent:
        lines.append("")
    if words:
        lines += ["## " + T("notes_page.what_was_said", "What was said"), ""]
        for w in words:
            mark = (T("notes_page.on_the_call", "On the call") if w.get("where") == "On the call"
                    else T("notes_page.in_the_room", "In the room"))
            who = f", {_plain_markdown(w['who'])}" if w.get("who") else ""     # spec 2026-12-08: the name typed in the call
            lines += [f"{w.get('at', '')} {mark}{who}: {w.get('text', '')}", ""]
    lines.append(T("notes.send.deleted", "The room deletes its own copy of these notes on {day} at {time}. This file is a copy the room cannot delete.",
                   day=gone.strftime("%Y-%m-%d"), time=gone.strftime("%H:%M")))
    return "\n".join(lines) + "\n"


def _iso(epoch: float) -> str:
    return datetime.fromtimestamp(epoch).astimezone().isoformat(timespec="seconds")


def webhook_body(*, room: str, notes: str, words: List[Dict[str, Any]], silent: List[Dict[str, Any]], delete_at: float,
                 written_at: float, language: str = "en", transcribed_by: str = "") -> Dict[str, Any]:
    """The webhook's JSON body (Standard Webhooks: type, timestamp, data). `words` only when they are kept: absent otherwise.
    `transcribed_by` (spec 2026-12-08): the Jitsi server whose transcription the words came from, in `data`; a word then has `who`."""
    T = _lookup(language)
    data: Dict[str, Any] = {
        "room": " ".join(str(room or "").split())[:120], "language": language or "en", "written_at": _iso(written_at),
        "room_copy_deleted_at": _iso(delete_at), "notes": notes.strip(),
        "silent": [{k: s[k] for k in ("at", "until", "where")} for s in silent],
        "caution": _caution(T, transcribed_by),
    }
    if transcribed_by:
        data["transcribed_by"] = transcribed_by
    if words:
        data["words"] = [{k: w.get(k, "") for k in ("at", "where", "who", "text") if k != "who" or w.get("who")} for w in words]
    return {"type": "meeting_notes.written", "timestamp": _utc(written_at), "data": data}


def _utc(epoch: float) -> str:
    return datetime.fromtimestamp(epoch, timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def message_id() -> str:
    """A webhook's id: msg_ and 128 random bits, made once per meeting and kept across its tries."""
    return "msg_" + secrets.token_hex(16)


def sign(key: bytes, msg_id: str, timestamp: int, body: bytes) -> str:
    """Standard Webhooks' signature: v1, and the base64 of HMAC-SHA256 over "id.timestamp.body"."""
    digest = hmac.new(key, f"{msg_id}.{timestamp}.".encode() + body, hashlib.sha256).digest()
    return "v1," + base64.b64encode(digest).decode()


@dataclass
class Payload:
    """What one meeting sends: a Markdown file (WebDAV) or a JSON body (webhook), made once, with the room and the minute for a file's
    name and the webhook's id kept across the tries."""
    kind: str
    body: bytes
    room: str = ""
    written_at: float = 0.0
    msg_id: str = field(default_factory=message_id)


def payload(kind: str, *, room: str, notes: str, words: List[Dict[str, Any]], silent: List[Dict[str, Any]], delete_at: float,
            written_at: float, language: str = "en", transcribed_by: str = "") -> Payload:
    content = dict(room=room, notes=notes, words=words, silent=silent, delete_at=delete_at, written_at=written_at, language=language,
                   transcribed_by=transcribed_by)
    if kind == "webhook":
        body = json.dumps(webhook_body(**content), ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    else:
        body = markdown(**content).encode("utf-8")
    return Payload(kind, body, room, written_at)


def trial_payload(kind: str, room: str, now: float) -> Payload:
    """Settings' Send a test: a short file, or a webhook of type meeting_notes.test with no notes."""
    room = " ".join(str(room or "").split())[:120]
    if kind == "webhook":
        body = json.dumps({"type": "meeting_notes.test", "timestamp": _utc(now), "data": {"room": room}},
                          ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        return Payload(kind, body, room, now)
    text = f"# Croom test\n\nA test from the room {room}, sent from Settings: the room can send its meeting notes here.\n"
    return Payload(kind, text.encode("utf-8"), room, now)


def trial_file_name(room: str, now: float) -> str:
    day = datetime.fromtimestamp(now).astimezone()
    return f"Croom test, {_clean_room(room)}, {day:%Y-%m-%d %H-%M-%S}.md"


# --- Sending


def _pinned(address: str):
    """An aiohttp resolver that answers the address the room judged, and no other: the connection goes where the rule said it may.
    (aiohttp is imported here: Settings' schema, which the root helper imports with the standard library alone, uses this module.)"""
    from aiohttp.abc import AbstractResolver

    class Pinned(AbstractResolver):
        async def resolve(self, host: str, port: int = 0, family: socket.AddressFamily = socket.AF_INET):
            found = socket.AF_INET6 if ":" in address else socket.AF_INET
            return [{"hostname": host, "host": address, "port": port, "family": found, "proto": 0, "flags": socket.AI_NUMERICHOST}]

        async def close(self) -> None:
            return None

    return Pinned()


class SendFailed(Exception):
    """Notes not sent in one try: `code` of WHY, the room's own words as the message, whether another try may mend it, whether the
    request may have arrived with its answer lost, and a Retry-After in seconds when the server gave one."""

    def __init__(self, code: str, host: str, lost: bool = False, retry_after: Optional[float] = None):
        super().__init__(words_of(code, host))
        self.code = code
        self.again = WHY.get(code, WHY["error"])[1]
        self.lost = lost
        self.retry_after = retry_after


def _retry_after(value: Optional[str], now: float) -> Optional[float]:
    if not value:
        return None
    value = value.strip()
    if value.isdigit():
        return float(value)
    try:
        when = parsedate_to_datetime(value)
    except (TypeError, ValueError, IndexError):
        return None
    if when.tzinfo is None:
        when = when.replace(tzinfo=timezone.utc)
    return max(0.0, when.timestamp() - now)


def _join(address: Address, name: str) -> str:
    """The URL of a file `name` in the folder at `address`."""
    path = address.path if address.path.endswith("/") else address.path + "/"
    host = f"[{address.host}]" if ":" in address.host else address.host
    return f"{address.scheme}://{host}:{address.port}{path}{quote(name)}" + (f"?{address.query}" if address.query else "")


def _url(address: Address) -> str:
    host = f"[{address.host}]" if ":" in address.host else address.host
    return f"{address.scheme}://{host}:{address.port}{address.path}" + (f"?{address.query}" if address.query else "")


@dataclass
class Sender:
    """Sends one meeting's notes with their tries. `resolver`, `context` (the TLS context's maker), `sleep` and `clock` are the tests'
    own when they give them."""
    resolver: network.Resolver = network.resolve
    context: Callable[[], ssl.SSLContext] = trusted
    sleep: Callable[[float], Any] = asyncio.sleep
    clock: Callable[[], float] = time.time
    waits: Tuple[float, ...] = WAITS_S
    timeout: float = TIMEOUT_S

    async def deliver(self, item: Payload, config, secret: str) -> Tuple[bool, str, str]:
        """(sent, code, host): the notes taken by the destination, or why not after the tries. Judges the place again before each
        try. "sent_taken": a file of the name was there after a try whose answer was lost, and is taken to be the room's own."""
        address = parse(config.send_address)
        if address is None:
            return False, "error", ""
        host = address.host
        if len(item.body) > MAX_BODY:
            return False, "too_large", host
        if secret_problem(config.send_kind, secret):
            return False, "no_secret", host
        code, number, lost, retry_after = "error", 1, False, None
        for attempt in range(len(self.waits) + 1):
            if attempt:
                wait = self.waits[attempt - 1]
                if retry_after is not None and retry_after > wait:
                    if retry_after > LONGEST_WAIT_S:
                        return False, code, host
                    wait = retry_after
                await self.sleep(wait)
            retry_after = None
            destination = await asyncio.to_thread(place, address, self.resolver)
            refused = refusal(destination, config.allow_outside)
            if refused is not None:
                code = refused.code
                if code != "send_not_found":
                    return False, code, host
                continue
            try:
                number = await self.once(item, config, secret, address, destination.addresses[0], number, lost)
                return True, ("sent_taken" if number < 0 else "sent"), host
            except SendFailed as e:
                code, lost, retry_after = e.code, lost or e.lost, e.retry_after
                logger.info(f"Meeting notes were not taken by {host} ({e.code}): "
                            f"{'they are tried again' if e.again and attempt < len(self.waits) else 'they are not tried again'}")
                if not e.again:
                    return False, code, host
            except Exception as e:  # noqa: BLE001 - whatever it is, the notes are not sent and the room's copy stays as it is
                logger.exception(f"Meeting notes could not be sent: {type(e).__name__}")
                return False, "error", host
        return False, code, host

    async def test(self, config, secret: str, room: str) -> Tuple[bool, str, str]:
        """Settings' Send a test: one try, no waits. (sent, code, host)."""
        address = parse(config.send_address)
        if address is None:
            return False, "error", ""
        if secret_problem(config.send_kind, secret):
            return False, "no_secret", address.host
        destination = await asyncio.to_thread(place, address, self.resolver)
        refused = refusal(destination, config.allow_outside)
        if refused is not None:
            return False, refused.code, address.host
        now = self.clock()
        item = trial_payload(config.send_kind, room, now)
        try:
            await self.once(item, config, secret, address, destination.addresses[0], 1, False, name=trial_file_name(room, now))
            return True, "sent", address.host
        except SendFailed as e:
            return False, e.code, address.host
        except Exception as e:  # noqa: BLE001 - a test that breaks says so
            logger.exception(f"A test of the notes' destination could not be sent: {type(e).__name__}")
            return False, "error", address.host

    async def once(self, item: Payload, config, secret: str, address: Address, at: str, number: int, lost: bool,
                   name: Optional[str] = None) -> int:
        """One try, connected to `at`: the number of the file's name it was taken under (negative when a name taken after a lost
        answer is counted as the room's own); SendFailed otherwise."""
        context = self.context() if address.https else None
        import aiohttp

        connector = aiohttp.TCPConnector(resolver=_pinned(at), use_dns_cache=False, ssl=context if context is not None else False)
        timeout = aiohttp.ClientTimeout(total=self.timeout)
        host = address.host
        try:
            async with aiohttp.ClientSession(connector=connector, timeout=timeout, trust_env=False) as session:
                # aiohttp sends a PUT again by itself when the connection drops before the answer: the room must know that an answer
                # was lost (a name taken after it is the room's own file), so the tries are the room's alone (as aiohttp's own test
                # client does; tests/unit/notes/test_destination.py holds it)
                session._retry_connection = False
                if config.send_kind == "webhook":
                    await self._webhook(session, item, secret, address)
                    return number
                while True:
                    target = _join(address, name or file_name(item.room, item.written_at, number))
                    status, retry_after = await self._put(session, target, item.body, user_of(config), secret, not address.file_drop)
                    if status != 412:
                        _verdict(status, host, webdav=True, retry_after=retry_after)
                        return number
                    if lost:
                        return -number              # the try whose answer was lost made it: the name holds the room and the minute
                    if name is not None or number > OTHER_NAMES:
                        raise SendFailed("names_taken", host)
                    number += 1
        except SendFailed:
            raise
        except aiohttp.ClientConnectorCertificateError:
            raise SendFailed("certificate", host) from None
        except aiohttp.ClientConnectorSSLError:
            raise SendFailed("tls", host) from None
        except aiohttp.ClientSSLError:
            raise SendFailed("tls", host) from None
        except aiohttp.ClientConnectorError:
            raise SendFailed("unreachable", host) from None
        except (aiohttp.ServerDisconnectedError, aiohttp.ClientPayloadError, aiohttp.ClientOSError):
            raise SendFailed("dropped", host, lost=True) from None
        except asyncio.TimeoutError:
            raise SendFailed("unreachable", host, lost=True) from None
        except aiohttp.ClientError:
            raise SendFailed("answer", host) from None

    async def _put(self, session, target: str, body: bytes, user: str, secret: str, if_none_match: bool) -> Tuple[int, Optional[str]]:
        """(status, Retry-After) of one PUT. The X-Requested-With header is what a Nextcloud file drop asks of every write; the
        If-None-Match keeps an account's folder from overwriting a file of the same name."""
        headers = {"Content-Type": "text/markdown; charset=utf-8", "X-Requested-With": "XMLHttpRequest", "User-Agent": USER_AGENT,
                   "Authorization": "Basic " + base64.b64encode(f"{user}:{secret}".encode("utf-8")).decode("ascii")}
        if if_none_match:
            headers["If-None-Match"] = "*"
        async with session.put(target, data=body, headers=headers, allow_redirects=False) as response:
            await response.content.read(4096)       # never kept, never logged: what a server says may repeat a token
            return response.status, response.headers.get("Retry-After")

    async def _webhook(self, session, item: Payload, secret: str, address: Address) -> None:
        key = webhook_key(secret)
        timestamp = int(self.clock())
        headers = {"Content-Type": "application/json", "User-Agent": USER_AGENT, "webhook-id": item.msg_id,
                   "webhook-timestamp": str(timestamp), "webhook-signature": sign(key, item.msg_id, timestamp, item.body)}
        async with session.post(_url(address), data=item.body, headers=headers, allow_redirects=False) as response:
            await response.content.read(4096)
            _verdict(response.status, address.host, webdav=False, retry_after=response.headers.get("Retry-After"))


def _verdict(status: int, host: str, webdav: bool, retry_after: Optional[str]) -> None:
    """Nothing for a 2xx; SendFailed, by section 4.4 of the spec, for any other answer."""
    if 200 <= status < 300:
        return
    if status in RETRIED:
        raise SendFailed("temporary", host, retry_after=_retry_after(retry_after, time.time()))
    if status in (401, 403):
        raise SendFailed("secret_refused", host)
    if webdav and status in (404, 409):
        raise SendFailed("no_folder", host)
    if status == 507:
        raise SendFailed("no_room", host)
    if status == 413:
        raise SendFailed("too_large", host)
    if not webdav and status == 410:
        raise SendFailed("gone", host)
    raise SendFailed("answer", host)
