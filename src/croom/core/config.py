"""
Configuration management for Croom.

Handles loading, validation, and access to configuration settings.
"""

import logging
import os
import yaml
from dataclasses import dataclass, field, fields
from typing import Optional, Dict, Any, List
from pathlib import Path

logger = logging.getLogger(__name__)


# Default configuration paths
CONFIG_PATHS = [
    "/etc/croom/config.yaml",
    os.path.expanduser("~/.config/croom/config.yaml"),
    "config.yaml",
]

# Preferred location for runtime state on an installed device (the installer
# creates it and the croom service user owns it). See Config.resolve_data_dir().
SYSTEM_DATA_DIR = Path("/var/lib/croom")


def auto_to_default(value: str) -> str:
    """Translate the config's 'auto' (or empty) device selector into the 'default' the services expect."""
    return "default" if value in ("", "auto") else value


def _writable_dir(path: Path) -> bool:
    """True when path is an existing directory this process can write to."""
    return path.is_dir() and os.access(path, os.W_OK)



PLACEHOLDER_PREFIX = "REPLACE_WITH_"
DEFAULT_COMPANY = ""   # whose room it is, on the door sign, when a config does not say
# The languages of the room's own screens (spec 2026-11-29 room screens languages), each named in its own words: the door sign, the TV
# page and the table's everyday screens. English is the default, and a language not listed here is shown as English.
LANGUAGES = (("en", "English"), ("fr", "Français"), ("de", "Deutsch"), ("es", "Español"), ("pt", "Português"), ("nl", "Nederlands"),
             ("ja", "日本語"), ("zh", "简体中文"), ("ar", "العربية"), ("fa", "فارسی"), ("id", "Bahasa Indonesia"))
RTL_LANGUAGES = ("ar", "fa")   # written right to left: the pages are served with dir="rtl"
DEFAULT_LANGUAGE = "en"


def room_language(value: Any) -> str:
    """The language a room's screens are shown in: the config's, when it is one of LANGUAGES, else English."""
    text = str(value or "").strip()
    return text if text in dict(LANGUAGES) else DEFAULT_LANGUAGE


def without_placeholder(value: Any) -> str:
    """A config text, with blanks and the installer's REPLACE_WITH_... placeholder treated as unset."""
    text = str(value if value is not None else "").strip()
    return "" if text.startswith(PLACEHOLDER_PREFIX) else text


@dataclass
class RoomConfig:
    """Room-specific configuration."""
    name: str = "Conference Room"
    location: str = ""   # what people call the place; "" shows the room's name alone
    # Not read: the room's clocks follow the room computer's own time zone, which Settings, Room shows and sets
    # (croom.settings.zone). The field stays so that a config that has the line still loads.
    timezone: str = "UTC"
    company: str = DEFAULT_COMPANY   # the organization's name beside the logo on the door sign; "" shows the logo alone
    language: str = DEFAULT_LANGUAGE   # the room's screens' language, one of LANGUAGES (Settings, Room, Language)

    def __post_init__(self):
        self.location = without_placeholder(self.location)


# Dialogs Zoom and Google Meet draw over the TV that are only a notice (one button, or one besides a button that leaves the meeting): pressed
# at once and kept on the table as a line under the title. Meet's "Others may see your video differently … Got it" shows as the room joins
# (spec 2026-10-30 Meet controls, section 3).
DEFAULT_ACKNOWLEDGE = ["is being recorded", "is being transcribed", "AI Companion", "Zoom AI is on",
                       "has been muted", "has been unmuted", "recording has started", "recording has stopped",
                       "others may see your video differently"]
# The list as rooms installed from mid-October 2026 until Meet's notice was added wrote it out in their config.yaml. Read unedited, it gains
# the new phrase in memory (the file is not written): Meet's notice is then answered on a room that was only updated. An edited list is
# left as it is (the README's upgrade note says to add the phrase in Settings › Meetings).
OLD_ACKNOWLEDGE = DEFAULT_ACKNOWLEDGE[:8]
# Zoom 6.5.0's reaction picker has no emoji: its items are named, and the table offers them by those names.
DEFAULT_REACTIONS = ["Thumbs Up", "Clap", "Heart", "Joy", "Open Mouth", "Tada"]
# The platforms a room joins when its config does not say: the two it supports.
DEFAULT_PLATFORMS = ["google_meet", "zoom"]
# Platforms whose join code is the first prototype's: untested and not supported. A config written by hand may still name one (the
# room then tries its links with that code, and says so in the journal); no default has one and Settings does not offer one. Teams
# left this list when the room joined it through Azure Communication Services (spec 2026-11-29 Teams); Webex has not.
UNSUPPORTED_PLATFORMS = ("webex",)


def _listed(value: Any, defaults: List[str], where: str = "a list setting") -> Any:
    """A list setting as a file gives it: nothing at all (`reactions:` with its lines deleted) is the defaults, a bare word is one item
    (not the letters it is spelt with), and anything else that is not a list (`reactions: no` is False in YAML) is the defaults with a
    warning, not a crash the first time the config is written out."""
    if value is None:
        return list(defaults)
    if isinstance(value, str):
        return [value]
    if not isinstance(value, (list, tuple)):
        logger.warning(f"{where} should be a list, not {value!r}: using the defaults")
        return list(defaults)
    return value


