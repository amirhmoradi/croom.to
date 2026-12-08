"""
The notes of a meeting held in the room, with no call (spec 2026-11-30 AI in the room, section 9, phase 2).

One meeting's notes at a time, in these states:

    ready      Meeting notes is on and both services are set: the table offers Take notes
    listening  pw-record writes the room's microphone into a folder in memory; the TV and the table say so
    paused     the same, with nothing written: "Notes paused"
    writing    stopped: the pieces go to the speech service, the words to the language model
    written    the notes are kept, encrypted, for whoever has the link (said on the table for two minutes)
    failed     there are no notes, and the table says why (for two minutes)

A room whose Meeting notes is off, or whose services are not both set, offers nothing ("offered" is false) and shows nothing new.

The link is made at the start and held in memory only until the notes are written, or until they cannot be: then the room drops it.
After that the room keeps no key; the file it keeps opens only with the link (croom.notes.store), and for notes that could not be
written it keeps, until their hours are over, a check of the key (never the key) so that the page can say there are none.

Three hours from the start the room stops and writes the notes. It stops and writes them too when the microphone stops by itself, when
the memory the recording is in is nearly full, and when the room joins a call. The folder is emptied at every stop, at every failure
and at every start of the room software.

Phase 3: notes of a call, on a Jitsi Meet server the organization runs (croom.notes.call). The call is told before anything is
recorded, in the room's name and in the chat, each confirmed by Jitsi, or nothing starts. Two streams then: the room's microphone ("In
the room") and what the room's speaker plays ("On the call"). Every stop puts the name back and tells the chat; leaving the call, the
call ending and the server taken off the list in Settings stop the notes and write them.

Spec 2026-12-08 (notes from Jitsi's transcription): with notes.jitsi_transcripts on, in such a call whose Jitsi server says it is
transcribing, the room takes that server's own lines instead (croom.notes.lines): nothing is recorded, nothing goes to the speech
service, and the card says which of the two ways a call will have before anyone taps. A take keeps its way once started. The server
stopping its transcription stops the notes and writes them; no line at all within three minutes of the telling stops them and writes
nothing, and the card offers the recording for the rest of that call.

Phase 4: the silence is cut out of each piece before it is sent (croom.notes.silence), and the notes may also be mailed to the
organizer of the booking under way when the person at the table ticks it (croom.notes.mail): the organizer is the caller's to find in
the calendar, is given at the start, and is held in memory with the notes in hand. The room's own copy is kept as before.

2026-12-08: the notes may also be sent to one destination the organization names (croom.notes.destination, spec 2026-12-08 notes to
your tools), a WebDAV folder or a signed webhook, when the person at the table ticks it: named on the card before anyone starts. The
mail and the destination are sent from one place, `_finished`, once the notes are saved and the recording folder is emptied: they
receive the text the room keeps, never sound and never the link.

The journal learns that notes started and stopped, how long, and which hosts the sound and the words went to: never a word of them and
never a link. Its lines come from JOURNAL_LOGGER, at INFO whatever the agent's level (croom.core.logs).
"""

import asyncio
import contextlib
import hmac
import logging
import time
from datetime import datetime
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, List, Optional, Tuple

from croom.core.config import NotesConfig
from croom.core.logs import NOTES_LOGGER
from croom.notes import destination as notes_send
from croom.notes import keys as notes_keys
from croom.notes import mail as notes_mail
from croom.notes import network
from croom.notes.call import Call, NotTold, call_refusal, servers_allowed
from croom.notes.lines import Lines
from croom.notes.pieces import MAX_PIECE_S, NotAWav, split
from croom.notes.providers import provider_class
from croom.notes.recorder import CannotRecord, Recorder, empty, free_bytes, memory_folder, spawn_process
from croom.notes.silence import Cutter, Measure
from croom.notes.store import NotesStore, key_check, name_of, new_link
from croom.notes.writing import IN_THE_ROOM, ON_THE_CALL, Failed, Tries, merged, transcribe, write

logger = logging.getLogger(__name__)
journal = logging.getLogger(NOTES_LOGGER)

LIMIT_S = 3 * 3600.0           # the longest a room takes notes
SHOWN_S = 120.0                # how long the table says the notes are written, or why there are none
TICK_S = 5.0                   # how often the limits are looked at while notes are taken
SWEEP_S = 60.0                 # how often the notes folder is looked at for notes whose hours are over
WHERE_KEPT_S = 30.0            # how long where the services are is believed before their names are resolved again
MEMORY_LEFT = 24 * 1024 * 1024  # the room stops and writes the notes when less than this is left for the recording (a piece and more)

READY, LISTENING, PAUSED, WRITING, WRITTEN, FAILED = "ready", "listening", "paused", "writing", "written", "failed"
TAKING = (LISTENING, PAUSED)

# Why notes stopped, by code (the table's catalog words them; the English is the journal's)
WHY = {
    "stopped": "someone stopped them at the table",
    "thrown": "someone stopped them at the table and threw the recording away",
    "limit": "three hours, the longest a room takes notes, were over",
    "call": "the room joined a call",
    "laptop": "the room's camera, microphone and speaker went to the laptop",
    "microphone": "the microphone stopped recording",
    "memory": "the memory the recording is kept in was nearly full",
    "software": "the room software stopped",
    # Phase 3: notes of a call
    "left": "the room left the call",
    "ended": "the call ended, or the room was taken out of it",
    "speaker": "the recording of the call stopped",
    "settings": "the call's server is no longer one whose calls the room may take notes of",
    # Spec 2026-12-08: a take of the Jitsi server's own transcription
    "untranscribed": "the Jitsi server stopped transcribing the call",
    "no_lines": "no words came from the server's transcription in 3 minutes",
}

# Phase 3: a call that could not be told has no notes, and nothing of it was recorded (decision 6)
NOT_TOLD = {
    "name": "The call could not be told, so nothing was recorded: Jitsi did not confirm the room's new name",
    "chat": "The call could not be told, so nothing was recorded: Jitsi did not confirm the chat message",
    "page": "The call could not be told, so nothing was recorded: the meeting's page did not answer",
}

