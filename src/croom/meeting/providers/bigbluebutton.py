"""
BigBlueButton, on servers the organization names (spec 2026-12-07). The TV's page goes to the meeting's own pages: Greenlight's
join page for a Greenlight 3 room (where the room asks Greenlight's own status call for the meeting's join address, under its Name
in meetings), or a signed join link as it is written, and then BigBlueButton's HTML5 client. BigBlueButton has no interface for a
page that embeds it, so the room reads and presses the client's buttons by the `data-test` names BigBlueButton's own browser tests
use (spec, section 2), and a control whose button is not on the page is not offered.

A link is a BigBlueButton meeting only when its host is on the room's list (meeting.bigbluebutton_domains), and while the provider
has the TV's page a page on any other host ends the join or the meeting, naming it: a navigation the page starts there is refused, and
one a server redirects there (the guard sees only a navigation's first address) loads, and is read and ended.
"""

import asyncio
import json
import logging
import time
from typing import Any, Dict, List, Optional, Sequence, Tuple
from urllib.parse import parse_qs, urljoin, urlsplit

from croom.core.config import Config
from croom.links import BigBlueButtonLink, jitsi_domain, jitsi_domains, link_bigbluebutton
from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingProvider, MeetingState

logger = logging.getLogger(__name__)

NOT_A_BBB_LINK = "This is not a link to a meeting on one of the room's BigBlueButton servers"
# How the join's error starts when Greenlight asks for the room's access code; the room page looks for these words (app.js) and puts
# the link back with the passcode field.
CODE_ASKED = "BigBlueButton needs the room's access code"
CODE_WRONG = f"{CODE_ASKED}: the one that was typed is not it"
ONLY_LISTEN = "The BigBlueButton server lets the room only listen, and nobody in the meeting would hear the room"
RECORDING_ASKED = ("This meeting is recorded, and BigBlueButton asks each person to agree: the room does not agree for the people "
                   "in it")
# A Greenlight room that allows recording (Greenlight 3's own default for a new room): nothing is recorded yet, and it is Greenlight's
# join page that asks each person to agree. The room page says it in the table's language (meeting.greenlight_recording, app.js).
GREENLIGHT_RECORDING = ("This Greenlight room may be recorded, and its page asks each person to agree: the room does not agree for "
                        "the people in it. Its owner can turn off Allow room to be recorded in the room's settings")
NOT_LET_IN = "The meeting's moderator did not let the room in"
REMOVED = "A moderator removed the room from the meeting"
OFF_LIST = "The meeting went on to {host}, which is not one of the room's BigBlueButton servers: add it in Settings, Meetings"
SIGNED_IN_ONLY = ("This Greenlight room lets only signed-in users join, and the room does not sign in: ask the room's owner to "
                  "let anyone with the link join")
NO_SUCH_ROOM = "There is no room {room} on the BigBlueButton server {server}"
NOT_STARTED = "The meeting did not start within {minutes} minutes"
NOBODY_LET_IN = "Nobody let the room in within {minutes} minutes"
# Why the client ended the room's part, as it says in the address it goes to (reasonCode=, meeting-ended/service.ts): an ending the
# meeting itself made is no error.
ENDED_REASONS = ("ENDED_FROM_API", "ENDED_WHEN_NOT_JOINED", "ENDED_WHEN_LAST_USER_LEFT", "ENDED_AFTER_USER_LOGGED_OUT",
                 "ENDED_DUE_TO_NO_AUTHED_USER", "ENDED_DUE_TO_NO_MODERATOR", "BREAKOUT_ENDED_BY_MOD", "user_logged_out_reason",
                 "not_eject_reason")