def _flag(value: Any, default: bool, where: str) -> bool:
    """An on/off setting as a file gives it. YAML turns a bare true/yes/on or false/no/off into a bool, but the same word in quotes is a
    string (and a string is true to Python, whatever it says): those words are read as they say. Nothing at all is the default, and
    anything else is the default with a warning, not a guess."""
    if isinstance(value, bool):
        return value
    if value is None:
        return default
    if isinstance(value, str):
        word = value.strip().lower()
        if word in ("true", "yes", "on"):
            return True
        if word in ("false", "no", "off"):
            return False
    logger.warning(f"{where} should be true or false, not {value!r}: using {str(default).lower()}")
    return default


@dataclass
class DialogsConfig:
    """What the agent does with the dialogs Zoom and Google Meet draw over the TV (spec 2026-10-13, section 5)."""
    acknowledge: List[str] = field(default_factory=lambda: list(DEFAULT_ACKNOWLEDGE))   # notices answered at once, by words in them
    ask_everything: bool = False   # every dialog waits for a tap on the table, the acknowledgeable ones too

    def __post_init__(self):
        self.acknowledge = _listed(self.acknowledge, DEFAULT_ACKNOWLEDGE, "meeting.dialogs.acknowledge")
        if self.acknowledge == OLD_ACKNOWLEDGE:
            self.acknowledge = self.acknowledge + DEFAULT_ACKNOWLEDGE[8:]
        self.ask_everything = _flag(self.ask_everything, False, "meeting.dialogs.ask_everything")


@dataclass
class ControlsConfig:
    """What the table offers from the meeting's controls (spec 2026-10-13, section 8)."""
    reactions: List[str] = field(default_factory=lambda: list(DEFAULT_REACTIONS))   # by the names Zoom's picker gives them

    def __post_init__(self):
        self.reactions = _listed(self.reactions, DEFAULT_REACTIONS, "meeting.controls.reactions")


DEFAULT_ROOM_NAME = "Conference Room"


def name_in_meetings(display_name: Any, room_name: Any) -> str:
    """The name the room joins meetings under, which the other participants see it as: Name in meetings on the Meetings page of
    Settings (meeting.display_name), else the room's name, else "Conference Room". A name of only spaces is blank."""
    return without_placeholder(display_name) or without_placeholder(room_name) or DEFAULT_ROOM_NAME


def _section(cls, value: Any, where: str):
    """A nested section of the meeting config, as its dataclass. From a file it is a dict: a key the section does not know is left out
    with a warning (not a TypeError, which makes load_config throw the whole file away), and nothing at all, or anything that is not a
    mapping, is the defaults."""
    if isinstance(value, cls):
        return value
    if value is None:
        return cls()
    if not isinstance(value, dict):
        logger.warning(f"{where} should be a mapping of settings, not {value!r}: using the defaults")
        return cls()
    known = {f.name for f in fields(cls)}
    unknown = [str(key) for key in value if key not in known]
    if unknown:
        logger.warning(f"{where}: ignoring {', '.join(unknown)} (the settings are {', '.join(sorted(known))})")
    return cls(**{key: setting for key, setting in value.items() if key in known})


def _jitsi_domains(values: List[Any], where: str = "meeting.jitsi_domains") -> List[str]:
    """The room's Jitsi Meet servers as the room compares them (croom.links.jitsi_domain): an entry that is not a server's name is left
    out with a warning, so that a slip in a hand-written file can never widen what the room opens."""
    from croom.links import jitsi_domain

    kept: List[str] = []
    for value in values:
        domain = jitsi_domain(value)
        if not domain:
            logger.warning(f"{where}: {value!r} is not a server's name (such as meet.example.org): left out")
        elif domain not in kept:
            kept.append(domain)
    return kept


