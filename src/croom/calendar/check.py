"""
`croom --check-calendar`: prove a room's Google Calendar setup works, in plain
words (spec 2026-09-25 section 4.4): the calendar is read, and the room can book in it
(spec 2026-10-25). Exit 0 when both are so, 1 otherwise. It also says what the room has
booked at its screens that has still to reach Google, and what is double-booked.

For a room whose calendar is a Microsoft 365 room mailbox (specs 2026-11-29) it proves the sign-in and the read, lists the same
bookings, and tries the same write: it says that the room's screens can book, or, when the application may only read the
mailbox, that the room reads it and people book in Outlook, with what to grant. Reading only is a way to run a Microsoft 365
room, not a failure: exit 0 when the calendar is read.

For a room whose calendar is on a CalDAV server (spec 2026-12-07 CalDAV) it proves the sign-in (and the certificate), finds the
calendar, lists the same bookings and tries the same write, as for Google: exit 0 when both are so.
"""

import sys
from datetime import datetime, timedelta, timezone
from typing import Any, Callable, Optional, TextIO

from croom.calendar.bookings import RoomBookings
from croom.calendar.providers.base import CalendarEvent, CalendarWriteRefused, MeetingPlatform
from croom.calendar.providers.caldav import CalDAVCalendarProvider, CalDAVError
from croom.calendar.providers.google import GoogleCalendarProvider
from croom.calendar.providers.microsoft import GraphError, MicrosoftCalendarProvider
from croom.calendar.service import (MICROSOFT_GRANT, bookings_dir, caldav_not_configured_reason, google_not_configured_reason,
                                    microsoft_not_configured_reason, service_account_email)
from croom.core.config import Config

DAYS_AHEAD = 7
LINK_WORDS = {
    MeetingPlatform.ZOOM: "Zoom link",
    MeetingPlatform.GOOGLE_MEET: "Google Meet link",
    MeetingPlatform.MICROSOFT_TEAMS: "Teams link",
    MeetingPlatform.WEBEX: "Webex link",
    MeetingPlatform.JITSI: "Jitsi Meet link",
    MeetingPlatform.BIGBLUEBUTTON: "BigBlueButton link",
    MeetingPlatform.LASUITE_MEET: "La Suite Meet link",
    MeetingPlatform.NEXTCLOUD_TALK: "Nextcloud Talk link",
    MeetingPlatform.ELEMENT_CALL: "Element Call link",
}


# A link a Microsoft 365 booking has and the room does not join: the booking keeps the platform's name and no link
NOT_JOINED = {
    MeetingPlatform.MICROSOFT_TEAMS: "Teams link (the room does not join Teams)",
    MeetingPlatform.WEBEX: "Webex link (the room does not join Webex)",
}


def _bigbluebutton_domains(config: Config) -> tuple:
    """The room's BigBlueButton servers, when it joins BigBlueButton (spec 2026-12-07)."""
    return tuple(config.meeting.bigbluebutton_domains) if "bigbluebutton" in config.meeting.platforms else ()


def _lasuite_meet_domains(config: Config) -> tuple:
    """The room's La Suite Meet servers, when it joins La Suite Meet (spec 2026-12-08)."""
    return tuple(config.meeting.lasuite_meet_domains) if "lasuite_meet" in config.meeting.platforms else ()


def _nextcloud_talk_domains(config: Config) -> tuple:
    """The room's Nextcloud Talk servers, when it joins Talk (spec 2026-12-08 Nextcloud Talk)."""
    return tuple(config.meeting.nextcloud_talk_domains) if "nextcloud_talk" in config.meeting.platforms else ()


def _element_call_domains(config: Config) -> tuple:
    """The room's Element Call servers, when it joins Element Call (spec 2026-12-08 Element Call)."""
    return tuple(config.meeting.element_call_domains) if "element_call" in config.meeting.platforms else ()


def _jitsi_domains(config: Config) -> tuple:
    """The room's Jitsi Meet servers, when it joins Jitsi (spec 2026-11-29)."""
    return tuple(config.meeting.jitsi_domains) if "jitsi" in config.meeting.platforms else ()


def _joins_teams(config: Config) -> bool:
    """Whether the room joins Teams (spec 2026-11-29 Teams): the check reads a booking's Teams link as the room does."""
    return "teams" in config.meeting.platforms


def link_words(event: CalendarEvent) -> str:
    if not event.meeting_url:
        return NOT_JOINED.get(event.meeting_platform, "no video link")
    return LINK_WORDS.get(event.meeting_platform, "link: " + event.meeting_url)


def when_words(event: CalendarEvent) -> str:
    start, end = event.start_time.astimezone(), event.end_time.astimezone()
    return f"{start:%a %b %d}  all day" if event.is_all_day else f"{start:%a %b %d}  {start:%-I:%M %p} to {end:%-I:%M %p}"


