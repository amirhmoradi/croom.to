"""
Abstract base class for calendar providers.

All calendar providers must implement this interface.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List, Sequence
from enum import Enum
import html
import re
from urllib.parse import parse_qs, urlparse

from croom.links import jitsi_domains as listed_jitsi_domains
from croom.links import (link_is_bigbluebutton, link_is_element_call, link_is_google_meet, link_is_jitsi, link_is_lasuite_meet,
                         link_is_on)
from croom.links import link_is_nextcloud_talk


class MeetingPlatform(Enum):
    """Supported video meeting platforms."""
    GOOGLE_MEET = "google_meet"
    MICROSOFT_TEAMS = "teams"
    ZOOM = "zoom"
    WEBEX = "webex"
    JITSI = "jitsi"       # Jitsi Meet on one of the room's own servers (spec 2026-11-29)
    BIGBLUEBUTTON = "bigbluebutton"   # BigBlueButton on one of the room's own servers (spec 2026-12-07)
    LASUITE_MEET = "lasuite_meet"     # La Suite Meet on one of the room's own servers (spec 2026-12-08)
    NEXTCLOUD_TALK = "nextcloud_talk"   # Nextcloud Talk on one of the room's own servers (spec 2026-12-08 Nextcloud Talk)
    ELEMENT_CALL = "element_call"     # Element Call on one of the room's own servers (spec 2026-12-08 Element Call)
    UNKNOWN = "unknown"


@dataclass
class CalendarEvent:
    """Represents a calendar event with video meeting info."""

    # Core event info
    id: str
    title: str
    start_time: datetime
    end_time: datetime

    # Meeting info
    meeting_url: Optional[str] = None
    meeting_platform: MeetingPlatform = MeetingPlatform.UNKNOWN
    meeting_id: Optional[str] = None

    # Event metadata
    organizer: str = ""
    description: str = ""
    location: str = ""
    calendar_id: str = ""
    is_all_day: bool = False

    # Status
    is_recurring: bool = False
    recurrence_id: Optional[str] = None
    status: str = "confirmed"  # confirmed, tentative, cancelled

    # Attendee info
    attendees: List[str] = field(default_factory=list)
    response_status: str = "accepted"  # accepted, declined, tentative, needsAction

    # The passcode written in the invitation, for a Zoom link that carries none of its own (last, so that a positional
    # construction of the fields above keeps its meaning). to_dict() leaves it out, but still carries the description
    # and location it was read from: what keeps a passcode off the room page is the control service's EVENT_FIELDS.
    meeting_passcode: Optional[str] = None

    # A booking made at the door sign or the room page (spec 2026-10-25): booking_id is the room's own tag for it, kept on the Google
    # event too; pending, that a change of it is still to reach Google; clash, the title of another booking it overlaps.
    booking_id: Optional[str] = None
    pending: bool = False
    clash: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary."""
        return {
            "id": self.id,
            "title": self.title,
            "start_time": self.start_time.isoformat(),
            "end_time": self.end_time.isoformat(),
            "meeting_url": self.meeting_url,
            "meeting_platform": self.meeting_platform.value,
            "meeting_id": self.meeting_id,
            "organizer": self.organizer,
            "description": self.description,
            "location": self.location,
            "is_all_day": self.is_all_day,
            "is_recurring": self.is_recurring,
            "status": self.status,
            "booking_id": self.booking_id,
            "pending": self.pending,
            "clash": self.clash,
        }

    @property
    def duration_minutes(self) -> int:
        """Get event duration in minutes."""
        delta = self.end_time - self.start_time
        return int(delta.total_seconds() / 60)

    @property
    def has_video_meeting(self) -> bool:
        """Check if event has a video meeting link."""
        return self.meeting_url is not None and len(self.meeting_url) > 0

    def is_happening_now(self) -> bool:
        """Check if event is currently happening."""
        now = datetime.now(self.start_time.tzinfo)
        return self.start_time <= now <= self.end_time

    def is_starting_soon(self, minutes: int = 5) -> bool:
        """Check if event is starting within given minutes."""
        now = datetime.now(self.start_time.tzinfo)
        time_until_start = self.start_time - now
        return timedelta(0) <= time_until_start <= timedelta(minutes=minutes)

    def time_until_start(self) -> timedelta:
        """Get time until event starts."""
        now = datetime.now(self.start_time.tzinfo)
        return self.start_time - now


