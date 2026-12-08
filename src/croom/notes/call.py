"""
Notes of a call (spec 2026-11-30 AI in the room, section 3 and decisions 1 and 6, phase 3): which calls a room may take notes of,
and what it tells the people on the call.

**Which calls.** Only a Jitsi Meet call on a server the organization has said it runs (notes.jitsi_servers), which must also be one
the room may join (meeting.jitsi_domains: that list says only which servers a room may join, and may name meet.jit.si, which is not
the organization's). The server is the one the meeting's frame really comes from, as the browser has it, read at the moment of
starting (croom.meeting.providers.jitsi.JitsiProvider.notes_server): never a link's text. Zoom, Google Meet, Teams and any other
Jitsi server: no notes, and the refusal says why.

**What the call is told**, before a second of sound is kept: the room's name in the call becomes "Room name (taking notes)", and the room writes in
the chat that it is taking notes and that anyone in the room can stop it. Both must be confirmed by Jitsi's own events, or nothing is
recorded. When the notes stop, the name goes back and the chat says so. The words are in the room's language, from the room screens'
catalogs (static/i18n-<lang>.js), since the people on the call are most likely the organization's.
"""

import json
import logging
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, Optional, Sequence

from croom.core.config import NotesConfig

logger = logging.getLogger(__name__)

CATALOGS = Path(__file__).resolve().parent.parent / "control" / "static"
_ASSIGNMENT = "window.croomCatalog = "
# Jitsi keeps the first 50 characters of a display name (seen on a self-hosted server, stable-11509-1, on 2026-12-01)
NAME_MAX = 50

# Why a call allows no notes, by code (the table's catalog words them; the English is the API's and the journal's)
NOT_JITSI = "Notes are taken in a call only on a Jitsi Meet server your organization runs, never in a {platform} call"
NOT_LISTED = ("{server} is not one of the Jitsi Meet servers your organization runs, as Settings names them: no notes are taken in "
              "this call")
NO_SERVER = "The room cannot tell which server this Jitsi Meet call is on: no notes are taken in it"
NOT_IN_YET = "Notes of a call start once the room is in the call"
PLATFORM_NAMES = {"zoom": "Zoom", "google_meet": "Google Meet", "teams": "Teams", "webex": "Webex"}


def _catalog(language: str) -> Dict[str, Any]:
    """The room screens' words in `language`, as its catalog file has them; empty for English and for a catalog that cannot be read
    (the English is then used, as a page does with a key its catalog lacks)."""
    if not language or language == "en" or not language.isalpha():
        return {}
    try:
        text = (CATALOGS / f"i18n-{language}.js").read_text(encoding="utf-8")
        body = text[text.index(_ASSIGNMENT) + len(_ASSIGNMENT):].rstrip()
        words = json.loads(body[:-1] if body.endswith(";") else body).get("words", {})
        return words if isinstance(words, dict) else {}
    except (OSError, ValueError, AttributeError) as e:
        logger.warning(f"The room screens' words in {language} could not be read ({e}): the call is told in English")
        return {}


def _lookup(language: str):
    """The catalog's sentence for a key, or its English; its {room} is left for the caller."""
    words = _catalog(language)

    def lookup(key: str, english: str) -> str:
        said = words.get(key)
        return said if isinstance(said, str) and "{room}" in said else english

    return lookup


def name_in_call(template: str, room: str) -> str:
    """The room's name with the words that say it takes notes, at most NAME_MAX characters: a long room name is shortened, so that
    the words are always whole and the name Jitsi confirms is the one asked for."""
    name = template.replace("{room}", room)
    if len(name) > NAME_MAX:
        room = room[:max(1, len(room) - (len(name) - NAME_MAX))].rstrip()
        name = template.replace("{room}", room)[:NAME_MAX]
    return name


def told(room: str, language: str = "en") -> Dict[str, str]:
    """What the call is told, in the room's language: {"name", "started", "stopped", "back"}. The keys are the room screens' (their
    catalogs hold them beside the table's words, and the catalogs' tests read the English here as they read the scripts'). "back" is
    the room's own name as Jitsi keeps it (NAME_MAX characters)."""
    T = _lookup(language)
    return {
        "name": name_in_call(T("notes.call.name", "{room} (taking notes)"), room),
        "started": T("notes.call.started", "{room} is taking notes of this meeting with an AI model. Tell the room if you object: anyone there can stop it.").replace("{room}", room),
        "stopped": T("notes.call.stopped", "{room} has stopped taking notes of this meeting.").replace("{room}", room),
        "back": room[:NAME_MAX],
    }


def servers_allowed(config: NotesConfig, joined: Sequence[str]) -> list:
    """The servers whose calls a room may take notes of now: on notes.jitsi_servers and on the room's own list of servers to join."""
    from croom.links import jitsi_domains

    allowed = set(jitsi_domains(joined or ()))
    return [server for server in jitsi_domains(config.jitsi_servers or ()) if server in allowed]


@dataclass(frozen=True)
class CallRefusal:
    code: str
    words: str
    host: str = ""