@dataclass
class MeetingConfig:
    """Meeting service configuration."""
    platforms: List[str] = field(default_factory=lambda: list(DEFAULT_PLATFORMS))
    default_platform: str = "auto"
    join_early_minutes: int = 1
    auto_leave: bool = True
    camera_default_on: bool = True
    mic_default_on: bool = True
    display_name: str = ""  # the name the room joins meetings under (name_in_meetings); "" is the room's name
    zoom_credentials_path: str = ""  # /etc/croom/zoom-credentials.json on a room device
    teams_credentials_path: str = ""  # /etc/croom/teams-credentials.json: the Azure Communication Services key Teams needs (spec 2026-11-29 Teams)
    google_profile_dir: str = ""  # /var/lib/croom/meet-profile on a room device; empty means a guest browser
    kiosk: bool = True  # the TV browser fills the screen with no window chrome
    meet_api_domain: str = ""  # e.g. example.com: Meet's participants list from Google's API for meetings organized in this domain; blank is off
    # Jitsi Meet (spec 2026-11-29): the organization's own servers, each a host with its port when it has one (meet.example.org). A link is
    # a Jitsi meeting only on one of these; the list is empty until someone names a server, and meet.jit.si is on it only if typed.
    jitsi_domains: List[str] = field(default_factory=list)
    jitsi_credentials_path: str = ""  # /etc/croom/jitsi-credentials.json on a room device, for a server that asks for a token; blank joins as a guest
    # BigBlueButton (spec 2026-12-07): the hosts of the organization's own servers, Greenlight's and the client's, read as the Jitsi list is.
    # A link is a BigBlueButton meeting only on one of these, and a page of the meeting that leaves them ends the join; empty until named.
    bigbluebutton_domains: List[str] = field(default_factory=list)
    # La Suite Meet (spec 2026-12-08): the hosts of the organization's own servers, read as the Jitsi list is. A link is a La Suite Meet
    # call only on one of these, and a page of the call that leaves them ends the join; empty until named.
    lasuite_meet_domains: List[str] = field(default_factory=list)
    # Nextcloud Talk (spec 2026-12-08 Nextcloud Talk): the hosts of the organization's own Nextcloud servers, read as the Jitsi list is. A
    # link is a Talk conversation only on one of these, and a page of the call that leaves them ends the join; empty until named.
    nextcloud_talk_domains: List[str] = field(default_factory=list)
    # Element Call (spec 2026-12-08 Element Call): every host the TV's page reaches for a call, read as the Jitsi list is: the call server,
    # the homeserver its config.json names, the media server and its authorization service. A link is an Element Call call only on one of
    # these; while the room has the call it refuses the TV's requests addressed to any other host (not one a listed server redirects
    # there: the route sees a request's first address only) and ends the join when the page goes to one
    # (a server's redirect loads that one page first); empty until named.
    element_call_domains: List[str] = field(default_factory=list)
    element_call_credentials_path: str = ""  # /etc/croom/element-call-credentials.json on a room device: the room's Matrix account
    # A guest the call's page registers on the homeserver, under the room's name, where the room's account is not on that homeserver (or
    # the room has none), once a person accepted the server's licence agreement at the table (spec 2026-12-08 Element Call, section 12)
    element_call_guest: bool = False
    dialogs: DialogsConfig = field(default_factory=DialogsConfig)
    controls: ControlsConfig = field(default_factory=ControlsConfig)

    def __post_init__(self):
        # Read as the dialog settings are: a bare word is one platform (not its letters), and `platforms: no`, which YAML reads as False, is the defaults
        # with a warning and not a TypeError that stops the meeting service, and with it the agent.
        self.platforms = _listed(self.platforms, DEFAULT_PLATFORMS, "meeting.platforms")
        self.display_name = without_placeholder(self.display_name)   # a name of only spaces is the room's name
        self.jitsi_domains = _jitsi_domains(_listed(self.jitsi_domains, [], "meeting.jitsi_domains"))
        self.bigbluebutton_domains = _jitsi_domains(_listed(self.bigbluebutton_domains, [], "meeting.bigbluebutton_domains"),
                                                    "meeting.bigbluebutton_domains")
        self.lasuite_meet_domains = _jitsi_domains(_listed(self.lasuite_meet_domains, [], "meeting.lasuite_meet_domains"),
                                                   "meeting.lasuite_meet_domains")
        self.nextcloud_talk_domains = _jitsi_domains(_listed(self.nextcloud_talk_domains, [], "meeting.nextcloud_talk_domains"),
                                                     "meeting.nextcloud_talk_domains")
        self.element_call_domains = _jitsi_domains(_listed(self.element_call_domains, [], "meeting.element_call_domains"),
                                                   "meeting.element_call_domains")
        self.element_call_guest = _flag(self.element_call_guest, False, "meeting.element_call_guest")
        self.dialogs = _section(DialogsConfig, self.dialogs, "meeting.dialogs")
        self.controls = _section(ControlsConfig, self.controls, "meeting.controls")


@dataclass
class CalendarConfig:
    """Calendar integration configuration."""
    providers: List[str] = field(default_factory=lambda: ["google", "microsoft"])
    sync_interval_seconds: int = 15   # a meeting the room is added to in Google shows within this
    google_credentials_path: str = ""
    google_calendar_id: str = ""  # the room's calendar address, e.g. c_18...@resource.calendar.google.com
    booking_start: str = "08:00"  # the first start time the door sign and the room page offer for a booking (spec 2026-10-25)
    booking_end: str = "18:00"    # and the time a booking made there ends by
    # A Microsoft 365 room mailbox, read through Microsoft Graph as an application (spec 2026-11-29): the tenant and the app registration's
    # ids, the room mailbox's address, and the file that holds the client secret (/etc/croom/microsoft-credentials.json on a room device:
    # the secret itself is never in this file)
    microsoft_tenant_id: str = ""
    microsoft_client_id: str = ""
    microsoft_room_mailbox: str = ""
    microsoft_credentials_path: str = ""
    # A calendar on the organization's own CalDAV server (spec 2026-12-07 CalDAV): the calendar's address or the server's (https://),
    # the room's user name there, and the file that holds its password (/etc/croom/caldav-credentials.json on a room device)
    caldav_url: str = ""
    caldav_username: str = ""
    caldav_credentials_path: str = ""

    def __post_init__(self):
        # Every room's config.yaml has the old default, 60, written out (the installer and Settings write the whole section). Read
        # unedited, it is the new default (the file is not written): an update alone moves the room to 15.
        if self.sync_interval_seconds == 60:
            self.sync_interval_seconds = 15


@dataclass
class AIConfig:
    """AI features configuration."""
    enabled: bool = True
    backend: str = "auto"  # 'hailo', 'coral', 'nvidia', 'cpu', 'auto'

    # Feature toggles
    person_detection: bool = True
    noise_reduction: bool = True
    echo_cancellation: bool = True
    auto_framing: bool = True
    occupancy_counting: bool = True
    speaker_detection: bool = False  # Requires accelerator
    hand_raise_detection: bool = False  # Requires accelerator

    # Privacy
    privacy_mode: bool = False  # Disables all AI when True