NOT_OFFERED = "Meeting notes is not switched on in Settings, or its services are not both set"
ALREADY = "The room is already taking notes"
STILL_WRITING = "The room is still writing the last meeting's notes"
# Spec 2026-12-08: the card showed one way (the Jitsi server's lines, recording nothing, or the recording) and the call has changed since
WAY_CHANGED = "How the room would take these notes changed since the card opened, so nothing started: read the card again"
# Phase 4: the notes by mail
MAIL_OFF = "Mailing the notes is not switched on in Settings, or it has no relay or sender's address"
NO_ORGANIZER = "No booking under way names an organizer, so the notes cannot be mailed"
# 2026-12-08: the notes sent to the organization's own tools
SEND_OFF = "Sending the notes elsewhere is not set up in Settings"


class NotesRefused(Exception):
    """Why notes do not start, in words, with a code for the table's catalog."""

    def __init__(self, words: str, code: str = "refused", host: str = ""):
        super().__init__(words)
        self.code = code
        self.host = host


def offered(config: NotesConfig) -> bool:
    """Whether a room with this config offers Take notes: switched on, and both services have an address and a model."""
    return bool(config.enabled and config.speech_address.strip() and config.speech_model.strip()
                and config.text_address.strip() and config.text_model.strip())


def _clock_time(epoch: float) -> str:
    return datetime.fromtimestamp(epoch).astimezone().isoformat(timespec="seconds")


