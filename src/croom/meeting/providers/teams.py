"""
Microsoft Teams, through the organization's own Azure Communication Services resource (spec 2026-11-29 Teams). The TV's page is
navigated to a page of the room's own, served on this device's loopback address, which loads Microsoft's calling library (downloaded
by the room at the organization's request: croom.meeting.teams_library) and joins the meeting as an external participant, as
Microsoft documents for applications ("Teams interoperability"). The page is a bridge: every control is one of the library's calls,
and what a call did is known from the event that follows it. Nothing of Teams' own web page is opened or pressed.

The room's key to the resource stays here: for each join the provider makes an identity and a token through the Identity API
(croom.meeting.teams_auth), hands the page the token, renews it when the page asks, and deletes the identity when the meeting is over.

Verified against a stand-in for the library written from its type definitions, and with the real library offline; never in a real
Teams meeting.
"""

import asyncio
import json
import logging
import re
import time
from pathlib import Path
from typing import Any, Callable, Dict, Optional

from croom.core.config import Config
from croom.links import link_teams_meeting, teams_refusal
from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingProvider, MeetingState
from croom.meeting.providers.teams_site import TeamsSite
from croom.meeting.teams_auth import (
    KEY_REFUSED,
    TeamsAuthError,
    TeamsCredentials,
    TeamsIdentity,
    load_teams_credentials,
    teams_not_configured_reason,
)
from croom.meeting.teams_library import bundle_path

logger = logging.getLogger(__name__)

NOT_A_TEAMS_LINK = "This is not a link to a Teams meeting"
NO_KEY = "Teams needs the Azure Communication Services key: add it in Settings, Meetings"
NO_LIBRARY = "Teams needs Microsoft's calling library: download it in Settings, Meetings"
LOBBY_WAIT = "Waiting for someone in the meeting to let the room in"
# What Teams' end of a call means, by the documented callEndReason {code, subCode} (spec, section 2.4 and decision 8). None is a
# meeting that ended as a meeting ends: the room goes back to its screensaver without an error.
REMOVED = "Someone removed the room from the meeting"
DENIED = "Someone in the meeting did not let the room in"
ENDINGS = {
    (0, 0): None,          # the room left
    (0, 4097): None,       # the organizer ended the meeting for everyone
    (0, 5000): REMOVED,
    (0, 5300): REMOVED,
    (0, 5854): DENIED,
    (495, 4507): KEY_REFUSED,
    (401, 10009): KEY_REFUSED,
    (400, 40210): "This Teams link is not one the room can join: ask for the meeting's full invitation link",
    (400, 40238): "This is a Teams meeting for personal use, which a room cannot join: use Laptop mode",
}
# The library's own reactions, as the table offers them (the table shows each name in words)
REACTIONS = ["Like", "Heart", "Laugh", "Applause", "Surprised"]
# How Playwright reports an Error the page's own code threw: "Page.evaluate: Error: <the page's words>".
PAGE_REFUSAL = re.compile(r"^(?:Page\.evaluate: )?Error: (?P<words>.+)$")
READ = "() => window.croomTeams.read()"
SET_MUTED = "(muted) => window.croomTeams.setMuted(muted)"
SET_CAMERA = "(on) => window.croomTeams.setCamera(on)"
CONTROL = "([name, value]) => window.croomTeams.control(name, value)"
LEAVE = "() => (window.croomTeams && window.croomTeams.leave) ? window.croomTeams.leave() : true"
CLOSE = "() => { if (window.croomTeams && window.croomTeams.close) window.croomTeams.close(); }"
PAGE_CONTROLS = ("raise_hand", "reactions", "layout", "hide_self")
PEOPLE_LISTED = 50
RECORDED = "This meeting is being recorded."
TRANSCRIBED = "This meeting is being transcribed."
CONSENT = "This meeting asks for consent to be recorded."


def page_failure(error: BaseException, doing: str) -> str:
    """The words for the table when a call into the page fails: the page's own refusal as it is, anything else named with what was
    being done."""
    text = next((line.strip() for line in str(error).splitlines() if line.strip()), "") or type(error).__name__
    refusal = PAGE_REFUSAL.match(text)
    if refusal:
        return refusal.group("words").strip()
    return f"{doing}: {re.sub(r'^Page[.]evaluate: ', '', text)}"