@dataclass
class NotesConfig:
    """Meeting notes (spec 2026-11-30 AI in the room, sections 7.3 and 7.4): the speech service and the language model the
    organization names, each a kind, an address and a model's name, set up and checked in Settings, AI & dashboard (Check), and the
    Jitsi Meet servers whose calls a room may take notes of (croom.notes.room). The room ships no address and no model: both are typed. The keys are
    in credentials_path (/etc/croom/notes-credentials.json on a room device), never in this file. Not the first prototype's `ai`
    section, which room configs still carry."""
    enabled: bool = False
    speech_kind: str = "openai_compatible"
    speech_address: str = ""        # such as http://speech.example.lan:8000/v1: the room adds /audio/transcriptions
    speech_model: str = ""
    text_kind: str = "openai_compatible"   # or "anthropic"
    text_address: str = ""          # such as http://llm.example.lan:11434/v1 (the room adds /chat/completions), or Anthropic's address
    text_model: str = ""
    language: str = "any"           # the meetings' language as the speech service names it (en, fr, ...), or "any"
    allow_outside: bool = False     # Allow services outside this network: an address outside it is refused until this is on
    keep_hours: int = 24            # Keep notes for (hours), 1 to 168
    keep_words: bool = True         # Keep the words with the notes
    credentials_path: str = ""
    # Phase 3: the Jitsi Meet servers the organization runs, whose calls a room may take notes of. Each must also be on
    # meeting.jitsi_domains (which says only which servers a room may join); empty, notes are never offered in a call.
    jitsi_servers: List[str] = field(default_factory=list)
    # Phase 4: the silence cut out of each piece on the room computer before it is sent (croom.notes.silence)
    cut_silence: bool = True
    # 2026-12-08 (spec notes from Jitsi's transcription): in a call on one of jitsi_servers whose own transcription is running, take
    # the server's lines instead of recording the call (croom.notes.lines). Off: the call is recorded, as phase 3 does.
    jitsi_transcripts: bool = False
    # Phase 4: the notes also mailed to the organizer of the booking under way, when the person at the table ticks it (croom.notes.mail).
    # The relay's password is the key file's mail_password, never in this file.
    mail_enabled: bool = False
    mail_host: str = ""             # the relay: a host name or an address, no scheme
    mail_port: int = 587
    mail_security: str = "starttls"  # "starttls" (required and verified), "tls" (from the first byte), "none" (on this network only)
    mail_user: str = ""             # blank: no sign-in
    mail_from: str = ""             # the sender's address
    # 2026-12-08: the time each request to the language model is given, and Check's hour-long text (croom.notes.check); the speech
    # service keeps 180 seconds a piece. Long enough for a model on a processor with no graphics card to read an hour's words.
    text_timeout_seconds: int = 1200
    # 2026-12-08: the notes also sent to one destination the organization names, ticked for each meeting at the table
    # (croom.notes.destination, spec 2026-12-08 notes to your tools). Its password or secret is the key file's send_secret, never here.
    send_kind: str = "off"          # "off", "webdav" (a WebDAV folder, Nextcloud) or "webhook" (signed by Standard Webhooks)
    send_address: str = ""          # the folder's or the webhook's http(s):// address
    send_user: str = ""             # WebDAV only: anonymous for a file drop (the default there), the account's name otherwise
    send_name: str = ""             # what the table calls it, up to 60 characters

    def __post_init__(self):
        limit = self.text_timeout_seconds
        if isinstance(limit, str) and limit.strip().isdigit():
            limit = int(limit)
        if isinstance(limit, bool) or not isinstance(limit, int) or not 60 <= limit <= 3600:
            logger.warning(f"notes.text_timeout_seconds should be a whole number of seconds from 60 to 3600, not {limit!r}: using 1200")
            limit = 1200
        self.text_timeout_seconds = limit
        self.jitsi_servers = _jitsi_domains(_listed(self.jitsi_servers, [], "notes.jitsi_servers"), "notes.jitsi_servers")
        self.cut_silence = _flag(self.cut_silence, True, "notes.cut_silence")
        self.jitsi_transcripts = _flag(self.jitsi_transcripts, False, "notes.jitsi_transcripts")
        self.mail_enabled = _flag(self.mail_enabled, False, "notes.mail_enabled")
        try:
            port = int(self.mail_port)
        except (TypeError, ValueError):
            port = 0
        if not 1 <= port <= 65535:
            logger.warning(f"notes.mail_port should be a port from 1 to 65535, not {self.mail_port!r}: using 587")
            port = 587
        self.mail_port = port
        if self.mail_security not in ("starttls", "tls", "none"):
            logger.warning(f"notes.mail_security should be starttls, tls or none, not {self.mail_security!r}: using starttls")
            self.mail_security = "starttls"
        for name in ("mail_host", "mail_user", "mail_from"):
            value = getattr(self, name)
            setattr(self, name, value.strip() if isinstance(value, str) else "")
        if self.send_kind not in ("off", "webdav", "webhook"):
            logger.warning(f"notes.send_kind should be off, webdav or webhook, not {self.send_kind!r}: using off")
            self.send_kind = "off"
        for name in ("send_address", "send_user"):
            value = getattr(self, name)
            setattr(self, name, value.strip() if isinstance(value, str) else "")
        name = self.send_name if isinstance(self.send_name, str) else ""
        self.send_name = " ".join("".join(ch for ch in name if ord(ch) >= 32 and ord(ch) != 127).split())[:60]