REASONS = {
    "guest_deny_reason": NOT_LET_IN,
    "user_requested_eject_reason": REMOVED,
    "banned_user_rejoining_reason": "A moderator removed the room from this meeting for good",
    "system_requested_eject_reason": "BigBlueButton removed the room from the meeting",
    "max_participants_reason": "The meeting is full",
    "duplicate_user_in_meeting_eject_reason": "The room's join was used a second time elsewhere, and BigBlueButton let only one in",
    "user_inactivity_eject_reason": "BigBlueButton removed the room for being inactive",
    "validate_token_failed_eject_reason": "BigBlueButton did not accept the room's session: join again",
    "not_enough_permission_eject_reason": "BigBlueButton removed the room from the meeting",
    "ENDED_AFTER_EXCEEDING_DURATION": "The meeting ended at its time limit",
    "ENDED_DUE_TO_SERVICE_INTERRUPTION": "The BigBlueButton server ended the meeting (a service interruption)",
}
# A join bbb-web refused, by its key (errors=, ApiController.groovy and JoinMeeting.java). {server} is the join's server.
JOIN_ERRORS = {
    "checksumError": "The BigBlueButton server {server} did not accept this join link's signature: ask for a new link",
    "invalidMeetingIdentifier": "The meeting is not running on {server}: it has not been started yet, or it has ended",
    "maxParticipantsReached": "The meeting is full",
    "guestDeniedAccess": NOT_LET_IN,
    # BigBlueButton 4.0.2 answers this for a meeting that was never created as well as for one that was ended (seen on a real server)
    "meetingForciblyEnded": "The meeting is not running on {server}: it has not been started yet, or it has ended",
    "mismatchCreateTimeParam": "This join link is for an earlier meeting of that name: ask for a new link",
}

# One reading of BigBlueButton's page: what the room needs of it, by the markers of spec section 2. A marker is "shown" when it is on
# the screen and not disabled (a button the client has not enabled yet is pressed when it is).
SNAPSHOT = r"""() => {
  const q = (name) => document.querySelector(`[data-test="${name}"],[data-testid="${name}"]`);
  const has = (name) => !!q(name);
  const ready = (name) => { const e = q(name); if (!e || e.disabled) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const either = (on, off) => (has(on) ? true : has(off) ? false : null);
  const said = (name) => { const e = q(name); return e ? (e.innerText || e.textContent || "").trim().slice(0, 300) : ""; };
  const root = document.documentElement;
  const xml = root && root.nodeName.toLowerCase() === "response";
  const field = (tag) => { const e = xml ? document.getElementsByTagName(tag)[0] : null; return e ? e.textContent.trim() : ""; };
  return {
    url: location.href,
    client: has("optionsButton") || !!document.getElementById("layout"),
    guest: has("guestMessage"),
    ended: has("meetingEndedModal"),
    endedWords: said("meetingEndedModal"),
    audioDialog: has("audioModal"),
    microphone: has("microphoneBtn"),
    microphoneReady: ready("microphoneBtn"),
    listenOnly: has("listenOnlyBtn"),
    echoYes: ready("echoYesBtn"),
    joinEcho: ready("joinEchoTestButton"),
    joinAudio: ready("joinAudio"),
    listening: has("leaveListenOnly"),
    muted: either("unmuteMicButton", "muteMicButton"),
    camera: either("leaveVideo", "joinVideo"),
    startSharing: ready("startSharingWebcam"),
    hand: either("lowerHandBtn", "raiseHandBtn"),
    details: has("sessionDetailsModal"),
    recordingAsks: has("recordingNotifyModal"),
    leaveDropdown: ready("leaveMeetingDropdown"),
    xmlKey: field("messageKey"),
  };
}"""


# Press the first enabled element the selector names (inside the first element `within` names, when given); whether there was one.
PRESS = """([selector, within]) => {
  const scope = within ? document.querySelector(within) : document;
  const found = scope ? Array.from(scope.querySelectorAll(selector)).find((e) => !e.disabled) : null;
  if (!found) return false;
  found.click();
  return true;
}"""


def marker(name: str) -> str:
    """The client's element by its data-test name (data-testid on some of 4.0's dialogs)."""
    return f'[data-test="{name}"], [data-testid="{name}"]'