class CalendarWriteRefused(Exception):
    """The calendar would not take a booking from this account: it is shared for reading only (spec 2026-10-25). Any other failure
    to write is the calendar being out of reach, and the booking waits for it."""


def detect_meeting_platform(url: str, jitsi_domains: Sequence[str] = (), bigbluebutton_domains: Sequence[str] = (),
                            lasuite_meet_domains: Sequence[str] = (), nextcloud_talk_domains: Sequence[str] = (), element_call_domains: Sequence[str] = ()) -> MeetingPlatform:
    """
    Detect meeting platform from URL.

    Args:
        url: Meeting URL
        jitsi_domains: the room's Jitsi Meet servers (meeting.jitsi_domains): a link is a Jitsi meeting only on one of them
        bigbluebutton_domains: the room's BigBlueButton servers (meeting.bigbluebutton_domains), likewise (spec 2026-12-07)
        lasuite_meet_domains: the room's La Suite Meet servers (meeting.lasuite_meet_domains), likewise (spec 2026-12-08)
        nextcloud_talk_domains: the room's Nextcloud Talk servers (meeting.nextcloud_talk_domains), likewise; a conversation's link on a
            host on both the Jitsi and the Talk lists is Talk's (spec 2026-12-08 Nextcloud Talk, decision 3)
        element_call_domains: the room's Element Call servers (meeting.element_call_domains), likewise (spec 2026-12-08 Element Call)

    Returns:
        Detected platform
    """
    if not url:
        return MeetingPlatform.UNKNOWN

    # By the host the link names, not by a name somewhere in its text (croom.links)
    if link_is_google_meet(url):
        return MeetingPlatform.GOOGLE_MEET
    elif link_is_on(url, "teams.microsoft.com", "teams.cloud.microsoft", "teams.live.com"):
        return MeetingPlatform.MICROSOFT_TEAMS
    elif link_is_on(url, "zoom.us", "zoomgov.com"):
        return MeetingPlatform.ZOOM
    elif link_is_on(url, "webex.com"):
        return MeetingPlatform.WEBEX
    elif link_is_nextcloud_talk(url, nextcloud_talk_domains):
        return MeetingPlatform.NEXTCLOUD_TALK
    elif link_is_jitsi(url, jitsi_domains):
        return MeetingPlatform.JITSI
    elif link_is_bigbluebutton(url, bigbluebutton_domains):
        return MeetingPlatform.BIGBLUEBUTTON
    elif link_is_lasuite_meet(url, lasuite_meet_domains):
        return MeetingPlatform.LASUITE_MEET
    elif link_is_element_call(url, element_call_domains):
        return MeetingPlatform.ELEMENT_CALL

    return MeetingPlatform.UNKNOWN


# The links of each platform, as they are written in an invitation
MEETING_URL_PATTERNS = [
    # Google Meet
    r'https?://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}',
    # Microsoft Teams: the forms the room joins (croom.links.link_teams_meeting, spec 2026-11-29 Teams), and Teams for personal use
    r'https?://teams\.(?:microsoft\.com|cloud\.microsoft)/l/meetup-join/[^\s<>"]+',
    r'https?://teams\.(?:microsoft\.com|cloud\.microsoft)/meet/\d+[^\s<>"]*',
    r'https?://teams\.live\.com/meet/[^\s<>"]+',
    # Zoom
    r'https?://[\w.-]*zoom\.us/j/\d+[^\s<>"]*',
    r'https?://[\w.-]*zoomgov\.com/j/\d+[^\s<>"]*',
    # Webex
    r'https?://[\w.-]*webex\.com/[\w./]+[^\s<>"]*',
]


def _jitsi_patterns(jitsi_domains: Sequence[str]) -> List[str]:
    """The links of the room's Jitsi Meet servers, as they are written in an invitation: an address on one of the servers, with a
    path. Whether it names a meeting there is link_is_jitsi's to say (a server's own pages are not meetings)."""
    return [rf'https?://{re.escape(domain)}(?::443)?/[^\s<>"]+' for domain in listed_jitsi_domains(jitsi_domains)]


