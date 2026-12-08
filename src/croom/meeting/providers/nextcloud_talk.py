"""
Nextcloud Talk, on servers the organization names (spec 2026-12-08 Nextcloud Talk). The TV's page goes to the conversation's public link
on the server, as a guest: everything the browser keeps for the server's origin is cleared before and after, the page is asked in
English, and the room presses Talk's own buttons, found by their English labels (Talk's web client carries no test markers). What the room
must know (in the call or not, a lobby, a call going on, who may start one, a recording, a consent asked, removed) it reads from Talk's
documented room API, asked from the page with the page's own session, which says it in numbers in every language (spec, decision 1). A
control whose button is not on the page is not offered.

A link is a Talk conversation only when its host is on the room's list (meeting.nextcloud_talk_domains), and while the provider has the
TV's page a page on any other host ends the join, naming it: a navigation the page starts there is refused, and one the server redirects
there (the guard sees only a navigation's first address) loads, and is read and ended. Nextcloud's login page (a conversation not open
to guests) ends it in words of its own.
"""

import asyncio
import logging
import re
import time
from typing import Any, Dict, List, Optional, Sequence, Tuple
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from croom.core.config import Config
from croom.links import NextcloudTalkLink, jitsi_domain, jitsi_domains, link_nextcloud_talk
from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingProvider, MeetingState

logger = logging.getLogger(__name__)

NOT_A_TALK_LINK = "This is not a link to a conversation on one of the room's Nextcloud Talk servers"
# How the join's error starts when Talk asks for the conversation's password; the room page looks for these words (app.js) and puts the
# link back with the passcode field.
PASSWORD_ASKED = "Nextcloud Talk needs the conversation's password"
PASSWORD_WRONG = f"{PASSWORD_ASKED}: the one that was typed is not it"
NOT_ENGLISH = "This Nextcloud server shows Talk in another language, and the room reads only its English page"
NOT_FOUND = "The room did not find Talk's {button} button: this Talk version may have changed it"
NOT_FOR_GUESTS = ("This Talk conversation does not let guests in, or does not exist: its moderator can allow guests in its "
                  "settings")
NOBODY_LET_IN = "Nobody let the room in within {minutes} minutes"
CONSENT = ("This call may be recorded, and Nextcloud Talk asks each person to agree: the room does not agree for the people in "
           "it")
OFF_LIST = "The call went on to {host}, which is not one of the room's Nextcloud Talk servers: add it in Settings, Meetings"
REMOVED = "The room was removed from the Talk conversation, or the conversation was deleted or closed to guests"
FORBIDDEN = "Nextcloud Talk no longer lets the room into this conversation"
DUPLICATE = "The room's guest session was opened a second time elsewhere, and Talk kept only one"
DROPPED = "Nextcloud Talk took the room out of the call"
RECORDED = "This meeting is being recorded."
# Where Talk's client sends a page that can no longer be in the conversation (src/router/router.ts)
END_PAGES = {"/apps/spreed/not-found": REMOVED, "/apps/spreed/forbidden": FORBIDDEN, "/apps/spreed/duplicate-session": DUPLICATE}

# Talk's English labels (spec, section 2), a keyboard shortcut sometimes after them: the toggles carry one of two each
MIC_LABELS = ("Mute audio", "Unmute audio")
CAMERA_LABELS = ("Disable video", "Enable video")
START, JOIN, LEAVE, NAME_SUBMIT = "Start call", "Join call", "Leave call", "Submit name and join"
# The participant's flags in the room API (Constants): in the call
IN_CALL = 1
LOBBY_IGNORED = 8          # the attendee permission "Can ignore lobby"
RECORDING = (1, 2)         # callRecording: a video or a sound recording under way

