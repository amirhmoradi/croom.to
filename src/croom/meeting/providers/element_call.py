"""
Element Call (Matrix), on servers the organization names (spec 2026-12-08 Element Call). The TV's page goes to Element Call's own
standalone page on the call server and the room signs in there with its own Matrix account (the key file, decision 5 way (b)): it types
the account into Element Call's sign-in page on the call server whose config.json names the account's homeserver, and on no other. With
Element Call guest join on (meeting.element_call_guest; way (a), section 12), a call server whose homeserver is not the account's (or a room
with no account) is joined as a guest: the call opens with displayName= the room's name, and Element Call's page registers a new account on
that homeserver by itself, once a person accepted the server's licence agreement at the table (the first join stops with AgreementNeeded,
and the table sends the join again with the agreement's address). Then it opens the call, sets the microphone and the camera in the lobby, presses Join call (or Request to join call, and waits to be let in),
and reads the page every second. Element Call's buttons carry test markers (data-testid: login_*, lobby_joinCall, incall_mute,
incall_videomute, incall_leave), and its microphone and camera buttons say whether each is on (role="switch", aria-checked); the views
that end a join carry none, and are read by their titles: by the keys of the language file Element Call's own page fetches from the call
server (group_call_loader.*, error.*), so the page is opened in the room's language when Element Call has it, and in English when that
file was not seen.

Every host the TV's page reaches is on the room's list (meeting.element_call_domains): while the provider has the page, a page load, a
request the call needs (the homeserver's /_matrix/ and the media server's authorization service) or a WebSocket to a host off the list
ends the join, naming it; any other request off the list (analytics) is refused. The guard is a route, which sees a request's first
address only: a request a listed server redirects to another host is followed (the page sends no policy that would stop it), and a
page it redirects there loads, and is read and ended. The sound and picture travel over WebRTC to the
addresses the media server gives, which a browser cannot filter by name.

The Matrix session Element Call keeps in the browser's storage for the call server is ended on the homeserver (the Client-Server API's
logout, with the session's own token, from the call's page, as Element Call's own sign-out does) at the end of every meeting, however
it ended, and the storage of the call server and the homeserver is cleared; both happen again before each join. When the provider starts
(after a crash or a power cut), a session the storage still holds is ended on the account's homeserver from the call server's config.json,
as after a meeting, and the storage is cleared. A session the homeserver did not end (it, or the call server, could not be reached) is
taken out of the storage first and kept in the room's data folder, mode 600 (croom.meeting.element_call_kept), and the room tries again,
from a page of the homeserver itself, when it starts and before each join (task T-014). A guest's session (passwordlessUser, with the
random password Element Call's page keeps beside it) has its account deactivated first, with that session and that password, erase false,
and never the room's own account (section 13, task T-015); a guest kept so keeps its password beside its token. The password is typed into the sign-in page's field and nowhere else: never in a URL, a log line or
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
from croom.meeting import element_call_kept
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
# Way (a), the guest (spec 2026-12-08 Element Call, section 12): the page registers an account by itself from displayName=, once a person
# accepted the server's licence agreement at the table
AGREEMENT = ("Element Call on {server} lets a guest in under its Software and Services License Agreement, {address}: joining as a guest "
             "accepts it")
# Element Call's own agreement, when config.json names none (its src/config/ConfigOptions.ts, DEFAULT_CONFIG.ssla, release v0.30.1)
DEFAULT_SSLA = "https://static.element.io/legal/element-software-and-services-license-agreement-uk-1.pdf"
GUEST_REFUSED = ("The homeserver {homeserver} does not let guests register: turn on its registration, or give the room its own Matrix "
                 "account in Settings, Meetings")
GUEST_NEEDS = ("The homeserver {homeserver} asks a guest for {what}, which the room cannot give: open its registration to guests without "
               "one, or give the room its own Matrix account in Settings, Meetings")
GUEST_FAILED = "The homeserver {homeserver} did not register the room as a guest (it answered {status})"
GUEST_SLOW = "Element Call on {server} did not register the room as a guest within {seconds} seconds"
GUEST_FORM = ("Element Call on {server} showed its Join as guest form: the homeserver did not register the room as a guest, and the room "
              "does not fill the form")
PRIVATE_GUEST = "The call's Matrix room is private: Element Call lets only invited people in"
NOT_OPENED_GUEST = ("Element Call on {server} could not open the call (Something went wrong): check the link, and that the call's Matrix "
                    "room lets guests in (public, or asking to knock)")
# The registration's steps Element Call's page passes alone (it accepts the terms for the person), and the ones it cannot, in words
ALONE = {"m.login.dummy", "m.login.terms"}
STEPS = {"m.login.recaptcha": "a captcha", "m.login.email.identity": "an email address", "m.login.msisdn": "a telephone number",
         "m.login.registration_token": "a registration token"}
NOT_ENGLISH = ("Element Call's page on {server} did not open in English ({lang}), and the room reads the views that end a join by their "
               "English titles when it has not seen the page's language file")
# The views that end a join or a call carry no marker: they are read by their titles, through the keys of Element Call's language
# files (locales/<lang>/app.json), in English (below) and in the language file the page fetched from the call server
END_KEYS = {
    "group_call_loader.knock_reject_heading": NOT_LET_IN,
    "group_call_loader.banned_heading": BANNED,
    "error.call_not_found": NOT_FOUND,
    "group_call_loader.call_ended_heading": REMOVED,
    "error.connection_lost": LOST,
}
# Error views said with their own title (error.generic, while joining, as NOT_OPENED)
ERROR_KEYS = ("error.generic", "error.livekit_connection_error", "error.failed_to_start_livekit", "error.peer_connection_timeout",
              "error.insufficient_capacity", "error.e2ee_unsupported", "error.open_elsewhere", "error.call_is_not_supported",
              "error.sticky_events_required", "error.room_creation_restricted")
ENDED_KEY = "call_ended_view.headline"        # "{{displayName}}, your call has ended."
RECONNECTING_KEY = "common.reconnecting"      # the notice the call shows while it reconnects
ENGLISH = {
    "group_call_loader.knock_reject_heading": "Access denied", "group_call_loader.banned_heading": "Banned",
    "error.call_not_found": "Call not found", "group_call_loader.call_ended_heading": "Call ended", "error.connection_lost": "Connection lost",
    "error.generic": "Something went wrong", "error.livekit_connection_error": "Failed to connect to Livekit server",
    "error.failed_to_start_livekit": "Failed to start Livekit connection", "error.peer_connection_timeout": "Connection timeout",
    "error.insufficient_capacity": "Insufficient capacity", "error.e2ee_unsupported": "Incompatible browser",
    "error.open_elsewhere": "Opened in another tab", "error.call_is_not_supported": "Call is not supported",
    "error.sticky_events_required": "Homeserver does not support Matrix 2.0 calls", "error.room_creation_restricted": "Failed to create call",
    ENDED_KEY: "{{displayName}}, your call has ended.", RECONNECTING_KEY: "Reconnecting…",
}
END_TITLES = {ENGLISH[key]: words for key, words in END_KEYS.items()}     # the English titles, as the reference names them
# The room's languages as Element Call names its own (its locales/ folder, release v0.30.1: no Portuguese and no Arabic, opened in English)
EC_LANGUAGES = {"en": "en", "fr": "fr", "de": "de", "es": "es", "nl": "nl", "ja": "ja", "zh": "zh-Hans", "fa": "fa", "id": "id"}


def locale_strings(data: Any) -> Dict[str, str]:
    """From one of Element Call's language files, the strings of the keys the room reads, by key."""
    found: Dict[str, str] = {}
    if not isinstance(data, dict):
        return found
    for key in list(ENGLISH):
        node: Any = data
        for part in key.split("."):
            node = node.get(part) if isinstance(node, dict) else None
        if isinstance(node, str) and node.strip():
            found[key] = node.strip()
    return found


