"""
Microsoft 365 room calendar provider (specs 2026-11-29: the calendar, and booking in it).

Reads the bookings of one room mailbox through Microsoft Graph, as an application: an Entra app registration's client id and
client secret buy a token for Graph (the OAuth 2.0 client credentials grant), and the room mailbox's `calendarView` gives the
week, recurring meetings expanded into their occurrences, a page at a time.

It also writes the bookings made at the room's screens (Use now, Book room, Cancel, End now), when the application may: each is
an event in the room mailbox's calendar with no guests, tagged with the room's id for it in the event's `transactionId`, which
Graph gives back with the week and which is how the room knows its own. An application that may only read the mailbox is refused
with HTTP 403 (CalendarWriteRefused), and the room stays one that shows and joins its bookings while people book it in Outlook.

The token is kept in memory and asked for again five minutes before it runs out, or at once when Graph answers 401. A 429 or
503 is waited out when Graph asks for a few seconds, and otherwise remembered: nothing is asked of Graph again before the time
it named. Every other failure is raised, in words that hold no secret and no token, for the calendar service to report while it
keeps the last bookings it read.

A booking's link is the one the room can join: a Zoom or Google Meet link typed into the invitation wins over the Teams meeting
Outlook attaches, and the Teams meeting is the booking's link when the room joins Teams (spec 2026-11-29 Teams). A booking that
has only a link the room does not join (Webex, or Teams when the room does not join it) keeps its platform's name and no link,
so it is shown as a booking and never offered to join.

Verified against a stand-in for Graph only (tests/unit/calendar/test_microsoft_provider.py), never against a real tenant: the reads
and the writes alike.
"""

import asyncio
import json
import logging
import re
import time as clock
from datetime import datetime, time, timedelta, timezone
from email.utils import parsedate_to_datetime
from typing import Any, Dict, List, Optional, Sequence
from urllib.parse import quote
from zoneinfo import ZoneInfo

import aiohttp
from yarl import URL

from croom.calendar.providers.base import (
    CalendarEvent,
    CalendarProvider,
    CalendarWriteRefused,
    MeetingPlatform,
    detect_meeting_platform,
    extract_meeting_urls,
    invitation_passcode,
)
from croom.links import link_teams_meeting

logger = logging.getLogger(__name__)

GRAPH_URL = "https://graph.microsoft.com/v1.0"
LOGIN_URL = "https://login.microsoftonline.com"
SCOPE = "https://graph.microsoft.com/.default"
SECRET_KEY = "client_secret"         # the one value of the credentials file
MAX_SECRET_FILE = 64 * 1024
TOKEN_MARGIN_S = 300                 # a token is asked for again this long before it runs out
REQUEST_TIMEOUT_S = 30
PAGE_SIZE = 50                       # events asked for per page ($top); Graph may give fewer
MAX_PAGES = 40
WAIT_AT_MOST_S = 10                  # a Retry-After up to this long is waited out; a longer one fails the read and is kept to
RETRIES = 2                          # how often one request is tried again after a 429 or a 503
RETRY_DEFAULT_S = 5                  # when Graph names no wait
# Times in UTC, and the invitation as text, not HTML: the passcode and the link are read from it
PREFER = 'outlook.timezone="UTC", outlook.body-content-type="text"'
SELECT = ("id,subject,start,end,isAllDay,isCancelled,type,seriesMasterId,sensitivity,organizer,attendees,responseStatus,"
          "location,body,bodyPreview,onlineMeeting,onlineMeetingUrl,transactionId")
