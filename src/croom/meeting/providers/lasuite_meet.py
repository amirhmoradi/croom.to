"""
La Suite Meet, on servers the organization names (spec 2026-12-08). The TV's page goes to the call's own page on the server, as a guest:
everything the browser keeps for the server's origin is cleared before and after, the page is set to English, and the room presses La
Suite Meet's own toggles, name field and Join. La Suite Meet has no interface for a page that embeds it and no test markers, so the
room reads the microphone and camera toggles by their English names and aria-pressed, the hand and Leave by their data-attr names,
and the waiting room by the answers La Suite Meet's own page gets from its backend (spec, section 2). A control whose button is not on
the page, or is disabled, is not offered.

A link is a La Suite Meet call only when its host is on the room's list (meeting.lasuite_meet_domains), and while the provider has the
TV's page a page on any other host ends the join or the call, naming it: a navigation the page starts there (a sign-in sent to an
identity provider, another host) is refused, and one a server redirects there (the guard sees only a navigation's first address)
loads, and is read and ended.
"""

import asyncio
import logging
import re
import time
from typing import Any, Dict, List, Optional, Sequence, Tuple
from urllib.parse import urlsplit

from croom.core.config import Config
from croom.links import LaSuiteMeetLink, jitsi_domain, jitsi_domains, link_lasuite_meet
from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingProvider, MeetingState

logger = logging.getLogger(__name__)

NOT_A_LSM_LINK = "This is not a link to a call on one of the room's La Suite Meet servers"
NOT_ENGLISH = ("La Suite Meet's page on {server} did not open in English ({lang}), and the room reads its buttons by their English "
               "names")
NOT_LET_IN = "The meeting's host did not let the room in"
NOBODY_LET_IN = "Nobody let the room in within {minutes} minutes"
NO_SUCH_MEETING = "There is no meeting {code} on {server}, and that server lets only signed-in people open one"
DELETED = "The meeting {code} on {server} was deleted"
REMOVED = "A host removed the room from the call"
OFF_LIST = "The call went on to {host}, which is not one of the room's La Suite Meet servers: add it in Settings, Meetings"
SIGN_IN = ("La Suite Meet on {server} asked the room to sign in (ProConnect or another identity provider), and the room joins only as "
           "a guest")
# Every sign-in starts at the listed server's own /api/v1.0/authenticate/ (frontend features/auth/utils/authUrl.ts), which sends the
# browser on to the identity provider: the guard refuses it there, so the TV never reaches a sign-in page (spec, decision 5)
SIGN_IN_PATH = re.compile(r"^(/api/v[0-9.]+)?/authenticate(/|$)")
NO_MEDIA = "The TV could not reach the call's media server (LiveKit) for the La Suite Meet call on {server}"
LOST = "The TV lost its connection to the La Suite Meet call on {server}"
# Why La Suite Meet's page ended the room's part (history.state.reason on /feedback, frontend routes/Feedback.tsx): LiveKit's
# DisconnectReason numbers (@livekit/protocol), or the page's own words for a connection that dropped or never came up. No reason is
# a room that left, or that the server let go after its idle warning: no error.
REASONS = {
    "2": "The room's join was used a second time elsewhere, and La Suite Meet let only one in",
    "4": REMOVED,
    "5": "The meeting was deleted",
    "connectionLost": LOST,
    "connectionFailed": NO_MEDIA,
}

# The English names of the two toggles (frontend locales/en/rooms.json, selectDevice), a keyboard shortcut sometimes after them
MIC_LABELS = ("Disable microphone", "Enable microphone")
CAMERA_LABELS = ("Disable camera", "Enable camera")
# LiveKit's own connection toast (@livekit/components-react ConnectionStateToast, "Connecting", "Reconnecting", "Disconnected"): La
# Suite Meet's page draws the call at once, Leave enabled and both toggles disabled, while LiveKit is still connecting, and keeps it
# drawn for most of a minute when LiveKit cannot be reached (seen on a real La Suite Meet 1.39.0, 2026-12-08)
CONNECTION_TOAST = ".lk-toast-connection-state"
# The backend's answers the page gets while joining (frontend features/rooms/api/joinRoom.ts and requestEntry.ts)
ANSWER = re.compile(r"/api/v1\.0/rooms/(?P<code>[^/]+)/(?P<kind>join|request-entry)/?$")

