# Book a Microsoft 365 room from its screens

**Date:** 2026-11-29. **Status:** approved by the owner as an item of the public roadmap ("Booking in a Microsoft 365 calendar").
**Builds on:** `2026-11-29-microsoft-365-calendar-design.md` (the provider that reads a room mailbox, and why its first version
did not write) and `2026-10-25-room-booking-design.md` (what booking from the room's screens is, for Google Calendar).

## 1. Intent

A room whose calendar is a Microsoft 365 room mailbox reads it and, until now, wrote nothing: **Use now**, **Book room**,
**Cancel** and **End now** needed Google Calendar. This gives a Microsoft 365 room the same four, written to the room mailbox's
calendar through Microsoft Graph with the application's own sign-in (client credentials, no user), exactly as the read side works.
To the person at the door a Microsoft 365 room and a Google room behave the same; the one word that differs is the calendar's
name, "Outlook" where a Google room says "Google Calendar".

## 2. Goals, non-goals

- **The same four actions, on the same screens**, with the same rules (spec 2026-10-25): kept on the device first, sent on the spot
  when Microsoft answers and at each poll when it does not, a clash refused while the person is still at the screen.
- **The permission is the switch.** A room whose application may only read the mailbox stays read-only and says so; a room whose
  application may write books. There is no setting to turn on, and nothing is written to a calendar whose owner did not grant it.
- **Only calls Microsoft documents**, in the shapes its documentation gives (fetched 2026-11-29, listed in section 4).
- **Verified against a stand-in.** There is still no Microsoft 365 tenant to test with. Every document says so.
- Non-goals: joining Teams, delegated sign-in, certificates, national clouds, more than one mailbox per room, recurring bookings
  from the room's screens, inviting people, a PDF guide, and any change to how a Google room books.

## 3. Decisions

### 3.1 The permission: `Calendars.ReadWrite`, still for the room mailboxes alone

Creating, changing and deleting an event each need the Graph application permission `Calendars.ReadWrite` (Microsoft's pages for
the three calls). In Exchange Online's RBAC for Applications the role is **`Application Calendars.ReadWrite`**, assigned with the
same management scope the read role uses, so the application still reaches the room mailboxes and no others:

```powershell
New-ManagementRoleAssignment -App <Application ID> -Role "Application Calendars.ReadWrite" -CustomResourceScope "Croom rooms"
```

The read role may stay or be removed: the write role covers reading. As before, the permission must **not** be granted in Entra
(there it covers every mailbox of the organization). Microsoft says a change takes from 30 minutes to 2 hours to apply.

### 3.2 A room with only the read permission stays read-only, and says so

The room cannot learn its permission from its token (a grant made in Exchange is not in the token's `roles`), so it asks the only
way that is documented: it tries to write. **The proof** is the check Google rooms already have (`check_booking`): a quarter hour
named "Croom booking check" on January 1, 2000, created and deleted at once, out of sight of any week anyone looks at.

- A Microsoft 365 room starts **read-only**: no booking buttons, "Book this room in Outlook: booking here is not set up." under
  today's bookings, and the booking routes answer 503 in words. This is what such a room did before this change.
- When the calendar is first read, and then **every 10 minutes** while the room is read-only, the room tries the proof. With the
  read permission Graph answers 403 at the create and nothing is written. The journal says once what to grant.
- The first proof that goes through turns booking on, without a restart: the buttons appear at the screens' next look. The room
  writes that down (`microsoft/can-book.json` in its data directory, with the mailbox and the client ID it was proven for), so a
  room that restarts while Microsoft is out of reach still shows its day and its own bookings, and no proof is written again.
- **A write refused later** (HTTP 403: the permission was withdrawn) turns the room back to read-only at once: the proof file is
  deleted, the person who pressed the button is told "The room may no longer change its Microsoft 365 calendar: book, end and
  cancel in Outlook" (503), what the room had not yet sent is dropped (the journal says how many), and the screens show what
  Outlook has. The proof is tried again every 10 minutes. This differs from a Google room, which keeps a refused booking and
  waits: a Google calendar is always meant to be written, a Microsoft 365 one may be meant to be read only, and a booking that
  exists only on the door is worse than a plain "book it in Outlook".

### 3.3 A booking made at the room is told apart by its `transactionId`

Graph's event has a `transactionId`: "a custom identifier specified by a client app for the server to avoid redundant POST
operations in case of client retries to create the same event", set at creation, never changed afterwards, and returned when an
application set it. The room sets it to `croom-` and its own id for the booking (12 hexadecimal characters) and asks for it in
the week's read. That one property does both jobs of the Google tag (the private extended property `croom_id`):

- **the room knows its own bookings** (Cancel is for those alone), on any device and after a lost card;
- **a create whose answer was lost is found, not made twice**: before a create the room reads the calendar view from eight days
  back to eight days ahead and looks for the tag.

A person sees the difference in Outlook too: the booking's organizer is the room itself, it has no guests, and its text says
"Booked on the <room> door sign" (or "room page", or "Started on …").

Not chosen: a single-value extended property (Microsoft documents reading it back with `$expand` for one event, not for a
calendar view, so the week's read would rest on something undocumented) and an open extension (the same).

### 3.4 Times, time zones, all-day events

- The room **writes in UTC**: `{"dateTime": "2026-11-30T09:00:00", "timeZone": "UTC"}`, the instant converted from the device's
  clock. UTC is one of the Windows time zones Graph takes, and an instant in UTC needs no agreement between the device's zone name
  and Exchange's. It still **reads in UTC** (`Prefer: outlook.timezone="UTC"`). Outlook shows each person the booking in their own
  zone.
- The booking hours and "today" are the room computer's own clock, as for Google.
- The room never writes an all-day event (a booking is 15 minutes to four hours). An all-day event booked in Outlook is read as
  the device's own day, as before; End now on one works like any other meeting (3.5).

### 3.5 End now on a meeting people booked in Outlook marks the room free

For a meeting that is not the room's own, the room changes one property of its own copy: `showAs` becomes `free`. The room page,
the door sign and the TV show the meeting ended at that minute from what the device kept (`ended-early.json`, as for Google), and
Outlook's scheduling shows the room free for the rest of the time.

Not chosen: `decline`, which the Google provider's "decline as a guest" would map to. In Exchange, declining removes the meeting
from the room's calendar and either mails the organizer or tells nobody; a mistaken End now could not be undone. Changing `showAs`
deletes nothing, mails nobody, and can be put back in Outlook. Moving the meeting's end (what Google does for a meeting with no
guests) is not used either: Graph has no way to change a meeting's time without mailing its guests.

A booking of the room's own ends as for Google: its end moves to the minute (it has no guests to mail).

### 3.6 A refused or throttled write, as the person sees it

| What Graph does | What the person who pressed the button sees | What happens next |
|---|---|---|
| Answers 429 or 503 with a short `Retry-After` (10 s or less) | A pause, then "Booked" | The room waited and sent it. A create is sent again after a 429 only: after a 503 it may have been made, so the next round looks for it first. |
| Answers 429 or 503 with a long `Retry-After`, or does not answer in 10 s, or cannot be reached | "Booked. Outlook can't be reached right now; the room will send it when it can." and "Not in Outlook yet" on the booking | Kept on the device and sent at the next poll after the time Graph named. Nothing is asked of Graph before then. |
| Has the time taken since the last read | "That time was just booked in Outlook: <its name>" (409) | Nothing is kept. |
| Answers 403 (the permission is gone) | "The room may no longer change its Microsoft 365 calendar: book, end and cancel in Outlook" (503) | The room is read-only again (3.2). |
| Answers 404 for a booking the room changes | Nothing: a booking deleted in Outlook is cancelled already | The next read drops it from the room's list. |

### 3.7 Where a Microsoft 365 room keeps its bookings

In `microsoft/` under the data directory: `bookings.json`, `calendar-cache.json`, `ended-early.json` and `can-book.json`. A
folder of its own, so that a room whose calendar is changed from Google to Microsoft 365 (or back) never sends one calendar's
waiting bookings, with the other calendar's ids, to the other.

## 4. The calls, as Microsoft documents them

All on `https://graph.microsoft.com/v1.0`, with the application's token. Fetched from learn.microsoft.com on 2026-11-29.

| Call | Used for | Documented answer |
|---|---|---|
| `GET /users/{mailbox}/calendar/calendarView?startDateTime=&endDateTime=` with `$select` (now also `transactionId`) | The week; the clash check for one slot; finding a booking by its tag | 200, `value`, `@odata.nextLink` ([List calendarView](https://learn.microsoft.com/en-us/graph/api/user-list-calendarview)) |
| `POST /users/{mailbox}/calendar/events` with `subject`, `body` (text), `start`, `end`, `transactionId` | Use now, Book room, the booking Laptop mode makes, the proof | 201 and the event; `Calendars.ReadWrite` ([Create event](https://learn.microsoft.com/en-us/graph/api/calendar-post-events)) |
| `PATCH /users/{mailbox}/calendar/events/{id}` with `subject`, `start`, `end` | End now on the room's own booking | 200 and the event ([Update event](https://learn.microsoft.com/en-us/graph/api/event-update)) |
| `PATCH /users/{mailbox}/calendar/events/{id}` with `showAs: "free"` | End now on a meeting booked in Outlook | the same |
| `DELETE /users/{mailbox}/calendar/events/{id}` | Cancel; the proof's own event | 204 ([Delete event](https://learn.microsoft.com/en-us/graph/api/event-delete)) |

The `transactionId` and `showAs` properties are from [the event resource](https://learn.microsoft.com/en-us/graph/api/resources/event),
`timeZone` from [dateTimeTimeZone](https://learn.microsoft.com/en-us/graph/api/resources/datetimetimezone), the role's name from
[RBAC for Applications in Exchange Online](https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac), and 429
with `Retry-After` from [Microsoft Graph throttling guidance](https://learn.microsoft.com/en-us/graph/throttling).

## 5. What is built

- **`croom.calendar.providers.microsoft`**: one `_request` for every method (the token, one new token after a 401, the wait after
  a 429 or 503, Graph's refusal by status and code); `find_booking`, `create_booking`, `update_booking`, `delete_booking`,
  `end_meeting_early`, `check_booking`, the same names and arguments as the Google provider's, so `RoomBookings` drives either;
  a 403 on a write raises `CalendarWriteRefused`; `_parse_event` reads the tag into `CalendarEvent.booking_id`.
- **`croom.calendar.bookings.RoomBookings`**: the calendar's name in the words it says (`calendar_name`), its own words for a
  refusal, and `read_only_when_refused` (3.2) with `on_refused`. The clash check at the screen now counts a meeting that End now
  ended as ended (for both calendars: Outlook still holds its full length, marked free).
- **`croom.calendar.service.CalendarService`**: a Microsoft 365 room gets a `RoomBookings` in `microsoft/`; `bookings` is that
  store only while the room has proven it can write, so everything that books (the control service, Laptop mode, the release of a
  booking nobody came to) follows without change; `read_only` is true until then; the proof and its file.
- **`croom --check-calendar`** and **Check**, then **Calendar**: after the bookings, the proof: "Bookings: the door sign and the
  room page can book this calendar.", or, with the read permission, that the room reads only and what to grant. Reading only is
  not a failure: exit 0.
- **The screens**: the calendar's name from `calendar.provider`; the read-only note; nothing else.
- **Settings**: **Bookings from** and **Bookings until** are shown for a Microsoft 365 room too (`when` takes several values).

## 6. Testing

`tests/unit/calendar/test_microsoft_provider.py`'s stand-in for Graph gains the three write calls in the documented shapes (201
with the event, 200, 204, 403 `ErrorAccessDenied` for an application that may only read, 404 `ErrorItemNotFound`), keeps what was
written, and gives it back in the calendar view. New tests drive the real provider, the real `RoomBookings` and the real calendar
service against it: the proof and the switch to booking, a room that stays read-only, the four actions, a lost answer, a clash, a
throttled and a refused write, End now on an Outlook meeting, the tag read back, the check's words. The control tests and the
page tests cover the routes and the two screens' words (1280 by 800 without scrolling).

## 7. Not verified

Everything about a real tenant, as for the read side, and for the writes in particular: that Exchange takes a create in a room
mailbox from an application scoped with RBAC for Applications, and refuses it with 403 under the read role; that a booking with
no guests in a room mailbox is left alone by the mailbox's own booking rules (`Set-CalendarProcessing`); that `transactionId`
comes back in a calendar view and survives an edit in Outlook; that `showAs: free` on the room's copy of a meeting frees the room
for Outlook's scheduling and mails nobody (and what it does when the room itself organizes a meeting with guests); an event's id
staying the same between the create's answer and the calendar view; what Exchange does with the proof's event of January 1, 2000.