def ending_words(reason: Dict[str, Any]) -> Optional[str]:
    """What the end of a call means for the person at the table; None when it ended as a meeting ends."""
    code, sub = reason.get("code"), reason.get("subCode")
    key = (code if isinstance(code, int) else -1, sub if isinstance(sub, int) else 0)
    if key in ENDINGS:
        return ENDINGS[key]
    said = str(reason.get("message") or "").strip()[:160]
    numbers = f"code {key[0]}/{key[1]}" if key[0] >= 0 else "no code"
    if key[0] == 403:
        return (f"Teams did not let the room in ({numbers}). The meeting's organization may not let guests join: use Laptop mode for "
                "this meeting")
    return f"Teams ended the call ({numbers}{': ' + said if said else ''})"


def teams_controls(reading: Dict[str, Any], muted: bool, camera_on: bool, magnify: Dict[str, Any]) -> Dict[str, Any]:
    """The table's control model (spec 2026-10-13, section 3) from the page's reading of a Teams meeting: a control is offered when the
    meeting lets the room use it (the library's Capabilities); chat, captions, pinning and the host's controls are never offered
    (spec 2026-11-29 Teams, section 5)."""
    caps = reading.get("capabilities") or {}
    me = reading.get("me") or {}
    allowed = lambda name: caps.get(name) is not False   # noqa: E731 - unknown (null) is not a refusal
    return {
        "mute": {"available": (not muted) or allowed("unmuteMic"), "on": not muted},
        "camera": {"available": bool(reading.get("camera")) and (camera_on or allowed("turnVideoOn")), "on": camera_on},
        "raise_hand": {"available": allowed("raiseHand"), "on": bool(me.get("hand"))},
        "reactions": {"available": allowed("useReactions"), "choices": list(REACTIONS) if allowed("useReactions") else []},
        "captions": {"available": False},
        "layout": {"available": True, "value": "gallery" if reading.get("layout") == "gallery" else "speaker",
                   "choices": ["speaker", "gallery"]},
        "hide_self": {"available": True, "on": bool(reading.get("hideSelf"))},
        "pin": {"available": False},
        "chat": {"available": False},
        "leave": {"available": True},
        "magnify": magnify,
        "host": {
            "role": "participant",
            "mute_all": {"available": False},
            "ask_unmute": {"available": False},
            "record": {"available": False, "on": bool(reading.get("recording"))},
            "lock": {"available": False, "on": False},
            "waiting_room": {"available": False, "waiting": []},
            "mute_one": {"available": False},
            "remove": {"available": False},
            "end": {"available": False},
        },
    }


