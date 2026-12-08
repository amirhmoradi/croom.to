"""
Jitsi Meet, on a server the organization names (spec 2026-11-29). The TV's page is navigated to a page of the room's own, served on
this device's loopback address, which loads the IFrame API of the join's server (https://<server>/external_api.js) and lets it put
that server's meeting page in an iframe. The page is a bridge: every control is one of the API's commands, and what a command did is
known from the event or the read that follows it. Nothing of Jitsi's page is found or pressed.

A link is a Jitsi meeting only when its host is on the room's list (meeting.jitsi_domains): a self-hosted server has any name, so
nothing in a link's shape says so, and a link to any other host is never opened.
"""

import asyncio
import json
import logging
import re
import time
from typing import Any, Dict, List, Optional, Sequence
from urllib.parse import parse_qs, urlsplit

from croom.core.config import Config
from croom.links import jitsi_domain, jitsi_domains, link_jitsi_room
from croom.meeting.jitsi_auth import (
    JitsiAuthError,
    JitsiCredentials,
    jitsi_not_configured_reason,
    jitsi_token,
    load_jitsi_credentials,
)
from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingProvider, MeetingState
from croom.meeting.providers.jitsi_site import JitsiSite

logger = logging.getLogger(__name__)

# How the join's error starts when Jitsi asks for the meeting's password; the room page looks for these words (app.js) and puts the
# link back with the passcode field.
PASSWORD_ASKED = "Jitsi needs the meeting password"
PASSWORD_WRONG = f"{PASSWORD_ASKED}: the one that was typed is not it"
NOT_A_JITSI_LINK = "This is not a link to a meeting on one of the room's Jitsi Meet servers"
# The errors Jitsi reports by a coded name (lib-jitsi-meet's JitsiConferenceErrors and JitsiConnectionErrors), through the IFrame
# API's errorOccurred. These two are a wait, not a refusal: a lobby (the room has knocked), and a server whose guests wait for a
# moderator to start the meeting.
WAITING = ("conference.connectionError.membersOnly", "conference.authenticationRequired")
# Jitsi says the same thing by its passwordRequired event, which the page answers: nothing to do here.
ANSWERED_ELSEWHERE = ("conference.passwordRequired",)
# What a refusal means, for the person at the table. {server} is the join's server.
REFUSALS = {
    "conference.connectionError.accessDenied": "The meeting's moderator did not let the room in",
    "conference.connectionError.notAllowed": "The Jitsi server {server} did not allow the room into this meeting",
    "connection.passwordRequired": "The Jitsi server {server} asks for a sign-in: add the server's key in Settings, Meetings",
    "conference.max_users": "The meeting is full",
    "conference.destroyed": "The meeting was ended",
    "conference.time_limit": "The Jitsi server {server} ended the call at its time limit",
    "connection.timeLimitError": "The Jitsi server {server} ended the call at its time limit",
    "conference.display_name_required": "The Jitsi server {server} asks for a name, and the room has none: set the room's name in Settings",
}
KEY_REFUSED = "The Jitsi server {server} did not accept the room's key: check the key in Settings, Meetings"
# The meeting ending for everyone is not an error on the room's side.
ENDED = ("conference.destroyed",)
# How Playwright reports an Error the page's own code threw: "Page.evaluate: Error: <the page's words>".
PAGE_REFUSAL = re.compile(r"^(?:Page\.evaluate: )?Error: (?P<words>.+)$")
READ = "() => window.croomJitsi.read()"
SET_MUTED = "(muted) => window.croomJitsi.setMuted(muted)"
SET_CAMERA = "(on) => window.croomJitsi.setCamera(on)"
CONTROL = "([name, value]) => window.croomJitsi.control(name, value)"
LEAVE = "() => (window.croomJitsi && window.croomJitsi.leave) ? window.croomJitsi.leave() : true"
CLOSE = "() => { if (window.croomJitsi && window.croomJitsi.close) window.croomJitsi.close(); }"
NOTES_TELL = "([on, name, message, back, stopped]) => window.croomJitsi.notesTell(on, name, message, back, stopped)"
NOTES_LINES = "(on) => window.croomJitsi.notesLines(on)"
# What the page says when the call could not be told that the room takes notes (meeting.js)
NAME_NOT_CONFIRMED = "Jitsi did not confirm the room's new name"
CHAT_NOT_CONFIRMED = "Jitsi did not confirm the chat message"
# The controls the page's bridge carries out (meeting.js), by the names of the table's model.
PAGE_CONTROLS = ("raise_hand", "layout", "chat.send", "host.mute_all", "host.mute_one", "host.remove")
PEOPLE_LISTED = 50   # the model lists this many people at most (the count is whole)
CHAT_KEPT = 20       # and keeps this many of the last incoming chat messages
RECORDED = "This meeting is being recorded."
TRANSCRIBED = "This meeting is being transcribed."