def ended_marks(template: str) -> List[str]:
    """The words of the call-ended headline that do not depend on the name: its pieces around {{...}}, each long enough to mean it."""
    return [piece.strip(" ,.、，") for piece in re.split(r"\{\{[^}]*\}\}", template) if len(piece.strip(" ,.、，")) >= 4]


def config_homeserver(config: Any) -> str:
    """The homeserver's host an Element Call config.json names (default_server_config, m.homeserver, base_url over https), or ""."""
    servers = config.get("default_server_config") if isinstance(config, dict) else None
    homeserver = servers.get("m.homeserver") if isinstance(servers, dict) else None
    base_url = homeserver.get("base_url") if isinstance(homeserver, dict) else None
    return jitsi_domain(base_url) if isinstance(base_url, str) and base_url.startswith("https://") else ""


def config_agreement(config: Any) -> str:
    """The licence agreement a guest accepts on that server: config.json's ssla, else Element Call's own."""
    ssla = config.get("ssla") if isinstance(config, dict) else None
    return ssla.strip() if isinstance(ssla, str) and ssla.strip().startswith(("https://", "http://")) else DEFAULT_SSLA


def steps_needed(flows: Any) -> str:
    """What a homeserver's registration flows ask of a guest that Element Call's page cannot give alone, in words; "" when one flow
    asks nothing more than the steps it passes by itself."""
    stages = [flow.get("stages") for flow in flows if isinstance(flow, dict)] if isinstance(flows, list) else []
    stages = [[str(stage) for stage in one] for one in stages if isinstance(one, list)]
    if not stages or any(set(one) <= ALONE for one in stages):
        return ""
    needed = [stage for stage in stages[0] if stage not in ALONE]
    return " and ".join(STEPS.get(stage, f"a step it names {stage}") for stage in needed)


class AgreementNeeded(RuntimeError):
    """A guest join refused until a person accepts the server's licence agreement at the table: its address in `address`."""

    def __init__(self, server: str, address: str):
        super().__init__(AGREEMENT.format(server=server, address=address))
        self.address = address
