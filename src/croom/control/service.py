"""
Room control page and API (spec docs/superpowers/specs/2026-09-24-room-control-page-design.md).

Serves the room page and a small JSON API on the local network and drives the
meeting and calendar services, the room's devices and the room's TV (spec
docs/superpowers/specs/2026-10-13-tv-remote-and-touchpad-design.md) on behalf of
whoever is in the room.
"""

import asyncio
import contextlib
import copy
import hashlib
import ipaddress
import json
import logging
import math
import mimetypes
import re
import socket
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, List, NamedTuple, Optional, Set, Tuple
from urllib.parse import urlsplit

from aiohttp import WSCloseCode, WSMsgType, web

from croom.admin.client import NOT_AVAILABLE, AdminClient, AdminError, AdminUnavailable
from croom.calendar.bookings import BookingError
from croom.control.access_log import RoomAccessLogger
from croom.control.addresses import room_addresses
from croom.control.authority import der as certificate_der
from croom.control.https import LOOK_S as HTTPS_LOOK_S
from croom.control.https import HttpsProblem, RoomHttps
from croom.control.qr import matrix as qr_matrix
from croom.control.report import RoomReport
from croom.control.capture_arm import CaptureArm
from croom.control.settings import SettingsStore
from croom.core.config import (CONFIG_PATHS, DEFAULT_COMPANY, DEFAULT_LANGUAGE, RTL_LANGUAGES, Config, NotesConfig, name_in_meetings,
                               room_language)
from croom.core.logs import logged
from croom.links import (join_journal, link_is_bigbluebutton, link_is_element_call, link_is_jitsi, link_is_lasuite_meet,
                         link_teams_meeting, teams_refusal)
from croom.links import link_is_nextcloud_talk
from croom.core.service import Service
from croom.devices.camera import NO_PICTURE
from croom.devices.errors import DeviceUnavailable, Interrupted, NotReady
from croom.laptop.errors import LaptopError
from croom.laptop.switch import header_problem
from croom.meeting import teams_library
from croom.meeting.meet_capture import ALREADY_CAPTURING, JOIN_MEET_FIRST, NO_CAPTURE, newest_capture
from croom.meeting.providers.base import MeetingControlError, MeetingState
from croom.meeting.signin_session import CANCELLED, ENDED_WORDS, NO_SESSION, SIGN_IN_FIRST, SIGNED_IN_AS, SignInError
from croom.notes import keys as notes_keys
from croom.notes import destination as notes_send
from croom.notes import mail as notes_mail
from croom.notes import network as notes_network
from croom.notes.call import Call as NotesCall
from croom.notes.check import check as check_notes
from croom.notes.room import NO_ORGANIZER as NOTES_NO_ORGANIZER
from croom.notes.room import NotesRefused, RoomNotes
from croom.notes.store import NotesStore
from croom.notes.store import well_formed as notes_link_well_formed
from croom.settings.apk import DOOR_SIGN_OFF, ApkError, ApkStore
from croom.settings.checkin import (APK_KINDS, COMMIT_KINDS, DEVICE_ID_HEADER, KINDS, SIGN_CAMERA_USER, TOKEN_HEADER, CheckinError,
                                   Registry)
from croom.report.log import LogCount
from croom.settings.checks import CheckBusy, Checks
from croom.settings.config_edit import ConfigEditor
from croom.settings.credentials import MAX_KEY_FILE, CredentialError, Credentials
from croom.settings.devices import find_devices as find_room_devices
from croom.settings.devices import find_usb_cameras, offer, offer_usb_camera
from croom.settings.github import CANT_CHECK, GitHub, GitHubError, is_commit
from croom.settings.update_source import UpdateSourceError, normalized
from croom.settings.updates import BEFORE_FEATURE, PolicyError, UpdatePolicy
from croom.settings.pin import UNLOCK_SECONDS, PinError, PinLocked, PinStore
from croom.settings.schema import BY_PATH, SettingError
from croom.settings.sign_pictures import KEY as OWN_PICTURE
from croom.settings.sign_pictures import MAX_PICTURE_BYTES, MAX_PICTURES, NO_SUCH_PICTURE, TOO_LARGE, PictureError, SignPictures
from croom.tv.discover import discover_tvs
from croom.tv.errors import TV_NOT_ENABLED, TvError
from croom.tv.names import one_line
from croom.tv.pointer import BAD_MESSAGE, PiKeyboard, PiMouse, PointerRelay

logger = logging.getLogger(__name__)


def _a_bool(label: str) -> Callable[[Any], Any]:
    """A check for a setting that is on or off: the bool, or ValueError saying what is allowed. Only true and false are taken: a
    string such as "no" or a number is refused, not guessed at."""
    def check(value: Any) -> Any:
        if not isinstance(value, bool):
            raise ValueError(f"The {label} setting must be true or false, not {value!r}")
        return value
    return check


STATIC_DIR = Path(__file__).parent / "static"
I18N_SCRIPT = '<script src="/static/i18n.js"></script>'   # each page's first script: the words of the room's language (spec 2026-11-29)
MAX_BODY_BYTES = 4096                  # a JSON request, and a pointer message: what every route but Settings' saves reads at most
MAX_SETTINGS_BODY = 128 * 1024         # a Settings page's save, at the schema's list limits (40 dialogs of 120 characters, escaped)
MAX_UPLOAD_BYTES = MAX_SETTINGS_BODY   # the app's limit: a key file's upload (64 KB and the form around it) and a Settings save
PICTURE_FORM_BYTES = 64 * 1024         # the form around a door sign picture's upload: what its stated length may be over the picture's 20 MB
ZOOM_MEETING_ID = re.compile(r"^\d{9,11}$")
MEET_CODE = re.compile(r"^([a-z]{3})-?([a-z]{4})-?([a-z]{3})$", re.IGNORECASE)   # a Meet code, abc-defg-hij, with its dashes or not
ID_GROUP_GAPS = re.compile("[ \u00a0]+")   # between the groups of an ID as invitations print it: spaces, no-break spaces
# The address of a licence agreement an Element Call guest accepts (config.json's ssla), as the table sends it back
AGREEMENT_ADDRESS = re.compile(r"https?://[^\s]{1,2040}")
# Zoom's own alphabet for a passcode: letters, digits and @ - _ * (Zoom allows 10 of them; this allows 32).
PASSCODE = re.compile(r"[A-Za-z0-9@_*-]{1,32}")
BAD_PASSCODE = "Passcode must be letters, digits or @-_*, up to 32"
# A Jitsi Meet meeting's password is whatever its moderator typed: one line of up to 64 characters (spec 2026-11-29).
JITSI_PASSWORD_MAX = 64
BAD_JITSI_PASSWORD = f"A Jitsi Meet password is one line of up to {JITSI_PASSWORD_MAX} characters"
# A BigBlueButton room's access code (Greenlight's) is read the same way (spec 2026-12-07)
BAD_BBB_CODE = f"A BigBlueButton access code is one line of up to {JITSI_PASSWORD_MAX} characters"
# A Nextcloud Talk conversation's password likewise (spec 2026-12-08 Nextcloud Talk, decision 8)
BAD_TALK_PASSWORD = f"A Nextcloud Talk password is one line of up to {JITSI_PASSWORD_MAX} characters"
IN_PROGRESS_STATES = {"joining", "in_lobby", "connected", "leaving"}
# A join while the root helper's update is under way (croom.admin.update.UNDER_WAY): its restart would cut the meeting off.
UPDATING = "The room is updating: it restarts in a few minutes"
UPDATE_UNDER_WAY_STATES = ("building", "switching", "restarting", "watching", "rolling_back")
UPDATE_LOOK_S = 5.0                    # how long the helper's word on an update is believed before a join asks it again
UPDATE_ASK_S = 1.0                     # how long a join waits for that word: a helper slow to answer is taken as no update
# Typing on the TV (the pointer socket's keys) needs the Settings unlock as well as an open sign-in.
UNLOCK_TO_TYPE = "Enter the Settings PIN again to type on the TV"
DEFAULT_GOOGLE_PROFILE = "/var/lib/croom/meet-profile"   # the room's Google profile folder, as the installer makes it
# What a control from the table is told when there is no meeting to carry it out in; the provider says the same in its own RuntimeError.
NOT_IN_A_MEETING = "Not in a meeting"
# A room's first run (docs/quick-start.md): what a join that failed is told first when the room lacks what its platform needs, so that
# the card says what to do and not only what the platform's page showed.
SIGN_IN_TO_GOOGLE_HINT = "The room is not signed in to Google, which Google Meet needs: open Options, Settings, Meetings, then Sign in to Google."
ADD_ZOOM_KEYS_HINT = "The room has no Zoom keys, which Zoom needs: open Options, Settings, Meetings, then add the Zoom SDK keys."
# Meeting notes (spec 2026-11-30 AI in the room, phases 2 and 3): the settings that are read again when Settings saves them
NOTES_PATHS = ("notes.enabled", "notes.speech_kind", "notes.speech_address", "notes.speech_model", "notes.text_kind", "notes.text_address",
               "notes.text_model", "notes.language", "notes.allow_outside", "notes.keep_hours", "notes.keep_words",
               "notes.credentials_path", "notes.jitsi_servers", "notes.cut_silence", "notes.mail_enabled", "notes.mail_host",
               "notes.mail_port", "notes.mail_security", "notes.mail_user", "notes.mail_from", "notes.text_timeout_seconds",
               "notes.send_kind", "notes.send_address", "notes.send_user", "notes.send_name", "notes.jitsi_transcripts")
ADDRESSES_KEPT_S = 5.0                 # how long the device's address for the first-run screen is believed before it is looked up again
# HTTPS on the room's pages (spec 2026-11-29): the same application a second time, on a port of its own, with a certificate from the
# room's own authority. Plain HTTP goes on answering as it did.
HTTPS_OFF = "HTTPS is turned off in this room's config (control.https_port)"
SETTINGS_HTTPS_ONLY = "settings_https_only"   # the choice's key in control-settings.json (never served by /api/settings)
HTTPS_ONLY_WORDS = "Settings is open over HTTPS only in this room: open {url}"
TURN_ON_FROM_HTTPS = "Turn this on from the room's HTTPS address, so that you know this screen can open it"
NO_HTTPS_TO_KEEP_TO = "The room has no HTTPS now, so Settings cannot be kept to it"
AUTHORITY_FILES = {"authority.pem": "application/x-pem-file", "authority.crt": "application/x-x509-ca-cert"}
# Hosts (and their subdomains) a join link may point the room's browser at.
PLATFORM_HOSTS = {
    "zoom": ("zoom.us", "zoomgov.com"),
    "google_meet": ("meet.google.com", "g.co"),
    "webex": ("webex.com",),
}
# A Teams link is not known by its host alone (spec 2026-11-29 Teams, decision 6): croom.links.link_teams_meeting says whether it is a
# meeting the room can join, and teams_refusal gives the words for one it recognises and cannot.
# The only calendar fields the page needs; the rest stays off the network.
EVENT_FIELDS = ("id", "title", "start_time", "end_time", "meeting_platform", "booking_id", "pending", "clash")
# The week the door sign shows (spec 2026-10-13, section 2.3): today and the six days after it, named in English whatever the
# machine's locale says (date.strftime would follow it).
WEEK_DAYS = 7
DAY_NAMES = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
# The TV's idle styles (spec 2026-10-07 TV, section 4.1), in the order the room page offers them.
STYLES = ("info", "quiet", "brand", "bounce")
TV_REASON_LIMIT = 160   # how much of a failure's own text goes to the table (the TV service's words are never cut)
# The door sign's backgrounds (spec 2026-10-13, section 2.4), in the order the room page offers them: a photograph of Austin
# each, from static/backgrounds/<key>.jpg ("hills" and "stadium" wait for theirs; the sign shows plain until a file is there), and
# plain, the navy alone. The schools whose football scores the sign may show (section 2.5). A room may add pictures of its own
# (spec 2026-11-29 door sign photos): `sign_background` then names one by its key, "own-" and 16 hex digits.
SIGN_BACKGROUNDS = ("skyline", "capitol", "tower", "bridge", "pool", "star", "hills", "stadium", "plain")
PICTURE_GONE = "The room no longer has that picture: choose another"
SIGN_SCHOOLS = ("texas", "michigan", "texas_am", "missouri")


def _some_of(label: str, options: Tuple[str, ...]) -> Callable[[Any], Any]:
    """A check for a setting that is a list of a few words, each listed once, in the order sent."""
    def check(value: Any) -> Any:
        if not isinstance(value, list):
            raise ValueError(f"{label}s must be a list; use any of {', '.join(options)}")
        for item in value:
            if not isinstance(item, str) or item not in options:
                raise ValueError(f"Unknown {label} {item!r}; use any of {', '.join(options)}")
        return list(dict.fromkeys(value))
    return check


def _sign_background(value: Any) -> Any:
    """A check for the door sign's background: one of the built-in ones, or the key of a picture of the room's own. Whether the room
    has that picture is the service's to say (it holds the folder); here it is only the shape of a key."""
    if isinstance(value, str) and (value in SIGN_BACKGROUNDS or OWN_PICTURE.fullmatch(value)):
        return value
    raise ValueError(f"Unknown door sign background {value!r}; use one of {', '.join(SIGN_BACKGROUNDS)}, or one of the room's own pictures")


# The room settings the page may change through /api/settings: each key's default and the check that turns what was sent
# into what is kept (or raises ValueError, in words). Only these keys are served or changed; the settings file holds more.
ROOM_SETTINGS: Dict[str, Tuple[Any, Callable[[Any], Any]]] = {
    "key_click": (True, _a_bool("key click")),
    "sign_background": ("skyline", _sign_background),
    "sign_scores": ([], _some_of("school", SIGN_SCHOOLS)),
}


def read_setting(store, key: str) -> Any:
    """A room setting as the store holds it, else its default: a missing, broken or no longer valid value is not an error. What the page
    loads at start, and what the scoreboard reads each time it needs the schools that are on, so that they cannot disagree."""
    default, check = ROOM_SETTINGS[key]
    try:
        return check(store.get(key, default))
    except ValueError:
        return check(default)


class _CaptureRefused(Exception):
    """The capture of Google Meet did not run or failed: its words and the answer's status."""

    def __init__(self, words: str, status: int):
        super().__init__(words)
        self.status = status


def first_line(error: BaseException) -> str:
    """An exception's words for the table: its first line, never a stack or a second line."""
    text = str(error).strip()
    return text.splitlines()[0].strip() if text else type(error).__name__


def _register_font_types() -> None:
    """Serve the bundled fonts with their real media type (aiohttp's table lacks woff2)."""
    mimetypes.add_type("font/woff2", ".woff2")
    try:
        from aiohttp.web_fileresponse import CONTENT_TYPES
        CONTENT_TYPES.add_type("font/woff2", ".woff2")
    except (ImportError, AttributeError):  # pragma: no cover - older or newer aiohttp layouts
        pass


def normalize_link(value: str) -> str:
    """
    Trim, turn a bare Zoom meeting id or Google Meet code into a link, and add https:// when no scheme is given. The id may be
    written in groups, as invitations print it ("559 000 0559"), and the code typed with spaces, without its dashes or in
    capitals ("ABC DEFG HIJ", "abcdefghij"), as the table's keys type it: the blanks between them go.
    """
    url = value.strip()
    digits = ID_GROUP_GAPS.sub("", url)
    if ZOOM_MEETING_ID.match(digits):
        return f"https://zoom.us/j/{digits}"
    code = MEET_CODE.match(digits)
    if code:
        return "https://meet.google.com/" + "-".join(code.groups()).lower()
    if url and "://" not in url:
        return "https://" + url
    return url


def normalize_passcode(value: Any) -> Optional[str]:
    """
    The passcode a join body carries, trimmed; None when it is absent, null or empty.

    Raises:
        ValueError: when it is not a string, or not 1 to 32 letters, digits and @ - _ *
    """
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError(BAD_PASSCODE)
    passcode = value.strip()
    if not passcode:
        return None
    if not PASSCODE.fullmatch(passcode):
        raise ValueError(BAD_PASSCODE)
    return passcode


def normalize_jitsi_password(value: Any) -> Optional[str]:
    """
    The password a join body carries for a Jitsi Meet meeting, trimmed; None when it is absent, null or empty. Jitsi takes any text a
    moderator typed, so this is not Zoom's alphabet: one line, up to JITSI_PASSWORD_MAX characters.

    Raises:
        ValueError: when it is not a string, is longer, or holds a control character
    """
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError(BAD_JITSI_PASSWORD)
    password = value.strip()
    if not password:
        return None
    if len(password) > JITSI_PASSWORD_MAX or any(ord(ch) < 32 or ord(ch) == 127 for ch in password):
        raise ValueError(BAD_JITSI_PASSWORD)
    return password


class _BadBody(Exception):
    """A request body that is no use, in words for whoever sent it (a 400)."""


class _PageGone(Exception):
    """The page that sent a request has hung up: there is nobody to do it for."""


class _Pointer(NamedTuple):
    """An open pointer socket's side of the service: the request that opened it (its connection, which stop() cuts when the page does not
    answer the close) and the relay that carries its messages out."""
    request: web.Request
    relay: PointerRelay


@web.middleware
async def _static_no_cache(
    request: web.Request, handler: Callable[[web.Request], Awaitable[web.StreamResponse]]
) -> web.StreamResponse:
    """
    Serve every /static/ file with Cache-Control: no-cache, as the pages are: the browser keeps its copy but asks
    before using it (a 304 when nothing changed), so a kiosk with a cached script never runs it next to a newer
    page that expects something else.
    """
    response = await handler(request)
    if request.path.startswith("/static/"):
        response.headers["Cache-Control"] = "no-cache"
    return response


def page_files_hash(static_dir: Path, language: str = DEFAULT_LANGUAGE) -> str:
    """A short hash of the pages' own files (HTML, CSS, JS), which /api/status gives as "page": a page open in a browser (the touch Pi's,
    the TV's, the door sign's) reloads itself when the room comes back with other ones. Update all reboots a touch Pi onto its update
    while the TV Pi still builds its own, so the touch Pi loads the old page, and the TV Pi's switch to the new one comes after.
    The room's language is part of it (spec 2026-11-29 room screens languages): a room that restarts in another language is served
    other pages, and every open one reloads into it. An English room's hash is the files' alone, as it was."""
    digest = hashlib.sha256()
    if language != DEFAULT_LANGUAGE:
        digest.update(b"language\0" + language.encode() + b"\0")
    if static_dir.is_dir():
        for path in sorted(static_dir.iterdir()):
            if path.suffix in (".html", ".css", ".js") and path.is_file():
                digest.update(path.name.encode() + b"\0" + path.read_bytes())
    return digest.hexdigest()[:12]