# One reading of Talk's page: what the room needs of it. A toggle is {off, disabled} or null; a button {label, disabled} or null.
SNAPSHOT = r"""([micLabels, cameraLabels, callLabels, leaveLabel, nameSubmit]) => {
  const all = (selector, within) => Array.from((within || document).querySelectorAll(selector));
  const label = (b) => (b.getAttribute("aria-label") || "").trim();
  const dialogs = all('[role="dialog"]');
  const outside = (b) => !dialogs.some((d) => d.contains(b));
  const disabled = (b) => b.disabled || b.getAttribute("aria-disabled") === "true";
  const labelled = (names, within, out) => all("button[aria-label]", within)
    .find((b) => (!out || outside(b)) && names.some((n) => label(b) === n || label(b).startsWith(n + " (")));
  const toggle = (names, within, out) => {
    const b = labelled(names, within, out);
    return b ? { off: label(b).startsWith(names[1]), disabled: disabled(b) } : null;
  };
  const button = (b) => (b ? { label: label(b), disabled: disabled(b) } : null);
  const nameDialog = dialogs.find((d) => all("button", d).some((b) => (b.textContent || "").trim() === nameSubmit));
  const device = dialogs.find((d) => labelled(callLabels, d, false));
  const state = document.getElementById("initial-state-spreed-talk-public-share-auth");
  let wrong = false;
  if (state) { try { wrong = !!JSON.parse(atob(state.value)).wrongpw; } catch (e) { wrong = false; } }
  return {
    url: location.href,
    path: location.pathname,
    lang: (document.documentElement.getAttribute("lang") || "").toLowerCase(),
    passwordPage: !!document.querySelector('form input[name="password"]'),
    wrongPassword: wrong,
    nameDialog: !!nameDialog,
    device: device ? { mic: toggle(micLabels, device, false), camera: toggle(cameraLabels, device, false),
                       call: button(labelled(callLabels, device, false)) } : null,
    call: button(labelled(callLabels, null, true)),
    mic: toggle(micLabels, null, true),
    camera: toggle(cameraLabels, null, true),
    leave: !!labelled([leaveLabel], null, true),
  };
}"""

# Press, as a click, the first enabled button with that label (or a shortcut after it), inside the open dialog or outside every dialog
PRESS = """([labels, inDialog]) => {
  const dialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
  const label = (b) => (b.getAttribute("aria-label") || "").trim();
  const found = Array.from(document.querySelectorAll("button[aria-label]")).find((b) =>
    !b.disabled && dialogs.some((d) => d.contains(b)) === inDialog && labels.some((n) => label(b) === n || label(b).startsWith(n + " (")));
  if (!found) return false;
  found.click();
  return true;
}"""

# The name dialog: the room's name in its field, then Enter, as Talk's field takes it (GuestWelcomeWindow.vue)
NAME = """([name, nameSubmit]) => {
  const dialog = Array.from(document.querySelectorAll('[role="dialog"]'))
    .find((d) => Array.from(d.querySelectorAll("button")).some((b) => (b.textContent || "").trim() === nameSubmit));
  const input = dialog ? dialog.querySelector('input[type="text"], input:not([type])') : null;
  if (!input) return false;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(input, name);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, bubbles: true }));
  return true;
}"""

# The password page's own form, posted with the password (Talk 25's PublicShareAuthForm.vue, 22's server template)
PASSWORD = """(password) => {
  const input = document.querySelector('form input[name="password"]');
  if (!input) return false;
  input.value = password;
  const form = input.form;
  if (typeof form.requestSubmit === "function") form.requestSubmit(); else form.submit();
  return true;
}"""

# Talk's documented OCS calls, from the page with its own session: the header tells Nextcloud's CSRF check that this is an API call
OCS = """async ([url, method, body]) => {
  const options = { method, credentials: "same-origin", headers: { "OCS-APIRequest": "true", "Accept": "application/json" } };
  if (body !== null) { options.headers["Content-Type"] = "application/json"; options.body = JSON.stringify(body); }
  const r = await fetch(url, options);
  let data = null;
  try { const j = await r.json(); data = j && j.ocs ? j.ocs.data : null; } catch (e) { data = null; }
  return { status: r.status, data };
}"""


def talk_controls(reading: Dict[str, Any], muted: bool, camera_on: bool, magnify: Dict[str, Any]) -> Dict[str, Any]:
    """The table's control model (spec 2026-10-13, section 3) from a reading of Talk's page: the microphone and the camera when their
    buttons carry one of their two labels and are enabled, and leaving; nothing else of the page (spec 2026-12-08 Nextcloud Talk,
    section 5)."""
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