# The paths of a request the call needs, on a host off the list: the join ends on it rather than waiting for the page to fail
NEEDED = re.compile(r"^/(_matrix/|\.well-known/matrix/|livekit/|sfu/get|get_token)")
LOGIN_ANSWER = re.compile(r"/_matrix/client/(r0|v3)/login/?$")
REGISTER_ANSWER = re.compile(r"/_matrix/client/(r0|v3)/register/?$")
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
  const notices = Array.from(document.querySelectorAll('[data-state="open"]')).map((e) => (e.textContent || "").trim().slice(0, 200));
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
    notices: notices.slice(0, 8),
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

# A guest's account deactivated with its own session (spec section 13): the Client-Server API's deactivation, with User-Interactive
# Authentication by the random password Element Call's page keeps beside a guest's session (tempPassword), as its own page authenticates
# as that guest, and erase false. Only what happened comes back: deactivated; refused <status> (not tried again); gone (the session was
# already ended); or status <5xx or 429> or unreachable (tried again later).
DEACTIVATE = """async (base, token, user, password) => {
  try {
    const answer = await fetch(base + "/_matrix/client/v3/account/deactivate", {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ erase: false,
                             auth: { type: "m.login.password", identifier: { type: "m.id.user", user: user }, user: user, password: password } }) });
    if (answer.ok) return "deactivated";
    let code = "";
    try { code = String((await answer.json()).errcode || ""); } catch (e) { code = ""; }
    if (answer.status === 401 && code === "M_UNKNOWN_TOKEN") return "gone";
    if (answer.status >= 500 || answer.status === 429) return "status " + answer.status;
    return "refused " + answer.status;
  } catch (e) {
    return "unreachable";
  }
}"""
# The session ended at `base` with its own token, a guest's account deactivated first (never `never`, the room's own account): the
# Client-Server API's logout, as Element Call's own sign-out does. A deactivated account's sessions are ended with it.
ENDING = """
  const account = (guest && user.toLowerCase() !== String(never || "").toLowerCase()) ? await deactivate(base, token, user, guest) : "";
  if (account.startsWith("status ") || account === "unreachable") return { ended: account, account: account, user: user };
  let ended = "";
  try {
    const answer = await fetch(base + "/_matrix/client/v3/logout", {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: "{}" });
    ended = answer.ok || answer.status === 401 ? "ended" : "status " + answer.status;
  } catch (e) {
    ended = "unreachable";
  }
  return { ended: account === "deactivated" ? "ended" : ended, account: account, user: user };
}"""

# The session left in the call server's storage, ended on its homeserver (a guest's account deactivated first). The token and the
# password never leave the page; the answer is only what happened.
END_SESSION = """async ([homeserver, never]) => {
  const deactivate = """ + DEACTIVATE + """;
  let session = null;
  try { session = JSON.parse(localStorage.getItem("matrix-auth-store") || "null"); } catch (e) { session = null; }
  if (!session || !session.access_token) return { ended: "none" };
  if (!homeserver) return { ended: "no homeserver" };
  const base = homeserver.replace(/\\/+$/, ""), token = String(session.access_token), user = String(session.user_id || "");
  const guest = session.passwordlessUser === true && session.tempPassword && user ? String(session.tempPassword) : "";""" + ENDING

# The session in the storage of the page's origin, with its token: read only to keep a session its homeserver did not end
READ_SESSION = """() => {
  let session = null;
  try { session = JSON.parse(localStorage.getItem("matrix-auth-store") || "null"); } catch (e) { session = null; }
  if (!session || !session.access_token) return null;
  return { user_id: String(session.user_id || ""), device_id: String(session.device_id || ""), access_token: String(session.access_token),
           password: session.passwordlessUser === true ? String(session.tempPassword || "") : "" };
}"""

# A kept session ended on its homeserver, from a page of the homeserver itself (same origin), a guest's account deactivated first
# (with the password kept beside it); the answer is only what happened
SIGN_OUT = """async ([token, user, guest, never]) => {
  const deactivate = """ + DEACTIVATE + """;
  const base = "";""" + ENDING
# The call server's config.json, read from a page of its origin (none of Element Call's code runs on it)
READ_CONFIG = ("async () => { try { const r = await fetch('/config.json', {cache: 'no-store'}); return r.ok ? await r.json() : null; } "
               "catch (e) { return null; } }")
BLANK = "<!DOCTYPE html><html><head><title>Croom</title></head><body></body></html>"
CALL_SERVER_DOWN = "the call server could not be reached"
DEACTIVATED = "Deactivated the guest account {user} on {homeserver}"
DEACTIVATE_REFUSED = ("The homeserver {homeserver} refused to deactivate the guest account {user} (it answered {status}): it stays on "
                      "the homeserver, signed out, and its administrator can deactivate it")
DEACTIVATE_GONE = ("The session of the guest account {user} on {homeserver} had already ended, so the room could not deactivate the "
                   "account: it may stay on the homeserver, and its administrator can deactivate it")


