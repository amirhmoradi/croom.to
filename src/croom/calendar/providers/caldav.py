"""
A calendar on the organization's own server, through CalDAV (RFC 4791), as the room's calendar (spec 2026-12-07 CalDAV).

The room signs in to the server as its own account (HTTP Basic: a user name and, on Nextcloud, an app password), over TLS checked
against the room computer's system store, always. It finds its calendar from the address Settings gives (the calendar's own address,
or the server's, from which it follows the principal and the calendar home: RFC 6764 and RFC 4791), and reads the week every poll
with a calendar-query REPORT that asks the server to expand recurring events; a server that does not is expanded on the device
(croom.calendar.ical).

It books in that calendar as the room does in Google's: Use now and Book room PUT a resource of the room's own (croom-<id>.ics) with
If-None-Match, so a create whose answer was lost is never made twice; End now moves the end of the room's own booking, or marks a
meeting booked elsewhere free (TRANSP:TRANSPARENT), with If-Match on the etag read just before; Cancel deletes the room's own. A
calendar that refuses a write (HTTP 403) is CalendarWriteRefused, and the booking waits as a Google room's does.

The password is never logged and never sent anywhere but the server named in Settings: a redirect to another server is refused. The
server's own error texts are never logged either.

Verified against a stand-in CalDAV server (tests/unit/calendar/caldav_stand_in.py) and tried by hand against Radicale and Nextcloud
in containers, never in a real room.
"""

import asyncio
import base64
import json
import logging
import re
import ssl
import uuid
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urljoin, urlsplit

import aiohttp

from croom.calendar import ical
from croom.calendar.providers.base import (
    CalendarEvent,
    CalendarProvider,
    CalendarWriteRefused,
    invitation_passcode,
)
from croom.calendar.providers.microsoft import choose_link

logger = logging.getLogger(__name__)

PASSWORD_KEY = "password"            # the one value of the credentials file Settings saves
MAX_PASSWORD_FILE = 64 * 1024
MAX_ANSWER = 8 * 1024 * 1024         # a week's REPORT larger than this is not read
REQUEST_TIMEOUT_S = 30
MAX_REDIRECTS = 5
CONFLICT_TRIES = 3                   # a write refused for a changed etag (412) is read and written again, this often in all
BOOKING_TAG = "croom-"               # a booking's resource is croom-<id>.ics, its UID croom-<id>@croom
OWN_BOOKING = re.compile(r"[0-9A-Za-z]{1,40}")
DAV, CALDAV = "DAV:", "urn:ietf:params:xml:ns:caldav"
NS = {"d": DAV, "c": CALDAV}
# Where a booking's meeting link is looked for, after the conference properties: the order the spec gives (section 3.7)
LINK_PROPERTIES = ("CONFERENCE", "X-GOOGLE-CONFERENCE", "X-MICROSOFT-SKYPETEAMSMEETINGURL", "URL")
ID_SEPARATOR = "|"                   # between a resource's name and an occurrence's recurrence id, in an event's id
PASSWORD_WORDS = ("check the user name, and the password saved in Settings (on Nextcloud, an app password from Settings, Security, "
                  "Devices & sessions)")
TLS_WORDS = ("if the server's certificate is from your organization's own authority, add that authority to the room computer's "
             "system store (update-ca-certificates)")


class CalDAVError(RuntimeError):
    """The calendar server did not give what was asked: the words are for the journal and the check, and hold nothing secret. `status`
    is the HTTP status, when there was one."""

    def __init__(self, words: str, status: Optional[int] = None):
        super().__init__(words)
        self.status = status


class CalDAVSignInError(CalDAVError):
    """The server refused the user name or the password, or its certificate is not trusted, or it could not be reached."""