class TeamsProvider(MeetingProvider):
    """Joins Microsoft Teams meetings as an external participant, through Azure Communication Services in the room's browser."""

    CONNECT_TIMEOUT_S = 90     # from the page's load to the library saying the room is in
    LOBBY_TIMEOUT_S = 300      # in the lobby
    LEAVE_TIMEOUT_S = 8        # the page gives hangUp four seconds, then lets go of the call anyway
    PAGE_CALL_TIMEOUT_S = 10
    CONTROL_TIMEOUT_S = 15     # the page gives a call five seconds to bring its event
    PAGE_WAITS = {"confirmMs": 5000, "leaveMs": 4000, "scriptMs": 20000}

    def __init__(self, credentials: Optional[TeamsCredentials] = None, library: Optional[Callable[[], Optional[Path]]] = None,
                 room_name: str = "Conference Room", display=None, site: Optional[TeamsSite] = None,
                 identity: Optional[TeamsIdentity] = None):
        super().__init__()
        self._credentials = credentials
        self._identity_api = identity or (TeamsIdentity(credentials) if credentials else None)
        self._library = library or (lambda: None)
        self._room_name = room_name
        self._name_in_call = ""   # the name the room joined the call under (join_meeting's display_name: Name in meetings, or the room's)
        self._display = display
        self._site = site or TeamsSite(self._library)
        self._page = None
        self._exposed_on = None
        self._events: Optional[asyncio.Queue] = None
        self._join_task: Optional[asyncio.Task] = None
        self._watcher: Optional[asyncio.Task] = None
        self._identity: Optional[str] = None
        self._muted = False
        self._camera_on = True
        self._reset_meeting()

    @classmethod
    def from_config(cls, config: Config, display=None) -> "TeamsProvider":
        """The provider for the room's Azure Communication Services resource. A key that cannot be used is said once in the journal
        (never why: the reason names the file's fields, and Settings shows it) and a Teams link is then refused in words."""
        credentials = None
        path = config.meeting.teams_credentials_path
        if not path:
            logger.warning("meeting.platforms names teams, but the room has no Azure Communication Services key: it cannot join Teams. "
                           "Add the key in Settings, Meetings")
        elif teams_not_configured_reason(path):
            logger.warning(f"The Teams key at {path} cannot be used: the room cannot join Teams. Settings, Meetings says what is wrong with it")
        else:
            credentials = load_teams_credentials(path)
        data_dir = config.resolve_data_dir()
        return cls(credentials, library=lambda: bundle_path(data_dir), room_name=config.room.name or "Conference Room", display=display)

    def _reset_meeting(self) -> None:
        self._magnifier = Magnifier()
        self._reading: Dict[str, Any] = {}

    @property
    def name(self) -> str:
        return "teams"

    @property
    def display_name(self) -> str:
        return "Microsoft Teams"

    @classmethod
    def can_handle_url(cls, url: str) -> bool:
        return link_teams_meeting(url) is not None

    @classmethod
    def extract_meeting_id(cls, url: str) -> Optional[str]:
        found = link_teams_meeting(url)
        return found["id"] if found else None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        if self._display is None:
            raise RuntimeError("The Teams provider needs the TV display")
        self._events = asyncio.Queue()
        await self._site.start()
        await self._take_page()
        logger.info(f"Microsoft Teams provider ready (page on {self._site.url('/meeting')}; "
                    f"key {'present' if self._credentials else 'missing'}, library {'present' if self._library() else 'missing'})")

    async def _take_page(self, for_meeting: bool = False) -> None:
        self._page = await (self._display.claim() if for_meeting else self._display.page())
        if self._exposed_on is not self._page:
            await self._page.expose_function("croomTeamsEvent", self._on_page_event)
            await self._page.expose_function("croomTeamsToken", self._fresh_token)
            self._exposed_on = self._page

    async def shutdown(self) -> None:
        await self._cancel_tasks()
        if self._state == MeetingState.CONNECTED:
            await self.leave_meeting()
        self._page = None
        await self._site.stop()

    def _on_page_event(self, state: str, detail: str = "") -> None:
        if self._events is not None:
            self._events.put_nowait((str(state), str(detail or "")))

    async def _fresh_token(self) -> str:
        """The page's credential asks this for a token when the one it holds has under ten minutes left."""
        if self._identity_api is None or self._identity is None:
            raise RuntimeError("The room has no meeting to give a token for")
        try:
            token = await self._identity_api.issue(self._identity)
        except TeamsAuthError as e:
            logger.warning(f"Could not renew the Teams token: {e}")
            raise RuntimeError(str(e)) from e
        return json.dumps(token)

    def _drain_events(self) -> None:
        while self._events is not None and not self._events.empty():
            self._events.get_nowait()

    async def _cancel_tasks(self) -> None:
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
        """Let go of the call in the page, so the room is never in a meeting, or a lobby, behind a screensaver; then delete the
        identity, which revokes its tokens. The page may already be gone."""
        self._site.forget_joins()
        if self._page is not None and self._on_meeting_page():
            try:
                await asyncio.wait_for(self._page.evaluate(CLOSE), timeout=self.PAGE_CALL_TIMEOUT_S)
            except Exception:  # noqa: BLE001
                pass
        await self._forget_identity()

    async def _forget_identity(self) -> None:
        identity, self._identity = self._identity, None
        if identity is None or self._identity_api is None:
            return
        try:
            await self._identity_api.delete(identity)
        except TeamsAuthError as e:
            logger.warning(f"Could not delete the room's identity for the last Teams meeting (its token runs out within the hour): {e}")

    async def _blank_page(self) -> None:
        try:
            await self._display.show_idle()
        except Exception:  # noqa: BLE001
            pass

    async def _leave_meeting_page(self) -> None:
        if not self._on_meeting_page():
            return
        try:
            await self._page.goto("about:blank")
        except Exception:  # noqa: BLE001
            pass

    # ------------------------------------------------------------------
    # Joining
    # ------------------------------------------------------------------

    async def join_meeting(self, meeting_url: str, display_name: str = "Conference Room",
                           camera_on: bool = True, mic_on: bool = True,
                           passcode: Optional[str] = None) -> MeetingInfo:
        if self._display is None:
            raise RuntimeError("Provider not initialized")
        refusal = teams_refusal(meeting_url)
        if refusal:
            raise ValueError(refusal)
        found = link_teams_meeting(meeting_url)
        if found is None:
            raise ValueError(NOT_A_TEAMS_LINK)
        if self._identity_api is None:
            raise RuntimeError(NO_KEY)
        if self._library() is None:
            raise RuntimeError(NO_LIBRARY)
        await self._take_page(for_meeting=True)
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on
        self._name_in_call = display_name
        self._reset_meeting()
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=found["id"], meeting_url=found["link"],
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the Teams meeting {found['id']}")
        try:
            await self._forget_identity()
            self._identity, token = await self._identity_api.create()
            params: Dict[str, Any] = {"locator": {"meetingLink": found["link"]}, "displayName": display_name, "me": self._identity,
                                      "token": token, "micOn": bool(mic_on), "cameraOn": bool(camera_on), "waits": dict(self.PAGE_WAITS)}
            key = self._site.register_join(params)
            await self._leave_meeting_page()
            self._drain_events()
            await self._page.goto(self._site.meeting_url(key), wait_until="load")
            await self._wait_for_connection()
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the Teams meeting {found['id']}")
            return self._current_meeting
        except asyncio.CancelledError:
            await self._close_meeting()
            self._current_meeting = None
            raise
        except Exception as e:
            await self._close_meeting()
            await self._blank_page()
            if self._current_meeting is not None:
                self._current_meeting.error_message = str(e)
            self._set_state(MeetingState.ERROR)
            logger.error(f"Teams join failed: {e}")
            raise
        finally:
            if self._join_task is asyncio.current_task():
                self._join_task = None

    @staticmethod
    def _reason(detail: str) -> Dict[str, Any]:
        try:
            reason = json.loads(detail)
        except ValueError:
            return {}
        return reason if isinstance(reason, dict) else {}

    async def _wait_for_connection(self) -> None:
        deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
        while True:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                if self._state == MeetingState.IN_LOBBY:
                    raise RuntimeError(f"Nobody let the room in within {self.LOBBY_TIMEOUT_S // 60} minutes")
                raise RuntimeError("Teams did not let the room into the meeting and did not say why")
            try:
                state, detail = await asyncio.wait_for(self._events.get(), timeout=remaining)
            except asyncio.TimeoutError:
                continue
            if state == "connected":
                return
            if state == "lobby":
                if self._state != MeetingState.IN_LOBBY:
                    self._set_state(MeetingState.IN_LOBBY)
                    logger.info("Waiting in the Teams meeting's lobby")
                    deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
                continue
            if state == "error":
                raise RuntimeError(detail or "The Teams page reported an error")
            if state == "ended":
                words = ending_words(self._reason(detail))
                raise RuntimeError(words or "Teams ended the call before the room was in the meeting")

    async def _watch_meeting(self) -> None:
        while True:
            state, detail = await self._events.get()
            if state == "state":
                self._take_json(detail)
            elif state == "ended":
                words = ending_words(self._reason(detail))
                if words is None:
                    logger.info("The Teams meeting ended")
                await self._meeting_gone(words)
                return
            elif state == "error":
                await self._meeting_gone(detail or "The Teams page reported an error")
                return

    async def _meeting_gone(self, error: Optional[str] = None) -> None:
        self._watcher = None
        await self._close_meeting()
        await self._blank_page()
        if error is None:
            self._current_meeting = None
            self._set_state(MeetingState.IDLE)
            return
        if self._current_meeting is not None:
            self._current_meeting.error_message = error
        logger.error(f"Teams meeting ended with an error: {error}")
        self._set_state(MeetingState.ERROR)

    def _take_json(self, detail: str) -> None:
        try:
            data = json.loads(detail)
        except ValueError:
            logger.debug(f"Unreadable event from the Teams page: {detail!r}")
            return
        try:
            self._take_state(data)
        except Exception:  # noqa: BLE001 - a fault in one event must never end the watcher
            logger.warning("Could not take an event from the Teams page", exc_info=True)

    # ------------------------------------------------------------------
    # State as the library has it
    # ------------------------------------------------------------------

    async def _page_call(self, script: str, arg: Any, doing: str, timeout: Optional[float] = None) -> Any:
        timeout = self.PAGE_CALL_TIMEOUT_S if timeout is None else timeout
        try:
            return await asyncio.wait_for(self._page.evaluate(script, arg), timeout)
        except asyncio.TimeoutError as e:
            raise MeetingControlError(f"{doing}: the meeting page did not answer within {timeout:g} seconds") from e
        except Exception as e:  # noqa: BLE001
            raise MeetingControlError(page_failure(e, doing)) from e

    async def _read_state(self) -> None:
        try:
            reading = await self._page_call(READ, None, "Could not read the meeting")
        except MeetingControlError as e:
            logger.warning(str(e))
            return
        self._take_state(reading)

    def _take_state(self, reading: Any) -> None:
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
        if not isinstance(person, dict) or person.get("id") in (None, ""):
            return None
        row: Dict[str, Any] = {"id": str(person["id"]), "name": str(person.get("name") or "")}
        for key in ("hand", "speaking"):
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
        info.controls = teams_controls(reading, self._muted, self._camera_on, self._magnifier.state())
        me = reading.get("me") if isinstance(reading.get("me"), dict) else {}
        own = {"id": str(me.get("id") or "me"), "name": self._name_in_call or self._room_name, "me": True, "muted": self._muted, "video": self._camera_on}
        if me.get("hand"):
            own["hand"] = True
        listed = [own] + [row for row in (self._person(p) for p in reading.get("participants") or []) if row is not None]
        count = reading.get("count")
        info.people = {"count": count if isinstance(count, int) and not isinstance(count, bool) and count >= len(listed) else len(listed),
                       "list": listed[:PEOPLE_LISTED]}
        info.participants = [row["name"] for row in listed]
        info.recording = bool(reading.get("recording"))
        said = [words for flag, words in ((reading.get("recording"), RECORDED), (reading.get("transcribing"), TRANSCRIBED),
                                          (reading.get("consent"), CONSENT)) if flag]
        info.notice = " ".join(said)

    async def diagnostics(self) -> Dict[str, Any]:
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
            except Exception as e:  # noqa: BLE001
                logger.warning(f"Teams' hang-up did not confirm: {e}")
        await self._close_meeting()
        await self._blank_page()
        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left the Teams meeting")

    def _require_meeting(self) -> None:
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise RuntimeError("Not in a meeting")

    async def toggle_mute(self) -> bool:
        self._require_meeting()
        await self._read_state()
        return await self.set_mute(not self._muted)

    async def set_mute(self, muted: bool) -> bool:
        """Set the microphone to the state asked for (True is muted); the answer is what the library has afterwards."""
        self._require_meeting()
        self._muted = bool(await self._page_call(SET_MUTED, bool(muted), "Could not change the microphone", timeout=self.CONTROL_TIMEOUT_S))
        await self._read_state()
        self._publish_state()
        return self._muted

    async def toggle_camera(self) -> bool:
        self._require_meeting()
        await self._read_state()
        return await self.set_camera(not self._camera_on)

    async def set_camera(self, on: bool) -> bool:
        self._require_meeting()
        self._camera_on = bool(await self._page_call(SET_CAMERA, bool(on), "Could not switch the camera", timeout=self.CONTROL_TIMEOUT_S))
        await self._read_state()
        self._publish_state()
        return self._camera_on

    async def control(self, name: str, value: Any = None) -> Dict[str, Any]:
        self._require_meeting()
        info = self._current_meeting
        if name == "chat.seen":
            info.chat["unread"] = 0
            return {"chat": info.chat}
        if name == "leave":
            await self.leave_meeting()
            return {}
        if name == "magnify":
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
            raise MeetingControlError("Not available in a Teams meeting")
        return info.controls


__all__ = ["TeamsProvider", "TeamsAuthError", "NOT_A_TEAMS_LINK", "NO_KEY", "NO_LIBRARY", "teams_controls", "ending_words"]
