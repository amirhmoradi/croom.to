"""
The settings schema (spec 2026-10-29, section 4): every setting of `config.yaml` that the Settings pages edit, with its label, its page,
its kind, the values it takes, and whether the room applies it at once (live) or after the room software restarts.

`validate(path, value)` turns what a page sent into what is written, or raises SettingError in words for the person at the screen.
`check_config(data, current)` checks a whole config as the root helper writes it: every setting the schema knows is checked where the
config has it, and the settings that would lock Settings out of the room (the room page turned off, or moved to another port or
address) are refused, since no page offers them.

One setting is the machine's own and not a line of the file (`system`): the room computer's time zone, which the pages read from the
system and set through the root helper (croom.settings.zone).

The kinds: text, number, switch, choice, list, time, secret (shown as set or not, never read back), credential (a key file's path,
which the credential pages set), signin (the Google profile folder: the Meetings page shows the sign-in, and offers the room's folder
when there is none) and single (a list of which the room uses the first: the page offers one choice, and a list of that one is written;
the room's calendar is one).

A setting with `when` is shown only while another setting of its page has a given value (the Microsoft 365 settings while the calendar
is Microsoft 365); it is checked and written like any other.
"""

import math
import re
import zoneinfo
from dataclasses import dataclass
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple, Union

from croom.core.config import LANGUAGES, UNSUPPORTED_PLATFORMS
from croom.notes import network as notes_network
from croom.notes.providers import SPEECH as SPEECH_KINDS
from croom.notes.providers import TEXT as TEXT_KINDS

KINDS = ("text", "number", "switch", "choice", "list", "time", "secret", "credential", "signin", "single")
PAGES = ("room", "calendar", "meetings", "devices", "laptop", "ai")

CONTROL_DEFAULTS = {"enabled": True, "host": "0.0.0.0", "port": 8080}   # ControlConfig's own, for a config that says nothing
CONTROL_OFF = "The room page can't be turned off from Settings: Settings is on it"
CONTROL_MOVED = "The room page's {what} can't be changed from Settings: the room would not be found at its address"

Choices = Union[Sequence[Tuple[str, str]], Callable[[], Sequence[Tuple[str, str]]]]


class SettingError(ValueError):
    """A value a setting does not take, in words for the person at the screen. `errors` maps each setting's path to its words when a
    whole config is checked."""

    def __init__(self, words: str, errors: Optional[Dict[str, str]] = None):
        super().__init__(words)
        self.errors = dict(errors or {})


@dataclass(frozen=True)
class Setting:
    """One setting of config.yaml. `path` is its place in the file ("room.name"); `choices` are (value, label) pairs, or a function that
    gives them (the time zones); `range` is (lowest, highest) for a number; `live` is True when the room applies it at once."""
    path: str
    label: str
    page: str
    kind: str
    choices: Optional[Choices] = None
    range: Optional[Tuple[float, float]] = None
    live: bool = False
    help: str = ""
    integer: bool = False          # a number that is whole
    step: Optional[float] = None   # a number's or a time's step (a time's in minutes)
    max_length: int = 120          # text, a secret, each item of a list
    required: bool = False         # text that may not be blank; a list that may not be empty
    max_items: int = 20            # a list
    pattern: Optional[str] = None  # text that must match it whole (blank is allowed unless required)
    pattern_words: str = ""        # what the pattern asks for, in words
    free: bool = False             # a choice that takes any one line of text: the room's devices, offered as they are found (see devices.py)
    # (path, value): shown only while that setting of the same page has that value; (path, (value, value)): one of those values
    when: Optional[Tuple[str, Any]] = None
    kept: Sequence[Tuple[str, str]] = ()     # a list's (value, label) pairs that are not offered, and are kept where the file has them
    system: bool = False                     # the machine's own, not config.yaml's: read from the system and set by the root helper
    group: str = ""                          # a group of its page (GROUPS), drawn under its own heading

    def options(self) -> List[Tuple[str, str]]:
        choices = self.choices() if callable(self.choices) else self.choices
        return [(str(value), str(label)) for value, label in (choices or ())]

    def describe(self) -> Dict[str, Any]:
        """The setting as the page's form draws it."""
        entry: Dict[str, Any] = {"path": self.path, "label": self.label, "kind": self.kind, "live": self.live, "help": self.help}
        if self.choices is not None:
            entry["choices"] = [{"value": value, "label": label} for value, label in self.options()]
        if self.range is not None:
            entry["min"], entry["max"] = self.range
        if self.kind == "number":
            entry["integer"] = self.integer
        if self.step is not None:
            entry["step"] = self.step
        if self.kind in ("text", "secret", "list"):
            entry["max_length"] = self.max_length
        if self.kind == "list":
            entry["max_items"] = self.max_items
        if self.kept:
            entry["kept"] = [{"value": value, "label": label} for value, label in self.kept]
        if self.required:
            entry["required"] = True
        if self.free:
            entry["free"] = True
        if self.when is not None:
            path, value = self.when
            entry["when"] = {"path": path, "value": value} if isinstance(value, str) else {"path": path, "values": list(value)}
        if self.group:
            title, words = GROUPS[self.group]
            entry["group"] = {"key": self.group, "title": title, "words": words}
        return entry


def time_zones() -> List[Tuple[str, str]]:
    """The system's time zones, sorted: what the Room page offers."""
    return [(name, name.replace("_", " ")) for name in sorted(zoneinfo.available_timezones())]


# What the room joins, and so what the Meetings page offers. Jitsi Meet is joined on the servers the page names below it; Microsoft
# Teams needs the organization's Azure Communication Services key and Microsoft's calling library, both given below (spec 2026-11-29 Teams)
PLATFORMS = (("zoom", "Zoom"), ("google_meet", "Google Meet"), ("jitsi", "Jitsi Meet"), ("teams", "Microsoft Teams"),
             ("bigbluebutton", "BigBlueButton"),   # on the servers the page names below it (spec 2026-12-07)
             ("lasuite_meet", "La Suite Meet"),    # likewise (spec 2026-12-08)
             ("nextcloud_talk", "Nextcloud Talk"),   # likewise (spec 2026-12-08 Nextcloud Talk)
             ("element_call", "Element Call"))     # likewise, with the room's Matrix account below (spec 2026-12-08 Element Call)
# What a config written by hand may also name (croom.core.config.UNSUPPORTED_PLATFORMS): kept as it is, and shown on the page only
# where the file has it, so that it can be taken off
OLD_PLATFORMS = (("webex", "Webex (not supported)"),)
assert tuple(value for value, _ in OLD_PLATFORMS) == UNSUPPORTED_PLATFORMS
AUTO_FRAMING = (("off", "Off"), ("call_start", "At the start of calls"), ("dynamic", "Throughout calls"),
                ("track", "Throughout calls, following people (AI HAT)"))   # as RightSight's modes
