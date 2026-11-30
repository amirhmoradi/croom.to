# Book a Microsoft 365 room from its screens: implementation plan

**Goal:** Use now, Book room, Cancel and End now for a room whose calendar is a Microsoft 365 room mailbox, written through
Microsoft Graph with the application's own sign-in; a room whose application may only read stays read-only and says so.

**Spec:** `docs/superpowers/specs/2026-11-29-microsoft-365-booking-design.md`

**Architecture:** The Microsoft provider gains the six methods `RoomBookings` already calls on the Google provider. The calendar
service gives a Microsoft 365 room a `RoomBookings` of its own (in `microsoft/` under the data directory) and exposes it as
`bookings` only once a proof write has gone through; everything that books reads `calendar.bookings` and follows.

**Tech stack:** Python 3.11+ asyncio, aiohttp (no new dependency), pytest with pytest-asyncio, Playwright for the page tests,
plain JS on the two screens, the website's TypeScript copy.

## Global constraints

- Branch `feat/microsoft-365-booking`. Conventional Commits.
- Nothing about a Google room changes: its words, its files, its tests.
- No test reaches Microsoft: the stand-in in `tests/unit/calendar/test_microsoft_provider.py` answers in the documented shapes.
- Words the person sees, verbatim: "Book this room in Outlook: booking here is not set up."; "Not in Outlook yet"; "That time
  was just booked in Outlook: …"; "The room may no longer change its Microsoft 365 calendar: book, end and cancel in Outlook".
- Every document says the Microsoft 365 calendar was never run against a real tenant.

## Tasks

1. **Provider writes.** `_request` for every method; `find_booking`, `create_booking`, `update_booking`, `delete_booking`,
   `end_meeting_early`, `check_booking`; `transactionId` in `$select` and in `_parse_event`; 403 on a write is
   `CalendarWriteRefused`; a create is not sent twice after a 503. Stand-in: POST, PATCH, DELETE, a read-only application.
2. **RoomBookings.** `calendar_name`, `refused`, `read_only_when_refused`, `on_refused`; the clash check counts an early end.
   Google's words and tests unchanged.
3. **Calendar service.** The store in `microsoft/`, the proof at the first read and every 10 minutes, `can-book.json`, the switch
   both ways, `read_only`, `bookings` as a property.
4. **The check.** The proof's words for a room that books and for one that reads; what waits and what is double-booked.
5. **Control service and screens.** The read-only words; the calendar's name on the room page, the door sign and in the booking
   steps; the booking hours in Settings for both calendars. Page tests at 1280 by 800.
6. **Documents.** `docs/reference.md` (the section, the tables, what is verified), `README.md` and its translations, the spec of
   the read side (a pointer), `tests/unit/docs`.
7. **Website.** The "what works" rows and notes, the FAQ, the comparison pages and `site/scripts/seo.ts`, in eleven languages;
   `bun test`, `bunx tsc --noEmit`.

## Review focus

- **A room upgraded with the read permission only** must look exactly as before, apart from one sentence, and write nothing.
- **The switch back to read-only in the middle of a request**: the control service must answer in words, not fail.
- **A create whose answer was lost** must not become two bookings (the tag is looked for before every create).
- **A calendar changed from Google to Microsoft 365** must not send Google's waiting bookings to Graph (separate files).