class RoomNotes:
    """The room's meeting notes.

    Args:
        config: what Settings has saved now (a NotesConfig), asked at each card and each start.
        store: the notes folder (croom.notes.store.NotesStore).
        keys: reads the services' key file (croom.notes.keys.read).
        resolver: what a service's name resolves to (croom.notes.network.resolve unless a test gives its own).
        spawn: starts pw-record (croom.notes.recorder.spawn_process unless a test gives a fake).
        folder: the folder in memory the recording goes to (croom.notes.recorder.memory_folder: CannotRecord when there is none).
        clock: seconds since the epoch (time.time unless a test holds its own); sleep: the waits between tries (asyncio.sleep).
        max_piece_s: the longest piece (ten minutes; a test gives seconds).
    """

    def __init__(self, config: Callable[[], NotesConfig], store: NotesStore, keys: Callable[[str], Dict[str, str]] = notes_keys.read,
                 resolver: network.Resolver = network.resolve, spawn=spawn_process,
                 folder: Callable[[], Path] = memory_folder, clock: Callable[[], float] = time.time,
                 sleep: Callable[[float], Awaitable[Any]] = asyncio.sleep, max_piece_s: float = MAX_PIECE_S,
                 free: Callable[[Path], Optional[int]] = free_bytes, measure: Optional[Measure] = None,
                 mailer: Optional[notes_mail.Mailer] = None, room: str = "", language: str = "en",
                 sender: Optional[notes_send.Sender] = None):
        self._config = config
        self.store = store
        self._keys = keys
        self._resolver = resolver
        self._spawn = spawn
        self._folder_of = folder
        self._clock = clock
        self._sleep = sleep
        self._max_piece_s = max_piece_s
        self._free = free
        self._measure = measure or Measure()                # Silero VAD, loaded at its first use (phase 4)
        self._mailer = mailer or notes_mail.Mailer(resolver=resolver)
        self._room, self._language = room, language
        self._mail_to: Optional[str] = None                 # the organizer to mail the notes in hand to, when that was ticked
        self._mailing: Optional[asyncio.Task] = None
        self._mailed: Dict[str, Tuple[str, str, str, float]] = {}   # file name -> (state, code, relay host, until): for the notes page
        self._relay_cache: Optional[Tuple[float, Tuple[str, str, bool], Any]] = None
        self._sender = sender or notes_send.Sender(resolver=resolver)   # 2026-12-08: the notes sent to the organization's own tools
        self._send_to = False                               # whether the notes in hand go to the destination too, as ticked
        self._sending: Optional[asyncio.Task] = None
        self._sent: Dict[str, Tuple[str, str, str, float]] = {}     # file name -> (state, code, host, until): for the notes page
        self._send_cache: Optional[Tuple[float, Tuple[str, bool], Any]] = None
        self.state = READY
        self._taking: Optional[NotesConfig] = None          # the settings the notes in hand were started with
        self._link: Optional[Tuple[str, str]] = None        # (id, key), in memory only, until the notes are written
        self._recorder: Optional[Recorder] = None
        self._call: Optional[Call] = None                   # the call the notes in hand are of (phase 3), told at the start
        self._call_server: Optional[str] = None             # its server, as the browser had it at the start
        self._call_recorder: Optional[Recorder] = None      # what the room's speaker plays, in that call
        self._lines: Optional[Lines] = None                 # or the Jitsi server's own lines, in that call (spec 2026-12-08)
        self._no_lines_meeting: Any = None                  # the call in which the server's lines never came: recorded instead
        self._folder: Optional[Path] = None
        self._take_starts: List[float] = []
        self._started_at: Optional[float] = None
        self._listened_s = 0.0
        self._listening_since: Optional[float] = None
        self._where: Dict[str, str] = {}
        self._outcome: Dict[str, Any] = {}                  # what the table says after a stop: {"why", "code", "words", "until"}
        self._shown_until = 0.0
        self._failed: Dict[str, Tuple[str, str, float]] = {}   # file name -> (key check, code, until): notes that could not be written
        self._writing: Optional[asyncio.Task] = None
        self._loop: Optional[asyncio.Task] = None
        self._lock = asyncio.Lock()
        self._where_cache: Optional[Tuple[float, Tuple[str, str, str, str, bool], Dict[str, Any]]] = None

    # ------------------------------------------------------------------
    # What the screens are told
    # ------------------------------------------------------------------

    def settings(self) -> NotesConfig:
        try:
            config = self._config()
        except Exception as e:  # noqa: BLE001 - a config that cannot be read offers nothing
            logger.debug(f"Meeting notes' settings could not be read: {e}")
            return NotesConfig()
        return config if isinstance(config, NotesConfig) else NotesConfig()

    def offered(self) -> bool:
        return self.state not in (READY,) or offered(self.settings())

    @property
    def taking(self) -> bool:
        return self.state in TAKING

    @property
    def of_call(self) -> bool:
        """Whether the notes being taken are of a call (phase 3), rather than of a meeting held in the room."""
        return self.state in TAKING and self._call is not None

    def status(self) -> Optional[Dict[str, bool]]:
        """What /api/status carries of the notes, and nothing else: whether they are being taken, and whether paused. None (no key at
        all) in a room that offers no notes."""
        if not self.offered():
            return None
        return {"on": self.taking, "paused": self.state == PAUSED}

    async def _destinations(self, config: NotesConfig) -> Dict[str, Any]:
        """Where each service is ({"speech": Destination, "text": Destination}), resolved off the loop and kept WHERE_KEPT_S."""
        key = (config.speech_address, config.text_address, config.speech_kind, config.text_kind, config.allow_outside)
        now = time.monotonic()
        if self._where_cache is not None and self._where_cache[1] == key and now - self._where_cache[0] < WHERE_KEPT_S:
            return self._where_cache[2]
        found: Dict[str, Any] = {}
        for role, address in (("speech", config.speech_address), ("text", config.text_address)):
            try:
                found[role] = await asyncio.to_thread(network.where, address, self._resolver)
            except ValueError:
                found[role] = None
        self._where_cache = (now, key, found)
        return found

    def _refusal(self, config: NotesConfig, found: Dict[str, Any], keys: Dict[str, str]) -> Optional[NotesRefused]:
        """Why notes may not start with these services: an address that is not one, one outside this network while that is not
        allowed (or with http://), a name not found, a key that a service needs and the room does not have."""
        for role, label, kind in (("speech", "speech service", config.speech_kind), ("text", "language model", config.text_kind)):
            destination = found.get(role)
            if destination is None:
                return NotesRefused(f"The {label}'s address is not one: check it in Settings", "address")
            refused = network.refusal(destination, config.allow_outside)
            if refused:
                code = "not_found" if destination.on_network is None else "not_https" if not destination.https else "outside"
                return NotesRefused(refused, code, destination.host)
            try:
                needs = provider_class(kind)(getattr(config, f"{role}_address"), "", None).needs()
            except KeyError:
                return NotesRefused(f"The {label} is of a kind this room does not know: choose one in Settings", "address")
            if role not in needs:
                return NotesRefused(f"The {label} cannot do this: choose another kind in Settings", "address")
            if needs[role].get("key") == "required" and not keys.get(role):
                return NotesRefused(f"The {label} needs a key: save it in Settings", "no_key")
        return None

    async def _relay(self, config: NotesConfig) -> network.Destination:
        """Where the mail relay is, resolved off the loop and kept WHERE_KEPT_S."""
        key = (notes_mail.host_of(config.mail_host), config.mail_security, config.allow_outside)
        now = time.monotonic()
        if self._relay_cache is not None and self._relay_cache[1] == key and now - self._relay_cache[0] < WHERE_KEPT_S:
            return self._relay_cache[2]
        found = await asyncio.to_thread(notes_mail.place, key[0], config.mail_security, self._resolver)
        self._relay_cache = (now, key, found)
        return found

    async def _mail_card(self, config: NotesConfig, organizer: Optional[str]) -> Optional[Dict[str, Any]]:
        """What the card says of the mail (phase 4): None when mail is not switched on. Ready: whether it may be ticked, to whom and
        through which relay; while the notes are taken and written: that it was asked for, and to whom. The caller takes the address
        away from every screen but the allowed table screen over HTTPS."""
        if self.state in (LISTENING, PAUSED, WRITING):
            if self._mail_to is None:
                return None
            relay = await self._relay(config)
            return {"asked": True, "organizer": self._mail_to, "relay": relay.words, "host": relay.host,
                    "clear": config.mail_security == "none"}
        if self.state != READY or not notes_mail.offered(config):
            return None
        relay = await self._relay(config)
        refused = notes_mail.refusal(relay, config.mail_security, config.allow_outside)
        organizer = notes_mail.address(organizer)
        return {"offered": organizer is not None and refused is None, "organizer": organizer or "", "relay": relay.words,
                "host": relay.host, "clear": config.mail_security == "none",
                "refused": {"code": refused.code, "host": refused.host, "words": refused.words} if refused else None,
                "why": None if organizer else "no_organizer"}

    async def _send_place(self, config: NotesConfig) -> Optional[network.Destination]:
        """Where the notes' destination is, resolved off the loop and kept WHERE_KEPT_S; None for an address that is not one."""
        address = notes_send.parse(config.send_address)
        if address is None:
            return None
        key = (config.send_address, config.allow_outside)
        now = time.monotonic()
        if self._send_cache is not None and self._send_cache[1] == key and now - self._send_cache[0] < WHERE_KEPT_S:
            return self._send_cache[2]
        found = await asyncio.to_thread(notes_send.place, address, self._resolver)
        self._send_cache = (now, key, found)
        return found

    def _send_refusal(self, config: NotesConfig, place: Optional[network.Destination], keys: Dict[str, str]) -> Optional[NotesRefused]:
        """Why the notes may not be sent to the destination: not set up, no password or secret, or a place the rule refuses."""
        if not notes_send.offered(config) or place is None:
            return NotesRefused(SEND_OFF, "send_off")
        if notes_send.secret_problem(config.send_kind, keys.get("send", "")):
            return NotesRefused(notes_send.words_of("no_secret", place.host), "send_no_secret", place.host)
        refused = notes_send.refusal(place, config.allow_outside)
        if refused is not None:
            return NotesRefused(refused.words, refused.code, refused.host)
        return None

    async def _send_card(self, config: NotesConfig) -> Optional[Dict[str, Any]]:
        """What the card says of the destination: None when none is chosen. Ready: whether it may be ticked, named in the
        administrator's words and by its host in the room's; while the notes are taken and written: that it was asked for. Nothing in
        it is anyone's personal data: every screen that shows the card shows it."""
        if not notes_send.offered(config):
            return None
        place = await self._send_place(config)
        if place is None:
            return None
        named = {"name": notes_send.name_of(config), "host": place.host, "on_network": place.on_network, "clear": not place.https,
                 "kind": config.send_kind}
        if self.state in (LISTENING, PAUSED, WRITING):
            return {"asked": True, **named} if self._send_to else None
        if self.state != READY:
            return None
        keys = await asyncio.to_thread(self._keys, config.credentials_path)
        refused = self._send_refusal(config, place, keys)
        return {"offered": refused is None, **named,
                "refused": {"code": refused.code, "host": refused.host, "words": str(refused)} if refused else None}

    async def card(self, call: Optional[Call] = None, organizer: Optional[str] = None) -> Dict[str, Any]:
        """What the table's card shows (GET /api/notes): never the link (the caller adds the code for the allowed table screen). `call`
        is the call the room is in, when it is in one: the card then says whether notes may be taken of it, and the name it would
        have (phase 3). `organizer` is the address of the organizer of the booking under way, when there is one (phase 4)."""
        config = self._taking or self.settings()
        answer: Dict[str, Any] = {"offered": self.offered(), "state": self.state if self.offered() else "off"}
        if not answer["offered"]:
            return answer
        if self.state in (WRITTEN, FAILED) and self._clock() >= self._shown_until:
            self.state, self._outcome = READY, {}
            answer["state"] = READY
        found = await self._destinations(config)
        answer.update({
            "where": {role: (found[role].words if found.get(role) is not None else "") for role in ("speech", "text")},
            "hosts": {role: (found[role].host if found.get(role) is not None else "") for role in ("speech", "text")},
            "outside": {role: (found[role].on_network is False if found.get(role) is not None else False) for role in ("speech", "text")},
            "keep_hours": config.keep_hours, "keep_words": config.keep_words,
            "started_at": _clock_time(self._started_at) if self._started_at is not None and self.state in TAKING else None,
            "ends_at": _clock_time(self._started_at + LIMIT_S) if self._started_at is not None and self.state in TAKING else None,
            "outcome": dict(self._outcome) if self._outcome else None,
            "refused": None,
            "call": None,
            "mail": await self._mail_card(config, organizer),
            "send": await self._send_card(config),
        })
        if self.state in TAKING and self._call is not None:
            answer["call"] = {"allowed": True, "server": self._call_server or "", "name": self._call.words["name"],
                              "way": "lines" if self._lines is not None else "recording"}
        if self.state == READY:
            refusal = None
            lines = False
            if call is not None:
                server = await call.server()
                refused = call_refusal(config, call.joined, call.platform, call.connected, server)
                lines = refused is None and self._takes_lines(config, call)
                answer["call"] = {"allowed": refused is None, "server": server or "", "name": call.words["name"],
                                  "way": "lines" if lines else "recording"}
                if refused is not None:
                    refusal = NotesRefused(refused.words, refused.code, refused.host)
            keys = await asyncio.to_thread(self._keys, config.credentials_path)
            refusal = refusal or self._refusal(config, found, keys)
            if refusal is None and not lines:                # the server's lines need no folder: nothing is recorded
                try:
                    await asyncio.to_thread(self._folder_of)
                except CannotRecord as e:
                    refusal = NotesRefused(str(e), "memory")
            if refusal is not None:
                answer["refused"] = {"code": refusal.code, "host": refusal.host, "words": str(refusal)}
        return answer

    def _takes_lines(self, config: NotesConfig, call: Optional[Call]) -> bool:
        """Whether notes of this call would be taken from its Jitsi server's own transcription (spec 2026-12-08, section 4 point 2):
        switched on, Jitsi says the call is transcribed, and this is not a call in which the server's lines never came."""
        if call is None or not config.jitsi_transcripts:
            return False
        if self._no_lines_meeting is not None and call.meeting is self._no_lines_meeting:
            return False
        return call.transcribed()

    def link_path(self) -> Optional[str]:
        """The notes page's path for the notes in hand (/notes/<id>/<key>), while they are taken and written; None otherwise. The
        caller gives it to the allowed table screen only."""
        if self._link is None or self.state not in (LISTENING, PAUSED, WRITING):
            return None
        return f"/notes/{self._link[0]}/{self._link[1]}"

    # ------------------------------------------------------------------
    # Start, pause, stop
    # ------------------------------------------------------------------

    async def start(self, call: Optional[Call] = None, mail_to: Optional[str] = None, send: bool = False,
                    way: Optional[str] = None) -> None:
        """Take notes: NotesRefused, in words, when they cannot start (nothing is recorded then).

        In a call (`call`, phase 3), only one the rule of croom.notes.call allows, by the server the call is really on now; and the
        call is told first, in the room's name and in the chat. Not a second of sound is recorded before Jitsi has confirmed both: a
        call that could not be told is refused, with its name put back. Then two streams: the room's microphone, and what the room's
        speaker plays.

        `mail_to` (phase 4): the organizer of the booking under way, when the person at the table ticked that the notes be mailed to
        them too. Refused, before anything is recorded, when mail is not switched on, the address is not one, or the relay is refused.

        `send` (2026-12-08): the person at the table ticked that the notes be sent to the destination Settings names too. Refused,
        before anything is recorded, when none is set up, the room has no password or secret for it, or its place is refused.

        `way` (spec 2026-12-08): the way the card showed for this call ("lines" or "recording"), sent with the tap. When the room would
        now take the other way (Jitsi's word that the server transcribes changed in between), nothing starts: "way_changed", and the
        card shows the new way first. A person who read "the room records nothing" is never recorded."""
        async with self._lock:
            if self.state in TAKING:
                raise NotesRefused(ALREADY, "already")
            if self.state == WRITING:
                raise NotesRefused(STILL_WRITING, "writing")
            config = self.settings()
            if not offered(config):
                raise NotesRefused(NOT_OFFERED, "off")
            self._where_cache = None
            found = await self._destinations(config)
            keys = await asyncio.to_thread(self._keys, config.credentials_path)
            refusal = self._refusal(config, found, keys)
            if refusal is not None:
                raise refusal
            takes_lines = self._takes_lines(config, call)     # the way is chosen now, and kept for the whole take
            if call is not None and way in ("lines", "recording") and (way == "lines") != takes_lines:
                journal.info("Meeting notes did not start: the way the card showed (the Jitsi server's transcription, or the "
                             "recording) no longer held, and nothing was recorded")
                raise NotesRefused(WAY_CHANGED, "way_changed")
            folder = None
            if not takes_lines:
                try:
                    folder = await asyncio.to_thread(self._folder_of)
                except CannotRecord as e:
                    raise NotesRefused(str(e), "memory") from None
            relay = None
            if mail_to is not None:
                if not notes_mail.offered(config):
                    raise NotesRefused(MAIL_OFF, "mail_off")
                if notes_mail.address(mail_to) is None:
                    raise NotesRefused(NO_ORGANIZER, "mail_no_organizer")
                self._relay_cache = None
                relay = await self._relay(config)
                refused = notes_mail.refusal(relay, config.mail_security, config.allow_outside)
                if refused is not None:
                    raise NotesRefused(refused.words, "mail_" + refused.code, refused.host)
            send_place = None
            if send:
                self._send_cache = None
                send_place = await self._send_place(config)
                refused = self._send_refusal(config, send_place, keys)
                if refused is not None:
                    raise refused
            server = None
            if call is not None:
                server = await call.server()            # by the meeting frame's real origin, now
                refused = call_refusal(config, call.joined, call.platform, call.connected, server)
                if refused is not None:
                    raise NotesRefused(refused.words, refused.code, refused.host)
            if takes_lines:
                await self._start_lines(config, call, server, found, relay, mail_to, send_place)
                return
            await asyncio.to_thread(empty, folder)
            recorder = Recorder(folder, self._spawn)
            call_recorder = Recorder(folder, self._spawn, capture_sink=True) if call is not None else None
            if call is not None:
                try:
                    await call.tell()                   # before a second of sound is kept (decision 6)
                except NotTold as e:
                    journal.info(f"Meeting notes did not start in the Jitsi Meet call on {server}: the call could not be told "
                                 f"({e}), and nothing was recorded")
                    raise NotesRefused(NOT_TOLD.get(e.what, NOT_TOLD["page"]), f"not_told_{e.what}") from None
            now = self._clock()
            try:
                await recorder.start_take()
                if call_recorder is not None:
                    await call_recorder.start_take()
            except CannotRecord as e:
                await recorder.end_take()
                if call_recorder is not None:
                    await call_recorder.end_take()
                await asyncio.to_thread(empty, folder)
                if call is not None:
                    await call.untell()
                raise NotesRefused(str(e), "memory") from None
            self._folder, self._recorder, self._taking = folder, recorder, config
            self._call, self._call_server, self._call_recorder = call, server, call_recorder
            self._link = new_link()
            self._started_at, self._listening_since, self._listened_s = now, now, 0.0
            self._take_starts = [0.0]
            self._where = {role: found[role].words for role in ("speech", "text")}
            self._outcome, self.state = {}, LISTENING
            self._mail_to = notes_mail.address(mail_to) if relay is not None else None
            self._send_to = send_place is not None
            mailed = f"; the notes will also be mailed to the booking's organizer through {relay.host}" if relay is not None else ""
            if send_place is not None:
                mailed += f"; the notes will also be sent to {send_place.host}"
            if call is not None:
                journal.info(f"Meeting notes started in the Jitsi Meet call on {server}, told in the room's name and in the chat: the "
                             f"sound of the room and of the call will go to {self._where['speech']}, the words to {self._where['text']}{mailed}")
            else:
                journal.info(f"Meeting notes started: the sound will go to {self._where['speech']}, the words to {self._where['text']}{mailed}")

    async def _start_lines(self, config: NotesConfig, call: Call, server: Optional[str], found: Dict[str, Any], relay: Any,
                           mail_to: Optional[str], send_place: Any = None) -> None:
        """Start a take of the Jitsi server's own lines (spec 2026-12-08): the page is asked for the lines first, so that a line said
        while the call is told is counted and not kept; then the call is told exactly as for a recording. Nothing is recorded."""
        lines = Lines(call.person, self._clock)
        if not await call.take_lines(lines):
            raise NotesRefused(NOT_TOLD["page"], "not_told_page")
        try:
            await call.tell()
        except NotTold as e:
            await call.drop_lines()
            journal.info(f"Meeting notes did not start in the Jitsi Meet call on {server}: the call could not be told ({e}), and "
                         "nothing was kept")
            raise NotesRefused(NOT_TOLD.get(e.what, NOT_TOLD["page"]), f"not_told_{e.what}") from None
        now = self._clock()
        lines.begin(now)
        self._folder, self._recorder, self._taking, self._lines = None, None, config, lines
        self._call, self._call_server, self._call_recorder = call, server, None
        self._link = new_link()
        self._started_at, self._listening_since, self._listened_s = now, now, 0.0
        self._take_starts = [0.0]
        self._where = {role: found[role].words for role in ("speech", "text")}
        self._outcome, self.state = {}, LISTENING
        self._mail_to = notes_mail.address(mail_to) if relay is not None else None
        self._send_to = send_place is not None
        mailed = f"; the notes will also be mailed to the booking's organizer through {relay.host}" if relay is not None else ""
        if send_place is not None:
            mailed += f"; the notes will also be sent to {send_place.host}"
        journal.info(f"Meeting notes started in the Jitsi Meet call on {server}, told in the room's name and in the chat: the words "
                     f"will come from {server}'s own transcription, and the room records nothing; the words will go to "
                     f"{self._where['text']}{mailed}")

    async def pause(self, paused: bool) -> None:
        """Pause (nothing is written while paused) or go on. Nothing when notes are not being taken."""
        async with self._lock:
            if self.state not in TAKING or (self._recorder is None and self._lines is None):
                return
            if paused and self.state == LISTENING:
                if self._lines is not None:
                    self._lines.paused = True          # the server goes on transcribing; the room keeps nothing (spec 2026-12-08)
                if self._recorder is not None:
                    await self._recorder.end_take()
                if self._call_recorder is not None:
                    await self._call_recorder.end_take()
                self._listened_s += self._clock() - (self._listening_since or self._clock())
                self._listening_since = None
                self.state = PAUSED
                journal.info("Meeting notes paused")
            elif not paused and self.state == PAUSED:
                if self._call is not None:
                    # The call is still the one that was told, on a server whose calls may have notes: else the notes stop here
                    server = await self._call.server()
                    refused = call_refusal(self.settings(), self._call.joined, self._call.platform, True, server)
                    if refused is not None or server != self._call_server:
                        journal.info(f"Meeting notes could not go on: {refused.words if refused else 'the call is not the one told'}")
                        await self._stop(True, "settings")
                        return
                try:
                    if self._recorder is not None:
                        await self._recorder.start_take()
                    if self._call_recorder is not None:
                        await self._call_recorder.start_take()
                    if self._lines is not None:
                        self._lines.paused = False
                except CannotRecord as e:
                    journal.info(f"Meeting notes could not go on: {e}")
                    await self._stop(True, "microphone")
                    return
                self._take_starts.append(self._clock() - (self._started_at or self._clock()))
                self._listening_since = self._clock()
                self.state = LISTENING
                journal.info("Meeting notes go on")

    async def stop(self, write: bool, why: str = "") -> bool:
        """Stop and write the notes (write), or stop and throw the recording away. `why` is a code of WHY. Whether notes were
        being taken."""
        async with self._lock:
            return await self._stop(write, why or ("stopped" if write else "thrown"))

    async def _stop(self, write: bool, why: str) -> bool:
        if self.state not in TAKING or (self._recorder is None and self._lines is None):
            return False
        recorder, call_recorder, config, call, lines = self._recorder, self._call_recorder, self._taking, self._call, self._lines
        if recorder is not None:
            await recorder.end_take()
        if call_recorder is not None:
            await call_recorder.end_take()
        now = self._clock()
        if self._listening_since is not None:
            self._listened_s += now - self._listening_since
        minutes = max(0, round((now - (self._started_at or now)) / 60))
        self._recorder, self._call_recorder, self._listening_since = None, None, None
        if call is not None:
            if lines is not None:
                await call.drop_lines()
            await call.untell()                         # the name back, and the chat told: whichever way the notes stopped
            self._call = None
        streams = [(IN_THE_ROOM, list(zip(recorder.takes, self._take_starts)))] if recorder is not None else []
        if call_recorder is not None:
            streams.append((ON_THE_CALL, list(zip(call_recorder.takes, self._take_starts))))
        if not write:
            server = self._call_server or ""
            await asyncio.to_thread(empty, self._folder)
            if lines is not None:
                lines.forget()
            self._forget()
            self.state = READY
            self._outcome = ({"why": why, "code": "no_lines", "server": server} if why == "no_lines"
                             else {"why": why, "code": "thrown"})
            self._shown_until = now + SHOWN_S
            if why == "no_lines":
                journal.info(f"Meeting notes stopped after {minutes} minutes because no words came from {server}'s transcription in "
                             "3 minutes: the server may not be sending its lines to the people in the call. Nothing was kept, and "
                             "no notes are written")
            elif lines is not None:
                journal.info(f"Meeting notes stopped after {minutes} minutes because {WHY.get(why, why)}: the lines kept were "
                             "thrown away, and no notes are written")
            else:
                journal.info(f"Meeting notes stopped after {minutes} minutes because {WHY.get(why, why)}: the recording was "
                             "deleted, and no notes are written")
            return True
        self.state = WRITING
        self._outcome = {"why": why, "code": "writing"}
        if lines is not None:
            self._outcome["from"] = self._call_server or ""
        journal.info(f"Meeting notes stopped after {minutes} minutes because {WHY.get(why, why)}: the notes are being written")
        self._writing = asyncio.create_task(self._write(config, streams, minutes, why, lines))
        return True

    def _forget(self) -> None:
        """Let go of the notes in hand: the link (and with it the key), the recorders, the call, the folder's name."""
        self._link = None
        self._mail_to = None
        self._send_to = False
        self._recorder = None
        self._call_recorder = None
        self._lines = None
        self._call = None
        self._call_server = None
        self._taking = None
        self._take_starts = []
        self._started_at = None

    async def _write(self, config: NotesConfig, streams: List[Tuple[str, List[Tuple[Path, float]]]], minutes: int, why: str,
                     lines: Optional[Lines] = None) -> None:
        link = self._link
        folder = self._folder
        hosts = dict(self._where)
        mail_to, send_to = self._mail_to, self._send_to
        server = self._call_server or ""                 # captured now: _forget() runs before _finished
        kept: Optional[Tuple[Dict[str, str], Dict[str, Any], float, str]] = None
        try:
            found = await self._destinations(config)
            keys = await asyncio.to_thread(self._keys, config.credentials_path)
            refusal = self._refusal(config, found, keys)
            if refusal is not None:                           # the rule again, before anything is sent
                raise Failed(("refused", f"{refusal} There are no notes, and the recording was deleted"))
            tries = Tries(clock=self._clock, sleep=self._sleep)
            speech = provider_class(config.speech_kind)(config.speech_address, config.speech_model, keys.get("speech"))
            language = None if config.language in ("", "any") else config.language
            heard = [list(lines.kept)] if lines is not None else []     # the Jitsi server's lines are the words: no sound to send
            silent: List[Dict[str, Any]] = []
            cutter = Cutter(self._measure) if config.cut_silence and lines is None else None   # phase 4: the silence cut out
            for where, takes in streams:                      # each stream's words keep their mark: "In the room", "On the call"
                pieces = []
                for path, start_s in takes:
                    try:
                        pieces += await asyncio.to_thread(split, path, start_s, self._max_piece_s)
                    except (NotAWav, OSError) as e:
                        logger.warning(f"A take of the recording could not be read ({e}): it is left out")
                        path.unlink(missing_ok=True)
                heard.append(await transcribe(pieces, speech, language, tries, where, cut=cutter, silent=silent))
            if cutter is not None:
                if cutter.failed:
                    journal.info(f"The silence was not cut out of the recording: {cutter.failed}; it was sent whole")
                journal.info(f"Of {round(cutter.recorded_s)} seconds recorded, {round(cutter.sent_s)} were sent to the speech service "
                             f"once the silence was cut out (the cutting took {cutter.took_s:.1f} seconds)")
            words = merged(*heard)
            text = provider_class(config.text_kind)(config.text_address, config.text_model, keys.get("text"),
                                                    config.text_timeout_seconds)    # the speech service keeps 180 seconds a piece
            notes = await write(words, text, tries, from_server=lines is not None)
            delete_at = self._clock() + max(1, min(168, int(config.keep_hours))) * 3600
            content = {"notes": notes,
                       "words": [{k: w[k] for k in ("at", "where", "who", "text") if k in w} for w in words] if config.keep_words else [],
                       "written_at": _clock_time(self._clock()), "minutes": minutes,
                       "silent": [{k: s[k] for k in ("at", "until", "where")} for s in sorted(silent, key=lambda s: s["start_s"])]}
            if lines is not None:
                content["transcribed_by"] = server            # the notes page and the mail name where the words came from
            await asyncio.to_thread(self.store.save, link[0], link[1], content, delete_at)
            self.state = WRITTEN
            self._outcome = {"why": why, "code": "written", "until": _clock_time(delete_at)}
            kept = (keys, content, delete_at, name_of(link[0]))     # mail and destination go out from _finished, once each
            until = f"{datetime.fromtimestamp(delete_at).astimezone():%Y-%m-%d %H:%M}"
            if lines is not None:
                journal.info(f"Meeting notes written from {minutes} minutes of the Jitsi Meet call on {server}, from "
                             f"{len(lines.kept)} lines of {server}'s transcription ({lines.counts()}): no sound was recorded or "
                             f"sent, the words went to {hosts.get('text')}; they are kept until {until}")
            else:
                of = "the room and the call" if len(streams) > 1 else "the room"
                journal.info(f"Meeting notes written from {minutes} minutes of {of}: the sound went to {hosts.get('speech')} in "
                             f"{tries.pieces_sent} pieces, the words to {hosts.get('text')}; they are kept until {until}")
        except asyncio.CancelledError:
            raise
        except Failed as e:
            self._failed_link(link, e.code, config)
            self.state = FAILED
            self._outcome = {"why": why, "code": e.code, "words": str(e)}
            journal.info(f"Meeting notes could not be written ({e.code}): {e}")
        except Exception as e:  # noqa: BLE001 - whatever it is, the meeting has no notes and the recording goes
            self._failed_link(link, "error", config)
            self.state = FAILED
            self._outcome = {"why": why, "code": "error", "words": "The notes could not be written: the room had a problem of its own"}
            logger.exception(f"Meeting notes could not be written: {type(e).__name__}")
            journal.info("Meeting notes could not be written: the room had a problem of its own (see the log)")
        finally:
            await asyncio.to_thread(empty, folder)
            self._forget()
            self._shown_until = self._clock() + SHOWN_S
        if kept is not None:
            self._finished(config, *kept, mail_to, send_to)

    def _finished(self, config: NotesConfig, keys: Dict[str, str], content: Dict[str, Any], delete_at: float, name: str,
                  mail_to: Optional[str], send_to: bool) -> None:
        """The one place the notes leave the room by a path a person ticked: once they are saved in the room's own copy and the
        recording folder is emptied. Each copy gets the content the store saved, which holds no sound and never the link."""
        if mail_to is not None:                           # phase 4: a copy by mail, in addition to the room's own
            self._mail(config, keys.get("mail", ""), mail_to, content, delete_at, name)
        if send_to:                                       # 2026-12-08: a copy to the organization's own tools
            self._send(config, keys.get("send", ""), content, delete_at, name)

    def _send(self, config: NotesConfig, secret: str, content: Dict[str, Any], delete_at: float, name: str) -> None:
        """Send the notes just kept to the destination, in a task of its own with its tries: what the table and the notes page say of
        it is kept by the file's name until the notes' hours are over. The notes leave memory when it is over."""
        address = notes_send.parse(config.send_address)
        host = address.host if address else ""
        outcome = self._outcome
        outcome["send"] = {"state": "sending", "code": "", "host": host, "name": notes_send.name_of(config)}
        self._sent[name] = ("sending", "", host, delete_at)
        item = notes_send.payload(config.send_kind, room=self._room, notes=content["notes"], words=content["words"],
                                  silent=content["silent"], delete_at=delete_at, written_at=self._clock(), language=self._language,
                                  transcribed_by=content.get("transcribed_by", ""))   # spec 2026-12-08: the server's own lines

        async def send() -> None:
            sent, code, _ = await self._sender.deliver(item, config, secret)
            state = "sent" if sent else "failed"
            self._sent[name] = (state, "" if sent else code, host, delete_at)
            outcome["send"] = {**outcome["send"], "state": state, "code": "" if sent else code}
            if code == "sent_taken":
                journal.info(f"The notes were taken by {host}: a file of their name was there after a try whose answer was lost, and "
                             "it is counted as the room's own")
            elif sent:
                journal.info(f"The notes were sent to {host}")
            else:
                journal.info(f"The notes could not be sent to {host} ({code}): {notes_send.words_of(code, host)}")

        self._sending = asyncio.create_task(send())

    def _mail(self, config: NotesConfig, password: str, mail_to: str, content: Dict[str, Any], delete_at: float, name: str) -> None:
        """Mail the notes just kept to the organizer, in a task of its own with its tries: what the table and the notes page say of it
        is kept by the file's name until the notes' hours are over (never the address). The notes leave memory when it is over."""
        host = notes_mail.host_of(config.mail_host)
        outcome = self._outcome
        outcome["mail"] = {"state": "sending", "code": "", "host": host}
        self._mailed[name] = ("sending", "", host, delete_at)
        try:
            message = notes_mail.compose(room=self._room, sender=config.mail_from, organizer=mail_to, notes=content["notes"],
                                         words=content["words"], silent=content["silent"], delete_at=delete_at,
                                         written_at=self._clock(), language=self._language,
                                         transcribed_by=content.get("transcribed_by", ""))
        except ValueError:
            message = None

        async def send() -> None:
            if message is None:
                sent, code = False, "error"
            else:
                sent, code, _ = await self._mailer.deliver(message, config, password)
            state = "sent" if sent else "failed"
            self._mailed[name] = (state, "" if sent else code, host, delete_at)
            outcome["mail"] = {"state": state, "code": "" if sent else code, "host": host}
            if sent:
                journal.info(f"The notes were mailed to the booking's organizer through {host}")
            else:
                journal.info(f"The notes could not be mailed to the booking's organizer through {host} ({code}): "
                             f"{notes_mail.words_of(code, host)}")

        self._mailing = asyncio.create_task(send())

    def _failed_link(self, link: Optional[Tuple[str, str]], code: str, config: NotesConfig) -> None:
        if link is not None:
            self._failed[name_of(link[0])] = (key_check(link[1]), code,
                                              self._clock() + max(1, min(168, int(config.keep_hours))) * 3600)

    # ------------------------------------------------------------------
    # The page
    # ------------------------------------------------------------------

    def page(self, link_id: str, key: str) -> Optional[Tuple[str, Any]]:
        """What the notes page shows for a link: ("notes", content), ("waiting", None) while the notes are taken or written, ("none",
        code) for notes that could not be written, or None for a link that is not one (the same 404 as any other path)."""
        content = self.store.open(link_id, key)          # always first: the store's own steps are the same for every link
        name = name_of(link_id)
        pending = self._link is not None and self.state in (LISTENING, PAUSED, WRITING)
        if pending and hmac.compare_digest(name, name_of(self._link[0])) and hmac.compare_digest(key.encode(), self._link[1].encode()):
            return ("waiting", None)
        if content is not None:
            mailed = self._mailed.get(name)
            if mailed is not None:                        # phase 4: what became of the mail, said on the notes page
                content = {**content, "mail": {"state": mailed[0], "code": mailed[1], "host": mailed[2]}}
            sent = self._sent.get(name)
            if sent is not None:                          # 2026-12-08: what became of the copy sent to the destination
                content = {**content, "send": {"state": sent[0], "code": sent[1], "host": sent[2]}}
            return ("notes", content)
        failed = self._failed.get(name)
        if failed is not None and failed[2] > self._clock() and hmac.compare_digest(failed[0], key_check(key)):
            return ("none", failed[1])
        return None

    def delete(self, link_id: str, key: str) -> bool:
        """Delete now, from the notes page."""
        gone = self.store.delete(link_id, key)
        if gone:
            journal.info("Meeting notes were deleted from their page")
        return gone

    # ------------------------------------------------------------------
    # The room software's start and stop, and the looks
    # ------------------------------------------------------------------

    async def begin(self) -> None:
        """At the start of the room software: empty the recording folder (a recording left by a stop that was cut short), delete the
        notes whose hours are over, and start the looks."""
        try:
            folder = await asyncio.to_thread(self._folder_of)
        except CannotRecord:
            folder = None
        gone = await asyncio.to_thread(empty, folder)
        if gone:
            journal.info(f"A recording left by the room software's last run was deleted ({gone} files): it had no notes")
        await self.sweep()
        if self._loop is None:
            self._loop = asyncio.create_task(self._looks())

    async def end(self) -> None:
        """At the stop of the room software: notes being taken are stopped and thrown away (the room cannot write them while it
        stops), notes being written are given up, and the folder is emptied."""
        if self._loop is not None:
            self._loop.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await self._loop
            self._loop = None
        if self.state in TAKING:
            await self.stop(False, "software")
        if self._writing is not None and not self._writing.done():
            self._writing.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await self._writing
            journal.info("Meeting notes were not written: the room software stopped while they were being written, and the "
                         "recording was deleted")
            await asyncio.to_thread(empty, self._folder)
            self._forget()
            self.state = READY
        if self._mailing is not None and not self._mailing.done():
            self._mailing.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await self._mailing
            journal.info("The notes were not mailed to the booking's organizer: the room software stopped while the mail was being "
                         "tried; the notes stay on the room computer")
        if self._sending is not None and not self._sending.done():
            self._sending.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await self._sending
            journal.info("The notes were not sent to their destination: the room software stopped while they were being tried; the "
                         "notes stay on the room computer")

    async def sent(self) -> None:
        """Wait until the notes are sent to the destination or given up (for the tests)."""
        if self._sending is not None:
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await asyncio.shield(self._sending)

    async def mailed(self) -> None:
        """Wait until the mail of the last notes is sent or given up (for the tests)."""
        if self._mailing is not None:
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await asyncio.shield(self._mailing)

    async def _looks(self) -> None:
        swept = time.monotonic()
        while True:
            await asyncio.sleep(TICK_S)
            try:
                await self.tick()
                if time.monotonic() - swept >= SWEEP_S:
                    swept = time.monotonic()
                    await self.sweep()
            except asyncio.CancelledError:
                raise
            except Exception:  # noqa: BLE001 - the looks go on
                logger.exception("The look at the meeting notes failed")

    async def tick(self) -> None:
        """The limits: three hours, a microphone that stopped by itself, the memory nearly full; in a call, the call's recording that
        stopped by itself, the server taken off the list, the call gone. And the end of what the table says after a stop."""
        if self.state in TAKING and self._started_at is not None and self._clock() - self._started_at >= LIMIT_S:
            await self.stop(True, "limit")
        elif self.state == LISTENING and self._recorder is not None and self._recorder.stopped_by_itself:
            await self.stop(True, "microphone")
        elif self.state == LISTENING and self._call_recorder is not None and self._call_recorder.stopped_by_itself:
            await self.stop(True, "speaker")
        elif (self.state in TAKING and self._call is not None
              and self._call_server not in servers_allowed(self.settings(), self._call.joined)):
            await self.stop(True, "settings")         # the server was taken off the list in Settings: not a second more of it
        elif self.state in TAKING and self._call is not None and await self._call.server() != self._call_server:
            await self.stop(True, "ended")            # the call is gone, or its page is not the one told (the meeting state says it first)
        elif self.state in TAKING and self._lines is not None and self._call is not None and not self._call.transcribed():
            await self.stop(True, "untranscribed")    # the Jitsi server stopped transcribing: the notes are written from what came
        elif (self.state in TAKING and self._lines is not None and self._call is not None
              and self._lines.silent_too_long(self._clock())):
            meeting = self._call.meeting              # no line at all in three minutes (decision 7): nothing is written, and the
            await self.stop(False, "no_lines")        # rest of this call is offered the recording
            self._no_lines_meeting = meeting
        elif self.state == LISTENING and self._folder is not None:
            left = await asyncio.to_thread(self._free, self._folder)
            if left is not None and left < MEMORY_LEFT:
                await self.stop(True, "memory")
        if self.state in (WRITTEN, FAILED) and self._clock() >= self._shown_until:
            self.state, self._outcome = READY, {}
        elif self.state == READY and self._outcome and self._clock() >= self._shown_until:
            self._outcome = {}

    async def sweep(self) -> None:
        """Delete the notes whose hours are over, and forget the checks of links whose notes could not be written."""
        gone = await asyncio.to_thread(self.store.sweep)
        if gone:
            journal.info(f"Meeting notes deleted at the end of their time: {gone}")
        now = self._clock()
        for name in [name for name, (_, _, until) in self._failed.items() if until <= now]:
            del self._failed[name]
        for name in [name for name, (_, _, _, until) in self._mailed.items() if until <= now]:
            del self._mailed[name]
        for name in [name for name, (_, _, _, until) in self._sent.items() if until <= now]:
            del self._sent[name]

    async def written(self) -> None:
        """Wait until the notes in hand are written or have failed (for the tests and a join's stop)."""
        if self._writing is not None:
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await asyncio.shield(self._writing)