AUTOMATIC = (("auto", "Automatic"),)   # the devices' choice before the room's own are added (croom.settings.devices)
URL = r"https?://[^\s/$.?#][^\s]*"
NO_SPACES = r"\S+"
# The room's calendar (spec 2026-11-29). "" is no calendar: the room works with pasted links only.
CALENDARS = (("google", "Google Calendar"), ("microsoft", "Microsoft 365"), ("caldav", "Your own server (CalDAV)"), ("", "No calendar"))
GOOGLE, MICROSOFT = ("calendar.providers", "google"), ("calendar.providers", "microsoft")
CALDAV = ("calendar.providers", "caldav")   # a calendar on the organization's own server (spec 2026-12-07 CalDAV)
BOOKABLE = ("calendar.providers", ("google", "microsoft", "caldav"))   # the calendars the room's screens can book in
HTTPS_URL = r"https://[^\s/@?#]+(/\S*)?"   # a CalDAV address: https only (the password goes with every request), no user in it
# A tenant's or an application's ID as Entra shows it (a tenant may also be named by its domain)
GUID = r"[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}"
TENANT = GUID + r"|[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+"
MAILBOX = r"[^\s/@\\?#%]+@[^\s/@\\?#%]+"
# A Jitsi Meet server as the room's list names it (croom.links.jitsi_domain): a host, and its port when it has one
_LABEL = r"[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
JITSI_SERVER = rf"{_LABEL}(\.{_LABEL})*(:[0-9]{{1,5}})?"


# Meeting notes (spec 2026-11-30 AI in the room, sections 7.3, 7.4 and 9): the services, notes of a meeting in the room (phase 2) and
# of a call on a Jitsi Meet server the organization runs (phase 3)
NOTES = "notes"
NOTES_WORDS = ("A person at the room's table screen can take notes of one meeting: one held in the room with no call, or a call on a "
               "Jitsi Meet server your organization runs and names below. The TV and the table say so while the room listens, and in "
               "such a call the room tells the other people in its name and in the chat before it records. The sound goes to the speech service and the words to the language model below, and "
               "to nobody else. The notes are kept encrypted on the room computer, for whoever scanned the code on the table. Verified "
               "against stand-in services only. Talk to your works council, where you have one, before you switch it on.")
GROUPS = {NOTES: ("Meeting notes", NOTES_WORDS)}
# The meetings' language, as speech services name it (ISO 639-1), or any: the service then finds it
NOTES_LANGUAGES = (("any", "Any: the service finds it"), ("en", "English"), ("fr", "French"), ("de", "German"), ("es", "Spanish"),
                   ("pt", "Portuguese"), ("nl", "Dutch"), ("it", "Italian"), ("ja", "Japanese"), ("zh", "Chinese"), ("ar", "Arabic"),
                   ("fa", "Persian"), ("id", "Indonesian"), ("pl", "Polish"), ("sv", "Swedish"), ("da", "Danish"), ("no", "Norwegian"),
                   ("fi", "Finnish"), ("tr", "Turkish"), ("cs", "Czech"), ("el", "Greek"), ("he", "Hebrew"), ("hi", "Hindi"),
                   ("ko", "Korean"), ("ro", "Romanian"), ("hu", "Hungarian"), ("uk", "Ukrainian"), ("ru", "Russian"))
NOTES_ADDRESSES = ("notes.speech_address", "notes.text_address")
# Phase 4: the mail relay (croom.notes.mail)
MAIL_HOST = r"[A-Za-z0-9]([A-Za-z0-9.-]{0,251}[A-Za-z0-9])?|\[?[0-9A-Fa-f:.]+\]?"
MAIL_SECURITY = (("starttls", "STARTTLS, required and verified (usually port 587)"), ("tls", "TLS from the first byte (usually port 465)"),
                 ("none", "No encryption: only for a relay on this network"))
# 2026-12-08: the notes' destination (croom.notes.destination)
SEND_KINDS = (("off", "Nowhere else"), ("webdav", "A WebDAV folder (Nextcloud)"), ("webhook", "A webhook"))
# Building systems over MQTT (spec 2026-12-07, croom.building.publisher): the room's state sent to a broker the organization names
BUILDING = "building"
BUILDING_WORDS = ("When you switch it on, the room publishes a few facts to an MQTT broker your organization names, and Home Assistant "
                  "finds them by its MQTT discovery: whether the room is booked now, whether it is in use, the number of people while "
                  "Count the people in the room is on, and when today's next booking starts. Never a picture, a sound or a person's "
                  "name; the next booking's title only if you allow it below. The room sends, and takes nothing from the broker. "
                  "Verified against a stand-in broker, and once against Mosquitto and Home Assistant in containers. Applies after a "
                  "restart.")
GROUPS[BUILDING] = ("Building systems (MQTT)", BUILDING_WORDS)
BUILDING_SECURITY = (("tls", "TLS, verified (usually port 8883)"), ("none", "No encryption: only for a broker on this network"))
TOPIC_PREFIX = r"[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*"
# Report a problem from the table (spec 2026-12-08, croom.report): a ticket in the organization's own helpdesk, opened by a person at the
# table, with the room's state attached. Read each time the room sends: live
HELPDESK = "helpdesk"
HELPDESK_WORDS = ("When you switch it on, a person at the room's table screen can report a problem from Options, or under a failed join: "
                  "what is wrong, and a note if they want. The room opens a ticket in your organization's helpdesk with its state: its "
                  "name, place and address, its software, what it is doing now, its table screen and door signs, and the problems it "
                  "has noted. Never a picture or a sound, nothing said, shown or named in a meeting, and no line of the room's log. The "
                  "ticket is in English. One report every 10 minutes and 12 a day. Verified against stand-ins for GLPI's and Zammad's "
                  "APIs, a mail relay and a webhook, never with a real helpdesk in a real room.")
GROUPS[HELPDESK] = ("Report a problem", HELPDESK_WORDS)
HELPDESK_KINDS = (("glpi", "GLPI, by its REST API"), ("zammad", "Zammad"), ("mail", "Mail to the helpdesk's address"),
                  ("webhook", "A webhook of your own (JSON)"))
HELPDESK_URL = ("helpdesk.kind", ("glpi", "zammad", "webhook"))
HELPDESK_GLPI, HELPDESK_ZAMMAD, HELPDESK_MAIL = ("helpdesk.kind", "glpi"), ("helpdesk.kind", "zammad"), ("helpdesk.kind", "mail")
ON_NETWORK_HTTP = ("An address on your network may be http://, and what is sent then crosses your network unencrypted; one outside it "
                   "must be https:// and needs Allow services outside this network")