def read_password(path: str) -> str:
    """The password in the credentials file Settings saves ({"password": "..."}); ValueError, in words, when the file is not one. The
    password is returned and never logged."""
    try:
        with open(path, "rb") as f:
            raw = f.read(MAX_PASSWORD_FILE + 1)
    except OSError as e:
        raise ValueError(f"credentials file not found or unreadable: {path} ({e.strerror or type(e).__name__})") from None
    try:
        data = json.loads(raw.decode("utf-8")) if len(raw) <= MAX_PASSWORD_FILE else None
    except (UnicodeDecodeError, ValueError):
        data = None
    password = data.get(PASSWORD_KEY) if isinstance(data, dict) else None
    if not isinstance(password, str) or not password:
        raise ValueError(f'{path} is not a CalDAV credentials file: it has no "{PASSWORD_KEY}"')
    return password


def url_problem(url: Any) -> Optional[str]:
    """Why a calendar address cannot be used, or None: it must be https:// (the password goes with every request) and name a host."""
    if not isinstance(url, str) or not url.strip():
        return "caldav_url is empty; put the calendar's address, or the server's, in the config"
    text = url.strip()
    if len(text) > 2048 or any(ch.isspace() for ch in text):
        return "caldav_url must be one address of at most 2048 characters"
    parts = urlsplit(text)
    if parts.scheme.lower() != "https":
        return f"caldav_url must start with https:// (the password is sent with every request), not {text[:60]!r}"
    if not parts.hostname or parts.username or parts.password:
        return "caldav_url must name the server, with no user name or password in it"
    return None


def username_problem(username: Any) -> Optional[str]:
    if not isinstance(username, str) or not username.strip():
        return "caldav_username is empty; put the room's user name on the calendar server in the config"
    if ":" in username or any(ord(ch) < 32 for ch in username) or len(username) > 254:
        return "caldav_username must be a user name with no colon, of at most 254 characters"
    return None


def _origin(url: str) -> Tuple[str, str, int]:
    parts = urlsplit(url)
    return parts.scheme.lower(), (parts.hostname or "").lower(), parts.port or (443 if parts.scheme.lower() == "https" else 80)


def _segment(href: str) -> str:
    """A resource's name in its calendar (the last part of its path, as the server wrote it)."""
    return href.rstrip("/").rsplit("/", 1)[-1]


def booking_segment(booking_id: str) -> str:
    return f"{BOOKING_TAG}{booking_id}.ics"


def split_id(event_id: str) -> Tuple[str, Optional[str]]:
    """An event's id as the resource it is in and, for an occurrence of a series, its recurrence id."""
    segment, _, rid = str(event_id).partition(ID_SEPARATOR)
    if not segment or "/" in segment or segment in (".", ".."):
        raise CalDAVError("an event id that is not one of this calendar's")
    return segment, (rid or None)


def _calendar_query(start: datetime, end: datetime) -> str:
    s, e = ical.utc_text(start), ical.utc_text(end)
    return ('<?xml version="1.0" encoding="utf-8"?>'
            f'<c:calendar-query xmlns:d="{DAV}" xmlns:c="{CALDAV}">'
            f'<d:prop><d:getetag/><c:calendar-data><c:expand start="{s}" end="{e}"/></c:calendar-data></d:prop>'
            '<c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT">'
            f'<c:time-range start="{s}" end="{e}"/>'
            '</c:comp-filter></c:comp-filter></c:filter></c:calendar-query>')


def _propfind(*props: str) -> str:
    inner = "".join(f"<{p}/>" for p in props)
    return (f'<?xml version="1.0" encoding="utf-8"?><d:propfind xmlns:d="{DAV}" xmlns:c="{CALDAV}">'
            f'<d:prop>{inner}</d:prop></d:propfind>')


def multistatus(text: str) -> List[Tuple[str, Dict[str, ET.Element]]]:
    """A 207 answer as (href, {property's tag: its element}) for each response, the properties found (200) only."""
    try:
        root = ET.fromstring(text)
    except ET.ParseError:
        raise CalDAVError("the calendar server's answer was not understood (not XML)") from None
    found = []
    for response in root.findall("d:response", NS):
        href = (response.findtext("d:href", default="", namespaces=NS) or "").strip()
        props: Dict[str, ET.Element] = {}
        for propstat in response.findall("d:propstat", NS):
            status = propstat.findtext("d:status", default="", namespaces=NS) or ""
            if " 200 " not in f" {status} " and not re.search(r"\s2\d\d(\s|$)", status):
                continue
            for prop in propstat.findall("d:prop", NS):
                for child in prop:
                    props[child.tag] = child
        if href:
            found.append((href, props))
    return found


