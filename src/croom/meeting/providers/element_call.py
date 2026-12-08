"""
Element Call (Matrix), on servers the organization names (spec 2026-12-08 Element Call). The TV's page goes to Element Call's own
standalone page on the call server and the room signs in there with its own Matrix account (the key file, decision 5 way (b)): it types
the account into Element Call's sign-in page on the call server whose config.json names the account's homeserver, and on no other. Then
it opens the call, sets the microphone and the camera in the lobby, presses Join call (or Request to join call, and waits to be let in),
and reads the page every second. Element Call's buttons carry test markers (data-testid: login_*, lobby_joinCall, incall_mute,
incall_videomute, incall_leave), and its microphone and camera buttons say whether each is on (role="switch", aria-checked); the views
that end a join carry none, and are read by their English titles, so the page is opened in English (lang=en).

Every host the TV's page reaches is on the room's list (meeting.element_call_domains): while the provider has the page, a page load, a
request the call needs (the homeserver's /_matrix/ and the media server's authorization service) or a WebSocket to a host off the list
ends the join, naming it; any other request off the list (analytics) is refused. The sound and picture travel over WebRTC to the
addresses the media server gives, which a browser cannot filter by name.

The Matrix session Element Call keeps in the browser's storage for the call server is ended on the homeserver (the Client-Server API's
logout, with the session's own token, from the call's page, as Element Call's own sign-out does) at the end of every meeting, however
it ended, and the storage of the call server and the homeserver is cleared; both happen again before each join, and the storage is
cleared when the provider starts. The password is typed into the sign-in page's field and nowhere else: never in a URL, a log line or
an error. The call's link holds the call's key in its fragment: the journal names only the call and its server.
"""

import asyncio
import json
import logging
import re
import time
from typing import Any, Dict, List, Optional, Sequence, Tuple
from urllib.parse import urlsplit

from croom.core.config import Config
from croom.links import ElementCallLink, jitsi_domain, jitsi_domains, link_element_call
from croom.meeting.element_call_auth import read_account
from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingProvider, MeetingState

logger = logging.getLogger(__name__)

NOT_AN_EC_LINK = "This is not a link to a call on one of the room's Element Call servers"
NO_ACCOUNT = ("Element Call needs the room's Matrix account, and the room has none it can read: upload it in Settings, Meetings, "
              "Element Call room account")
OFF_LIST = "Element Call went on to {host}, which is not one of the room's Element Call servers: add it in Settings, Meetings"
NO_CONFIG = "Element Call on {server} gave no config.json naming its homeserver, so the room cannot tell where it would sign in"
OTHER_HOMESERVER = ("Element Call on {server} signs in to {homeserver}, and the room's account is on {account}: the room signs in only "
                    "on a call server whose config.json names its account's homeserver")
HOMESERVER_OFF_LIST = ("Element Call on {server} signs in to {homeserver}, which is not one of the room's Element Call servers: add it "
                       "in Settings, Meetings")
SIGN_IN_REFUSED = ("The homeserver {homeserver} refused the room's Matrix account (wrong user or password): upload the account again in "
                   "Settings, Meetings")
SIGN_IN_FAILED = "The homeserver {homeserver} did not sign the room in (it answered {status})"
SIGN_IN_SLOW = "Element Call on {server} did not sign the room in within {seconds} seconds"
ASKED_GUEST = ("Element Call on {server} asked the room to join as a guest after it signed in, and the room joins only with its own "
               "account")
NOT_LET_IN = "The meeting's members did not let the room in"
NOBODY_LET_IN = "Nobody let the room in within {minutes} minutes"
PRIVATE = "The call's Matrix room is private: invite the room's account to it"
NOT_FOUND = "There is no such call on {server}: check the link"
BANNED = "The room's account is banned from the call's Matrix room"
REMOVED = "A member removed the room from the call"
# Synapse hides a private room from a non-member and answers a join with no reason Element Call names, so a private room, a room ID
# the homeserver does not know and a ban all end in its "Something went wrong" (seen in containers against Synapse 1.166)
NOT_OPENED = ("Element Call on {server} could not open the call (Something went wrong): check the link, and that the call's Matrix room "
              "lets the room's account in (invited, and not banned)")
LOST = "The TV lost its connection to the Element Call call on {server}"
NOT_ENGLISH = ("Element Call's page on {server} did not open in English ({lang}), and the room reads the views that end a join by their "
               "English titles")