SCHEMA: List[Setting] = [
    # Room
    Setting("room.name", "Name", "room", "text", required=True, max_length=80,
            help="On the door sign, the room page and the TV"),
    Setting("room.location", "Location", "room", "text", max_length=80, help="What people call the place, under the name"),
    Setting("room.company", "Company", "room", "text", max_length=80, help="Beside the logo on the door sign; blank shows the logo alone"),
    # The room computer's own time zone (croom.settings.zone): not a line of config.yaml
    Setting("room.timezone", "Time zone", "room", "choice", choices=time_zones, system=True,
            help="The room computer's own: the times on the TV and the booking hours follow it"),
    # The room's screens' language (spec 2026-11-29 room screens languages): each language named in its own words
    Setting("room.language", "Language", "room", "choice", choices=LANGUAGES,
            help="The words on the door sign, the TV and the table's everyday screens. Settings stays in English"),
    # Calendar: the Google settings while the calendar is Google's, the Microsoft 365 ones while it is Microsoft's (spec 2026-11-29)
    Setting("calendar.providers", "Calendar", "calendar", "single", choices=CALENDARS,
            help="Where the room's bookings are read from, and where Use now, Book room and End now at the room's screens write them. "
                 "A Microsoft 365 room books once its application may write to the room mailbox; until then it shows and joins its "
                 "bookings, and people book it in Outlook"),
    Setting("calendar.google_calendar_id", "Room calendar address", "calendar", "text", max_length=254, pattern=NO_SPACES, when=GOOGLE,
            pattern_words="an address with no spaces", help="The room's calendar, e.g. c_18...@resource.calendar.google.com"),
    Setting("calendar.google_credentials_path", "Google service-account key", "calendar", "credential", max_length=4096, when=GOOGLE),
    Setting("calendar.microsoft_tenant_id", "Directory (tenant) ID", "calendar", "text", max_length=253, pattern=TENANT, when=MICROSOFT,
            pattern_words="the tenant's ID as the app registration's Overview shows it, or its domain",
            help="From the app registration's Overview in the Microsoft Entra admin center"),
    Setting("calendar.microsoft_client_id", "Application (client) ID", "calendar", "text", max_length=36, pattern=GUID, when=MICROSOFT,
            pattern_words="the ID as the app registration's Overview shows it (8-4-4-4-12 letters and digits)"),
    Setting("calendar.microsoft_room_mailbox", "Room mailbox", "calendar", "text", max_length=254, pattern=MAILBOX, when=MICROSOFT,
            pattern_words="the room mailbox's address, such as room@example.com",
            help="The room's own mailbox in Exchange Online: its calendar is the one the room reads"),
    Setting("calendar.microsoft_credentials_path", "Client secret", "calendar", "credential", max_length=4096, when=MICROSOFT),
    Setting("calendar.caldav_url", "Calendar address", "calendar", "text", max_length=2048, pattern=HTTPS_URL, when=CALDAV,
            pattern_words="an https:// address, such as https://cloud.example.org",
            help="The room's calendar's own address, or the server's: the room then finds the account's calendar, when it has one"),
    Setting("calendar.caldav_username", "User name", "calendar", "text", max_length=254, pattern=r"[^:\s][^:]*", when=CALDAV,
            pattern_words="a user name with no colon", help="The room's own account on the calendar server"),
    Setting("calendar.caldav_credentials_path", "Password", "calendar", "credential", max_length=4096, when=CALDAV),
    Setting("calendar.booking_start", "Bookings from", "calendar", "time", step=15, live=True, when=BOOKABLE,
            help="The first start time the door sign and the room page offer"),
    Setting("calendar.booking_end", "Bookings until", "calendar", "time", step=15, live=True, when=BOOKABLE,
            help="The time a booking made there ends by"),
    # Meetings
    Setting("meeting.platforms", "Platforms", "meetings", "list", choices=PLATFORMS, kept=OLD_PLATFORMS, required=True,
            max_items=len(PLATFORMS) + len(OLD_PLATFORMS),
            help="The meetings the room joins. Jitsi Meet needs a server named below, BigBlueButton, La Suite Meet and Nextcloud Talk their servers, Element Call its servers and the room's Matrix account, and Microsoft Teams the Teams key and Microsoft's calling library. It does not join Webex"),
    Setting("meeting.jitsi_domains", "Jitsi Meet servers", "meetings", "list", max_items=8, max_length=259, pattern=JITSI_SERVER,
            pattern_words="a server's name such as meet.example.org, without https:// and without a meeting's name",
            help="Your organization's own Jitsi Meet servers, one a line, with the port if it has one. A link is joined as a Jitsi "
                 "meeting only on one of these, and a link to any other server is never opened"),
    Setting("meeting.bigbluebutton_domains", "BigBlueButton servers", "meetings", "list", max_items=8, max_length=259, pattern=JITSI_SERVER,
            pattern_words="a server's name such as bbb.example.org, without https:// and without a room's address",
            help="Your organization's own BigBlueButton servers, one a line: Greenlight's and the server its meetings run on, with the "
                 "port if one has it. A link is joined as a BigBlueButton meeting only on one of these, and a page of the meeting "
                 "that leaves them ends the join. A Greenlight room is joined only once its owner turns off Allow room to be recorded "
                 "(Greenlight asks each person to agree, and the room does not)"),
    Setting("meeting.lasuite_meet_domains", "La Suite Meet servers", "meetings", "list", max_items=8, max_length=259, pattern=JITSI_SERVER,
            pattern_words="a server's name such as visio.example.org, without https:// and without a meeting's code",
            help="Your organization's own La Suite Meet servers, one a line, with the port if one has it: the host in the call links. "
                 "A link is joined as a La Suite Meet call only on one of these, and a page of the call that leaves them ends the join"),
    Setting("meeting.nextcloud_talk_domains", "Nextcloud Talk servers", "meetings", "list", max_items=8, max_length=259,
            pattern=JITSI_SERVER, pattern_words="a server's name such as cloud.example.org, without https:// and without a conversation's link",
            help="Your organization's own Nextcloud servers whose Talk calls the room joins, one a line, with the port if one has it: the "
                 "host in the conversation links. The room joins as a guest, so only conversations open to guests. A link is joined as a "
                 "Talk call only on one of these, and a page of the call that leaves them ends the join"),
    Setting("meeting.element_call_domains", "Element Call servers", "meetings", "list", max_items=8, max_length=259, pattern=JITSI_SERVER,
            pattern_words="a server's name such as call.example.org, without https:// and without a call's name",
            help="Every server the TV reaches for your organization's Element Call calls, one a line, with the port if one has it: the "
                 "call server, the homeserver its config.json names, the server name it names when that is another host (Element Call's page "
                 "asks it for /.well-known/matrix/client), and the media server (SFU) and its authorization service. A link "
                 "is joined as an Element Call call only on one of these; in the call the room refuses the TV's requests addressed to any other "
                 "server (a listed server can still redirect one there), and ends the join when the call's page goes to one"),
    # The name the room joins calls under (croom.core.config.name_in_meetings): blank, the default, is the room's name
    Setting("meeting.display_name", "Name in meetings", "meetings", "text", max_length=64,
            help="What the other people in a Zoom, Jitsi Meet, La Suite Meet, Nextcloud Talk or Teams call, or a BigBlueButton meeting joined from a Greenlight link, "
                 "see the room as; blank uses the room's name. So do the others in an Element Call call the room joins as a guest. "
                 "In Google Meet the room has its Google account's name"),
    Setting("meeting.camera_default_on", "Camera on at join", "meetings", "switch"),
    Setting("meeting.mic_default_on", "Microphone on at join", "meetings", "switch"),
    Setting("meeting.kiosk", "Kiosk", "meetings", "switch", help="The TV's browser fills the screen with no window around it"),
    Setting("meeting.dialogs.acknowledge", "Dialogs the room answers", "meetings", "list", max_items=40,
            help="Zoom's and Google Meet's notices, by words in them: answered at once, never with a button that leaves the meeting"),
    Setting("meeting.dialogs.ask_everything", "Ask about every dialog", "meetings", "switch",
            help="Every dialog waits for a tap at the table, the ones above too"),
    Setting("meeting.controls.reactions", "Reactions", "meetings", "list", max_items=12, max_length=40,
            help="By the names Zoom's picker gives them"),
    Setting("meeting.zoom_credentials_path", "Zoom SDK keys", "meetings", "credential", max_length=4096),
    Setting("meeting.jitsi_credentials_path", "Jitsi server key", "meetings", "credential", max_length=4096,
            help="Only for a Jitsi Meet server that asks for a token: a file that names the server and holds its application ID and "
                 "secret, or a token"),
    Setting("meeting.element_call_credentials_path", "Element Call room account", "meetings", "credential", max_length=4096,
            help="The room's own Matrix account, which Element Call needs: a file that names the homeserver, the account and its "
                 "password. The room signs in with it on the call server whose config.json names that homeserver, and signs out after "
                 "every call"),
    Setting("meeting.element_call_guest", "Element Call guest join", "meetings", "switch",
            help="Where the room's account is not on the call server's homeserver, or the room has none, Element Call's page registers "
                 "a new account on that homeserver for each call, under the room's name, which the room deactivates afterwards (what "
                 "it sent to the call stays), or leaves signed out where the homeserver refuses. The homeserver must let anyone register without an email or a captcha. Before each such join, a person "
                 "at the table accepts the server's licence agreement. Element Call's page also accepts the homeserver's own terms of "
                 "service, when it asks for them, without showing them; the table shows only the call server's licence agreement"),
    Setting("meeting.teams_credentials_path", "Teams key", "meetings", "credential", max_length=4096,
            help="Your organization's Azure Communication Services resource: a file with the connection string its Keys page shows. "
                 "Microsoft's calling library is downloaded here too"),
    Setting("meeting.meet_api_domain", "Meet participants domain", "meetings", "text", max_length=253, pattern=r"[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?",
            pattern_words="a domain such as example.com",
            help="Your organization's domain: Meet's people list comes from Google's API for meetings organized there (needs the admin's grant, "
                 "see the reference); blank is off"),
    Setting("meeting.google_profile_dir", "Google sign-in", "meetings", "signin", max_length=4096,
            help="The room's own Google account, for Google Meet: signed in on the TV"),
    # Devices
    Setting("audio.output_device", "Speaker", "devices", "choice", choices=AUTOMATIC, free=True, max_length=200,
            help="The speakers the room has now; Automatic is PipeWire's default"),
    Setting("audio.input_device", "Microphone", "devices", "choice", choices=AUTOMATIC, free=True, max_length=200,
            help="The microphones the room has now; Automatic is PipeWire's default"),
    Setting("video.device", "Camera", "devices", "choice", choices=AUTOMATIC, free=True, max_length=200,
            help="The cameras the room has now; Automatic is the first that can pan or zoom"),
    Setting("video.ptz_travel_seconds", "Camera travel time", "devices", "number", range=(1, 60), step=0.5,
            help="Seconds the camera takes from one end stop to the other"),
    Setting("control.camera_presets", "Camera preset names", "devices", "list", live=True, required=True, max_items=3, max_length=24),
    Setting("control.door_sign_camera_password", "Door sign camera password", "devices", "secret", live=True, max_length=64,
            pattern=r"[!-~]{8,64}", pattern_words="8 to 64 letters, digits or symbols, with no spaces",
            help="Protect adopts each door sign's camera with the user camera and this password"),
    Setting("control.door_sign_camera_sound", "Door sign camera sound", "devices", "switch", live=True,
            help="Each door sign's microphone goes to Protect with its picture. Recording people's conversations can need everyone's "
                 "consent: check the law where the room is, and put up a notice"),
    Setting("control.door_sign_camera_people", "Door sign camera people detection", "devices", "switch", live=True,
            help="Each door sign tells Protect when someone is in its picture, as motion, so Protect can record and alert on it. "
                 "After turning it on, remove the door sign's camera in Protect and adopt it again"),
    # Laptop switch
    Setting("laptop.enabled", "Laptop switch", "laptop", "switch"),
    Setting("laptop.gpio_pin", "GPIO pin", "laptop", "number", range=(0, 27), integer=True, help="BCM numbering: 17 is header pin 11"),
    Setting("laptop.active_low", "Switches when the pin goes low", "laptop", "switch",
            help="For a relay board that switches on when the pin goes low"),
    Setting("laptop.press_ms", "Press length (ms)", "laptop", "number", range=(50, 2000), integer=True, step=10),
    Setting("laptop.usb_id", "USB id of the camera", "laptop", "text", max_length=9, required=True, pattern=r"[0-9a-fA-F]{4}:[0-9a-fA-F]{4}",
            pattern_words="four hex digits, a colon and four more, as lsusb shows it (046d:0866)"),
    Setting("laptop.switch_wait_s", "Wait for a move (s)", "laptop", "number", range=(1, 60), step=0.5),
    # AI & dashboard: first what the room does with its camera's picture (the AI HAT's, or the CPU's without one)
    Setting("control.camera_auto_framing", "Auto framing", "ai", "choice", live=True, choices=AUTO_FRAMING,
            help="Frames the people in the room by itself, as Logitech RightSight does: once each call starts, or throughout calls, "
                 "when people come in, leave or reach the edge. Moving the camera by hand pauses it until Frame people is tapped"),
    Setting("control.occupancy", "Count the people in the room", "ai", "switch", live=True,
            help="The camera looks at the room once a minute, in and out of calls, and its light comes on as it does. Only the number is "
                 "kept, for the dashboard: no picture is. Tell the people who use the room"),
    Setting("control.release_empty_minutes", "Release a booking nobody came to after (minutes)", "ai", "number", range=(0, 60),
            integer=True, live=True,
            help="0 never releases. Needs Count the people in the room. A booking in progress with the room empty at every look "
                 "for this long is ended, so the room can be booked. Only where the camera's home shows every seat"),
    Setting("dashboard.enabled", "Dashboard", "ai", "switch"),
    Setting("dashboard.url", "Dashboard address", "ai", "text", max_length=500, pattern=URL, pattern_words="an http:// or https:// address"),
    Setting("dashboard.enrollment_token", "Enrollment token", "ai", "secret", max_length=500),
    # AI & dashboard, Meeting notes (spec 2026-11-30 AI in the room, phases 1 and 2): read again at each Take notes, so live
    Setting("notes.enabled", "Meeting notes", "ai", "switch", group=NOTES, live=True,
            help="Off until you switch it on. On, with both services set, the table offers Take notes for a meeting in the room with "
                 "no call, and in a call on one of the Jitsi servers named below"),
    Setting("notes.speech_kind", "Speech service", "ai", "choice", choices=SPEECH_KINDS, group=NOTES, live=True,
            help="What turns the sound into words: a server on your network such as Speaches or vLLM, or a hosted provider"),
    Setting("notes.speech_address", "Speech service address", "ai", "text", max_length=500, pattern=URL,
            pattern_words="an http:// or https:// address", group=NOTES, live=True,
            help="Such as http://speech.example.lan:8000/v1: the room adds /audio/transcriptions. " + ON_NETWORK_HTTP),
    Setting("notes.speech_model", "Speech model", "ai", "text", max_length=200, pattern=NO_SPACES, pattern_words="a name with no spaces",
            group=NOTES, live=True, help="The model's name as the service knows it: the room ships none"),
    Setting("notes.text_kind", "Language model service", "ai", "choice", choices=TEXT_KINDS, group=NOTES, live=True,
            help="What writes the notes from the words: an OpenAI-compatible address (Ollama, llama.cpp, vLLM on your network, or a "
                 "hosted provider), or Anthropic's own interface"),
    Setting("notes.text_address", "Language model address", "ai", "text", max_length=500, pattern=URL,
            pattern_words="an http:// or https:// address", group=NOTES, live=True,
            help="Such as http://llm.example.lan:11434/v1 (the room adds /chat/completions), or https://api.anthropic.com for "
                 "Anthropic. " + ON_NETWORK_HTTP),
    Setting("notes.text_model", "Language model", "ai", "text", max_length=200, pattern=NO_SPACES, pattern_words="a name with no spaces",
            group=NOTES, live=True, help="The model's name as the service knows it: the room ships none"),
    # 2026-12-08: the language model's own time limit (croom.notes.check, croom.notes.room); the speech service keeps 180 seconds
    Setting("notes.text_timeout_seconds", "Language model time limit (seconds)", "ai", "number", range=(60, 3600), integer=True,
            group=NOTES, live=True,
            help="How long the room waits for the language model to answer, for the notes and for Check's hour-long text. A model on "
                 "a computer with no graphics card can take ten minutes or more to read an hour's words; a hosted provider answers "
                 "in seconds. Check says when it ran out"),
    Setting("notes.language", "Language of the meetings", "ai", "choice", choices=NOTES_LANGUAGES, group=NOTES, live=True,
            help="Told to the speech service; Any lets it find the language itself"),
    # Phase 4: the silence cut out on the room computer before the sound is sent (croom.notes.silence)
    Setting("notes.cut_silence", "Cut the silence out before sending", "ai", "switch", group=NOTES, live=True,
            help="On: before the sound goes to the speech service, the room computer finds the speech in it with a small model that "
                 "comes with the room (Silero VAD) and sends only that, with half a second kept on each side, so fewer minutes are "
                 "sent and billed; a stretch with no speech at all is not sent, and the notes say it was silent. The risk: speech too "
                 "quiet or too far from the microphone for the model may be taken for silence, and is then not in the words. Off: "
                 "every second is sent"),
    Setting("notes.allow_outside", "Allow services outside this network", "ai", "switch", group=NOTES, live=True,
            help="Off: the room refuses an address outside your network. On: the sound or the words of a meeting may go to the hosted "
                 "provider you named, which keeps them under its own terms. The sound is the more sensitive of the two"),
    Setting("notes.keep_hours", "Keep notes for (hours)", "ai", "number", range=(1, 168), integer=True, group=NOTES, live=True,
            help="How long notes stay on the room computer before they are deleted"),
    Setting("notes.keep_words", "Keep the words with the notes", "ai", "switch", group=NOTES, live=True,
            help="The words the notes are written from, kept beside them for the same time, to check them against"),
    Setting("notes.credentials_path", "Keys of the services", "ai", "credential", max_length=4096, group=NOTES, live=True,
            help="Only for a service that asks for one: the speech service's key, the language model's, or both, and the mail relay's "
                 "password when it asks for a sign-in. A server on your network may need none"),
    # Phase 3: the calls a room may take notes of
    Setting("notes.jitsi_servers", "Jitsi servers your organization runs", "ai", "list", max_items=8, max_length=259,
            pattern=JITSI_SERVER, pattern_words="a server's name such as meet.example.org, without https:// and without a meeting's name",
            group=NOTES, live=True,
            help="The Jitsi Meet servers your organization runs itself, one a line, each also under Jitsi Meet servers on the Meetings "
                 "page. In a call on one of these, the table offers Take notes, and the room tells the call in its name and in the "
                 "chat before it records. Empty: no notes in any call. Never in a Zoom, Google Meet or Teams call, nor on meet.jit.si "
                 "or any server your organization does not run"),
    # 2026-12-08 (spec notes from Jitsi's transcription): the words of such a call from the Jitsi server's own transcription
    Setting("notes.jitsi_transcripts", "Take a call's words from your Jitsi server's transcription", "ai", "switch", group=NOTES,
            live=True,
            help="Off until you switch it on. On: in a call on one of the servers above whose own transcription is running, the room "
                 "takes that server's lines for the notes and records nothing, and the card says so before anyone taps; each line "
                 "is one person's microphone, with the name they typed in the call. Where that server sends the call's sound is "
                 "set on the server: the room cannot see it, and Allow services outside this network does not govern it. A call "
                 "whose server is not transcribing is recorded as before, so the speech service is still needed"),
    # Phase 4: the notes also mailed to the organizer of the booking under way, ticked for each meeting at the table (croom.notes.mail)
    Setting("notes.mail_enabled", "Mail the notes to the organizer", "ai", "switch", group=NOTES, live=True,
            help="Off until you switch it on. On, with a relay and a sender's address, the card on the table offers a tick, off each "
                 "time, to mail the notes also to the organizer of the booking under way, as the room's calendar names them, and to "
                 "nobody else. The room keeps its own copy as before. A mail is a copy the room cannot delete: it is the organizer's"),
    Setting("notes.mail_host", "Mail relay", "ai", "text", max_length=253, pattern=MAIL_HOST,
            pattern_words="a host name or an address, such as mail.example.org, without smtp://", group=NOTES, live=True,
            help="The relay the room hands the mail to. One outside your network needs Allow services outside this network, and "
                 "STARTTLS or TLS"),
    Setting("notes.mail_port", "Mail relay port", "ai", "number", range=(1, 65535), integer=True, group=NOTES, live=True,
            help="587 for STARTTLS, 465 for TLS from the first byte, often 25 for a relay on your network with no encryption"),
    Setting("notes.mail_security", "How the relay is reached", "ai", "choice", choices=MAIL_SECURITY, group=NOTES, live=True,
            help="The relay's certificate and name are always checked against the room computer's trusted authorities. With "
                 "STARTTLS the relay must offer it, or nothing is sent. No encryption only for a relay on your network: the notes "
                 "then cross your network in the clear"),
    Setting("notes.mail_user", "Mail relay user name", "ai", "text", max_length=200, group=NOTES, live=True,
            help="Blank when the relay takes mail from the room without a sign-in. The password goes with the keys of the services"),
    Setting("notes.mail_from", "Sender's address", "ai", "text", max_length=254, pattern=MAILBOX, pattern_words="an address such as "
            "rooms@example.org", group=NOTES, live=True, help="The address the mail comes from"),
    # 2026-12-08: the notes also sent to one destination the organization names, ticked for each meeting at the table
    # (croom.notes.destination, spec 2026-12-08 notes to your tools)
    Setting("notes.send_kind", "Send the notes to", "ai", "choice", choices=SEND_KINDS, group=NOTES, live=True,
            help="Off until you choose one. Then the card on the table names it before anyone starts, with a tick, off each time, to "
                 "send the notes there too once they are written: text only, never the link to the room's copy and never sound. The "
                 "room keeps its own copy as before. A copy there is kept by that server, and the room cannot delete it"),
    Setting("notes.send_address", "Address", "ai", "text", max_length=500, pattern=URL, pattern_words="an http:// or https:// address",
            group=NOTES, live=True, when=("notes.send_kind", ("webdav", "webhook")),
            help="A Nextcloud file drop, which the room can add files to and read nothing from (recommended): "
                 "https://cloud.example.org/public.php/dav/files/<token>/, from a share link made with Upload only (File drop) and a "
                 "password. An account's folder: https://cloud.example.org/remote.php/dav/files/<user>/<folder>/, which must exist. A "
                 "webhook: its address, with no token in its path or query, since this address is kept in the settings file: the "
                 "receiver checks the signature instead. " + ON_NETWORK_HTTP),
    Setting("notes.send_user", "User name", "ai", "text", max_length=200, group=NOTES, live=True, when=("notes.send_kind", "webdav"),
            help="anonymous for a file drop (blank means the same), the account's name otherwise. The password goes with the keys of "
                 "the services: a file drop must have one, or its address alone would let anyone add files"),
    Setting("notes.send_name", "What the table calls it", "ai", "text", max_length=60, group=NOTES, live=True,
            when=("notes.send_kind", ("webdav", "webhook")),
            help="Plain words the card shows, such as the Sales team's Nextcloud folder. The card also shows the server's name and "
                 "whether it is on your network, whatever this says. Send a test, on the Check page, leaves a short file there"),
    # Building systems over MQTT (spec 2026-12-07): read when the room software starts
    Setting("building.enabled", "Send the room's state to an MQTT broker", "ai", "switch", group=BUILDING,
            help="Off until you switch it on: until then no connection is opened and nothing is sent"),
    Setting("building.broker_host", "MQTT broker", "ai", "text", max_length=253, pattern=MAIL_HOST,
            pattern_words="a host name or an address, such as mqtt.example.org, without mqtts://", group=BUILDING,
            help="The broker the room publishes to, such as Home Assistant's Mosquitto add-on or your building system's"),
    Setting("building.broker_port", "MQTT broker port", "ai", "number", range=(1, 65535), integer=True, group=BUILDING,
            help="8883 for TLS, often 1883 for a broker on your network with no encryption"),
    Setting("building.security", "How the broker is reached", "ai", "choice", choices=BUILDING_SECURITY, group=BUILDING,
            help="The broker's certificate and name are always checked against the room computer's trusted authorities. No "
                 "encryption only for a broker on your network: the room's state then crosses your network in the clear"),
    Setting("building.user", "MQTT user name", "ai", "text", max_length=200, group=BUILDING,
            help="Blank when the broker takes the room without a sign-in"),
    Setting("building.credentials_path", "MQTT password", "ai", "credential", max_length=4096, group=BUILDING,
            help="The password of the user name above, kept on the room computer and never shown again"),
    Setting("building.discovery_prefix", "Home Assistant discovery prefix", "ai", "text", max_length=100, pattern=TOPIC_PREFIX,
            pattern_words="topic levels of letters, digits, - and _, such as homeassistant", group=BUILDING,
            help="Where Home Assistant looks for new devices: homeassistant unless you changed it there"),
    Setting("building.send_title", "Send the next booking's title", "ai", "switch", group=BUILDING,
            help="Off: the next booking's start is sent, never its title. On: its title too, which can name a person or a project"),
    # Report a problem from the table (spec 2026-12-08): read each time the room sends, so live
    Setting("helpdesk.enabled", "Report a problem", "ai", "switch", group=HELPDESK, live=True,
            help="Off until you switch it on: until then the table has no Report a problem, and nothing is sent"),
    Setting("helpdesk.kind", "Helpdesk", "ai", "choice", choices=HELPDESK_KINDS, group=HELPDESK, live=True,
            help="Where the report goes: a ticket through GLPI's or Zammad's API, a mail that the helpdesk turns into a ticket (GLPI's "
                 "receivers and Zammad's email channels take one), or your own automation"),
    Setting("helpdesk.url", "Helpdesk address", "ai", "text", max_length=500, pattern=URL, pattern_words="an http:// or https:// address",
            group=HELPDESK, live=True, when=HELPDESK_URL,
            help="GLPI's REST API, such as https://glpi.example.org/apirest.php; Zammad's address, such as https://help.example.org; or "
                 "the webhook's. " + ON_NETWORK_HTTP),
    Setting("helpdesk.allow_outside", "Allow services outside this network", "ai", "switch", group=HELPDESK, live=True,
            help="Off: the room refuses a helpdesk, a relay or a webhook outside your network. On: a hosted one may be used, which "
                 "keeps the reports under its own terms"),
    Setting("helpdesk.glpi_urgency", "GLPI urgency", "ai", "number", range=(1, 5), integer=True, group=HELPDESK, live=True,
            when=HELPDESK_GLPI, help="1 is very low, 3 medium, 5 very high, as GLPI names them"),
    Setting("helpdesk.glpi_category", "GLPI category", "ai", "number", range=(0, 2 ** 31 - 1), integer=True, group=HELPDESK, live=True,
            when=HELPDESK_GLPI, help="The ID of an ITIL category, as GLPI shows it; 0 leaves it to GLPI's rules"),
    Setting("helpdesk.zammad_group", "Zammad group", "ai", "text", max_length=160, required=True, group=HELPDESK, live=True,
            when=HELPDESK_ZAMMAD, help="The group the ticket is filed in, as Zammad names it"),
    Setting("helpdesk.mail_to", "Helpdesk's mail address", "ai", "text", max_length=254, pattern=MAILBOX,
            pattern_words="an address such as helpdesk@example.org", group=HELPDESK, live=True, when=HELPDESK_MAIL,
            help="The mailbox your helpdesk reads and turns into tickets"),
    Setting("helpdesk.mail_host", "Mail relay", "ai", "text", max_length=253, pattern=MAIL_HOST,
            pattern_words="a host name or an address, such as mail.example.org, without smtp://", group=HELPDESK, live=True,
            when=HELPDESK_MAIL, help="The relay the room hands the mail to. One outside your network needs Allow services outside "
                                     "this network, and STARTTLS or TLS"),
    Setting("helpdesk.mail_port", "Mail relay port", "ai", "number", range=(1, 65535), integer=True, group=HELPDESK, live=True,
            when=HELPDESK_MAIL, help="587 for STARTTLS, 465 for TLS from the first byte, often 25 for a relay on your network with no "
                                     "encryption"),
    Setting("helpdesk.mail_security", "How the relay is reached", "ai", "choice", choices=MAIL_SECURITY, group=HELPDESK, live=True,
            when=HELPDESK_MAIL, help="The relay's certificate and name are always checked against the room computer's trusted "
                                     "authorities. No encryption only for a relay on your network: the report then crosses your "
                                     "network in the clear"),
    Setting("helpdesk.mail_user", "Mail relay user name", "ai", "text", max_length=200, group=HELPDESK, live=True, when=HELPDESK_MAIL,
            help="Blank when the relay takes mail from the room without a sign-in. The password goes in the helpdesk key below"),
    Setting("helpdesk.mail_from", "Sender's address", "ai", "text", max_length=254, pattern=MAILBOX, pattern_words="an address such as "
            "rooms@example.org", group=HELPDESK, live=True, when=HELPDESK_MAIL, help="The address the report comes from"),
    Setting("helpdesk.asset_tag", "Asset tag of the room computer", "ai", "text", max_length=64, group=HELPDESK, live=True,
            help="Put in every report, so that IT finds the room computer in Snipe-IT or your own asset register; blank leaves it out"),
    Setting("helpdesk.credentials_path", "Helpdesk key", "ai", "credential", max_length=4096, group=HELPDESK, live=True,
            help="GLPI's remote access key of the rooms' account (and the App-Token, when its API client has one), Zammad's token, "
                 "the webhook's bearer token, or the mail relay's password. Kept on the room computer, never shown again"),
]