@dataclass
class BuildingConfig:
    """The room's state for building systems over MQTT (spec 2026-12-07 building systems): off until switched on, and nothing is sent
    until then. The broker's password is in credentials_path (/etc/croom/mqtt-credentials.json on a room device), never in this file."""
    enabled: bool = False
    broker_host: str = ""           # a host name or an address, no scheme
    broker_port: int = 8883
    security: str = "tls"           # "tls" (verified), or "none" (only for a broker on this network)
    user: str = ""                  # blank: no sign-in
    credentials_path: str = ""
    discovery_prefix: str = "homeassistant"
    send_title: bool = False        # the next booking's title: off, so that no title leaves the room unless chosen

    def __post_init__(self):
        self.enabled = _flag(self.enabled, False, "building.enabled")
        self.send_title = _flag(self.send_title, False, "building.send_title")
        try:
            port = int(self.broker_port)
        except (TypeError, ValueError):
            port = 0
        if not 1 <= port <= 65535:
            logger.warning(f"building.broker_port should be a port from 1 to 65535, not {self.broker_port!r}: using 8883")
            port = 8883
        self.broker_port = port
        if self.security not in ("tls", "none"):
            logger.warning(f"building.security should be tls or none, not {self.security!r}: using tls")
            self.security = "tls"
        for name in ("broker_host", "user", "credentials_path", "discovery_prefix"):
            value = getattr(self, name)
            setattr(self, name, value.strip() if isinstance(value, str) else "")
        self.discovery_prefix = self.discovery_prefix.strip("/") or "homeassistant"


@dataclass
class HelpdeskConfig:
    """Report a problem from the table (spec 2026-12-08 report a problem): off until switched on. A person at the table presses Report
    a problem, and the room opens a ticket in the organization's own helpdesk (GLPI, Zammad), mails it, or posts it to a webhook, with
    the room's state attached (croom.report). The key (GLPI's remote access key and App-Token, Zammad's token, the webhook's bearer
    token or the mail relay's password) is in credentials_path (/etc/croom/helpdesk-credentials.json on a room device), never in this
    file. The room reads these settings each time it sends, so a change applies at once."""
    enabled: bool = False
    kind: str = "glpi"              # "glpi", "zammad", "mail" or "webhook"
    url: str = ""                   # GLPI's apirest.php address, Zammad's address, or the webhook
    allow_outside: bool = False     # Allow services outside this network: a helpdesk outside it is refused until this is on
    glpi_urgency: int = 3           # 1 (very low) to 5 (very high)
    glpi_category: int = 0          # a GLPI ITIL category's id; 0 is none
    zammad_group: str = "Users"
    mail_to: str = ""               # the helpdesk's address
    mail_host: str = ""             # the relay: a host name or an address, no scheme
    mail_port: int = 587
    mail_security: str = "starttls"  # "starttls" (required and verified), "tls" (from the first byte), "none" (on this network only)
    mail_user: str = ""             # blank: no sign-in
    mail_from: str = ""             # the sender's address
    asset_tag: str = ""             # the room computer's asset tag (Snipe-IT's, or any asset register's): it goes in every report
    credentials_path: str = ""

    KINDS = ("glpi", "zammad", "mail", "webhook")

    def __post_init__(self):
        self.enabled = _flag(self.enabled, False, "helpdesk.enabled")
        self.allow_outside = _flag(self.allow_outside, False, "helpdesk.allow_outside")
        if self.kind not in self.KINDS:
            logger.warning(f"helpdesk.kind should be glpi, zammad, mail or webhook, not {self.kind!r}: using glpi")
            self.kind = "glpi"
        for name, low, high, default in (("glpi_urgency", 1, 5, 3), ("glpi_category", 0, 2 ** 31 - 1, 0), ("mail_port", 1, 65535, 587)):
            value = getattr(self, name)
            try:
                number = int(value) if not isinstance(value, bool) else None
            except (TypeError, ValueError):
                number = None
            if number is None or not low <= number <= high:
                logger.warning(f"helpdesk.{name} should be a whole number from {low} to {high}, not {value!r}: using {default}")
                number = default
            setattr(self, name, number)
        if self.mail_security not in ("starttls", "tls", "none"):
            logger.warning(f"helpdesk.mail_security should be starttls, tls or none, not {self.mail_security!r}: using starttls")
            self.mail_security = "starttls"
        for name in ("url", "zammad_group", "mail_to", "mail_host", "mail_user", "mail_from", "asset_tag", "credentials_path"):
            value = getattr(self, name)
            setattr(self, name, value.strip() if isinstance(value, str) else "")
        self.zammad_group = self.zammad_group or "Users"


@dataclass
class AudioConfig:
    """Audio configuration."""
    backend: str = "auto"  # 'pulseaudio', 'pipewire', 'auto'
    input_device: str = "auto"
    output_device: str = "auto"
    noise_reduction_level: str = "medium"  # 'off', 'light', 'medium', 'aggressive'
    echo_cancellation: bool = True


