"""
Calendar Service for Croom.

Manages calendar providers and coordinates event polling.
"""

import asyncio
import json
import logging
import os
import time
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any, List, Callable, Set

from croom.calendar.bookings import RoomBookings
from croom.calendar.providers.base import (
    CalendarProvider,
    CalendarEvent,
    CalendarWriteRefused,
)
from croom.calendar.providers.caldav import CalDAVCalendarProvider
from croom.calendar.providers.caldav import not_configured_reason as caldav_reason
from croom.calendar.providers.google import GoogleCalendarProvider
from croom.calendar.providers.microsoft import MicrosoftCalendarProvider, mailbox_problem, read_client_secret, tenant_problem
from croom.core.config import Config
from croom.core.service import Service

logger = logging.getLogger(__name__)

PLACEHOLDER_PREFIX = "REPLACE_"
# What each provider's calendar is called in the journal and by the check command
CALENDAR_NAMES = {"google": "Google Calendar", "microsoft": "Microsoft 365 calendar", "caldav": "CalDAV calendar"}
# The calendars the room books in only once it has proven that it may write (spec 2026-11-29 booking, section 3.2): a Microsoft 365
# room mailbox, which the application may be allowed to read and no more. Until the proof the room is read-only.
PROVE_WRITES = ("microsoft",)
PROVE_EVERY_S = 600                  # how often a read-only room tries the proof again
# Where a Microsoft 365 room keeps its bookings, its last calendar and the proof, under the data directory: apart from a Google
# room's, so a room whose calendar is changed never sends one calendar's waiting bookings to the other
MICROSOFT_FOLDER = "microsoft"
PROOF_FILE = "can-book.json"
MICROSOFT_REFUSED = "The room may no longer change its Microsoft 365 calendar: book, end and cancel in Outlook"
# A calendar on the organization's own CalDAV server (spec 2026-12-07 CalDAV): its bookings in a folder of their own too, and its words
CALDAV_FOLDER = "caldav"
CALDAV_REFUSED = ("The room's calendar does not take bookings from Croom: give the room's account write access to it. Bookings made "
                  "here are kept and sent when it does.")
MICROSOFT_GRANT = ("give the application Application Calendars.ReadWrite on this mailbox in Exchange Online (a new grant can take up "
                   "to two hours)")


def google_not_configured_reason(calendar) -> Optional[str]:
    """
    Why Google Calendar cannot be read yet, in words for the person setting up
    the room (spec 2026-09-25 section 4.2); None when it can.
    """
    path = calendar.google_credentials_path
    if not path:
        return "no google_credentials_path in the config"
    if not (os.path.isfile(path) and os.access(path, os.R_OK)):
        return f"credentials file not found or unreadable: {path}"
    calendar_id = (calendar.google_calendar_id or "").strip()
    if not calendar_id:
        return "google_calendar_id is empty; put the room's calendar address in the config"
    if calendar_id.startswith(PLACEHOLDER_PREFIX):
        return f"google_calendar_id is still the placeholder {calendar_id}; put the room's calendar address in the config"
    return None


def microsoft_not_configured_reason(calendar) -> Optional[str]:
    """
    Why a Microsoft 365 room mailbox cannot be read yet, in words for the person setting up the room (spec 2026-11-29); None when
    it can. The client secret's file is opened to see that it is one, and nothing of it is kept or said.
    """
    reason = tenant_problem(calendar.microsoft_tenant_id)
    if reason:
        return reason
    if not (calendar.microsoft_client_id or "").strip():
        return "microsoft_client_id is empty; put the Application (client) ID in the config"
    mailbox = (calendar.microsoft_room_mailbox or "").strip()
    if mailbox.startswith(PLACEHOLDER_PREFIX):
        return f"microsoft_room_mailbox is still the placeholder {mailbox}; put the room mailbox's address in the config"
    reason = mailbox_problem(mailbox)
    if reason:
        return reason
    if not calendar.microsoft_credentials_path:
        return "no microsoft_credentials_path in the config: save the client secret in Settings, on the Calendar page"
    try:
        read_client_secret(calendar.microsoft_credentials_path)
    except ValueError as e:
        return str(e)
    return None