BY_PATH: Dict[str, Setting] = {s.path: s for s in SCHEMA}


def settings_of(page: str) -> List[Setting]:
    """A page's settings, in the order the page shows them."""
    return [s for s in SCHEMA if s.page == page]


def setting(path: str) -> Setting:
    try:
        return BY_PATH[path]
    except KeyError:
        raise SettingError(f"There is no setting {path}") from None


# --- one value


_CONTROL = re.compile(r"[\x00-\x1f\x7f]")
_TRUE, _FALSE = ("true", "yes", "on"), ("false", "no", "off")


def _text(s: Setting, value: Any, what: str = "") -> str:
    if not isinstance(value, str):
        raise SettingError(f"{what or s.label} must be text")
    text = value.strip()
    if _CONTROL.search(text):
        raise SettingError(f"{what or s.label} must be one line of text")
    if len(text) > s.max_length:
        raise SettingError(f"{what or s.label} is at most {s.max_length} characters")
    return text


def _number(s: Setting, value: Any) -> Union[int, float]:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise SettingError(f"{s.label} must be a number")
    if s.integer:
        if value != int(value):
            raise SettingError(f"{s.label} must be a whole number")
        value = int(value)
    low, high = s.range or (-math.inf, math.inf)
    if not low <= value <= high:
        raise SettingError(f"{s.label} must be from {low:g} to {high:g}")
    return value