def page_failure(error: BaseException, doing: str) -> str:
    """The words for the table when a call into the page fails. A refusal the page put in words (a command that brought no event, a
    control this server's version lacks) is passed through as it is; anything else (the page gone) is named with what was being done."""
    text = next((line.strip() for line in str(error).splitlines() if line.strip()), "") or type(error).__name__
    refusal = PAGE_REFUSAL.match(text)
    if refusal:
        return refusal.group("words").strip()
    return f"{doing}: {re.sub(r'^Page[.]evaluate: ', '', text)}"


def jitsi_controls(reading: Dict[str, Any], muted: bool, camera_on: bool, magnify: Dict[str, Any]) -> Dict[str, Any]:
    """The table's control model (spec 2026-10-13, section 3) from the page's reading of a Jitsi meeting. A control is available when
    the server's script lists its command; the controls Jitsi's API gives no way to (reactions, captions, the self view, a pin, the
    lobby's list, recording, locking, ending for everyone) are never offered (spec 2026-11-29, section 5)."""
    commands = set(reading.get("commands") or [])
    me = reading.get("me") or {}
    hosting = reading.get("role") == "host"
    host = {name: hosting and command in commands
            for name, command in (("mute_all", "muteEveryone"), ("mute_one", "muteRemoteParticipant"), ("remove", "kickParticipant"))}
    tile = reading.get("tile")
    return {
        "mute": {"available": "toggleAudio" in commands, "on": not muted},
        "camera": {"available": "toggleVideo" in commands, "on": camera_on},
        "raise_hand": {"available": "toggleRaiseHand" in commands, "on": bool(me.get("hand"))},
        "reactions": {"available": False, "choices": []},
        "captions": {"available": False},
        # The view is offered once Jitsi has said which it shows (tileViewChanged): a button that named the wrong one would ask for
        # the view the TV already has, and nothing would say so.
        "layout": {"available": "setTileView" in commands and isinstance(tile, bool),
                   "value": "gallery" if tile else "speaker", "choices": ["speaker", "gallery"]},
        "hide_self": {"available": False},
        "pin": {"available": False},
        "chat": {"available": True},
        "chat_send": {"available": "sendChatMessage" in commands},
        "leave": {"available": True},
        "magnify": magnify,
        "host": {
            # A moderator with nothing the table can do for it is drawn as any participant: a Host screen with no button says nothing.
            "role": "host" if any(host.values()) else "participant",
            "mute_all": {"available": host["mute_all"]},
            "ask_unmute": {"available": False},
            "record": {"available": False, "on": bool(reading.get("recording"))},
            "lock": {"available": False, "on": False},
            "waiting_room": {"available": False, "waiting": []},
            "mute_one": {"available": host["mute_one"]},
            "remove": {"available": host["remove"]},
            "end": {"available": False},
        },
    }