def extract_meeting_urls(text: str, jitsi_domains: Sequence[str] = (), bigbluebutton_domains: Sequence[str] = (),
                         lasuite_meet_domains: Sequence[str] = (), nextcloud_talk_domains: Sequence[str] = (), element_call_domains: Sequence[str] = ()) -> List[str]:
    """
    Every video meeting URL in a text, in the order of the platforms above and then the room's Jitsi Meet servers, each once: for a
    provider that chooses among them the one the room can join. A link on a Jitsi server counts only when it names a meeting there.
    """
    if not text:
        return []
    text = html.unescape(text)  # descriptions arrive HTML-escaped (&amp; inside links)
    found: List[str] = []
    for pattern in MEETING_URL_PATTERNS:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            url = match.group(0).rstrip('.,;:)>\'"')  # a link at the end of a sentence
            if url not in found:
                found.append(url)
    for pattern in _jitsi_patterns(jitsi_domains):
        for match in re.finditer(pattern, text, re.IGNORECASE):
            url = match.group(0).rstrip('.,;:)>\'"')
            if url not in found and link_is_jitsi(url, jitsi_domains):
                found.append(url)
    # then the room's BigBlueButton servers (spec 2026-12-07): an address on one of them counts when it is a meeting in a form the room joins
    for pattern in _jitsi_patterns(bigbluebutton_domains):
        for match in re.finditer(pattern, text, re.IGNORECASE):
            url = match.group(0).rstrip('.,;:)>\'"')
            if url not in found and link_is_bigbluebutton(url, bigbluebutton_domains):
                found.append(url)
    # then the room's La Suite Meet servers (spec 2026-12-08): an address on one of them counts when its path is a room code
    for pattern in _jitsi_patterns(lasuite_meet_domains):
        for match in re.finditer(pattern, text, re.IGNORECASE):
            url = match.group(0).rstrip('.,;:)>\'"')
            if url not in found and link_is_lasuite_meet(url, lasuite_meet_domains):
                found.append(url)
    # then the room's Nextcloud Talk servers (spec 2026-12-08 Nextcloud Talk): an address on one of them counts when it is a
    # conversation's public link
    for pattern in _jitsi_patterns(nextcloud_talk_domains):
        for match in re.finditer(pattern, text, re.IGNORECASE):
            url = match.group(0).rstrip('.,;:)>\'"')
            if url not in found and link_is_nextcloud_talk(url, nextcloud_talk_domains):
                found.append(url)
    # then the room's Element Call servers (spec 2026-12-08 Element Call): an address on one of them counts when it names a call there
    for pattern in _jitsi_patterns(element_call_domains):
        for match in re.finditer(pattern, text, re.IGNORECASE):
            url = match.group(0).rstrip('.,;:)>\'"')
            if url not in found and link_is_element_call(url, element_call_domains):
                found.append(url)
    return found


def extract_meeting_url(text: str, jitsi_domains: Sequence[str] = (), bigbluebutton_domains: Sequence[str] = (),
                        lasuite_meet_domains: Sequence[str] = (), nextcloud_talk_domains: Sequence[str] = (), element_call_domains: Sequence[str] = ()) -> Optional[str]:
    """
    Extract video meeting URL from text.

    Args:
        text: Text that may contain meeting URLs
        jitsi_domains: the room's Jitsi Meet servers: a link on one of them is a meeting link too, after the other platforms'

    Returns:
        First meeting URL found, or None
    """
    found = extract_meeting_urls(text, jitsi_domains, bigbluebutton_domains, lasuite_meet_domains, nextcloud_talk_domains, element_call_domains)
    return found[0] if found else None