def _switch(s: Setting, value: Any) -> bool:
    # A hand-written file may say yes or "on" (the config reads those words as they say): a page sends true or false.
    if isinstance(value, bool):
        return value
    if isinstance(value, str) and value.strip().lower() in _TRUE + _FALSE:
        return value.strip().lower() in _TRUE
    raise SettingError(f"{s.label} must be on or off")


def _choice(s: Setting, value: Any) -> str:
    if s.free:      # a device: the room's own are offered, but one unplugged now (or named by a part of its name) is still the room's
        return _text(s, value) or "auto"   # a blank line in a hand-written file is the room's default, as the devices read it
    options = s.options()
    if not isinstance(value, str) or value not in {v for v, _ in options}:
        raise SettingError(f"{s.label}: choose one of the list")
    return value


def _list(s: Setting, value: Any) -> List[str]:
    if isinstance(value, str):     # a bare word in a hand-written file is one item, as the config reads it
        value = [value]
    if not isinstance(value, (list, tuple)):
        raise SettingError(f"{s.label} must be a list")
    allowed = {v for v, _ in s.options()} | {v for v, _ in s.kept} if s.choices is not None else None
    items: List[str] = []
    for item in value:
        text = _text(s, item, f"Each of {s.label.lower()}")
        if not text:
            continue                # an empty line in the list editor
        if s.pattern and not re.fullmatch(s.pattern, text):
            raise SettingError(f"{s.label}: each is {s.pattern_words}")
        if allowed is not None and text not in allowed:
            raise SettingError(f"{s.label}: {text!r} is not one of the choices")
        if text not in items:
            items.append(text)
    if len(items) > s.max_items:
        raise SettingError(f"{s.label} has at most {s.max_items}")
    if s.required and not items:
        raise SettingError(f"{s.label} needs at least one")
    return items