class NextcloudTalkProvider(MeetingProvider):
    """Joins Talk calls on the room's own Nextcloud servers, by driving Talk's own page on the TV, as a guest."""

    CONNECT_TIMEOUT_S = 90     # from the first page to being in the call
    LOBBY_TIMEOUT_S = 300      # waiting for a host to let the room in, or for the call to start
    POLL_S = 1.0               # the page read, while joining and in the call
    API_S = 5.0                # the room API read while waiting and in the call
    API_JOINING_S = 1.0        # and at most this often while the room presses its way in
    PRESS_POLL_S = 0.25        # a press's new state looked for this often
    CONFIRM_S = 5              # a press shows its new state within this, or is a refusal
    BUTTON_WAIT_S = 20         # a button the room needs is on the page within this, or the join says which
    PAGE_REFRESH_S = 30        # Talk's page refreshes the conversation this often without the high-performance backend (App.vue)
    PAGE_CALL_TIMEOUT_S = 10
    LEAVE_TIMEOUT_S = 8
    LOST_READS = 10            # this many page reads in a row without the call, and it is gone

    def __init__(self, servers: Sequence[str], room_name: str = "Conference Room", display=None):
        super().__init__()
        self._servers: List[str] = jitsi_domains(servers)
        self._room_name = room_name
        # The TV display (spec 2026-10-07 TV, section 4.3) owns the browser; this provider borrows its page.
        self._display = display
        self._page = None
        self._guarded = None          # the page the guard is on
        self._headers_on = None       # the page asked to send Accept-Language: en
        self._left_for = ""           # an address the guard refused, while joining or in the call
        self._join_task: Optional[asyncio.Task] = None
        self._watcher: Optional[asyncio.Task] = None
        self._muted = False
        self._camera_on = True
        self._link: Optional[NextcloudTalkLink] = None
        self._reset_meeting()

    @classmethod
    def from_config(cls, config: Config, display=None) -> "NextcloudTalkProvider":
        servers = jitsi_domains(config.meeting.nextcloud_talk_domains)
        if not servers:
            logger.warning("meeting.platforms names nextcloud_talk, but meeting.nextcloud_talk_domains names no server: the room has no "
                           "Talk call it can join. Name the server in Settings, Meetings")
        return cls(servers, room_name=config.room.name or "Conference Room", display=display)

    def _reset_meeting(self) -> None:
        self._magnifier = Magnifier()
        self._reading: Dict[str, Any] = {}
        self._room: Dict[str, Any] = {}
        self._was_in = False          # the room API has answered for the room as a participant of the conversation

    @property
    def name(self) -> str:
        return "nextcloud_talk"

    @property
    def display_name(self) -> str:
        return "Nextcloud Talk"

    @property
    def servers(self) -> List[str]:
        return list(self._servers)

    @property
    def _server(self) -> str:
        return self._link.server if self._link else ""

    # Asked of the provider the room built: a Talk link is known by the room's own list, not by its shape
    def can_handle_url(self, url: str) -> bool:  # type: ignore[override]
        return link_nextcloud_talk(url, self._servers) is not None

    def extract_meeting_id(self, url: str) -> Optional[str]:  # type: ignore[override]
        found = link_nextcloud_talk(url, self._servers)
        return found.token if found else None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        if self._display is None:
            raise RuntimeError("The Nextcloud Talk provider needs the TV display")
        logger.info(f"Nextcloud Talk provider ready for {', '.join(self._servers) or 'no server'}")

    async def shutdown(self) -> None:
        await self._cancel_tasks()
        if self._state == MeetingState.CONNECTED:
            await self.leave_meeting()
        await self._guard_off()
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
    # The guard: no page off the list while the provider has the TV, and every page on it asked in English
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

    def _login(self, url: str) -> bool:
        """Whether an address is Nextcloud's login page on the conversation's server: where Talk sends a guest it does not let in."""
        try:
            parts = urlsplit(url)
        except ValueError:
            return False
        if self._link is None or (jitsi_domain(parts.netloc) or parts.netloc) != self._link.server:
            return False
        path = parts.path
        root = self._link.root
        if root and not path.startswith(root + "/"):
            return False
        return bool(re.match(r"^(/index\.php)?/login(/|$)", path[len(root):]))

    @staticmethod
    def _in_english(url: str) -> str:
        """The address with forceLanguage=en in its query, in place of any other (spec, decision 2)."""
        parts = urlsplit(url)
        query = [(key, value) for key, value in parse_qsl(parts.query, keep_blank_values=True) if key != "forceLanguage"]
        query.append(("forceLanguage", "en"))
        return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))

    async def _guard(self, route) -> None:
        request = route.request
        try:
            top = request.is_navigation_request() and request.frame.parent_frame is None
        except Exception:  # noqa: BLE001 - a request with no frame (a worker's) is no page
            top = False
        if top:
            listed, _ = self._listed(request.url)
            if not listed or self._login(request.url):
                self._left_for = request.url
                await route.abort("blockedbyclient")
                return
            if urlsplit(request.url).scheme in ("http", "https") and \
                    dict(parse_qsl(urlsplit(request.url).query)).get("forceLanguage") != "en":
                await route.fallback(url=self._in_english(request.url))
                return
        await route.fallback()

    async def _guard_on(self) -> None:
        if self._guarded is not self._page:
            await self._guard_off()
            await self._page.route("**/*", self._guard)
            self._guarded = self._page
        if self._headers_on is not self._page:
            try:
                await self._page.set_extra_http_headers({"Accept-Language": "en"})
                self._headers_on = self._page
            except Exception as e:  # noqa: BLE001 - forceLanguage alone asks the page in English
                logger.debug(f"Could not ask the TV's page for English: {e}")

    async def _guard_off(self) -> None:
        page, self._guarded = self._guarded, None
        if page is not None:
            try:
                await page.unroute("**/*", self._guard)
            except Exception:  # noqa: BLE001 - the page may already be gone
                pass
        page, self._headers_on = self._headers_on, None
        if page is not None:
            try:
                await page.set_extra_http_headers({})
            except Exception:  # noqa: BLE001
                pass

    # ------------------------------------------------------------------
    # Reading and pressing the page, and Talk's room API
    # ------------------------------------------------------------------

    async def _read(self) -> Optional[Dict[str, Any]]:
        """A reading of the page; None while it is between two pages, or gone."""
        try:
            reading = await asyncio.wait_for(
                self._page.evaluate(SNAPSHOT, [list(MIC_LABELS), list(CAMERA_LABELS), [START, JOIN], LEAVE, NAME_SUBMIT]),
                timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            return None
        return reading if isinstance(reading, dict) else None

    async def _press(self, labels: Sequence[str], in_dialog: bool = False) -> bool:
        """Press the page's button, as a click on it: Talk's buttons answer a click, and the page need not have drawn a frame since (a TV
        that is busy decoding video may not have). Whether there was one to press."""
        try:
            return bool(await asyncio.wait_for(self._page.evaluate(PRESS, [list(labels), in_dialog]), timeout=self.PAGE_CALL_TIMEOUT_S))
        except Exception as e:  # noqa: BLE001 - the button went before it was pressed: the next reading says what is there
            logger.debug(f"Could not press {list(labels)}: {e}")
            return False

    async def _ocs(self, path: str, method: str = "GET", body: Optional[Dict[str, Any]] = None) -> Tuple[int, Any]:
        """One of Talk's documented calls, from the page's own session: (status, the answer's data); (0, None) when it could not be asked."""
        url = f"{self._link.base}/ocs/v2.php/apps/spreed/api/{path}"
        try:
            answer = await asyncio.wait_for(self._page.evaluate(OCS, [url, method, body]), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception as e:  # noqa: BLE001 - the page is between two pages: asked again at the next turn
            logger.debug(f"Talk's API could not be asked ({path}): {e}")
            return 0, None
        if not isinstance(answer, dict):
            return 0, None
        return int(answer.get("status") or 0), answer.get("data")

    async def _room_state(self) -> Tuple[int, Dict[str, Any]]:
        """The room's state in the conversation (GET .../room/{token}): (status, its fields, or {}). A 200 for a session that is no
        participant is (404, {}): Talk finds a public conversation for any session and answers one that has not joined it yet, or was
        removed, with its defaults (no attendee, `lobbyState` 0, `canStartCall` false), which say nothing of the conversation."""
        status, data = await self._ocs(f"v4/room/{self._link.token}")
        room = data if isinstance(data, dict) else {}
        if status == 200 and not int(room.get("attendeeId") or 0):
            return 404, {}
        return status, room

    async def _fresh_origin(self) -> None:
        """Everything the browser keeps for the server's origin, cleared (spec, decision 15): cookies, local and session storage,
        IndexedDB, caches. No guest session, name, device choice or mute of an earlier join carries over."""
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

    def _left_words(self) -> str:
        if self._login(self._left_for):
            # Talk 25's page goes to the login page when its guest is removed (a real run, 2026-12-08)
            return REMOVED if self._was_in else NOT_FOR_GUESTS
        _, host = self._listed(self._left_for)
        return OFF_LIST.format(host=host or "another server")

    def _end_words(self, reading: Dict[str, Any]) -> Optional[str]:
        """Words for a page Talk's client sent away from the conversation, or None."""
        path = str(reading.get("path") or "")
        for end, words in END_PAGES.items():
            if path.endswith(end):
                return words
        return None

    def _check(self, reading: Optional[Dict[str, Any]]) -> None:
        """Raise, in words for the table, when the page says the join cannot go on."""
        if self._left_for:
            raise RuntimeError(self._left_words())
        if reading is None:
            return
        url = str(reading.get("url") or "")
        listed, _ = self._listed(url)
        if not listed or self._login(url):
            # The guard refuses every page off the list; a page that is on one all the same ends the join as the guard's refusal does
            self._left_for = url
            raise RuntimeError(self._left_words())
        words = self._end_words(reading)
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
        link = link_nextcloud_talk(meeting_url, self._servers)
        if link is None:
            raise ValueError(NOT_A_TALK_LINK)
        self._page = await self._display.claim()
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on
        self._reset_meeting()
        self._link, self._left_for = link, ""
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=link.token, meeting_url=link.url,
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the Talk conversation {link.token} on {link.server}")
        try:
            await self._guard_on()
            await self._fresh_origin()
            await self._goto(link.url)
            await self._join(display_name, mic_on, camera_on, (passcode or "").strip())
            await self._start_as(mic_on, camera_on)
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the Talk call {link.token} on {link.server}")
            return self._current_meeting
        except asyncio.CancelledError:
            await self._close_meeting()
            self._current_meeting = None
            raise
        except Exception as e:
            # Not in, for whatever reason: the TV has its screensaver back, so the room is never left waiting at a call, or on Talk's own
            # page, with nobody at the TV to see it. The table says why.
            await self._close_meeting()
            await self._blank_page()
            if self._current_meeting is not None:
                self._current_meeting.error_message = str(e)
                self._current_meeting.waiting = ""
            self._set_state(MeetingState.ERROR)
            logger.error(f"Nextcloud Talk join failed: {e}")
            raise
        finally:
            if self._join_task is asyncio.current_task():
                self._join_task = None

    async def _goto(self, url: str) -> None:
        """Send the TV's page to a page of the call; one the guard refuses is said in words."""
        try:
            await self._page.goto(url, wait_until="commit", timeout=self.CONNECT_TIMEOUT_S * 1000)
        except Exception as e:  # noqa: BLE001
            if self._left_for:
                raise RuntimeError(self._left_words()) from e
            raise RuntimeError(f"The Nextcloud server {self._server} could not be reached ({str(e).splitlines()[0][:120]})") from e

    def _wait(self, why: str) -> None:
        """The lobby state: waiting for a host to let the room in ("host"), or for the call to start ("start")."""
        if self._current_meeting is not None:
            self._current_meeting.waiting = why
        if self._state != MeetingState.IN_LOBBY:
            self._set_state(MeetingState.IN_LOBBY)
            logger.info("Waiting to be let into the Talk conversation" if why == "host" else "Waiting for the Talk call to start")

    def _take_room(self, room: Dict[str, Any]) -> None:
        """The room API's answer, kept: a recording under way is said under the meeting's title (spec, decision 10)."""
        self._room = room
        info = self._current_meeting
        if info is not None:
            info.recording = room.get("callRecording") in RECORDING
            info.notice = RECORDED if info.recording else ""

    async def _join(self, display_name: str, mic_on: bool, camera_on: bool, passcode: str) -> None:
        """The password page, the name, the call's button and the device dialog, as a person goes through them, until the room API says
        the room is in the call; a lobby, or a call the room may not start, is the waiting room (spec, decisions 6 to 10)."""
        deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
        name = (display_name or "").strip() or self._room_name
        api_at = 0.0
        seen = False                 # the room API has answered for the room's session: the page is Talk's, and the room is in
        posted = False               # the password was posted
        named = False                # the room's name given: typed into Talk's name dialog, or through the API
        typed = False
        toggled = False              # the device dialog's toggles set
        pressed_at = {}              # when each button was pressed, by its name
        missing: Optional[float] = None   # since when no button the room could press has been on the page
        catching_up = 0.0            # until when Talk's page may still show a wait the API says is over
        waiting = ""
        while True:
            reading = await self._read()
            self._check(reading)
            now = time.monotonic()
            if reading is not None and reading.get("passwordPage"):
                missing = None
                if not passcode:
                    raise RuntimeError(PASSWORD_ASKED)
                if posted and reading.get("wrongPassword"):
                    raise RuntimeError(PASSWORD_WRONG)
                if not posted and await self._post_password(passcode):
                    posted = True
            elif reading is not None:
                if now >= api_at:
                    status, room = await self._room_state()
                    api_at = time.monotonic() + (self.API_S if waiting else self.API_JOINING_S)
                    if status == 200:
                        if not seen:
                            seen = self._was_in = True
                            lang = str(reading.get("lang") or "")
                            if lang and not lang.startswith("en"):
                                raise RuntimeError(NOT_ENGLISH)
                        self._take_room(room)
                        if room.get("recordingConsent") == 1:
                            raise RuntimeError(CONSENT)
                        if int(room.get("participantFlags") or 0) & IN_CALL:
                            if self._current_meeting is not None:
                                self._current_meeting.waiting = ""
                            return
                        lobby = room.get("lobbyState") == 1 and not int(room.get("permissions") or 0) & LOBBY_IGNORED
                        why = "host" if lobby else "start" if not room.get("hasCall") and not room.get("canStartCall") else ""
                        if why and not waiting:
                            deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
                        elif waiting and not why:
                            # let in, or the call started: the room presses its way in from here, with the time a join has
                            deadline = max(deadline, time.monotonic() + self.CONNECT_TIMEOUT_S)
                            pressed_at.clear()
                            # the page learns it at its next refresh of the conversation (a real Talk 25: about 20 s after a lift)
                            catching_up = time.monotonic() + self.PAGE_REFRESH_S
                        waiting = why
                        if why:
                            missing = None
                            self._wait(why)
                    elif status == 404 and seen:
                        raise RuntimeError(REMOVED)
                if seen and not waiting:
                    device = reading.get("device")
                    call = reading.get("call")
                    lately = lambda button: now - pressed_at.get(button, -1e9) <= self.BUTTON_WAIT_S  # noqa: E731
                    if reading.get("nameDialog"):
                        missing = None
                        if not typed:
                            typed = named = await self._type_name(name)
                    elif isinstance(device, dict):
                        missing = None
                        if not toggled:
                            await self._set_device(device, mic_on, camera_on)
                            toggled = True
                        button = device.get("call")
                        if isinstance(button, dict) and not button.get("disabled") and not lately("dialog"):
                            if await self._press([START, JOIN], in_dialog=True):
                                pressed_at["dialog"] = now
                    elif isinstance(call, dict):
                        missing = None
                        if not call.get("disabled") and not lately("call"):
                            if not named:
                                named = await self._rename(name)
                            if await self._press([START, JOIN]):
                                pressed_at["call"] = now
                    elif reading.get("leave") or lately("call") or lately("dialog") or now < catching_up:
                        # the call's page is coming, the room has just pressed its way towards it, or Talk's page has not yet
                        # refreshed the conversation since the room was let in
                        missing = None
                    else:
                        # No button the room can press, none pressed lately, and Talk lets the room start or join the call
                        missing = missing if missing is not None else now
                        if now - missing > self.BUTTON_WAIT_S:
                            lang = str(reading.get("lang") or "")
                            if lang and not lang.startswith("en"):
                                raise RuntimeError(NOT_ENGLISH)
                            raise RuntimeError(NOT_FOUND.format(button=JOIN if self._room.get("hasCall") else START))
            if time.monotonic() >= deadline:
                if waiting:
                    raise RuntimeError(NOBODY_LET_IN.format(minutes=self.LOBBY_TIMEOUT_S // 60))
                raise RuntimeError(f"Nextcloud Talk on {self._server} did not let the room into the call within {self.CONNECT_TIMEOUT_S} "
                                   "seconds")
            await asyncio.sleep(self.POLL_S if waiting or not seen else min(self.POLL_S, self.PRESS_POLL_S * 2))

    async def _post_password(self, passcode: str) -> bool:
        """The conversation's password, posted in the page's own form (spec, decision 8): whether there was a form to post."""
        try:
            return bool(await asyncio.wait_for(self._page.evaluate(PASSWORD, passcode), timeout=self.PAGE_CALL_TIMEOUT_S))
        except Exception as e:  # noqa: BLE001 - the page went on while the form was posted: the next reading says where
            logger.debug(f"Could not post the password: {e}")
            return False

    async def _type_name(self, name: str) -> bool:
        try:
            return bool(await asyncio.wait_for(self._page.evaluate(NAME, [name, NAME_SUBMIT]), timeout=self.PAGE_CALL_TIMEOUT_S))
        except Exception as e:  # noqa: BLE001
            logger.debug(f"Could not type the room's name: {e}")
            return False

    async def _rename(self, name: str) -> bool:
        """The room's guest renamed with Talk's documented call, when Talk did not ask for a name (a call is going on)."""
        status, _ = await self._ocs(f"v1/guest/{self._link.token}/name", "POST", {"displayName": name})
        if status != 200:
            logger.warning(f"Talk did not take the room's name (it answered {status}): the room is a guest without it")
        return status == 200

    async def _set_device(self, device: Dict[str, Any], mic_on: bool, camera_on: bool) -> None:
        """The device dialog's toggles as Microphone on at join and Camera on at join say (spec, decision 7)."""
        for key, labels, wanted_on in (("mic", MIC_LABELS, mic_on), ("camera", CAMERA_LABELS, camera_on)):
            toggle = device.get(key)
            if not isinstance(toggle, dict) or toggle.get("disabled") or toggle.get("off") is (not wanted_on):
                continue
            await self._press(labels, in_dialog=True)
            deadline = time.monotonic() + self.CONFIRM_S
            while time.monotonic() < deadline:
                await asyncio.sleep(self.PRESS_POLL_S)
                reading = await self._read()
                now_toggle = ((reading or {}).get("device") or {}).get(key)
                if isinstance(now_toggle, dict) and now_toggle.get("off") is (not wanted_on):
                    break
            else:
                logger.warning(f"At the join: Nextcloud Talk did not turn the {'microphone' if key == 'mic' else 'camera'} "
                               f"{'on' if wanted_on else 'off'} in its device check")

    async def _start_as(self, mic_on: bool, camera_on: bool) -> None:
        """In the call, the microphone and the camera as Microphone on at join and Camera on at join say, by the page's own buttons; what
        the page shows afterwards is what the table shows."""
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
        info.controls = talk_controls(reading, self._muted, self._camera_on, self._magnifier.state())

    async def _watch_meeting(self) -> None:
        """After connecting: the page is read every second into the model, the room API every five seconds; the call's end returns the
        room to idle or says what happened (spec, decision 12)."""
        lost = 0
        api_at = time.monotonic() + self.API_S
        while True:
            await asyncio.sleep(self.POLL_S)
            if self._left_for:
                await self._meeting_gone(self._left_words())
                return
            reading = await self._read()
            if reading is not None:
                url = str(reading.get("url") or "")
                if not self._listed(url)[0] or self._login(url):
                    self._left_for = url
                    await self._meeting_gone(self._left_words())
                    return
                words = self._end_words(reading)
                if words:
                    await self._meeting_gone(words)
                    return
            if time.monotonic() >= api_at:
                api_at = time.monotonic() + self.API_S
                status, room = await self._room_state()
                if status == 404:
                    await self._meeting_gone(REMOVED)
                    return
                if status == 200:
                    self._take_room(room)
                    if not int(room.get("participantFlags") or 0) & IN_CALL:
                        if room.get("hasCall"):
                            await self._meeting_gone(DROPPED)
                        else:
                            logger.info("The Talk call ended")
                            await self._meeting_gone(None)
                        return
            if reading is None or not reading.get("leave"):
                lost += 1
                if lost >= self.LOST_READS:
                    await self._meeting_gone(f"The Talk call page on {self._server} closed")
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
        logger.error(f"Nextcloud Talk call ended with an error: {error}")
        self._set_state(MeetingState.ERROR)

    async def _close_meeting(self) -> None:
        """The guard comes off, the page leaves Talk's pages, and what the browser kept for the server's origin is cleared again (spec,
        decision 15): the room is never in a call, or waiting at one, behind a screensaver, and nothing of the join stays. The page may
        already be gone."""
        await self._guard_off()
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
            pressed = await asyncio.wait_for(self._press([LEAVE]), timeout=self.LEAVE_TIMEOUT_S)
            if pressed:
                # Talk tells its server the room left the call; the page is taken back whether it confirms or not
                await asyncio.sleep(0.5)
        except Exception as e:  # noqa: BLE001
            logger.warning(f"Talk's Leave call did not confirm: {e}")
        await self._close_meeting()
        await self._blank_page()
        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left the Talk call")

    def _require_meeting(self) -> None:
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise RuntimeError("Not in a meeting")

    async def _set_toggle(self, key: str, labels: Sequence[str], on: bool, what: str) -> None:
        reading = await self._read()
        toggle = reading.get(key) if reading else None
        if not isinstance(toggle, dict):
            raise MeetingControlError(f"Nextcloud Talk shows no {what} button")
        if toggle.get("off") is (not on):
            self._take(reading)
            return
        if toggle.get("disabled"):
            raise MeetingControlError(f"Nextcloud Talk's {what} button is disabled: the conversation does not let the room use its {what}")
        await self._press(labels)
        verb = {("microphone", True): "unmute the microphone", ("microphone", False): "mute the microphone",
                ("camera", True): "turn the camera on", ("camera", False): "turn the camera off"}[(what, on)]
        deadline = time.monotonic() + self.CONFIRM_S
        while True:
            reading = await self._read()
            toggle = reading.get(key) if reading else None
            if isinstance(toggle, dict) and toggle.get("off") is (not on):
                self._take(reading)
                return
            if time.monotonic() >= deadline:
                raise MeetingControlError(f"Nextcloud Talk did not {verb}")
            await asyncio.sleep(self.PRESS_POLL_S)

    async def set_mute(self, muted: bool, joining: bool = False) -> bool:
        """The microphone to the state asked for (True is muted), by the page's own button; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        await self._set_toggle("mic", MIC_LABELS, not muted, "microphone")
        return self._muted

    async def set_camera(self, on: bool, joining: bool = False) -> bool:
        """The camera to the state asked for (True is on), by the page's own button; the answer is what the page shows."""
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
            raise MeetingControlError("Not available in a Nextcloud Talk call")
        await self._read_state()
        return info.controls

    async def diagnostics(self) -> Dict[str, Any]:
        """The page's last reading of the call, and the room API's last answer."""
        self._require_meeting()
        return {"page": await self._read() or {}, "room": dict(self._room)}


__all__ = ["NextcloudTalkProvider", "NOT_A_TALK_LINK", "NOT_FOR_GUESTS", "PASSWORD_ASKED", "PASSWORD_WRONG", "talk_controls"]

