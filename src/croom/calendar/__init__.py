"""
Calendar integration for Croom.

Reads the room's bookings from one calendar:
- Google Calendar, which the room also books in from its screens
- a Microsoft 365 room mailbox, which it reads through Microsoft Graph, and books in when its application may write to it
"""

from croom.calendar.service import CalendarService, create_calendar_service
from croom.calendar.providers.base import (
    CalendarProvider,
    CalendarEvent,
    MeetingPlatform,
)
from croom.calendar.providers.google import GoogleCalendarProvider
from croom.calendar.providers.microsoft import MicrosoftCalendarProvider

__all__ = [
    "CalendarService",
    "create_calendar_service",
    "CalendarProvider",
    "CalendarEvent",
    "MeetingPlatform",
    "GoogleCalendarProvider",
    "MicrosoftCalendarProvider",
]