def _href_in(element: Optional[ET.Element]) -> Optional[str]:
    if element is None:
        return None
    href = element.findtext("d:href", default="", namespaces=NS).strip()
    return href or None


def _is_calendar(props: Dict[str, ET.Element]) -> bool:
    kind = props.get(f"{{{DAV}}}resourcetype")
    return kind is not None and kind.find("c:calendar", NS) is not None


def _writable(props: Dict[str, ET.Element]) -> bool:
    """Whether the account may write to a collection, by its current-user-privilege-set (RFC 3744); True when the server does not say."""
    privileges = props.get(f"{{{DAV}}}current-user-privilege-set")
    if privileges is None:
        return True
    names = {child.tag for privilege in privileges.findall("d:privilege", NS) for child in privilege}
    return bool(names & {f"{{{DAV}}}{name}" for name in ("write", "write-content", "all", "bind")})


def _holds_events(props: Dict[str, ET.Element]) -> bool:
    components = props.get(f"{{{CALDAV}}}supported-calendar-component-set")
    if components is None or not list(components):
        return True
    return any((comp.get("name") or "").upper() == "VEVENT" for comp in components)


def _name(props: Dict[str, ET.Element], fallback: str) -> str:
    element = props.get(f"{{{DAV}}}displayname")
    text = (element.text or "").strip() if element is not None else ""
    return text or fallback