def booking_line(event: CalendarEvent) -> str:
    return f"  {when_words(event):<32} {event.title:<28} {link_words(event)}"


async def check_calendar(
    config: Config,
    out: TextIO = sys.stdout,
    provider_factory: Optional[Callable[[], Any]] = None,
) -> int:
    """Run the check against the configured calendar (Google Calendar, or a Microsoft 365 room mailbox) and print the outcome."""
    calendar = config.calendar
    provider_name = calendar.providers[0] if calendar.providers else None
    if provider_name == "microsoft":
        return await check_microsoft_calendar(config, out, provider_factory)
    if provider_name == "caldav":
        return await check_caldav_calendar(config, out, provider_factory)
    if provider_name != "google":
        print("No Google Calendar configured: set calendar.providers to [google] in the config.", file=out)
        return 1
    reason = google_not_configured_reason(calendar)
    if reason:
        print(f"Google Calendar not configured: {reason}", file=out)
        return 1
    account = service_account_email(calendar.google_credentials_path) or "the service account"
    provider = (provider_factory or GoogleCalendarProvider)()
    provider.jitsi_domains = _jitsi_domains(config)   # the check reads a booking's link as the room does
    provider.bigbluebutton_domains = _bigbluebutton_domains(config)
    provider.lasuite_meet_domains = _lasuite_meet_domains(config)
    provider.nextcloud_talk_domains = _nextcloud_talk_domains(config)
    provider.element_call_domains = _element_call_domains(config)
    if not await provider.authenticate({"service_account_file": calendar.google_credentials_path}):
        print(f"Could not sign in with {calendar.google_credentials_path}: the key file is not a "
              "service account key, or the project's Calendar API is not enabled.", file=out)
        return 1
    print(f"Google Calendar: connected as {account}", file=out)
    calendar_id = calendar.google_calendar_id.strip()
    try:
        info = await provider.get_calendar(calendar_id)
    except LookupError:
        print(f"Calendar {calendar_id} not found or not shared: in Google Calendar, "
              f"share the room's calendar with {account} (Make changes to events), and check the "
              "address in the config.", file=out)
        return 1
    print(f"Calendar: {info['name']} ({info['id']})", file=out)
    await print_bookings(provider, info["id"], out)
    code = 0
    try:
        await provider.check_booking(info["id"])
        print("Bookings: the door sign and the room page can book this calendar.", file=out)
    except CalendarWriteRefused:
        print(f"Bookings: the calendar is shared with {account} for reading only, so the door sign and the room page "
              "cannot book it. In Google Calendar, share it with Make changes to events.", file=out)
        code = 1
    report_room_bookings(config, out)
    return code


async def print_bookings(provider, calendar_id: str, out: TextIO) -> None:
    """The next bookings the calendar holds, a line each: ten at most, none that is cancelled or that the room declined."""
    now = datetime.now(timezone.utc)
    events = await provider.get_events(calendar_id, now, now + timedelta(days=DAYS_AHEAD), max_results=10)
    events = sorted((e for e in events if e.status != "cancelled" and e.response_status != "declined"),
                    key=lambda e: e.start_time)
    if not events:
        print(f"No bookings in the next {DAYS_AHEAD} days.", file=out)
    else:
        print(f"Bookings in the next {DAYS_AHEAD} days:", file=out)
        for event in events:
            print(booking_line(event), file=out)