# The views that end a join or a call, by their English titles (Element Call's locales/en/app.json: group_call_loader, error); none
# carries a marker. Any other error title is said as it is.
END_TITLES = {
    "Access denied": NOT_LET_IN,
    "Banned": BANNED,
    "Call not found": NOT_FOUND,
    "Call ended": REMOVED,
    "Connection lost": LOST,
}
ERROR_TITLES = ("Something went wrong", "Failed to connect to Livekit server", "Failed to start Livekit connection", "Connection timeout",
                "Insufficient capacity", "Incompatible browser", "Opened in another tab", "Call is not supported",
                "Homeserver does not support Matrix 2.0 calls", "Failed to create call")
# The paths of a request the call needs, on a host off the list: the join ends on it rather than waiting for the page to fail
NEEDED = re.compile(r"^/(_matrix/|\.well-known/matrix/|livekit/|sfu/get|get_token)")
LOGIN_ANSWER = re.compile(r"/_matrix/client/(r0|v3)/login/?$")
ANALYTICS_OFF = "matrix-setting-opt-in-analytics"   # Element Call's src/settings/settings.ts: null is undecided, false is no
SESSION = "matrix-auth-store"                       # Element Call's src/ClientContext.tsx: the session it keeps

# The page's WebSockets, refused off the list. Playwright's WebSocket routes cannot be taken off a page again, so a script that runs
# only on the room's listed hosts wraps the page's WebSocket and remembers the address it refused (window.__croomRefusedSocket)
SOCKET_GUARD = r"""(listed) => {
  const hostOf = (u) => (u.port && u.port !== "443" ? `${u.hostname}:${u.port}` : u.hostname);
  if (!listed.includes(hostOf(location))) return;
  const Native = window.WebSocket;
  if (!Native || Native.__croomGuarded) return;
  const Guarded = new Proxy(Native, {
    construct(target, args) {
      let address = null;
      try { address = new URL(String(args[0]), location.href); } catch (e) { address = null; }
      if (address && !listed.includes(hostOf(address))) {
        window.__croomRefusedSocket = address.href;
        throw new DOMException("Refused by the room: not one of its Element Call servers", "SecurityError");
      }
      return Reflect.construct(target, args);
    },
  });
  Guarded.__croomGuarded = true;
  window.WebSocket = Guarded;
}"""

# One reading of Element Call's page: what the room needs of it (spec, section 2). A switch is {on, disabled} or null.
SNAPSHOT = r"""() => {
  const q = (id) => document.querySelector(`[data-testid="${id}"]`);
  const asSwitch = (e) => (e && e.getAttribute("role") !== "switch" ? e.querySelector('[role="switch"]') || e : e);
  const toggle = (e) => {
    e = asSwitch(e);
    if (!e) return null;
    return { on: e.getAttribute("aria-checked") === "true",
             disabled: !!e.disabled || e.getAttribute("aria-disabled") === "true" || e.getAttribute("aria-busy") === "true" };
  };
  const join = q("lobby_joinCall");
  const leave = q("incall_leave");
  const titles = Array.from(document.querySelectorAll("h1, h2, h3")).map((h) => (h.textContent || "").trim()).filter(Boolean);
  const body = document.body ? (document.body.innerText || "") : "";
  const reconnecting = Array.from(document.querySelectorAll('[data-state="open"]')).some((e) => /Reconnecting/.test(e.textContent || ""));
  let session = false;
  try { session = !!localStorage.getItem("matrix-auth-store"); } catch (e) { session = false; }
  return {
    url: location.href,
    path: location.pathname,
    lang: (document.documentElement.getAttribute("lang") || "").toLowerCase(),
    login: !!q("login_username") && !!q("login_password") && !!q("login_login"),
    loginReady: !!q("login_login") && !q("login_login").disabled,
    guest: !!q("joincall_displayName"),
    join: join ? { disabled: !!join.disabled || join.getAttribute("aria-disabled") === "true" } : null,
    inCall: !join && !!leave,
    mic: toggle(q("incall_mute")),
    camera: toggle(q("incall_videomute")),
    titles: titles.slice(0, 8),
    notJoinable: /is not joinable/.test(body),
    ended: /your call has ended\./.test(body),
    reconnecting: reconnecting,
    session: session,
    refusedSocket: window.__croomRefusedSocket || "",
  };
}"""

# Press, as a click, the element a data-testid names (the switch inside it, when it holds one); whether there was one to press
PRESS = """(id) => {
  const found = document.querySelector(`[data-testid="${id}"]`);
  if (!found) return false;
  const target = found.getAttribute("role") === "switch" || found.tagName === "BUTTON" ? found : (found.querySelector("button") || found);
  if (target.disabled) return false;
  target.click();
  return true;
}"""