# One reading of La Suite Meet's page: what the room needs of it (spec, section 2). A toggle is {off, disabled} or null.
SNAPSHOT = r"""([micLabels, cameraLabels, toast]) => {
  const buttons = Array.from(document.querySelectorAll("button[aria-label]"));
  const labelled = (names) => buttons.find((b) => names.some((n) => (b.getAttribute("aria-label") || "").startsWith(n)));
  const off = (b) => b.getAttribute("aria-pressed") === "true";
  const disabled = (b) => b.disabled || b.getAttribute("aria-disabled") === "true" || b.hasAttribute("data-disabled");
  const toggle = (b) => (b ? { off: off(b), disabled: disabled(b) } : null);
  const q = (name) => document.querySelector(`[data-attr="${name}"]`);
  const name = document.getElementById("input-name");
  const form = name ? name.closest("form") : null;
  const submit = form ? form.querySelector('button[type="submit"]') : null;
  const leave = q("controls-leave");
  const connecting = !!document.querySelector(toast);
  const state = window.history.state;
  return {
    url: location.href,
    path: location.pathname,
    lang: (document.documentElement.getAttribute("lang") || "").toLowerCase(),
    joinScreen: !!name,
    submitReady: !!submit && !submit.disabled,
    named: name ? name.value : "",
    mic: toggle(labelled(micLabels)),
    camera: toggle(labelled(cameraLabels)),
    hand: q("controls-hand-lower") ? true : q("controls-hand-raise") ? false : null,
    callShown: !!leave,
    connecting: connecting,
    inCall: !!leave && !leave.disabled && !connecting,
    feedback: location.pathname === "/feedback",
    reason: state && state.reason !== undefined && state.reason !== null ? String(state.reason) : "",
  };
}"""

# Press, as a click, the first enabled button the selector names (or whose aria-label starts with one of `labels`); whether there was one
PRESS = """([selector, labels]) => {
  const all = Array.from(document.querySelectorAll(selector));
  const found = all.find((e) => !e.disabled && (!labels.length || labels.some((n) => (e.getAttribute("aria-label") || "").startsWith(n))));
  if (!found) return false;
  found.click();
  return true;
}"""


def lsm_controls(reading: Dict[str, Any], muted: bool, camera_on: bool, magnify: Dict[str, Any]) -> Dict[str, Any]:
    """The table's control model (spec 2026-10-13, section 3) from a reading of La Suite Meet's page: the microphone and the camera when
    their toggles are there and enabled, the hand when its button is; nothing else of the page (spec 2026-12-08, section 5)."""
    def usable(toggle) -> bool:
        return isinstance(toggle, dict) and not toggle.get("disabled")
    return {
        "mute": {"available": usable(reading.get("mic")), "on": not muted},
        "camera": {"available": usable(reading.get("camera")), "on": camera_on},
        "raise_hand": {"available": reading.get("hand") is not None, "on": bool(reading.get("hand"))},
        "reactions": {"available": False, "choices": []},
        "captions": {"available": False},
        "layout": {"available": False, "value": "speaker", "choices": []},
        "hide_self": {"available": False},
        "pin": {"available": False},
        "chat": {"available": False},
        "chat_send": {"available": False},
        "leave": {"available": True},
        "magnify": magnify,
        "host": {
            "role": "participant",
            "mute_all": {"available": False},
            "ask_unmute": {"available": False},
            "record": {"available": False, "on": False},
            "lock": {"available": False, "on": False},
            "waiting_room": {"available": False, "waiting": []},
            "mute_one": {"available": False},
            "remove": {"available": False},
            "end": {"available": False},
        },
    }