def caldav_not_configured_reason(calendar) -> Optional[str]:
    """Why a CalDAV calendar cannot be read yet, in words for the person setting up the room (spec 2026-12-07 CalDAV); None when it
    can. The password's file is opened to see that it is one, and nothing of it is kept or said."""
    url = (calendar.caldav_url or "").strip()
    if url.startswith(PLACEHOLDER_PREFIX):
        return f"caldav_url is still the placeholder {url}; put the calendar's address in the config"
    return caldav_reason(url, calendar.caldav_username, calendar.caldav_credentials_path)


def bookings_dir(config: Config, provider: Optional[str]):
    """Where the room keeps its own bookings and its last calendar: the data directory, or its `microsoft` folder for a Microsoft
    365 room, or its `caldav` folder for a CalDAV one."""
    data_dir = config.resolve_data_dir()
    folders = {"microsoft": MICROSOFT_FOLDER, "caldav": CALDAV_FOLDER}
    return data_dir / folders[provider] if provider in folders else data_dir


def service_account_email(path: str) -> str:
    """The client_email inside a service account key file, or '' when it cannot be read."""
    try:
        with open(path, encoding="utf-8") as f:
            return str(json.load(f).get("client_email", ""))
    except (OSError, ValueError, AttributeError):
        return ""