# A booking made at the room's screens carries the room's id for it in the event's transactionId, after this word: Graph keeps a
# transactionId as the application set it at the create, and gives it back with the event (spec 2026-11-29 booking, section 3.3)
BOOKING_TAG = "croom-"
OWN_BOOKING = re.compile(r"croom-([0-9A-Za-z]{1,40})")
# Where a booking's tag is looked for before a create (one whose answer was lost is found, not made twice): the week the room
# books in, and a week back for a booking that waited through a long outage
FIND_DAYS = 8
FIND_AT_MOST = 2000
# The tenant is part of the token address: its id or its domain, never one of the many-tenant names (an application signs in to one tenant)
TENANT = re.compile(r"[A-Za-z0-9]([A-Za-z0-9.-]{0,251}[A-Za-z0-9])?")
SHARED_TENANTS = ("common", "organizations", "consumers")
MAILBOX = re.compile(r"[^\s/@\\?#%]+@[^\s/@\\?#%]+")
JOINABLE = (MeetingPlatform.ZOOM, MeetingPlatform.GOOGLE_MEET, MeetingPlatform.JITSI, MeetingPlatform.BIGBLUEBUTTON,
            MeetingPlatform.LASUITE_MEET, MeetingPlatform.NEXTCLOUD_TALK, MeetingPlatform.ELEMENT_CALL)
RESPONSES = {"declined": "declined", "tentativelyAccepted": "tentative", "none": "needsAction", "notResponded": "needsAction"}
# What Entra's refusals mean for the person who set the room up (the error's own text is never logged)
SIGN_IN_CODES = {
    7000215: "the client secret is wrong (paste the secret's Value, not its Secret ID)",
    7000222: "the client secret has expired: make a new one in the app registration and save it in Settings",
    700016: "there is no application with this client ID in the tenant",
    90002: "there is no tenant with this ID",
    900023: "the tenant ID is not a tenant's ID or domain",
    7000229: "the application has no service principal in the tenant",
}


class GraphError(RuntimeError):
    """Microsoft Graph, or the sign-in before it, did not give what was asked: the words are for the journal and the check command, and
    hold nothing secret. `status` is the HTTP status, when there was one."""

    def __init__(self, words: str, status: Optional[int] = None):
        super().__init__(words)
        self.status = status


class GraphSignInError(GraphError):
    """No token: the tenant, the client ID or the client secret was refused, or the sign-in service could not be reached."""


class GraphThrottled(GraphError):
    """Graph asked the room to wait longer than a read waits."""


def read_client_secret(path: str) -> str:
    """The client secret in the credentials file Settings saves ({"client_secret": "..."}); ValueError, in words, when the file is not
    one. The secret is returned and never logged."""
    try:
        with open(path, "rb") as f:
            raw = f.read(MAX_SECRET_FILE + 1)
    except OSError as e:
        raise ValueError(f"credentials file not found or unreadable: {path} ({e.strerror or type(e).__name__})") from None
    try:
        data = json.loads(raw.decode("utf-8")) if len(raw) <= MAX_SECRET_FILE else None
    except (UnicodeDecodeError, ValueError):
        data = None
    secret = data.get(SECRET_KEY) if isinstance(data, dict) else None
    if not isinstance(secret, str) or not secret.strip():
        raise ValueError(f'{path} is not a Microsoft credentials file: it has no "{SECRET_KEY}"')
    return secret.strip()


def tenant_problem(tenant: Any) -> Optional[str]:
    """Why a tenant ID cannot be used, or None."""
    if not isinstance(tenant, str) or not tenant.strip():
        return "microsoft_tenant_id is empty; put the Directory (tenant) ID in the config"
    if tenant.strip().lower() in SHARED_TENANTS or not TENANT.fullmatch(tenant.strip()):
        return f"microsoft_tenant_id must be the tenant's own ID or domain, not {tenant.strip()!r}"
    return None


def mailbox_problem(mailbox: Any) -> Optional[str]:
    """Why a room mailbox address cannot be used, or None."""
    if not isinstance(mailbox, str) or not mailbox.strip():
        return "microsoft_room_mailbox is empty; put the room mailbox's address in the config"
    if not MAILBOX.fullmatch(mailbox.strip()):
        return f"microsoft_room_mailbox must be the room mailbox's address (room@example.com), not {mailbox.strip()!r}"
    return None


def _retry_after(value: Optional[str], now: Optional[datetime] = None) -> float:
    """The seconds a Retry-After header asks for: a number, or a date."""
    text = (value or "").strip()
    if not text:
        return float(RETRY_DEFAULT_S)
    try:
        return max(0.0, float(text))
    except ValueError:
        pass
    try:
        until = parsedate_to_datetime(text)
    except (TypeError, ValueError):
        return float(RETRY_DEFAULT_S)
    if until.tzinfo is None:
        until = until.replace(tzinfo=timezone.utc)
    return max(0.0, (until - (now or datetime.now(timezone.utc))).total_seconds())