class ControlService(Service):
    """
    Room control service ("control" under the ServiceManager).

    Args:
        config: dict with host, port, room_name, meeting_name (Name in meetings: the name the room joins calls under, blank for the
            room's name), room_location, room_company (the organization's name on the
            door sign), language (the room's screens' language, croom.core.config.LANGUAGES; English when absent), static_dir, screensaver (the default idle style) and settings_file (where the chosen
            style is kept).
        meeting: the MeetingService instance, or None.
        calendar: the CalendarService instance, or None.
        devices: the room devices the page controls (sound and camera), or None.
        store: the SettingsStore for the page's choices, or None to open settings_file.
        tv: the TvService for the room's TV, or None when the room has none enabled.
        discover: the search for TVs on the network (croom.tv.discover.discover_tvs unless a test stands in for it).
        mouse: the room Pi's virtual mouse that the touchpad drives (a croom.tv.pointer.PiMouse, made when it is first used, unless a
            test stands in for it).
        keyboard: the room Pi's virtual keyboard that the touch Pi types on the TV with (a croom.tv.pointer.PiKeyboard, made when a
            sign-in to Google begins or when it is first typed on, unless a test stands in for it).
        scores: the scores service (current() lists the football scores of the schools that are on), or None.
        laptop: the Laptop service (the room's MeetUp lent to a laptop through the USB switch), or None in a room without the switch.
        pin_store: the Settings PIN (croom.settings.pin.PinStore), or None to open config's pin_file, which is settings-pin.json beside
            settings_file when the config names none (from_config puts both in the data directory).
        admin: the root helper's client (croom.admin.client.AdminClient), which writes config.yaml and restarts the room; None is a room
            without it, whose Settings pages that need it say "Not available on this device" (from_config makes the real one). The
            config's config_file is the config.yaml the Settings pages read (from_config: /etc/croom/config.yaml, the one the helper
            writes; config.yaml beside settings_file when the config names none).
        find_devices: the room's speakers, microphones and cameras for the Devices page (croom.settings.devices.find_devices, which
            runs pw-dump and opens /dev/video*, unless a test stands in for it).
        checks: Settings › Check's checks (croom.settings.checks.Checks), which reach Google, Zoom and the TV; by default the room's
            own, on config_file and the services given here.
        dashboard: the dashboard client (croom.dashboard.client.DashboardClient), which Settings › Check › Dashboard asks where the
            room stands with the dashboard; None in a room whose dashboard is off.
        github: what Settings › Software asks GitHub (croom.settings.github.GitHub: the newest version and the changes); None asks
            nothing and says "Can't check for updates right now" (from_config makes the real one). The config's update_source_dir
            (/etc/croom from from_config) names where update-source.json may choose another source, branch or hold instead
            (croom.settings.updates, spec 2026-12-07 updates from a mirror); a named source is cloned in data_dir/update-source.git.
        registry: the devices that check in (croom.settings.checkin.Registry: the touch Pi's agent, the door sign); None opens the
            config's devices_file, devices.json beside settings_file when the config names none (from_config: the data directory), or
            keeps it in memory when the config names neither.
        apks: the door sign app's releases on GitHub and the APKs the TV Pi keeps for the panels (croom.settings.apk.ApkStore); None
            makes one on `github` in the config's apk_dir (door-sign/ beside settings_file when the config names none), or has none
            when there is no GitHub client or no folder ("Can't check for updates right now").
        pictures: the room's own photographs for the door sign (croom.settings.sign_pictures.SignPictures); None opens the config's
            sign_pictures_dir (sign-pictures/ beside settings_file when the config names none; from_config: the data directory's), or
            has none when the config names neither: such a room offers the built-in pictures only.
        addresses: where a person finds the room page, for the TV's first-run screen: called with the port and the address the page
            listens on, it answers {"url", "name_url"} (croom.control.addresses.room_addresses, which asks the system, unless a test
            stands in for it).
        report: what makes Report a problem's reporter (spec 2026-12-08) from the settings' reader and the facts' gatherer, as
            croom.report.room.Reporter(config, gather) does: a test's own; None makes the room's, which reads the helpdesk settings as saved. log_count: the counting handler on the room's log (croom.report.log.LogCount) whose two
            numbers go in a report; None counts nothing (from_config installs the room's).
        https: the room's authority and certificate (croom.control.https.RoomHttps); None opens the config's https_dir when the config
            has an https_port (from_config: the data directory's https/, and control.https_port unless it is 0), and otherwise the
            room has no HTTPS. The config's https_port is the port of the second listener, which serves this same application over
            TLS (0 lets the system choose, for the tests).

    The config's first_run_file is the mark of a room that has not been used yet (docs/quick-start.md): the installer leaves it in
    the data directory when it writes the room's config itself, and while it is there the TV says where the room page is and the
    room page shows Get started. It is removed, for good, when the room joins its first call or someone hides the list. A room
    whose config names no such file, or has none there, is not on its first run: nothing changes for a room that was set up before.
    """

    CANCEL_WAIT_S = 5.0   # a task that is cancelled (a join given up, the work that stop() ends) is waited for this long, no longer
    CAMERA_HEARTBEAT_S = 10.0   # the camera's socket is pinged after this much quiet and closed when the page does not answer within half
                                # as long: a touch Pi that lost its power or network is let go of (and the tap stopped) in about 15 s
    CAMERA_WINDOW_S = 30.0      # the touch Pi that may have the picture checked in this recently (it checks in every 5 s)
    POINTER_HEARTBEAT_S = 5.0   # a pointer socket that has been quiet this long is pinged: a page that does not answer is let go of

    def __init__(
        self,
        config: Optional[Dict[str, Any]] = None,
        meeting=None,
        calendar=None,
        devices=None,
        store=None,
        tv=None,
        discover=None,
        mouse=None,
        scores=None,
        laptop=None,
        pin_store=None,
        admin=None,
        find_devices=None,
        keyboard=None,
        dashboard=None,
        checks=None,
        github=None,
        registry=None,
        apks=None,
        addresses=None,
        pictures=None,
        https=None,
        notes_resolver=None,
        notes=None,
        report=None,
        log_count=None,
    ):
        super().__init__("control")
        self.config = config or {}
        self._host = str(self.config.get("host", "0.0.0.0"))
        self._port = int(self.config.get("port", 8080))
        self._room_name = self.config.get("room_name", "Conference Room")
        # The name the room joins calls under and is known by in them (Settings, Meetings, Name in meetings; blank is the room's name)
        self._meeting_name = name_in_meetings(self.config.get("meeting_name"), self._room_name)
        self._room_location = self.config.get("room_location", "")
        self._room_company = self.config.get("room_company", DEFAULT_COMPANY)
        self._sign_camera_password = str(self.config.get("sign_camera_password") or "")   # the door signs' camera (spec 2026-11-06)
        self._sign_camera_sound = bool(self.config.get("sign_camera_sound", False))        # and its microphone (spec 2026-11-10)
        self._sign_camera_people = bool(self.config.get("sign_camera_people", False))      # and its people detection (spec 2026-11-22)
        self._static_dir = Path(self.config.get("static_dir", STATIC_DIR))
        self._language = room_language(self.config.get("language"))   # the room's screens' language (spec 2026-11-29 room screens languages)
        self._page_files = page_files_hash(self._static_dir, self._language)
        self._store = store or SettingsStore(
            self.config.get("settings_file", "control-settings.json")
        )
        self._devices = devices
        self._read_failures: Dict[str, str] = {}
        self._default_style = str(self.config.get("screensaver", "info"))
        self._screensaver = self._load_style()
        if pictures is None:
            pictures_dir = self.config.get("sign_pictures_dir") or (
                Path(self.config["settings_file"]).parent / "sign-pictures" if self.config.get("settings_file") else None)
            pictures = SignPictures(pictures_dir) if pictures_dir else None
        self._pictures: Optional[SignPictures] = pictures
        self._settings = self._load_settings()
        self._meeting = meeting
        self._calendar = calendar
        self._tv = tv
        self._discover_tvs = discover or discover_tvs
        self._tv_busy = asyncio.Lock()                       # held by the control that is with the TV (see _handle_tv_control)
        self._search: Optional[asyncio.Task] = None          # the search for TVs that is running (see _handle_tv_discover)
        self._discovered_tvs: Dict[str, Dict[str, Any]] = {}
        self._discovered_at = 0.0
        self._tv_selecting = False
        self._tv_requests: Set[asyncio.Task] = set()         # the requests that are with the TV service or wait for their turn
        self._mouse = mouse if mouse is not None else PiMouse()
        self._keyboard = keyboard if keyboard is not None else PiKeyboard()
        self._pointers: Dict[web.WebSocketResponse, _Pointer] = {}       # the pointer sockets that are open
        self._camera_sockets: Dict[web.WebSocketResponse, web.Request] = {}   # the camera's picture sockets that are open
        self._mouse_waits: Set[asyncio.Task] = set()         # the sockets' handlers that wait for the room Pi's mouse to be made (stop() ends them)
        self._scores = scores
        self._scores_failure: Optional[str] = None
        self._laptop = laptop
        self._pins = pin_store if pin_store is not None else PinStore(
            self.config.get("pin_file") or Path(self.config.get("settings_file", "control-settings.json")).parent / "settings-pin.json"
        )
        self._admin = admin
        self._update_seen: Optional[Tuple[float, bool]] = None   # (when, whether an update was under way): what _updating last heard
        self._editor = ConfigEditor(
            self.config.get("config_file") or Path(self.config.get("settings_file", "control-settings.json")).parent / "config.yaml", admin
        )
        self._credentials = Credentials(self._editor, admin)
        # Meeting notes' Check (spec 2026-11-30 AI in the room, section 7.4): how a service's name is resolved (the system's, unless
        # a test gives its own), and whether a Check runs now
        self._notes_resolver = notes_resolver or notes_network.resolve
        self._notes_checking = False
        # Meeting notes of a meeting in the room (spec 2026-11-30 AI in the room, section 9, phase 2): the settings as saved (read again
        # after each save of them), and the room's notes, kept in the config's notes_dir (beside settings_file when it names none)
        self._notes_settings, self._notes_read_at = self._read_notes_settings(), 0.0
        self._editor.on_change(NOTES_PATHS, lambda values: self._refresh_notes_settings())
        if notes is None:
            notes_dir = self.config.get("notes_dir") or (
                Path(self.config["settings_file"]).parent / "notes" if self.config.get("settings_file") else None)
            notes = RoomNotes(self._notes_config, NotesStore(notes_dir), resolver=self._notes_resolver, room=self._room_name,
                              language=self._language) if notes_dir else None
        self._notes: Optional[RoomNotes] = notes
        self._find_devices = find_devices or find_room_devices
        self._github = github
        source_dir = self.config.get("update_source_dir")
        source_clone = Path(self.config["data_dir"]) / "update-source.git" if self.config.get("data_dir") else None
        self._updates: Optional[UpdatePolicy] = (UpdatePolicy(github, Path(source_dir) if source_dir else None, source_clone)
                                                 if github is not None else None)
        if registry is None:
            devices_file = self.config.get("devices_file") or (
                Path(self.config["settings_file"]).parent / "devices.json" if self.config.get("settings_file") else None)
            registry = Registry(devices_file)
        self._registry = registry
        if apks is None and github is not None:
            apk_dir = self.config.get("apk_dir") or (
                Path(self.config["settings_file"]).parent / "door-sign" if self.config.get("settings_file") else None)
            apks = ApkStore(github, Path(apk_dir), mode=self._door_sign_mode) if apk_dir else None
        self._apks = apks
        # Where Settings › Check's capture of Google Meet goes (the data directory), and whether one runs now
        capture_dir = self.config.get("capture_dir") or (
            Path(self.config["settings_file"]).parent if self.config.get("settings_file") else None)
        self._capture_dir: Optional[Path] = Path(capture_dir) if capture_dir else None
        self._capturing = False
        self._last_capture: Optional[Dict[str, Any]] = None
        self._arm = CaptureArm(meeting, self._armed_capture) if meeting is not None else None
        self.building = None      # the building systems' MQTT publisher, set by the agent when it runs (for Settings › Check)
        self._dashboard = dashboard   # where the room stands with the dashboard, for Report a problem (spec 2026-12-08)
        self._checks = checks if checks is not None else Checks(
            self._editor.config, tv=tv, laptop=laptop, meeting=meeting, discover=discover, dashboard=dashboard,
            https=lambda: (self._https, self.https_bound_port, self._https_problem, self._settings_https_only),
            building=lambda: self.building)
        # The settings the room applies at once (spec 2026-10-29, section 4): the rest wait for a restart
        self._editor.on_change(("calendar.booking_start", "calendar.booking_end"), self._apply_booking_hours)
        self._editor.on_change(("control.camera_presets",), self._apply_preset_names)
        self._editor.on_change(("control.camera_auto_framing",), self._apply_auto_framing)
        self._editor.on_change(("control.occupancy", "control.release_empty_minutes"), self._apply_occupancy)
        self._editor.on_change(("control.door_sign_camera_password",), self._apply_sign_camera_password)
        self._editor.on_change(("control.door_sign_camera_sound",), self._apply_sign_camera_sound)
        self._editor.on_change(("control.door_sign_camera_people",), self._apply_sign_camera_people)
        # Report a problem from the table (spec 2026-12-08): off until Settings names a helpdesk
        self._report = RoomReport(self, reporter=report, log_count=log_count)

        # The room's first run (docs/quick-start.md): on while the installer's mark is in the data directory
        first_run_file = self.config.get("first_run_file")
        self._first_run_file: Optional[Path] = Path(first_run_file) if first_run_file else None
        self._first_run = self._first_run_file is not None and self._first_run_file.is_file()
        self._find_addresses = addresses or room_addresses
        self._addresses_seen: Optional[Tuple[float, Dict[str, Any]]] = None   # (when, what): the device's address, as last found

        # HTTPS (spec 2026-11-29): a second listener on the same application, when the config names a port for it
        https_port = self.config.get("https_port")
        if https_port is not None and not (isinstance(https_port, int) and not isinstance(https_port, bool) and 0 <= https_port <= 65535):
            logger.error(f"control.https_port must be a port number, not {https_port!r}: the room's pages are on plain HTTP only")
            https_port = None
        self._https_port: Optional[int] = https_port
        if https is None and self._https_port is not None and self.config.get("https_dir"):
            https = RoomHttps(self.config["https_dir"])
        self._https: Optional[RoomHttps] = https if self._https_port is not None else None
        self._https_socket: Optional[socket.socket] = None   # the HTTPS listener's socket while it is open
        self._https_problem: Optional[str] = None            # why it is not, in words
        self._https_task: Optional[asyncio.Task] = None      # the look every minute
        self._settings_https_only = self._store.get(SETTINGS_HTTPS_ONLY) is True

        self._runner: Optional[web.AppRunner] = None
        self._task: Optional[asyncio.Task] = None            # the running join or leave
        self._join_task: Optional[asyncio.Task] = None       # the last join: a Leave gives it up while it still runs
        self._last_error: Optional[str] = None
        self._title = ""
        self._joined_at: Optional[datetime] = None
        self._running = False
        self._callback_registered = False

    @classmethod
    def from_config(
        cls,
        config: Config,
        meeting=None,
        calendar=None,
        devices=None,
        store=None,
        tv=None,
        scores=None,
        laptop=None,
        pin_store=None,
        admin=None,
        github=None,
        mouse=None,
        dashboard=None,
    ) -> "ControlService":
        """Build the service from the agent's Config plus the services it controls."""
        data_dir = config.resolve_data_dir()
        return cls(
            config={
                "host": config.control.host,
                "port": config.control.port,
                "room_name": config.room.name,
                "meeting_name": config.meeting.display_name,
                "room_location": config.room.location,
                "room_company": config.room.company,
                "language": config.room.language,
                "sign_camera_password": config.control.door_sign_camera_password,
                "sign_camera_sound": config.control.door_sign_camera_sound,
                "sign_camera_people": config.control.door_sign_camera_people,
                "static_dir": str(STATIC_DIR),
                "screensaver": config.control.screensaver,
                "settings_file": str(data_dir / "control-settings.json"),
                "pin_file": str(data_dir / "settings-pin.json"),
                "devices_file": str(data_dir / "devices.json"),
                "apk_dir": str(data_dir / "door-sign"),
                "sign_pictures_dir": str(data_dir / "sign-pictures"),
                "capture_dir": str(data_dir),
                "first_run_file": str(data_dir / "first-run"),
                "https_port": config.control.https_port or None,   # 0 in the config turns HTTPS off
                "https_dir": str(data_dir / "https"),
                "notes_dir": str(data_dir / "notes"),   # Meeting notes, one encrypted file per meeting (croom.notes.store)
                "data_dir": str(data_dir),   # where the room keeps Microsoft's calling library for Teams, once downloaded
                "config_file": CONFIG_PATHS[0],
                "update_source_dir": "/etc/croom",   # update-source.json, root's: where updates come from (spec 2026-12-07)
                # Why this room computer can have no laptop switch (a PC has no GPIO header for its relay); None on a Raspberry Pi
                "laptop_unavailable": header_problem(),
            },
            meeting=meeting,
            calendar=calendar,
            devices=devices,
            store=store,
            tv=tv,
            scores=scores,
            laptop=laptop,
            pin_store=pin_store,
            admin=admin if admin is not None else AdminClient(),
            github=github if github is not None else GitHub(),
            mouse=mouse,
            dashboard=dashboard,
            log_count=LogCount().install(),     # the room log's warnings and errors, counted for Report a problem (spec 2026-12-08)
        )

    @property
    def pin_store(self) -> PinStore:
        """The Settings PIN: what every Settings route asks before it does anything (_require_unlock)."""
        return self._pins

    @property
    def config_editor(self) -> ConfigEditor:
        """The Settings pages' hold on config.yaml: what the dashboard's change of the room's name goes through too (one check of each
        value, one writer of the file), so that Settings and the dashboard cannot disagree (croom.dashboard.commands)."""
        return self._editor

    @property
    def registry(self) -> Registry:
        """The devices that check in with this room (the table screen, the door signs), as Settings › Software lists them: what the
        room tells the dashboard of its own devices is read from here too (croom.dashboard.devices)."""
        return self._registry

    @property
    def bound_port(self) -> Optional[int]:
        """The port the listener is bound to, or None when not listening."""
        if self._runner is None or not self._runner.addresses:
            return None
        return self._runner.addresses[0][1]

    @property
    def https_bound_port(self) -> Optional[int]:
        """The port the HTTPS listener is bound to, or None while the room has none."""
        return self._https_socket.getsockname()[1] if self._https_socket is not None else None

    @property
    def https(self) -> Optional[RoomHttps]:
        """The room's authority and certificate, or None in a room whose config turns HTTPS off."""
        return self._https

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    def create_app(self) -> web.Application:
        """The aiohttp application; tests drive it without a listener."""
        _register_font_types()
        # The app's limit is a key file's upload: every JSON route reads at most MAX_BODY_BYTES of it (_read_object), a Settings save more
        app = web.Application(client_max_size=MAX_UPLOAD_BYTES, middlewares=[_static_no_cache])
        app.router.add_get("/", self._handle_index)
        app.router.add_get("/sign", self._handle_sign)
        app.router.add_get("/tv", self._handle_tv)
        app.router.add_get("/api/status", self._handle_status)
        app.router.add_get("/api/setup", self._handle_setup)
        app.router.add_get("/trust", self._handle_trust)
        app.router.add_get("/api/https", self._handle_https)
        app.router.add_get("/api/https/{name}", self._handle_authority_file)
        app.router.add_post("/api/settings/https/authority", self._handle_new_authority)
        app.router.add_post("/api/settings/https/only", self._handle_https_only)
        app.router.add_post("/api/setup/dismiss", self._handle_setup_dismiss)
        app.router.add_get("/api/calendar/events", self._handle_events)
        app.router.add_get("/api/calendar/week", self._handle_week)
        app.router.add_get("/api/bookings/slots", self._handle_booking_slots)
        app.router.add_post("/api/bookings", self._handle_book)
        app.router.add_post("/api/bookings/now", self._handle_book_now)
        app.router.add_post("/api/bookings/{key}/end", self._handle_booking_end)
        app.router.add_post("/api/bookings/{key}/cancel", self._handle_booking_cancel)
        app.router.add_post("/api/meeting/join", self._handle_join)
        app.router.add_post("/api/meeting/leave", self._handle_leave)
        app.router.add_post("/api/meeting/mute", self._handle_mute)
        app.router.add_post("/api/meeting/camera", self._handle_camera)
        app.router.add_post("/api/meeting/control", self._handle_control)
        app.router.add_post("/api/meeting/dialog", self._handle_dialog)
        app.router.add_post("/api/meeting/chat/seen", self._handle_chat_seen)
        app.router.add_get("/api/meeting/diagnostics", self._handle_diagnostics)
        app.router.add_get("/api/screensaver", self._handle_screensaver)
        app.router.add_post("/api/screensaver", self._handle_set_screensaver)
        app.router.add_get("/api/settings", self._handle_settings)
        app.router.add_post("/api/settings", self._handle_set_settings)
        app.router.add_get("/api/audio/volume", self._handle_volume)
        app.router.add_post("/api/audio/volume", self._handle_set_volume)
        app.router.add_get("/api/audio/mic", self._handle_mic)
        app.router.add_post("/api/audio/mic", self._handle_set_mic)
        app.router.add_get("/api/camera/view", self._handle_camera_view)
        app.router.add_post("/api/camera/move", self._handle_camera_move)
        app.router.add_post("/api/camera/zoom", self._handle_camera_zoom)
        app.router.add_post("/api/camera/home", self._handle_camera_home)
        app.router.add_post("/api/camera/presets/{slot}", self._handle_camera_preset)
        app.router.add_post("/api/camera/setup", self._handle_camera_setup)
        app.router.add_post("/api/camera/frame", self._handle_camera_frame)
        app.router.add_post("/api/camera/tracking", self._handle_camera_tracking)
        app.router.add_post("/api/camera/picture", self._handle_camera_picture)
        app.router.add_post("/api/camera/preview", self._handle_camera_preview)
        app.router.add_post("/api/tv/control", self._handle_tv_control)
        app.router.add_post("/api/tv/pair", self._handle_tv_pair)
        app.router.add_post("/api/tv/pair/code", self._handle_tv_pair_code)
        app.router.add_post("/api/tv/select", self._handle_tv_select)
        app.router.add_post("/api/tv/settings", self._handle_tv_settings)
        app.router.add_post("/api/tv/forget", self._handle_tv_forget)
        app.router.add_get("/api/tv/discover", self._handle_tv_discover)
        app.router.add_post("/api/laptop", self._handle_laptop)
        app.router.add_get("/api/settings/pin", self._handle_pin)
        app.router.add_post("/api/settings/pin/set", self._handle_set_pin)
        app.router.add_post("/api/settings/unlock", self._handle_unlock)
        app.router.add_post("/api/settings/lock", self._handle_lock)
        app.router.add_post("/api/settings/pin/change", self._handle_change_pin)
        app.router.add_get("/api/settings/config/{page}", self._handle_config)
        app.router.add_post("/api/settings/config/{page}", self._handle_save_config)
        app.router.add_get("/api/settings/restart", self._handle_restart_status)
        app.router.add_post("/api/settings/restart", self._handle_restart)
        app.router.add_get("/api/settings/credentials", self._handle_credentials)
        app.router.add_post("/api/settings/credentials/zoom/typed", self._handle_zoom_typed)
        app.router.add_post("/api/settings/credentials/microsoft/typed", self._handle_microsoft_typed)
        app.router.add_post("/api/settings/credentials/caldav/typed", self._handle_caldav_typed)
        app.router.add_post("/api/settings/credentials/notes/typed", self._handle_notes_typed)
        app.router.add_post("/api/settings/credentials/mqtt/typed", self._handle_mqtt_typed)
        app.router.add_post("/api/settings/credentials/{kind}", self._handle_upload_credential)
        app.router.add_post("/api/settings/credentials/{kind}/usb", self._handle_usb_credential)
        app.router.add_get("/api/settings/usb-files", self._handle_usb_files)
        app.router.add_get("/api/settings/teams-library", self._handle_teams_library)
        app.router.add_post("/api/settings/teams-library", self._handle_download_teams_library)
        app.router.add_post("/api/settings/laptop/test", self._handle_test_switch)
        app.router.add_post("/api/settings/notes/check", self._handle_notes_check)
        app.router.add_get("/api/settings/google/sign-in/state", self._handle_sign_in_state)
        app.router.add_post("/api/settings/google/sign-in", self._handle_sign_in)
        app.router.add_post("/api/settings/google/sign-in/done", self._handle_sign_in_done)
        app.router.add_post("/api/settings/google/sign-in/cancel", self._handle_sign_in_cancel)
        app.router.add_post("/api/settings/checks/{name}", self._handle_check)
        app.router.add_get("/api/settings/logs", self._handle_logs)
        app.router.add_post("/api/settings/meet-capture", self._handle_meet_capture)
        app.router.add_get("/api/settings/meet-capture", self._handle_meet_capture_file)
        app.router.add_get("/api/settings/meet-capture/state", self._handle_meet_capture_state)
        app.router.add_get("/api/settings/software", self._handle_software)
        app.router.add_post("/api/settings/software/update", self._handle_software_update)
        app.router.add_post("/api/settings/software/rollback", self._handle_software_rollback)
        app.router.add_post("/api/settings/reboot", self._handle_reboot)
        app.router.add_post("/api/settings/software/update-all", self._handle_update_all)
        app.router.add_post("/api/devices/checkin", self._handle_checkin)
        app.router.add_get("/api/settings/devices", self._handle_devices)
        app.router.add_post("/api/settings/devices/{device}/allow", self._handle_allow_device)
        app.router.add_post("/api/settings/devices/{device}/refuse", self._handle_refuse_device)
        app.router.add_post("/api/settings/devices/{device}/forget", self._handle_forget_device)
        app.router.add_post("/api/settings/devices/{device}/jobs", self._handle_device_job)
        app.router.add_get("/api/devices/seen-since", self._handle_seen_since)
        app.router.add_get("/api/devices/busy", self._handle_busy)
        app.router.add_get("/api/devices/apk/{version_code}", self._handle_apk)
        app.router.add_get("/api/settings/network", self._handle_network)
        app.router.add_get("/api/settings/sign-pictures", self._handle_sign_pictures)
        app.router.add_post("/api/settings/sign-pictures", self._handle_add_sign_picture)
        app.router.add_post("/api/settings/sign-pictures/{key}/remove", self._handle_remove_sign_picture)
        app.router.add_get("/api/sign/pictures/{name}", self._handle_sign_picture)
        app.router.add_post("/api/settings/network/{device}/{action}", self._handle_network_action)
        app.router.add_get("/ws/pointer", self._handle_pointer)
        app.router.add_get("/api/notes", self._handle_notes)
        app.router.add_post("/api/notes/start", self._handle_notes_start)
        app.router.add_post("/api/notes/pause", self._handle_notes_pause)
        app.router.add_post("/api/notes/stop", self._handle_notes_stop)
        app.router.add_get("/notes/{link_id}/{key}", self._handle_notes_page)
        app.router.add_post("/api/report", self._report.handle_report)       # Report a problem (spec 2026-12-08), croom.control.report
        app.router.add_post("/api/settings/credentials/helpdesk/typed", self._report.handle_typed_key)
        app.router.add_post("/notes/{link_id}/{key}/delete", self._handle_notes_delete)
        if self._static_dir.is_dir():
            app.router.add_static("/static/", self._static_dir)
        app.on_shutdown.append(self._end_what_is_open)
        return app

    async def start(self) -> None:
        if self._running:
            return
        self._running = True
        if self._meeting is not None and not self._callback_registered:
            self._meeting.add_state_callback(self._on_meeting_state)
            self._callback_registered = True
        # The access log never writes a notes page's path (its link) or a Referer (croom.control.access_log)
        runner = web.AppRunner(self.create_app(), access_log_class=RoomAccessLogger)
        await runner.setup()
        site = web.TCPSite(runner, self._host, self._port)
        try:
            await site.start()
        except OSError as e:
            logger.error(f"Room control page cannot listen on {self._host}:{self._port}: {e}")
            await runner.cleanup()
            return
        self._runner = runner
        logger.info(f"Room control page listening on http://{self._host}:{self.bound_port}/")
        if self._https is not None:
            await self._open_https()
            self._https_task = asyncio.create_task(self._https_looks())
        if self._notes is not None:
            await self._notes.begin()       # the recording folder emptied, the notes whose hours are over deleted, the looks started

    async def _open_https(self) -> None:
        """Open the HTTPS listener, if the room is to have one and it is not open: the same application, on its own port, with the
        room's certificate. Whatever goes wrong is kept in words (Settings and the check say them) and logged, and the room goes on
        with plain HTTP as it was: HTTPS is never why a room does not start. The look tries again every minute."""
        if self._https is None or self._runner is None or self._https_socket is not None:
            return
        sock: Optional[socket.socket] = None
        try:
            await asyncio.to_thread(self._https.ensure)
            context = self._https.context()
            family = socket.AF_INET6 if ":" in self._host else socket.AF_INET
            sock = socket.create_server((self._host, self._https_port or 0), family=family)
            await web.SockSite(self._runner, sock, ssl_context=context).start()
        except Exception as e:  # noqa: BLE001 - whatever it is, the room starts and serves plain HTTP
            if sock is not None:
                sock.close()
            if isinstance(e, HttpsProblem):
                problem = str(e)
            elif isinstance(e, OSError):
                problem = f"Port {self._https_port} cannot be opened for HTTPS: {e.strerror or e}"
            else:
                problem = f"HTTPS could not be started: {type(e).__name__}: {e}"
            if problem != self._https_problem:
                logger.error(f"The room's pages are on plain HTTP only: {problem}")
            self._https_problem = problem
            return
        self._https_socket = sock
        self._https_problem = None
        logger.info(f"Room control page listening on https://{self._host}:{self.https_bound_port}/ (authority "
                    f"{self._https.status()['fingerprint']})")

    async def _look_at_https(self) -> None:
        """One look: the certificate is made again when it is due or one of the device's names is missing from it, and put into the
        running listener; a listener that could not be opened is tried again. It never raises: a certificate that cannot be made
        leaves the one that is served."""
        if self._https is None:
            return
        try:
            if self._https_socket is None:
                await self._open_https()
            elif await asyncio.to_thread(self._https.ensure):
                self._https.reload()
                self._https_problem = None
        except HttpsProblem as e:
            if str(e) != self._https_problem:
                logger.error(f"The room's HTTPS certificate could not be looked after: {e}")
            self._https_problem = str(e)
        except Exception as e:  # noqa: BLE001 - the look goes on, and the room with it
            logger.exception(f"The look at the room's HTTPS certificate failed: {type(e).__name__}: {e}")

    async def _https_looks(self) -> None:
        while True:
            await asyncio.sleep(HTTPS_LOOK_S)
            await self._look_at_https()

    async def stop(self) -> None:
        if not self._running:
            return
        self._running = False
        if self._notes is not None:
            await self._notes.end()         # notes being taken are thrown away, and the recording folder is emptied
        await self._report.stop()           # the reports kept for another try are dropped, with a line in the log
        if self._https_task is not None:
            self._https_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._https_task
            self._https_task = None
        if self._runner is not None:
            # The listener closes its sockets, then ends what is still running (_end_what_is_open), and only then waits for the
            # requests that are in flight (a minute for them and another for what is left: more than the agent's shutdown is given)
            await self._runner.cleanup()
            self._runner = None
        self._https_socket = None   # (the listener closed it with its own)
        self._task = self._join_task = self._search = None
        if self._arm is not None:
            self._arm.close()
        self._mouse.close()
        self._keyboard.close()
        self._registry.flush()
        logger.info("Room control page stopped")

    async def _end_what_is_open(self, app: web.Application) -> None:
        """The application's on_shutdown, which aiohttp runs after the listening sockets are closed and before it waits for the
        requests in flight: so no request can arrive while the tasks that are ended here are let go of, and none is left for the wait
        to wait for. They are the join or the leave, the search for TVs, the requests that are with the TV (a Turn on, a pairing that
        waits for a person) or wait their turn behind them, and the pointer sockets, which are closed (going away) with the move that is
        on its way to the TV and the handler that waits for the room Pi's mouse to be made (a device that never appears would hold the
        listener's wait for a handler up for a minute). None of them is given time to finish: the pages that asked are going away with
        this service. It must not raise: an error here would end the listener's shutdown half way.

        All of it is bounded by CANCEL_WAIT_S, the pointer sockets' closes included: a page that does not answer a close, or that sends
        frames and reads no answer (the socket's handler is then blocked in a send, and the close frame cannot be written either), would
        hold the listener's wait up for two minutes. The connection of a socket that is still open after the bound is cut."""
        loop = asyncio.get_running_loop()
        deadline = loop.time() + self.CANCEL_WAIT_S
        closing = {asyncio.ensure_future(ws.close(code=WSCloseCode.GOING_AWAY, message=b"The room page is stopping")): request
                   for ws, request in [(ws, pointer.request) for ws, pointer in self._pointers.items()] + list(self._camera_sockets.items())}
        moves = [pointer.relay.sending for pointer in self._pointers.values()]
        await self._cancel(self._task, self._search, *self._tv_requests, *moves, *self._mouse_waits)
        if closing:
            _, left = await asyncio.wait(list(closing), timeout=max(0.0, deadline - loop.time()))
            for task in left:
                transport = closing[task].transport
                if transport is not None:
                    transport.abort()                  # (what the handler is blocked on then fails, and the handler ends)

    async def _cancel(self, *tasks: Optional[asyncio.Task]) -> None:
        """Cancel the tasks that are running among these and wait until they are over, for CANCEL_WAIT_S in all: what has not ended
        by then does not hold the caller up (a Leave, the agent's stop), and is warned about. asyncio.wait, not an await of the
        tasks: it does not raise a task's own cancellation here, and a cancel aimed at the caller itself still gets through."""
        running = [task for task in tasks if task is not None and not task.done()]
        if not running:
            return
        for task in running:
            task.cancel()
        _, left = await asyncio.wait(running, timeout=self.CANCEL_WAIT_S)
        for task in left:
            logger.warning(f"A task did not end within {self.CANCEL_WAIT_S:g} s of being cancelled, and is left to end by "
                           f"itself: {task!r}")

    def _on_meeting_state(self, state: MeetingState) -> None:
        if state == MeetingState.CONNECTED:
            if self._joined_at is None:
                self._joined_at = datetime.now(timezone.utc).astimezone()
            self._end_first_run("the room joined its first call")
        elif state in (MeetingState.IDLE, MeetingState.ERROR):
            self._joined_at = None
        # Notes of a call (spec 2026-11-30 AI in the room, phase 3) end with it: the call ended, the room was removed, Jitsi lost the
        # meeting, or any way out of it but the table's Leave (which stops them first). And notes of a meeting in the room end when the
        # room goes into a call by any way the join route did not see first. Either way they are written.
        why = None
        if self._notes is not None and self._notes.taking:
            if self._notes.of_call and state in (MeetingState.IDLE, MeetingState.ERROR, MeetingState.LEAVING, MeetingState.JOINING):
                why = "ended"
            elif not self._notes.of_call and state in (MeetingState.JOINING, MeetingState.IN_LOBBY, MeetingState.CONNECTED):
                why = "call"
        if why is not None:
            try:
                self._notes_ending = asyncio.get_running_loop().create_task(self._notes.stop(True, why))
            except RuntimeError:        # (no loop: notes of a call are stopped by their own look, which finds the call gone)
                logger.warning("The meeting changed while notes were taken, and they could not be stopped at once")

    # ------------------------------------------------------------------
    # Status
    # ------------------------------------------------------------------

    def _meeting_state(self) -> str:
        if self._meeting is None:
            return "idle"
        return self._meeting.state.value

    def _platform_for(self, url: Optional[str]) -> Optional[str]:
        """The configured platform a link's hostname belongs to, or None."""
        if not url or self._meeting is None:
            return None
        try:
            host = urlsplit(normalize_link(url)).hostname
        except ValueError:
            return None
        if not host:
            return None
        if link_teams_meeting(normalize_link(url)):
            return "teams" if "teams" in self._meeting.get_available_platforms() else None
        for platform, domains in PLATFORM_HOSTS.items():
            if any(host == domain or host.endswith("." + domain) for domain in domains):
                return platform if platform in self._meeting.get_available_platforms() else None
        # Nextcloud Talk (spec 2026-12-08 Nextcloud Talk): by the room's own list, and only a conversation's public link; asked before
        # Jitsi, since on a host both lists name a conversation's link has a Jitsi meeting's shape too, and is Talk's (decision 3)
        if link_is_nextcloud_talk(normalize_link(url), getattr(self._meeting, "nextcloud_talk_domains", None) or ()):
            return "nextcloud_talk" if "nextcloud_talk" in self._meeting.get_available_platforms() else None
        # Jitsi Meet (spec 2026-11-29): a self-hosted server has any name, so a link is Jitsi's only on a server the room's list
        # names, and a link to any other host stays unsupported
        if link_is_jitsi(normalize_link(url), getattr(self._meeting, "jitsi_domains", None) or ()):
            return "jitsi" if "jitsi" in self._meeting.get_available_platforms() else None
        # BigBlueButton (spec 2026-12-07): likewise by the room's own list, and only in a form the room joins
        if link_is_bigbluebutton(normalize_link(url), getattr(self._meeting, "bigbluebutton_domains", None) or ()):
            return "bigbluebutton" if "bigbluebutton" in self._meeting.get_available_platforms() else None
        # La Suite Meet (spec 2026-12-08): likewise by the room's own list, and only a room code
        if link_is_lasuite_meet(normalize_link(url), getattr(self._meeting, "lasuite_meet_domains", None) or ()):
            return "lasuite_meet" if "lasuite_meet" in self._meeting.get_available_platforms() else None
        # Element Call (spec 2026-12-08 Element Call): likewise by the room's own list, and only a call in the /room/ form
        if link_is_element_call(normalize_link(url), getattr(self._meeting, "element_call_domains", None) or ()):
            return "element_call" if "element_call" in self._meeting.get_available_platforms() else None
        return None

    def _event_dict(self, event) -> Dict[str, Any]:
        full = event.to_dict()
        data = {key: full.get(key) for key in EVENT_FIELDS}
        data["joinable"] = self._platform_for(event.meeting_url) is not None
        return data

    def _local_today(self) -> date:
        """Today's date on the device's clock: the room's day, so a booking at 11:30 PM is that day's, not the next UTC day's."""
        return datetime.now().astimezone().date()

    def _today_events(self) -> List[Any]:
        """Today's events in start order, by the device's local date."""
        if self._calendar is None:
            return []
        today = self._local_today()
        return sorted(
            (e for e in self._calendar.events if e.start_time.astimezone().date() == today),
            key=lambda e: e.start_time,
        )

    def _week(self) -> List[Dict[str, Any]]:
        """The next seven days, today first, each with its events in start order, by the device's local date as today's list is.
        A day with nothing booked is still there, with an empty list. The calendar service holds the bookings from an hour ago to a week
        ahead, which covers the six days after today whole and what is left of today."""
        first = self._local_today()
        days = []
        for n in range(WEEK_DAYS):
            day = first + timedelta(days=n)
            days.append({"date": day.isoformat(), "label": DAY_NAMES[day.weekday()], "events": []})
        if self._calendar is not None:
            events_by_date = {day["date"]: day["events"] for day in days}
            for e in sorted(self._calendar.events, key=lambda e: e.start_time):
                bookings = events_by_date.get(e.start_time.astimezone().date().isoformat())
                if bookings is not None:
                    bookings.append(self._event_dict(e))
        return days

    def _calendar_status(self) -> Dict[str, Any]:
        if self._calendar is None:
            return {"connected": False, "provider": None, "current": None, "next": None, "booking": None, "read_only": False,
                    "offline_since": None}
        provider = self._calendar.provider
        current = self._calendar.get_current_meeting()
        now = datetime.now(timezone.utc)
        upcoming = next((e for e in self._today_events() if e.start_time > now), None)
        return {
            "connected": bool(self._calendar.connected),
            "provider": getattr(provider, "name", None) if provider is not None else None,
            "current": self._event_dict(current) if current is not None else None,
            "next": self._event_dict(upcoming) if upcoming is not None else None,
            "booking": self._bookings.state() if self._bookings is not None else None,
            # A calendar the room reads and does not book in (a Microsoft 365 room mailbox its application may only read, spec
            # 2026-11-29 booking): the screens say to book in Outlook, and, while it cannot be read, since when the bookings are from
            "read_only": self._read_only_calendar,
            "offline_since": self._calendar_offline_since(),
        }

    @property
    def _read_only_calendar(self) -> bool:
        return self._calendar is not None and getattr(self._calendar, "read_only", False) is True

    def _calendar_offline_since(self) -> Optional[str]:
        since = getattr(self._calendar, "offline_since", None)
        return since.isoformat() if isinstance(since, datetime) else None

    def _meeting_block(self) -> Dict[str, Any]:
        """The `meeting` block of /api/status: where the meeting stands, and the model the table draws from (spec 2026-10-13, section 3).
        The routes that carry a control, a dialog answer or the chat seen to the meeting answer with this same block, so the table renders
        from one shape."""
        state = self._meeting_state()
        current = self._meeting.current_meeting if self._meeting is not None else None
        joined = current if state != "error" else None     # what the table draws from is the joined meeting's: an error leaves nothing of it
        error = self._last_error
        if error is None and state == "error" and current is not None and current.error_message:
            error = current.error_message
        if error and state == "idle":
            # The provider refused the link before it started joining.
            state = "error"
        return {
            "state": state,
            "platform": current.platform if current is not None else None,
            "meeting_id": current.meeting_id if current is not None else None,
            "title": self._title,
            "url": current.meeting_url if current is not None else None,
            "joined_at": self._joined_at.isoformat(timespec="seconds") if self._joined_at else None,
            "muted": bool(current.is_muted) if current is not None else False,
            "camera_on": bool(current.is_camera_on) if current is not None else False,
            "error": error,
            "controls": dict(joined.controls) if joined is not None else {},
            "participants": dict(joined.people) if joined is not None else {"count": 0, "list": []},
            "chat": dict(joined.chat) if joined is not None else {"unread": 0, "messages": []},
            "notice": joined.notice if joined is not None else "",
            "dialog": dict(joined.dialog) if joined is not None and joined.dialog else None,
            # The platform's join button the room presses by itself, and when, for the touch Pi to say (Ben, 2026-11-09): while joining only.
            "join": dict(current.join) if state == "joining" and current is not None and getattr(current, "join", None) else None,
            # What a waiting room waits for, when the platform says ("start", "host"; BigBlueButton, spec 2026-12-07): while waiting only.
            "waiting": (getattr(current, "waiting", "") or None) if state == "in_lobby" and current is not None else None,
            # A join refused until a person accepts this licence agreement (an Element Call guest's, spec 2026-12-08 Element Call,
            # section 12): its address, which the table's Accept and join sends back with the join
            "agreement": (getattr(current, "agreement", "") or None) if state == "error" and current is not None else None,
        }

    def _status(self, request: Optional[web.Request] = None) -> Dict[str, Any]:
        platforms = list(self._meeting.get_available_platforms()) if self._meeting is not None else []
        status = {
            "room": {"name": self._room_name, "location": self._room_location, "company": self._room_company},
            "server_time": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
            "platforms": platforms,
            "meeting": self._meeting_block(),
            "calendar": self._calendar_status(),
            "screensaver": self._screensaver,
            "settings": self._settings_payload(),
            "sign_pictures": self._pictures.keys() if self._pictures is not None else [],   # the room's own, oldest first
            "audio": self._audio_state(),
            "mic": self._mic_state(),
            "camera": dict(self._camera_state(), view={"allowed": self._camera_view_allowed(request)}),
            "tv": self._tv_status(),
            "laptop": self._laptop_status(),
            "occupancy": self._occupancy_status(),
            "page": self._page_files,
            # A room that has not been used yet (docs/quick-start.md): the TV says where the room page is, and the room page shows
            # Get started, whose details are /api/setup's
            "setup": {"first_run": self._first_run},
        }
        scores = self._scores_status()
        if scores:
            status["scores"] = scores   # only while a school is on: no key, not an empty list, when none is
        notes = self._notes.status() if self._notes is not None else None
        if notes is not None:
            status["notes"] = notes     # whether notes are being taken, and paused, and nothing else; no key in a room that offers none
        report = self._report.status()
        if report is not None:
            status["report"] = report   # Report a problem (spec 2026-12-08): on, and the last report; no key while it is off
        return status

    def _scores_status(self) -> List[Dict[str, Any]]:
        """The football scores of the schools that are on, one entry each (spec 2026-10-13, section 2.5); nothing when none is on, there
        is no scores service, or it fails: the status must always answer, and the door sign and the table both depend on it."""
        if self._scores is None:
            return []
        try:
            return list(self._scores.current())
        except Exception as e:  # noqa: BLE001 - the status must always answer
            message = f"Could not read the football scores: {type(e).__name__}: {e}"
            if message != self._scores_failure:   # warned about once with its traceback, per distinct message, as the devices' reads are
                self._scores_failure = message
                logger.warning(message, exc_info=True)
            return []

    # ------------------------------------------------------------------
    # The room's first run: where the room page is, and Get started (docs/quick-start.md)
    # ------------------------------------------------------------------

    def _end_first_run(self, why: str) -> None:
        """The room has been used: the first-run screen and Get started go, for good (the installer's mark is removed). It must not
        raise: a meeting's state change calls it."""
        if not self._first_run:
            return
        self._first_run = False
        try:
            if self._first_run_file is not None:
                self._first_run_file.unlink(missing_ok=True)
        except OSError as e:
            logger.warning(f"Could not remove {self._first_run_file} ({e}): the first-run screen comes back when the room restarts")
        logger.info(f"The room's first run is over: {why}")

    async def _room_addresses(self) -> Dict[str, Any]:
        """Where a person finds the room page ({"url", "name_url", "qr"}), looked up off the loop and kept for ADDRESSES_KEPT_S: the
        device's address can change (a cable plugged in after the room started), and the TV asks every ten seconds. `qr` is the QR
        code of `url` for a phone's camera (croom.control.qr: rows of "1" and "0"), or None with no address."""
        now = asyncio.get_running_loop().time()
        if self._addresses_seen is not None and now - self._addresses_seen[0] < ADDRESSES_KEPT_S:
            return self._addresses_seen[1]
        try:
            found = await asyncio.to_thread(self._find_addresses, self.bound_port or self._port, self._host)
        except Exception as e:  # noqa: BLE001 - the screen is drawn with no address, and says how to find one
            logger.warning(f"Could not work out this device's address: {type(e).__name__}: {e}")
            found = {}
        answer = {"url": found.get("url") or None, "name_url": found.get("name_url") or None, "qr": None}
        if answer["url"]:
            try:
                answer["qr"] = qr_matrix(answer["url"])
            except ValueError as e:   # an address longer than the code holds: the TV shows it in type alone
                logger.debug(f"No QR code for {logged(answer['url'])}: {e}")
        self._addresses_seen = (now, answer)
        return answer

    async def _google_signed_in(self) -> Optional[bool]:
        """Whether the room is signed in to Google; None when it cannot be told (no meeting service, or the profile cannot be read)."""
        state_of = getattr(self._meeting, "sign_in_state", None)
        if not callable(state_of):
            return None
        try:
            return bool((await asyncio.to_thread(state_of)).get("signed_in"))
        except Exception as e:  # noqa: BLE001 - Get started says nothing of it then
            logger.debug(f"Could not read the room's Google sign-in: {type(e).__name__}: {e}")
            return None

    def _zoom_keys_saved(self) -> Optional[bool]:
        """Whether the config names a Zoom keys file the room can use; None when the config cannot be read."""
        try:
            keys = self._credentials.status().get("zoom")
        except SettingError:
            return None
        return bool(keys) and "problem" not in keys

    async def _setup(self) -> Dict[str, Any]:
        """What /api/setup answers: whether the room is on its first run, where the room page is, and where each thing a single
        room may want stands, read from the room now. An item is true (done), false (not yet) or missing from the answer (not this
        room's: a platform it does not join). Nothing here is a secret: not the Google address, not a key, not the PIN."""
        platforms = list(self._meeting.get_available_platforms()) if self._meeting is not None else []
        tv = self._tv_status()
        items: Dict[str, Optional[bool]] = {"pin": self._pins.is_set()}
        if "google_meet" in platforms:
            items["google"] = await self._google_signed_in()
        if "zoom" in platforms:
            items["zoom"] = self._zoom_keys_saved()
        items["calendar"] = bool(self._calendar is not None and self._calendar.connected)
        items["tv"] = bool(tv.get("configured") and tv.get("paired"))
        answer = {"first_run": self._first_run, "addresses": await self._room_addresses(),
                  "items": {key: done for key, done in items.items() if done is not None}}
        if self._https_socket is not None:
            # The TV is the one screen nobody on the network can alter: it shows the authority's fingerprint, to compare by eye
            url = answer["addresses"].get("url")
            answer["https"] = {"trust_url": url + "trust" if url else None, "fingerprint": self._https.status()["fingerprint"]}
        return answer

    async def _handle_setup(self, request: web.Request) -> web.Response:
        return web.json_response(await self._setup())

    async def _handle_setup_dismiss(self, request: web.Request) -> web.Response:
        """Hide Get started, and the TV's first-run screen with it, for good. Open to all, as the room's everyday controls are."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        self._end_first_run("Get started was hidden on the room page")
        return web.json_response({"first_run": self._first_run})

    async def _join_hint(self, url: str) -> str:
        """What a join that failed is told first, on a room's first run, when the room lacks what the link's platform needs: the
        Google sign-in for Meet, the SDK keys for Zoom. Empty when the room has it, when it cannot be told, and on every room that
        is past its first run: such a room's refusals are the platform's own words, as they always were."""
        if not self._first_run:
            return ""
        platform = self._platform_for(url)
        if platform == "google_meet" and await self._google_signed_in() is False:
            return SIGN_IN_TO_GOOGLE_HINT
        if platform == "zoom" and self._zoom_keys_saved() is False:
            return ADD_ZOOM_KEYS_HINT
        return ""

    # ------------------------------------------------------------------
    # HTTPS (spec 2026-11-29): what the room says of it, the authority's certificate for a screen to trust, and Settings' two controls
    # ------------------------------------------------------------------

    @staticmethod
    def _https_url(host: str, port: int) -> str:
        """The room page over HTTPS at `host`, as a person types it: no port when it is the web's own."""
        host = f"[{host}]" if ":" in host else host
        return f"https://{host}/" if port == 443 else f"https://{host}:{port}/"

    def _https_url_for(self, request: web.Request) -> Optional[str]:
        """The HTTPS address for the screen that asked: the name it reached the room by, with the HTTPS port."""
        port = self.https_bound_port
        try:
            host = urlsplit(f"//{request.host}").hostname
        except ValueError:
            host = None
        return self._https_url(host, port) if host and port else None

    async def _https_answer(self, request: web.Request) -> Dict[str, Any]:
        """What GET /api/https answers, which tells no secret: whether HTTPS is on and where (`configured` is false in a room
        whose config turns it off), what the certificate names and until when, the authority's fingerprint, whether Settings is
        kept to HTTPS, and whether this very request came over it."""
        on = self._https_socket is not None
        answer: Dict[str, Any] = {"on": on, "configured": self._https is not None, "port": self.https_bound_port, "urls": [],
                                  "trust_url": None, "names": [], "left_out": [],
                                  "fingerprint": None, "authority_until": None, "certificate_until": None,
                                  "settings_only": self._settings_https_only, "secure": bool(request.secure),
                                  "problem": None if on else (self._https_problem or HTTPS_OFF)}
        if self._https is None:
            return answer
        about = self._https.status()
        answer.update({key: about[key] for key in ("names", "left_out", "fingerprint", "authority_until", "certificate_until")})
        if on:
            found = await self._room_addresses()
            for url in (found.get("url"), found.get("name_url")):
                host = urlsplit(url).hostname if url else None
                if host and host in about["names"]:
                    answer["urls"].append(self._https_url(host, self.https_bound_port))
            answer["trust_url"] = found["url"] + "trust" if found.get("url") else None
        return answer

    async def _handle_https(self, request: web.Request) -> web.Response:
        return web.json_response(await self._https_answer(request))

    async def _handle_trust(self, request: web.Request) -> web.StreamResponse:
        """The page that says how a phone or a laptop comes to trust the room, on either port."""
        page = self._static_dir / "trust.html"
        if not page.is_file():
            return web.Response(text="The trust page's assets are missing.", status=500)
        return web.FileResponse(page, headers={"Cache-Control": "no-cache"})

    async def _handle_authority_file(self, request: web.Request) -> web.Response:
        """GET /api/https/authority.crt (the file a phone or a computer installs) and authority.pem (the same as text): the
        authority's certificate, never its key. Open, as a certificate is to everyone the room talks to; 404 for any other name and
        while the room has no authority."""
        name = request.match_info["name"]
        pem = self._https.authority_pem() if self._https is not None and name in AUTHORITY_FILES else None
        if pem is None:
            return self._error_response("This room has no certificate authority" if name in AUTHORITY_FILES else "Not found", 404)
        body = certificate_der(pem) if name.endswith(".crt") else pem
        return web.Response(body=body, content_type=AUTHORITY_FILES[name],
                            headers={"Content-Disposition": f'attachment; filename="croom-room-{name}"', "Cache-Control": "no-store",
                                     "X-Content-Type-Options": "nosniff"})

    def _plain_refusal(self, request: web.Request) -> Optional[web.Response]:
        """The answer that refuses a Settings request for coming over plain HTTP, while Settings is kept to HTTPS; None otherwise.
        The room device itself is never refused (the loopback does not leave the machine), and nothing is while the room has no
        HTTPS to send the person to: the choice must not lock Settings."""
        if not self._settings_https_only or self._https_socket is None or request.secure or self._from_this_machine(request):
            return None
        url = self._https_url_for(request)
        return web.json_response({"error": HTTPS_ONLY_WORDS.format(url=url or "the room's HTTPS address"), "https": url}, status=403)

    async def _handle_new_authority(self, request: web.Request) -> web.Response:
        """POST, behind the PIN: make a new authority and a certificate from it, at once, in the running listener. Every screen that
        trusted the room must trust it again (the page says so before the second tap). Answers what GET /api/https does."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        if self._https is None:
            return self._error_response(HTTPS_OFF, 409)
        try:
            await asyncio.to_thread(self._https.ensure, True)
            if self._https_socket is not None:
                self._https.reload()
            else:
                await self._open_https()
        except HttpsProblem as e:
            self._https_problem = str(e)
            logger.error(f"A new certificate authority could not be made: {e}")
            return self._error_response(str(e), 500)
        self._https_problem = None if self._https_socket is not None else self._https_problem
        logger.warning(f"A new certificate authority was made from Settings: {self._https.status()['fingerprint']}. "
                       "Every screen that trusted the room must trust it again.")
        return web.json_response(await self._https_answer(request))

    async def _handle_https_only(self, request: web.Request) -> web.Response:
        """POST {"on": bool}, behind the PIN: keep Settings to HTTPS, or open it to plain HTTP again. Turning it on is taken only
        from a screen that is itself on HTTPS, so that nobody shuts Settings behind an address their screen cannot open."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None or not isinstance(data.get("on"), bool):
            return self._error_response('Send {"on": true} or {"on": false}', 400)
        if data["on"]:
            if self._https_socket is None:
                return self._error_response(NO_HTTPS_TO_KEEP_TO, 409)
            if not request.secure:
                return self._error_response(TURN_ON_FROM_HTTPS, 409)
        try:
            self._store.save(SETTINGS_HTTPS_ONLY, data["on"])
        except (OSError, TypeError, ValueError) as e:
            logger.error(f"Could not save the choice to keep Settings to HTTPS: {e}")
            return self._error_response("The choice could not be saved on the room's device", 500)
        self._settings_https_only = data["on"]
        logger.info(f"Settings is {'kept to HTTPS' if data['on'] else 'open over plain HTTP again'}")
        return web.json_response(await self._https_answer(request))

    # ------------------------------------------------------------------
    # The screensaver style
    # ------------------------------------------------------------------

    @property
    def screensaver(self) -> str:
        return self._screensaver

    def _load_style(self) -> str:
        """The stored style, else the configured default; a missing or broken file is not an error."""
        style = self._store.get("screensaver")
        if style in STYLES:
            return style
        return self._default_style if self._default_style in STYLES else "info"

    def _save_style(self, style: str) -> None:
        self._store.save("screensaver", style)

    def _screensaver_payload(self) -> Dict[str, Any]:
        return {"style": self._screensaver, "styles": list(STYLES)}

    async def _handle_screensaver(self, request: web.Request) -> web.Response:
        return web.json_response(self._screensaver_payload())

    async def _handle_set_screensaver(self, request: web.Request) -> web.Response:
        refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        style = data.get("style") if data else None
        if style not in STYLES:
            return self._error_response(f"Unknown screensaver style {style!r}; use one of {', '.join(STYLES)}", 400)
        try:
            self._save_style(style)
        except OSError as e:
            logger.warning(f"Could not save the screensaver choice to {self._store.path}: {e}")
        self._screensaver = style
        logger.info(f"Screensaver style set to {logged(style)}")
        return web.json_response(self._screensaver_payload())

    # ------------------------------------------------------------------
    # Room settings: the keyboard's click and the door sign's background and schools (spec 2026-10-13)
    # ------------------------------------------------------------------

    def _load_settings(self) -> Dict[str, Any]:
        """Each setting as stored, else its default: a missing, broken or no longer valid value is not an error. A background that
        names a picture of the room's own which the room no longer has is one of those."""
        settings = {key: read_setting(self._store, key) for key in ROOM_SETTINGS}
        if self._picture_gone(settings["sign_background"]):
            settings["sign_background"] = ROOM_SETTINGS["sign_background"][0]
        return settings

    def _picture_gone(self, background: Any) -> bool:
        """True for a background that is a picture of the room's own (by its key's shape) which the room does not have."""
        own = isinstance(background, str) and OWN_PICTURE.fullmatch(background) is not None
        return own and not (self._pictures is not None and self._pictures.has(background))

    def _settings_payload(self) -> Dict[str, Any]:
        """Every setting, as copies: what an answer carries is not the room's own list."""
        return copy.deepcopy(self._settings)

    async def _handle_settings(self, request: web.Request) -> web.Response:
        return web.json_response(self._settings_payload())

    async def _handle_set_settings(self, request: web.Request) -> web.Response:
        """Change one or more settings: a JSON object of keys to values. Every value is checked before any is kept, so a
        request with one bad value changes nothing; the answer is every setting, as the status carries them."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if not data:
            return self._error_response(f"Send a JSON object with a setting to change: {', '.join(ROOM_SETTINGS)}", 400)
        values: Dict[str, Any] = {}
        for key, value in data.items():
            if key not in ROOM_SETTINGS:
                return self._error_response(f"Unknown setting {key!r}; use {', '.join(ROOM_SETTINGS)}", 400)
            try:
                values[key] = ROOM_SETTINGS[key][1](value)
            except ValueError as e:
                return self._error_response(str(e), 400)
        if self._picture_gone(values.get("sign_background")):
            return self._error_response(PICTURE_GONE, 400)
        self._keep_settings(values)
        return web.json_response(self._settings_payload())

    def _keep_settings(self, values: Dict[str, Any]) -> None:
        """Checked settings, kept: in the settings file and in what the status carries."""
        try:
            for key, value in values.items():
                self._store.save(key, value)
        except OSError as e:
            # As the screensaver's choice: it holds until the restart, and the log says why it will not last. The store holds it too, so that what reads the
            # choice from there (the scoreboard, for the schools) goes on with the page's and not with the one on the disk.
            logger.warning(f"Could not save the room settings to {self._store.path}: {e}")
            for key, value in values.items():
                self._store.hold(key, value)
        self._settings.update(values)
        logger.info(f"Room settings changed: {', '.join(f'{key} = {value}' for key, value in values.items())}")

    # ------------------------------------------------------------------
    # The room's own photographs for the door sign (spec 2026-11-29 door sign photos)
    # ------------------------------------------------------------------

    NO_PICTURE_FOLDER = "This room has nowhere to keep pictures of its own"

    def _sign_pictures_payload(self) -> Dict[str, Any]:
        """The room's own pictures as Settings › Door sign pictures lists them, oldest first, each with the two addresses it is served
        at; the limits the page states; and the background the sign has now."""
        pictures = self._pictures.pictures() if self._pictures is not None else []
        for picture in pictures:
            picture["url"] = f"/api/sign/pictures/{picture['key']}.jpg"
            picture["small"] = f"/api/sign/pictures/{picture['key']}-small.jpg"
        return {"pictures": pictures, "limit": MAX_PICTURES, "max_bytes": MAX_PICTURE_BYTES, "background": self._settings["sign_background"]}

    async def _handle_sign_pictures(self, request: web.Request) -> web.Response:
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        return web.json_response(self._sign_pictures_payload())

    async def _handle_add_sign_picture(self, request: web.Request) -> web.Response:
        """One picture added: a form upload (multipart/form-data) with the file in the field `file`, 20 MB at most. Behind the PIN,
        which is asked before anything of the request is read. The file's name and the type the browser states are not used: what the
        file is is read from its bytes, and what the room keeps is the picture decoded and written again (croom.settings.sign_pictures).
        201 {"picture", "pictures", "added": true}; 200 with "added": false when the room has that very file already."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        if request.content_type != "multipart/form-data":
            return self._error_response("Send the picture as a form upload (multipart/form-data)", 415)
        if self._pictures is None:
            return self._error_response(self.NO_PICTURE_FOLDER, 503)
        too_large = self._error_response(TOO_LARGE, 413)
        if request.content_length is not None and request.content_length > MAX_PICTURE_BYTES + PICTURE_FORM_BYTES:
            return too_large
        raw: Optional[bytes] = None
        try:
            reader = await request.multipart()
            for _ in range(8):   # a form of a field or two: no more parts are looked through than that
                part = await reader.next()
                if part is None:
                    break
                if getattr(part, "name", None) != "file":
                    await part.release()
                    continue
                data = bytearray()
                while True:
                    chunk = await part.read_chunk()
                    if not chunk:
                        break
                    data.extend(chunk)
                    if len(data) > MAX_PICTURE_BYTES:
                        return too_large
                raw = bytes(data)
                break
        except Exception as e:  # noqa: BLE001 - a form that is not one (a bad boundary, a body cut off): said in words, whatever raised
            logger.info(f"A picture's upload could not be read: {type(e).__name__}: {logged(e)}")
            return self._error_response("The upload could not be read: choose the picture again", 400)
        try:
            picture, added = await self._pictures.add(raw or b"")
        except PictureError as e:
            return self._error_response(str(e), e.status)
        if added:
            logger.info(f"Settings added the door sign picture {picture['key']}: {picture['width']} by {picture['height']} pixels, "
                        f"{picture['bytes']} bytes kept of {len(raw or b'')} sent")
        payload = self._sign_pictures_payload()
        shown = next(p for p in payload["pictures"] if p["key"] == picture["key"])
        return web.json_response(dict(payload, picture=shown, added=added), status=201 if added else 200)

    async def _handle_remove_sign_picture(self, request: web.Request) -> web.Response:
        """A picture of the room's own removed. When it was the one on the sign, the sign goes back to the default background: the
        setting never names a picture that is gone. {"pictures", ..., "settings": every room setting after it}."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        key = request.match_info["key"]
        if self._pictures is None or not self._pictures.has(key):
            return self._error_response(NO_SUCH_PICTURE, 404)
        try:
            removed = self._pictures.remove(key)
        except KeyError:
            return self._error_response(NO_SUCH_PICTURE, 404)
        except PictureError as e:
            # The folder refused half way: the picture may be gone all the same, and the setting must not go on naming it
            if self._picture_gone(self._settings["sign_background"]):
                self._keep_settings({"sign_background": ROOM_SETTINGS["sign_background"][0]})
            return self._error_response(str(e), e.status)
        logger.info(f"Settings removed the door sign picture {removed}")
        if self._settings["sign_background"] == removed:
            self._keep_settings({"sign_background": ROOM_SETTINGS["sign_background"][0]})
        return web.json_response(dict(self._sign_pictures_payload(), settings=self._settings_payload()))

    async def _handle_sign_picture(self, request: web.Request) -> web.StreamResponse:
        """One of the room's own pictures, or its small one, for the door sign and the room page: open, as the built-in photographs
        under /static/ are (a door sign has no PIN, and what it shows hangs in a hallway). Only <key>.jpg and <key>-small.jpg of a
        picture the room has are answered; any other name is 404 before a file is looked for."""
        path = self._pictures.path(request.match_info["name"]) if self._pictures is not None else None
        if path is None or not path.is_file():
            return self._error_response(NO_SUCH_PICTURE, 404)
        return web.FileResponse(path, headers={"Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff",
                                               "Cache-Control": "no-cache"})

    # ------------------------------------------------------------------
    # Room devices: the speaker's volume and the camera (spec 2026-10-08)
    # ------------------------------------------------------------------

    NO_DEVICES = {"available": False, "reason": "no devices service"}

    def _volume(self):
        return getattr(self._devices, "volume", None)

    def _camera(self):
        return getattr(self._devices, "camera", None)

    def _mic(self):
        return getattr(self._devices, "mic", None)

    async def _refresh_devices(self) -> None:
        """Cached reads, so a status poll costs nothing most of the time and never raises."""
        camera = self._camera()
        readers = [("speaker", getattr(self._volume(), "refresh", None)), ("microphone", getattr(self._mic(), "refresh", None))]
        if camera is not None and camera.available:
            # read_zoom() goes through discovery, which globs and opens /dev/video*: not on every poll of a room
            # without a camera. The devices service looks for a missing camera itself, every 30 s.
            readers.append(("camera zoom", getattr(camera, "read_zoom", None)))
        for label, reader in readers:
            if reader is None:
                continue
            try:
                await reader()
            except DeviceUnavailable as e:
                # A device lost in the middle of the read: its module has already warned about it, and it answers
                # with an unavailable state from now on.
                logger.debug(f"The {label} went away while it was read: {e}")
            except Exception as e:  # noqa: BLE001 - the status must always answer
                # Anything else is a bug in a device module, and this runs on every poll: warned about with its
                # traceback once per distinct message, as the devices service does, and per device so that two
                # failing readers do not take turns at resetting each other's message.
                message = f"Could not read the {label}: {type(e).__name__}: {e}"
                if message != self._read_failures.get(label):
                    self._read_failures[label] = message
                    logger.warning(message, exc_info=True)

    def _audio_state(self) -> Dict[str, Any]:
        volume = self._volume()
        return volume.state() if volume is not None else dict(self.NO_DEVICES, level=0, muted=False, device=None)

    def _mic_state(self) -> Dict[str, Any]:
        mic = self._mic()
        return mic.state() if mic is not None else dict(self.NO_DEVICES, level=0, device_level=0, device=None)

    def building_facts(self) -> Dict[str, Any]:
        """What the room tells building systems over MQTT (spec 2026-12-07 building systems, croom.building.publisher), from the state
        /api/status draws from: whether a booking is under way, whether the room is in use (a call joined or joining, the laptop on the
        room's camera and microphone, or someone counted at the last look), whether people are counted and how many, and today's next
        booking's start and title (the publisher sends the title only when Settings allows it)."""
        events = list(self._calendar.events) if self._calendar is not None else []
        booked = any(e.is_happening_now() for e in events)     # with a link or without: a booking of the room is under way
        now = datetime.now(timezone.utc)
        upcoming = next((e for e in self._today_events() if e.start_time > now), None)
        occupancy = self._occupancy_status()
        counting = bool(occupancy.get("enabled"))
        count = occupancy.get("count") if counting else None
        seen = isinstance(count, int) and not isinstance(count, bool) and count > 0
        return {
            "booked": booked,
            "in_use": self._meeting_state() in IN_PROGRESS_STATES or bool(self._laptop_refusal()) or seen,
            "counting": counting,
            "people": count,
            "next_start": upcoming.start_time.astimezone().isoformat(timespec="seconds") if upcoming is not None else None,
            "next_title": getattr(upcoming, "title", None) if upcoming is not None else None,
        }

    def _occupancy_status(self) -> Dict[str, Any]:
        """The people in the room as last counted (devices/occupancy.py); {"enabled": False} in a room that does not count them."""
        occupancy = getattr(self._devices, "occupancy", None)
        return occupancy.state() if occupancy is not None else {"enabled": False, "count": None, "at": None}

    def _camera_state(self) -> Dict[str, Any]:
        camera = self._camera()
        if camera is not None:
            return camera.state()
        return dict(self.NO_DEVICES, device=None, moving=False, busy=False, framing=False, zoom={"level": 0, "min": 0, "max": 0},
                    position_known=False, home_saved=False, presets=[], limits=None, picture=[], auto_framing=None, tracking=None, preview=False)

    async def _device_call(self, request: web.Request, device, action) -> web.Response:
        """Run one device action: JSON in, the device's block out.

        400 for input the device refuses, 409 when it cannot do it now, 415 for a body that is not JSON, and 500,
        with the reason, when the camera's home or preset cannot be written to the settings file.
        """
        refused = self._require_json(request)
        if refused is not None:
            return refused
        if device is None:
            return self._error_response("no devices service", 409)
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        try:
            return web.json_response(await action(data))
        except ValueError as e:
            return self._error_response(str(e), 400)
        except (DeviceUnavailable, NotReady, Interrupted) as e:
            return self._error_response(str(e), 409)
        except OSError as e:
            # The device modules turn their own OSErrors into DeviceUnavailable, so this is the settings store
            # failing to write the camera's home or a preset.
            logger.warning(f"Could not save the camera settings: {e}")
            return self._error_response(f"could not save the camera settings: {e}", 500)

    @staticmethod
    def _number_field(data: Dict[str, Any], key: str) -> float:
        """A number from the body exactly as sent. A boolean is not one, though True is 1 to Python."""
        value = data.get(key)
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ValueError(f"{key} must be a number")
        return value

    @classmethod
    def _int_field(cls, data: Dict[str, Any], key: str) -> int:
        """A whole number from the body, for the levels and steps the device modules clamp."""
        value = cls._number_field(data, key)
        try:
            return int(value)
        except (OverflowError, ValueError) as e:  # Python's JSON parser lets NaN, Infinity and 1e999 through
            raise ValueError(f"{key} must be a number") from e

    async def _handle_volume(self, request: web.Request) -> web.Response:
        await self._refresh_devices()
        return web.json_response(self._audio_state())

    async def _handle_set_volume(self, request: web.Request) -> web.Response:
        volume = self._volume()

        async def action(data):
            named = [key for key in ("level", "step", "muted") if key in data]
            if len(named) != 1:
                raise ValueError("Send one of level, step or muted")
            if named[0] == "level":
                return await volume.set_level(self._int_field(data, "level"))
            if named[0] == "step":
                return await volume.step(self._int_field(data, "step"))
            if not isinstance(data["muted"], bool):
                raise ValueError("muted must be true or false")
            return await volume.set_muted(data["muted"])

        return await self._device_call(request, volume, action)

    # The microphone's level (spec 2026-10-29, Mic level): an everyday control, outside the Settings PIN. The level chosen here is
    # kept in the settings by the microphone itself, and the devices service puts it back during a meeting.
    async def _handle_mic(self, request: web.Request) -> web.Response:
        await self._refresh_devices()
        return web.json_response(self._mic_state())

    async def _handle_set_mic(self, request: web.Request) -> web.Response:
        mic = self._mic()

        async def action(data):
            named = [key for key in ("level", "step") if key in data]
            if len(named) != 1:
                raise ValueError("Send one of level or step")
            if named[0] == "level":
                return await mic.set_level(self._int_field(data, "level"))
            return await mic.step(self._int_field(data, "step"))

        return await self._device_call(request, mic, action)

    async def _handle_camera_move(self, request: web.Request) -> web.Response:
        camera = self._camera()

        async def action(data):
            if "pan" not in data or "tilt" not in data:
                raise ValueError("Send pan and tilt, each -1, 0 or 1")
            # As sent, not truncated: the camera refuses anything but -1, 0 or 1, so 0.5 or 1.9 is a 400 and not a
            # move in a direction nobody asked for.
            return await camera.move(self._number_field(data, "pan"), self._number_field(data, "tilt"))

        return await self._device_call(request, camera, action)

    async def _handle_camera_zoom(self, request: web.Request) -> web.Response:
        camera = self._camera()

        async def action(data):
            if "level" in data:
                await camera.zoom(self._int_field(data, "level"))
            elif "step" in data:
                await camera.zoom_step(self._int_field(data, "step"))
            else:
                raise ValueError("Send level or step")
            return camera.state()

        return await self._device_call(request, camera, action)

    async def _handle_camera_home(self, request: web.Request) -> web.Response:
        camera = self._camera()

        async def action(data):
            return await camera.home()

        return await self._device_call(request, camera, action)

    async def _handle_camera_preset(self, request: web.Request) -> web.Response:
        camera = self._camera()
        slot_text = request.match_info.get("slot", "")

        async def action(data):
            if not (slot_text.isascii() and slot_text.isdecimal()):   # isdigit() takes "²"; int() turns "٢" into 2
                raise ValueError("preset slots are 1 to 3")
            slot = int(slot_text)
            verb = data.get("action")
            if verb == "recall":
                return await camera.recall(slot)
            if verb == "save":
                return await camera.save(slot)
            raise ValueError("action must be recall or save")

        return await self._device_call(request, camera, action)

    async def _handle_camera_setup(self, request: web.Request) -> web.Response:
        camera = self._camera()

        async def action(data):
            verb = data.get("action")
            if verb == "find_stops":
                return await camera.find_stops()
            if verb == "save_home":
                return await camera.save_home()
            if verb in ("set_limit", "clear_limit"):        # a camera that says where it points: an edge its picture keeps to
                return await camera.set_limit(data.get("edge"), verb == "set_limit")
            raise ValueError("action must be find_stops, save_home, set_limit or clear_limit")

        return await self._device_call(request, camera, action)

    async def _handle_camera_picture(self, request: web.Request) -> web.Response:
        """POST /api/camera/picture: {"name": "brightness", "value": 140} changes one picture setting and keeps it for the room;
        {"reset": true} puts every one back to the camera's own default."""
        camera = self._camera()

        async def action(data):
            if data.get("reset") is True:
                return await camera.reset_picture()
            if "name" not in data or "value" not in data:
                raise ValueError("Send name and value, or reset")
            return await camera.set_picture(data["name"], self._int_field(data, "value"))

        return await self._device_call(request, camera, action)

    # Frame people (spec 2026-11-01 camera view, section 5): on a tap only, from any device that shows the camera's controls
    FRAME_REFUSALS = {"laptop": "The camera is on the laptop", "camera_off": "Your camera is off in the call"}

    async def _handle_camera_tracking(self, request: web.Request) -> web.Response:
        """POST /api/camera/tracking {"on": true or false}: Auto framing's tracking on or off for the call that is on (AutoFramer.
        set_tracking). Answers the camera's block, or 409 with the words: outside a call, or in a room that cannot follow people."""
        camera = self._camera()

        async def action(data):
            on = data.get("on")
            if not isinstance(on, bool):
                raise ValueError("on must be true or false")
            framer = getattr(self._devices, "autoframer", None)
            if framer is None:
                raise NotReady("This room has no Auto framing")
            framer.set_tracking(on)
            return camera.state()

        return await self._device_call(request, camera, action)

    async def _handle_camera_frame(self, request: web.Request) -> web.Response:
        """POST /api/camera/frame: frame the people in the room once (RoomCamera.frame_people, with one picture from the TV's tap). Answers
        the camera's block with "framed" (how many people) and "turned" (False without Set up: it only zoomed), or 409 with the words:
        "Already framing", "Moving…", the picture's words when the room gives none (Laptop mode, the call's camera off)."""
        camera = self._camera()

        async def action(data):
            view = getattr(self._meeting, "camera_view", None)
            if view is None:
                raise DeviceUnavailable(NO_PICTURE)
            refusal = self.FRAME_REFUSALS.get(view.blocked())
            if refusal is not None:
                raise NotReady(refusal)
            return await camera.frame_people(view.still)

        return await self._device_call(request, camera, action)

    async def _handle_camera_preview(self, request: web.Request) -> web.Response:
        camera = self._camera()

        async def action(data):
            on = data.get("on")
            if not isinstance(on, bool):
                raise ValueError("on must be true or false")
            # Both refusals are for turning the preview on: turning it off always works, so closing the panel
            # brings the screensaver back whatever state the camera or the meeting is in.
            if on and not camera.available:
                raise DeviceUnavailable(camera.state()["reason"])
            if on and self._meeting_state() in IN_PROGRESS_STATES:
                raise NotReady("the TV is in a meeting")
            camera.set_preview(on)
            return camera.state()

        return await self._device_call(request, camera, action)

    # ------------------------------------------------------------------
    # The room's TV: its status, the controls, pairing, the search for TVs and the pointer (spec 2026-10-13 TV remote and touchpad)
    # ------------------------------------------------------------------

    NO_TV = {"configured": False, "paired": False}

    def _tv_status(self) -> Dict[str, Any]:
        """The TV's block of the status: what the TV service shows, and a TV that is not set up when the room has no TV service.
        The status must always answer: a TV service that fails to report is warned about, with its traceback, once for each
        distinct message (as the devices are), and the meeting and the calendar are still told."""
        if self._tv is None:
            return dict(self.NO_TV)
        try:
            return self._tv.status()
        except Exception as e:  # noqa: BLE001 - the status must always answer
            message = f"Could not read the TV's status: {type(e).__name__}: {e}"
            if message != self._read_failures.get("TV"):
                self._read_failures["TV"] = message
                logger.warning(message, exc_info=True)
            return dict(self.NO_TV)

    @staticmethod
    def _reason(error: BaseException) -> str:
        """Why something failed, in a few words on one printable line: the error's own text, else the name of its class."""
        return one_line(str(error), TV_REASON_LIMIT) or type(error).__name__

    async def _tv_call(self, request: web.Request, action: Callable[[Dict[str, Any]], Awaitable[Dict[str, Any]]]) -> web.Response:
        """Run one thing asked of the TV service: JSON in, `{"tv": status}` out; `action(data)` asks the service and answers
        with the status it leaves.

        415 for a body that is not JSON, 503 in a room with no TV service, 400 for a body that is not an object or that the
        action finds no use for (_BadBody), and 409, in words for the table, when the TV could not do it: the TV service's own
        words for what it refuses (TvError), and a reason on one line for anything else (logged, as it is a bug or a library
        failing). A cancellation is not a failure to answer for and is not caught: the TV service keeps its own from leaking
        out, so what arrives here is this request's (stop() ends the requests that are with the TV, and none of them is
        answered as if it had been done).

        The request is on the books for as long as it lasts, which is how stop() finds it."""
        task = asyncio.current_task()
        self._tv_requests.add(task)
        try:
            return await self._tv_answer(request, action)
        finally:
            self._tv_requests.discard(task)

    async def _tv_answer(self, request: web.Request, action: Callable[[Dict[str, Any]], Awaitable[Dict[str, Any]]]) -> web.Response:
        """What _tv_call answers with (see there)."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        if self._tv is None:
            return self._error_response(TV_NOT_ENABLED, 503)
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        try:
            return web.json_response({"tv": await action(data)})
        except _BadBody as e:
            return self._error_response(str(e), 400)
        except _PageGone:
            return web.Response(status=499)         # (nginx's "client closed request": nobody is there to read it)
        except TvError as e:
            return self._error_response(str(e), 409)
        except Exception as e:  # noqa: BLE001 - whatever it was, the table is told in words and not left with a 500
            logger.warning(f"The TV did not carry out the request to {logged(request.path)}: {type(e).__name__}: {logged(e)}", exc_info=True)
            return self._error_response("The TV did not do that: " + self._reason(e), 409)

    @staticmethod
    def _page_has_gone(request: web.Request) -> bool:
        """The page that made this request has hung up. The listener does not end a handler for that (the request's transport is
        None from then on, or is closing), so a request that waited has to look."""
        transport = request.transport
        return transport is None or transport.is_closing()

    async def _handle_tv_control(self, request: web.Request) -> web.Response:
        """One control of the TV, {"name", "value"?}, answered with the TV's status after it.

        One at a time: the TV service does not hold its controls apart (a second tap on Turn on during a wake would start a
        second wake, and a key sent during one goes down the socket the wake is using), so a control that comes while another
        is with the TV waits for it. There is no time limit of its own here, because the TV service bounds what it does: a command
        is given ASK_TIMEOUT_S (a connection that has died without the library noticing frees the lock at that, not at the library's
        heartbeat), and Turn on from the table waits for the TV to come on, up to 23 seconds, which the page's request is made to wait
        for. The body is looked at before the wait, so that one
        that is no use is refused at once; and a control whose page has hung up by the time it has its turn is dropped (the
        listener does not end a handler for that, and a tap that waited behind a Turn on would be made for nobody)."""
        async def action(data: Dict[str, Any]) -> Dict[str, Any]:
            name = data.get("name")
            if not isinstance(name, str) or not name.strip():
                raise _BadBody('Send a JSON object with the "name" of the control, and its "value" when it has one')
            async with self._tv_busy:
                if self._page_has_gone(request):
                    logger.debug(f"The TV control {logged(name)!r} was dropped: the page that asked for it has gone")
                    raise _PageGone()
                return await self._tv.control(name, data.get("value"))

        return await self._tv_call(request, action)

    async def _handle_tv_pair(self, request: web.Request) -> web.Response:
        """Pair with the TV. The TV shows its prompt and a person accepts it with the TV's own remote, so this request waits
        for them: the TV service gives them a minute (TvService.PAIR_WAIT_S) and then says in words that nobody accepted the
        prompt, and a second pairing meanwhile is refused in words (it is the service's own single-flight). This route sets
        no time of its own. It is not held behind the controls' one-at-a-time, and holds none of them up."""
        async def action(data: Dict[str, Any]) -> Dict[str, Any]:
            await self._tv.pair()
            return self._tv.status()

        return await self._tv_call(request, action)

    async def _handle_tv_pair_code(self, request: web.Request) -> web.Response:
        """{"code"}: the code the TV shows, for a TV that is paired by one (the status says so, tv.pairing_code, while the
        pairing waits). The pairing request, which is still waiting, answers for how the pairing ends; this one says only
        whether the code was handed over. It takes no turn behind the controls: the request that selected the TV holds it."""
        async def action(data: Dict[str, Any]) -> Dict[str, Any]:
            code = data.get("code")
            if not isinstance(code, str) or not code.strip() or len(code) > 32:
                raise _BadBody('Send a JSON object with the "code" the TV shows')
            await self._tv.pairing_code(code)
            return self._tv.status()

        return await self._tv_call(request, action)

    async def _handle_tv_forget(self, request: web.Request) -> web.Response:
        """Let go of the TV: disconnect and delete the key."""
        async def action(data: Dict[str, Any]) -> Dict[str, Any]:
            await self._tv.forget()
            return self._tv.status()

        return await self._tv_call(request, action)

    async def _handle_tv_select(self, request: web.Request) -> web.Response:
        """Only a TV from this server's recent discovery can be selected by the browser."""
        async def action(data: Dict[str, Any]) -> Dict[str, Any]:
            host = data.get("host")
            recent = asyncio.get_running_loop().time() - self._discovered_at < 300
            found = self._discovered_tvs.get(host) if isinstance(host, str) and recent else None
            if found is None:
                raise _BadBody("Use Find TVs again, then select a TV from the list")
            if self._tv_selecting:
                raise TvError("A TV connection is already waiting; finish or cancel it first")
            selected = dict(found)
            for name in ("mac", "pi_input", "laptop_input"):
                if name in data:
                    selected[name] = data[name]
            self._tv_selecting = True
            try:
                async with self._tv_busy:
                    if self._page_has_gone(request):
                        raise _PageGone()
                    await self._tv.select(selected)
                    return self._tv.status()
            finally:
                self._tv_selecting = False

        return await self._tv_call(request, action)

    async def _handle_tv_settings(self, request: web.Request) -> web.Response:
        async def action(data: Dict[str, Any]) -> Dict[str, Any]:
            if self._tv_selecting:
                raise TvError("A TV connection is already waiting; finish or cancel it first")
            async with self._tv_busy:
                if self._page_has_gone(request):
                    raise _PageGone()
                await self._tv.update_settings(data)
                return self._tv.status()

        return await self._tv_call(request, action)

    # ------------------------------------------------------------------
    # Laptop mode (spec 2026-10-27): the room's MeetUp lent to a laptop at the table through the USB switch
    # ------------------------------------------------------------------

    NO_LAPTOP = "This room has no laptop switch"

    def _laptop_status(self) -> Dict[str, Any]:
        """Laptop mode's block of the status; {"enabled": False} in a room without the switch. The status must always answer."""
        if self._laptop is None:
            return {"enabled": False}
        try:
            return self._laptop.state()
        except Exception as e:  # noqa: BLE001 - the status must always answer
            message = f"Could not read Laptop mode: {type(e).__name__}: {e}"
            if message != self._read_failures.get("laptop"):
                self._read_failures["laptop"] = message
                logger.warning(message, exc_info=True)
            return {"enabled": False}

    async def _handle_laptop(self, request: web.Request) -> web.Response:
        """{"to": "laptop", "minutes"?: n} or {"to": "room"}, answered with Laptop mode's state, or 409 in words."""
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._laptop is None:
            return self._error_response(self.NO_LAPTOP, 503)
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        to = data.get("to")
        try:
            if to == "laptop":
                minutes = data.get("minutes")
                if minutes is not None and (not isinstance(minutes, int) or isinstance(minutes, bool)):
                    return self._error_response("minutes is a whole number", 400)
                if self._notes is not None:
                    await self._notes.stop(True, "laptop")    # the microphone goes to the laptop: the notes are written first
                state = await self._laptop.to_laptop(minutes)
            elif to == "room":
                state = await self._laptop.to_room()
            else:
                return self._error_response('Send {"to": "laptop"} or {"to": "room"}', 400)
        except (LaptopError, BookingError) as e:
            return self._error_response(str(e), e.status, getattr(e, "code", ""))
        return web.json_response({"laptop": state})

    # ------------------------------------------------------------------
    # Settings and its PIN (spec 2026-10-29, section 2)
    # ------------------------------------------------------------------

    UNLOCK_HEADER = "X-Croom-Unlock"
    ENTER_THE_PIN = "Enter the PIN"

    def _token(self, request: web.Request) -> str:
        return request.headers.get(self.UNLOCK_HEADER, "")

    def _require_unlock(self, request: web.Request) -> Optional[web.Response]:
        """
        None when the request carries a token that is unlocked (and has now used it: it lasts five more minutes); otherwise the answer
        that refuses it. Every Settings route but the PIN's own calls this first, before it reads anything of the request, so that
        nothing a route does can be reached without the PIN.

        The refusal is 423 with the minutes left while unlocking is locked out after wrong PINs, so that the page says why rather than
        asking for a PIN it will refuse; otherwise 401 "Enter the PIN". A token that is still unlocked is let through during a lock-out:
        it was given for the right PIN, and the wrong ones may have been tried at another screen.
        """
        refused = self._plain_refusal(request)
        if refused is not None:
            return refused
        if self._pins.check(self._token(request)):
            return None
        minutes = self._pins.locked_minutes()
        if minutes:
            return self._locked_response(PinLocked(minutes))
        return web.json_response({"error": self.ENTER_THE_PIN, "locked": False}, status=401)

    @staticmethod
    def _locked_response(error: PinLocked) -> web.Response:
        return web.json_response({"error": str(error), "locked": True, "minutes": error.minutes}, status=423)

    def _pin_refusal(self, error: PinError) -> web.Response:
        if isinstance(error, PinLocked):
            return self._locked_response(error)
        return self._error_response(str(error), error.status)

    def _unlocked_answer(self, token: str) -> web.Response:
        return web.json_response({"token": token, "expires_in": UNLOCK_SECONDS})

    async def _pin_body(self, request: web.Request) -> Tuple[Optional[Dict[str, Any]], Optional[web.Response]]:
        """A PIN route's JSON object, or the answer that refuses the request (415 not JSON, 400 not an object)."""
        refused = self._require_json(request)
        if refused is not None:
            return None, refused
        data = await self._read_object(request)
        if data is None:
            return None, self._error_response("Send a JSON object", 400)
        return data, None

    async def _handle_pin(self, request: web.Request) -> web.Response:
        """Whether a PIN is chosen (the pad asks to choose one when not), the minutes left of a lock-out, and whether the token sent,
        if any, is unlocked (the page goes straight to the Settings menu when it is). Open to all: it reveals nothing of the PIN."""
        token = self._token(request)
        answer = {"set": self._pins.is_set(), "locked_minutes": self._pins.locked_minutes(),
                  "unlocked": bool(token) and self._pins.check(token)}
        if self._plain_refusal(request) is not None:
            # Settings is kept to HTTPS and this screen is on plain HTTP: the pad says where to go, before a digit is typed
            answer.update(unlocked=False, https_only=self._https_url_for(request) or "")
        return web.json_response(answer)

    async def _handle_set_pin(self, request: web.Request) -> web.Response:
        """{"pin"}: choose the first PIN, answered with a token as an unlock is; 409 once a PIN is set (Security changes it)."""
        refused = self._plain_refusal(request)
        if refused is not None:
            return refused
        data, refused = await self._pin_body(request)
        if refused is not None:
            return refused
        try:
            self._pins.set_pin(data.get("pin"))
            token = self._pins.unlock(data.get("pin"))
        except PinError as e:
            return self._pin_refusal(e)
        except OSError as e:
            logger.error(f"Could not save the Settings PIN to {self._pins.path}: {e}")
            return self._error_response("The PIN could not be saved on the room's device", 500)
        logger.info("Settings PIN chosen")
        return self._unlocked_answer(token)

    async def _handle_unlock(self, request: web.Request) -> web.Response:
        """{"pin"}: a token and how long it lasts unused, or the refusal in words (403 wrong, 423 locked out, 409 no PIN yet)."""
        refused = self._plain_refusal(request)
        if refused is not None:
            return refused
        data, refused = await self._pin_body(request)
        if refused is not None:
            return refused
        try:
            token = self._pins.unlock(data.get("pin"))
        except PinError as e:
            if isinstance(e, PinLocked):
                logger.warning(f"Settings locked for {e.minutes} minutes after too many wrong PINs")
            return self._pin_refusal(e)
        return self._unlocked_answer(token)

    async def _handle_lock(self, request: web.Request) -> web.Response:
        """End the token the request carries (the Settings screen's Lock). Not behind the PIN: ending a token is no harm, and a page whose
        token has gone already is locked as it asked."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        self._pins.lock(self._token(request))
        return web.json_response({"locked": True})

    async def _handle_change_pin(self, request: web.Request) -> web.Response:
        """{"old", "new"}, behind the PIN: the old PIN is asked again, so that a screen left unlocked cannot have its PIN changed."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        data, refused = await self._pin_body(request)
        if refused is not None:
            return refused
        try:
            self._pins.change(data.get("old"), data.get("new"), keep=self._token(request))   # every other screen's token ends
        except PinError as e:
            return self._pin_refusal(e)
        except OSError as e:
            logger.error(f"Could not save the Settings PIN to {self._pins.path}: {e}")
            return self._error_response("The PIN could not be saved on the room's device", 500)
        logger.info("Settings PIN changed")
        return web.json_response({"changed": True})

    # ------------------------------------------------------------------
    # Settings: config.yaml's pages and the restart (spec 2026-10-29, sections 3 and 4)
    # ------------------------------------------------------------------

    LEAVE_FIRST = "Leave the meeting first"

    def _without_helper(self) -> Optional[web.Response]:
        """503 "Not available on this device" in a room without the root helper (a developer's machine); None when it is there."""
        if self._admin is None or not self._admin.available():
            return self._error_response(NOT_AVAILABLE, 503)
        return None

    def _settings_refusal(
        self, request: web.Request, post: bool, *more: Callable[[web.Request], Optional[web.Response]]
    ) -> Optional[web.Response]:
        """The answer that refuses a request to a Settings route that needs the root helper, in this order: no PIN (before anything of
        the request is read), not JSON (a POST), no helper, then the route's own `more`; None when it may go on. (Each is looked at
        with `is not None`: an aiohttp response is a mapping, and an empty one is false.)"""
        checks = [self._require_unlock] + ([self._require_json] if post else []) + [lambda _: self._without_helper(), *more]
        for check in checks:
            refused = check(request)
            if refused is not None:
                return refused
        return None

    def _apply_booking_hours(self, values: Dict[str, Any]) -> None:
        """New booking hours, at once: the door sign and the room page offer them at their next look (no calendar: nothing to tell).
        A Microsoft 365 room that does not book at this moment is told too, for when it does."""
        hours = values["calendar.booking_start"], values["calendar.booking_end"]
        tell = getattr(self._calendar, "set_booking_hours", None)
        if callable(tell) and tell(*hours) is True:
            return
        if self._bookings is not None:
            self._bookings.set_hours(*hours)

    def _apply_preset_names(self, values: Dict[str, Any]) -> None:
        """New camera preset names, at once: Camera framing shows them at its next status."""
        camera = self._camera()
        if camera is not None:
            camera.set_preset_names(values["control.camera_presets"])

    def _apply_sign_camera_password(self, values: Dict[str, Any]) -> None:
        """The door signs' camera password, at once: each joined door sign has it at its next check-in."""
        self._sign_camera_password = str(values["control.door_sign_camera_password"] or "")

    def _apply_sign_camera_sound(self, values: Dict[str, Any]) -> None:
        """The door signs' microphone on or off, at once: each joined door sign starts or stops it at its next check-in."""
        self._sign_camera_sound = bool(values["control.door_sign_camera_sound"])

    def _apply_sign_camera_people(self, values: Dict[str, Any]) -> None:
        """The door signs' people detection on or off, at once: each joined door sign starts or stops it at its next check-in."""
        self._sign_camera_people = bool(values["control.door_sign_camera_people"])

    def _apply_auto_framing(self, values: Dict[str, Any]) -> None:
        """Auto framing's mode (off, at the start of calls, throughout calls), at once: from its next look."""
        framer = getattr(self._devices, "autoframer", None)
        if framer is not None:
            framer.set_mode(values["control.camera_auto_framing"])

    def _apply_occupancy(self, values: Dict[str, Any]) -> None:
        """Counting the people in the room on or off, at once: from its next look."""
        occupancy = getattr(self._devices, "occupancy", None)
        if occupancy is not None:
            occupancy.set_on(values["control.occupancy"])
            occupancy.set_release(values["control.release_empty_minutes"])

    async def _handle_config(self, request: web.Request) -> web.Response:
        """A Settings page's values as config.yaml has them, the fields its form draws, and whether a saved change waits for a restart."""
        refused = self._settings_refusal(request, post=False)
        if refused is not None:
            return refused
        page = request.match_info["page"]
        try:
            values, fields = self._editor.values(page), self._editor.fields(page)
        except KeyError:
            return self._error_response(f"There is no Settings page {page}", 404)
        except SettingError as e:
            return self._error_response(str(e), 500)
        if page == "devices":
            fields = offer(fields, values, await self._room_devices())
        elif page == "laptop":
            unavailable = self.config.get("laptop_unavailable")
            if unavailable:
                # A room computer with no header for the switch's relay (a PC): the words why, and no field but the switch itself
                # while the config has it on, so that it can be turned off here
                on = values.get("laptop.enabled") is True
                fields = [field for field in fields if field.get("path") == "laptop.enabled"] if on else []
                return web.json_response({"values": values, "fields": fields, "pending_restart": self._editor.pending_restart,
                                          "unavailable": unavailable})
            fields = offer_usb_camera(fields, values, await asyncio.to_thread(find_usb_cameras))
        return web.json_response({"values": values, "fields": fields, "pending_restart": self._editor.pending_restart})

    async def _handle_save_config(self, request: web.Request) -> web.Response:
        """{"values": {path: value}}: a page's changes, checked and written through the root helper. The answer is {"saved": [paths],
        "restart": whether they wait for a restart, "pending_restart"}; a refused value is 400 with {"errors": {path: words}} and nothing
        is saved."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await self._read_object(request, MAX_SETTINGS_BODY)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        page = request.match_info["page"]
        if page == "ai" and isinstance(data.get("values"), dict):
            outside = await self._notes_names_outside(data["values"])
            if outside:
                return web.json_response({"error": next(iter(outside.values())), "errors": outside,
                                          "pages": {path: "ai" for path in outside}}, status=400)
        try:
            answer = await self._editor.save(page, data.get("values"))
        except KeyError:
            return self._error_response(f"There is no Settings page {page}", 404)
        except SettingError as e:
            # Each refused setting's page, so that one held on another page (a hand-written value) can be said with where it is
            pages = {path: BY_PATH[path].page for path in e.errors if path in BY_PATH}
            return web.json_response({"error": str(e), "errors": e.errors, "pages": pages}, status=400)
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)
        return web.json_response(answer)

    async def _handle_restart(self, request: web.Request) -> web.Response:
        """Restart the room software (the root helper restarts it and watches it come back). Never in a meeting."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        if self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response(self.LEAVE_FIRST, 409)
        refusal = self._laptop_refusal()
        if refusal:
            return self._error_response(refusal, 409)
        try:
            await self._admin.call("restart")
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)
        logger.info("Restart of the room software asked for from Settings")
        return web.json_response({"restarting": True})

    async def _handle_restart_status(self, request: web.Request) -> web.Response:
        """How the last restart went: {"state": none | restarting | watching | healthy | undone | down, "undone", "at"?, "why"?}."""
        refused = self._settings_refusal(request, post=False)
        if refused is not None:
            return refused
        try:
            answer = await self._admin.call("restart_status")
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)
        return web.json_response({key: value for key, value in answer.items() if key != "ok"})

    async def _room_devices(self) -> Optional[Dict[str, Any]]:
        """The speakers, microphones and cameras the room has now; None when they can't be listed (the page offers Automatic)."""
        try:
            return await self._find_devices()
        except Exception as e:  # noqa: BLE001 - the Devices page opens whatever the listing does
            logger.warning(f"Could not list the room's devices: {type(e).__name__}: {e}")
            return None

    # --- the key files (spec 2026-10-29, section 4)

    def _credential_kind(self, request: web.Request) -> Optional[web.Response]:
        """404 for a kind of key the room has no use for; None for google, zoom or microsoft."""
        kind = request.match_info.get("kind", "")
        try:
            self._credentials.kind(kind)
        except KeyError:
            return self._error_response(f"There is no key {kind}: the room takes a Google service-account key, Zoom SDK keys, a "
                                        "Microsoft 365 client secret, a Jitsi server key, a Teams key or the meeting notes services' "
                                        "keys", 404)
        return None

    def _require_multipart(self, request: web.Request) -> Optional[web.Response]:
        """A key's upload is the one Settings POST that is not JSON: a form upload, behind the PIN's header as every other."""
        if request.content_type != "multipart/form-data":
            return self._error_response("Send the key file as a form upload (multipart/form-data)", 415)
        return None

    async def _credential_answer(self, save: Awaitable[Dict[str, Any]]) -> web.Response:
        """A key's save, answered: what was saved, or the refusal in words (the helper's check of the file is 400)."""
        try:
            answer = await save
        except CredentialError as e:
            return self._error_response(str(e), e.status)
        except SettingError as e:
            return web.json_response({"error": str(e), "errors": e.errors}, status=400)
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 400)
        logger.info(f"Settings saved the {answer['kind']} key: {answer['summary']}")
        return web.json_response(answer)

    async def _handle_credentials(self, request: web.Request) -> web.Response:
        """What the room's key files are: {"google": {"summary", "saved_at", "path"} | {"path", "problem"} | null, "zoom": ...,
        "microsoft": ...}. Read from
        the files the config names (the room software's own), never with what is in them; no helper needed."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        try:
            return web.json_response(self._credentials.status())
        except SettingError as e:
            return self._error_response(str(e), 500)

    async def _handle_upload_credential(self, request: web.Request) -> web.Response:
        """A key file uploaded from a laptop: multipart form-data with the file in the field `file`, at most 64 KB."""
        refused = self._settings_refusal(request, False, self._require_multipart, self._credential_kind)
        if refused is not None:
            return refused
        too_large = self._error_response("This file is too large for a key file: a key is the few-KB .json file the console downloads", 413)
        if request.content_length is not None and request.content_length > MAX_UPLOAD_BYTES:
            return too_large
        raw: Optional[bytes] = None
        try:
            reader = await request.multipart()
            for _ in range(8):   # a form of a field or two: no more parts are looked through than that
                part = await reader.next()
                if part is None:
                    break
                if getattr(part, "name", None) != "file":
                    await part.release()
                    continue
                data = bytearray()
                while True:
                    chunk = await part.read_chunk()
                    if not chunk:
                        break
                    data.extend(chunk)
                    if len(data) > MAX_KEY_FILE:
                        return too_large
                raw = bytes(data)
                break
        except Exception as e:  # noqa: BLE001 - a form that is not one (a bad boundary, a body cut off): said in words, whatever raised
            logger.info(f"A key upload could not be read: {type(e).__name__}: {e}")
            return self._error_response("The upload could not be read: choose the key file again", 400)
        if not raw:
            return self._error_response("Choose a key file to upload", 400)
        try:
            content = raw.decode("utf-8")
        except UnicodeDecodeError:
            return self._error_response("That file is not text: a key file is the .json file the console downloads", 400)
        return await self._credential_answer(self._credentials.save(request.match_info["kind"], content))

    async def _handle_usb_credential(self, request: web.Request) -> web.Response:
        """{"path"}: a key file on a USB stick in the TV Pi (one /api/settings/usb-files listed), read and saved by the helper."""
        refused = self._settings_refusal(request, True, self._credential_kind)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        return await self._credential_answer(self._credentials.save_from_usb(request.match_info["kind"], data.get("path")))

    async def _handle_zoom_typed(self, request: web.Request) -> web.Response:
        """{"key", "secret"}: the Zoom Meeting SDK key and secret typed at the page, saved as the Zoom credentials file."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        return await self._credential_answer(self._credentials.save_typed_zoom(data.get("key"), data.get("secret")))

    async def _handle_microsoft_typed(self, request: web.Request) -> web.Response:
        """{"secret"}: the Microsoft 365 app registration's client secret typed at the page, saved as the Microsoft credentials file
        (spec 2026-11-29). It is never logged, and never read back."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        return await self._credential_answer(self._credentials.save_typed_microsoft(data.get("secret")))

    async def _handle_caldav_typed(self, request: web.Request) -> web.Response:
        """{"password"}: the password of the room's account on its CalDAV server typed at the page, saved as the CalDAV credentials
        file (spec 2026-12-07 CalDAV). It is never logged, and never read back."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        return await self._credential_answer(self._credentials.save_typed_caldav(data.get("password")))

    def _teams_library_dir(self) -> Optional[Path]:
        folder = self.config.get("data_dir")
        return Path(folder) if folder else None

    async def _handle_teams_library(self, request: web.Request) -> web.Response:
        """Whether the room has Microsoft's calling library for Teams (spec 2026-11-29 Teams, decision 3): {"installed", "version",
        "package", "saved", "licence"}."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        folder = self._teams_library_dir()
        if folder is None:
            return self._error_response("This room has no data folder to keep the library in", 409)
        return web.json_response(teams_library.library_state(folder))

    async def _handle_download_teams_library(self, request: web.Request) -> web.Response:
        """Download Microsoft's calling library from npm, as the person in Settings asked: the one version Croom names, checked
        against its SHA-512. Pressing the button accepts Microsoft's licence terms for the organization, as the page says beside it."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        folder = self._teams_library_dir()
        if folder is None:
            return self._error_response("This room has no data folder to keep the library in", 409)
        try:
            return web.json_response(await teams_library.download(folder))
        except teams_library.TeamsLibraryError as e:
            return self._error_response(str(e), 502)

    async def _handle_usb_files(self, request: web.Request) -> web.Response:
        """The key files on the USB sticks plugged into the TV Pi: {"files": [{"path", "name", "stick", "size"}]}."""
        refused = self._settings_refusal(request, post=False)
        if refused is not None:
            return refused
        try:
            return web.json_response(await self._credentials.usb_files())
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)

    # --- Meeting notes (spec 2026-11-30 AI in the room, sections 7.3 and 7.4): the services, and no microphone

    NOTES_NAME_WAIT_S = 3.0
    NOTES_CHECKING = "A check of the meeting notes services is running: wait for its answer"

    async def _notes_names_outside(self, changes: Dict[str, Any]) -> Dict[str, str]:
        """The meeting notes addresses whose name resolves outside this network while that is not allowed (or with an http://
        address), as {path: words}, for a save of AI & dashboard that changes an address or the switch. The address's text is the
        schema's to judge; a name that resolves to nothing now is left to Check, which says so."""
        if not any(path in changes for path in ("notes.speech_address", "notes.text_address", "notes.allow_outside", "notes.mail_host",
                                                "notes.mail_security", "notes.send_address")):
            return {}
        try:
            values = {**self._editor.values("ai"), **changes}
        except SettingError:
            return {}
        allow = values.get("notes.allow_outside") is True
        errors: Dict[str, str] = {}
        for path in ("notes.speech_address", "notes.text_address"):
            address = values.get(path)
            if not isinstance(address, str) or not address.strip():
                continue
            try:
                _, host = notes_network.split(address)
            except ValueError:
                continue                       # the schema says what is wrong with it
            if notes_network.by_text(host) is not None:
                continue
            try:
                destination = await asyncio.wait_for(asyncio.to_thread(notes_network.where, address, self._notes_resolver),
                                                     self.NOTES_NAME_WAIT_S)
            except (asyncio.TimeoutError, ValueError):
                continue
            if destination.on_network is False:
                refused = notes_network.refusal(destination, allow)
                if refused:
                    errors[path] = refused
        # Phase 4: the mail relay, by the same rule, and reached with TLS when it is outside this network (croom.notes.mail)
        host = notes_mail.host_of(values.get("notes.mail_host"))
        security = values.get("notes.mail_security") or "starttls"
        if host and notes_network.by_text(host) is None and any(
                path in changes for path in ("notes.mail_host", "notes.mail_security", "notes.allow_outside")):
            try:
                destination = await asyncio.wait_for(asyncio.to_thread(notes_mail.place, host, security, self._notes_resolver),
                                                     self.NOTES_NAME_WAIT_S)
            except asyncio.TimeoutError:
                destination = None
            if destination is not None and destination.on_network is False:
                refused = notes_mail.refusal(destination, security, allow)
                if refused:
                    errors["notes.mail_host"] = refused.words
        # 2026-12-08: the notes' destination, by the same rule (croom.notes.destination)
        send = notes_send.parse(values.get("notes.send_address"))
        if send is not None and notes_network.by_text(send.host) is None and any(
                path in changes for path in ("notes.send_address", "notes.allow_outside")):
            try:
                destination = await asyncio.wait_for(asyncio.to_thread(notes_send.place, send, self._notes_resolver),
                                                     self.NOTES_NAME_WAIT_S)
            except asyncio.TimeoutError:
                destination = None
            if destination is not None and destination.on_network is False:
                refused = notes_send.refusal(destination, allow)
                if refused:
                    errors["notes.send_address"] = refused.words
        return errors

    async def _handle_notes_typed(self, request: web.Request) -> web.Response:
        """{"speech_key", "text_key", "mail_password", "send_secret"}: the meeting notes services' keys, the mail relay's password and the
        notes destination's password or secret typed at the page, saved as their key file (a field left blank keeps the room's). They are
        never logged, and never read back."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        return await self._credential_answer(self._credentials.save_typed_notes(data.get("speech_key"), data.get("text_key"),
                                                                                     data.get("mail_password"), data.get("send_secret")))

    async def _handle_mqtt_typed(self, request: web.Request) -> web.Response:
        """{"password"}: the MQTT broker's password typed at the page (spec 2026-12-07 building systems), saved as its key file. It is
        never logged, and never read back."""
        refused = self._settings_refusal(request, post=True)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        return await self._credential_answer(self._credentials.save_typed_mqtt(data.get("password")))

    async def _handle_notes_check(self, request: web.Request) -> web.Response:
        """Check the meeting notes services as Settings has them saved: a recording that ships with the room to the speech service,
        fixed texts to the language model (croom.notes.check). {"ok", "enabled", "services": [{"service", "title", "ok", "where",
        "lines"}]}. Never the room's microphone, and never in words a server sent back. One at a time; needs no helper."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        if self._notes_checking:
            return self._error_response(self.NOTES_CHECKING, 409)
        try:
            config = self._editor.config()
        except SettingError as e:
            return self._error_response(str(e), 500)
        self._notes_checking = True
        try:
            keys = await asyncio.to_thread(notes_keys.read, config.notes.credentials_path)
            return web.json_response(await check_notes(config.notes, keys, self._notes_resolver))
        finally:
            self._notes_checking = False

    # --- Meeting notes of a meeting in the room (spec 2026-11-30 AI in the room, section 9, phase 2)

    NOTES_ONLY_AT_THE_TABLE = ("Notes are started at the room's table screen, opened over HTTPS: the code to read them is shown there "
                               "and nowhere else")
    NOTES_NOT_HERE = "This room takes no notes: Meeting notes is not switched on in Settings"
    NOTES_LAPTOP = "The room's camera, microphone and speaker are on the laptop: notes are taken with the room's own microphone"

    def _read_notes_settings(self) -> NotesConfig:
        try:
            return self._editor.config().notes
        except (SettingError, AttributeError):
            return NotesConfig()

    def _refresh_notes_settings(self) -> None:
        self._notes_settings = self._read_notes_settings()
        try:
            self._notes_read_at = asyncio.get_running_loop().time()
        except RuntimeError:
            self._notes_read_at = 0.0

    NOTES_SETTINGS_KEPT_S = 10.0

    def _notes_config(self) -> NotesConfig:
        """Meeting notes' settings as saved: read again after a save of them, and at least every NOTES_SETTINGS_KEPT_S (a key saved by
        the root helper changes the file without a save of the page)."""
        try:
            now = asyncio.get_running_loop().time()
        except RuntimeError:
            return self._notes_settings
        if now - self._notes_read_at >= self.NOTES_SETTINGS_KEPT_S:
            self._notes_settings, self._notes_read_at = self._read_notes_settings(), now
        return self._notes_settings

    def _notes_code(self, request: web.Request) -> Optional[Dict[str, Any]]:
        """The notes page's address and its QR code, for the room's table screen over HTTPS only (the camera view's rule, and a link
        that never crosses the network in the clear); None for every other screen, and when there are no notes in hand."""
        path = self._notes.link_path() if self._notes is not None else None
        if path is None or not request.secure or not self._table_screen(request):
            return None
        try:
            parts = urlsplit(f"//{request.host}")
            host, port = parts.hostname, parts.port
        except ValueError:
            return None
        if not host:
            return None
        url = self._https_url(host, port or 443).rstrip("/") + path
        try:
            qr = qr_matrix(url)
        except ValueError:      # an address longer than the code holds (a long IPv6 address): the link alone, in type
            qr = None
        return {"link": url, "qr": qr}

    def _notes_call(self) -> Optional[NotesCall]:
        """The call the room is in, or joining, as Meeting notes see it (spec 2026-11-30 AI in the room, phase 3); None in no call. The
        rule of which calls allow notes, and the server the call is really on, are croom.notes.call's and the provider's."""
        if self._meeting is None or self._meeting_state() not in IN_PROGRESS_STATES:
            return None
        provider = getattr(self._meeting, "active_provider", None)
        platform = getattr(provider, "name", None) or getattr(self._meeting.current_meeting, "platform", None)
        return NotesCall(platform, self._meeting_state() == "connected", provider,
                         getattr(self._meeting, "jitsi_domains", None) or [], self._meeting_name, self._language)

    def _booking_organizer(self) -> Optional[str]:
        """The organizer of the booking under way, to whom the notes may be mailed (spec 2026-11-30 AI in the room, phase 4), or None:
        exactly one booking of the room's calendar under way now, not all day, not cancelled or declined, not one the room made itself,
        whose organizer's address the calendar gives and is not the room's own. Never an attendee, never an address from a screen."""
        if self._calendar is None:
            return None
        try:
            under_way = [e for e in self._calendar.events
                         if not e.is_all_day and e.status != "cancelled" and e.response_status != "declined" and e.is_happening_now()]
        except Exception as e:  # noqa: BLE001 - a calendar that cannot be read names nobody
            logger.debug(f"The bookings under way could not be read: {e}")
            return None
        if len(under_way) != 1 or under_way[0].booking_id:
            return None
        organizer = notes_mail.address(under_way[0].organizer)
        if organizer is None:
            return None
        try:
            calendar = self._editor.config().calendar
            own = {(calendar.google_calendar_id or "").strip().lower(), (calendar.microsoft_room_mailbox or "").strip().lower(),
                   (calendar.caldav_username or "").strip().lower()}
        except (SettingError, AttributeError):
            own = set()
        lowered = organizer.lower()
        if lowered in own or lowered.endswith((".gserviceaccount.com", "resource.calendar.google.com")):
            return None
        return organizer

    async def _notes_answer(self, request: web.Request) -> Dict[str, Any]:
        at_the_table = bool(request.secure) and self._table_screen(request)
        card = await self._notes.card(self._notes_call(), self._booking_organizer())
        if not card.get("offered"):
            return card
        mail = card.get("mail")
        if isinstance(mail, dict) and not at_the_table:
            mail.pop("organizer", None)         # the organizer's address: for the allowed table screen over HTTPS only, as the code
        card["screen"] = {"table": self._table_screen(request), "secure": bool(request.secure)}
        card["can_start"] = card.get("state") == "ready" and not card.get("refused") and at_the_table
        card["code"] = self._notes_code(request)
        return card

    async def _handle_notes(self, request: web.Request) -> web.Response:
        """GET /api/notes: what the table's notes card shows (open to every screen, as the room's everyday controls are). The code to
        the notes is in it for the room's table screen over HTTPS only."""
        if self._notes is None:
            return web.json_response({"offered": False, "state": "off"})
        return web.json_response(await self._notes_answer(request))

    async def _handle_notes_start(self, request: web.Request) -> web.Response:
        """POST /api/notes/start: Start taking notes, at the room's table screen over HTTPS only: of a meeting in the room, or of a call
        the rule of croom.notes.call allows (a Jitsi Meet call on a server the organization runs, phase 3), which is told first."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        if self._notes is None:
            return self._error_response(self.NOTES_NOT_HERE, 409, "off")
        if not request.secure or not self._table_screen(request):
            return self._error_response(self.NOTES_ONLY_AT_THE_TABLE, 403, "table")
        if self._laptop is not None and (self._laptop_status() or {}).get("holder") == "laptop":
            return self._error_response(self.NOTES_LAPTOP, 409, "laptop")
        data = await self._read_object(request)
        mail_to = None
        if isinstance(data, dict) and data.get("mail") is True:      # phase 4: ticked at the table; the address is the calendar's
            mail_to = self._booking_organizer()
            if mail_to is None:
                return web.json_response({"error": NOTES_NO_ORGANIZER, "code": "mail_no_organizer", "host": ""}, status=409)
        send = isinstance(data, dict) and data.get("send") is True     # 2026-12-08: ticked at the table; the place is Settings'
        # spec 2026-12-08: the way the card showed for the call ("lines" or "recording"), held at the start (409 way_changed)
        way = data.get("way") if isinstance(data, dict) and data.get("way") in ("lines", "recording") else None
        try:
            await self._notes.start(self._notes_call(), mail_to, send, way)
        except NotesRefused as e:
            return web.json_response({"error": str(e), "code": e.code, "host": e.host}, status=409)
        return web.json_response(await self._notes_answer(request))

    async def _handle_notes_pause(self, request: web.Request) -> web.Response:
        """POST /api/notes/pause {"paused": bool}: anyone at the table, with no PIN."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None or not isinstance(data.get("paused"), bool):
            return self._error_response('Send {"paused": true} or {"paused": false}', 400)
        if self._notes is not None:
            await self._notes.pause(data["paused"])
            return web.json_response(await self._notes_answer(request))
        return web.json_response({"offered": False, "state": "off"})

    async def _handle_notes_stop(self, request: web.Request) -> web.Response:
        """POST /api/notes/stop {"write": bool}: Stop and write the notes, or Stop and throw away. Anyone at the table, with no PIN."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None or not isinstance(data.get("write"), bool):
            return self._error_response('Send {"write": true} to write the notes, or {"write": false} to throw them away', 400)
        if self._notes is not None:
            await self._notes.stop(data["write"])
            return web.json_response(await self._notes_answer(request))
        return web.json_response({"offered": False, "state": "off"})

    NOTES_PAGE_HEADERS = {
        "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow", "X-Frame-Options": "DENY",
        "Content-Security-Policy": ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; "
                                    "connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"),
    }

    def _notes_link(self, request: web.Request) -> Optional[Tuple[str, str]]:
        """The (id, key) of a notes page's request on the HTTPS listener; None for any other (the plain HTTP port serves no notes path)."""
        if not request.secure or self._notes is None:
            return None
        link_id, key = request.match_info["link_id"], request.match_info["key"]
        return (link_id, key) if notes_link_well_formed(link_id, key) else None

    async def _handle_notes_page(self, request: web.Request) -> web.StreamResponse:
        """GET /notes/<id>/<key> on the HTTPS port: the notes, or that they will be here when the meeting is over, or that there are
        none. A link that opens nothing is the 404 of any unknown path, and the plain HTTP port serves no notes path at all."""
        link = self._notes_link(request)
        found = await asyncio.to_thread(self._notes.page, *link) if link is not None else None
        if found is None:
            raise web.HTTPNotFound()
        kind, content = found
        data: Dict[str, Any] = {"state": kind, "room": self._room_name}
        if kind == "notes":
            data.update(notes=content.get("notes", ""), words=content.get("words") or [], minutes=content.get("minutes"),
                        silent=content.get("silent") or [], mail=content.get("mail"), send=content.get("send"),
                        transcribed_by=content.get("transcribed_by") or "",   # spec 2026-12-08: the Jitsi server the words came from
                        written_at=content.get("written_at"),
                        delete_at=datetime.fromtimestamp(content["delete_at"]).astimezone().isoformat(timespec="seconds"))
        elif kind == "none":
            data["reason"] = content
        page = self._static_dir / "notes.html"
        if not page.is_file():
            return web.Response(text="The notes page's assets are missing.", status=500)
        html = page.read_text(encoding="utf-8")
        if self._language != DEFAULT_LANGUAGE:
            direction = ' dir="rtl"' if self._language in RTL_LANGUAGES else ""
            html = html.replace('<html lang="en">', f'<html lang="{self._language}"{direction}>', 1)
            html = html.replace(I18N_SCRIPT, f'<script src="/static/i18n-{self._language}.js"></script>\n{I18N_SCRIPT}', 1)
        # The notes go into the page as JSON in a script element that is never run (the page's script reads it): every "<" is written
        # \u003c, so that nothing in the notes can close the element
        payload = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
        html = html.replace("<!-- NOTES -->", f'<script id="notes-data" type="application/json">{payload}</script>', 1)
        return web.Response(text=html, content_type="text/html", charset="utf-8", headers=self.NOTES_PAGE_HEADERS)

    async def _handle_notes_delete(self, request: web.Request) -> web.Response:
        """POST /notes/<id>/<key>/delete on the HTTPS port: Delete now. The file goes; a link that opens nothing is a 404."""
        link = self._notes_link(request)
        if link is None:
            raise web.HTTPNotFound()
        refused = self._require_json(request)
        if refused is not None:
            return refused
        if not await asyncio.to_thread(self._notes.delete, *link):
            raise web.HTTPNotFound()
        return web.json_response({"deleted": True}, headers={"Cache-Control": "no-store"})

    # --- Laptop switch: Test the switch

    LAPTOP_OFF = "The Laptop switch is off: turn it on, save, and restart the room software to test it"

    async def _handle_test_switch(self, request: web.Request) -> web.Response:
        """Test the switch: the running Laptop service presses it, the MeetUp goes over and back, and the check's lines are the answer
        ({"ok", "lines"}). Not in a meeting; in a room whose Laptop switch is off, says to turn it on and restart."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        if self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response(self.LEAVE_FIRST, 409)
        if self._laptop is None:
            return self._error_response(self.LAPTOP_OFF, 409)
        try:
            return web.json_response(await self._laptop.test_switch())
        except LaptopError as e:
            return self._error_response(str(e), e.status)

    # --- Check and Logs (spec 2026-10-29, sections 3 and 5)

    async def _handle_check(self, request: web.Request) -> web.Response:
        """Run one of Settings › Check's checks (calendar, tv, laptop, google, zoom, dashboard, https): {"ok", "text"}, the words the
        `croom --check-…` command prints (the dashboard's are the dashboard client's own, and HTTPS has no command either), within a minute. 409 "Already running" while that check runs; never refused for a meeting (none disturbs one:
        croom.settings.checks). Needs no helper."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        name = request.match_info["name"]
        try:
            return web.json_response(await self._checks.run(name))
        except KeyError:
            return self._error_response(f"There is no check {name}", 404)
        except CheckBusy as e:
            return self._error_response(str(e), 409)

    async def _handle_meet_capture(self, request: web.Request) -> web.Response:
        """Settings › Check's capture of Google Meet (spec 2026-10-30 Meet controls, section 3), behind the PIN; needs no helper.

        {"arm": true, "after_minutes": 1 | 3 | 5, "screenshots": bool}: Capture the next Google Meet call (Settings closes when a meeting
        starts, so it is armed beforehand; arming again replaces it). {"arm": false}: Cancel. Both answer the state (GET …/state).

        Otherwise {"screenshots": bool, true unless said} runs it now (curl, during a call): the TV opens Meet's panels one after another,
        records them and closes them (within about a minute): {"file", "steps": [{"name", "opened", "why"?, "closed"?}]}. 409 "Join a
        Google Meet call first" unless the room is in one, and while a capture runs."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        screenshots = data.get("screenshots", True)
        if not isinstance(screenshots, bool):
            return self._error_response("screenshots is true or false", 400)
        if "arm" in data:
            if self._arm is None:
                return self._error_response("Meeting service not available", 503)
            if data["arm"] is True:
                try:
                    self._arm.arm(data.get("after_minutes", 3), screenshots)
                except ValueError as e:
                    return self._error_response(str(e), 400)
            elif data["arm"] is False:
                self._arm.cancel()
            else:
                return self._error_response("arm is true or false", 400)
            return web.json_response(self._capture_state())
        try:
            return web.json_response(await self._run_capture(screenshots))
        except _CaptureRefused as e:
            return self._error_response(str(e), e.status)

    async def _run_capture(self, screenshots: bool) -> Dict[str, Any]:
        """Run the capture now, one at a time; what it found is kept for the Check page (the last capture). _CaptureRefused in words."""
        meeting = self._meeting.current_meeting if self._meeting is not None else None
        if self._meeting_state() != "connected" or meeting is None or getattr(meeting, "platform", None) != "google_meet":
            raise _CaptureRefused(JOIN_MEET_FIRST, 409)
        if self._capturing:
            raise _CaptureRefused(ALREADY_CAPTURING, 409)
        if self._capture_dir is None:
            raise _CaptureRefused(NOT_AVAILABLE, 503)
        self._capturing = True
        at = datetime.now(timezone.utc).astimezone()
        try:
            result = await self._meeting.capture_meet(self._capture_dir, screenshots=screenshots)
            self._last_capture = {"at": at, "file": result.get("file"), "steps": result.get("steps") or []}
            return result
        except MeetingControlError as e:
            self._last_capture = {"at": at, "error": first_line(e)}
            raise _CaptureRefused(first_line(e), 409) from e
        except Exception as e:  # noqa: BLE001 - the call ending as the capture ran, say: words, never a 500
            logger.warning(f"The capture of Google Meet failed: {first_line(e)}", exc_info=True)
            self._last_capture = {"at": at, "error": f"The capture failed: {first_line(e)}"}
            raise _CaptureRefused(f"The capture failed: {first_line(e)}", 409) from e
        finally:
            self._capturing = False

    async def _armed_capture(self, screenshots: bool) -> None:
        """What the armed capture runs once the Meet call has gone on for its delay."""
        try:
            await self._run_capture(screenshots)
        except _CaptureRefused as e:
            logger.warning(f"The armed capture of Google Meet did not run: {e}")

    @staticmethod
    def _clock_words(when: Optional[float]) -> Optional[str]:
        return datetime.fromtimestamp(when).strftime("%H:%M") if when else None

    def _capture_state(self) -> Dict[str, Any]:
        """What Settings › Check says of the capture: the arm (until, its delay, when it runs in a call that is on), whether one runs now,
        the last capture since the room software started, and the newest file."""
        arm = self._arm.state() if self._arm is not None else {"armed": False, "until": None, "after_minutes": 3, "screenshots": True,
                                                                "runs_at": None}
        last = None
        if self._last_capture is not None:
            at = self._last_capture["at"]
            last = {**{k: v for k, v in self._last_capture.items() if k != "at"}, "at": f"{at:%b} {at.day} {at:%H:%M}"}
        newest = newest_capture(self._capture_dir)
        return {**arm, "until": self._clock_words(arm["until"]), "runs_at": self._clock_words(arm["runs_at"]),
                "running": self._capturing, "last": last, "newest": newest.name if newest else None}

    async def _handle_meet_capture_state(self, request: web.Request) -> web.Response:
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        return web.json_response(self._capture_state())

    async def _handle_meet_capture_file(self, request: web.Request) -> web.Response:
        """The newest capture of Google Meet, as a download; 404 when there is none."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        path = newest_capture(self._capture_dir)
        if path is None:
            return self._error_response(NO_CAPTURE, 404)
        return web.FileResponse(path, headers={"Content-Type": "application/zip",
                                               "Content-Disposition": f'attachment; filename="{path.name}"'})

    LOG_LEVELS = ("all", "warning")
    LOG_LINES = 200

    async def _handle_logs(self, request: web.Request) -> web.Response:
        """The room software's log through the root helper's journal job, newest first: ?level=all|warning (warnings and errors),
        &before=<cursor> for the page before an earlier answer's cursor. {"entries": [{"time", "level", "text"}], "cursor", "more"}."""
        refused = self._settings_refusal(request, post=False)
        if refused is not None:
            return refused
        level = request.query.get("level", "all")
        if level not in self.LOG_LEVELS:
            return self._error_response('The level is "all" or "warning"', 400)
        args: Dict[str, Any] = {"lines": self.LOG_LINES, "level": level}
        if request.query.get("before"):
            args["before"] = request.query["before"]
        try:
            answer = await self._admin.call("journal", **args)
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)
        return web.json_response({"entries": answer.get("entries", []), "cursor": answer.get("cursor"), "more": bool(answer.get("more"))})

    # --- Software: versions, updates and reboot (spec 2026-10-29, sections 3, 6 and 8)

    DEVICES = ("tv",)   # the device the root helper acts on; the others (the touch Pi, the door sign) check in, by their ids (_checks_in)

    async def _handle_software(self, request: web.Request) -> web.Response:
        """What Settings › Software shows: {"tv": the TV Pi's card, "in_meeting"}. The TV Pi's card is {"available": False, "error"}
        without the root helper; otherwise its version ("version", "installed", "previous"), its last update ("update": the helper's
        record), and what GitHub says ("newest", "running", "changes", "more", "up_to_date", "error": "Can't check for updates right
        now" or None)."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        return web.json_response({"tv": await self._tv_software(), "devices": await self._devices_software(),
                                  "waiting": self._registry.waiting(), "in_meeting": self._meeting_state() in IN_PROGRESS_STATES})

    async def _devices_software(self) -> List[Dict[str, Any]]:
        """The cards of the devices that check in: each as the registry has it (version, last seen, its job and its last result), and
        for a device that runs a commit of main (the touch Pi), what GitHub says of it as for the TV Pi."""
        cards = self._registry.devices()
        for card in cards:
            if card["kind"] in APK_KINDS:
                if self._apks is None:
                    card.update(newest=None, running=None, changes=None, more=0, up_to_date=None, error=CANT_CHECK)
                else:
                    card.update(await asyncio.to_thread(self._apks.summary, card["version"]))
                continue
            if card["kind"] not in COMMIT_KINDS:
                continue
            if self._updates is None:
                card.update(newest=None, running=None, changes=None, more=0, up_to_date=None, error=CANT_CHECK)
            else:
                told = card.get("source")    # what the agent said of its source, before the summary puts the TV Pi's there
                card.update(await asyncio.to_thread(self._updates.summary, card["version"] or None))
                elsewhere = self._touch_source_differs(dict(card, source=told))
                if elsewhere:
                    card["source_differs"] = elsewhere
        return cards

    def _door_sign_mode(self) -> str:
        """Where the door sign's releases come from: "github", "none" or a manifest's URL (the update source file's door_sign)."""
        if self._updates is None:
            return "github"
        try:
            return self._updates.source().door_sign_mode
        except UpdateSourceError:
            return "none"

    def _touch_source_differs(self, card: Dict[str, Any]) -> Optional[str]:
        """The words for a touch Pi whose agent updates from another source or branch than the TV Pi's (an agent that says nothing
        updates from GitHub and main); None when they are the same. The whole URL is compared, normalized."""
        try:
            source = self._updates.source()
        except UpdateSourceError:
            return None
        told = card.get("source") if isinstance(card.get("source"), dict) else {}
        url = told.get("url") if isinstance(told.get("url"), str) and told.get("url") else "https://github.com/amirhmoradi/croom.to.git"
        branch = told.get("branch") if isinstance(told.get("branch"), str) and told.get("branch") else "main"
        if normalized(url) == normalized(source.url) and branch == source.branch:
            return None
        return (f"The touch Pi updates from {normalized(url)}, {branch}; the TV Pi from {normalized(source.url)}, {source.branch}: "
                "run install-kiosk.sh on it with KIOSK_REPO_URL")

    async def _tv_software(self) -> Dict[str, Any]:
        if self._without_helper() is not None:
            return {"available": False, "error": NOT_AVAILABLE}
        try:
            version = await self._admin.call("version")
            update = await self._admin.call("update_status")
        except AdminUnavailable as e:
            return {"available": False, "error": str(e)}
        except AdminError as e:
            return {"available": False, "error": str(e)}
        card: Dict[str, Any] = {"available": True, "version": version.get("version", "unknown"), "installed": version.get("installed"),
                                "previous": version.get("previous"),
                                "update": {key: value for key, value in update.items() if key != "ok"}}
        if version.get("previous_from_github"):
            card["previous_from_github"] = True    # switching back would bring the room back to GitHub and main
        if self._updates is None:
            card.update(newest=None, running=None, changes=None, more=0, up_to_date=None, error=CANT_CHECK)
        else:
            card.update(await asyncio.to_thread(self._updates.summary, card["version"]))
        return card

    async def _software_body(self, request: web.Request) -> Tuple[Optional[Dict[str, Any]], Optional[web.Response]]:
        """A Software POST's body and its device, after the PIN and JSON; or the refusal: a body that is not an object, a device the
        page does not have, a meeting on ("Leave the meeting first"), or (for the TV Pi) no helper."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return None, refused
        data = await self._read_object(request)
        if data is None:
            return None, self._error_response("Send a JSON object", 400)
        device = data.get("device", "tv")
        if device not in self.DEVICES and not self._checks_in(device):
            return None, self._error_response(f"There is no device {device}", 404)
        if self._meeting_state() in IN_PROGRESS_STATES:
            return None, self._error_response(self.LEAVE_FIRST, 409)
        if device in self.DEVICES:
            refusal = self._laptop_refusal()    # the TV Pi's update, switch back or reboot would cut the laptop's meeting off
            if refusal:
                return None, self._error_response(refusal, 409)
            refused = self._without_helper()
            if refused is not None:
                return None, refused
        return data, None

    def _laptop_refusal(self) -> Optional[str]:
        """Why the room software may not restart now, in Laptop mode's words: the laptop has the MeetUp (or it is on its way); None."""
        return self._laptop.join_refusal() if self._laptop is not None else None

    def _checks_in(self, device: Any) -> bool:
        """Whether `device` is one of the devices that check in (the touch Pi, the door sign), joined or waiting."""
        try:
            self._registry.get(device)
        except CheckinError:
            return False
        return True

    def _queue(self, device: str, job: str, answer: Dict[str, Any], **args: Any) -> web.Response:
        """Give a device that checks in a job (it takes it at its next check-in): the answer, or the registry's refusal in words."""
        try:
            queued = self._registry.queue(device, job, args)
        except CheckinError as e:
            return self._error_response(str(e), e.status)
        logger.info(f"{logged(job)} of the device {logged(device)} asked for from Settings")
        return web.json_response(dict(answer, job=queued))

    async def _queue_apk_update(self, device: str, code: Any, commit: Any, answer: Dict[str, Any]) -> web.Response:
        """Give a door sign the update to release door-sign-<code>: the TV Pi first has the APK (downloaded from GitHub and checked, or
        kept from before), then the panel is told its version code, size and SHA-256, and fetches it from GET /api/devices/apk/<code>."""
        if commit is not None:
            return self._error_response("A door sign is updated to a release of the app (a version code), not to a commit", 400)
        if not isinstance(code, int) or isinstance(code, bool) or code <= 0:
            return self._error_response("Send the version of the door sign app to install (its version code)", 400)
        card = self._registry.get(device)
        if card["state"] != "allowed":
            return self._error_response(f"This {card['label']} has not joined yet: allow it first", 409)
        cannot = (card.get("cannot") or {}).get("update")
        if cannot:
            return self._error_response(cannot, 409)
        if card["job"] is not None:
            return self._error_response(f"The {card['label']} is busy: wait for it to finish", 409)
        if card["version"].isdigit() and code <= int(card["version"]):
            return self._error_response(f"The door sign has version {card['version']} already: Android installs only a newer one", 409)
        if self._apks is None:
            return self._error_response(CANT_CHECK, 503)
        try:
            apk = await asyncio.to_thread(self._apks.ensure, code)
        except ApkError as e:
            return self._error_response(str(e), e.status)
        return self._queue(device, "update", answer, version_code=code, sha256=apk["sha256"], size=apk["size"])

    async def _admin_answer(self, job: str, answer: Dict[str, Any], **args: Any) -> web.Response:
        try:
            await self._admin.call(job, **args)
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)
        return web.json_response(answer)

    async def _handle_software_update(self, request: web.Request) -> web.Response:
        """{"device": "tv", "commit"}: install that version (a commit of main on GitHub, as GET /api/settings/software gave it) and move
        the room to it: the helper builds it beside the running one, switches, restarts and watches, going back by itself if the room
        does not answer within 3 minutes. Answers {"updating": true} at once; GET /api/settings/software follows it."""
        data, refused = await self._software_body(request)
        if refused is not None:
            return refused
        device = data.get("device", "tv")
        if device != "tv" and self._registry.get(device)["kind"] in APK_KINDS:
            return await self._queue_apk_update(device, data.get("version_code"), data.get("commit"), {"updating": True})
        commit = data.get("commit")
        if not is_commit(commit):
            return self._error_response("Send the version to install (a commit)", 400)
        if device != "tv":
            if "version_code" in data:
                return self._error_response("A touch Pi is updated to a commit of main, not to a door sign release", 400)
            refusal = await asyncio.to_thread(self._touch_refusal, self._registry.get(device), commit)
            if refusal:
                return self._error_response(refusal, 409)
            return self._queue(device, "update", {"updating": True}, commit=commit)
        response = await self._admin_answer("update", {"updating": True}, commit=commit)
        if response.status == 200:
            logger.info(f"Update of the TV Pi to {commit} asked for from Settings")
        return response

    def _touch_refusal(self, card: Dict[str, Any], commit: str) -> Optional[str]:
        """Why a touch Pi may not be given `commit` (spec 2026-12-07, 3.5 and 3.6): its agent updates from another source or branch, or,
        on a branch other than main, the commit is from before updates from a mirror (its agent would fetch main). None otherwise."""
        if self._updates is None:
            return None
        differs = self._touch_source_differs(card)
        if differs:
            return differs
        try:
            source = self._updates.source()
            if source.branch != "main" and not self._updates.has_feature(commit):
                return BEFORE_FEATURE
        except (UpdateSourceError, PolicyError) as e:
            return str(e)
        except GitHubError:
            return CANT_CHECK
        return None

    async def _handle_software_rollback(self, request: web.Request) -> web.Response:
        """{"device": "tv"}: switch back to the version kept before the running one, watched as an update is."""
        data, refused = await self._software_body(request)
        if refused is not None:
            return refused
        if data.get("device", "tv") != "tv":
            return self._error_response(NOT_AVAILABLE, 409)
        response = await self._admin_answer("rollback", {"rolling_back": True})
        if response.status == 200:
            logger.info("Switch back to the TV Pi's previous version asked for from Settings")
        return response

    async def _handle_reboot(self, request: web.Request) -> web.Response:
        """{"device": "tv"}: reboot the TV Pi (the helper answers first, then reboots). Never in a meeting."""
        data, refused = await self._software_body(request)
        if refused is not None:
            return refused
        if data.get("device", "tv") != "tv":
            return self._queue(data["device"], "reboot", {"rebooting": True})
        response = await self._admin_answer("reboot", {"rebooting": True})
        if response.status == 200:
            logger.info("Reboot of the TV Pi asked for from Settings")
        return response

    async def _handle_update_all(self, request: web.Request) -> web.Response:
        """Update every device that is not on the newest version of main: the touch Pis that have joined (each takes its job at its next
        check-in; one that is busy is left as it is), then the TV Pi (whose update restarts the room software, so it goes last). Never in
        a meeting. Answers {"updating": the devices asked ("tv" and the ids), "errors": the words of those that refused}."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        if self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response(self.LEAVE_FIRST, 409)
        refusal = self._laptop_refusal()
        if refusal:
            return self._error_response(refusal, 409)
        if self._updates is None:
            return self._error_response(CANT_CHECK, 503)
        try:
            commit = await asyncio.to_thread(self._updates.target)    # the held version, or the newest of the branch
        except PolicyError as e:
            return self._error_response(str(e), 409)
        except GitHubError:
            return self._error_response(CANT_CHECK, 503)
        updating: List[str] = []
        errors: List[str] = []
        for device in self._registry.devices():
            if device["kind"] not in COMMIT_KINDS or device["version"] == commit or device["job"] is not None:
                continue
            refusal = await asyncio.to_thread(self._touch_refusal, device, commit)
            if refusal:
                errors.append(refusal)
                continue
            try:
                self._registry.queue(device["id"], "update", {"commit": commit})
                updating.append(device["id"])
            except CheckinError as e:
                errors.append(str(e))
        await self._update_signs(updating, errors)
        if self._without_helper() is None:
            try:
                version = (await self._admin.call("version")).get("version")
                if version != commit:
                    await self._admin.call("update", commit=commit)
                    updating.append("tv")
            except (AdminError, AdminUnavailable) as e:
                errors.append(str(e))
        logger.info(f"Update all to {commit} asked for from Settings: {', '.join(updating) or 'nothing to update'}")
        return web.json_response({"updating": updating, "errors": errors, "commit": commit})

    async def _update_signs(self, updating: List[str], errors: List[str]) -> None:
        """Update all's part for the door signs: each that has joined, can update itself and runs an older release than the newest
        on GitHub is given the newest (its APK fetched first)."""
        signs = [d for d in self._registry.devices() if d["kind"] in APK_KINDS and d["job"] is None and d["version"].isdigit()
                 and not (d.get("cannot") or {}).get("update")]
        if not signs or self._apks is None:
            return
        summary = await asyncio.to_thread(self._apks.summary, None)
        newest = summary["newest"]
        if summary["error"] or newest is None:
            if summary["error"] and summary["error"] != DOOR_SIGN_OFF:    # with no source for them, the signs are left as they are
                errors.append(summary["error"])
            return
        for device in signs:
            if int(device["version"]) >= newest["version_code"]:
                continue
            response = await self._queue_apk_update(device["id"], newest["version_code"], None, {})
            if response.status == 200:
                updating.append(device["id"])
            else:
                errors.append(json.loads(response.body)["error"])

    # --- Devices that check in: the touch Pi's agent and the door sign (spec 2026-10-29, section 7)

    CHECKIN_BYTES = 16 * 1024

    async def _handle_checkin(self, request: web.Request) -> web.Response:
        """POST /api/devices/checkin from a device on the LAN, every 5 seconds. Not behind the PIN: a device the TV Pi does not know
        waits to join (Settings › Software's Allow), and one that has joined must carry the token it joined with (header
        X-Croom-Device-Token). The answer is {"state": "pending"} or {"state": "allowed", "job": its next job or null}."""
        refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request, self.CHECKIN_BYTES)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        try:
            answer = self._registry.checkin(data, request.headers.get(TOKEN_HEADER, ""), request.remote or "")
        except CheckinError as e:
            return self._error_response(str(e), e.status)
        if answer.get("state") == "allowed" and data.get("kind") == "sign" and self._sign_camera_password:
            # The camera login for UniFi Protect (spec 2026-11-06), to a door sign that has joined only: on the LAN, as Wi-Fi jobs carry passwords
            answer["camera"] = {"user": SIGN_CAMERA_USER, "password": self._sign_camera_password, "name": f"{self._room_name} door sign",
                                "sound": self._sign_camera_sound, "people": self._sign_camera_people}
        return web.json_response(answer)

    async def _handle_apk(self, request: web.Request) -> web.Response:
        """GET /api/devices/apk/<versionCode>: the door sign app of that release, for a door sign that has joined (headers
        X-Croom-Device-Id and X-Croom-Device-Token, as it checks in) to install. The TV Pi has it from GitHub (downloaded and checked
        when the update was asked for, or now); the panel checks its size and SHA-256 (headers X-Croom-Apk-Size, X-Croom-Apk-Sha256,
        and the job's), its package, its signature and its version before it installs it."""
        try:
            self._registry.authorize(request.headers.get(DEVICE_ID_HEADER), request.headers.get(TOKEN_HEADER), APK_KINDS)
        except CheckinError as e:
            return self._error_response(str(e), e.status)
        code = request.match_info["version_code"]
        if not code.isdigit() or len(code) > 10 or int(code) <= 0:
            return self._error_response("Ask for a version of the door sign app (its version code)", 400)
        if self._apks is None:
            return self._error_response(CANT_CHECK, 503)
        try:
            apk = await asyncio.to_thread(self._apks.ensure, int(code))
        except ApkError as e:
            return self._error_response(str(e), e.status)
        return web.FileResponse(apk["path"], headers={"Content-Type": "application/vnd.android.package-archive",
                                                      "X-Croom-Apk-Sha256": apk["sha256"], "X-Croom-Apk-Size": str(apk["size"]),
                                                      "Cache-Control": "no-store"})

    async def _handle_devices(self, request: web.Request) -> web.Response:
        """The devices that check in: {"devices": those that have joined, "waiting": those waiting to join}."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        return web.json_response({"devices": self._registry.devices(), "waiting": self._registry.waiting()})

    async def _device_change(self, request: web.Request, change: Callable[[str], Any], answer: Dict[str, Any]) -> web.Response:
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        try:
            change(request.match_info["device"])
        except CheckinError as e:
            return self._error_response(str(e), e.status)
        return web.json_response(answer)

    async def _handle_allow_device(self, request: web.Request) -> web.Response:
        """Let a device that waits to join in: its check-ins are answered with its jobs from now on."""
        return await self._device_change(request, self._registry.allow, {"allowed": True})

    async def _handle_refuse_device(self, request: web.Request) -> web.Response:
        """Remove a device and refuse its check-ins from now on."""
        return await self._device_change(request, self._registry.refuse, {"refused": True})

    async def _handle_forget_device(self, request: web.Request) -> web.Response:
        """Remove a device (one replaced by another): if it is still there, it waits to join again."""
        return await self._device_change(request, self._registry.forget, {"forgotten": True})

    async def _handle_device_job(self, request: web.Request) -> web.Response:
        """{"type", "args"}: give a device that has joined a job (reboot, update {commit}, wifi_scan, wifi_connect {ssid, password},
        wifi_forget {ssid}); it takes it at its next check-in, and GET /api/settings/devices follows it. A reboot or an update is never
        given in a meeting."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        job = data.get("type")
        if job in ("reboot", "update", "wifi_connect", "wifi_forget") and self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response(self.LEAVE_FIRST, 409)
        device = request.match_info["device"]
        if job == "update" and self._checks_in(device) and self._registry.get(device)["kind"] in APK_KINDS:
            args = data.get("args") if isinstance(data.get("args"), dict) else {}
            return await self._queue_apk_update(device, args.get("version_code"), args.get("commit"), {})
        try:
            queued = self._registry.queue(request.match_info["device"], job, data.get("args"))
        except CheckinError as e:
            return self._error_response(str(e), e.status)
        return web.json_response({"job": queued})

    @staticmethod
    def _from_this_machine(request: web.Request) -> bool:
        """Whether the request came from the TV Pi itself: over the loopback, or from the very address it was made to (a connection
        to one of the machine's own addresses from that address). The peer is the socket's, never a header."""
        transport = request.transport
        peer = transport.get_extra_info("peername") if transport is not None else None
        local = transport.get_extra_info("sockname") if transport is not None else None
        if not peer or not isinstance(peer, (tuple, list)):
            return False
        try:
            address = ipaddress.ip_address(str(peer[0]).split("%")[0])
        except ValueError:
            return False
        mapped = getattr(address, "ipv4_mapped", None)
        if address.is_loopback or (mapped is not None and mapped.is_loopback):
            return True
        return bool(local) and isinstance(local, (tuple, list)) and str(local[0]) == str(peer[0])

    async def _handle_seen_since(self, request: web.Request) -> web.Response:
        """GET ?kind=touch&since=<Unix seconds>: whether a device of that kind that has joined checked in at or after `since`, and
        whether one has joined at all: {"seen", "known"}. Answered only to the TV Pi itself (the root helper, checking a new Wi-Fi
        network: it has no PIN), and it says nothing but that."""
        if not self._from_this_machine(request):
            return self._error_response("Only the TV Pi itself may ask this", 403)
        kind = request.query.get("kind")
        try:
            since = float(request.query.get("since", ""))
        except ValueError:
            since = math.nan
        if kind not in KINDS or not math.isfinite(since):
            return self._error_response("Send kind (touch or sign) and since (Unix seconds)", 400)
        return web.json_response({"seen": self._registry.seen_since(kind, since), "known": self._registry.known(kind)})

    async def _handle_busy(self, request: web.Request) -> web.Response:
        """GET: {"busy": whether a meeting is on (one joined here, or the laptop's on the MeetUp)}. Answered only to the TV Pi itself (the
        root helper, before an update restarts the room: it waits for the meeting to end), and it says nothing but that."""
        if not self._from_this_machine(request):
            return self._error_response("Only the TV Pi itself may ask this", 403)
        return web.json_response({"busy": self._meeting_state() in IN_PROGRESS_STATES or bool(self._laptop_refusal())})

    async def _updating(self) -> bool:
        """Whether the root helper's update is under way (its record, update_status): the update restarts the room. What the helper
        said is believed for UPDATE_LOOK_S; a helper that does not answer within UPDATE_ASK_S, or refuses, is taken as no update, and that
        too is believed for as long, so that a slow helper does not hold every join up."""
        if self._admin is None or not self._admin.available():
            return False
        now = asyncio.get_running_loop().time()
        if self._update_seen is not None and now - self._update_seen[0] < UPDATE_LOOK_S:
            return self._update_seen[1]
        try:
            record = await asyncio.wait_for(self._admin.call("update_status"), UPDATE_ASK_S)
            under_way = record.get("state") in UPDATE_UNDER_WAY_STATES
        except (AdminError, AdminUnavailable, asyncio.TimeoutError):
            under_way = False
        self._update_seen = (asyncio.get_running_loop().time(), under_way)
        return under_way

    # --- Network: the Wi-Fi of the TV Pi and of the devices that check in (spec 2026-10-29, sections 3 and 7)

    NETWORK_ACTIONS = ("scan", "connect", "forget")

    async def _handle_network(self, request: web.Request) -> web.Response:
        """What Settings › Network shows: {"tv": the TV Pi's connection ({"available": False, "error"} without the helper; otherwise
        the helper's wifi_status: "wifi", "connection", "ssid", "signal", "address", "saved", "change"), "devices": the devices that
        have joined, each with its "network" (what it says in its check-ins), its Wi-Fi job and last result, and "scan" (its last
        wifi_scan's networks), "in_meeting"}."""
        refused = self._require_unlock(request)
        if refused is not None:
            return refused
        return web.json_response({"tv": await self._tv_network(), "devices": self._registry.devices(),
                                  "in_meeting": self._meeting_state() in IN_PROGRESS_STATES})

    async def _tv_network(self) -> Dict[str, Any]:
        if self._without_helper() is not None:
            return {"available": False, "error": NOT_AVAILABLE}
        try:
            status = await self._admin.call("wifi_status")
        except (AdminUnavailable, AdminError) as e:
            return {"available": False, "error": str(e)}
        return dict({key: value for key, value in status.items() if key != "ok"}, available=True)

    async def _handle_network_action(self, request: web.Request) -> web.Response:
        """POST /api/settings/network/{device}/scan | connect {ssid, password, hidden} | forget {ssid}. For the TV Pi ("tv") the root
        helper does it: scan answers {"networks", "at"}, connect {"changing": true} (GET /api/settings/network follows the change), forget
        {"words"}. A device that checks in is given the job (it takes it at its next check-in): {"queued": true, "job"}. A change (connect,
        forget) is never made in a meeting."""
        refused = self._require_unlock(request)
        if refused is None:
            refused = self._require_json(request)
        if refused is not None:
            return refused
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object", 400)
        device, action = request.match_info["device"], request.match_info["action"]
        if action not in self.NETWORK_ACTIONS:
            return self._error_response(f"There is no Network action {action}", 404)
        if device != "tv" and not self._checks_in(device):
            return self._error_response(f"There is no device {device}", 404)
        if action != "scan" and self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response(self.LEAVE_FIRST, 409)
        args: Dict[str, Any] = {}
        if action in ("connect", "forget"):
            args["ssid"] = data.get("ssid")
        if action == "connect":
            args["password"] = data.get("password") or ""
            args["hidden"] = data.get("hidden", False)
        if device != "tv":
            return self._queue(device, f"wifi_{action}", {"queued": True}, **args)
        refused = self._without_helper()
        if refused is not None:
            return refused
        try:
            answer = await self._admin.call(f"wifi_{action}", **args)
        except AdminUnavailable as e:
            return self._error_response(str(e), 503)
        except AdminError as e:
            return self._error_response(str(e), 409)
        if action == "connect":
            logger.info(f"Wi-Fi change of the TV Pi to {logged(args['ssid'])!r} asked for from Settings")
        return web.json_response({key: value for key, value in answer.items() if key != "ok"})

    # --- Meetings: Sign in to Google on the TV (spec 2026-10-29, sections 3 and 8)

    def _sign_in_refusal(self, request: web.Request, post: bool = True) -> Optional[web.Response]:
        """The PIN first, then JSON for a POST, then a room with no meeting service; None when the request may go on."""
        refused = self._require_unlock(request)
        if refused is None and post:
            refused = self._require_json(request)
        if refused is None and self._meeting is None:
            refused = self._error_response("Meeting service not available", 503)
        return refused

    async def _sign_in_answer(self) -> Dict[str, Any]:
        """The sign-in's state as the Meetings page draws it (MeetingService.sign_in_state: the profile is read in a thread), and the
        folder the room offers when it has none."""
        state = await asyncio.to_thread(self._meeting.sign_in_state)
        return dict(state, default_profile_dir=DEFAULT_GOOGLE_PROFILE)

    async def _handle_sign_in_state(self, request: web.Request) -> web.Response:
        """Whether the room is signed in to Google and as whom, whether a sign-in is on (and how long it has left without a touch), and
        how the last one ended."""
        refused = self._sign_in_refusal(request, post=False)
        if refused is not None:
            return refused
        return web.json_response(await self._sign_in_answer())

    async def _handle_sign_in(self, request: web.Request) -> web.Response:
        """Sign in to Google: the TV's meeting browser closes and Google's sign-in page fills the TV, for the touchpad (the room Pi's mouse)
        and the keyboard (typed on the TV). Not in a meeting, nor while the laptop has the camera. A sign-in that is on already is
        answered with its state."""
        refused = self._sign_in_refusal(request)
        if refused is not None:
            return refused
        if self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response(self.LEAVE_FIRST, 409)
        refusal = self._laptop.join_refusal() if self._laptop is not None else None
        if refusal:
            return self._error_response(refusal, 409)
        try:
            await self._meeting.begin_sign_in()
        except SignInError as e:
            return self._error_response(str(e), e.status)
        await self._make_the_keyboard()
        logger.info("Sign in to Google on the TV asked for from Settings")
        return web.json_response(await self._sign_in_answer())

    def _signing_in(self) -> bool:
        """Whether a sign-in to Google has the TV: the only time the touch Pi types on the room Pi."""
        return bool(getattr(self._meeting, "signing_in", False))

    async def _make_the_keyboard(self) -> None:
        """Make the room Pi's virtual keyboard as the sign-in begins, so that the desktop has taken it up by the first key (as the mouse is
        made as a pointer socket opens). One that cannot be made is no reason to refuse the sign-in: the first key says why, in words."""
        try:
            await self._off_the_loop(self._keyboard.open)
        except TvError:
            pass
        except Exception:  # noqa: BLE001 - a bug in making it: the first key makes it, or says why not
            logger.warning("The room Pi's keyboard could not be made as the sign-in began", exc_info=True)

    async def _handle_sign_in_done(self, request: web.Request) -> web.Response:
        """Done: the sign-in browser closes, the room's Google session is looked for, and the TV has its browser back. {"signed_in",
        "address", "words"}: "Signed in as <address>", or words that say Google kept none."""
        refused = self._sign_in_refusal(request)
        if refused is not None:
            return refused
        try:
            address = await self._meeting.end_sign_in(True)
        except SignInError as e:
            return self._error_response(str(e), e.status)
        words = SIGNED_IN_AS.format(address=address) if address else NO_SESSION
        return web.json_response({"signed_in": address is not None, "address": address, "words": words})

    async def _handle_sign_in_cancel(self, request: web.Request) -> web.Response:
        """Cancel: the sign-in browser closes, nothing changes, and the TV has its browser back."""
        refused = self._sign_in_refusal(request)
        if refused is not None:
            return refused
        try:
            await self._meeting.end_sign_in(False)
        except SignInError as e:
            return self._error_response(str(e), e.status)
        return web.json_response({"signed_in": None, "address": None, "words": ENDED_WORDS[CANCELLED]})

    async def _handle_tv_discover(self, request: web.Request) -> web.Response:
        """The TVs on the network that the room can control (croom.tv.brands). It also answers before a TV is configured.

        One search at a time. A search is a datagram on the network and a page read from each TV that answers, five or six
        seconds in all, so a request that comes while one is running waits for that one's answer and does not start another.
        The wait is shielded: this request going away (the page closed, the connection lost) does not end the search that
        others are waiting for."""
        if self._search is None or self._search.done():
            self._search = asyncio.create_task(self._discover_tvs())
            self._search.add_done_callback(self._search_ended)
        try:
            tvs = await asyncio.shield(self._search)
        except TvError as e:
            return self._error_response(str(e), 409)
        except Exception as e:  # noqa: BLE001 - said in _search_ended; the table is told in words and not left with a 500
            return self._error_response("The search for TVs did not finish: " + self._reason(e), 409)
        self._discovered_tvs = {
            tv["host"]: dict(tv) for tv in tvs if isinstance(tv, dict) and isinstance(tv.get("host"), str)
        }
        self._discovered_at = asyncio.get_running_loop().time()
        return web.json_response({"tvs": tvs})

    @staticmethod
    def _search_ended(search: asyncio.Task) -> None:
        """Said, once for a search however many requests waited for it, when it ends on an error that is not words for the table
        (a TvError is): a bug, or a library failing."""
        if search.cancelled():
            return
        error = search.exception()
        if error is not None and not isinstance(error, TvError):
            logger.warning(f"The search for TVs failed: {type(error).__name__}: {error}", exc_info=error)

    async def _handle_pointer(self, request: web.Request) -> web.StreamResponse:
        """WS /ws/pointer: the touchpad's events from the table (spec section 5). Each JSON text frame is one message for the TV's
        cursor or the room Pi's mouse, `{"target": "tv"|"pi", "type": "move"|"tap"|"right"|"scroll"|"down"|"up", "dx", "dy"}`, handed
        to this socket's PointerRelay; what cannot be done is answered as a `{"error": words}` frame. A frame that is no use never closes
        the socket (only one bigger than a request body does: aiohttp ends the connection for that). The cursor is not a control: it takes
        no turn behind them. However the socket ends, a button that was held goes up.

        A browser lets any page open a WebSocket to any address, and says where the page came from: only a page of this server may drive the
        room's mouse and TV (the POSTs are kept from cross-site forms by wanting JSON; a WebSocket has no such request to refuse)."""
        if not self._same_origin(request):
            return self._error_response("The pointer is for the room's own page", 403)
        ws = web.WebSocketResponse(heartbeat=self.POINTER_HEARTBEAT_S, max_msg_size=MAX_BODY_BYTES)
        await ws.prepare(request)
        relay = PointerRelay(self._tv, self._mouse, self._off_the_loop, keyboard=self._keyboard, may_type=self._signing_in)
        self._pointers[ws] = _Pointer(request, relay)
        try:
            await self._make_the_mouse()
            async for frame in ws:
                if frame.type == WSMsgType.TEXT:
                    words = await self._pointer_message(relay, frame.data)
                elif frame.type == WSMsgType.BINARY:
                    words = BAD_MESSAGE
                else:
                    break
                if words is not None:
                    with contextlib.suppress(ConnectionError):         # (the page may have gone while it was answered)
                        await ws.send_json({"error": words})
        finally:
            try:
                await relay.release_all()
            finally:
                self._pointers.pop(ws, None)             # (not before: until the relay is done, stop() ends the move that it waits for)
        return ws

    async def _make_the_mouse(self) -> None:
        """Make the room Pi's virtual mouse now, as a pointer socket opens, so that the desktop has taken it up by the time a finger is
        on the pad. The device takes a moment to appear (evdev waits for it and looks through /dev/input): it is made in a thread, and
        the event loop goes on. It is kept until the service stops. One that cannot be made is no reason to refuse the socket (the TV's
        cursor does not need it): every Pi event says why not, in words (PiMouse.unavailable), and tries again."""
        try:
            await self._off_the_loop(self._mouse.open)
        except TvError:
            pass
        except Exception:  # noqa: BLE001 - a bug in making it: the first Pi event makes it, or says why not
            logger.warning("The room Pi's mouse could not be made as the pointer socket opened", exc_info=True)

    async def _off_the_loop(self, call: Callable[..., Any], *args: Any) -> Any:
        """Run a call that waits for the room Pi's mouse (making the device: evdev waits for it to appear) in a thread, and wait for it
        without holding the loop up. The task that waits is on the books while it does, which is how stop() finds it: a device that never
        appears must not keep a socket's handler, and with it the listener's shutdown, waiting."""
        task = asyncio.current_task()
        self._mouse_waits.add(task)
        try:
            return await asyncio.to_thread(call, *args)
        finally:
            self._mouse_waits.discard(task)

    @staticmethod
    def _same_address(one: Any, other: Any) -> bool:
        """Whether two IP addresses (text) are the same one, an IPv4 address in its IPv6-mapped form (::ffff:a.b.c.d) included."""
        try:
            first, second = ipaddress.ip_address(str(one).split("%")[0]), ipaddress.ip_address(str(other).split("%")[0])
        except ValueError:
            return False
        return (getattr(first, "ipv4_mapped", None) or first) == (getattr(second, "ipv4_mapped", None) or second)

    def _camera_view_allowed(self, request: Optional[web.Request]) -> bool:
        """Whether the camera's picture may go to this request: the room has a CameraView, and the socket's own peer address (never a
        header) is the address of an allowed touch Pi that checked in within the last CAMERA_WINDOW_S."""
        if request is None or getattr(self._meeting, "camera_view", None) is None:
            return False
        return self._table_screen(request)

    def _table_screen(self, request: Optional[web.Request]) -> bool:
        """Whether this request comes from the room's table screen: the socket's own peer address (never a header) is the address of
        a touch Pi allowed in Settings that checked in within the last CAMERA_WINDOW_S. The camera's picture and the notes' code follow
        this one rule."""
        if request is None:
            return False
        transport = request.transport
        peer = transport.get_extra_info("peername") if transport is not None else None
        if not peer or not isinstance(peer, (tuple, list)):
            return False
        return any(device["kind"] == "touch" and device["state"] == "allowed" and device["address"]
                   and device["seen_ago"] is not None and device["seen_ago"] <= self.CAMERA_WINDOW_S
                   and self._same_address(device["address"], peer[0])
                   for device in self._registry.devices())

    async def _handle_camera_view(self, request: web.Request) -> web.StreamResponse:
        """WS /api/camera/view: the camera's picture for the touch Pi's camera screen. Binary messages are one JPEG each (the newest: a
        client that reads slowly skips the ones between), text messages are `{"state": <CameraView.state()>}` at the start and each time
        it changes ("off", "starting", "on", "camera_off", "laptop", "failed"). The client sends nothing that is read (Try again opens a
        new socket). The picture goes to an allowed touch Pi only (_camera_view_allowed): 403 otherwise, before
        the upgrade, as for a page of another origin, and the socket is closed once it is not (refused or forgotten in Settings, or no
        longer checking in), looked at every CAMERA_HEARTBEAT_S. The tap runs while the socket is open (watch, and unwatch however the
        socket ends); a client that does not answer pings is closed in about 1.5 CAMERA_HEARTBEAT_S. No compression: the pictures are
        JPEGs already, and deflating ten a second costs the TV Pi for nothing."""
        view = getattr(self._meeting, "camera_view", None)
        if not self._camera_view_allowed(request) or not self._same_origin(request):
            return self._error_response("The camera's picture goes to the room's touch screen only", 403)
        ws = web.WebSocketResponse(heartbeat=self.CAMERA_HEARTBEAT_S, max_msg_size=4096, compress=False)
        await ws.prepare(request)
        view.watch()
        self._camera_sockets[ws] = request
        tasks = [asyncio.ensure_future(self._camera_reads(ws)), asyncio.ensure_future(self._camera_sends(ws, view)),
                 asyncio.ensure_future(self._camera_still_allowed(request))]
        try:
            await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)     # (the client went, a send failed, or it is not allowed now)
        finally:
            view.unwatch()
            self._camera_sockets.pop(ws, None)
            for task in tasks:
                task.cancel()
            await asyncio.wait(tasks, timeout=self.CANCEL_WAIT_S)
            with contextlib.suppress(Exception):
                await asyncio.wait_for(ws.close(), self.CANCEL_WAIT_S)
            for task in tasks:
                if task.done() and not task.cancelled():
                    task.exception()    # (looked at, so that a send that failed on a reset is not reported as never retrieved)
        return ws

    async def _camera_still_allowed(self, request: web.Request) -> None:
        """Return once the socket's touch Pi may not have the picture any more (looked at every CAMERA_HEARTBEAT_S)."""
        while True:
            await asyncio.sleep(self.CAMERA_HEARTBEAT_S)
            if not self._camera_view_allowed(request):
                logger.info("The camera's picture stops: its touch screen is not allowed it now")
                return

    @staticmethod
    async def _camera_reads(ws: web.WebSocketResponse) -> None:
        """Read (and ignore) what the client sends: aiohttp answers and notes pings and pongs as it reads, so a socket nobody reads
        never learns that the client has gone."""
        with contextlib.suppress(Exception):
            async for _ in ws:
                pass

    @staticmethod
    async def _camera_sends(ws: web.WebSocketResponse, view) -> None:
        """Send the state and the pictures: the next picture is asked for only once the one before has been sent, and is then the newest."""
        frames, states = view.frames(), view.state_changes()
        frame = asyncio.ensure_future(anext(frames))
        state = asyncio.ensure_future(anext(states))
        try:
            while True:
                await asyncio.wait({frame, state}, return_when=asyncio.FIRST_COMPLETED)
                if state.done():
                    await ws.send_json({"state": state.result()})
                    state = asyncio.ensure_future(anext(states))
                if frame.done():
                    await ws.send_bytes(frame.result())
                    frame = asyncio.ensure_future(anext(frames))
        finally:
            for task in (frame, state):
                task.cancel()
            await asyncio.wait({frame, state})
            await asyncio.gather(frames.aclose(), states.aclose(), return_exceptions=True)

    def _pointer_in_use(self) -> None:
        """The touchpad drove the room Pi's mouse: the TV shows its pointer for a moment (it is hidden there otherwise; MeetingService and
        TvDisplay.pointer_in_use)."""
        hook = getattr(self._meeting, "pointer_in_use", None)
        if hook is None:
            return
        try:
            hook()
        except Exception:  # noqa: BLE001 - the pointer is a nicety: the mouse has moved whatever the TV makes of it
            logger.debug("The TV did not take the pointer's use", exc_info=True)

    async def _pointer_message(self, relay: PointerRelay, text: str) -> Optional[str]:
        """Hand one frame to the relay: None when it was carried out, else the words to answer it with. Whatever goes wrong is words
        and not the end of the socket: the relay's own refusals as they are, anything else (a bug, a library) as a reason on one line,
        logged once for each distinct message, as the sockets send many frames a second."""
        try:
            message = json.loads(text)
        except (ValueError, RecursionError):                           # (a parser that is given more brackets than it can count is no better)
            return BAD_MESSAGE
        if isinstance(message, dict) and message.get("type") == "keys" and self._signing_in():
            # The room's keyboard is Settings': a key needs the unlock the sign-in screen holds (it sends it), not only an open sign-in
            token = message.get("token")
            if not (isinstance(token, str) and self._pins.check(token)):
                return UNLOCK_TO_TYPE
        try:
            await relay.handle(message)
            if isinstance(message, dict) and message.get("target") == "pi":
                self._pointer_in_use()
        except TvError as e:
            return str(e)
        except Exception as e:  # noqa: BLE001 - whatever it was, the page is told in words and the socket goes on
            failure = f"The pointer did not do that: {self._reason(e)}"
            if failure != self._read_failures.get("pointer"):
                self._read_failures["pointer"] = failure
                logger.warning(f"The pointer could not carry out a message: {type(e).__name__}: {e}", exc_info=True)
            return failure
        return None

    @staticmethod
    def _same_origin(request: web.Request) -> bool:
        """Whether the page that opens a WebSocket is one of this server's. A request with no Origin is not from a browser page (a
        script, a test) and goes through."""
        origin = request.headers.get("Origin")
        if origin is None:
            return True
        try:
            return urlsplit(origin).netloc.lower() == request.host.lower()
        except ValueError:
            return False

    # ------------------------------------------------------------------
    # Handlers
    # ------------------------------------------------------------------

    def _serve_page(self, name: str, missing: str) -> web.StreamResponse:
        """One of the three pages, in the room's language (spec 2026-11-29 room screens languages). An English room is served the file
        as it is. Any other language is written into the page before its first script runs: <html lang> (and dir="rtl" for a language
        written right to left), and the language's word list (static/i18n-<lang>.js) just before static/i18n.js, which reads it."""
        page = self._static_dir / name
        if not page.is_file():
            return web.Response(text=missing, status=500)
        if self._language == DEFAULT_LANGUAGE:
            return web.FileResponse(page, headers={"Cache-Control": "no-cache"})
        html = page.read_text(encoding="utf-8")
        direction = ' dir="rtl"' if self._language in RTL_LANGUAGES else ""
        html = html.replace('<html lang="en">', f'<html lang="{self._language}"{direction}>', 1)
        html = html.replace(I18N_SCRIPT, f'<script src="/static/i18n-{self._language}.js"></script>\n{I18N_SCRIPT}', 1)
        return web.Response(text=html, content_type="text/html", charset="utf-8", headers={"Cache-Control": "no-cache"})

    async def _handle_index(self, request: web.Request) -> web.StreamResponse:
        return self._serve_page("index.html", "Room control page assets are missing.")

    async def _handle_sign(self, request: web.Request) -> web.StreamResponse:
        return self._serve_page("sign.html", "Door sign assets are missing.")

    async def _handle_tv(self, request: web.Request) -> web.StreamResponse:
        return self._serve_page("tv.html", "TV page assets are missing.")

    async def _handle_status(self, request: web.Request) -> web.Response:
        await self._refresh_devices()
        return web.json_response(self._status(request))

    async def _handle_events(self, request: web.Request) -> web.Response:
        if self._calendar is None:
            return web.json_response({"events": []})
        return web.json_response({"events": [self._event_dict(e) for e in self._today_events()]})

    async def _handle_week(self, request: web.Request) -> web.Response:
        return web.json_response({"days": self._week()})

    # ------------------------------------------------------------------
    # The room's own bookings (spec 2026-10-25): Book and Use now at the door sign and the room page, End now and Cancel
    # ------------------------------------------------------------------

    @property
    def _bookings(self):
        """The calendar service's RoomBookings, or None: a room with no calendar to book in."""
        return getattr(self._calendar, "bookings", None) if self._calendar is not None else None

    NO_BOOKINGS = "Booking needs a calendar for the room, and none is set up"
    # A Microsoft 365 room whose application may only read the room mailbox (spec 2026-11-29 booking): its screens offer no booking,
    # and a request for one is told why
    READ_ONLY_BOOKINGS = ("Booking at the room's screens is not set up: the room may only read its Microsoft 365 calendar, so book it "
                          "in Outlook")

    @property
    def _no_bookings(self) -> str:
        return self.READ_ONLY_BOOKINGS if self._read_only_calendar else self.NO_BOOKINGS

    async def _handle_booking_slots(self, request: web.Request) -> web.Response:
        if self._bookings is None:
            return self._error_response(self._no_bookings, 503)
        days = self._bookings.days()
        try:
            day = date.fromisoformat(request.query["date"]) if "date" in request.query else days[0]
        except ValueError:
            return self._error_response("date is YYYY-MM-DD", 400)
        labels = [{"date": d.isoformat(), "label": "Today" if n == 0 else "Tomorrow" if n == 1 else DAY_NAMES[d.weekday()]}
                  for n, d in enumerate(days)]
        return web.json_response(dict(self._bookings.slots(day), days=labels))

    async def _booking_request(self, request: web.Request, with_start: bool) -> Tuple[Optional[Dict[str, Any]], Optional[web.Response]]:
        """The body of a Book or Use now: its start (Book only), minutes, title and source, or the response that refuses it."""
        rejection = self._require_json(request)
        if rejection is not None:
            return None, rejection
        if self._bookings is None:
            return None, self._error_response(self._no_bookings, 503)
        data = await self._read_object(request)
        if data is None:
            return None, self._error_response("Send a JSON object", 400)
        minutes = data.get("minutes")
        if not isinstance(minutes, int) or isinstance(minutes, bool):
            return None, self._error_response("minutes is a whole number", 400)
        asked = {"minutes": minutes, "title": data.get("title"), "source": data.get("source")}
        if with_start:
            try:
                start = datetime.fromisoformat(str(data.get("start")))
            except ValueError:
                return None, self._error_response("start is a time with its offset, as the open times give it", 400)
            if start.tzinfo is None:
                return None, self._error_response("start is a time with its offset, as the open times give it", 400)
            asked["start"] = start
        return asked, None

    def _booking_answer(self, booking, status: int = 200) -> web.Response:
        """A booking as the page shows it, whether it waits to reach the calendar, and the calendar's refusal when it refuses."""
        event = next((e for e in self._calendar.events if e.booking_id == booking.id), None) or booking.event()
        bookings = self._bookings      # (None when the room turned read-only this moment: a Microsoft 365 calendar that refused)
        problem = bookings.state()["problem"] if bookings is not None else None
        return web.json_response({"booking": self._event_dict(event), "pending": booking.pending,
                                  "warning": problem if booking.pending else None,
                                  # what people call the calendar it waits for: "Google Calendar", or "Outlook"
                                  "calendar": getattr(bookings, "calendar_name", None) or "Google Calendar"}, status=status)

    async def _handle_book(self, request: web.Request) -> web.Response:
        asked, refusal = await self._booking_request(request, with_start=True)
        if refusal is not None:
            return refusal
        try:
            booking = await self._bookings.book(asked["start"], asked["minutes"], asked["title"], asked["source"])
        except BookingError as e:
            return self._error_response(str(e), e.status, e.code)
        return self._booking_answer(booking, 201)

    async def _handle_book_now(self, request: web.Request) -> web.Response:
        asked, refusal = await self._booking_request(request, with_start=False)
        if refusal is not None:
            return refusal
        try:
            booking = await self._bookings.start_now(asked["minutes"], asked["title"], asked["source"])
        except BookingError as e:
            return self._error_response(str(e), e.status, e.code)
        return self._booking_answer(booking, 201)

    async def _booking_change(self, request: web.Request, change: str) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._bookings is None:
            return self._error_response(self._no_bookings, 503)
        data = await self._read_object(request)
        if change == "end" and (data or {}).get("source") != "room page":
            # A meeting in progress is ended at the room's own touch screen, not from the hallway (spec 2026-10-25).
            return self._error_response("End now is on the room's touch screen", 403)
        try:
            booking = await getattr(self._bookings, change)(request.match_info["key"])
        except BookingError as e:
            return self._error_response(str(e), e.status, e.code)
        return self._booking_answer(booking)

    async def _handle_booking_end(self, request: web.Request) -> web.Response:
        return await self._booking_change(request, "end")

    async def _handle_booking_cancel(self, request: web.Request) -> web.Response:
        return await self._booking_change(request, "cancel")

    @staticmethod
    def _require_json(request: web.Request) -> Optional[web.Response]:
        """Refuse POSTs that are not JSON: a cross-site form cannot drive the room."""
        if request.content_type != "application/json":
            return web.json_response({"error": "Send JSON with Content-Type: application/json"}, status=415)
        return None

    @staticmethod
    async def _read_object(request: web.Request, limit: int = MAX_BODY_BYTES) -> Optional[Dict[str, Any]]:
        """The request body as a JSON object, or None when it is not one (or is longer than `limit` bytes)."""
        if not request.can_read_body:
            return {}
        if request.content_length is not None and request.content_length > limit:
            return None
        try:
            body = await request.read()
            if len(body) > limit:
                return None
            data = json.loads(body.decode(request.charset or "utf-8"))
        except Exception:
            return None
        return data if isinstance(data, dict) else None

    @staticmethod
    def _error_response(message: str, status: int, code: str = "") -> web.Response:
        """A refusal in words, and with its code when it has one: a page shown in another language words the code (a booking's refusal,
        croom.calendar.bookings)."""
        return web.json_response({"error": message, "code": code} if code else {"error": message}, status=status)

    async def _handle_join(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        data = await self._read_object(request)
        if data is None:
            return self._error_response("Send a JSON object with url or event_id", 400)
        try:
            passcode, bad_passcode = normalize_passcode(data.get("passcode")), None
        except ValueError as e:
            passcode, bad_passcode = None, str(e)   # (refused below, unless the link is Jitsi's, whose passwords are not Zoom's)
        title = ""
        organizer = ""
        url = str(data.get("url") or "").strip()
        event_id = str(data.get("event_id") or "").strip()
        if event_id:
            event = self._calendar.get_event_by_id(event_id) if self._calendar is not None else None
            if event is None:   # a passcode that is no one's is said first, as it was before Jitsi's passwords
                return self._error_response(bad_passcode or "Unknown calendar event", 400)
            if not event.meeting_url:
                return self._error_response(bad_passcode or "That meeting has no video link", 400)
            url = event.meeting_url
            title = event.title
            organizer = event.organizer
            passcode = passcode or event.meeting_passcode   # a passcode sent with the join wins over the booking's own
        if not url:
            return self._error_response(bad_passcode or "Meeting link required", 400)
        url = normalize_link(url)
        platform = self._platform_for(url)
        agreement = None
        if platform == "jitsi":
            try:
                passcode = normalize_jitsi_password(data.get("passcode"))
            except ValueError as e:
                return self._error_response(str(e), 400)
        elif platform == "bigbluebutton":
            try:
                passcode = normalize_jitsi_password(data.get("passcode"))
            except ValueError:
                return self._error_response(BAD_BBB_CODE, 400)
        elif platform == "lasuite_meet":
            passcode = None   # La Suite Meet has no passcode: one typed with its link is not used (spec 2026-12-08)
        elif platform == "nextcloud_talk":
            try:
                passcode = normalize_jitsi_password(data.get("passcode"))
            except ValueError:
                return self._error_response(BAD_TALK_PASSWORD, 400)
        elif platform == "element_call":
            passcode = None   # an Element Call call's key travels in its link: one typed with it is not used (spec 2026-12-08 Element Call)
            # The licence agreement a person accepted on the table's card, for a guest join (spec 2026-12-08 Element Call, section 12):
            # the provider joins as a guest only when it is the one the call server names now
            agreement = data.get("agreement")
            if agreement is not None and not (isinstance(agreement, str) and AGREEMENT_ADDRESS.fullmatch(agreement)):
                return self._error_response("agreement must be the address of the licence agreement", 400)
        elif bad_passcode:
            return self._error_response(bad_passcode, 400)
        if platform is None:
            return self._error_response(teams_refusal(url) or "Unsupported meeting link", 400)
        refusal = self._laptop.join_refusal() if self._laptop is not None else None
        if refusal:
            return self._error_response(refusal, 409)
        if self._meeting_state() in IN_PROGRESS_STATES:
            return self._error_response("A meeting is already in progress", 409)
        if getattr(self._meeting, "signing_in", False):
            return self._error_response(SIGN_IN_FIRST, 409)
        if await self._updating():
            return self._error_response(UPDATING, 409)
        # No call allows notes in this version (spec 2026-11-30 AI in the room, section 9 point 5): notes being taken of the meeting in
        # the room are stopped and written first, and the table says so
        notes_stopped = self._notes is not None and await self._notes.stop(True, "call")
        self._last_error = None
        self._title = title
        self._task = self._join_task = asyncio.create_task(self._run_join(url, passcode, organizer, agreement))
        answer = {"state": "joining", "url": url}
        if notes_stopped:
            answer["notes_stopped"] = True
        return web.json_response(answer, status=202)

    async def _run_join(self, url: str, passcode: Optional[str] = None, organizer: str = "", agreement: Optional[str] = None) -> None:
        try:
            # The organizer goes only when the booking has one (Google Meet's participants list is read as them), and an Element Call
            # guest's licence agreement only when a person accepted it
            extra = {"organizer": organizer} if organizer else {}
            if agreement:
                extra["agreement"] = agreement
            await self._meeting.join_meeting(url, display_name=self._meeting_name, passcode=passcode, **extra)
        except asyncio.CancelledError:
            raise
        except Exception as e:
            # an Element Call link holds the call's key, and a signed BigBlueButton link its server's signature (a moderator's link gives
            # a moderator's rights): the journal names the meeting and its server only (spec 2026-12-08 Element Call; T-016 review)
            said = join_journal(url, getattr(self._meeting, "element_call_domains", None) or (),
                                getattr(self._meeting, "bigbluebutton_domains", None) or ())
            logger.error(f"Join failed for {logged(said)}: {logged(e)}")
            # A room that lacks what the platform needs is told so first: what the platform's page showed says little of it
            hint = await self._join_hint(url)
            self._last_error = f"{hint} {e}" if hint else str(e)

    async def _handle_leave(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        if self._join_task is not None and not self._join_task.done():
            # The join is still running: waiting for the room (the TV is woken first, for up to fifteen seconds) or asking its
            # provider. Left to go on it would finish after this Leave and put the room in the meeting that was walked away
            # from, so it ends first (a join that is given up leaves the meeting service as leave_meeting accepts).
            await self._give_up_join()
        elif self._meeting_state() == "idle":
            if self._last_error is not None:
                # Dismissing a join the provider refused before it started.
                self._last_error = None
                self._title = ""
                return web.json_response({"state": "idle"})
            return self._error_response("No meeting to leave", 409)
        self._last_error = None
        # Notes of this call (spec 2026-11-30 AI in the room, phase 3) stop and are written before the room hangs up, so that the call
        # is told: the room's name goes back and the chat says the room has stopped
        if self._notes is not None and self._notes.of_call:
            await self._notes.stop(True, "left")
        self._task = asyncio.create_task(self._run_leave())
        return web.json_response({"state": "leaving"}, status=202)

    async def _give_up_join(self) -> None:
        """End the join that is running and wait until it is over, for CANCEL_WAIT_S at most: a join that does not let go is left to
        finish in its own time (and said so), and does not hold the Leave up."""
        await self._cancel(self._join_task)

    async def _run_leave(self) -> None:
        try:
            await self._meeting.leave_meeting()
        except asyncio.CancelledError:
            raise
        except Exception as e:
            logger.error(f"Leave failed: {e}")
            self._last_error = str(e)
        finally:
            self._title = ""
            self._joined_at = None

    async def _state_asked_for(self, request: web.Request, field: str) -> Any:
        """The state a mute or camera request asks for: True or False when the body says it (`{"muted": true}`, `{"on": false}`), None when it says
        nothing of it (no body, `{}`: the toggle these two routes have always been), or the 400 for a body that is not an object or whose field is
        not true or false. The table sends the state its button names, so that a tap made a moment after the host muted the room, or after the
        camera went off at the TV, ends as the person asked and not the other way round."""
        data = await self._read_object(request)
        if data is None:
            return self._error_response(f"Send a JSON object with {field} true or false, or nothing to switch it", 400)
        if field not in data:
            return None
        if not isinstance(data[field], bool):
            return self._error_response(f"{field} must be true or false, not {data[field]!r}", 400)
        return data[field]

    async def _handle_mute(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        wanted = await self._state_asked_for(request, "muted")
        if isinstance(wanted, web.Response):
            return wanted
        if self._meeting_state() != "connected":
            return self._error_response("Not in a meeting", 409)
        try:
            # A state asked for is set (a microphone that already is so is left alone); none asked for is the toggle.
            muted = await (self._meeting.toggle_mute() if wanted is None else self._meeting.set_mute(wanted))
        except MeetingControlError as e:
            logger.info(f"The microphone was not changed: {first_line(e)}")
            return self._error_response(first_line(e), 409)
        except Exception as e:  # noqa: BLE001 - a fault in the browser answers with its words, never a 500
            logger.warning(f"Could not change the microphone: {first_line(e)}", exc_info=True)
            return self._error_response(f"Could not change the microphone: {first_line(e)}", 409)
        return web.json_response({"muted": bool(muted), "meeting": self._meeting_block()})   # the block as the control routes answer: the table draws it at once

    async def _handle_camera(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        wanted = await self._state_asked_for(request, "on")
        if isinstance(wanted, web.Response):
            return wanted
        if self._meeting_state() != "connected":
            return self._error_response("Not in a meeting", 409)
        try:
            camera_on = await (self._meeting.toggle_camera() if wanted is None else self._meeting.set_camera(wanted))
        except MeetingControlError as e:
            logger.info(f"The camera was not switched: {first_line(e)}")
            return self._error_response(first_line(e), 409)
        except Exception as e:  # noqa: BLE001 - a fault in the browser answers with its words, never a 500
            logger.warning(f"Could not switch the camera: {first_line(e)}", exc_info=True)
            return self._error_response(f"Could not switch the camera: {first_line(e)}", 409)
        return web.json_response({"camera_on": bool(camera_on), "meeting": self._meeting_block()})

    async def _run_control(self, name: str, value: Any) -> web.Response:
        """Carry out a control from the table (or "dialog", an answer to a dialog Zoom drew, or "chat.seen") in the meeting, and answer with the
        meeting as it is afterwards: the block /api/status carries, the same for all three routes. A failure is a 409 in words, never a 500
        and never a stack. The caller has seen that there is a meeting service."""
        if self._meeting_state() != "connected":
            return self._error_response(NOT_IN_A_MEETING, 409)
        what = re.sub(r"[^A-Za-z0-9]+", " ", name).strip() or "the control"     # "host.mute_all" in words, as the error line says it: "host mute all"
        try:
            await self._meeting.control(name, value)
        except asyncio.CancelledError:
            raise
        except Exception as e:  # noqa: BLE001 - a fault in the browser answers with its words, never a 500
            words = first_line(e)
            if isinstance(e, MeetingControlError) or words == NOT_IN_A_MEETING:
                # The platform's own words (Zoom's refusal, a button not ready, a name the bridge does not know), or the meeting that ended as
                # the tap came in: for the person at the table, and no fault of the agent's.
                logger.info(f"The {logged(what)} control was not carried out: {logged(words)}")
                return self._error_response(words, 409)
            logger.warning(f"Could not carry out {logged(what)}: {logged(words)}", exc_info=True)
            return self._error_response(f"Could not carry out {what}: {words}", 409)
        return web.json_response({"meeting": self._meeting_block()})

    async def _handle_control(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        data = await self._read_object(request)
        if not data or not isinstance(data.get("name"), str) or not data["name"]:
            return self._error_response("Send a JSON object with name and, for some controls, value", 400)
        return await self._run_control(data["name"], data.get("value"))

    async def _handle_dialog(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        data = await self._read_object(request)
        if not data or "id" not in data or not isinstance(data.get("button"), str):
            return self._error_response("Send a JSON object with the dialog's id and the button's label", 400)
        return await self._run_control("dialog", {"id": data["id"], "button": data["button"]})

    async def _handle_chat_seen(self, request: web.Request) -> web.Response:
        rejection = self._require_json(request)
        if rejection is not None:
            return rejection
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        return await self._run_control("chat.seen", None)

    async def _handle_diagnostics(self, request: web.Request) -> web.Response:
        """What the meeting page sees (Zoom's field names, the client's buttons): for pinning real wording from a device."""
        if self._meeting is None:
            return self._error_response("Meeting service not available", 503)
        if self._meeting_state() != "connected":
            return self._error_response("Not in a meeting", 409)
        try:
            return web.json_response(await self._meeting.diagnostics())
        except MeetingControlError as e:
            return self._error_response(first_line(e), 409)
        except Exception as e:  # noqa: BLE001 - the meeting ending as the request came in, say: words, never a 500
            logger.warning(f"Could not read the meeting page: {first_line(e)}", exc_info=True)
            return self._error_response(f"Could not read the meeting page: {first_line(e)}", 409)