class CalDAVCalendarProvider(CalendarProvider):
    """
    One calendar on a CalDAV server, read and booked in as the room's own account.

    The calendar's id, wherever one is asked for, is the address Settings gives (`calendar.caldav_url`); the calendar it leads to is
    found once (get_calendar) and kept. `ssl_context` is the system store's unless a test stands in for it.
    """

    def __init__(self, ssl_context: Optional[ssl.SSLContext] = None):
        super().__init__()
        self._ssl = ssl_context or ssl.create_default_context()
        self._url = ""
        self._username = ""
        self._password = ""
        self._collections: Dict[str, Tuple[str, str]] = {}   # the address given: (the calendar's URL, its name)
        self._unreadable: Optional[str] = None
        self._said: set = set()
        self.problem: Optional[str] = None   # why the last sign-in failed, in words

    @property
    def name(self) -> str:
        return "caldav"

    @property
    def display_name(self) -> str:
        return "CalDAV"

    # -- signing in

    async def authenticate(self, credentials: Dict[str, Any]) -> bool:
        """
        See that the server answers this account: True when it does.

        Args:
            credentials: 'url', 'username', and the password as 'password_file' (the file Settings saves) or 'password'.

        False, with the reason in `problem`, when a value is missing, the certificate is not trusted, the password is refused, or the
        server cannot be reached.
        """
        self._authenticated = False
        self.problem = None
        url, username = credentials.get("url"), credentials.get("username")
        try:
            reason = url_problem(url) or username_problem(username)
            if reason:
                raise ValueError(reason)
            password = credentials.get("password")
            if not password:
                password = read_password(str(credentials.get("password_file") or ""))
        except ValueError as e:
            self.problem = str(e)
            return False
        self._url, self._username, self._password = url.strip(), username.strip(), password
        try:
            async with self._session() as session:
                await self._request(session, "PROPFIND", self._url, body=_propfind("d:current-user-principal", "d:resourcetype"),
                                    headers={"Depth": "0"})
        except CalDAVError as e:
            self.problem = str(e)
            return False
        self._authenticated = True
        self._credentials = {"url": self._url, "username": self._username}   # never the password
        logger.info("CalDAV sign-in successful")
        return True

    async def refresh_auth(self) -> bool:
        return bool(self._password)

    def _session(self) -> aiohttp.ClientSession:
        return aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=REQUEST_TIMEOUT_S))

    async def _request(self, session: aiohttp.ClientSession, method: str, url: str, body: Optional[str] = None,
                       headers: Optional[Dict[str, str]] = None, follow: bool = True) -> Tuple[int, Dict[str, str], str, str]:
        """One request of the server, with the room's account: (status, headers, text, the URL that answered). Redirects are followed
        for a read, to the same server only. A 401 is CalDAVSignInError; a certificate the device does not trust, or a server out of
        reach, is CalDAVSignInError too. Any other status is the caller's to judge."""
        if _origin(url) != _origin(self._url):
            raise CalDAVError("the calendar server sent the room to another server: the password is not sent there, and the read "
                              "was stopped")
        sent = dict(headers or {})
        sent["Authorization"] = "Basic " + base64.b64encode(f"{self._username}:{self._password}".encode("utf-8")).decode("ascii")
        if body is not None and "Content-Type" not in sent:
            sent["Content-Type"] = "application/xml; charset=utf-8"
        for _ in range(MAX_REDIRECTS + 1):
            try:
                async with session.request(method, url, data=body.encode("utf-8") if body is not None else None, headers=sent,
                                           ssl=self._ssl, allow_redirects=False) as response:
                    status = response.status
                    answer_headers = {k.title(): v for k, v in response.headers.items()}
                    raw = await response.content.read(MAX_ANSWER + 1)
            except aiohttp.ClientConnectorCertificateError as e:
                why = getattr(getattr(e, "certificate_error", None), "verify_message", None) or "it could not be verified"
                raise CalDAVSignInError(f"The calendar server's certificate is not trusted by this device ({why}): {TLS_WORDS}") from None
            except aiohttp.ClientSSLError as e:
                raise CalDAVSignInError(f"No TLS connection could be made with the calendar server ({type(e).__name__}): check "
                                        "that the address is the server's https:// address") from None
            except (aiohttp.ClientError, asyncio.TimeoutError) as e:
                raise CalDAVSignInError(f"The calendar server could not be reached ({type(e).__name__}): check the address, and "
                                        "that this device can reach the server") from None
            if len(raw) > MAX_ANSWER:
                raise CalDAVError("the calendar server's answer was too large to read")
            text = raw.decode("utf-8", errors="replace")
            if status in (301, 302, 303, 307, 308) and follow and method in ("PROPFIND", "REPORT", "GET"):
                location = answer_headers.get("Location")
                if not location:
                    break
                target = urljoin(url, location)
                if _origin(target) != _origin(self._url):
                    raise CalDAVError("the calendar server sent the room to another server: the password is not sent there, and "
                                      "the read was stopped")
                url = target
                continue
            if status == 401:
                raise CalDAVSignInError(f"The calendar server refused the user name or the password (HTTP 401): {PASSWORD_WORDS}",
                                        401)
            return status, answer_headers, text, url
        raise CalDAVError(f"the calendar server redirected the room more than {MAX_REDIRECTS} times")

    # -- finding the calendar

    async def get_calendars(self) -> List[Dict[str, str]]:
        """The room is given the one calendar it reads: there is no list to choose from."""
        return []

    def unreadable_words(self, calendar_id: str) -> str:
        """What to do when the calendar cannot be found or read, for the journal and the check command."""
        return self._unreadable or (f"Calendar {calendar_id} not found or not open to {self._username or 'the room'}: check the "
                                    "address, and that the room's account may read and write it")

    async def get_calendar(self, calendar_id: str) -> Dict[str, str]:
        """
        The calendar the address leads to: {"id": the address, "name": its name, "url": the calendar's own address}.

        Raises LookupError when the address leads to no calendar of events, or to several (unreadable_words then says which and what to
        do). Other failures propagate as CalDAVError.
        """
        if not self._authenticated:
            raise RuntimeError("Not authenticated")
        url, name = await self._collection(calendar_id, fresh=True)
        return {"id": calendar_id.strip(), "name": name, "url": url}

    async def _collection(self, calendar_id: str, fresh: bool = False) -> Tuple[str, str]:
        key = calendar_id.strip()
        if key in self._collections and not fresh:
            return self._collections[key]
        self._unreadable = None
        async with self._session() as session:
            found = await self._find(session, key)
        self._collections[key] = found
        return found

    def _lookup_error(self, words: str) -> LookupError:
        self._unreadable = words
        return LookupError(words)

    async def _props(self, session, url: str, depth: str, *props: str) -> Tuple[List[Tuple[str, Dict[str, ET.Element]]], str]:
        status, _, text, answered = await self._request(session, "PROPFIND", url, body=_propfind(*props), headers={"Depth": depth})
        if status == 207:
            return multistatus(text), answered
        if status in (403, 404):
            raise self._lookup_error(f"The calendar server has nothing at {url} for {self._username} (HTTP {status}): check the "
                                     "address in Settings")
        if status in (400, 405, 501):
            raise self._lookup_error(f"{url} is not a CalDAV address (HTTP {status}): put the calendar's own address, or the "
                                     "server's https:// address, in Settings")
        raise CalDAVError(f"The calendar server answered HTTP {status}", status)

    async def _find(self, session, url: str) -> Tuple[str, str]:
        """The calendar an address leads to (spec section 3.1): itself, or the one calendar of events in the account's home."""
        try:
            answers, answered = await self._props(session, url, "0", "d:resourcetype", "d:displayname", "d:current-user-principal")
        except LookupError:
            if urlsplit(url).path.strip("/"):
                raise
            answers, answered = [], url      # a server's root that answers nothing: its well-known address is asked below
        own = next((props for href, props in answers if urljoin(answered, href).rstrip("/") == answered.rstrip("/")),
                   answers[0][1] if answers else {})
        if _is_calendar(own):
            return answered, _name(own, answered)
        principal = _href_in(own.get(f"{{{DAV}}}current-user-principal"))
        base = answered
        if not principal:
            parts = urlsplit(url)
            well_known = f"{parts.scheme}://{parts.netloc}/.well-known/caldav"
            try:
                answers, base = await self._props(session, well_known, "0", "d:current-user-principal")
            except LookupError:
                answers = []
            principal = next((_href_in(props.get(f"{{{DAV}}}current-user-principal")) for _, props in answers
                              if props.get(f"{{{DAV}}}current-user-principal") is not None), None)
        if not principal:
            raise self._lookup_error(f"{url} is neither a calendar nor a CalDAV server's address that names the room's account: put "
                                     "the calendar's own address in Settings")
        answers, base = await self._props(session, urljoin(base, principal), "0", "c:calendar-home-set")
        home = next((_href_in(props.get(f"{{{CALDAV}}}calendar-home-set")) for _, props in answers
                     if props.get(f"{{{CALDAV}}}calendar-home-set") is not None), None)
        if not home:
            raise self._lookup_error(f"The calendar server names no calendars for {self._username}: put the calendar's own address "
                                     "in Settings")
        answers, base = await self._props(session, urljoin(base, home), "1", "d:resourcetype", "d:displayname",
                                          "c:supported-calendar-component-set", "d:current-user-privilege-set")
        found = [(urljoin(base, href), _name(props, _segment(href)), _writable(props)) for href, props in answers
                 if _is_calendar(props) and _holds_events(props)]
        # A calendar the account may only read (Nextcloud's "Contact birthdays", a subscription) is not the room's own: the room books
        # in its calendar. With no calendar it may write to, the one it may read is still the room's, and the check says it cannot book.
        calendars = [(url, name) for url, name, can_write in found if can_write] or [(url, name) for url, name, _ in found]
        if len(calendars) == 1:
            return calendars[0]
        if not calendars:
            raise self._lookup_error(f"{self._username} has no calendar of events on the server: make one, or share the room's "
                                     "calendar with this account for writing")
        listed = "; ".join(f"{name}: {address}" for address, name in calendars[:10])
        raise self._lookup_error(f"{self._username} has {len(calendars)} calendars on the server ({listed}): put the address of "
                                 "the room's own in Settings")

    # -- reading

    async def get_events(
        self,
        calendar_id: str,
        time_min: datetime,
        time_max: datetime,
        max_results: int = 100
    ) -> List[CalendarEvent]:
        """The calendar's bookings between two moments, in start order, every occurrence of a series one. Failures propagate
        (CalDAVError): the calendar service keeps its last good list."""
        if not self._authenticated:
            return []
        if time_min.tzinfo is None:
            time_min = time_min.replace(tzinfo=timezone.utc)
        if time_max.tzinfo is None:
            time_max = time_max.replace(tzinfo=timezone.utc)
        collection, _ = await self._collection(calendar_id)
        async with self._session() as session:
            status, _, text, answered = await self._request(session, "REPORT", collection, body=_calendar_query(time_min, time_max),
                                                            headers={"Depth": "1"})
        if status != 207:
            if status in (403, 404):
                raise CalDAVError(f"The calendar could not be read (HTTP {status}): {self.unreadable_words(calendar_id)}", status)
            raise CalDAVError(f"The calendar server answered HTTP {status} to the week's read", status)
        events: Dict[str, CalendarEvent] = {}
        for href, props in multistatus(text):
            data = props.get(f"{{{CALDAV}}}calendar-data")
            if data is None or not (data.text or "").strip():
                continue
            reading = ical.read_events([data.text], time_min, time_max)
            for why in reading.skipped:
                self._say(f"A CalDAV event was left out: {why}")
            for part in reading.not_expanded:
                self._say(f"A recurring CalDAV event has a rule the room does not expand ({part}): it shows its first occurrence "
                          "only. Servers that expand recurring events themselves (Nextcloud, Radicale) do not need this")
            for occurrence in reading.occurrences:
                event = self._event(_segment(href), occurrence, calendar_id)
                if event is not None:
                    events.setdefault(event.id, event)
        found = sorted(events.values(), key=lambda e: e.start_time)[:max_results]
        logger.debug(f"Fetched {len(found)} events from the CalDAV calendar")
        return found

    def _say(self, words: str) -> None:
        if words not in self._said:
            self._said.add(words)
            logger.warning(words)

    def _event(self, segment: str, occurrence: ical.Occurrence, calendar_id: str) -> Optional[CalendarEvent]:
        event = occurrence.event
        try:
            location, description = event.text("LOCATION"), event.text("DESCRIPTION")
            conference = [p.value.strip() for name in LINK_PROPERTIES for p in event.all(name)]
            # A link on one of the room's own servers, for every platform it names servers for, as the other calendars read it; a
            # Nextcloud Talk conversation that Nextcloud Calendar puts in the location is one on its Talk servers (spec 2026-12-08
            # Nextcloud Talk)
            meeting_url, platform = choose_link(None, *conference, location, description, jitsi_domains=self.jitsi_domains,
                                                joins_teams=self.joins_teams,
                                                bigbluebutton_domains=self.bigbluebutton_domains,
                                                lasuite_meet_domains=self.lasuite_meet_domains,
                                                nextcloud_talk_domains=self.nextcloud_talk_domains,
                                                element_call_domains=self.element_call_domains)
            private = event.text("CLASS").strip().upper() in ("PRIVATE", "CONFIDENTIAL")
            attendees, response = [], "accepted"
            me = self._username.lower()
            for attendee in event.all("ATTENDEE"):
                address = re.sub(r"(?i)^mailto:", "", attendee.value.strip())
                attendees.append(address)
                if me and address.lower() == me:
                    response = {"DECLINED": "declined", "TENTATIVE": "tentative", "NEEDS-ACTION": "needsAction"}.get(
                        attendee.params.get("PARTSTAT", "").upper(), "accepted")
            tag = event.text("X-CROOM-BOOKING").strip()
            status = event.text("STATUS").strip().upper()
            return CalendarEvent(
                id=segment + (ID_SEPARATOR + occurrence.recurrence_id if occurrence.recurrence_id else ""),
                title="Private meeting" if private else (event.text("SUMMARY").strip() or "No Title"),
                start_time=occurrence.start,
                end_time=occurrence.end,
                meeting_url=meeting_url,
                meeting_platform=platform,
                meeting_passcode=invitation_passcode(meeting_url, platform, location, description),
                organizer=re.sub(r"(?i)^mailto:", "", event.get("ORGANIZER").value.strip()) if event.get("ORGANIZER") else "",
                description=description,
                location=location,
                calendar_id=calendar_id,
                is_all_day=occurrence.all_day,
                is_recurring=occurrence.recurrence_id is not None,
                recurrence_id=occurrence.uid if occurrence.recurrence_id else None,
                status="cancelled" if status == "CANCELLED" else ("tentative" if status == "TENTATIVE" else "confirmed"),
                attendees=attendees,
                response_status=response,
                booking_id=tag if OWN_BOOKING.fullmatch(tag) else None,
            )
        except (KeyError, ValueError, TypeError, AttributeError) as e:
            logger.error(f"Could not read a CalDAV event ({type(e).__name__}); it is left out")
            return None

    # -- the room's own bookings (spec section 3.8). The method names and arguments are the Google provider's, so RoomBookings drives
    # either. A write the account may not make (HTTP 403) is CalendarWriteRefused; anything else that fails is the server out of reach
    # or busy (CalDAVError), and the booking waits. A resource that has gone (404) needs no change.

    async def _resource(self, calendar_id: str, segment: str) -> str:
        collection, _ = await self._collection(calendar_id)
        return collection.rstrip("/") + "/" + segment

    async def _write(self, method: str, url: str, text: Optional[str] = None, headers: Optional[Dict[str, str]] = None) -> int:
        if not self._authenticated:
            raise CalDAVError("the calendar server is not signed in to")
        sent = dict(headers or {})
        if text is not None:
            sent["Content-Type"] = "text/calendar; charset=utf-8"
        async with self._session() as session:
            status, _, _, _ = await self._request(session, method, url, body=text, headers=sent, follow=False)
        if status == 403:
            raise CalendarWriteRefused("The calendar server refused the change (HTTP 403): the room's account may not write to "
                                       "this calendar")
        return status

    async def _get(self, url: str) -> Tuple[int, Optional[str], str]:
        """A resource: (status, its etag, its text)."""
        if not self._authenticated:
            raise CalDAVError("the calendar server is not signed in to")
        async with self._session() as session:
            status, headers, text, _ = await self._request(session, "GET", url, headers={"Accept": "text/calendar"})
        return status, headers.get("Etag"), text

    async def find_booking(self, calendar_id: str, booking_id: str) -> Optional[str]:
        """The id of the room's booking `booking_id` in the calendar, or None: its resource is named after it, so a create whose answer
        was lost is found by name."""
        segment = booking_segment(booking_id)
        status, _, _ = await self._get(await self._resource(calendar_id, segment))
        if status == 200:
            return segment
        if status in (404, 410):
            return None
        raise CalDAVError(f"The calendar server answered HTTP {status} when the room looked for its booking", status)

    async def create_booking(self, calendar_id: str, booking_id: Optional[str], title: str, start: datetime, end: datetime,
                             description: str) -> str:
        """A booking in the calendar, a resource of its own named after the room's id for it (none when `booking_id` is None: the
        check's own event), written only where nothing is (If-None-Match). The event's id."""
        own = booking_id if booking_id is not None else "check-" + uuid.uuid4().hex[:12]
        segment = booking_segment(own)
        text = ical.booking_text(f"{BOOKING_TAG}{own}@croom", booking_id, title, start, end, description)
        status = await self._write("PUT", await self._resource(calendar_id, segment), text, {"If-None-Match": "*"})
        if status in (200, 201, 204):
            return segment
        if status == 412 and booking_id is not None:
            return segment       # it is there already: an earlier create whose answer was lost
        raise CalDAVError(f"The calendar server answered HTTP {status} to a new booking", status)

    async def _rewrite(self, calendar_id: str, event_id: str, change) -> None:
        """Read a resource, change it, and write it back only if nobody changed it meanwhile (If-Match), reading again after a 412.
        A resource that has gone needs no change."""
        segment, _ = split_id(event_id)
        url = await self._resource(calendar_id, segment)
        for _ in range(CONFLICT_TRIES):
            status, etag, text = await self._get(url)
            if status in (404, 410):
                return
            if status != 200:
                raise CalDAVError(f"The calendar server answered HTTP {status} when the room read a booking to change it", status)
            try:
                new = change(text)
            except ical.ICalError as e:
                logger.warning(f"A CalDAV booking could not be changed ({e}); it is left as it is")
                return
            if not etag:
                # Without an ETag there is no If-Match to send, and a write could undo a change made elsewhere meanwhile (spec 3.8)
                raise CalDAVError("The calendar server sent no ETag for the booking, so the room does not change it: a change "
                                  "written blindly could undo one made elsewhere")
            status = await self._write("PUT", url, new, {"If-Match": etag})
            if status in (200, 201, 204):
                return
            if status in (404, 410):
                return
            if status != 412:
                raise CalDAVError(f"The calendar server answered HTTP {status} to a change of a booking", status)
        raise CalDAVError(f"The booking kept changing on the calendar server while the room changed it (HTTP 412, {CONFLICT_TRIES} "
                          "times): the room tries again at the next poll", 412)

    async def update_booking(self, calendar_id: str, event_id: str, title: str, start: datetime, end: datetime) -> None:
        await self._rewrite(calendar_id, event_id, lambda text: ical.move_booking(text, title, start, end))

    async def end_meeting_early(self, calendar_id: str, event_id: str, ended: datetime) -> None:
        """End now for a meeting booked elsewhere: the event, or the occurrence ended, is marked free (TRANSP:TRANSPARENT), which frees
        the room in the server's free/busy, changes nobody's answer and deletes nothing (spec section 3.8). The room's screens show it
        ended at `ended` from what the device kept."""
        _, rid = split_id(event_id)
        await self._rewrite(calendar_id, event_id, lambda text: ical.mark_free(text, rid))

    async def delete_booking(self, calendar_id: str, event_id: str) -> None:
        segment, _ = split_id(event_id)
        status = await self._write("DELETE", await self._resource(calendar_id, segment))
        if status not in (200, 202, 204, 404, 410):
            raise CalDAVError(f"The calendar server answered HTTP {status} to a cancelled booking", status)

    async def check_booking(self, calendar_id: str) -> None:
        """Prove the room can book in the calendar: a quarter hour on January 1, 2000, written and deleted at once, out of sight of any
        week anyone looks at. CalendarWriteRefused, with nothing written, when the account may only read."""
        start = datetime(2000, 1, 1, tzinfo=timezone.utc)
        event_id = await self.create_booking(calendar_id, None, "Croom booking check", start, start + timedelta(minutes=15),
                                             "Written and deleted by Croom, to see that the room can book in this calendar")
        await self.delete_booking(calendar_id, event_id)


def not_configured_reason(url: Any, username: Any, password_path: Any) -> Optional[str]:
    """Why a CalDAV calendar cannot be read yet, in words for the person setting up the room; None when it can. The password's file is
    opened to see that it is one, and nothing of it is kept or said."""
    reason = url_problem(url) or username_problem(username)
    if reason:
        return reason
    if not password_path:
        return "no caldav_credentials_path in the config: save the password in Settings, on the Calendar page"
    try:
        read_password(str(password_path))
    except ValueError as e:
        return str(e)
    return None