def _graph_time(value: Dict[str, Any]) -> datetime:
    """A Graph dateTimeTimeZone as an aware datetime. Graph is asked for UTC and names the zone it answered in; a zone that is not one
    the device knows (Graph's Windows names, when the preference was not applied) fails the read: a booking shown at the wrong hour is
    worse than the last good list."""
    text = value["dateTime"]
    moment = datetime.fromisoformat(re.sub(r"(\.\d{6})\d+", r"\1", text.replace("Z", "+00:00")))   # Graph writes seven decimals
    if moment.tzinfo is not None:
        return moment
    zone = (value.get("timeZone") or "UTC").strip()
    if zone.upper() in ("UTC", "ETC/UTC", "Z"):
        return moment.replace(tzinfo=timezone.utc)
    try:
        return moment.replace(tzinfo=ZoneInfo(zone))
    except (KeyError, ValueError, OSError):
        raise GraphError(f"Microsoft Graph answered in the time zone {zone!r}, not in UTC as asked: the bookings' times cannot be trusted") from None


def graph_moment(moment: datetime) -> Dict[str, str]:
    """A moment as the dateTimeTimeZone the room writes: the instant in UTC, which Graph and Exchange read alike whatever the device's
    zone is called. A time with no zone is the device's own clock."""
    if moment.tzinfo is None:
        moment = moment.astimezone()
    return {"dateTime": moment.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S"), "timeZone": "UTC"}


def booking_tag(booking_id: str) -> str:
    """The transactionId of the event of a booking made at the room's screens."""
    return BOOKING_TAG + booking_id


def tagged_booking(transaction_id: Any) -> Optional[str]:
    """The room's id for a booking, from its event's transactionId; None for an event made anywhere else (with none, or another's)."""
    match = OWN_BOOKING.fullmatch(transaction_id) if isinstance(transaction_id, str) else None
    return match.group(1) if match else None


def _all_day(moment: datetime) -> datetime:
    """An all-day booking's edge as the device's own midnight, so that it sorts with timed bookings (as the Google provider keeps a
    day). Graph gives a midnight; one that arrives shifted by a time zone is taken to the nearest midnight on the device's clock."""
    local = datetime.now().astimezone().tzinfo
    if moment.time() == time(0):
        return datetime(moment.year, moment.month, moment.day, tzinfo=local)
    there = moment.astimezone(local)
    day = there.date() + timedelta(days=1 if there.hour >= 12 else 0)
    return datetime(day.year, day.month, day.day, tzinfo=local)


def _text_of(body: Any) -> str:
    """The invitation as text. Graph is asked for text; when it answers in HTML all the same, the tags go."""
    if not isinstance(body, dict):
        return ""
    content = body.get("content") or ""
    if not isinstance(content, str):
        return ""
    if str(body.get("contentType", "")).lower() == "html":
        content = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", content)
        content = re.sub(r"<[^>]{0,2000}>", " ", content)
    return content


def choose_link(conference_url: Optional[str], *texts: str, jitsi_domains: Sequence[str] = (), joins_teams: bool = False,
                bigbluebutton_domains: Sequence[str] = (), lasuite_meet_domains: Sequence[str] = (),
                nextcloud_talk_domains: Sequence[str] = (),
                element_call_domains: Sequence[str] = ()):
    """(link, platform) for a booking: the first link the room can join, the Teams meeting Outlook attaches or one typed into the
    location or the invitation. A link on one of the room's Jitsi Meet servers (jitsi_domains, spec 2026-11-29) is one the room can
    join. A Teams meeting is one when the room joins Teams (joins_teams, spec 2026-11-29 Teams), after the others: a Zoom, Meet or
    Jitsi link typed into a Teams invitation is still the one joined. A booking with only a link the room cannot join (Webex, or Teams
    when the room does not join it) gives (None, that platform)."""
    found = ([conference_url] if conference_url else []) + [url for text in texts
                                                             for url in extract_meeting_urls(text, jitsi_domains, bigbluebutton_domains,
                                                                                                  lasuite_meet_domains,
                                                                                                  nextcloud_talk_domains,
                                                                                                  element_call_domains)]
    platforms = [(url, detect_meeting_platform(url, jitsi_domains, bigbluebutton_domains, lasuite_meet_domains, nextcloud_talk_domains, element_call_domains))

                                 for url in found]
    for url, platform in platforms:
        if platform in JOINABLE:
            return url, platform
    if joins_teams:
        for url, platform in platforms:
            if platform == MeetingPlatform.MICROSOFT_TEAMS and link_teams_meeting(url):
                return url, platform
    for _, platform in platforms:
        if platform != MeetingPlatform.UNKNOWN:
            return None, platform
    return None, MeetingPlatform.UNKNOWN


class MicrosoftCalendarProvider(CalendarProvider):
    """
    One room mailbox's calendar, read through Microsoft Graph with an application's own sign-in (client credentials), and booked in
    when the application may write to it.

    The calendar's id, wherever one is asked for, is the room mailbox's address. `graph_url` and `login_url` are Microsoft's unless a
    test stands in for them.
    """

    def __init__(self, graph_url: str = GRAPH_URL, login_url: str = LOGIN_URL):
        super().__init__()
        self._graph_url = graph_url.rstrip("/")
        self._login_url = login_url.rstrip("/")
        self._tenant = ""
        self._client_id = ""
        self._secret = ""
        self._token: Optional[str] = None
        self._token_until = 0.0          # on self._clock: when the token is asked for again
        self._wait_until = 0.0           # on self._clock: Graph asked for nothing before this
        self._lock = asyncio.Lock()
        self._clock = clock.monotonic
        self._sleep = asyncio.sleep
        self.problem: Optional[str] = None   # why the last sign-in failed, in words

    @property
    def name(self) -> str:
        return "microsoft"

    @property
    def display_name(self) -> str:
        return "Microsoft 365"

    # -- signing in

    async def authenticate(self, credentials: Dict[str, Any]) -> bool:
        """
        Sign in as the application: True when Entra gave a token.

        Args:
            credentials: 'tenant_id', 'client_id', and the secret as 'client_secret_file' (the file Settings saves) or
                'client_secret'.

        False, with the reason in `problem`, when a value is missing or refused, or the sign-in service cannot be reached.
        """
        self._authenticated = False
        self._token = None
        self.problem = None
        tenant, client_id = credentials.get("tenant_id"), credentials.get("client_id")
        try:
            reason = tenant_problem(tenant)
            if reason:
                raise ValueError(reason)
            if not isinstance(client_id, str) or not client_id.strip():
                raise ValueError("microsoft_client_id is empty; put the Application (client) ID in the config")
            secret = credentials.get("client_secret")
            if not secret:
                secret = read_client_secret(str(credentials.get("client_secret_file") or ""))
        except ValueError as e:
            self.problem = str(e)
            return False
        self._tenant, self._client_id, self._secret = tenant.strip(), client_id.strip(), secret
        try:
            async with self._session() as session:
                await self._fresh_token(session)
        except GraphError as e:
            self.problem = str(e)
            return False
        self._authenticated = True
        self._credentials = {"tenant_id": self._tenant, "client_id": self._client_id}   # never the secret
        logger.info("Microsoft 365 sign-in successful")
        return True

    async def refresh_auth(self) -> bool:
        """A token that is good for the next request: True when there is one."""
        if not self._secret:
            return False
        try:
            async with self._session() as session:
                await self._fresh_token(session)
        except GraphError as e:
            self.problem = str(e)
            return False
        return True

    def _session(self) -> aiohttp.ClientSession:
        return aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=REQUEST_TIMEOUT_S))

    async def _fresh_token(self, session: aiohttp.ClientSession) -> str:
        """The token, asked for again when there is none or it is about to run out."""
        async with self._lock:
            if self._token and self._clock() < self._token_until:
                return self._token
            self._token = None
            url = f"{self._login_url}/{quote(self._tenant, safe='')}/oauth2/v2.0/token"
            form = {"client_id": self._client_id, "client_secret": self._secret, "scope": SCOPE, "grant_type": "client_credentials"}
            try:
                async with session.post(url, data=form, allow_redirects=False) as response:
                    status = response.status
                    try:
                        answer = await response.json(content_type=None)
                    except ValueError:
                        answer = None
            except (aiohttp.ClientError, asyncio.TimeoutError) as e:
                # (the exception's own text is left out: it is the address that failed, which is enough said here)
                raise GraphSignInError(f"Microsoft's sign-in service could not be reached ({type(e).__name__}): check that this "
                                       "device can reach the internet") from None
            answer = answer if isinstance(answer, dict) else {}
            token = answer.get("access_token")
            if status != 200 or not isinstance(token, str) or not token:
                raise GraphSignInError(self._sign_in_words(status, answer), status)
            try:
                lifetime = max(0.0, float(answer.get("expires_in", 3600)))
            except (TypeError, ValueError):
                lifetime = 3600.0
            self._token = token
            self._token_until = self._clock() + max(lifetime - TOKEN_MARGIN_S, lifetime / 2)
            return token

    @staticmethod
    def _sign_in_words(status: int, answer: Dict[str, Any]) -> str:
        """Entra's refusal, by its code. Its description is left out: it is long, and the room's words say what to do."""
        codes = [code for code in answer.get("error_codes") or [] if isinstance(code, int)]
        known = next((SIGN_IN_CODES[code] for code in codes if code in SIGN_IN_CODES), None)
        error = answer.get("error") if isinstance(answer.get("error"), str) else ""
        what = ", ".join(filter(None, [re.sub(r"[^A-Za-z0-9_.-]", "", error)[:60]] + [f"AADSTS{code}" for code in codes[:3]]))
        return (f"Microsoft refused the sign-in (HTTP {status}{': ' + what if what else ''})"
                + (f": {known}" if known else ": check the tenant ID, the client ID and the client secret"))

    # -- asking Graph

    async def _get(self, session: aiohttp.ClientSession, url: Any, params: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """One GET of Graph, as JSON."""
        return await self._request(session, "GET", url, params)

    async def _request(self, session: aiohttp.ClientSession, method: str, url: Any, params: Optional[Dict[str, str]] = None,
                       body: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
        """One request of Graph: its JSON, or None for an answer with no body (204, a delete's). A 401 is answered with a new token,
        once; a 429 or a 503 with the wait Graph names, when it is short. A create (POST) is sent again after a 429 only: a 503 does
        not say that nothing was made, so the booking waits and is looked for before it is made again. A 403 on a write is the
        application not being allowed to change this mailbox (CalendarWriteRefused); anything else that is not a success is a
        GraphError."""
        wait = self._wait_until - self._clock()
        if wait > 0:
            raise GraphThrottled(f"Microsoft Graph asked the room to wait: it is asked again in {wait:.0f} s", 429)
        write = method != "GET"
        renewed = False
        retries = 0
        while True:
            token = await self._fresh_token(session)
            headers = {"Authorization": f"Bearer {token}", "Prefer": PREFER, "Accept": "application/json"}
            try:
                async with session.request(method, url, params=params, json=body, headers=headers, allow_redirects=False) as response:
                    status = response.status
                    retry_after = response.headers.get("Retry-After")
                    try:
                        answer = await response.json(content_type=None)
                    except ValueError:
                        answer = None
            except (aiohttp.ClientError, asyncio.TimeoutError) as e:
                raise GraphError(f"Microsoft Graph could not be reached ({type(e).__name__})") from None
            if status == 200 or (status == 201 and write):
                if not isinstance(answer, dict):
                    raise GraphError("Microsoft Graph's answer was not understood")
                return answer
            if status == 204 and write:
                return None
            if status == 401 and not renewed:       # the token was refused (run out early, or revoked): one new token, one more try
                renewed = True
                self._token = None
                continue
            if status in (429, 503):
                seconds = _retry_after(retry_after)
                again = status == 429 or method != "POST"
                if again and seconds <= WAIT_AT_MOST_S and retries < RETRIES:
                    retries += 1
                    await self._sleep(seconds)
                    continue
                self._wait_until = self._clock() + seconds
                raise GraphThrottled(f"Microsoft Graph is busy (HTTP {status}) and asked the room to wait {seconds:.0f} s", status)
            if status == 403 and write:
                raise CalendarWriteRefused(self._refusal_words(status, answer))
            raise GraphError(self._refusal_words(status, answer), status)

    @staticmethod
    def _refusal_words(status: int, answer: Any) -> str:
        """Graph's refusal by its status and its code (never its message, which can quote the mailbox's contents)."""
        error = answer.get("error") if isinstance(answer, dict) else None
        code = error.get("code") if isinstance(error, dict) else None
        code = re.sub(r"[^A-Za-z0-9_.-]", "", code)[:60] if isinstance(code, str) else ""
        return f"Microsoft Graph answered HTTP {status}" + (f" ({code})" if code else "")

    def _mailbox_url(self, mailbox: str, rest: str) -> str:
        reason = mailbox_problem(mailbox)
        if reason:
            raise GraphError(reason)
        return f"{self._graph_url}/users/{quote(mailbox.strip(), safe='@')}/{rest}"

    def _next_page(self, link: Any) -> URL:
        """Graph's link to the next page, as it gave it. The token goes with every request, so a link that leads anywhere but Graph is
        refused."""
        if not isinstance(link, str) or not link.startswith(self._graph_url + "/"):
            raise GraphError("Microsoft Graph's link to the next page does not lead to Graph: the read was stopped")
        return URL(link, encoded=True)

    # -- the calendar

    async def get_calendars(self) -> List[Dict[str, str]]:
        """An application is given the one room mailbox it reads: there is no list to choose from."""
        return []

    def unreadable_words(self, mailbox: str) -> str:
        """What to do when the room mailbox's calendar cannot be read, for the journal and the check command."""
        return (f"Room mailbox {mailbox} not found or not open to this application: check the address, and that the application "
                "has Application Calendars.Read on this mailbox in Exchange Online (a new grant can take up to two hours)")

    async def get_calendar(self, calendar_id: str) -> Dict[str, str]:
        """
        The room mailbox's calendar: its id (the mailbox's address) and the name on it.

        Raises LookupError when Graph answers 403 or 404: there is no such mailbox, or the application may not read it. Other
        failures propagate as GraphError.
        """
        if not self._authenticated:
            raise RuntimeError("Not authenticated")
        try:
            async with self._session() as session:
                answer = await self._get(session, self._mailbox_url(calendar_id, "calendar"), {"$select": "id,name,owner"})
        except GraphError as e:
            if e.status in (403, 404):
                raise LookupError(calendar_id) from e
            raise
        owner = answer.get("owner") if isinstance(answer.get("owner"), dict) else {}
        return {"id": calendar_id.strip(), "name": str(owner.get("name") or answer.get("name") or calendar_id)}

    async def get_events(
        self,
        calendar_id: str,
        time_min: datetime,
        time_max: datetime,
        max_results: int = 100
    ) -> List[CalendarEvent]:
        """The room mailbox's bookings between two moments, in start order: every occurrence of a recurring meeting is one. All the
        pages are read, up to `max_results` bookings. Failures propagate (GraphError): the calendar service keeps its last good list."""
        if not self._authenticated:
            return []
        if time_min.tzinfo is None:
            time_min = time_min.replace(tzinfo=timezone.utc)
        if time_max.tzinfo is None:
            time_max = time_max.replace(tzinfo=timezone.utc)
        events: Dict[str, CalendarEvent] = {}

        def take(items: List[Any]) -> bool:
            for item in items:
                event = self._parse_event(item, calendar_id)
                if event is not None:
                    events.setdefault(event.id, event)
            return len(events) >= max_results
        await self._view(calendar_id, time_min, time_max, SELECT, max_results, take)
        found = sorted(events.values(), key=lambda e: e.start_time)[:max_results]
        logger.debug(f"Fetched {len(found)} events from {calendar_id}")
        return found

    async def _view(self, calendar_id: str, time_min: datetime, time_max: datetime, select: str, top: int, take) -> None:
        """The room mailbox's calendar view between two moments, a page at a time: `take` is given each page's events and says when
        it has enough. Every page is followed otherwise; pages that do not end fail the read."""
        # Without an offset Graph reads these as UTC, and a "+" in an offset would need escaping
        url: Any = self._mailbox_url(calendar_id, "calendar/calendarView")
        params: Optional[Dict[str, str]] = {
            "startDateTime": time_min.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S"),
            "endDateTime": time_max.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S"),
            "$orderby": "start/dateTime",
            "$top": str(max(1, min(top, PAGE_SIZE))),
            "$select": select,
        }
        async with self._session() as session:
            for _ in range(MAX_PAGES):
                answer = await self._get(session, url, params)
                items = answer.get("value")
                if not isinstance(items, list):
                    raise GraphError("Microsoft Graph's answer was not understood: it has no list of events")
                link = answer.get("@odata.nextLink")
                if take(items) or not link:
                    break
                url, params = self._next_page(link), None    # the link carries the whole question
            else:
                raise GraphError(f"Microsoft Graph's pages did not end after {MAX_PAGES}: the read was stopped")

    # The room's own bookings (spec 2026-11-29 booking), written straight into the room mailbox's calendar: nobody is invited and
    # there is no link. The method names and arguments are the Google provider's, so RoomBookings drives either. A write the
    # application is not allowed (HTTP 403) is CalendarWriteRefused; anything else that fails is Graph out of reach or busy
    # (GraphError), and the booking waits. An event that has gone from the calendar (404) is changed already.

    def _event_url(self, calendar_id: str, event_id: str) -> str:
        return self._mailbox_url(calendar_id, "calendar/events/" + quote(str(event_id), safe=""))

    async def _write(self, method: str, url: str, body: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
        if not self._authenticated:
            raise GraphError("Microsoft 365 is not signed in to")
        async with self._session() as session:
            return await self._request(session, method, url, body=body)

    async def _change(self, calendar_id: str, event_id: str, body: Optional[Dict[str, Any]]) -> None:
        """PATCH an event, or DELETE it (no body). One that is no longer in the calendar needs no change."""
        try:
            await self._write("PATCH" if body is not None else "DELETE", self._event_url(calendar_id, event_id), body)
        except GraphError as e:
            if e.status not in (404, 410):
                raise

    async def find_booking(self, calendar_id: str, booking_id: str) -> Optional[str]:
        """Graph's id of the event that carries the room's tag, or None: looked for in the calendar view from eight days back to
        eight days ahead, which holds every booking the room can have made and not yet sent."""
        if not self._authenticated:
            raise GraphError("Microsoft 365 is not signed in to")
        tag = booking_tag(booking_id)
        found: List[str] = []

        def take(items: List[Any]) -> bool:
            found.extend(str(item["id"]) for item in items
                         if isinstance(item, dict) and item.get("transactionId") == tag and item.get("id"))
            return bool(found)
        now = datetime.now(timezone.utc)
        await self._view(calendar_id, now - timedelta(days=FIND_DAYS), now + timedelta(days=FIND_DAYS), "id,transactionId",
                         FIND_AT_MOST, take)
        return found[0] if found else None

    async def create_booking(self, calendar_id: str, booking_id: Optional[str], title: str, start: datetime, end: datetime,
                             description: str) -> str:
        """A booking in the room mailbox's calendar, with the room's tag (none when `booking_id` is None: the check's own event).
        Graph's id for it."""
        body: Dict[str, Any] = {
            "subject": title,
            "body": {"contentType": "text", "content": description},
            "start": graph_moment(start),
            "end": graph_moment(end),
        }
        if booking_id is not None:
            body["transactionId"] = booking_tag(booking_id)
        answer = await self._write("POST", self._mailbox_url(calendar_id, "calendar/events"), body)
        event_id = answer.get("id") if isinstance(answer, dict) else None
        if not isinstance(event_id, str) or not event_id:
            raise GraphError("Microsoft Graph's answer was not understood: the new event has no id")
        return event_id

    async def update_booking(self, calendar_id: str, event_id: str, title: str, start: datetime, end: datetime) -> None:
        await self._change(calendar_id, event_id, {"subject": title, "start": graph_moment(start), "end": graph_moment(end)})

    async def end_meeting_early(self, calendar_id: str, event_id: str, ended: datetime) -> None:
        """End now for a meeting people booked in Outlook: the room's own copy of it is marked free, which frees the room for
        Outlook's scheduling, mails nobody and deletes nothing (spec 2026-11-29 booking, section 3.5). The room's screens show it
        ended at `ended` from what the device kept."""
        await self._change(calendar_id, event_id, {"showAs": "free"})

    async def delete_booking(self, calendar_id: str, event_id: str) -> None:
        await self._change(calendar_id, event_id, None)

    async def check_booking(self, calendar_id: str) -> None:
        """Prove the room can book in the room mailbox's calendar: a quarter hour on January 1, 2000, written and deleted at once,
        out of sight of any week anyone looks at. CalendarWriteRefused, with nothing written, when the application may only read."""
        start = datetime(2000, 1, 1, tzinfo=timezone.utc)
        event_id = await self.create_booking(calendar_id, None, "Croom booking check", start, start.replace(minute=15),
                                             "Written and deleted by Croom, to see that the room can book in this calendar")
        await self.delete_booking(calendar_id, event_id)

    def _parse_event(self, item: Any, calendar_id: str) -> Optional[CalendarEvent]:
        """One Graph event as a CalendarEvent; None, with a line in the journal that holds none of its text, for one that cannot be
        read. A time zone that cannot be trusted fails the whole read instead (GraphError)."""
        try:
            start, end = _graph_time(item["start"]), _graph_time(item["end"])
            all_day = bool(item.get("isAllDay"))
            if all_day:
                start, end = _all_day(start), _all_day(end)
            location = (item.get("location") or {}).get("displayName") or ""
            invitation = _text_of(item.get("body")) or item.get("bodyPreview") or ""
            online = item.get("onlineMeeting") or {}
            meeting_url, platform = choose_link(online.get("joinUrl") or item.get("onlineMeetingUrl"), location, invitation,
                                                 jitsi_domains=self.jitsi_domains, joins_teams=self.joins_teams,
                                                 bigbluebutton_domains=self.bigbluebutton_domains,
                                                 lasuite_meet_domains=self.lasuite_meet_domains,
                                                 nextcloud_talk_domains=self.nextcloud_talk_domains,
                                                 element_call_domains=self.element_call_domains)
            private = item.get("sensitivity") in ("private", "confidential")
            attendees = [(a.get("emailAddress") or {}).get("address", "") for a in item.get("attendees") or []]
            response = (item.get("responseStatus") or {}).get("response") or "accepted"
            return CalendarEvent(
                id=str(item["id"]),
                # A meeting its organizer marked private keeps its name off the door (a room mailbox clears the mark unless told not to)
                title="Private meeting" if private else (item.get("subject") or "No Title"),
                start_time=start,
                end_time=end,
                meeting_url=meeting_url,
                meeting_platform=platform,
                meeting_passcode=invitation_passcode(meeting_url, platform, location, invitation),
                organizer=((item.get("organizer") or {}).get("emailAddress") or {}).get("address", ""),
                description=invitation,
                location=location,
                calendar_id=calendar_id,
                is_all_day=all_day,
                is_recurring=item.get("type") in ("occurrence", "exception"),
                recurrence_id=item.get("seriesMasterId"),
                status="cancelled" if item.get("isCancelled") else "confirmed",
                attendees=attendees,
                response_status=RESPONSES.get(response, "accepted"),
                booking_id=tagged_booking(item.get("transactionId")),
            )
        except (KeyError, ValueError, TypeError, AttributeError) as e:
            logger.error(f"Could not read a Microsoft 365 event ({type(e).__name__}); it is left out")
            return None