def call_refusal(config: NotesConfig, joined: Sequence[str], platform: Optional[str], connected: bool,
                 server: Optional[str]) -> Optional[CallRefusal]:
    """Why notes may not be taken of this call, or None when they may: a Jitsi Meet call the room is in, on a server (by the meeting
    frame's real origin) that is on both lists now."""
    if platform != "jitsi":
        return CallRefusal("call", NOT_JITSI.format(platform=PLATFORM_NAMES.get(platform or "", platform or "other")))
    if not connected:
        return CallRefusal("call_joining", NOT_IN_YET)
    if not server:
        return CallRefusal("call_server", NO_SERVER)
    if server not in servers_allowed(config, joined):
        return CallRefusal("call_server", NOT_LISTED.format(server=server), server)
    return None


class NotTold(Exception):
    """The call could not be told: Jitsi did not confirm the room's new name ("name") or the chat message ("chat"), or the room could
    not ask ("page"). Nothing is recorded then."""

    def __init__(self, what: str, words: str):
        super().__init__(words)
        self.what = what


class Call:
    """The call the room is in, as the notes see it: its platform, whether the room is in it, the server it is really on, and the
    telling. `provider` is the meeting's provider (a JitsiProvider has notes_server and tell_notes); `joined` the servers the room may
    join; `room` the name the call knew the room by at the join (Name in meetings, else the room's name: croom.core.config.name_in_meetings),
    which the notes add their words to and put back."""

    def __init__(self, platform: Optional[str], connected: bool, provider: Any, joined: Sequence[str], room: str, language: str = "en"):
        self.platform = platform
        self.connected = connected
        self._provider = provider
        self.joined = list(joined or ())
        self.room = room
        self.words = told(room, language)
        # the meeting the provider is in, held by identity: "this call" for a take of the server's lines that brought none (spec
        # 2026-12-08 notes from Jitsi's transcription, decision 7)
        self.meeting = getattr(provider, "current_meeting", None)

    # Spec 2026-12-08 (notes from Jitsi's transcription): the Jitsi server's own lines, through the provider

    def transcribed(self) -> bool:
        """Whether Jitsi says this call is transcribed by its server now."""
        reader = getattr(self._provider, "notes_transcribed", None)
        if self.platform != "jitsi" or reader is None:
            return False
        try:
            return reader() is True
        except Exception as e:  # noqa: BLE001 - a call that cannot say is taken as not transcribed
            logger.debug(f"Whether the Jitsi Meet call is transcribed could not be read: {e}")
            return False

    def person(self, endpoint: str) -> Optional[tuple]:
        """Who a line's id is, by the call's roster: (True, name) for the room, (False, name) for another person, None when unknown."""
        reader = getattr(self._provider, "notes_person", None)
        try:
            return reader(endpoint) if reader is not None else None
        except Exception:  # noqa: BLE001 - an id that cannot be named is "On the call" alone
            return None

    async def take_lines(self, sink) -> bool:
        """Have each final line of the server's transcription handed to `sink`; whether the page took the asking."""
        taker = getattr(self._provider, "notes_lines", None)
        if taker is None:
            return False
        try:
            return bool(await taker(sink))
        except Exception as e:  # noqa: BLE001 - a page that cannot be asked gives no lines
            logger.warning(f"The Jitsi Meet call's transcription could not be taken: {e}")
            return False

    async def drop_lines(self) -> None:
        """No more lines. Never raises."""
        taker = getattr(self._provider, "notes_lines", None)
        if taker is None:
            return
        try:
            await taker(None)
        except Exception as e:  # noqa: BLE001 - the call may be over already
            logger.info(f"The Jitsi Meet call's transcription could not be let go of: {e}")

    async def server(self) -> Optional[str]:
        """The server of the call, by the real origin of the meeting's frame, now; None when it cannot be told."""
        reader = getattr(self._provider, "notes_server", None)
        if self.platform != "jitsi" or reader is None:
            return None
        try:
            return await reader()
        except Exception as e:  # noqa: BLE001 - a call whose server cannot be read allows no notes
            logger.warning(f"The Jitsi Meet call's server could not be read: {e}")
            return None

    async def tell(self) -> None:
        """Tell the call before anything is recorded: NotTold when Jitsi did not confirm the name or the chat message (the name has
        then been put back)."""
        from croom.meeting.providers.jitsi import CHAT_NOT_CONFIRMED, NAME_NOT_CONFIRMED

        teller = getattr(self._provider, "tell_notes", None)
        if teller is None:
            raise NotTold("page", "The room cannot tell this call")
        try:
            await teller(True, self.words["name"], self.words["started"], self.words["back"], self.words["stopped"])
        except Exception as e:  # noqa: BLE001 - whatever it is, the call was not told, and nothing is recorded
            words = str(e)
            what = "name" if NAME_NOT_CONFIRMED in words else "chat" if CHAT_NOT_CONFIRMED in words else "page"
            raise NotTold(what, words) from None

    async def untell(self) -> None:
        """The name back, and the chat told the room has stopped. Never raises: what was not confirmed is said in the journal."""
        teller = getattr(self._provider, "tell_notes", None)
        if teller is None:
            return
        try:
            await teller(False, self.words["back"], self.words["stopped"], self.words["back"], "")
        except Exception as e:  # noqa: BLE001 - the call may be over already
            logger.info(f"The call was not told that the room stopped taking notes: {e}")