def bbb_controls(reading: Dict[str, Any], muted: bool, camera_on: bool, magnify: Dict[str, Any]) -> Dict[str, Any]:
    """The table's control model (spec 2026-10-13, section 3) from a reading of BigBlueButton's page: the microphone, the camera and
    the hand are offered when the client draws their buttons; nothing else of the client is (spec 2026-12-07, section 5)."""
    return {
        "mute": {"available": reading.get("muted") is not None, "on": not muted},
        "camera": {"available": reading.get("camera") is not None, "on": camera_on},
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


class BigBlueButtonProvider(MeetingProvider):
    """Joins BigBlueButton meetings on the room's own servers, by driving BigBlueButton's own page on the TV."""

    CONNECT_TIMEOUT_S = 90     # from the first page to the client being up
    LOBBY_TIMEOUT_S = 300      # waiting for the meeting to start, or for a moderator to let the room in
    SOUND_TIMEOUT_S = 30       # the sound dialog and its echo test
    STATUS_EVERY_S = 5         # Greenlight's status asked again while the meeting has not started
    POLL_S = 0.25              # the page read while joining
    WATCH_S = 1.0              # and in the meeting
    CONFIRM_S = 5              # a press shows its new state within this, or is a refusal
    CAMERA_CONFIRM_S = 15      # the camera's dialog, then its picture
    PAGE_CALL_TIMEOUT_S = 10
    LEAVE_TIMEOUT_S = 8
    LOST_READS = 10            # this many reads in a row without the client, and the meeting is gone
    MIC_SPACING_S = 0.7        # between two presses of the microphone's button (the client drops one within 500 ms)

    def __init__(self, servers: Sequence[str], room_name: str = "Conference Room", display=None):
        super().__init__()
        self._servers: List[str] = jitsi_domains(servers)
        self._room_name = room_name
        # The TV display (spec 2026-10-07 TV, section 4.3) owns the browser; this provider borrows its page.
        self._display = display
        self._page = None
        self._guarded = None          # the page the guard is on
        self._left_for = ""           # an address the guard refused, while joining or in the meeting
        self._redirected_to = ""      # where a server last redirected the TV's page (_on_response)
        self._join_task: Optional[asyncio.Task] = None
        self._watcher: Optional[asyncio.Task] = None
        self._muted = False
        self._camera_on = True
        self._mic_pressed = float("-inf")   # when the room last pressed the microphone's button (monotonic)
        self._server = ""
        self._reset_meeting()

    @classmethod
    def from_config(cls, config: Config, display=None) -> "BigBlueButtonProvider":
        servers = jitsi_domains(config.meeting.bigbluebutton_domains)
        if not servers:
            logger.warning("meeting.platforms names bigbluebutton, but meeting.bigbluebutton_domains names no server: the room has no "
                           "BigBlueButton meeting it can join. Name the server in Settings, Meetings")
        return cls(servers, room_name=config.room.name or "Conference Room", display=display)

    def _reset_meeting(self) -> None:
        self._magnifier = Magnifier()
        self._reading: Dict[str, Any] = {}

    @property
    def name(self) -> str:
        return "bigbluebutton"

    @property
    def display_name(self) -> str:
        return "BigBlueButton"

    @property
    def servers(self) -> List[str]:
        return list(self._servers)

    # Asked of the provider the room built: a BigBlueButton link is known by the room's own list, not by its shape
    def can_handle_url(self, url: str) -> bool:  # type: ignore[override]
        return link_bigbluebutton(url, self._servers) is not None

    def extract_meeting_id(self, url: str) -> Optional[str]:  # type: ignore[override]
        found = link_bigbluebutton(url, self._servers)
        return found.meeting if found else None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        if self._display is None:
            raise RuntimeError("The BigBlueButton provider needs the TV display")
        logger.info(f"BigBlueButton provider ready for {', '.join(self._servers) or 'no server'}")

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
            if not listed:
                self._left_for = request.url
                await route.abort("blockedbyclient")
                return
        await route.fallback()

    def _on_response(self, response) -> None:
        """Where a server's redirect of the TV's page goes (the guard sees only a navigation's first address): kept, so that a page
        there that does not load (an error with nothing to show) is still said by where it went. It does not stop that page loading."""
        try:
            request = response.request
            if not (300 <= response.status < 400 and request.is_navigation_request() and request.frame.parent_frame is None):
                return
            location = response.headers.get("location") or ""
        except Exception:  # noqa: BLE001 - a response with no frame (a worker's) is no page
            return
        if location:
            self._redirected_to = urljoin(response.url, location)

    async def _guard_on(self) -> None:
        if self._guarded is self._page:
            return
        await self._guard_off()
        await self._page.route("**/*", self._guard)
        self._page.on("response", self._on_response)
        self._guarded = self._page

    async def _guard_off(self) -> None:
        page, self._guarded = self._guarded, None
        if page is None:
            return
        try:
            page.remove_listener("response", self._on_response)
            await page.unroute("**/*", self._guard)
        except Exception:  # noqa: BLE001 - the page may already be gone
            pass

    # ------------------------------------------------------------------
    # Reading and pressing the page
    # ------------------------------------------------------------------

    async def _read(self) -> Optional[Dict[str, Any]]:
        """A reading of the page; None while it is between two pages, or gone."""
        try:
            reading = await asyncio.wait_for(self._page.evaluate(SNAPSHOT), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            return None
        return reading if isinstance(reading, dict) else None

    async def _press(self, name: str, within: Optional[str] = None) -> None:
        """Press the client's button of that name (inside the element `within` names, when given), as a click on it: the client's
        buttons answer a click, and the page need not have drawn a frame since (a TV that is busy decoding video may not have)."""
        pressed = await asyncio.wait_for(self._page.evaluate(PRESS, [marker(name), marker(within) if within else ""]),
                                         timeout=self.PAGE_CALL_TIMEOUT_S)
        if not pressed:
            raise MeetingControlError(f"BigBlueButton's page has no {name} button to press")

    async def _try_press(self, name: str, within: Optional[str] = None) -> bool:
        try:
            await self._press(name, within)
            return True
        except Exception as e:  # noqa: BLE001 - the button went before it was pressed: the next reading says what is there
            logger.debug(f"Could not press {name}: {e}")
            return False

    def _ending(self, url: str) -> Optional[Tuple[bool, str]]:
        """What an address the client went to says of the room's part ending: (an error, its words), or None when it says nothing."""
        try:
            query = parse_qs(urlsplit(url).query)
        except ValueError:
            return None
        code = (query.get("reasonCode") or [""])[0].strip()
        if code:
            if code in ENDED_REASONS:
                return False, ""
            return True, REASONS.get(code, f"BigBlueButton ended the room's part in the meeting ({code[:60]})")
        errors = (query.get("errors") or [""])[0].strip()
        if errors:
            try:
                key = str(json.loads(errors)[0].get("key") or "")
            except (ValueError, TypeError, IndexError, AttributeError):
                key = ""
            return True, self._join_error(key)
        return None

    def _join_error(self, key: str) -> str:
        if key in JOIN_ERRORS:
            return JOIN_ERRORS[key].format(server=self._server)
        return f"The BigBlueButton server {self._server} refused the join" + (f" ({key[:60]})" if key else "")

    def _left_words(self) -> str:
        """Why the join or the meeting ended when the guard refused a page."""
        ending = self._ending(self._left_for)
        if ending is not None:
            return ending[1]
        _, host = self._listed(self._left_for)
        return OFF_LIST.format(host=host or "another server")

    def _check(self, reading: Optional[Dict[str, Any]], before_in: bool = True) -> None:
        """Raise, in words for the table, when the page says the join cannot go on."""
        if self._left_for:
            raise RuntimeError(self._left_words() or "The meeting ended before the room was in it")
        if reading is None:
            return
        listed, _ = self._listed(str(reading.get("url") or ""))
        if not listed:
            # The guard refuses every page off the list; a page that is on one all the same (a redirect the guard did not see) ends
            # the join as the guard's refusal does
            self._left_for = str(reading["url"])
            raise RuntimeError(self._left_words())
        ending = self._ending(str(reading.get("url") or ""))
        if ending is not None:
            raise RuntimeError(ending[1] or "The meeting ended before the room was in it")
        if reading.get("xmlKey"):
            raise RuntimeError(self._join_error(str(reading["xmlKey"])))
        if reading.get("ended"):
            raise RuntimeError(self._ended_words(reading) or "The meeting ended before the room was in it")
        if reading.get("recordingAsks"):
            raise RuntimeError(RECORDING_ASKED)

    @staticmethod
    def _ended_words(reading: Dict[str, Any]) -> Optional[str]:
        """The client's own words when it ended the room's part: a removal is said; an ending of the meeting is none (None). The
        client words it in the browser's language: only its English is told apart."""
        said = str(reading.get("endedWords") or "").lower()
        if "removed" in said:
            return REMOVED
        return None

    # ------------------------------------------------------------------
    # Joining
    # ------------------------------------------------------------------

    async def join_meeting(self, meeting_url: str, display_name: str = "Conference Room",
                           camera_on: bool = True, mic_on: bool = True,
                           passcode: Optional[str] = None) -> MeetingInfo:
        if self._display is None:
            raise RuntimeError("Provider not initialized")
        link = link_bigbluebutton(meeting_url, self._servers)
        if link is None:
            raise ValueError(NOT_A_BBB_LINK)
        self._page = await self._display.claim()
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on
        self._reset_meeting()
        self._server, self._left_for = link.server, ""
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=link.meeting, meeting_url=link.page,
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the BigBlueButton meeting {link.meeting} on {link.server} ({link.kind})")
        try:
            await self._guard_on()
            if link.kind == "greenlight":
                join_url = await self._greenlight(link, display_name, passcode)
                listed, host = self._listed(join_url)
                if not listed:
                    raise RuntimeError(OFF_LIST.format(host=host or "another server"))
            else:
                join_url = link.url
            await self._goto(join_url)
            await self._wait_for_client()
            await self._join_sound()
            await self._start_as(mic_on, camera_on)
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the BigBlueButton meeting {link.meeting} on {link.server}")
            return self._current_meeting
        except asyncio.CancelledError:
            await self._close_meeting()
            self._current_meeting = None
            raise
        except Exception as e:
            # Not in, for whatever reason: the TV has its screensaver back, so the room is never left waiting at a meeting, or on
            # BigBlueButton's own page, with nobody at the TV to see it. The table says why.
            await self._close_meeting()
            await self._blank_page()
            if self._current_meeting is not None:
                self._current_meeting.error_message = str(e)
                self._current_meeting.waiting = ""
            self._set_state(MeetingState.ERROR)
            logger.error(f"BigBlueButton join failed: {e}")
            raise
        finally:
            if self._join_task is asyncio.current_task():
                self._join_task = None

    async def _goto(self, url: str) -> None:
        """Send the TV's page to a page of the meeting; one the guard refuses is said in words."""
        self._redirected_to = ""
        try:
            await self._page.goto(url, wait_until="commit")
        except Exception as e:  # noqa: BLE001
            went = self._redirected_to
            if not self._left_for and went and (not self._listed(went)[0] or self._ending(went) is not None):
                # A server's redirect (bbb-web sends a refused join to the link's errorRedirectUrl) to a page that did not load: said
                # by where it went, as the page would have been
                self._left_for = went
            if self._left_for:
                raise RuntimeError(self._left_words()) from e
            # Playwright's words end with " at <address>": the address (a signed link) is not repeated to the table or the journal
            why = (str(e).splitlines() or [type(e).__name__])[0].split(" at http", 1)[0]
            raise RuntimeError(f"The BigBlueButton server {self._server} could not be reached ({why[:120]})") from e

    def _wait(self, why: str) -> None:
        """The lobby state, and what it waits for ("start", "host"), for the table to say."""
        if self._current_meeting is not None:
            self._current_meeting.waiting = why
        if self._state != MeetingState.IN_LOBBY:
            self._set_state(MeetingState.IN_LOBBY)
            logger.info("Waiting for the BigBlueButton meeting to start" if why == "start" else "Waiting to be let into the BigBlueButton meeting")

    async def _api(self, path: str, body: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        """One call of Greenlight's own API from its own page, as its page makes it: JSON, with the page's CSRF token. {status, data}."""
        script = """async ([path, body]) => {
          const meta = document.querySelector('meta[name="csrf-token"]');
          const headers = { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-TOKEN": meta ? meta.content : "" };
          try {
            const r = await fetch(path, body === null ? { headers, credentials: "same-origin" }
                                                      : { method: "POST", headers, credentials: "same-origin", body: JSON.stringify(body) });
            let data = null;
            try { data = await r.json(); } catch (e) { data = null; }
            return { status: r.status, data };
          } catch (e) {
            return { status: 0, data: null, error: String(e) };
          }
        }"""
        try:
            answer = await asyncio.wait_for(self._page.evaluate(script, [path, body]), timeout=self.PAGE_CALL_TIMEOUT_S + 20)
        except Exception as e:  # noqa: BLE001
            raise RuntimeError(f"Greenlight on {self._server} did not answer ({str(e).splitlines()[0][:120]})") from e
        return answer if isinstance(answer, dict) else {"status": 0, "data": None}

    async def _greenlight(self, link: BigBlueButtonLink, display_name: str, passcode: Optional[str]) -> str:
        """The meeting's join address, from Greenlight's status call, made from Greenlight's own join page as a person's join is: under
        the room's name, with the access code typed at the table, asked again while the meeting has not started."""
        await self._goto(link.url)
        try:
            await self._page.wait_for_load_state("domcontentloaded", timeout=self.CONNECT_TIMEOUT_S * 1000)
        except Exception:  # noqa: BLE001 - the guard's refusal, or a slow page: said below
            pass
        self._check(None)
        api = f"{link.root}/api/v1"
        room = await self._api(f"{api}/rooms/{link.meeting}/public.json", None)
        if room.get("status") == 404:
            raise RuntimeError(NO_SUCH_ROOM.format(room=link.meeting, server=link.server))
        settings = (room.get("data") or {}).get("data") if isinstance(room.get("data"), dict) else None
        if isinstance(settings, dict) and str(settings.get("recording_consent")).lower() == "true":
            # Greenlight's page asks each person to tick that they agree to the recording; the room does not tick it for the people
            # in it (spec, decision 9)
            raise RuntimeError(GREENLIGHT_RECORDING)
        body: Dict[str, Any] = {"name": display_name}
        if passcode:
            body["access_code"] = passcode
        deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
        while True:
            answer = await self._api(f"{api}/meetings/{link.meeting}/status.json", body)
            self._check(None)
            status = answer.get("status")
            data = (answer.get("data") or {}).get("data") if isinstance(answer.get("data"), dict) else None
            if status == 200 and isinstance(data, dict):
                if data.get("status") and isinstance(data.get("joinUrl"), str) and data["joinUrl"]:
                    return data["joinUrl"]
                self._wait("start")
                if time.monotonic() >= deadline:
                    raise RuntimeError(NOT_STARTED.format(minutes=self.LOBBY_TIMEOUT_S // 60))
                await asyncio.sleep(self.STATUS_EVERY_S)
                continue
            if status == 403:
                raise RuntimeError(CODE_WRONG if passcode else CODE_ASKED)
            if status == 401:
                raise RuntimeError(SIGNED_IN_ONLY)
            if status == 404:
                raise RuntimeError(NO_SUCH_ROOM.format(room=link.meeting, server=link.server))
            raise RuntimeError(f"Greenlight on {link.server} did not give the meeting's address (it answered {status or 'nothing'})")

    async def _wait_for_client(self) -> None:
        """Follow the page until BigBlueButton's client is up; the guest's waiting page extends the wait."""
        deadline = time.monotonic() + self.CONNECT_TIMEOUT_S
        while True:
            reading = await self._read()
            self._check(reading)
            if reading is not None:
                if reading.get("client"):
                    if self._current_meeting is not None:
                        self._current_meeting.waiting = ""
                    return
                if reading.get("guest") and (self._current_meeting is None or self._current_meeting.waiting != "host"):
                    self._wait("host")
                    deadline = time.monotonic() + self.LOBBY_TIMEOUT_S
            if time.monotonic() >= deadline:
                if self._state == MeetingState.IN_LOBBY:
                    raise RuntimeError(NOBODY_LET_IN.format(minutes=self.LOBBY_TIMEOUT_S // 60))
                raise RuntimeError(f"BigBlueButton on {self._server} did not open the meeting within {self.CONNECT_TIMEOUT_S} seconds")
            await asyncio.sleep(self.POLL_S)

    async def _join_sound(self) -> None:
        """The sound dialog: the microphone, never listen only (spec, decision 6). The echo test is passed by the room itself, since
        nobody stands at the TV to listen: Yes on the server's test, Join audio after the local one."""
        deadline = time.monotonic() + self.SOUND_TIMEOUT_S
        no_dialog_since: Optional[float] = None
        while True:
            reading = await self._read()
            self._check(reading)
            if reading is not None:
                if reading.get("details"):
                    await self._try_press("closeModal", within="sessionDetailsModal")
                if reading.get("listening"):
                    raise RuntimeError(ONLY_LISTEN)
                if reading.get("muted") is not None:
                    return
                if reading.get("audioDialog"):
                    no_dialog_since = None
                    if reading.get("joinEcho"):
                        await self._try_press("joinEchoTestButton")
                    elif reading.get("echoYes"):
                        await self._try_press("echoYesBtn")
                    elif reading.get("microphoneReady"):
                        await self._try_press("microphoneBtn")
                    elif reading.get("listenOnly") and not reading.get("microphone"):
                        raise RuntimeError(ONLY_LISTEN)
                elif reading.get("joinAudio"):
                    # The dialog was closed, or the client opens it a moment after it is up: reopened after two seconds without it
                    no_dialog_since = no_dialog_since or time.monotonic()
                    if time.monotonic() - no_dialog_since >= 2:
                        await self._try_press("joinAudio")
                        no_dialog_since = None
            if time.monotonic() >= deadline:
                raise RuntimeError(f"BigBlueButton did not join the room's sound within {self.SOUND_TIMEOUT_S} seconds")
            await asyncio.sleep(self.POLL_S)

    async def _start_as(self, mic_on: bool, camera_on: bool) -> None:
        """The microphone and the camera as Microphone on at join and Camera on at join say; what the page shows afterwards is what the
        table shows. A microphone a moderator keeps off, or a camera the meeting does not allow, is said in the journal, not an error."""
        reading = await self._read()
        if reading is not None and reading.get("details"):
            await self._try_press("closeModal", within="sessionDetailsModal")
        for wanted, change in ((not mic_on, self.set_mute), (camera_on, self.set_camera)):
            try:
                await change(wanted, joining=True)
            except MeetingControlError as e:
                logger.warning(f"At the join: {e}")

    # ------------------------------------------------------------------
    # The meeting
    # ------------------------------------------------------------------

    async def _read_state(self) -> Optional[Dict[str, Any]]:
        reading = await self._read()
        if reading is not None:
            self._take(reading)
        return reading

    def _take(self, reading: Dict[str, Any]) -> None:
        if isinstance(reading.get("muted"), bool):
            self._muted = reading["muted"]
        if isinstance(reading.get("camera"), bool):
            self._camera_on = reading["camera"]
        self._reading = reading
        info = self._current_meeting
        if info is None:
            return
        info.is_muted, info.is_camera_on = self._muted, self._camera_on
        info.controls = bbb_controls(reading, self._muted, self._camera_on, self._magnifier.state())

    async def _watch_meeting(self) -> None:
        """After connecting: the page is read every second into the model; the meeting ending, the room being removed, a page off the
        list, or the client gone returns the room to idle or says what happened (spec, decision 11)."""
        lost = 0
        while True:
            await asyncio.sleep(self.WATCH_S)
            if self._left_for:
                ending = self._ending(self._left_for)
                await self._meeting_gone(None if ending is not None and not ending[0] else self._left_words())
                return
            reading = await self._read()
            if reading is not None:
                ending = self._ending(str(reading.get("url") or ""))
                if ending is not None:
                    await self._meeting_gone(ending[1] if ending[0] else None)
                    return
                if not self._listed(str(reading.get("url") or ""))[0]:
                    # A page off the list the guard did not see (a server's redirect: the guard sees a navigation's first address
                    # only) has loaded: the meeting ends as the guard's refusal ends it, naming the host
                    self._left_for = str(reading.get("url") or "")
                    await self._meeting_gone(self._left_words())
                    return
                if reading.get("ended"):
                    words = self._ended_words(reading)
                    logger.info("The BigBlueButton meeting ended" if words is None else words)
                    await self._meeting_gone(words)
                    return
                if reading.get("recordingAsks"):
                    await self._press_leave()
                    await self._meeting_gone(RECORDING_ASKED)
                    return
            if reading is None or not reading.get("client"):
                lost += 1
                if lost >= self.LOST_READS:
                    await self._meeting_gone(f"The BigBlueButton meeting page on {self._server} closed")
                    return
                continue
            lost = 0
            if reading.get("details"):
                await self._try_press("closeModal", within="sessionDetailsModal")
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
        logger.error(f"BigBlueButton meeting ended with an error: {error}")
        self._set_state(MeetingState.ERROR)

    async def _close_meeting(self) -> None:
        """The guard comes off and the page leaves BigBlueButton's pages, so the room is never in a meeting, or waiting at one, behind a
        screensaver. The page may already be gone."""
        await self._guard_off()
        if self._page is None:
            return
        try:
            if self._page.url.startswith(("http://", "https://")) and self._listed(self._page.url)[0]:
                await asyncio.wait_for(self._page.goto("about:blank"), timeout=self.PAGE_CALL_TIMEOUT_S)
        except Exception:  # noqa: BLE001
            pass

    async def _blank_page(self) -> None:
        try:
            await self._display.show_idle()
        except Exception:  # noqa: BLE001
            pass

    async def _press_leave(self) -> None:
        """The client's own Leave: 4.0's leave menu, or the options menu (4.0's optionsLogoutButton, 2.7's logout)."""
        reading = await self._read()
        if reading is None or not reading.get("client"):
            return
        if reading.get("leaveDropdown") and await self._try_press("leaveMeetingDropdown") and await self._try_press("directLogoutButton"):
            return
        if await self._try_press("optionsButton"):
            for name in ("optionsLogoutButton", "logout"):
                if await self._try_press(name):
                    return

    async def leave_meeting(self) -> None:
        if self._page is None:
            return
        await self._cancel_tasks()
        self._set_state(MeetingState.LEAVING)
        try:
            await asyncio.wait_for(self._press_leave(), timeout=self.LEAVE_TIMEOUT_S)
            # The client tells the server and goes to its logout address; the page is taken back whether it gets there or not
            await asyncio.sleep(0.5)
        except Exception as e:  # noqa: BLE001
            logger.warning(f"BigBlueButton's Leave did not confirm: {e}")
        await self._close_meeting()
        await self._blank_page()
        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left the BigBlueButton meeting")

    def _require_meeting(self) -> None:
        if self._state != MeetingState.CONNECTED or self._page is None:
            raise RuntimeError("Not in a meeting")

    async def _confirm(self, key: str, wanted: Any, seconds: float, refusal: str, then=None) -> Dict[str, Any]:
        """Read the page until `key` is `wanted` (calling `then(reading)` on each reading that is not), or refuse in words."""
        deadline = time.monotonic() + seconds
        while True:
            reading = await self._read()
            if reading is not None and reading.get(key) == wanted:
                self._take(reading)
                return reading
            if reading is not None and then is not None:
                await then(reading)
            if time.monotonic() >= deadline:
                raise MeetingControlError(refusal)
            await asyncio.sleep(self.POLL_S)

    async def set_mute(self, muted: bool, joining: bool = False) -> bool:
        """The microphone to the state asked for (True is muted), by the client's own button; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        reading = await self._read()
        current = reading.get("muted") if reading else None
        if current is None:
            raise MeetingControlError("BigBlueButton shows no microphone button")
        if current != muted:
            # BigBlueButton 4.0's microphone button drops a press within half a second of the one before (its toggle is debounced,
            # TOGGLE_MUTE_DEBOUNCE_TIME 500 ms, leading edge only; seen on a real 4.0.2 server): the room's presses are spaced
            wait = self._mic_pressed + self.MIC_SPACING_S - time.monotonic()
            if wait > 0:
                await asyncio.sleep(wait)
            self._mic_pressed = time.monotonic()
            await self._try_press("unmuteMicButton" if current else "muteMicButton")
            await self._confirm("muted", bool(muted), self.CONFIRM_S,
                                "BigBlueButton did not mute the microphone" if muted
                                else "BigBlueButton did not unmute the microphone (a moderator may have to allow it)")
        else:
            self._take(reading)
        return self._muted

    async def set_camera(self, on: bool, joining: bool = False) -> bool:
        """The camera to the state asked for (True is on): turning it on presses Share webcam, then Start sharing in the camera's
        dialog when the client asks; the answer is what the page shows."""
        if not joining:
            self._require_meeting()
        reading = await self._read()
        current = reading.get("camera") if reading else None
        if current is None:
            if on:
                raise MeetingControlError("BigBlueButton shows no camera button (the meeting may not let viewers share a camera)")
            return False
        if current == on:
            self._take(reading)
            return self._camera_on
        if on:
            async def dialog(seen):
                if seen.get("startSharing"):
                    await self._try_press("startSharingWebcam")
            await self._try_press("joinVideo")
            await self._confirm("camera", True, self.CAMERA_CONFIRM_S, "BigBlueButton did not turn the camera on", then=dialog)
        else:
            await self._try_press("leaveVideo")
            await self._confirm("camera", False, self.CONFIRM_S, "BigBlueButton did not turn the camera off")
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
            raise MeetingControlError("BigBlueButton shows no Raise hand button")
        if current != up:
            await self._try_press("raiseHandBtn" if up else "lowerHandBtn")
            await self._confirm("hand", bool(up), self.CONFIRM_S,
                                "BigBlueButton did not raise the room's hand" if up else "BigBlueButton did not lower the room's hand")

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
            raise MeetingControlError("Not available in a BigBlueButton meeting")
        await self._read_state()
        return info.controls

    async def diagnostics(self) -> Dict[str, Any]:
        """The page's last reading of the meeting."""
        self._require_meeting()
        return await self._read() or {}


__all__ = ["BigBlueButtonProvider", "CODE_ASKED", "CODE_WRONG", "NOT_A_BBB_LINK", "bbb_controls"]