class LaSuiteMeetProvider(MeetingProvider):
    """Joins La Suite Meet calls on the room's own servers, by driving La Suite Meet's own page on the TV, as a guest."""

    CONNECT_TIMEOUT_S = 90     # from the first page to being in the call
    LOBBY_TIMEOUT_S = 300      # waiting for a host to let the room in
    POLL_S = 0.25              # the page read while joining
    WATCH_S = 1.0              # and in the call
    CONFIRM_S = 5              # a press shows its new state within this, or is a refusal
    PAGE_CALL_TIMEOUT_S = 10
    LEAVE_TIMEOUT_S = 8
    LOST_READS = 10            # this many reads in a row without the call, and it is gone
    # LiveKit reconnecting under the call is still the call, for this long: La Suite Meet's page gives up by itself after the server's
    # LIVEKIT_RECONNECT_GIVE_UP_AFTER_MS (three minutes by default) and goes to /feedback, which is read first
    RECONNECT_S = 240
    NAME_MAX = 50              # La Suite Meet's name field keeps this many characters

    def __init__(self, servers: Sequence[str], room_name: str = "Conference Room", display=None):
        super().__init__()
        self._servers: List[str] = jitsi_domains(servers)
        self._room_name = room_name
        # The TV display (spec 2026-10-07 TV, section 4.3) owns the browser; this provider borrows its page.
        self._display = display
        self._page = None
        self._guarded = None          # the page the guard is on
        self._listening = None        # the page whose backend answers are read
        self._left_for = ""           # an address the guard refused, while joining or in the call
        self._answers: List[Any] = []  # the backend's answers to the page's join and request-entry, not read yet
        self._join_task: Optional[asyncio.Task] = None
        self._watcher: Optional[asyncio.Task] = None
        self._muted = False
        self._camera_on = True
        self._server = ""
        self._code = ""
        self._reset_meeting()

    @classmethod
    def from_config(cls, config: Config, display=None) -> "LaSuiteMeetProvider":
        servers = jitsi_domains(config.meeting.lasuite_meet_domains)
        if not servers:
            logger.warning("meeting.platforms names lasuite_meet, but meeting.lasuite_meet_domains names no server: the room has no La "
                           "Suite Meet call it can join. Name the server in Settings, Meetings")
        return cls(servers, room_name=config.room.name or "Conference Room", display=display)

    def _reset_meeting(self) -> None:
        self._magnifier = Magnifier()
        self._reading: Dict[str, Any] = {}

    @property
    def name(self) -> str:
        return "lasuite_meet"

    @property
    def display_name(self) -> str:
        return "La Suite Meet"

    @property
    def servers(self) -> List[str]:
        return list(self._servers)

    # Asked of the provider the room built: a La Suite Meet link is known by the room's own list, not by its shape
    def can_handle_url(self, url: str) -> bool:  # type: ignore[override]
        return link_lasuite_meet(url, self._servers) is not None

    def extract_meeting_id(self, url: str) -> Optional[str]:  # type: ignore[override]
        found = link_lasuite_meet(url, self._servers)
        return found.code if found else None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        if self._display is None:
            raise RuntimeError("The La Suite Meet provider needs the TV display")
        logger.info(f"La Suite Meet provider ready for {', '.join(self._servers) or 'no server'}")

    async def shutdown(self) -> None:
        await self._cancel_tasks()
        if self._state == MeetingState.CONNECTED:
            await self.leave_meeting()
        await self._guard_off()
        self._listen_off()
        self._page = None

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

    # ------------------------------------------------------------------
    # The guard: no page off the list while the provider has the TV
    # ------------------------------------------------------------------

    def _listed(self, url: str) -> Tuple[bool, str]:
        """(whether the address is on one of the room's servers, its host as the list compares it)."""
        try:
            parts = urlsplit(url)
        except ValueError:
            return False, ""
        if parts.scheme not in ("http", "https"):
            return True, ""            # about:blank and the like are no server's page
        host = jitsi_domain(parts.netloc) or parts.netloc
        return host in self._servers, host

    async def _guard(self, route) -> None:
        request = route.request
        try:
            top = request.is_navigation_request() and request.frame.parent_frame is None
        except Exception:  # noqa: BLE001 - a request with no frame (a worker's) is no page
            top = False
        if top:
            listed, _ = self._listed(request.url)
            if not listed or self._signs_in(request.url):
                self._left_for = request.url
                await route.abort("blockedbyclient")
                return
        await route.fallback()

    async def _guard_on(self) -> None:
        if self._guarded is self._page:
            return
        await self._guard_off()
        await self._page.route("**/*", self._guard)
        self._guarded = self._page

    async def _guard_off(self) -> None:
        page, self._guarded = self._guarded, None
        if page is None:
            return
        try:
            await page.unroute("**/*", self._guard)
        except Exception:  # noqa: BLE001 - the page may already be gone
            pass

    # ------------------------------------------------------------------
    # The backend's answers to the page (spec, decision 9)
    # ------------------------------------------------------------------

    def _on_response(self, response) -> None:
        try:
            if response.request.method != "POST":
                return
            found = ANSWER.search(urlsplit(response.url).path)
        except Exception:  # noqa: BLE001
            return
        if found and found.group("code") == self._code:
            self._answers.append(response)

    def _listen_on(self) -> None:
        if self._listening is self._page:
            return
        self._listen_off()
        self._page.on("response", self._on_response)
        self._listening = self._page

    def _listen_off(self) -> None:
        page, self._listening = self._listening, None
        if page is None:
            return
        try:
            page.remove_listener("response", self._on_response)
        except Exception:  # noqa: BLE001
            pass

    async def _next_answers(self) -> List[Tuple[str, int, Dict[str, Any]]]:
        """The answers that came since the last call: (join or request-entry, the status, the JSON body or {})."""
        answers, self._answers = self._answers, []
        read = []
        for response in answers:
            kind = ANSWER.search(urlsplit(response.url).path).group("kind")
            body: Dict[str, Any] = {}
            try:
                data = await asyncio.wait_for(response.json(), timeout=self.PAGE_CALL_TIMEOUT_S)
                body = data if isinstance(data, dict) else {}
            except Exception:  # noqa: BLE001 - an answer without JSON says only its status
                pass
            read.append((kind, int(response.status), body))
        return read

    # ------------------------------------------------------------------
    # Reading and pressing the page
    # ------------------------------------------------------------------

    async def _read(self) -> Optional[Dict[str, Any]]:
        """A reading of the page; None while it is between two pages, or gone."""
        try:
            reading = await asyncio.wait_for(self._page.evaluate(SNAPSHOT, [list(MIC_LABELS), list(CAMERA_LABELS), CONNECTION_TOAST]),
                                             timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            return None
        return reading if isinstance(reading, dict) else None

    async def _press(self, selector: str, labels: Sequence[str] = ()) -> bool:
        """Press the page's button, as a click on it: La Suite Meet's buttons answer a click (React Aria), and the page need not have
        drawn a frame since (a TV that is busy decoding video may not have). Whether there was one to press."""
        try:
            return bool(await asyncio.wait_for(self._page.evaluate(PRESS, [selector, list(labels)]), timeout=self.PAGE_CALL_TIMEOUT_S))
        except Exception as e:  # noqa: BLE001 - the button went before it was pressed: the next reading says what is there
            logger.debug(f"Could not press {selector} {list(labels)}: {e}")
            return False

    async def _fresh_origin(self) -> None:
        """Everything the browser keeps for the server's origin, cleared (spec, decision 5): cookies, local storage, IndexedDB, caches.
        No session of a person who signed in on this profile, and no name or device choice of an earlier join, carries over."""
        if not self._server or self._page is None:
            return
        session = None
        try:
            session = await self._page.context.new_cdp_session(self._page)
            await asyncio.wait_for(session.send("Storage.clearDataForOrigin", {"origin": f"https://{self._server}", "storageTypes": "all"}),
                                   timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception as e:  # noqa: BLE001
            logger.warning(f"Could not clear what the browser keeps for {self._server}: {e}")
        finally:
            if session is not None:
                try:
                    await session.detach()
                except Exception:  # noqa: BLE001
                    pass

    @staticmethod
    def _signs_in(url: str) -> bool:
        """Whether an address is a server's own sign-in, which the room, a guest, never opens."""
        try:
            return bool(SIGN_IN_PATH.match(urlsplit(url).path))
        except ValueError:
            return False

    def _left_words(self) -> str:
        listed, host = self._listed(self._left_for)
        if listed and self._signs_in(self._left_for):
            return SIGN_IN.format(server=host or self._server)
        return OFF_LIST.format(host=host or "another server")

    def _ended_words(self, reading: Dict[str, Any]) -> Optional[str]:
        """Why the page ended the room's part, from /feedback's reason: words for the table, or None for a room that left."""
        reason = str(reading.get("reason") or "")
        if not reason:
            return None
        if reason in REASONS:
            return REASONS[reason].format(server=self._server)
        return f"La Suite Meet ended the room's part in the call ({reason[:40]})"

    def _check(self, reading: Optional[Dict[str, Any]]) -> None:
        """Raise, in words for the table, when the page says the join cannot go on."""
        if self._left_for:
            raise RuntimeError(self._left_words())
        if reading is None:
            return
        listed, _ = self._listed(str(reading.get("url") or ""))
        if not listed or self._signs_in(str(reading.get("url") or "")):
            # The guard refuses every page off the list; a page that is on one all the same ends the join as the guard's refusal does
            self._left_for = str(reading["url"])
            raise RuntimeError(self._left_words())
        if reading.get("feedback"):
            raise RuntimeError(self._ended_words(reading) or "The call ended before the room was in it")

    # ------------------------------------------------------------------
    # Joining
    # ------------------------------------------------------------------

    async def join_meeting(self, meeting_url: str, display_name: str = "Conference Room",
                           camera_on: bool = True, mic_on: bool = True,
                           passcode: Optional[str] = None) -> MeetingInfo:
        if self._display is None:
            raise RuntimeError("Provider not initialized")
        link = link_lasuite_meet(meeting_url, self._servers)
        if link is None:
            raise ValueError(NOT_A_LSM_LINK)
        self._page = await self._display.claim()
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on
        self._reset_meeting()
        self._server, self._code, self._left_for, self._answers = link.server, link.code, "", []
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=link.code, meeting_url=link.url,
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the La Suite Meet call {link.code} on {link.server}")
        try:
            await self._guard_on()
            await self._fresh_origin()
            await self._in_english(link)
            self._listen_on()
            await self._goto(link.url)
            await self._join(link, display_name, mic_on, camera_on)
            await self._start_as(mic_on, camera_on)
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the La Suite Meet call {link.code} on {link.server}")
            return self._current_meeting
        except asyncio.CancelledError:
            await self._close_meeting()
            self._current_meeting = None
            raise
        except Exception as e:
            # Not in, for whatever reason: the TV has its screensaver back, so the room is never left waiting at a call, or on La Suite
            # Meet's own page, with nobody at the TV to see it. The table says why.
            await self._close_meeting()
            await self._blank_page()
            if self._current_meeting is not None:
                self._current_meeting.error_message = str(e)
                self._current_meeting.waiting = ""
            self._set_state(MeetingState.ERROR)
            logger.error(f"La Suite Meet join failed: {e}")
            raise
        finally:
            if self._join_task is asyncio.current_task():
                self._join_task = None

    async def _goto(self, url: str, wait_until: str = "commit") -> None:
        """Send the TV's page to a page of the call; one the guard refuses is said in words."""
        try:
            await self._page.goto(url, wait_until=wait_until, timeout=self.CONNECT_TIMEOUT_S * 1000)
        except Exception as e:  # noqa: BLE001
            if self._left_for:
                raise RuntimeError(self._left_words()) from e
            raise RuntimeError(f"The La Suite Meet server {self._server} could not be reached ({str(e).splitlines()[0][:120]})") from e

    async def _in_english(self, link: LaSuiteMeetLink) -> None:
        """The page's language set to English in the origin's own storage (i18next's i18nextLng, read before the browser's languages),
        from the server's /api/v1.0/config/ page, the first address La Suite Meet's page asks for itself (spec, decision 6)."""
        await self._goto(f"https://{link.server}/api/v1.0/config/", wait_until="domcontentloaded")
        self._check(None)
        try:
            await asyncio.wait_for(self._page.evaluate("() => { localStorage.setItem('i18nextLng', 'en'); }"),
                                   timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception as e:  # noqa: BLE001
            raise RuntimeError(f"The room could not set La Suite Meet's page on {link.server} to English ({str(e).splitlines()[0][:120]})") from e

    def _wait(self) -> None:
        """The lobby state: waiting for a host to let the room in."""
        if self._current_meeting is not None:
            self._current_meeting.waiting = "host"
        if self._state != MeetingState.IN_LOBBY:
            self._set_state(MeetingState.IN_LOBBY)
            logger.info("Waiting to be let into the La Suite Meet call")

    def _answered(self, kind: str, status: int, body: Dict[str, Any]) -> Optional[str]:
        """What one of the backend's answers means: "in" (the room may walk in), "wait", or None; a refusal raises, in words."""
        if status == 404:
            raise RuntimeError(NO_SUCH_MEETING.format(code=self._code, server=self._server))
        if status == 410:
            raise RuntimeError(DELETED.format(code=self._code, server=self._server))
        if status == 429:
            return None                # the page asks again; the waiting room's five minutes still run
        if status >= 400 or status < 200:
            raise RuntimeError(f"La Suite Meet on {self._server} refused the join (it answered {status})")
        if kind == "join":
            return "in" if body.get("livekit") else "wait"
        entry = str(body.get("status") or "")
        if entry == "accepted":
            return "in"
        if entry == "denied":
            raise RuntimeError(NOT_LET_IN)
        return "wait"

    async def _join(self, link: LaSuiteMeetLink, display_name: str, mic_on: bool, camera_on: bool) -> None:
        """The join screen as a person fills it (the toggles, the name, Join), then the backend's answers, until the room is in the
        call; the waiting room extends the wait (spec, decisions 7 to 9)."""
        deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
        submitted = False
        let_in = False
        name = ((display_name or "").strip() or self._room_name)[:self.NAME_MAX]
        while True:
            reading = await self._read()
            self._check(reading)
            for kind, status, body in await self._next_answers():
                answer = self._answered(kind, status, body)
                if answer == "wait" and self._state != MeetingState.IN_LOBBY:
                    self._wait()
                    deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
                elif answer == "in" and self._state == MeetingState.IN_LOBBY and not let_in:
                    # Let in from the waiting room: the room has the connect time from now to reach the call, however late in the
                    # wait the host answered
                    let_in = True
                    deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
            if reading is not None:
                if reading.get("inCall"):
                    if self._current_meeting is not None:
                        self._current_meeting.waiting = ""
                    return
                if reading.get("joinScreen") and not submitted:
                    lang = str(reading.get("lang") or "")
                    if lang and not lang.startswith("en"):
                        raise RuntimeError(NOT_ENGLISH.format(server=link.server, lang=lang))
                    if lang and reading.get("submitReady") and await self._fill_join_screen(reading, name, mic_on, camera_on):
                        submitted = True
            if time.monotonic() >= deadline:
                if self._state == MeetingState.IN_LOBBY and not let_in:
                    raise RuntimeError(NOBODY_LET_IN.format(minutes=self.LOBBY_TIMEOUT_S // 60))
                raise RuntimeError(f"La Suite Meet on {self._server} did not open the call within {self.CONNECT_TIMEOUT_S} seconds")
            await asyncio.sleep(self.POLL_S)

    async def _fill_join_screen(self, reading: Dict[str, Any], name: str, mic_on: bool, camera_on: bool) -> bool:
        """The toggles as Microphone on at join and Camera on at join say, the room's name, then Join; whether Join was pressed."""
        for key, labels, wanted_on in (("mic", MIC_LABELS, mic_on), ("camera", CAMERA_LABELS, camera_on)):
            toggle = reading.get(key)
            if not isinstance(toggle, dict):
                continue
            if toggle.get("off") == wanted_on and not toggle.get("disabled"):
                await self._press("button[aria-label]", labels)
                try:
                    await self._confirm_toggle(key, wanted_on, f"La Suite Meet did not turn the {'microphone' if key == 'mic' else 'camera'} "
                                                               f"{'on' if wanted_on else 'off'} on its join screen")
                except MeetingControlError as e:
                    logger.warning(f"At the join: {e}")
        try:
            await asyncio.wait_for(self._page.fill("#input-name", name, force=True), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception as e:  # noqa: BLE001 - the screen changed under the room: the next reading says what is there
            logger.debug(f"Could not type the room's name: {e}")
            return False
        return await self._press('form button[type="submit"]')

    async def _start_as(self, mic_on: bool, camera_on: bool) -> None:
        """In the call, the microphone and the camera as Microphone on at join and Camera on at join say, by the page's own toggles; what
        the page shows afterwards is what the table shows. A toggle a host has disabled is said in the journal, not an error."""
        for wanted, change in ((not mic_on, self.set_mute), (camera_on, self.set_camera)):
            try:
                await change(wanted, joining=True)
            except MeetingControlError as e:
                logger.warning(f"At the join: {e}")

    # ------------------------------------------------------------------
    # The call
    # ------------------------------------------------------------------

    async def _read_state(self) -> Optional[Dict[str, Any]]:
        reading = await self._read()
        if reading is not None:
            self._take(reading)
        return reading

    def _take(self, reading: Dict[str, Any]) -> None:
        mic, camera = reading.get("mic"), reading.get("camera")
        if isinstance(mic, dict):
            self._muted = bool(mic.get("off"))
        if isinstance(camera, dict):
            self._camera_on = not camera.get("off")
        self._reading = reading
        info = self._current_meeting
        if info is None:
            return
        info.is_muted, info.is_camera_on = self._muted, self._camera_on
        info.controls = lsm_controls(reading, self._muted, self._camera_on, self._magnifier.state())

    async def _watch_meeting(self) -> None:
        """After connecting: the page is read every second into the model; /feedback, a page off the list, or the call gone returns the
        room to idle or says what happened (spec, decision 11)."""
        lost = 0
        reconnecting_since: Optional[float] = None
        while True:
            await asyncio.sleep(self.WATCH_S)
            if self._left_for:
                await self._meeting_gone(self._left_words())
                return
            reading = await self._read()
            if reading is not None:
                listed, _ = self._listed(str(reading.get("url") or ""))
                if not listed:
                    self._left_for = str(reading.get("url") or "")
                    await self._meeting_gone(self._left_words())
                    return
                if reading.get("feedback"):
                    words = self._ended_words(reading)
                    logger.info("La Suite Meet ended the room's part in the call" if words is None else words)
                    await self._meeting_gone(words)
                    return
                if reading.get("connecting") and reading.get("callShown"):
                    # LiveKit reconnecting: the call is still on the page, and La Suite Meet ends it by itself if it gives up
                    lost = 0
                    if reconnecting_since is None:
                        reconnecting_since = time.monotonic()
                        logger.info("La Suite Meet's page is reconnecting to the call's media server (LiveKit)")
                    elif time.monotonic() - reconnecting_since >= self.RECONNECT_S:
                        await self._meeting_gone(LOST.format(server=self._server))
                        return
                    continue
            reconnecting_since = None
            if reading is None or not reading.get("inCall"):
                lost += 1
                if lost >= self.LOST_READS:
                    await self._meeting_gone(f"The La Suite Meet call page on {self._server} closed")
                    return
                continue
            lost = 0
            self._take(reading)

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
        logger.error(f"La Suite Meet call ended with an error: {error}")
        self._set_state(MeetingState.ERROR)

    async def _close_meeting(self) -> None:
        """The guard and the listener come off, the page leaves La Suite Meet's pages, and what the browser kept for the server's origin
        is cleared again (spec, decision 5): the room is never in a call, or waiting at one, behind a screensaver, and nothing of the
        join stays. The page may already be gone."""
        await self._guard_off()
        self._listen_off()
        if self._page is None:
            return
        try:
            if self._page.url.startswith(("http://", "https://")) and self._listed(self._page.url)[0]:
                await asyncio.wait_for(self._page.goto("about:blank"), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            pass
        await self._fresh_origin()

    async def _blank_page(self) -> None:
        try:
            await self._display.show_idle()
        except Exception:  # noqa: BLE001
            pass

    async def leave_meeting(self) -> None:
        if self._page is None:
            return
        await self._cancel_tasks()
        self._set_state(MeetingState.LEAVING)
        try:
            pressed = await asyncio.wait_for(self._press('[data-attr="controls-leave"]'), timeout=self.LEAVE_TIMEOUT_S)
            if pressed:
                # La Suite Meet tells LiveKit and goes to its /feedback page; the page is taken back whether it gets there or not
                await asyncio.sleep(0.5)
        except Exception as e:  # noqa: BLE001
            logger.warning(f"La Suite Meet's Leave did not confirm: {e}")
        await self._close_meeting()
        await self._blank_page()
        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left the La Suite Meet call")

    def _require_meeting(self) -> None:
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise RuntimeError("Not in a meeting")

    async def _confirm_toggle(self, key: str, wanted_on: bool, refusal: str) -> Dict[str, Any]:
        """Read the page until the toggle `key` shows the state asked for (on: not pressed), or refuse in words."""
        deadline = time.monotonic() + self.CONFIRM_S
        while True:
            reading = await self._read()
            toggle = reading.get(key) if reading else None
            if isinstance(toggle, dict) and toggle.get("off") is (not wanted_on):
                return reading
            if time.monotonic() >= deadline:
                raise MeetingControlError(refusal)
            await asyncio.sleep(self.POLL_S)

    async def _set_toggle(self, key: str, labels: Sequence[str], on: bool, what: str) -> None:
        reading = await self._read()
        toggle = reading.get(key) if reading else None
        if not isinstance(toggle, dict):
            raise MeetingControlError(f"La Suite Meet shows no {what} button")
        if toggle.get("off") is (not on):
            self._take(reading)
            return
        if toggle.get("disabled"):
            raise MeetingControlError(f"La Suite Meet's {what} button is disabled: the call's host does not let participants use theirs")
        await self._press("button[aria-label]", labels)
        verb = {("microphone", True): "unmute the microphone", ("microphone", False): "mute the microphone",
                ("camera", True): "turn the camera on", ("camera", False): "turn the camera off"}[(what, on)]
        reading = await self._confirm_toggle(key, on, f"La Suite Meet did not {verb}")
        self._take(reading)

    async def set_mute(self, muted: bool, joining: bool = False) -> bool:
        """The microphone to the state asked for (True is muted), by the page's own toggle; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        await self._set_toggle("mic", MIC_LABELS, not muted, "microphone")
        return self._muted

    async def set_camera(self, on: bool, joining: bool = False) -> bool:
        """The camera to the state asked for (True is on), by the page's own toggle; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        await self._set_toggle("camera", CAMERA_LABELS, on, "camera")
        return self._camera_on

    async def toggle_mute(self) -> bool:
        self._require_meeting()
        await self._read_state()
        return await self.set_mute(not self._muted)

    async def toggle_camera(self) -> bool:
        self._require_meeting()
        await self._read_state()
        return await self.set_camera(not self._camera_on)

    async def _set_hand(self, up: bool) -> None:
        reading = await self._read()
        current = reading.get("hand") if reading else None
        if current is None:
            raise MeetingControlError("La Suite Meet shows no Raise hand button")
        if current == up:
            return
        await self._press(f'[data-attr="controls-hand-{"raise" if up else "lower"}"]')
        deadline = time.monotonic() + self.CONFIRM_S
        while True:
            reading = await self._read()
            if reading is not None and reading.get("hand") is bool(up):
                self._take(reading)
                return
            if time.monotonic() >= deadline:
                raise MeetingControlError("La Suite Meet did not raise the room's hand" if up else "La Suite Meet did not lower the room's hand")
            await asyncio.sleep(self.POLL_S)

    async def control(self, name: str, value: Any = None) -> Dict[str, Any]:
        """A control from the table (see MeetingProvider.control); the answer is the control model as it is afterwards."""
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
        elif name == "raise_hand":
            reading = await self._read_state()
            await self._set_hand(value if isinstance(value, bool) else not bool((reading or {}).get("hand")))
        else:
            raise MeetingControlError("Not available in a La Suite Meet call")
        await self._read_state()
        return info.controls

    async def diagnostics(self) -> Dict[str, Any]:
        """The page's last reading of the call."""
        self._require_meeting()
        return await self._read() or {}


__all__ = ["LaSuiteMeetProvider", "NOT_A_LSM_LINK", "SIGN_IN", "lsm_controls"]