def _time(s: Setting, value: Any) -> str:
    if isinstance(value, int) and not isinstance(value, bool) and 0 <= value < 24 * 60:
        # YAML 1.1 reads an unquoted 18:00 as 1080 (base 60): what the person wrote was a time
        value = f"{value // 60:02d}:{value % 60:02d}"
    match = re.fullmatch(r"([01]?\d|2[0-3]):([0-5]\d)", value.strip()) if isinstance(value, str) else None
    if not match:
        raise SettingError(f"{s.label} is a time, HH:MM")
    hours, minutes = int(match.group(1)), int(match.group(2))
    step = int(s.step or 1)
    if minutes % step:
        raise SettingError(f"{s.label} is on the quarter hour" if step == 15 else f"{s.label} is in steps of {step} minutes")
    return f"{hours:02d}:{minutes:02d}"


def _single(s: Setting, value: Any) -> List[str]:
    """One of the choices, as the list the config keeps: the first of a list in a hand-written file (the one the room uses), or a bare
    word. "" and an empty list are none."""
    if isinstance(value, (list, tuple)):
        value = value[0] if value else ""
    if not isinstance(value, str) or value.strip() not in {v for v, _ in s.options()}:
        raise SettingError(f"{s.label}: choose one of the list")
    return [value.strip()] if value.strip() else []