def not_ended(answer: str) -> str:
    """Why a session was not ended, from END_SESSION's or SIGN_OUT's answer."""
    if answer.startswith("status "):
        return f"the homeserver answered {answer.removeprefix('status ')}"
    if answer == "no answer":
        return "the homeserver did not answer"
    return "the homeserver could not be reached"


def account_said(homeserver: str, answer: Any) -> str:
    """What END_SESSION's or SIGN_OUT's answer did to a guest's account, said in the journal (its user, never its password or token);
    returns what it did to the session: ended, none, or why not (for not_ended)."""
    if not isinstance(answer, dict):
        return str(answer)
    account, user = str(answer.get("account") or ""), str(answer.get("user") or "the guest")
    if account == "deactivated":
        logger.info(DEACTIVATED.format(user=user, homeserver=homeserver))
    elif account.startswith("refused "):
        logger.warning(DEACTIVATE_REFUSED.format(homeserver=homeserver, user=user, status=account.removeprefix("refused ")))
    elif account == "gone":
        logger.warning(DEACTIVATE_GONE.format(user=user, homeserver=homeserver))
    return str(answer.get("ended") or "")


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
    Matrix account, or as a guest its page registers where guest join is on and the account is not on the call server's homeserver."""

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

    def __init__(self, servers: Sequence[str], credentials_path: str = "", display=None, language: str = "en", kept_path: str = "",
                 guest: bool = False):
        super().__init__()
        self._servers: List[str] = jitsi_domains(servers)
        self._credentials_path = credentials_path or ""
        # Way (a): a guest the page registers, where the room's account is not on the call server's homeserver (spec, section 12)
        self._guest = bool(guest)
        self._as_guest = False                  # whether the call being joined is joined as a guest
        self._registers: List[Tuple[int, Any]] = []   # the homeserver's answers to the page's registration: (status, flows of a 401)
        # The sessions the room could not sign out yet: in this file (mode 600), and in memory only when it cannot be written
        self._kept_path = kept_path or ""
        self._kept_memory: List[Dict[str, str]] = []
        # The page in the room's language when Element Call has it (spec, decision 6), its end views read by the keys of its language file
        self._language = EC_LANGUAGES.get(str(language or "en"), "en")
        self._strings: Dict[str, str] = {}      # a title the page may show -> its key, from the language files the page fetched
        self._ended: List[str] = []             # the call-ended headline's words, in the languages seen
        self._notices: List[str] = []           # the reconnecting notice's words, likewise
        self._localized = False                 # whether a language file other than English was seen
        self._reads: set = set()                # the language files being read
        self._opened_in = "en"                  # the language the call was opened in
        self._forget_strings()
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
        try:
            kept_path = element_call_kept.path_in(config.resolve_data_dir())
        except OSError as e:
            logger.warning(f"No data folder for the Element Call sessions the room could not sign out yet ({e}): they are kept in "
                           "memory until the room software stops")
            kept_path = ""
        return cls(servers, credentials_path=config.meeting.element_call_credentials_path, display=display,
                   language=config.room.language, kept_path=kept_path, guest=config.meeting.element_call_guest)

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
        # A meeting a crash or a power cut ended left its session in the profile: ended on the homeserver and cleared now, with no page
        # of the servers opened
        if self._servers:
            self._sweep_task = asyncio.create_task(self._sweep())

    async def _sweep(self) -> None:
        """A session a crash or a power cut left in the storage of a call server: ended on the account's homeserver with its own token,
        from each listed server's config.json as after a meeting, or kept when it could not be (a server down); the sessions kept
        earlier tried again; then the storage cleared and the screensaver back. Only while the TV has no meeting: a join cancels this,
        and ends any session itself first."""
        try:
            context = self._display.context
            pages = list(context.pages) if context is not None else []
            if not pages:
                return
            page = pages[0]
            account = read_account(self._credentials_path)
            cleared = list(self._servers)
            if self._display.parked:
                moved = False       # whether the TV's page left the screensaver
                async with self._session_lock:
                    if self._guest or (account is not None and account["homeserver"] in self._servers):
                        moved = True
                        # with guest join on, a session may be a guest's on any listed homeserver: the one each config.json names
                        homeserver = "" if self._guest else account["homeserver"]
                        for server in self._servers:
                            try:
                                await self._end_or_keep(page, server, homeserver)
                            except asyncio.CancelledError:
                                raise
                            except Exception as e:  # noqa: BLE001 - left in the browser: the next start or join reads it again
                                cleared.remove(server)
                                logger.warning(f"Could not read the session Element Call keeps for {server} ({first_line(e)}): it is "
                                               "left in the browser and read again at the next start or join")
                    moved = await self._sign_out_kept(page) or moved
                if moved and self._display.parked:
                    try:
                        await self._display.show_idle()
                    except Exception as e:  # noqa: BLE001 - the storage is cleared all the same
                        logger.warning(f"Could not give the TV its screensaver back after the Element Call sign-out: {first_line(e)}")
            await self._clear_storage(page, cleared)
        except asyncio.CancelledError:
            raise
        except Exception as e:  # noqa: BLE001 - the next join ends and clears it again
            logger.warning(f"Could not end or clear what the browser keeps for the Element Call servers: {first_line(e)}")

    async def _end_or_keep(self, page, server: str, homeserver: str) -> None:
        """The session the server's storage holds, ended on its homeserver with its own token, from the server's config.json (a page
        the room served itself would be in no address space, and Chromium refuses its requests to a homeserver on the local network).
        When the homeserver does not end it, or the server cannot be reached, it is taken out of the storage and kept, so the storage
        may be cleared. Raises when the storage could not be read at all (it is then not to be cleared). An empty `homeserver` is the
        one the server's config.json names, when it is on the room's list (a guest's session may be on any of them)."""
        try:
            await asyncio.wait_for(page.goto(f"https://{server}/config.json", wait_until="domcontentloaded"),
                                   timeout=self.PAGE_CALL_TIMEOUT_S)
        except asyncio.CancelledError:
            raise
        except Exception:  # noqa: BLE001 - the server cannot be reached: its storage read from a page the room answers itself
            session = await self._read_offline(page, server)
            if session is None:
                return
            if not homeserver:
                # with guest join on: the room's own account's session is kept under its homeserver, as with guest join off
                account = read_account(self._credentials_path)
                if account is not None and account["homeserver"] in self._servers and session.get("user_id") == account["user"]:
                    homeserver = account["homeserver"]
            if not homeserver:
                raise RuntimeError("the call server could not be reached, and with it the homeserver its config.json names") from None
            self._keep(homeserver, session, CALL_SERVER_DOWN)
            return
        if not homeserver:
            try:
                config = await asyncio.wait_for(page.evaluate(READ_CONFIG), timeout=self.PAGE_CALL_TIMEOUT_S)
            except asyncio.TimeoutError:
                config = None
            homeserver = config_homeserver(config)
            if homeserver not in self._servers:
                return                     # no homeserver the room reaches: no session of the room's can be there

        try:
            answer = await asyncio.wait_for(page.evaluate(END_SESSION, [f"https://{homeserver}", self._own_user()]),
                                            timeout=self.PAGE_CALL_TIMEOUT_S)
        except asyncio.TimeoutError:
            answer = "no answer"
        ended = account_said(homeserver, answer)
        if ended == "ended":
            logger.info(f"Signed out the Matrix session left on {homeserver}")
        if ended in ("ended", "none"):
            return
        session = await asyncio.wait_for(page.evaluate(READ_SESSION), timeout=self.PAGE_CALL_TIMEOUT_S)
        if session is not None:
            self._keep(homeserver, session, not_ended(str(ended)))

    async def _read_offline(self, page, server: str) -> Optional[Dict[str, str]]:
        """The session in the server's storage, read from a page of its origin that Playwright answers (no request leaves)."""
        address = f"https://{server}/config.json"

        async def blank(route) -> None:
            await route.fulfill(status=200, content_type="text/html", body=BLANK)
        await page.route(address, blank)
        try:
            await self._settle(page)
            await asyncio.wait_for(page.goto(address, wait_until="domcontentloaded"), timeout=self.PAGE_CALL_TIMEOUT_S)
            return await asyncio.wait_for(page.evaluate(READ_SESSION), timeout=self.PAGE_CALL_TIMEOUT_S)
        finally:
            try:
                await page.unroute(address, blank)
            except Exception:  # noqa: BLE001 - the page may be gone
                pass

    async def _settle(self, page) -> None:
        """After a load that failed: Chromium goes on to its error page, which cuts short the next load (the screensaver's too, found
        against the real stack): the page on about:blank, once that has landed."""
        for _ in range(3):
            try:
                await asyncio.wait_for(page.goto("about:blank"), timeout=self.PAGE_CALL_TIMEOUT_S)
                return
            except asyncio.CancelledError:
                raise
            except Exception:  # noqa: BLE001 - interrupted by the error page: once more
                await asyncio.sleep(0.2)

    # ------------------------------------------------------------------
    # The sessions kept until their homeserver ends them (task T-014)
    # ------------------------------------------------------------------

    def _kept(self) -> List[Dict[str, str]]:
        sessions = element_call_kept.read(self._kept_path)
        tokens = {kept["access_token"] for kept in sessions}
        return sessions + [kept for kept in self._kept_memory if kept["access_token"] not in tokens]

    def _save_kept(self, sessions: List[Dict[str, str]]) -> bool:
        if self._kept_path:
            try:
                element_call_kept.write(self._kept_path, sessions)
                self._kept_memory = []
                return True
            except OSError as e:
                logger.warning(f"Could not save the Element Call sessions the room could not sign out yet to {self._kept_path} ({e}): "
                               "they are kept in memory until the room software stops")
        self._kept_memory = list(sessions)
        return False

    def _own_user(self) -> str:
        """The room's own account's user, whose account is never deactivated (compared ignoring case: the key file may write it
        otherwise than the homeserver does)."""
        account = read_account(self._credentials_path)
        return account["user"] if account is not None else ""

    def _keep(self, homeserver: str, session: Dict[str, Any], reason: str) -> None:
        """A session its homeserver did not end, kept until it does, with a guest's password, so that its account is deactivated
        then (spec section 13). The token and the password are in the file and nowhere else."""
        token = str(session.get("access_token") or "")
        if not token:
            return
        if session.get("password") and str(session.get("user_id") or "").lower() == self._own_user().lower():
            session = {key: value for key, value in session.items() if key != "password"}
        kept = self._kept()
        earlier = next((one for one in kept if one["access_token"] == token), None)
        if earlier is not None:
            earlier["reason"] = reason
        else:
            kept.append(element_call_kept.entry(homeserver, session, reason))
        where = self._kept_path if self._save_kept(kept) else "memory"
        guest = "deactivate the guest account and " if session.get("password") else ""
        logger.warning(f"Could not {guest}sign out the Matrix session of {session.get('user_id') or 'the room'} on {homeserver} ({reason}): "
                       f"the room keeps it in {where}, readable only by the room's user, and tries again when it starts and before "
                       "each Element Call join (Settings, Check, Element Call)")

    async def _sign_out_kept(self, page) -> bool:
        """The kept sessions whose homeserver is on the room's list, ended from a page of the homeserver itself; a session ended is
        forgotten, one that is not keeps the latest reason. A homeserver no longer listed is not reached: its sessions stay, said on
        the Check page. All of it waits at most one page call's limit (PAGE_CALL_TIMEOUT_S), so a homeserver that never answers
        holds a join that long and no longer: at the first wait that runs out, the sessions not tried yet stay kept as they were.
        Whether the page was sent anywhere."""
        kept = self._kept()
        if not kept:
            return False
        loop = asyncio.get_running_loop()
        deadline = loop.time() + self.PAGE_CALL_TIMEOUT_S
        changed = False
        never = self._own_user()
        for homeserver in dict.fromkeys(one["homeserver"] for one in kept if one["homeserver"] in self._servers):
            left = deadline - loop.time()
            if left <= 0:
                break
            mine = [one for one in kept if one["homeserver"] == homeserver]
            changed = True
            try:
                await asyncio.wait_for(page.goto(f"https://{homeserver}/_matrix/client/versions", wait_until="domcontentloaded"),
                                       timeout=left)
                reached = "yes"
            except asyncio.CancelledError:
                raise
            except asyncio.TimeoutError:
                reached = "no answer"
                await self._settle(page)
            except Exception:  # noqa: BLE001
                reached = "unreachable"
                await self._settle(page)
            for one in mine:
                if reached != "yes":
                    answer = reached
                else:
                    left = deadline - loop.time()
                    if left <= 0:
                        break                      # the rest stay kept as they were, for the next try
                    try:
                        answer = account_said(homeserver, await asyncio.wait_for(
                            page.evaluate(SIGN_OUT, [one["access_token"], one["user_id"], one.get("password", ""), never]), timeout=left))
                    except asyncio.TimeoutError:
                        answer = "no answer"
                if answer == "ended":
                    kept.remove(one)
                    logger.info(f"Signed out the Matrix session of {one['user_id'] or 'the room'} on {homeserver} that the room had "
                                f"kept since {one['since']}")
                    continue
                one["reason"] = not_ended(str(answer))
                logger.warning(f"Still could not sign out the Matrix session of {one['user_id'] or 'the room'} on {homeserver} "
                               f"({one['reason']}): the room tries again when it starts and before each Element Call join")
                if answer == "no answer":
                    break                          # a homeserver that does not answer is not asked again now
            if loop.time() >= deadline:
                break
        if changed:
            self._save_kept(kept)
        return changed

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
            parts = urlsplit(response.url)
            if response.request.method == "POST" and LOGIN_ANSWER.search(parts.path):
                self._logins.append(int(response.status))
            elif response.request.method == "POST" and REGISTER_ANSWER.search(parts.path):
                if response.status == 401:           # its flows say what the homeserver asks of a guest
                    task = asyncio.ensure_future(self._take_flows(response))
                    self._reads.add(task)
                    task.add_done_callback(self._reads.discard)
                else:
                    self._registers.append((int(response.status), None))
            elif (response.request.method == "GET" and jitsi_domain(parts.netloc) == self._server and parts.path.endswith(".json")
                  and parts.path != "/config.json" and response.status == 200):
                task = asyncio.ensure_future(self._take_language_file(response))
                self._reads.add(task)
                task.add_done_callback(self._reads.discard)
        except Exception:  # noqa: BLE001
            return

    async def _take_flows(self, response) -> None:
        """A 401 to the page's registration: the flows the homeserver offers a guest (none read, when the answer is not JSON)."""
        try:
            data = await response.json()
        except Exception:  # noqa: BLE001
            data = None
        self._registers.append((401, data.get("flows") if isinstance(data, dict) else None))

    async def _take_language_file(self, response) -> None:
        """One of Element Call's language files, as its page fetched it: the titles of the views the room reads, by key."""
        try:
            strings = locale_strings(await response.json())
        except Exception:  # noqa: BLE001 - not JSON, or gone: not a language file
            return
        if not strings:
            return
        self._add_strings(strings)
        if strings.get("error.generic") not in (None, ENGLISH["error.generic"]):
            self._localized = True

    def _forget_strings(self) -> None:
        self._strings, self._ended, self._notices, self._localized = {}, [], [], False
        self._add_strings(ENGLISH)

    def _add_strings(self, strings: Dict[str, str]) -> None:
        for key, text in strings.items():
            if key == ENDED_KEY:
                self._ended += [mark for mark in ended_marks(text) if mark not in self._ended]
            elif key == RECONNECTING_KEY:
                mark = text.rstrip(".…").strip()
                if mark and mark not in self._notices:
                    self._notices.append(mark)
            else:
                self._strings.setdefault(text, key)

    def _title_key(self, title: str) -> Optional[str]:
        return self._strings.get(title.strip())

    def _call_ended(self, reading: Dict[str, Any]) -> bool:
        return any(mark in title for title in reading.get("titles") or () for mark in self._ended)

    def _reconnecting(self, reading: Dict[str, Any]) -> bool:
        return any(mark in notice for notice in reading.get("notices") or () for mark in self._notices)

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
        """The sessions kept earlier tried again (task T-014); then the session the call server's storage holds, ended on its
        homeserver with its own token, from a page of the call server that runs nothing of Element Call (its config.json), or kept when
        it could not be; then the storage of the call server and the homeserver cleared. The page may be anywhere, or gone."""
        if not self._server or self._page is None:
            return
        async with self._session_lock:
            try:
                await self._sign_out_kept(self._page)
            except Exception as e:  # noqa: BLE001 - they stay kept
                logger.warning(f"Could not try again to sign out the Matrix sessions the room keeps: {first_line(e)}")
            clear = [s for s in (self._server, self._homeserver) if s]
            if self._homeserver:
                try:
                    await self._end_or_keep(self._page, self._server, self._homeserver)
                except Exception as e:  # noqa: BLE001 - left in the browser: the next start or join reads it again
                    clear.remove(self._server)
                    logger.warning(f"Could not end the room's Matrix session on {self._homeserver}, nor read it to keep it "
                                   f"({first_line(e)}): it is left in the browser and read again at the next start or join")
            try:
                await self._clear_storage(self._page, clear)
            except Exception as e:  # noqa: BLE001
                logger.warning(f"Could not clear what the browser keeps for {self._server}: {e}")

    def _left_words(self) -> str:
        _, host = self._listed(self._left_for)
        return OFF_LIST.format(host=host or "another server")

    def _ended_words(self, reading: Dict[str, Any]) -> Optional[str]:
        """Why the page says the join or the call is over, in words for the table; None when it does not say so."""
        if reading.get("notJoinable"):
            return PRIVATE_GUEST if self._as_guest else PRIVATE
        keys = [(title, self._title_key(title)) for title in reading.get("titles") or ()]
        for _, key in keys:
            if key in END_KEYS:
                return END_KEYS[key].format(server=self._server)
        for title, key in keys:
            if key == "error.generic" and self._state != MeetingState.CONNECTED:
                return (NOT_OPENED_GUEST if self._as_guest else NOT_OPENED).format(server=self._server)
            if key in ERROR_KEYS:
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
                           passcode: Optional[str] = None, agreement: Optional[str] = None) -> MeetingInfo:
        """Join as the room's account, or (with guest join on, where the account is not on the call server's homeserver) as a guest the
        page registers under `display_name`: only when `agreement` is the licence agreement the server names now, which a person
        accepted at the table; otherwise AgreementNeeded, with its address (spec 2026-12-08 Element Call, section 12)."""
        if self._display is None:
            raise RuntimeError("Provider not initialized")
        link = link_element_call(meeting_url, self._servers)
        if link is None:
            raise ValueError(NOT_AN_EC_LINK)
        account = read_account(self._credentials_path)
        if account is None and not self._guest:
            raise RuntimeError(NO_ACCOUNT)
        self._page = await self._display.claim()
        await self._cancel_tasks()
        self._join_task = asyncio.current_task()
        self._muted, self._camera_on = not mic_on, camera_on
        self._reset_meeting()
        self._server, self._homeserver, self._homeserver_url = link.server, "", ""
        self._left_for, self._logins, self._noted, self._registers, self._as_guest = "", [], set(), [], False
        self._forget_strings()
        self._opened_in = "en"
        # The call's page without its key: the key stays in the address the room opens, never in what the room keeps or shows
        self._current_meeting = MeetingInfo(platform=self.name, meeting_id=link.name or link.room_id, meeting_url=link.page,
                                            is_camera_on=camera_on, is_muted=not mic_on)
        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining the Element Call call {link.journal}")
        try:
            await self._guard_on()
            homeserver, ssla = await self._read_config()
            # The room's account where it is on this homeserver; else a guest, when guest join is on (section 12, point 2)
            self._as_guest = account is None or account["homeserver"] != homeserver
            if self._as_guest and not self._guest:
                raise RuntimeError(OTHER_HOMESERVER.format(server=self._server, homeserver=homeserver, account=account["homeserver"]))
            self._homeserver, self._homeserver_url = homeserver, f"https://{homeserver}"
            if self._as_guest and agreement != ssla:
                raise AgreementNeeded(self._server, ssla)
            await self._end_session()             # a session an earlier meeting left, ended before anything else
            if self._as_guest:
                await self._analytics_off()
                self._listen_on()
                self._opened_in = self._language
                await self._goto(link.url_in(self._opened_in, display_name), what="the call")
                await self._register()
            else:
                await self._sign_in(account)
                if self._reads:
                    await asyncio.wait(list(self._reads), timeout=self.PAGE_CALL_TIMEOUT_S)
                if self._language != "en" and not self._localized:
                    logger.info(f"Element Call's page on {link.server} gave no {self._language} language file the room could read: "
                                "the call opens in English")
                self._opened_in = self._language if self._localized else "en"
                await self._goto(link.url_in(self._opened_in), what="the call")
            await self._join(link, mic_on, camera_on)
            await self._read_state()
            self._watcher = asyncio.create_task(self._watch_meeting())
            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to the Element Call call {link.journal}")
            if self._as_guest:
                logger.info(f"Joined Element Call on {link.server} as a guest, registered on {self._homeserver}")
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
                self._current_meeting.agreement = e.address if isinstance(e, AgreementNeeded) else ""
            self._set_state(MeetingState.ERROR)
            if isinstance(e, AgreementNeeded):
                logger.info(f"Element Call on {link.server} lets a guest in under its licence agreement: the table asks a person to "
                            "accept it before the room joins as a guest")
            else:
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

    async def _read_config(self) -> Tuple[str, str]:
        """The call server's config.json: the homeserver Element Call signs in to (or registers a guest on), which must be on the list
        (spec, decision 5), and the licence agreement a guest accepts there (section 12). The page stays on it: analytics are turned
        off in the origin's own storage before any page of Element Call runs (decision 11)."""
        await self._goto(f"https://{self._server}/config.json", what="its config.json", wait_until="domcontentloaded")
        self._check(None)
        try:
            config = await self._evaluate(READ_CONFIG)
        except Exception:  # noqa: BLE001
            config = None
        host = config_homeserver(config)
        if not host:
            raise RuntimeError(NO_CONFIG.format(server=self._server))
        if host not in self._servers:
            raise RuntimeError(HOMESERVER_OFF_LIST.format(server=self._server, homeserver=host))
        return host, config_agreement(config)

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
        address = f"https://{self._server}/login" + (f"#?lang={self._language}" if self._language != "en" else "")
        await self._goto(address, what="its sign-in page")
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

    async def _register(self) -> None:
        """The guest's registration, which Element Call's page makes by itself from displayName=: the homeserver's answers to it say
        whether it took (a session in the page's storage) or why not, in words for the table. The page's Join as guest form, which it
        shows after a refused registration, is never filled."""
        deadline = time.monotonic() + self.SIGN_IN_TIMEOUT_S
        while True:
            reading = await self._read()
            self._check(reading)
            for status, flows in self._registers:
                if status == 403:
                    raise RuntimeError(GUEST_REFUSED.format(homeserver=self._homeserver))
                if status == 401:
                    needed = steps_needed(flows)
                    if needed:
                        raise RuntimeError(GUEST_NEEDS.format(homeserver=self._homeserver, what=needed))
                elif status != 200:
                    raise RuntimeError(GUEST_FAILED.format(homeserver=self._homeserver, status=status))
            if reading is not None and reading.get("session"):
                logger.info(f"Element Call on {self._server} registered the room as a guest on {self._homeserver}")
                return
            if reading is not None and reading.get("guest"):
                raise RuntimeError(GUEST_FORM.format(server=self._server))
            if time.monotonic() >= deadline:
                raise RuntimeError(GUEST_SLOW.format(server=self._server, seconds=self.SIGN_IN_TIMEOUT_S))
            await asyncio.sleep(self.POLL_S)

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
                if not self._localized and lang and not lang.startswith("en"):
                    if self._reads:            # a guest's page fetched its language file only now: read before deciding
                        await asyncio.wait(list(self._reads), timeout=self.PAGE_CALL_TIMEOUT_S)
                    if not self._localized:
                        raise RuntimeError(NOT_ENGLISH.format(server=link.server, lang=lang))
                if reading.get("guest") or reading.get("login"):
                    raise RuntimeError((GUEST_FORM if self._as_guest else ASKED_GUEST).format(server=link.server))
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
                if self._call_ended(reading):
                    logger.info("Element Call ended the room's part in the call")
                    await self._meeting_gone(None)
                    return
                if self._reconnecting(reading):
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


__all__ = ["AgreementNeeded", "ElementCallProvider", "NOT_AN_EC_LINK", "NO_ACCOUNT", "OFF_LIST", "ec_controls"]