# The characters Zoom allows in a passcode: letters, digits and @ - _ *
PASSCODE_CHAR = r"[A-Za-z0-9@_*-]"
# The label ("Passcode", "Password"), blanks and an optional colon, then the code: "Passcode: 123456", "Meeting
# passcode 123456". The code runs to the first character Zoom does not allow (a lookahead, not \b, since it may end
# in @ - or *) and holds a letter or a digit, so a masked "******" is not read as one. One character class for the
# gap keeps matching linear on a long run of blanks. ASCII, since ignoring case alone would also take the Kelvin sign
# for a k and the long s for an s; the gap alone keeps Unicode's blanks (?u:...), &nbsp; among them.
PASSCODE_PATTERN = re.compile(
    r"\bpass(?:code|word)\b(?u:[\s:])*"
    rf"(?=(?:{PASSCODE_CHAR}){{0,31}}[A-Za-z0-9])"
    rf"({PASSCODE_CHAR}{{4,32}})(?!{PASSCODE_CHAR})",
    re.IGNORECASE | re.ASCII,
)


def extract_meeting_passcode(text: Optional[str]) -> Optional[str]:
    """
    Extract the meeting passcode written in an invitation.

    Reads the written forms ("Passcode: 123456", "Password: abc123", "Meeting passcode 123456", "Passcode 123456",
    in any case). A link's own pwd= is not a written passcode and is never read here.

    Known limits: a label followed by an ordinary word reads the word ("Passcode required" gives "required"); an
    @ - _ * right after the code is taken as part of it ("Passcode: 940104*" gives "940104*"); HTML tags between the
    label and the code are not stripped, so "Passcode: <b>940104</b>" gives nothing. A code misread this way fails as
    any wrong passcode does, and the room page asks for it.

    Args:
        text: Text that may hold an invitation (an event's description or location)

    Returns:
        The first passcode found (4 to 32 letters, digits and @ - _ *), or None
    """
    if not text:
        return None
    match = PASSCODE_PATTERN.search(html.unescape(text))  # descriptions arrive HTML-escaped (&nbsp; after the colon)
    return match.group(1) if match else None


def link_has_passcode(url: Optional[str]) -> bool:
    """True when a meeting link carries its own passcode (Zoom's pwd=)."""
    return bool(url) and bool(parse_qs(urlparse(url).query).get("pwd"))


def invitation_passcode(
    meeting_url: Optional[str], meeting_platform: MeetingPlatform, *texts: Optional[str]
) -> Optional[str]:
    """
    The passcode an event's text gives for its meeting link, for the room to join with.

    Only a Zoom link without a pwd of its own needs one: any other platform has none to give, and a link's pwd is
    the exact value Zoom issued. The texts (location, then description) are read one at a time, so a label at the
    end of one never borrows the start of the next.
    """
    if meeting_platform != MeetingPlatform.ZOOM or not meeting_url or link_has_passcode(meeting_url):
        return None
    for text in texts:
        passcode = extract_meeting_passcode(text)
        if passcode:
            return passcode
    return None