def _credential(s: Setting, value: Any) -> str:
    text = _text(s, value)
    if text and not text.startswith("/"):
        raise SettingError(f"{s.label} is a {'folder' if s.kind == 'signin' else 'file'}'s full path")
    return text


def validate(path: str, value: Any) -> Any:
    """The value to write for the setting at `path`, from what was sent; SettingError, in words, when the setting does not take it."""
    s = setting(path)
    if s.kind == "number":
        return _number(s, value)
    if s.kind == "switch":
        return _switch(s, value)
    if s.kind == "choice":
        return _choice(s, value)
    if s.kind == "list":
        return _list(s, value)
    if s.kind == "time":
        return _time(s, value)
    if s.kind == "single":
        return _single(s, value)
    if s.kind in ("credential", "signin"):
        return _credential(s, value)
    text = _text(s, value)            # text and secret
    if s.required and not text:
        raise SettingError(f"{s.label} can't be blank")
    if text and s.pattern and not re.fullmatch(s.pattern, text):
        raise SettingError(f"{s.label} is {s.pattern_words}")
    return text


# --- a whole config

_MISSING = object()


def get_path(data: Any, path: str, default: Any = _MISSING) -> Any:
    """The value at a dotted path of a config mapping, or `default` (a KeyError without one) where the config does not have it."""
    node = data
    for part in path.split("."):
        if not isinstance(node, dict) or part not in node:
            if default is _MISSING:
                raise KeyError(path)
            return default
        node = node[part]
    return node