class CalendarService(Service):
    """
    High-level calendar service for Croom.

    Manages multiple calendar providers, polls for events,
    and notifies about upcoming meetings.
    """

    # Provider classes by name
    PROVIDERS = {
        'google': GoogleCalendarProvider,
        'microsoft': MicrosoftCalendarProvider,
        'caldav': CalDAVCalendarProvider,
    }

    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize calendar service.

        Args:
            config: Service configuration with:
                - provider: Calendar provider name ('google', 'microsoft')
                - credentials: Provider-specific credentials
                - calendar_ids: List of calendar IDs to monitor
                - poll_interval: How often to check for events (seconds)
                - auto_join_minutes: Minutes before meeting to trigger auto-join
                - bookings: the RoomBookings of the room's own bookings and the kept calendar (spec 2026-10-25), or None
                - prove_writes: True for a calendar the room books in only once a write has gone through (Microsoft 365, spec
                  2026-11-29 booking): until then the room is read-only and `bookings` is None
                - proof_path: where that proof is kept, so it is not made again at every start
                - jitsi_domains: the room's Jitsi Meet servers, whose links in a booking are meeting links (spec 2026-11-29)
                - bigbluebutton_domains: the room's BigBlueButton servers, likewise (spec 2026-12-07)
                - lasuite_meet_domains: the room's La Suite Meet servers, likewise (spec 2026-12-08)
                - nextcloud_talk_domains: the room's Nextcloud Talk servers, likewise (spec 2026-12-08 Nextcloud Talk)
                - element_call_domains: the room's Element Call servers, likewise (spec 2026-12-08 Element Call)
        """
        super().__init__("calendar")
        self.config = config or {}
        self._initialized = False
        self._provider: Optional[CalendarProvider] = None
        self._calendar_ids: List[str] = []
        self._poll_interval = self.config.get('poll_interval', 15)
        self._auto_join_minutes = self.config.get('auto_join_minutes', 1)

        # Event cache: Google's events as the last poll had them (or, until one has, as the device kept them)
        self._events: Dict[str, CalendarEvent] = {}
        # The room's own bookings and the kept calendar. For a calendar the room must prove it can write to, they are in use (and
        # `bookings` is them) only while it has: the proof is kept in a file, tried every ten minutes while there is none, and
        # withdrawn when a write is refused.
        self._store: Optional[RoomBookings] = self.config.get('bookings')
        self._prove_writes = bool(self.config.get('prove_writes'))
        self._proof_path = self.config.get('proof_path')
        self._can_book = not self._prove_writes or self._proof_kept()
        self._proof_tried: Optional[float] = None     # on the monotonic clock: when the proof was last tried
        self._proof_said: Optional[str] = None        # the last word on the proof in the journal, said once
        if self._store is not None and self._prove_writes:
            self._store.on_refused = self._writes_refused
        self._next_meeting: Optional[CalendarEvent] = None

        # Callbacks
        self._on_meeting_starting: List[Callable[[CalendarEvent], None]] = []
        self._on_events_updated: List[Callable[[List[CalendarEvent]], None]] = []

        # Polling task
        self._poll_task: Optional[asyncio.Task] = None
        self._running = False

        # Health: connected means authenticated and the last poll succeeded;
        # a problem is logged once at WARNING and repeated at DEBUG.
        self._last_poll_ok = True
        self._last_problem: Optional[str] = None
        self._last_read: Optional[datetime] = None   # when a poll last succeeded

        # Track notified meetings to avoid duplicate notifications
        self._notified_meetings: Set[str] = set()

    @classmethod
    def from_config(cls, config: Config) -> "CalendarService":
        """Build the service from the agent's Config (specs 2026-09-24 agent startup 4.2, 2026-09-25 calendar 4.2 and 4.3)."""
        calendar = config.calendar
        provider = calendar.providers[0] if calendar.providers else None
        credentials: Dict[str, Any] = {}
        calendar_ids: List[str] = []
        not_configured: Optional[str] = None
        if provider == "google":
            not_configured = google_not_configured_reason(calendar)
            if calendar.google_credentials_path:
                credentials = {"service_account_file": calendar.google_credentials_path}
            calendar_id = calendar.google_calendar_id.strip()
            if calendar_id:
                calendar_ids = [calendar_id]
        elif provider == "microsoft":
            # The room mailbox is the calendar; the client secret stays in its file until the sign-in reads it (spec 2026-11-29)
            not_configured = microsoft_not_configured_reason(calendar)
            credentials = {
                "tenant_id": (calendar.microsoft_tenant_id or "").strip(),
                "client_id": (calendar.microsoft_client_id or "").strip(),
                "client_secret_file": calendar.microsoft_credentials_path,
            }
            mailbox = (calendar.microsoft_room_mailbox or "").strip()
            if mailbox:
                calendar_ids = [mailbox]
        elif provider == "caldav":
            # The address Settings gives is the calendar's id; the password stays in its file until the sign-in reads it
            not_configured = caldav_not_configured_reason(calendar)
            credentials = {
                "url": (calendar.caldav_url or "").strip(),
                "username": (calendar.caldav_username or "").strip(),
                "password_file": calendar.caldav_credentials_path,
            }
            if credentials["url"]:
                calendar_ids = [credentials["url"]]
        prove_writes = provider in PROVE_WRITES
        return cls(config={
            # The room's Jitsi Meet servers, when it joins Jitsi (spec 2026-11-29): a booking's link on one of them is a meeting link
            "jitsi_domains": list(config.meeting.jitsi_domains) if "jitsi" in config.meeting.platforms else [],
            # and its BigBlueButton servers, when it joins BigBlueButton (spec 2026-12-07)
            "bigbluebutton_domains": list(config.meeting.bigbluebutton_domains) if "bigbluebutton" in config.meeting.platforms else [],
            # and its La Suite Meet servers, when it joins La Suite Meet (spec 2026-12-08)
            "lasuite_meet_domains": list(config.meeting.lasuite_meet_domains) if "lasuite_meet" in config.meeting.platforms else [],
            # and its Nextcloud Talk servers, when it joins Talk (spec 2026-12-08 Nextcloud Talk)
            "nextcloud_talk_domains": (list(config.meeting.nextcloud_talk_domains) if "nextcloud_talk" in config.meeting.platforms
                                       else []),
            # and its Element Call servers, when it joins Element Call (spec 2026-12-08 Element Call)
            "element_call_domains": list(config.meeting.element_call_domains) if "element_call" in config.meeting.platforms else [],
            "provider": provider,
            # Whether the room joins Teams (spec 2026-11-29 Teams): a Microsoft 365 booking's Teams meeting is then its link
            "joins_teams": "teams" in config.meeting.platforms,
            "credentials": credentials,
            "calendar_ids": calendar_ids,
            "poll_interval": calendar.sync_interval_seconds,
            "auto_join_minutes": config.meeting.join_early_minutes,
            "not_configured": not_configured,
            "bookings": cls._bookings_for(config, provider) if provider in ("google", "microsoft", "caldav") and calendar_ids else None,
            "prove_writes": prove_writes,
            "proof_path": bookings_dir(config, provider) / PROOF_FILE if prove_writes else None,
        })

    @staticmethod
    def _bookings_for(config: Config, provider: str = "google") -> RoomBookings:
        """The room's own bookings and the kept calendar, in the data directory, with the room's booking hours (8 AM to 6 PM unless
        the config says otherwise; hours it cannot use are warned about and the defaults kept). A Microsoft 365 room's are in a
        folder of their own, and say "Outlook" where a Google room's say "Google Calendar"."""
        folder = bookings_dir(config, provider)
        files = (folder / "bookings.json", folder / "calendar-cache.json", config.room.name)
        words: Dict[str, Any] = {}
        if provider == "microsoft":
            words = {"calendar_name": "Outlook", "refused": MICROSOFT_REFUSED, "read_only_when_refused": True}
        elif provider == "caldav":
            # A CalDAV calendar has no name people know: the screens have sentences of their own for it (spec 2026-12-07 CalDAV, 3.10)
            words = {"calendar_name": "the calendar", "short_name": "CalDAV", "refused": CALDAV_REFUSED}
        try:
            return RoomBookings(*files, booking_start=config.calendar.booking_start, booking_end=config.calendar.booking_end, **words)
        except ValueError as e:
            logger.warning(f"calendar booking hours: {e}; using 08:00 to 18:00")
            return RoomBookings(*files, **words)

    @property
    def provider(self) -> Optional[CalendarProvider]:
        """Get the current calendar provider."""
        return self._provider

    @property
    def connected(self) -> bool:
        """True while a provider is authenticated and the last poll succeeded."""
        return self._initialized and self._last_poll_ok

    @property
    def bookings(self) -> Optional[RoomBookings]:
        """The room's own bookings and the kept calendar; None for a room with no calendar to book in, a Microsoft 365 room that has
        not proven it may write among them. Everything that books (the room page, the door sign, Laptop mode, the release of a booking
        nobody came to) asks here each time, so it follows the room as it turns to booking or back."""
        return self._store if self._can_book else None

    @bookings.setter
    def bookings(self, store: Optional[RoomBookings]) -> None:
        self._store = store

    @property
    def read_only(self) -> bool:
        """True for a calendar the room only reads: a Microsoft 365 room mailbox its application may not write to (or has not yet
        proven it may). Its screens offer no booking and say to book in Outlook."""
        return self._prove_writes and not self._can_book

    def set_booking_hours(self, booking_start: str, booking_end: str) -> bool:
        """The booking hours, from Settings: for the room's bookings whether or not it books at this moment. False when it has none."""
        if self._store is None:
            return False
        self._store.set_hours(booking_start, booking_end)
        return True

    # -- the proof that a Microsoft 365 room may write (spec 2026-11-29 booking, section 3.2)

    def _proof_for(self) -> Dict[str, str]:
        """What a proof is good for: this room mailbox, asked as this application."""
        credentials = self.config.get('credentials') or {}
        mailbox = (self.config.get('calendar_ids') or [""])[0]
        return {"mailbox": str(mailbox).lower(), "client_id": str(credentials.get("client_id", "")).lower()}

    def _proof_kept(self) -> bool:
        """True when the proof file is there and is for this mailbox and this application."""
        if not self._proof_path:
            return False
        try:
            with open(self._proof_path, encoding="utf-8") as f:
                kept = json.load(f)
        except (OSError, ValueError):
            return False
        wanted = self._proof_for()
        return isinstance(kept, dict) and all(kept.get(key) == value for key, value in wanted.items())

    def _keep_proof(self) -> None:
        if not self._proof_path:
            return
        try:
            os.makedirs(os.path.dirname(self._proof_path), exist_ok=True)
            with open(self._proof_path, "w", encoding="utf-8") as f:
                json.dump(dict(self._proof_for(), proven=datetime.now().astimezone().isoformat()), f, indent=1)
        except OSError as e:
            logger.warning(f"Could not keep {self._proof_path}: {e}; the room will prove that it can book again after a restart")

    def _drop_proof(self) -> None:
        if not self._proof_path:
            return
        try:
            os.remove(self._proof_path)
        except FileNotFoundError:
            pass
        except OSError as e:
            logger.warning(f"Could not remove {self._proof_path}: {e}")

    def _say_proof(self, words: str, level: int = logging.INFO) -> None:
        if words != self._proof_said:
            logger.log(level, words)
            self._proof_said = words

    async def _prove(self) -> None:
        """Try to write to the calendar, when the room has yet to prove that it may and the last try is ten minutes old. A proof that
        goes through turns booking on at once; a refusal leaves the room read-only; anything else is tried again at the next poll."""
        if not self._prove_writes or self._can_book or self._store is None or not self._calendar_ids:
            return
        check = getattr(self._provider, "check_booking", None)
        now = time.monotonic()
        if check is None or (self._proof_tried is not None and now - self._proof_tried < PROVE_EVERY_S):
            return
        try:
            await check(self._calendar_ids[0])
        except CalendarWriteRefused:
            self._proof_tried = now
            self._say_proof("The room reads its Microsoft 365 calendar and does not book in it: the application may only read this "
                            f"mailbox. People book the room in Outlook. To book from the room's screens, {MICROSOFT_GRANT}; the room "
                            f"tries again every {PROVE_EVERY_S // 60} minutes")
            return
        except Exception as e:
            logger.debug(f"Could not try whether the room can book in its calendar: {e}")
            return
        self._can_book = True
        self._keep_proof()
        self._store.attach(self._provider, self._calendar_ids[0])
        self._say_proof("The room can book in its Microsoft 365 calendar: Use now, Book room and End now are on its screens")

    def _writes_refused(self) -> None:
        """The calendar refused a write the room had proven it could make (RoomBookings.on_refused): the room is read-only again, and
        tries the proof again in ten minutes."""
        self._can_book = False
        self._drop_proof()
        self._proof_tried = time.monotonic()
        self._say_proof("The room's Microsoft 365 calendar refused a change: the room reads it and no longer books in it. People book "
                        f"the room in Outlook. To book from the room's screens again, {MICROSOFT_GRANT}", logging.WARNING)

    @property
    def offline_since(self) -> Optional[datetime]:
        """When a calendar the room only reads was last read, while the last poll failed and the bookings shown are that read's; None
        otherwise. (For a calendar the room books in, its RoomBookings says since when: `bookings.state()`.)"""
        if self.bookings is not None or self._last_poll_ok or not self._initialized:
            return None
        return self._last_read

    @property
    def problem(self) -> Optional[str]:
        """The calendar's problem as it was last logged, while it lasts; None when there is none (for Report a problem, spec
        2026-12-08, which cleans the words before they leave the room)."""
        return self._last_problem

    @property
    def next_meeting(self) -> Optional[CalendarEvent]:
        """Get the next upcoming meeting."""
        return self._next_meeting

    @property
    def events(self) -> List[CalendarEvent]:
        """The room's events sorted by start time: Google's, with the room's own bookings laid over them."""
        if self.bookings is not None:
            return self.bookings.merge(list(self._events.values()))
        return sorted(
            self._events.values(),
            key=lambda e: e.start_time
        )

    async def initialize(self) -> bool:
        """
        Initialize the calendar service.

        Creates and authenticates the calendar provider.

        Returns:
            True if initialization successful
        """
        if self._initialized:
            return True
        reason = self.config.get('not_configured')
        provider_name = self.config.get('provider', 'google')
        if reason:
            logger.warning(f"{CALENDAR_NAMES.get(provider_name, 'Google Calendar')} not configured: {reason}")
            return False
        if not provider_name:
            logger.info("No calendar provider configured; calendar service idle")
            return False
        credentials = self.config.get('credentials', {})
        calendar_ids = self.config.get('calendar_ids', [])

        if provider_name not in self.PROVIDERS:
            logger.error(f"Unknown calendar provider: {provider_name}")
            return False

        try:
            # Create provider
            provider_class = self.PROVIDERS[provider_name]
            self._provider = provider_class()
            self._provider.jitsi_domains = tuple(self.config.get('jitsi_domains') or ())
            self._provider.bigbluebutton_domains = tuple(self.config.get('bigbluebutton_domains') or ())
            self._provider.lasuite_meet_domains = tuple(self.config.get('lasuite_meet_domains') or ())
            self._provider.nextcloud_talk_domains = tuple(self.config.get('nextcloud_talk_domains') or ())
            self._provider.element_call_domains = tuple(self.config.get('element_call_domains') or ())
            self._provider.joins_teams = bool(self.config.get('joins_teams'))

            # Authenticate
            if not await self._provider.authenticate(credentials):
                why = getattr(self._provider, 'problem', None)   # a provider that says why (Microsoft 365) is quoted
                self._report(f"Could not sign in to {CALENDAR_NAMES.get(provider_name, provider_name)}: {why}" if why else
                             f"Could not sign in to {provider_name}: check the key file and that this device can reach the internet")
                return False

            # Set calendar IDs or discover primary
            if calendar_ids:
                if not await self._calendar_is_readable(calendar_ids[0], credentials):
                    return False
                self._calendar_ids = calendar_ids
            else:
                # Try to get primary calendar
                calendars = await self._provider.get_calendars()
                primary = next(
                    (c for c in calendars if c.get('primary')),
                    calendars[0] if calendars else None
                )
                if primary:
                    self._calendar_ids = [primary['id']]
                    logger.info(f"Using primary calendar: {primary.get('name', primary['id'])}")
                else:
                    logger.warning("No calendars found")
                    self._calendar_ids = []

            self._initialized = True
            self._last_poll_ok = True
            self._clear_problem()
            if self.bookings is not None and self._calendar_ids:
                self.bookings.attach(self._provider, self._calendar_ids[0])
            logger.info(f"Calendar service initialized with {provider_name}")
            return True

        except Exception as e:
            self._report(f"Failed to initialize calendar service: {e}")
            return False

    async def _calendar_is_readable(self, calendar_id: str, credentials: Dict[str, Any]) -> bool:
        """Confirm the configured calendar exists and is shared with this account, in words the admin can act on."""
        lookup = getattr(self._provider, 'get_calendar', None)
        if lookup is None:
            return True
        try:
            await lookup(calendar_id)
        except LookupError:
            words = getattr(self._provider, 'unreadable_words', None)   # a provider with its own way to open a calendar says it
            if words is not None:
                self._report(words(calendar_id))
                return False
            account = service_account_email(credentials.get('service_account_file', '')) or "the service account"
            self._report(f"Calendar {calendar_id} not found or not shared: share the room's calendar with {account} "
                         "(Make changes to events), and check the address in the config")
            return False
        return True

    def _report(self, message: str) -> None:
        """Log a problem once at WARNING; the same problem again goes to DEBUG so the journal stays readable."""
        if message != self._last_problem:
            logger.warning(message)
            self._last_problem = message
        else:
            logger.debug(message)

    def _clear_problem(self) -> None:
        if self._last_problem is not None:
            logger.info("Calendar connected again")
            self._last_problem = None

    def _can_retry(self) -> bool:
        """Retry initialising when a provider and credentials are configured: the usual cause is Google being unreachable."""
        return bool(self.config.get('provider')) and not self.config.get('not_configured') and bool(self.config.get('credentials'))

    async def start(self) -> None:
        """Start polling. Idle when nothing is configured; keeps retrying when Google cannot be reached yet."""
        if self._running:
            return
        if self.bookings is not None and not self._events:
            # Until Google answers, the room shows the day as it was last read: a restart while Google is out of reach keeps it.
            self._events = {e.id: e for e in self.bookings.cached()[0]}
        if not self._initialized and not await self.initialize():
            if not self._can_retry():
                logger.info("Calendar service running without a provider; polling disabled")
                self._running = True
                return
            logger.warning(f"Calendar not connected yet; retrying every {self._poll_interval}s")
        self._running = True
        if self._initialized:
            await self._fetch_events()
        self._poll_task = asyncio.create_task(self._poll_loop())
        logger.info(f"Calendar polling started (interval: {self._poll_interval}s)")

    async def stop(self) -> None:
        """Stop the calendar polling loop."""
        self._running = False

        if self._poll_task:
            self._poll_task.cancel()
            try:
                await self._poll_task
            except asyncio.CancelledError:
                pass
            self._poll_task = None

        logger.info("Calendar polling stopped")

    async def _poll_loop(self) -> None:
        """Background polling loop."""
        while self._running:
            try:
                await asyncio.sleep(self._poll_interval)
                if not self._initialized and not await self.initialize():
                    continue
                await self._fetch_events()
                self._check_upcoming_meetings()
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Calendar poll error: {e}")

    async def _fetch_events(self) -> None:
        """Fetch events from all calendars."""
        if not self._provider or not self._calendar_ids:
            return
        await self._prove()              # a Microsoft 365 room that has yet to show it may write: booking starts with this read
        if self.bookings is not None:
            await self.bookings.sync()   # what the room booked goes first: the read that follows then has it

        try:
            now = datetime.now(timezone.utc)
            time_min = now - timedelta(hours=1)  # Include recent past
            time_max = now + timedelta(days=7)   # One week ahead

            all_events: Dict[str, CalendarEvent] = {}

            for calendar_id in self._calendar_ids:
                events = await self._provider.get_events(
                    calendar_id=calendar_id,
                    time_min=time_min,
                    time_max=time_max,
                )

                for event in events:
                    # Skip cancelled bookings and ones this room declined (double bookings)
                    if event.status == 'cancelled' or event.response_status == 'declined':
                        continue
                    all_events[event.id] = event

            self._events = all_events
            self._last_poll_ok = True
            self._last_read = datetime.now().astimezone()
            self._clear_problem()
            if self.bookings is not None:
                self.bookings.remember(list(all_events.values()))

            # Update next meeting
            self._update_next_meeting()

            # Notify listeners
            for callback in self._on_events_updated:
                try:
                    callback(self.events)
                except Exception as e:
                    logger.error(f"Events callback error: {e}")

            logger.debug(f"Fetched {len(all_events)} calendar events")

        except Exception as e:
            # Keep the last good bookings; the page and sign show "not connected" until a poll succeeds
            self._last_poll_ok = False
            if self.bookings is not None:
                self.bookings.set_online(False)
            self._report(f"Calendar poll failed, keeping the last bookings: {e}")

    def _update_next_meeting(self) -> None:
        """Update the next meeting reference."""
        now = datetime.now(timezone.utc)

        # Find next meeting with a video conference link
        upcoming = [
            e for e in self.events   # as the room shows them: a meeting ended early at the room is over
            if e.meeting_url and e.end_time > now
        ]

        if upcoming:
            # Sort by start time
            upcoming.sort(key=lambda e: e.start_time)
            self._next_meeting = upcoming[0]
        else:
            self._next_meeting = None

    def _check_upcoming_meetings(self) -> None:
        """Check for meetings starting soon and trigger notifications."""
        now = datetime.now(timezone.utc)

        for event in self._events.values():
            # Skip if no meeting URL
            if not event.meeting_url:
                continue

            # Skip if already notified
            if event.id in self._notified_meetings:
                continue

            # Skip if meeting already ended
            if event.end_time <= now:
                continue

            # Check if meeting is starting soon
            if event.is_starting_soon(minutes=self._auto_join_minutes):
                self._notified_meetings.add(event.id)

                logger.info(f"Meeting starting soon: {event.title}")

                # Notify listeners
                for callback in self._on_meeting_starting:
                    try:
                        callback(event)
                    except Exception as e:
                        logger.error(f"Meeting callback error: {e}")

        # Clean up old notifications
        self._cleanup_notified()

    def _cleanup_notified(self) -> None:
        """Remove old meeting IDs from notified set."""
        now = datetime.now(timezone.utc)

        to_remove = set()
        for event_id in self._notified_meetings:
            if event_id not in self._events:
                to_remove.add(event_id)
            elif self._events[event_id].end_time < now - timedelta(hours=1):
                to_remove.add(event_id)

        self._notified_meetings -= to_remove

    def on_meeting_starting(self, callback: Callable[[CalendarEvent], None]) -> None:
        """
        Register callback for when a meeting is about to start.

        Args:
            callback: Function taking CalendarEvent, called when meeting starts soon
        """
        self._on_meeting_starting.append(callback)

    def on_events_updated(self, callback: Callable[[List[CalendarEvent]], None]) -> None:
        """
        Register callback for when events are updated.

        Args:
            callback: Function taking list of CalendarEvents
        """
        self._on_events_updated.append(callback)

    async def get_today_events(self) -> List[CalendarEvent]:
        """
        Get all events for today.

        Returns:
            List of today's calendar events
        """
        now = datetime.now(timezone.utc)
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start + timedelta(days=1)

        return [
            e for e in self._events.values()
            if e.start_time >= today_start and e.start_time < today_end
        ]

    async def get_meetings_in_range(
        self,
        start: datetime,
        end: datetime,
        with_url_only: bool = True
    ) -> List[CalendarEvent]:
        """
        Get meetings in a time range.

        Args:
            start: Start of range
            end: End of range
            with_url_only: Only return events with meeting URLs

        Returns:
            List of calendar events in range
        """
        events = []

        for event in self.events:
            # Check time range
            if event.start_time >= end or event.end_time <= start:
                continue

            # Check URL filter
            if with_url_only and not event.meeting_url:
                continue

            events.append(event)

        return sorted(events, key=lambda e: e.start_time)

    async def refresh(self) -> None:
        """Force refresh of calendar events."""
        await self._fetch_events()
        logger.info("Calendar events refreshed")

    def get_event_by_id(self, event_id: str) -> Optional[CalendarEvent]:
        """Get a specific event by ID."""
        return next((e for e in self.events if e.id == event_id), None)

    def get_current_meeting(self) -> Optional[CalendarEvent]:
        """
        Get the meeting happening right now.

        Returns:
            Current meeting or None if no meeting is active
        """
        for event in self.events:   # as the room shows them: a meeting ended early at the room is over
            if event.is_happening_now() and event.meeting_url:
                return event
        return None

    async def shutdown(self) -> None:
        """Shutdown the calendar service."""
        await self.stop()
        self._provider = None
        self._events.clear()
        self._notified_meetings.clear()
        logger.info("Calendar service shutdown")


# Factory function
def create_calendar_service(config: Dict[str, Any]) -> CalendarService:
    """
    Create a calendar service from configuration.

    Args:
        config: Calendar configuration dict

    Returns:
        Configured CalendarService instance
    """
    return CalendarService(config)