# The session left in the call server's storage, ended on its homeserver with its own token: the Client-Server API's logout, as
# Element Call's own sign-out does. The token never leaves the page; the answer is only what happened.
END_SESSION = """async (homeserver) => {
  let session = null;
  try { session = JSON.parse(localStorage.getItem("matrix-auth-store") || "null"); } catch (e) { session = null; }
  if (!session || !session.access_token) return "none";
  if (!homeserver) return "no homeserver";
  try {
    const answer = await fetch(homeserver.replace(/\\/+$/, "") + "/_matrix/client/v3/logout", {
      method: "POST", headers: { Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" }, body: "{}" });
    return answer.ok || answer.status === 401 ? "ended" : "status " + answer.status;
  } catch (e) {
    return "unreachable";
  }
}"""


def first_line(error: BaseException) -> str:
    """An error's first line for the journal, at most 120 characters; its kind when it has no words (a timeout has none)."""
    lines = str(error).strip().splitlines()
    return lines[0][:120] if lines else type(error).__name__


def ec_controls(reading: Dict[str, Any], muted: bool, camera_on: bool, magnify: Dict[str, Any]) -> Dict[str, Any]:
    """The table's control model (spec 2026-10-13, section 3) from a reading of Element Call's page: the microphone and the camera when
    their switches are there and not busy, and leaving; nothing else of the page (spec 2026-12-08 Element Call, section 5). The hand is
    in the reactions menu, by its words only, and is not offered."""
    def usable(toggle) -> bool:
        return isinstance(toggle, dict) and not toggle.get("disabled")
    return {
        "mute": {"available": usable(reading.get("mic")), "on": not muted},
        "camera": {"available": usable(reading.get("camera")), "on": camera_on},
        "raise_hand": {"available": False, "on": False},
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


class ElementCallProvider(MeetingProvider):
    """Joins Element Call calls on the room's own servers, by driving Element Call's own page on the TV, signed in with the room's
    Matrix account."""

    CONNECT_TIMEOUT_S = 90     # from the first page to being in the call
    SIGN_IN_TIMEOUT_S = 30     # from the sign-in page to a session
    LOBBY_TIMEOUT_S = 300      # waiting for a member to let the room in
    RECONNECT_S = 30           # the reconnecting notice open this long, and the call is lost (spec, decision 10)
    POLL_S = 0.25              # the page read while joining
    WATCH_S = 1.0              # and in the call
    CONFIRM_S = 5              # a press shows its new state within this, or is a refusal
    PAGE_CALL_TIMEOUT_S = 10
    LEAVE_TIMEOUT_S = 8
    LOST_READS = 10            # this many reads in a row without the call, and it is gone

    def __init__(self, servers: Sequence[str], credentials_path: str = "", display=None):
        super().__init__()
        self._servers: List[str] = jitsi_domains(servers)
        self._credentials_path = credentials_path or ""
        # The TV display (spec 2026-10-07 TV, section 4.3) owns the browser; this provider borrows its page.
        self._display = display
        self._page = None
        self._guarded = None          # the page the guard is on
        self._listening = None        # the page whose answers to the sign-in are read
        self._scripted: set = set()   # the pages the WebSocket guard script is on (it cannot be taken off)
        self._left_for = ""           # an address the guard refused, while joining or in the call
        self._noted: set = set()      # hosts whose refused requests were said in the journal
        self._logins: List[int] = []  # the statuses of the homeserver's answers to the page's sign-in, not read yet
        self._join_task: Optional[asyncio.Task] = None
        self._watcher: Optional[asyncio.Task] = None
        self._sweep_task: Optional[asyncio.Task] = None
        self._session_lock = asyncio.Lock()
        self._muted = False
        self._camera_on = True
        self._server = ""
        self._homeserver = ""         # the homeserver's host, as config.json names it
        self._homeserver_url = ""     # and its address
        self._reset_meeting()

    @classmethod
    def from_config(cls, config: Config, display=None) -> "ElementCallProvider":
        servers = jitsi_domains(config.meeting.element_call_domains)
        if not servers:
            logger.warning("meeting.platforms names element_call, but meeting.element_call_domains names no server: the room has no "
                           "Element Call call it can join. Name the servers in Settings, Meetings")
        return cls(servers, credentials_path=config.meeting.element_call_credentials_path, display=display)

    def _reset_meeting(self) -> None:
        self._magnifier = Magnifier()
        self._reading: Dict[str, Any] = {}

    @property
    def name(self) -> str:
        return "element_call"

    @property
    def display_name(self) -> str:
        return "Element Call"

    @property
    def servers(self) -> List[str]:
        return list(self._servers)

    # Asked of the provider the room built: an Element Call link is known by the room's own list, not by its shape
    def can_handle_url(self, url: str) -> bool:  # type: ignore[override]
        return link_element_call(url, self._servers) is not None

    def extract_meeting_id(self, url: str) -> Optional[str]:  # type: ignore[override]
        found = link_element_call(url, self._servers)
        return (found.name or found.room_id) if found else None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        if self._display is None:
            raise RuntimeError("The Element Call provider needs the TV display")
        logger.info(f"Element Call provider ready for {', '.join(self._servers) or 'no server'}")
        # A meeting a crash or a power cut ended left its session in the profile: cleared now, with no page of the servers opened
        if self._servers:
            self._sweep_task = asyncio.create_task(self._sweep())

    async def _sweep(self) -> None:
        try:
            context = self._display.context
            pages = list(context.pages) if context is not None else []
            if pages:
                await self._clear_storage(pages[0], self._servers)
        except Exception as e:  # noqa: BLE001 - the next join clears it again
            logger.warning(f"Could not clear what the browser keeps for the Element Call servers: {e}")

    async def shutdown(self) -> None:
        await self._cancel_tasks()
        if self._state == MeetingState.CONNECTED:
            await self.leave_meeting()
        await self._guard_off()
        self._listen_off()
        self._page = None

    async def _cancel_tasks(self) -> None:
        current = asyncio.current_task()
        for attribute in ("_watcher", "_join_task", "_sweep_task"):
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
    # The guard: no host off the list while the provider has the TV (spec, decision 2)
    # ------------------------------------------------------------------

    def _listed(self, url: str) -> Tuple[bool, str]:
        """(whether the address is on one of the room's servers, its host as the list compares it)."""
        try:
            parts = urlsplit(url)
        except ValueError:
            return False, ""
        if parts.scheme not in ("http", "https", "ws", "wss"):
            return True, ""            # about:blank, data: and blob: are no server's
        host = jitsi_domain(parts.netloc) or parts.netloc
        return host in self._servers, host

    async def _guard(self, route) -> None:
        request = route.request
        listed, host = self._listed(request.url)
        if listed:
            await route.fallback()
            return
        try:
            top = request.is_navigation_request() and request.frame.parent_frame is None
        except Exception:  # noqa: BLE001 - a request with no frame (a worker's) is no page
            top = False
        try:
            path = urlsplit(request.url).path
        except ValueError:
            path = ""
        await route.abort("blockedbyclient")
        if top or NEEDED.match(path):
            if not self._left_for:
                self._left_for = request.url
        elif host not in self._noted:
            self._noted.add(host)
            logger.info(f"Refused Element Call's requests to {host}, which is not one of the room's Element Call servers")

    async def _guard_on(self) -> None:
        if self._guarded is self._page:
            return
        await self._guard_off()
        await self._page.route("**/*", self._guard)
        if id(self._page) not in self._scripted:
            await self._page.add_init_script(script=f"({SOCKET_GUARD})({json.dumps(self._servers)})")
            self._scripted.add(id(self._page))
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
    # The homeserver's answers to the page's sign-in (spec, decision 5)
    # ------------------------------------------------------------------

    def _on_response(self, response) -> None:
        try:
            if response.request.method == "POST" and LOGIN_ANSWER.search(urlsplit(response.url).path):
                self._logins.append(int(response.status))
        except Exception:  # noqa: BLE001
            return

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

    # ------------------------------------------------------------------
    # Reading and pressing the page
    # ------------------------------------------------------------------

    async def _evaluate(self, script: str, arg: Any = None) -> Any:
        return await asyncio.wait_for(self._page.evaluate(script, arg), timeout=self.PAGE_CALL_TIMEOUT_S)

    async def _read(self) -> Optional[Dict[str, Any]]:
        """A reading of the page; None while it is between two pages, or gone."""
        try:
            reading = await self._evaluate(SNAPSHOT)
        except Exception:  # noqa: BLE001
            return None
        if not isinstance(reading, dict):
            return None
        if reading.get("refusedSocket") and not self._left_for:
            self._left_for = str(reading["refusedSocket"])
        return reading

    async def _press(self, marker: str) -> bool:
        """Press the page's button by its marker, as a click on it. Whether there was one to press."""
        try:
            return bool(await self._evaluate(PRESS, marker))
        except Exception as e:  # noqa: BLE001 - the button went before it was pressed: the next reading says what is there
            logger.debug(f"Could not press {marker}: {e}")
            return False

    async def _clear_storage(self, page, servers: Sequence[str]) -> None:
        """Everything the browser keeps for the servers' origins, cleared: local storage (where Element Call keeps its session),
        IndexedDB (its Matrix client's stores), cookies, caches."""
        session = None
        try:
            session = await asyncio.wait_for(page.context.new_cdp_session(page), timeout=self.PAGE_CALL_TIMEOUT_S)
            for server in servers:
                await asyncio.wait_for(session.send("Storage.clearDataForOrigin", {"origin": f"https://{server}", "storageTypes": "all"}),
                                       timeout=self.PAGE_CALL_TIMEOUT_S)
        finally:
            if session is not None:
                try:   # a page whose own code hangs holds the detach too (found against the real stack): never wait on it
                    await asyncio.wait_for(session.detach(), timeout=self.PAGE_CALL_TIMEOUT_S)
                except Exception:  # noqa: BLE001
                    pass

    async def _end_session(self) -> None:
        """The session the call server's storage holds, ended on its homeserver with its own token, from a page of the call server that
        runs nothing of Element Call (its config.json); then the storage of the call server and the homeserver cleared. The page may be
        anywhere, or gone."""
        if not self._server or self._page is None:
            return
        async with self._session_lock:
            try:
                await asyncio.wait_for(self._page.goto(f"https://{self._server}/config.json", wait_until="domcontentloaded"),
                                       timeout=self.PAGE_CALL_TIMEOUT_S)
                ended = await self._evaluate(END_SESSION, self._homeserver_url)
                if ended not in ("none", "ended"):
                    logger.warning(f"The room's Matrix session on {self._homeserver or self._server} may not have ended ({ended})")
                elif ended == "ended":
                    logger.info(f"Signed the room out of {self._homeserver or self._server}")
            except Exception as e:  # noqa: BLE001 - the storage is cleared in any case
                logger.warning(f"Could not end the room's Matrix session on {self._homeserver or self._server}: "
                               f"{first_line(e)}")
            try:
                await self._clear_storage(self._page, [s for s in (self._server, self._homeserver) if s])
            except Exception as e:  # noqa: BLE001
                logger.warning(f"Could not clear what the browser keeps for {self._server}: {e}")

    def _left_words(self) -> str:
        _, host = self._listed(self._left_for)
        return OFF_LIST.format(host=host or "another server")

    def _ended_words(self, reading: Dict[str, Any]) -> Optional[str]:
        """Why the page says the join or the call is over, in words for the table; None when it does not say so."""
        if reading.get("notJoinable"):
            return PRIVATE
        for title in reading.get("titles") or ():
            if title in END_TITLES:
                return END_TITLES[title].format(server=self._server)
        for title in reading.get("titles") or ():
            if title == "Something went wrong" and self._state != MeetingState.CONNECTED:
                return NOT_OPENED.format(server=self._server)
            if title in ERROR_TITLES:
                return f"Element Call on {self._server} could not open the call ({title})"
        return None

    def _check(self, reading: Optional[Dict[str, Any]]) -> None:
        """Raise, in words for the table, when the page says the join cannot go on."""
        if self._left_for:
            raise RuntimeError(self._left_words())
        if reading is None:
            return
        listed, _ = self._listed(str(reading.get("url") or ""))
        if not listed:
            self._left_for = str(reading["url"])
            raise RuntimeError(self._left_words())
        words = self._ended_words(reading)
        if words:
            raise RuntimeError(words)

    # ------------------------------------------------------------------
    # Joining
    # ------------------------------------------------------------------

    async def join_meeting(self, meeting_url: str, display_name: str = "Conference Room",
                           camera_on: bool = True, mic_on: bool = True,
                           passcode: Optional[str] = None) -> MeetingInfo:
        if self._display is None:
            raise RuntimeError("Provider not initialized")
        link = link_element_call(meeting_url, self._servers)
        if link is None:
            raise ValueError(NOT_AN_EC_LINK)
        account = read_account(self._credentials_path)
        if account is None:
            raise RuntimeError(NO_ACCOUNT)
        self._page = await self._display.claim()
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on
        self._reset_meeting()
        self._server, self._homeserver, self._homeserver_url = link.server, "", ""
        self._left_for, self._logins, self._noted = "", [], set()
        # The call's page without its key: the key stays in the address the room opens, never in what the room keeps or shows
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=link.name or link.room_id, meeting_url=link.page,
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the Element Call call {link.journal}")
        try:
            await self._guard_on()
            await self._read_config(account)
            await self._end_session()             # a session an earlier meeting left, ended before anything else
            await self._sign_in(account)
            await self._goto(link.url, what="the call")
            await self._join(link, mic_on, camera_on)
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the Element Call call {link.journal}")
            return self._current_meeting
        except asyncio.CancelledError:
            await self._close_meeting()
            self._current_meeting = None
            raise
        except Exception as e:
            # Not in, for whatever reason: the room signs out, the TV has its screensaver back, and the table says why
            await self._close_meeting()
            await self._blank_page()
            if self._current_meeting is not None:
                self._current_meeting.error_message = str(e)
                self._current_meeting.waiting = ""
            self._set_state(MeetingState.ERROR)
            logger.error(f"Element Call join failed: {e}")
            raise
        finally:
            if self._join_task is asyncio.current_task():
                self._join_task = None

    async def _goto(self, url: str, what: str, wait_until: str = "commit") -> None:
        """Send the TV's page to a page of the call server; one the guard refuses is said in words. Playwright's own words are not
        repeated: they hold the address, and the call's holds its key."""
        try:
            await self._page.goto(url, wait_until=wait_until, timeout=self.CONNECT_TIMEOUT_S * 1000)
        except Exception as e:  # noqa: BLE001
            if self._left_for:
                raise RuntimeError(self._left_words()) from None
            reason = re.search(r"net::ERR_[A-Z_]+", str(e))
            raise RuntimeError(f"The Element Call server {self._server} could not be reached for {what}"
                               + (f" ({reason.group(0)})" if reason else "")) from None

    async def _read_config(self, account: Dict[str, str]) -> None:
        """The call server's config.json: the homeserver Element Call signs in to, which must be on the list and be the account's
        (spec, decision 5). Analytics are turned off in the origin's own storage before any page of Element Call runs (decision 11)."""
        await self._goto(f"https://{self._server}/config.json", what="its config.json", wait_until="domcontentloaded")
        self._check(None)
        try:
            config = await self._evaluate("async () => { const r = await fetch('/config.json', {cache: 'no-store'}); "
                                          "return r.ok ? await r.json() : null; }")
        except Exception:  # noqa: BLE001
            config = None
        servers = config.get("default_server_config") if isinstance(config, dict) else None
        homeserver = servers.get("m.homeserver") if isinstance(servers, dict) else None
        base_url = homeserver.get("base_url") if isinstance(homeserver, dict) else None
        host = jitsi_domain(base_url) if isinstance(base_url, str) and base_url.startswith("https://") else ""
        if not host:
            raise RuntimeError(NO_CONFIG.format(server=self._server))
        if host not in self._servers:
            raise RuntimeError(HOMESERVER_OFF_LIST.format(server=self._server, homeserver=host))
        if host != account["homeserver"]:
            raise RuntimeError(OTHER_HOMESERVER.format(server=self._server, homeserver=host, account=account["homeserver"]))
        self._homeserver, self._homeserver_url = host, f"https://{host}"

    async def _analytics_off(self) -> None:
        try:
            await self._evaluate(f"() => localStorage.setItem({json.dumps(ANALYTICS_OFF)}, 'false')")
        except Exception as e:  # noqa: BLE001 - an analytics host off the list is refused in any case
            logger.warning(f"Could not turn Element Call's analytics off on {self._server}: {first_line(e)}")

    async def _sign_in(self, account: Dict[str, str]) -> None:
        """Element Call's own sign-in page, filled as a person fills it, on the call server whose config.json names the account's
        homeserver; the homeserver's answer to it says whether the room is in. The password goes into the field and nowhere else."""
        await self._analytics_off()
        self._listen_on()
        await self._goto(f"https://{self._server}/login", what="its sign-in page")
        deadline = time.monotonic() + self.SIGN_IN_TIMEOUT_S
        pressed = False
        while True:
            reading = await self._read()
            self._check(reading)
            for status in self._logins:
                if status == 403:
                    raise RuntimeError(SIGN_IN_REFUSED.format(homeserver=self._homeserver))
                if status != 200:
                    raise RuntimeError(SIGN_IN_FAILED.format(homeserver=self._homeserver, status=status))
            if reading is not None and reading.get("session") and reading.get("path") != "/login":
                logger.info(f"Signed the room in to {self._homeserver} as {account['user']}")
                self._listen_off()
                return
            if reading is not None and not pressed and reading.get("login") and reading.get("loginReady"):
                pressed = await self._fill_sign_in(account)
            if time.monotonic() >= deadline:
                raise RuntimeError(SIGN_IN_SLOW.format(server=self._server, seconds=self.SIGN_IN_TIMEOUT_S))
            await asyncio.sleep(self.POLL_S)

    async def _fill_sign_in(self, account: Dict[str, str]) -> bool:
        try:
            await asyncio.wait_for(self._page.fill('[data-testid="login_username"]', account["user"], force=True),
                                   timeout=self.PAGE_CALL_TIMEOUT_S)
            await asyncio.wait_for(self._page.fill('[data-testid="login_password"]', account["password"], force=True),
                                   timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001 - the page changed under the room (its words are not kept: the field held the password)
            logger.debug("Could not type the room's account into Element Call's sign-in page")
            return False
        return await self._press("login_login")

    def _wait(self) -> None:
        """The lobby state: waiting for a member of the call's Matrix room to let the room in."""
        if self._current_meeting is not None:
            self._current_meeting.waiting = "host"
        if self._state != MeetingState.IN_LOBBY:
            self._set_state(MeetingState.IN_LOBBY)
            logger.info("Waiting to be let into the Element Call call")

    async def _join(self, link: ElementCallLink, mic_on: bool, camera_on: bool) -> None:
        """The lobby as a person goes through it (the microphone and the camera, then Join call), or the request to join and the wait
        for a member to let the room in, until the room is in the call (spec, decisions 7 and 8)."""
        deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
        pressed = False
        while True:
            reading = await self._read()
            self._check(reading)
            if reading is not None:
                if reading.get("inCall"):
                    if self._current_meeting is not None:
                        self._current_meeting.waiting = ""
                    await self._start_as(mic_on, camera_on)
                    return
                lang = str(reading.get("lang") or "")
                if lang and not lang.startswith("en"):
                    raise RuntimeError(NOT_ENGLISH.format(server=link.server, lang=lang))
                if reading.get("guest") or reading.get("login"):
                    raise RuntimeError(ASKED_GUEST.format(server=link.server))
                join = reading.get("join")
                if isinstance(join, dict):
                    if not pressed and not join.get("disabled"):
                        await self._set_in_lobby(reading, mic_on, camera_on)
                        pressed = await self._press("lobby_joinCall")
                    elif pressed and join.get("disabled") and self._state != MeetingState.IN_LOBBY:
                        # Request to join call was pressed: Element Call waits for a member to let the room in
                        self._wait()
                        deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
                    elif pressed and not join.get("disabled") and self._state == MeetingState.IN_LOBBY:
                        # let in: Element Call shows Join call again (KnockLobbyView, then the lobby)
                        pressed = False
            if time.monotonic() >= deadline:
                if self._state == MeetingState.IN_LOBBY:
                    raise RuntimeError(NOBODY_LET_IN.format(minutes=self.LOBBY_TIMEOUT_S // 60))
                raise RuntimeError(f"Element Call on {self._server} did not open the call within {self.CONNECT_TIMEOUT_S} seconds")
            await asyncio.sleep(self.POLL_S)

    async def _set_in_lobby(self, reading: Dict[str, Any], mic_on: bool, camera_on: bool) -> None:
        """The lobby's microphone and camera as Microphone on at join and Camera on at join say (the lobby has the call's own buttons,
        Element Call's CallFooter). A switch that does not change is said in the journal; the call's own is tried again after the join."""
        for key, marker, wanted_on in (("mic", "incall_mute", mic_on), ("camera", "incall_videomute", camera_on)):
            toggle = reading.get(key)
            if not isinstance(toggle, dict) or toggle.get("disabled") or toggle.get("on") is wanted_on:
                continue
            await self._press(marker)
            try:
                await self._confirm_toggle(key, wanted_on, f"Element Call did not turn the {'microphone' if key == 'mic' else 'camera'} "
                                                           f"{'on' if wanted_on else 'off'} in its lobby")
            except MeetingControlError as e:
                logger.warning(f"At the join: {e}")

    async def _start_as(self, mic_on: bool, camera_on: bool) -> None:
        """In the call, the microphone and the camera as the two settings say, by the page's own switches; what the page shows
        afterwards is what the table shows."""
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
            self._muted = not mic.get("on")
        if isinstance(camera, dict):
            self._camera_on = bool(camera.get("on"))
        self._reading = reading
        info = self._current_meeting
        if info is None:
            return
        info.is_muted, info.is_camera_on = self._muted, self._camera_on
        info.controls = ec_controls(reading, self._muted, self._camera_on, self._magnifier.state())

    async def _watch_meeting(self) -> None:
        """After connecting: the page is read every second into the model; an end view, the call-ended page, a host off the list, the
        reconnecting notice open for RECONNECT_S, or the call gone returns the room to idle or says what happened (decision 10)."""
        lost = 0
        reconnecting_since: Optional[float] = None
        while True:
            await asyncio.sleep(self.WATCH_S)
            reading = await self._read()
            if self._left_for:
                await self._meeting_gone(self._left_words())
                return
            if reading is not None:
                listed, _ = self._listed(str(reading.get("url") or ""))
                if not listed:
                    self._left_for = str(reading.get("url") or "")
                    await self._meeting_gone(self._left_words())
                    return
                words = self._ended_words(reading)
                if words:
                    await self._meeting_gone(words)
                    return
                if reading.get("ended"):
                    logger.info("Element Call ended the room's part in the call")
                    await self._meeting_gone(None)
                    return
                if reading.get("reconnecting"):
                    reconnecting_since = reconnecting_since or time.monotonic()
                    if time.monotonic() - reconnecting_since >= self.RECONNECT_S:
                        await self._meeting_gone(LOST.format(server=self._server))
                        return
                else:
                    reconnecting_since = None
            if reading is None or not reading.get("inCall"):
                lost += 1
                if lost >= self.LOST_READS:
                    await self._meeting_gone(f"The Element Call call page on {self._server} closed")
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
        logger.error(f"Element Call call ended with an error: {error}")
        self._set_state(MeetingState.ERROR)

    async def _close_meeting(self) -> None:
        """The room signs out of the homeserver and the servers' storage is cleared (spec, decision 5, "Where the session lands"), the
        page leaves Element Call's pages, and the guard and the listener come off: the room is never in a call, or waiting at one,
        behind a screensaver, and nothing of the session stays in the profile. The page may already be gone."""
        self._listen_off()
        if self._page is not None and self._guarded is self._page:
            await self._end_session()
        try:
            if self._page is not None and self._page.url.startswith(("http://", "https://")) and self._listed(self._page.url)[0]:
                await asyncio.wait_for(self._page.goto("about:blank"), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            pass
        await self._guard_off()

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
            pressed = await asyncio.wait_for(self._press("incall_leave"), timeout=self.LEAVE_TIMEOUT_S)
            if pressed:
                # Element Call leaves the call's Matrix session; the page is taken back whether it confirms or not
                await asyncio.sleep(0.5)
        except Exception as e:  # noqa: BLE001
            logger.warning(f"Element Call's End call did not confirm: {e}")
        await self._close_meeting()
        await self._blank_page()
        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left the Element Call call")

    def _require_meeting(self) -> None:
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise RuntimeError("Not in a meeting")

    async def _confirm_toggle(self, key: str, wanted_on: bool, refusal: str) -> Dict[str, Any]:
        """Read the page until the switch `key` shows the state asked for, or refuse in words."""
        deadline = time.monotonic() + self.CONFIRM_S
        while True:
            reading = await self._read()
            toggle = reading.get(key) if reading else None
            if isinstance(toggle, dict) and toggle.get("on") is wanted_on:
                return reading
            if time.monotonic() >= deadline:
                raise MeetingControlError(refusal)
            await asyncio.sleep(self.POLL_S)

    async def _set_toggle(self, key: str, marker: str, on: bool, what: str) -> None:
        reading = await self._read()
        toggle = reading.get(key) if reading else None
        if not isinstance(toggle, dict):
            raise MeetingControlError(f"Element Call shows no {what} button")
        if toggle.get("on") is on:
            self._take(reading)
            return
        if toggle.get("disabled"):
            raise MeetingControlError(f"Element Call's {what} button is busy or disabled")
        await self._press(marker)
        verb = {("microphone", True): "unmute the microphone", ("microphone", False): "mute the microphone",
                ("camera", True): "turn the camera on", ("camera", False): "turn the camera off"}[(what, on)]
        reading = await self._confirm_toggle(key, on, f"Element Call did not {verb}")
        self._take(reading)

    async def set_mute(self, muted: bool, joining: bool = False) -> bool:
        """The microphone to the state asked for (True is muted), by the page's own switch; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        await self._set_toggle("mic", "incall_mute", not muted, "microphone")
        return self._muted

    async def set_camera(self, on: bool, joining: bool = False) -> bool:
        """The camera to the state asked for (True is on), by the page's own switch; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        await self._set_toggle("camera", "incall_videomute", on, "camera")
        return self._camera_on

    async def toggle_mute(self) -> bool:
        self._require_meeting()
        await self._read_state()
        return await self.set_mute(not self._muted)

    async def toggle_camera(self) -> bool:
        self._require_meeting()
        await self._read_state()
        return await self.set_camera(not self._camera_on)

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
        else:
            raise MeetingControlError("Not available in an Element Call call")
        await self._read_state()
        return info.controls

    async def diagnostics(self) -> Dict[str, Any]:
        """The page's last reading of the call."""
        self._require_meeting()
        return await self._read() or {}


__all__ = ["ElementCallProvider", "NOT_AN_EC_LINK", "NO_ACCOUNT", "OFF_LIST", "ec_controls"]