@dataclass
class VideoConfig:
    """Video configuration."""
    backend: str = "auto"  # 'v4l2', 'picamera', 'auto'
    device: str = "auto"
    resolution: str = "1080p"
    framerate: int = 30
    ptz_travel_seconds: float = 8.0  # how long the camera is driven to reach an end stop when homing


@dataclass
class DisplayConfig:
    """Display configuration."""
    backend: str = "auto"  # 'hdmi_cec', 'ddc', 'none', 'auto'
    power_on_boot: bool = True
    power_off_shutdown: bool = True
    touch_enabled: bool = True


@dataclass
class TvConfig:
    """The room's TV; a selection saved from the table overrides these defaults."""
    enabled: bool = False
    brand: str = "lg"
    host: str = ""          # the TV's address; Find TVs on the table fills it
    mac: str = ""           # for Wake-on-LAN (Mobile TV On must be enabled on the TV)
    pi_input: str = "HDMI_1"   # the input the room Pi is on
    laptop_input: str = ""     # the input a laptop at the table is on (spec 2026-10-27); empty: Laptop mode leaves the TV alone
    keep_on: bool = True    # wake the TV at start, before a join, and after an unexpected off


@dataclass
class LaptopConfig:
    """The room's MeetUp lent to a laptop at the table through an ATEN US234, whose remote button a relay on a GPIO pin presses
    (spec 2026-10-27). Off unless a room has the switch."""
    enabled: bool = False
    gpio_pin: int = 17              # BCM numbering: header pin 11
    active_low: bool = False        # true for a relay or optocoupler board that switches on when the pin goes low
    press_ms: int = 200             # how long the button is held
    usb_id: str = "046d:0866"       # the MeetUp, as lsusb shows it
    switch_wait_s: float = 10.0     # how long a press is given to move the MeetUp


@dataclass
class DashboardConfig:
    """Management dashboard connection configuration."""
    enabled: bool = True
    url: str = ""
    enrollment_token: str = ""
    heartbeat_interval_seconds: int = 30
    metrics_interval_seconds: int = 60


@dataclass
class ControlConfig:
    """Room control page served by the agent on the local network."""
    enabled: bool = True
    host: str = "0.0.0.0"
    port: int = 8080
    # The same pages over HTTPS, with a certificate from the room's own authority (spec 2026-11-29); 0 turns HTTPS off. A version from
    # before HTTPS does not know this line and reads a config that has it as no config at all: take it out before switching back.
    https_port: int = 8443
    screensaver: str = "info"  # what the TV shows when idle until someone picks another style on the room page
    camera_presets: List[str] = field(default_factory=lambda: ["Wide", "Table", "Whiteboard"])  # the three slot names
    camera_auto_framing: str = "off"    # Auto framing (devices/autoframe.py): "off", "call_start" or "dynamic"
    door_sign_camera_password: str = ""  # the door signs' camera login for UniFi Protect (user "camera"); blank: no camera
    release_empty_minutes: int = 0      # a booking nobody came to is ended after this many empty minutes (needs occupancy); 0: never
    occupancy: bool = False             # Occupancy (devices/occupancy.py): the people in the room counted from the camera; off until chosen
    door_sign_camera_sound: bool = False  # the door signs' microphone with their picture; off until someone chooses it (consent)
    door_sign_camera_people: bool = False  # the door signs tell UniFi Protect when someone is in their picture; off until chosen


@dataclass
class UpdateConfig:
    """Update configuration."""
    auto_check: bool = True
    auto_install: bool = False  # Require manual admin approval
    check_interval_hours: int = 24
    channel: str = "stable"  # 'stable', 'beta', 'nightly'


@dataclass
class SecurityConfig:
    """Security configuration."""
    admin_pin: str = ""  # For local UI access
    ssh_enabled: bool = True
    require_encryption: bool = True