def set_path(data: Dict[str, Any], path: str, value: Any) -> None:
    """Put a value at a dotted path of a config mapping, making the sections on the way (one that is empty or not a mapping is replaced)."""
    parts = path.split(".")
    node = data
    for part in parts[:-1]:
        if not isinstance(node.get(part), dict):
            node[part] = {}
        node = node[part]
    node[parts[-1]] = value


def _control(data: Any, key: str) -> Any:
    section = data.get("control") if isinstance(data, dict) else None
    value = section.get(key) if isinstance(section, dict) else None
    return CONTROL_DEFAULTS[key] if value is None else value


NOTES_SERVER_NOT_JOINED = ("{server} is not one of the room's Jitsi Meet servers: name it under Jitsi Meet servers on the Meetings page "
                           "first, or take it off this list")


def _notes_servers_problem(servers: Any, domains: Any) -> Optional[str]:
    """Why the Jitsi servers whose calls a room may take notes of cannot be saved: each must also be one the room may join."""
    from croom.links import jitsi_domain

    if servers in (None, "") or not isinstance(servers, (list, tuple, str)):
        return None
    joined = {jitsi_domain(d) for d in ([domains] if isinstance(domains, str) else domains or []) if isinstance(d, str)}
    for server in [servers] if isinstance(servers, str) else servers:
        domain = jitsi_domain(server) if isinstance(server, str) else None
        if domain and domain not in joined:
            return NOTES_SERVER_NOT_JOINED.format(server=domain)
    return None


def config_errors(data: Dict[str, Any], current: Optional[Dict[str, Any]] = None) -> Dict[str, str]:
    """What is wrong with a whole config, as {path: words}; empty when nothing is. `current` is the config on disk now, when there is one:
    the room page's port and address may not change from it."""
    errors: Dict[str, str] = {}
    for s in SCHEMA:
        if s.system:        # the machine's own: whatever an older file says under its name is not read
            continue
        value = get_path(data, s.path, None)
        if value is None:   # not in the file, or a blank line: the room's default
            continue
        try:
            validate(s.path, value)
        except SettingError as e:
            errors[s.path] = str(e)
    if "calendar.booking_start" not in errors and "calendar.booking_end" not in errors:
        start, end = (get_path(data, f"calendar.booking_{name}", None) for name in ("start", "end"))
        start = validate("calendar.booking_start", start) if start is not None else "08:00"
        end = validate("calendar.booking_end", end) if end is not None else "18:00"
        if end <= start:
            errors["calendar.booking_end"] = "Bookings until must be after Bookings from"
    allow_outside = get_path(data, "notes.allow_outside", False)
    allow_outside = allow_outside is True or (isinstance(allow_outside, str) and allow_outside.strip().lower() in _TRUE)
    for path in NOTES_ADDRESSES:
        address = get_path(data, path, None)
        if path not in errors and isinstance(address, str) and address.strip():
            problem = notes_network.text_problem(address, allow_outside)
            if problem:
                errors[path] = problem
    host = get_path(data, "notes.mail_host", None)
    if "notes.mail_host" not in errors and isinstance(host, str) and host.strip():
        from croom.notes.mail import text_problem as mail_problem

        problem = mail_problem(host, get_path(data, "notes.mail_security", "starttls") or "starttls", allow_outside)
        if problem:
            errors["notes.mail_host"] = problem
    send = get_path(data, "notes.send_address", None)
    if "notes.send_address" not in errors and isinstance(send, str) and send.strip():
        from croom.notes.destination import text_problem as send_problem

        problem = send_problem(send, allow_outside)
        if problem:
            errors["notes.send_address"] = problem
    broker = get_path(data, "building.broker_host", None)
    if "building.broker_host" not in errors and isinstance(broker, str) and broker.strip():
        from croom.building.where import text_problem as broker_problem

        problem = broker_problem(broker, get_path(data, "building.security", "tls") or "tls")
        if problem:
            errors["building.broker_host"] = problem
    # Report a problem (spec 2026-12-08): the helpdesk's address and its relay, by the notes' rule, with the helpdesk's own switch
    helpdesk_outside = get_path(data, "helpdesk.allow_outside", False)
    helpdesk_outside = helpdesk_outside is True or (isinstance(helpdesk_outside, str) and helpdesk_outside.strip().lower() in _TRUE)
    address = get_path(data, "helpdesk.url", None)
    if "helpdesk.url" not in errors and isinstance(address, str) and address.strip():
        problem = notes_network.text_problem(address, helpdesk_outside)
        if problem:
            errors["helpdesk.url"] = problem
    host = get_path(data, "helpdesk.mail_host", None)
    if "helpdesk.mail_host" not in errors and isinstance(host, str) and host.strip():
        from croom.notes.mail import text_problem as mail_problem

        problem = mail_problem(host, get_path(data, "helpdesk.mail_security", "starttls") or "starttls", helpdesk_outside)
        if problem:
            errors["helpdesk.mail_host"] = problem
    if "notes.jitsi_servers" not in errors:
        problem = _notes_servers_problem(get_path(data, "notes.jitsi_servers", None), get_path(data, "meeting.jitsi_domains", None))
        if problem:
            errors["notes.jitsi_servers"] = problem
    enabled = _control(data, "enabled")
    if enabled is False or (isinstance(enabled, str) and enabled.strip().lower() in _FALSE):
        errors["control.enabled"] = CONTROL_OFF
    if current is not None:
        for key, what in (("port", "port"), ("host", "address")):
            if _control(data, key) != _control(current, key):
                errors[f"control.{key}"] = CONTROL_MOVED.format(what=what)
    return errors


def check_config(data: Dict[str, Any], current: Optional[Dict[str, Any]] = None) -> None:
    """Raise SettingError, with every setting's words in `errors` and the first as its own, when config_errors finds anything."""
    errors = config_errors(data, current)
    if errors:
        path, words = next(iter(errors.items()))
        more = f" (and {len(errors) - 1} more)" if len(errors) > 1 else ""
        raise SettingError(words + more, errors)