async def check_microsoft_calendar(
    config: Config,
    out: TextIO = sys.stdout,
    provider_factory: Optional[Callable[[], Any]] = None,
) -> int:
    """The check for a room whose calendar is a Microsoft 365 room mailbox: the application signs in, the mailbox's calendar is read,
    the next bookings are listed, and a write is tried (a quarter hour on January 1, 2000, deleted at once). The last line says
    whether the room's screens book; a room that only reads is not a failure."""
    calendar = config.calendar
    reason = microsoft_not_configured_reason(calendar)
    if reason:
        print(f"Microsoft 365 calendar not configured: {reason}", file=out)
        return 1
    provider = (provider_factory or MicrosoftCalendarProvider)()
    provider.jitsi_domains = _jitsi_domains(config)   # the check reads a booking's link as the room does
    provider.bigbluebutton_domains = _bigbluebutton_domains(config)
    provider.lasuite_meet_domains = _lasuite_meet_domains(config)
    provider.nextcloud_talk_domains = _nextcloud_talk_domains(config)
    provider.element_call_domains = _element_call_domains(config)
    provider.joins_teams = _joins_teams(config)   # the check reads a booking's Teams link as the room does
    client_id, mailbox = calendar.microsoft_client_id.strip(), calendar.microsoft_room_mailbox.strip()
    signed_in = await provider.authenticate({"tenant_id": calendar.microsoft_tenant_id.strip(), "client_id": client_id,
                                             "client_secret_file": calendar.microsoft_credentials_path})
    if not signed_in:
        why = getattr(provider, "problem", None) or "check the tenant ID, the client ID and the client secret"
        print(f"Could not sign in to Microsoft 365: {why}", file=out)
        return 1
    print(f"Microsoft 365: signed in as application {client_id}", file=out)
    try:
        info = await provider.get_calendar(mailbox)
        print(f"Room mailbox: {info['name']} ({info['id']})", file=out)
        await print_bookings(provider, info["id"], out)
    except LookupError:
        print(provider.unreadable_words(mailbox) + ".", file=out)
        return 1
    except GraphError as e:
        print(f"The room mailbox's calendar could not be read: {e}.", file=out)
        return 1
    try:
        await provider.check_booking(mailbox)
    except CalendarWriteRefused:
        print("Bookings: the application may only read this room mailbox, so the door sign and the room page do not book it: "
              f"people book the room in Outlook. To book from the room's screens, {MICROSOFT_GRANT}.", file=out)
        return 0
    except GraphError as e:
        print(f"Bookings: whether the room can book could not be tried: {e}.", file=out)
        return 1
    print("Bookings: the door sign and the room page can book this calendar.", file=out)
    report_room_bookings(config, out, "microsoft", "Outlook")
    return 0


async def check_caldav_calendar(
    config: Config,
    out: TextIO = sys.stdout,
    provider_factory: Optional[Callable[[], Any]] = None,
) -> int:
    """The check for a room whose calendar is on a CalDAV server (spec 2026-12-07 CalDAV): the account signs in, the calendar is found
    and read, the next bookings are listed, and a write is tried (a quarter hour on January 1, 2000, deleted at once). Exit 0 when the
    calendar is read and the room can book in it, as for Google."""
    calendar = config.calendar
    reason = caldav_not_configured_reason(calendar)
    if reason:
        print(f"CalDAV calendar not configured: {reason}", file=out)
        return 1
    provider = (provider_factory or CalDAVCalendarProvider)()
    provider.jitsi_domains = _jitsi_domains(config)   # the check reads a booking's link as the room does
    provider.bigbluebutton_domains = _bigbluebutton_domains(config)
    provider.lasuite_meet_domains = _lasuite_meet_domains(config)
    provider.nextcloud_talk_domains = _nextcloud_talk_domains(config)
    provider.element_call_domains = _element_call_domains(config)
    provider.joins_teams = _joins_teams(config)
    url, username = calendar.caldav_url.strip(), calendar.caldav_username.strip()
    if not await provider.authenticate({"url": url, "username": username, "password_file": calendar.caldav_credentials_path}):
        print(f"Could not sign in to the calendar server: {provider.problem}", file=out)
        return 1
    print(f"Calendar server: signed in as {username}", file=out)
    try:
        info = await provider.get_calendar(url)
        print(f"Calendar: {info['name']} ({info.get('url') or info['id']})", file=out)
        await print_bookings(provider, url, out)
    except LookupError:
        print(provider.unreadable_words(url) + ".", file=out)
        return 1
    except CalDAVError as e:
        print(f"The calendar could not be read: {e}.", file=out)
        return 1
    try:
        await provider.check_booking(url)
    except CalendarWriteRefused:
        print(f"Bookings: {username} may only read this calendar, so the door sign and the room page cannot book it. On the server, "
              "give the room's account write access to it.", file=out)
        return 1
    except CalDAVError as e:
        print(f"Bookings: whether the room can book could not be tried: {e}.", file=out)
        return 1
    print("Bookings: the door sign and the room page can book this calendar.", file=out)
    report_room_bookings(config, out, "caldav", "the calendar")
    return 0


def report_room_bookings(config: Config, out: TextIO, provider: str = "google", calendar: str = "Google") -> None:
    """What the room booked at its screens and has still to send to Google (the agent sends it on its next poll), and its bookings
    that overlap another, as the device last had them. For a Microsoft 365 room, the same from its own folder, to Outlook."""
    data_dir = bookings_dir(config, provider)
    if not (data_dir / "bookings.json").exists():
        return
    rooms = RoomBookings(data_dir / "bookings.json", data_dir / "calendar-cache.json", config.room.name)
    waiting = rooms.state()["pending"]
    if waiting:
        print(f"Waiting to be sent to {calendar}: {waiting} booking{'s' if waiting != 1 else ''} made at the room's screens.", file=out)
    for event in rooms.merge():
        if event.clash and event.end_time > datetime.now(timezone.utc):
            print(f"Double-booked: {event.title}, {' '.join(when_words(event).split())}, overlaps {event.clash}.", file=out)