@dataclass
class Config:
    """Main configuration class."""
    version: int = 2
    room: RoomConfig = field(default_factory=RoomConfig)
    meeting: MeetingConfig = field(default_factory=MeetingConfig)
    calendar: CalendarConfig = field(default_factory=CalendarConfig)
    ai: AIConfig = field(default_factory=AIConfig)
    notes: NotesConfig = field(default_factory=NotesConfig)
    building: BuildingConfig = field(default_factory=BuildingConfig)   # building systems over MQTT (spec 2026-12-07)
    helpdesk: HelpdeskConfig = field(default_factory=HelpdeskConfig)   # report a problem from the table (spec 2026-12-08)
    audio: AudioConfig = field(default_factory=AudioConfig)
    video: VideoConfig = field(default_factory=VideoConfig)
    display: DisplayConfig = field(default_factory=DisplayConfig)
    tv: TvConfig = field(default_factory=TvConfig)
    laptop: LaptopConfig = field(default_factory=LaptopConfig)
    dashboard: DashboardConfig = field(default_factory=DashboardConfig)
    control: ControlConfig = field(default_factory=ControlConfig)
    updates: UpdateConfig = field(default_factory=UpdateConfig)
    security: SecurityConfig = field(default_factory=SecurityConfig)

    # Platform override (usually auto-detected)
    platform_type: str = "auto"  # 'rpi5', 'rpi4', 'pc', 'auto'

    # Directory for runtime state such as the dashboard enrollment file.
    # Empty means: /var/lib/croom when writable, otherwise $XDG_DATA_HOME/croom.
    data_dir: str = ""

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Config":
        """Create Config from dictionary."""
        config = cls()

        if "version" in data:
            config.version = data["version"]

        if "platform_type" in data:
            config.platform_type = data["platform_type"]
        if "data_dir" in data:
            config.data_dir = data["data_dir"]

        # A section with nothing under it (`meeting:` with its lines deleted loads as None) is that section's defaults, with nothing said about it: it
        # used to be a TypeError, which load_config answers by setting the whole file aside. A section with a key it does not know still is one.
        for name, section in (("room", RoomConfig), ("meeting", MeetingConfig), ("calendar", CalendarConfig), ("ai", AIConfig), ("notes", NotesConfig), ("audio", AudioConfig),
                              ("video", VideoConfig), ("display", DisplayConfig), ("tv", TvConfig), ("laptop", LaptopConfig), ("dashboard", DashboardConfig),
                              ("control", ControlConfig), ("updates", UpdateConfig), ("security", SecurityConfig)):
            if data.get(name) is not None:
                setattr(config, name, section(**data[name]))
        if data.get("building") is not None:      # building systems over MQTT (spec 2026-12-07)
            config.building = BuildingConfig(**data["building"])
        if data.get("helpdesk") is not None:      # report a problem from the table (spec 2026-12-08)
            config.helpdesk = HelpdeskConfig(**data["helpdesk"])

        return config

    def to_dict(self) -> Dict[str, Any]:
        """Convert Config to dictionary."""
        return {
            "version": self.version,
            "platform_type": self.platform_type,
            "data_dir": self.data_dir,
            "room": {
                "name": self.room.name,
                "location": self.room.location,
                "timezone": self.room.timezone,
                "company": self.room.company,
            },
            "meeting": {
                "platforms": self.meeting.platforms,
                "default_platform": self.meeting.default_platform,
                "join_early_minutes": self.meeting.join_early_minutes,
                "auto_leave": self.meeting.auto_leave,
                "camera_default_on": self.meeting.camera_default_on,
                "mic_default_on": self.meeting.mic_default_on,
                "display_name": self.meeting.display_name,
                "zoom_credentials_path": self.meeting.zoom_credentials_path,
                "teams_credentials_path": self.meeting.teams_credentials_path,
                "google_profile_dir": self.meeting.google_profile_dir,
                "jitsi_domains": list(self.meeting.jitsi_domains),
                "jitsi_credentials_path": self.meeting.jitsi_credentials_path,
                "bigbluebutton_domains": list(self.meeting.bigbluebutton_domains),
                "lasuite_meet_domains": list(self.meeting.lasuite_meet_domains),
                "nextcloud_talk_domains": list(self.meeting.nextcloud_talk_domains),
                "element_call_domains": list(self.meeting.element_call_domains),
                "element_call_credentials_path": self.meeting.element_call_credentials_path,
                "element_call_guest": self.meeting.element_call_guest,
                "kiosk": self.meeting.kiosk,
                "meet_api_domain": self.meeting.meet_api_domain,
                "dialogs": {"acknowledge": list(self.meeting.dialogs.acknowledge), "ask_everything": self.meeting.dialogs.ask_everything},
                "controls": {"reactions": list(self.meeting.controls.reactions)},
            },
            "calendar": {
                "providers": self.calendar.providers,
                "sync_interval_seconds": self.calendar.sync_interval_seconds,
                "google_credentials_path": self.calendar.google_credentials_path,
                "google_calendar_id": self.calendar.google_calendar_id,
                "microsoft_tenant_id": self.calendar.microsoft_tenant_id,
                "microsoft_client_id": self.calendar.microsoft_client_id,
                "microsoft_room_mailbox": self.calendar.microsoft_room_mailbox,
                "microsoft_credentials_path": self.calendar.microsoft_credentials_path,
                "caldav_url": self.calendar.caldav_url,
                "caldav_username": self.calendar.caldav_username,
                "caldav_credentials_path": self.calendar.caldav_credentials_path,
            },
            "ai": {
                "enabled": self.ai.enabled,
                "backend": self.ai.backend,
                "person_detection": self.ai.person_detection,
                "noise_reduction": self.ai.noise_reduction,
                "echo_cancellation": self.ai.echo_cancellation,
                "auto_framing": self.ai.auto_framing,
                "occupancy_counting": self.ai.occupancy_counting,
                "speaker_detection": self.ai.speaker_detection,
                "hand_raise_detection": self.ai.hand_raise_detection,
                "privacy_mode": self.ai.privacy_mode,
            },
            "notes": {
                "enabled": self.notes.enabled,
                "speech_kind": self.notes.speech_kind,
                "speech_address": self.notes.speech_address,
                "speech_model": self.notes.speech_model,
                "text_kind": self.notes.text_kind,
                "text_address": self.notes.text_address,
                "text_model": self.notes.text_model,
                "language": self.notes.language,
                "allow_outside": self.notes.allow_outside,
                "keep_hours": self.notes.keep_hours,
                "keep_words": self.notes.keep_words,
                "credentials_path": self.notes.credentials_path,
                "jitsi_servers": list(self.notes.jitsi_servers),
            },
            "building": {
                "enabled": self.building.enabled,
                "broker_host": self.building.broker_host,
                "broker_port": self.building.broker_port,
                "security": self.building.security,
                "user": self.building.user,
                "credentials_path": self.building.credentials_path,
                "discovery_prefix": self.building.discovery_prefix,
                "send_title": self.building.send_title,
            },
            "helpdesk": {
                "enabled": self.helpdesk.enabled,
                "kind": self.helpdesk.kind,
                "url": self.helpdesk.url,
                "allow_outside": self.helpdesk.allow_outside,
                "glpi_urgency": self.helpdesk.glpi_urgency,
                "glpi_category": self.helpdesk.glpi_category,
                "zammad_group": self.helpdesk.zammad_group,
                "mail_to": self.helpdesk.mail_to,
                "mail_host": self.helpdesk.mail_host,
                "mail_port": self.helpdesk.mail_port,
                "mail_security": self.helpdesk.mail_security,
                "mail_user": self.helpdesk.mail_user,
                "mail_from": self.helpdesk.mail_from,
                "asset_tag": self.helpdesk.asset_tag,
                "credentials_path": self.helpdesk.credentials_path,
            },
            "audio": {
                "backend": self.audio.backend,
                "input_device": self.audio.input_device,
                "output_device": self.audio.output_device,
                "noise_reduction_level": self.audio.noise_reduction_level,
                "echo_cancellation": self.audio.echo_cancellation,
            },
            "video": {
                "backend": self.video.backend,
                "device": self.video.device,
                "resolution": self.video.resolution,
                "framerate": self.video.framerate,
                "ptz_travel_seconds": self.video.ptz_travel_seconds,
            },
            "display": {
                "backend": self.display.backend,
                "power_on_boot": self.display.power_on_boot,
                "power_off_shutdown": self.display.power_off_shutdown,
                "touch_enabled": self.display.touch_enabled,
            },
            "tv": {
                "enabled": self.tv.enabled,
                "brand": self.tv.brand,
                "host": self.tv.host,
                "mac": self.tv.mac,
                "pi_input": self.tv.pi_input,
                "laptop_input": self.tv.laptop_input,
                "keep_on": self.tv.keep_on,
            },
            "laptop": {
                "enabled": self.laptop.enabled,
                "gpio_pin": self.laptop.gpio_pin,
                "active_low": self.laptop.active_low,
                "press_ms": self.laptop.press_ms,
                "usb_id": self.laptop.usb_id,
                "switch_wait_s": self.laptop.switch_wait_s,
            },
            "dashboard": {
                "enabled": self.dashboard.enabled,
                "url": self.dashboard.url,
                "heartbeat_interval_seconds": self.dashboard.heartbeat_interval_seconds,
                "metrics_interval_seconds": self.dashboard.metrics_interval_seconds,
            },
            "control": {
                "enabled": self.control.enabled,
                "host": self.control.host,
                "port": self.control.port,
                "https_port": self.control.https_port,
                "screensaver": self.control.screensaver,
                "camera_presets": list(self.control.camera_presets),
                "camera_auto_framing": self.control.camera_auto_framing,
                "occupancy": self.control.occupancy,
                "release_empty_minutes": self.control.release_empty_minutes,
                "door_sign_camera_password": self.control.door_sign_camera_password,
                "door_sign_camera_sound": self.control.door_sign_camera_sound,
                "door_sign_camera_people": self.control.door_sign_camera_people,
            },
            "updates": {
                "auto_check": self.updates.auto_check,
                "auto_install": self.updates.auto_install,
                "check_interval_hours": self.updates.check_interval_hours,
                "channel": self.updates.channel,
            },
            "security": {
                "ssh_enabled": self.security.ssh_enabled,
                "require_encryption": self.security.require_encryption,
            },
        }

    def resolve_data_dir(self) -> Path:
        """
        Directory for runtime state files (spec section 4.5).

        Order: data_dir when set (created if missing); otherwise /var/lib/croom
        when it exists and is writable; otherwise $XDG_DATA_HOME/croom, which
        defaults to ~/.local/share/croom (created if missing).
        """
        if self.data_dir:
            path = Path(self.data_dir).expanduser()
        elif _writable_dir(SYSTEM_DATA_DIR):
            return SYSTEM_DATA_DIR
        else:
            xdg_home = os.environ.get("XDG_DATA_HOME") or os.path.join(
                os.path.expanduser("~"), ".local", "share"
            )
            path = Path(xdg_home) / "croom"
        path.mkdir(parents=True, exist_ok=True)
        return path

    def save(self, path: Optional[str] = None):
        """Save configuration to file."""
        if path is None:
            path = CONFIG_PATHS[0]

        # Ensure directory exists
        Path(path).parent.mkdir(parents=True, exist_ok=True)

        with open(path, "w") as f:
            yaml.dump(self.to_dict(), f, default_flow_style=False)


def load_config(path: Optional[str] = None) -> Config:
    """
    Load configuration from file.

    Args:
        path: Path to config file. If None, searches default locations.

    Returns:
        Config object with loaded or default settings.
    """
    if path is not None:
        paths_to_try = [path]
    else:
        paths_to_try = CONFIG_PATHS

    for config_path in paths_to_try:
        if os.path.exists(config_path):
            try:
                with open(config_path) as f:
                    data = yaml.safe_load(f)
                    if data:
                        return Config.from_dict(data)
            except Exception as e:
                print(f"Warning: Failed to load config from {config_path}: {e}")

    # Return default config
    return Config()


def get_config_path() -> Optional[str]:
    """Get the path to the active config file."""
    for path in CONFIG_PATHS:
        if os.path.exists(path):
            return path
    return None