class CalendarProvider(ABC):
    """
    Abstract base class for calendar providers.

    Each provider handles authentication and fetching events
    from a specific calendar service.
    """

    def __init__(self):
        self._authenticated = False
        self._credentials = None
        # The room's Jitsi Meet servers (meeting.jitsi_domains), set by the calendar service: a link on one of them is a meeting link
        self.jitsi_domains: Sequence[str] = ()
        # The room's BigBlueButton servers (meeting.bigbluebutton_domains, spec 2026-12-07), likewise
        self.bigbluebutton_domains: Sequence[str] = ()
        # The room's La Suite Meet servers (meeting.lasuite_meet_domains, spec 2026-12-08), likewise
        self.lasuite_meet_domains: Sequence[str] = ()
        # The room's Nextcloud Talk servers (meeting.nextcloud_talk_domains, spec 2026-12-08 Nextcloud Talk), likewise
        self.nextcloud_talk_domains: Sequence[str] = ()
        # The room's Element Call servers (meeting.element_call_domains, spec 2026-12-08 Element Call), likewise
        self.element_call_domains: Sequence[str] = ()
        # Whether the room joins Teams (spec 2026-11-29 Teams), set by the calendar service: a provider that keeps a booking's Teams
        # link only when the room can join it asks this
        self.joins_teams = False

    @property
    @abstractmethod
    def name(self) -> str:
        """Return provider name (e.g., 'google', 'microsoft')."""
        pass

    @property
    @abstractmethod
    def display_name(self) -> str:
        """Return human-readable provider name."""
        pass

    @property
    def is_authenticated(self) -> bool:
        """Check if provider is authenticated."""
        return self._authenticated

    @abstractmethod
    async def authenticate(self, credentials: Dict[str, Any]) -> bool:
        """
        Authenticate with the calendar service.

        Args:
            credentials: Provider-specific credentials

        Returns:
            True if authentication successful
        """
        pass

    @abstractmethod
    async def refresh_auth(self) -> bool:
        """
        Refresh authentication tokens.

        Returns:
            True if refresh successful
        """
        pass

    @abstractmethod
    async def get_calendars(self) -> List[Dict[str, str]]:
        """
        Get list of available calendars.

        Returns:
            List of calendar info dicts with 'id' and 'name'
        """
        pass

    @abstractmethod
    async def get_events(
        self,
        calendar_id: str,
        time_min: datetime,
        time_max: datetime,
        max_results: int = 100
    ) -> List[CalendarEvent]:
        """
        Get events from a calendar.

        Args:
            calendar_id: Calendar ID to fetch from
            time_min: Start of time range
            time_max: End of time range
            max_results: Maximum events to return

        Returns:
            List of calendar events
        """
        pass

    async def get_upcoming_events(
        self,
        calendar_id: str,
        hours: int = 24,
        max_results: int = 20
    ) -> List[CalendarEvent]:
        """
        Get upcoming events.

        Args:
            calendar_id: Calendar ID
            hours: Hours to look ahead
            max_results: Maximum events

        Returns:
            List of upcoming events sorted by start time
        """
        from datetime import timezone

        now = datetime.now(timezone.utc)
        time_max = now + timedelta(hours=hours)

        events = await self.get_events(
            calendar_id=calendar_id,
            time_min=now,
            time_max=time_max,
            max_results=max_results
        )

        # Sort by start time
        events.sort(key=lambda e: e.start_time)

        return events

    async def get_next_meeting(self, calendar_id: str) -> Optional[CalendarEvent]:
        """
        Get the next meeting with a video link.

        Args:
            calendar_id: Calendar ID

        Returns:
            Next meeting event, or None
        """
        events = await self.get_upcoming_events(calendar_id, hours=24)

        for event in events:
            if event.has_video_meeting and event.status == "confirmed":
                return event

        return None

    async def get_current_or_next_meeting(
        self,
        calendar_id: str
    ) -> Optional[CalendarEvent]:
        """
        Get current meeting (if in one) or next upcoming meeting.

        Args:
            calendar_id: Calendar ID

        Returns:
            Current or next meeting, or None
        """
        events = await self.get_upcoming_events(calendar_id, hours=24)

        for event in events:
            if not event.has_video_meeting or event.status != "confirmed":
                continue

            # If meeting is happening now, return it
            if event.is_happening_now():
                return event

            # If meeting hasn't started yet, it's the next one
            if event.time_until_start() > timedelta(0):
                return event

        return None

    def _extract_meeting_info(self, event: CalendarEvent) -> None:
        """
        Extract meeting URL and platform from event fields.

        Updates event in place with meeting_url and meeting_platform.
        """
        # Check location field
        if event.location:
            url = extract_meeting_url(event.location, self.jitsi_domains, self.bigbluebutton_domains, self.lasuite_meet_domains,
                                      self.nextcloud_talk_domains,
                                      self.element_call_domains)
            if url:
                event.meeting_url = url
                event.meeting_platform = detect_meeting_platform(url, self.jitsi_domains, self.bigbluebutton_domains, self.lasuite_meet_domains,
                                                                 self.nextcloud_talk_domains,
                                                                 self.element_call_domains)
                return

        # Check description
        if event.description:
            url = extract_meeting_url(event.description, self.jitsi_domains, self.bigbluebutton_domains,
                                      self.lasuite_meet_domains, self.nextcloud_talk_domains, self.element_call_domains)
            if url:
                event.meeting_url = url
                event.meeting_platform = detect_meeting_platform(url, self.jitsi_domains, self.bigbluebutton_domains, self.lasuite_meet_domains,
                                                                 self.nextcloud_talk_domains,
                                                                 self.element_call_domains)
                return