class JitsiProvider(MeetingProvider):
    """Joins Jitsi Meet meetings on the room's own servers, through Jitsi's IFrame API in the room's browser."""

    CONNECT_TIMEOUT_S = 90     # from the page's load to Jitsi saying the room is in
    LOBBY_TIMEOUT_S = 300      # in a lobby, or waiting for a moderator to start the meeting
    LEAVE_TIMEOUT_S = 8        # the page gives hangup four seconds, then takes the frame out anyway
    PAGE_CALL_TIMEOUT_S = 10   # a read of the meeting answers in this time, or never will
    CONTROL_TIMEOUT_S = 15     # a control: the page gives a command five seconds to bring its event, and reads the meeting after
    # The page's own waits, in milliseconds (meeting.js): a command's event, hangup's, one of the API's reads, the server's script
    PAGE_WAITS = {"confirmMs": 5000, "leaveMs": 4000, "readMs": 4000, "scriptMs": 20000}

    def __init__(self, servers: Sequence[str], credentials: Optional[JitsiCredentials] = None,
                 room_name: str = "Conference Room", display=None, site: Optional[JitsiSite] = None):
        super().__init__()
        self._servers: List[str] = jitsi_domains(servers)
        self._credentials = credentials
        self._room_name = room_name
        # The TV display (spec 2026-10-07 TV, section 4.3) owns the browser; this provider borrows its page.
        self._display = display
        self._site = site or JitsiSite(self._servers)
        self._site.servers = list(self._servers)
        self._page = None
        self._exposed_on = None   # the page object croomJitsiEvent was exposed on
        self._events: Optional[asyncio.Queue] = None
        self._join_task: Optional[asyncio.Task] = None
        self._watcher: Optional[asyncio.Task] = None
        self._muted = False
        self._camera_on = True
        self._server = ""
        self._reset_meeting()

    @classmethod
    def from_config(cls, config: Config, display=None) -> "JitsiProvider":
        """The provider for the room's Jitsi Meet servers. A key that cannot be used, or that is for a server the room does not
        name, is said once in the journal and left out: the room then joins as a guest, which a server either allows or refuses in
        its own words."""
        servers = jitsi_domains(config.meeting.jitsi_domains)
        if not servers:
            logger.warning("meeting.platforms names jitsi, but meeting.jitsi_domains names no server: the room has no Jitsi Meet "
                           "meeting it can join. Name the server in Settings, Meetings")
        credentials = None
        path = config.meeting.jitsi_credentials_path
        if path:
            if jitsi_not_configured_reason(path):
                # Why is not written here: the reason names the file's fields ("app_secret missing"), and nothing made from a key
                # file goes to the journal. Settings, Meetings shows it beside the key (croom.settings.credentials.describe).
                logger.warning(f"The Jitsi server key at {path} cannot be used: the room joins as a guest. Settings, Meetings says "
                               "what is wrong with it")
            else:
                credentials = load_jitsi_credentials(path)
                if credentials.domain not in servers:
                    logger.warning(f"The Jitsi server key is for {credentials.domain}, which is not one of the room's Jitsi Meet "
                                   "servers: it is not used")
                    credentials = None
        return cls(servers, credentials=credentials, room_name=config.room.name or "Conference Room", display=display)

    def _reset_meeting(self) -> None:
        """What one meeting leaves that the next must not find."""
        self._magnifier = Magnifier()          # what the TV is magnified to (croom.meeting.magnify): the next meeting's page starts whole
        self._reading: Dict[str, Any] = {}     # the page's last reading of the meeting
        self._line_sink = None                 # Meeting notes: who takes the lines of the server's own transcription now

    @property
    def name(self) -> str:
        return "jitsi"

    @property
    def display_name(self) -> str:
        return "Jitsi Meet"

    @property
    def servers(self) -> List[str]:
        """The room's Jitsi Meet servers, as the room compares them."""
        return list(self._servers)

    # The base class asks these of the class, because Zoom's and Meet's links are known by their shape. A Jitsi link is known by the
    # room's own list, so they are asked of the provider the room built.
    def can_handle_url(self, url: str) -> bool:  # type: ignore[override]
        return link_jitsi_room(url, self._servers) is not None

    def extract_meeting_id(self, url: str) -> Optional[str]:  # type: ignore[override]
        found = link_jitsi_room(url, self._servers)
        return found[1] if found else None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        if self._display is None:
            raise RuntimeError("The Jitsi provider needs the TV display")
        self._events = asyncio.Queue()
        await self._site.start()
        await self._take_page()
        logger.info(f"Jitsi Meet provider ready for {', '.join(self._servers) or 'no server'} "
                    f"(page on http://127.0.0.1:{self._site.port}/meeting)")

    async def _take_page(self, for_meeting: bool = False) -> None:
        """Borrow the display's page (claim it for a meeting) and make sure the bridge can reach us from it."""
        self._page = await (self._display.claim() if for_meeting else self._display.page())
        if self._exposed_on is not self._page:
            await self._page.expose_function("croomJitsiEvent", self._on_page_event)
            self._exposed_on = self._page

    async def shutdown(self) -> None:
        await self._cancel_tasks()
        if self._state == MeetingState.CONNECTED:
            await self.leave_meeting()
        self._page = None
        await self._site.stop()

    def _on_page_event(self, state: str, detail: str = "") -> None:
        """Called by the page (through the exposed function) for everything the bridge has to say."""
        if self._events is not None:
            self._events.put_nowait((str(state), str(detail or "")))

    def _drain_events(self) -> None:
        while self._events is not None and not self._events.empty():
            self._events.get_nowait()

    async def _cancel_tasks(self) -> None:
        """Stop the meeting watcher and any join still in flight (never the task doing the cancelling)."""
        current = asyncio.current_task()
        for attribute in ("_watcher", "_join_task"):
            task = getattr(self, attribute)
            setattr(self, attribute, None)
            if task is None or task is current or task.done():
                continue
            task.cancel()
            try:
                await task
            except (asyncio.CancelledError, Exception):  # noqa: BLE001 - the task's own outcome is not ours
                pass

    def _on_meeting_page(self) -> bool:
        return self._page is not None and self._page.url.split("?")[0].split("#")[0] == self._site.url("/meeting")

    async def _close_meeting(self) -> None:
        """Take Jitsi's frame out of the page (its script hangs up as it goes), so that the room is never in a meeting, or knocking
        at one, behind a screensaver. The page may already be gone."""
        self._site.forget_joins()
        if self._page is None or not self._on_meeting_page():
            return
        try:
            await asyncio.wait_for(self._page.evaluate(CLOSE), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            pass

    async def _blank_page(self) -> None:
        """Hand the page back to the screensaver; the page may already be gone."""
        try:
            await self._display.show_idle()
        except Exception:  # noqa: BLE001
            pass

    async def _leave_meeting_page(self) -> None:
        """A change of the fragment alone would not load the meeting page again, so leave it first when still on it (after a join
        that failed, say). The page stays claimed for the meeting that follows."""
        if not self._on_meeting_page():
            return
        try:
            await self._page.goto("about:blank")
        except Exception:  # noqa: BLE001 - the page may already be gone
            pass

    # ------------------------------------------------------------------
    # Joining
    # ------------------------------------------------------------------

    def _token_for(self, server: str, meeting: str, display_name: str) -> Optional[str]:
        """The token for a join on `server`: the room's key is for one server, and goes to no other."""
        if self._credentials is None or not self._credentials.for_server(server):
            return None
        return jitsi_token(self._credentials, meeting, display_name)

    async def join_meeting(self, meeting_url: str, display_name: str = "Conference Room",
                           camera_on: bool = True, mic_on: bool = True,
                           passcode: Optional[str] = None) -> MeetingInfo:
        if self._display is None:
            raise RuntimeError("Provider not initialized")
        found = link_jitsi_room(meeting_url, self._servers)
        if found is None:
            raise ValueError(NOT_A_JITSI_LINK)
        server, meeting = found
        await self._take_page(for_meeting=True)
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on   # this join's own start until Jitsi says otherwise, never the last meeting's
        self._reset_meeting()
        self._server = server
        # The link the room joins is the server and the meeting: a link's query and fragment are not read (spec, decision 4)
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=meeting, meeting_url=f"https://{server}/{meeting}",
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the Jitsi Meet meeting {meeting} on {server}")
        try:
            params: Dict[str, Any] = {"domain": server, "roomName": meeting, "displayName": display_name,
                                      "micOn": bool(mic_on), "cameraOn": bool(camera_on), "waits": dict(self.PAGE_WAITS)}
            if passcode:
                params["password"] = passcode
            token = self._token_for(server, meeting, display_name)
            if token:
                params["jwt"] = token
            join = self._site.register_join(params)
            await self._leave_meeting_page()
            self._drain_events()   # forget the old page's events
            await self._page.goto(self._site.meeting_url(server, join), wait_until="load")
            await self._wait_for_connection(server, with_key=bool(token))
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the Jitsi Meet meeting {meeting} on {server}")
            return self._current_meeting
        except asyncio.CancelledError:
            await self._close_meeting()
            self._current_meeting = None
            raise
        except Exception as e:
            # Not let in, for whatever reason: the frame goes and the TV has its screensaver back, so the room is not left knocking
            # at a meeting, or sitting on Jitsi's own error page, with nobody at the TV to see it. The table says why.
            await self._close_meeting()
            await self._blank_page()
            if self._current_meeting is not None:
                self._current_meeting.error_message = str(e)
            self._set_state(MeetingState.ERROR)
            logger.error(f"Jitsi join failed: {e}")
            raise
        finally:
            if self._join_task is asyncio.current_task():
                self._join_task = None

    @staticmethod
    def _problem(detail: str) -> Dict[str, Any]:
        try:
            problem = json.loads(detail)
        except ValueError:
            return {}
        return problem if isinstance(problem, dict) else {}

    @staticmethod
    def _refusal(problem: Dict[str, Any], server: str, with_key: bool = False) -> Optional[str]:
        """Jitsi's error in words for the table when it ends the join or the meeting; None for one that does not."""
        name = str(problem.get("name") or "")
        if name == "connection.passwordRequired" and with_key:
            return KEY_REFUSED.format(server=server)
        if name in REFUSALS:
            return REFUSALS[name].format(server=server)
        if problem.get("isFatal"):
            said = str(problem.get("message") or "").strip()
            return f"Jitsi Meet on {server} lost the meeting ({name or 'an error'}{': ' + said[:120] if said else ''})"
        return None

    async def _wait_for_connection(self, server: str, with_key: bool = False) -> None:
        """Follow the page's events until Jitsi says the room is in the meeting; a lobby extends the wait."""
        deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
        last = ""
        while True:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                if self._state == MeetingState.IN_LOBBY:
                    raise RuntimeError(f"Nobody let the room in within {self.LOBBY_TIMEOUT_S // 60} minutes")
                raise RuntimeError(f"Jitsi Meet on {server} did not let the room into the meeting"
                                   + (f" (the last it said: {last})" if last else " and did not say why"))
            try:
                state, detail = await asyncio.wait_for(self._events.get(), timeout=remaining)
            except asyncio.TimeoutError:
                continue
            if state == "connected":
                return
            if state == "password":
                raise RuntimeError(PASSWORD_WRONG if detail == "wrong" else PASSWORD_ASKED)
            if state == "error":
                raise RuntimeError(detail or f"Jitsi Meet on {server} reported an error")
            if state == "removed":
                raise RuntimeError(REFUSALS["conference.connectionError.accessDenied"])
            if state == "left":
                raise RuntimeError("Jitsi ended the join before the room was in the meeting")
            if state != "problem":
                continue
            problem = self._problem(detail)
            name = str(problem.get("name") or "")
            if name in WAITING:
                if self._state != MeetingState.IN_LOBBY:
                    self._set_state(MeetingState.IN_LOBBY)
                    logger.info("Waiting to be let into the Jitsi Meet meeting")
                    deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
                continue
            if name in ANSWERED_ELSEWHERE:
                continue
            words = self._refusal(problem, server, with_key)
            if words:
                raise RuntimeError(words)
            last = name or last

    async def _watch_meeting(self) -> None:
        """After connecting: what the page reports is taken into the model; the meeting ending, the room being removed, or Jitsi
        losing the meeting, returns the room to idle or says what happened."""
        while True:
            state, detail = await self._events.get()
            if state == "state":
                self._take_json(detail, self._take_state)
            elif state == "chat":
                self._take_json(detail, self._on_chat)
            elif state == "line":
                self._take_json(detail, self._on_line)
            elif state == "left":
                logger.info("The Jitsi Meet meeting ended")
                await self._meeting_gone()
                return
            elif state == "removed":
                await self._meeting_gone("A moderator removed the room from the meeting")
                return
            elif state == "error":
                await self._meeting_gone(detail or "Jitsi Meet reported an error")
                return
            elif state == "problem":
                problem = self._problem(detail)
                if str(problem.get("name") or "") in ENDED:
                    logger.info("The Jitsi Meet meeting was ended for everyone")
                    await self._meeting_gone()
                    return
                words = self._refusal(problem, self._server)
                if words:
                    await self._meeting_gone(words)
                    return
                logger.debug(f"Jitsi Meet reported {problem.get('name')!r} during the meeting")

    async def _meeting_gone(self, error: Optional[str] = None) -> None:
        """The meeting is over on the room's side: the frame goes, the TV has its screensaver back, and the room is idle, or, when
        it did not end as a meeting ends, says why (spec, decision 12)."""
        self._watcher = None
        await self._close_meeting()
        await self._blank_page()
        if error is None:
            self._current_meeting = None
            self._set_state(MeetingState.IDLE)
            return
        if self._current_meeting is not None:
            self._current_meeting.error_message = error
        logger.error(f"Jitsi meeting ended with an error: {error}")
        self._set_state(MeetingState.ERROR)

    def _take_json(self, detail: str, handler) -> None:
        """Hand an event's JSON to its handler. An event the provider cannot take is dropped: a fault in one must never end the
        watcher, which is what sees the meeting end."""
        try:
            data = json.loads(detail)
        except ValueError:
            logger.debug(f"Unreadable event from the page: {detail!r}")
            return
        try:
            handler(data)
        except Exception:  # noqa: BLE001 - see above
            logger.warning("Could not take an event from the Jitsi page", exc_info=True)

    # ------------------------------------------------------------------
    # State as Jitsi has it
    # ------------------------------------------------------------------

    async def _page_call(self, script: str, arg: Any, doing: str, timeout: Optional[float] = None) -> Any:
        """One call into the page's bridge, bounded in time; a failure is a MeetingControlError in words for the table."""
        timeout = self.PAGE_CALL_TIMEOUT_S if timeout is None else timeout
        try:
            return await asyncio.wait_for(self._page.evaluate(script, arg), timeout)
        except asyncio.TimeoutError as e:
            raise MeetingControlError(f"{doing}: the meeting page did not answer within {timeout:g} seconds") from e
        except Exception as e:  # noqa: BLE001 - the page's refusal, or the page gone: words either way
            raise MeetingControlError(page_failure(e, doing)) from e

    async def _read_state(self) -> None:
        """The meeting as Jitsi has it, taken into the model. A read that fails keeps what was known."""
        try:
            reading = await self._page_call(READ, None, "Could not read the meeting")
        except MeetingControlError as e:
            logger.warning(str(e))
            return
        self._take_state(reading)

    def _take_state(self, reading: Any) -> None:
        """Take what the page read of the meeting, from a read or from the page's "state" event, into the model the table draws from.
        What Jitsi did not say (null) keeps the last value."""
        if not isinstance(reading, dict):
            return
        me = reading.get("me") if isinstance(reading.get("me"), dict) else {}
        if isinstance(me.get("muted"), bool):
            self._muted = me["muted"]
        if isinstance(me.get("videoOn"), bool):
            self._camera_on = me["videoOn"]
        self._reading = reading
        self._publish_state()

    @staticmethod
    def _person(person: Any) -> Optional[Dict[str, Any]]:
        """One person of the roster as the table is given them; what Jitsi did not say of them is left out."""
        if not isinstance(person, dict) or person.get("id") in (None, ""):
            return None
        row: Dict[str, Any] = {"id": str(person["id"]), "name": str(person.get("name") or "")}
        for key in ("me", "host", "hand"):
            if person.get(key):
                row[key] = True
        for key in ("muted", "video"):
            if isinstance(person.get(key), bool):
                row[key] = person[key]
        return row

    def _publish_state(self) -> None:
        info = self._current_meeting
        if info is None:
            return
        info.is_muted, info.is_camera_on = self._muted, self._camera_on
        if not self._reading:
            return
        reading = self._reading
        info.controls = jitsi_controls(reading, self._muted, self._camera_on, self._magnifier.state())
        listed = [row for row in (self._person(p) for p in reading.get("participants") or []) if row is not None]
        count = reading.get("count")
        info.people = {"count": count if isinstance(count, int) and not isinstance(count, bool) and count >= len(listed) else len(listed),
                       "list": listed[:PEOPLE_LISTED]}
        info.participants = [row["name"] for row in listed]
        info.recording = bool(reading.get("recording"))
        # What the meeting says of itself, under its title: Jitsi's own events say it, so no dialog has to be read for it
        info.notice = " ".join(words for said, words in ((reading.get("recording"), RECORDED), (reading.get("transcribing"), TRANSCRIBED)) if said)

    def _on_chat(self, message: Dict[str, Any]) -> None:
        info = self._current_meeting
        if info is None or not isinstance(message, dict):
            return
        kept = {"from": str(message.get("from", "")), "text": str(message.get("text", "")), "at": str(message.get("at", ""))}
        info.chat["messages"] = (info.chat["messages"] + [kept])[-CHAT_KEPT:]
        info.chat["unread"] += 1

    # ------------------------------------------------------------------
    # Meeting notes of the call (spec 2026-11-30 AI in the room, section 3, phase 3)
    # ------------------------------------------------------------------

    async def notes_server(self) -> Optional[str]:
        """The server this call is really on, as the browser has it, for the rule of which calls allow notes; None when it cannot be
        told. Not the link's text, and not anything the page's script says: the page's own address (whose content security policy
        lets it frame that one server's origin and no other) must name the join's server, and every frame the page holds must come
        from https://<that server>, by the frame's own address as the browser reports it."""
        if self._state != MeetingState.CONNECTED or self._page is None or not self._on_meeting_page() or not self._server:
            return None
        try:
            asked = parse_qs(urlsplit(self._page.url).query).get("server", [""])
            if asked != [self._server]:
                return None
            main = self._page.main_frame
            frames = [frame for frame in self._page.frames if frame.parent_frame == main]
        except Exception:  # noqa: BLE001 - a page that cannot be read says nothing
            return None
        if not frames:
            return None
        for frame in frames:
            parts = urlsplit(frame.url)
            if parts.scheme != "https" or jitsi_domain(parts.netloc) != self._server:
                return None
        return self._server

    async def tell_notes(self, on: bool, name: str, message: str, back: str, stopped: str = "") -> None:
        """Tell the call that the room takes notes (on: its name becomes `name`, then `message` goes to everyone in the chat, each
        confirmed by Jitsi's own event), or that it has stopped (the name back to `name`, `message` in the chat). A failure is a
        MeetingControlError in the page's words (NAME_NOT_CONFIRMED, CHAT_NOT_CONFIRMED); when telling fails the page has put the
        name back to `back`, and, if the message may have gone all the same, told the chat `stopped`."""
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise MeetingControlError("Not in a meeting")
        confirm_s = self.PAGE_WAITS.get("confirmMs", 5000) / 1000
        await self._page_call(NOTES_TELL, [bool(on), name, message, back, stopped], "Could not tell the call",
                              timeout=4 * confirm_s + 5)

    # Meeting notes from the Jitsi server's own transcription (spec 2026-12-08 notes from Jitsi's transcription, section 4)

    def notes_transcribed(self) -> bool:
        """Whether Jitsi says this call is transcribed now (transcribingStatusChanged, as the page's last reading has it). It says
        that the server transcribes, not that its lines reach the room (spec, decision 7)."""
        return self._state == MeetingState.CONNECTED and self._reading.get("transcribing") is True

    def notes_person(self, endpoint: str) -> Optional[tuple]:
        """Who a line's id is, by the page's last reading of the roster: (True, the room's name) for the room's own id, (False, the
        display name typed in the call) for another person's, None for an id the reading does not have."""
        reading = self._reading
        if not endpoint or not reading:
            return None
        me = reading.get("me") if isinstance(reading.get("me"), dict) else {}
        for person in reading.get("participants") or []:
            if isinstance(person, dict) and str(person.get("id") or "") == endpoint:
                return (bool(person.get("me")) or endpoint == str(me.get("id") or ""), str(person.get("name") or ""))
        if endpoint == str(me.get("id") or ""):
            return (True, "")
        return None

    async def notes_lines(self, sink) -> bool:
        """Have the page forward each final line of the server's own transcription to `sink` (a callable given {messageID, id,
        language, final}), or stop it (None). Whether the page took the asking: False outside a call or when the page did not answer;
        stopping never raises."""
        if sink is None:
            self._line_sink = None
            if self._page is not None and self._on_meeting_page():
                try:
                    await self._page_call(NOTES_LINES, False, "Could not stop the transcription's lines")
                except MeetingControlError as e:
                    logger.info(str(e))
            return True
        if self._state != MeetingState.CONNECTED or self._page is None:
            return False
        self._line_sink = sink
        try:
            await self._page_call(NOTES_LINES, True, "Could not take the transcription's lines")
        except MeetingControlError as e:
            self._line_sink = None
            logger.warning(str(e))
            return False
        return True

    def _on_line(self, line: Dict[str, Any]) -> None:
        sink = self._line_sink
        if sink is None or not isinstance(line, dict):
            return
        sink({key: str(line.get(key) or "") for key in ("messageID", "id", "language", "final")})

    async def diagnostics(self) -> Dict[str, Any]:
        """What the page reads of the meeting, and the commands this server's script has."""
        self._require_meeting()
        return await self._page_call(READ, None, "Could not read the meeting page")

    # ------------------------------------------------------------------
    # Controls
    # ------------------------------------------------------------------

    async def leave_meeting(self) -> None:
        if self._page is None:
            return
        await self._cancel_tasks()
        self._set_state(MeetingState.LEAVING)
        if self._on_meeting_page():
            try:
                await asyncio.wait_for(self._page.evaluate(LEAVE), timeout=self.LEAVE_TIMEOUT_S)
            except Exception as e:  # noqa: BLE001 - the page may already be gone
                logger.warning(f"Jitsi's hangup did not confirm: {e}")
        await self._close_meeting()
        await self._blank_page()
        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left the Jitsi Meet meeting")

    def _require_meeting(self) -> None:
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise RuntimeError("Not in a meeting")

    async def toggle_mute(self) -> bool:
        """Flip the microphone as Jitsi has it now. The table does not use this: its button names the state a tap asks for."""
        self._require_meeting()
        await self._read_state()
        return await self.set_mute(not self._muted)

    async def set_mute(self, muted: bool) -> bool:
        """Set the microphone to the state asked for (True is muted): Jitsi's command is a toggle, so the page sends it only when
        Jitsi's own state differs, and answers when Jitsi's event says the state asked for. The answer is what Jitsi has afterwards."""
        self._require_meeting()
        self._muted = bool(await self._page_call(SET_MUTED, bool(muted), "Could not change the microphone", timeout=self.CONTROL_TIMEOUT_S))
        await self._read_state()
        self._publish_state()
        return self._muted

    async def toggle_camera(self) -> bool:
        """Flip the camera as Jitsi has it now; the table asks for a state instead (set_camera)."""
        self._require_meeting()
        await self._read_state()
        return await self.set_camera(not self._camera_on)

    async def set_camera(self, on: bool) -> bool:
        """Set the camera to the state asked for (True is on), as set_mute sets the microphone."""
        self._require_meeting()
        self._camera_on = bool(await self._page_call(SET_CAMERA, bool(on), "Could not switch the camera", timeout=self.CONTROL_TIMEOUT_S))
        await self._read_state()
        self._publish_state()
        return self._camera_on

    async def control(self, name: str, value: Any = None) -> Dict[str, Any]:
        """A control from the table, carried out through the page's bridge (see MeetingProvider.control). A refusal is a
        MeetingControlError in the bridge's words. The answer is the control model as it is afterwards."""
        self._require_meeting()
        info = self._current_meeting
        if name == "chat.seen":
            info.chat["unread"] = 0
            return {"chat": info.chat}
        if name == "leave":
            await self.leave_meeting()
            return {}
        if name == "magnify":     # the room's own browser does it, not Jitsi
            state = await self._magnifier.set(self._page, value)
            if info.controls:
                info.controls = dict(info.controls, magnify=state)
            return info.controls
        if name == "mute":
            await self.toggle_mute()
        elif name == "camera":
            await self.toggle_camera()
        elif name in PAGE_CONTROLS:
            doing = f"Could not carry out {re.sub(r'[^A-Za-z0-9]+', ' ', name).strip()}"
            self._take_state(await self._page_call(CONTROL, [name, value], doing, timeout=self.CONTROL_TIMEOUT_S))
        else:
            raise MeetingControlError("Not available in a Jitsi Meet meeting")
        return info.controls


__all__ = ["JitsiProvider", "JitsiAuthError", "PASSWORD_ASKED", "PASSWORD_WRONG", "NOT_A_JITSI_LINK", "jitsi_controls"]
