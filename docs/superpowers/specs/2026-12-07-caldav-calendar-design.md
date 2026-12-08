# A calendar on your own server (CalDAV) as the room's calendar

**Date:** 2026-12-07. **Status:** an item of the public roadmap ("Calendars on your own server (CalDAV)"), recommended first by
`../research/2026-12-07-integrations-and-alternatives.md`, section 5.
**Builds on:** `2026-11-29-microsoft-365-calendar-design.md` and `2026-11-29-microsoft-365-booking-design.md` (a second calendar
beside Google, its key file, its check, its own folder of bookings) and `2026-10-25-room-booking-design.md` (what booking from the
room's screens is).

## 1. Intent

A room reads Google Calendar or Microsoft 365 today, and nothing else. An organization that keeps its calendars on a server of its
own (Nextcloud, SOGo, Radicale, Baïkal, Open-Xchange, Zimbra) speaks CalDAV (RFC 4791) on that server. A room should read its bookings
there and book in it from the door sign and the room page, as a Google room does, with nothing sent to anyone but that server.

## 2. Goals, non-goals

- **One calendar on one CalDAV server**, read as the room's own account on that server (a user made for the room, or a user the
  room's calendar is shared with for writing), every 15 seconds like the other calendars: the week from an hour back, every
  occurrence of a recurring meeting once.
- **The same four actions** (Use now, Book room, Cancel, End now), the booking Laptop mode makes and the release of a booking nobody
  came to, kept on the device first and sent at once or at the next poll, as for Google.
- **The password is a key file**, typed or uploaded in Settings, saved by the root helper for the room's user only, never in
  `config.yaml`, never logged, never read back.
- **TLS, verified, always.** `https://` only: the password goes with every request.
- **No new package.** The agent's `aiohttp` speaks to the server, and the iCalendar the server answers is read by a reader written
  here with the standard library (section 3.6).
- **Verified against a stand-in CalDAV server written for the tests, and tried by hand against Radicale and Nextcloud in
  containers**, never in a real room. SOGo, Baïkal, Open-Xchange and Zimbra are not tried, and the documents say so.
- Non-goals: free/busy across rooms, CalDAV scheduling (iTIP invitations to attendees: the room invites nobody and answers no one),
  CardDAV, the dashboard, OAuth sign-in, client certificates, more than one calendar per room, a PDF guide.

## 3. Decisions

### 3.1 Finding the calendar

**Calendar address** (`calendar.caldav_url`) may be either:

1. **The calendar's own address**, given whole (Nextcloud's "Copy private link", for example
   `https://cloud.example.org/remote.php/dav/calendars/room1/personal/`). The room asks it (`PROPFIND`, depth 0) for its
   `resourcetype`; a `calendar` is used as it is.
2. **The server's address** (`https://cloud.example.org`). The room then finds the calendar the way RFC 6764 and RFC 4791 describe:
   the address's own `current-user-principal`, or that of `/.well-known/caldav` when the address has none; the principal's
   `calendar-home-set`; and the calendars in that home (`PROPFIND`, depth 1) that hold events (`supported-calendar-component-set`
   names `VEVENT`, or names nothing). A calendar the account may only read (its `current-user-privilege-set` names none of
   `write`, `write-content`, `bind` or `all`) is passed over when there is one it may write to: Nextcloud gives every account a
   "Contact birthdays" calendar beside its own (found in the trial, section 5). **One** calendar left is used. **Several** are
   refused, with their names and addresses, for the person to paste the one meant: a room that guessed would show the wrong room's day.

Redirects are followed five times at most, and only to the same scheme, host and port: the password is never sent to another
server. The calendar found is kept in memory and found again at each start.

### 3.2 Signing in

HTTP Basic, the room's user name and its password: on Nextcloud an **app password** (Settings, Security, Devices & sessions), so the
room's own login can be revoked alone and two-factor sign-in stays on for the person. A 401 says "The calendar server refused the
user name or the password" and what to check; the server's own words are never logged (they can quote the account).

The certificate is checked against the room computer's system store (`ssl.create_default_context()`): a server with a certificate
from the organization's own authority is reached once that authority is in the system store (`update-ca-certificates`). Nothing in
Settings turns the check off. A certificate the device does not trust gives "The calendar server's certificate is not trusted by
this device", with the reason OpenSSL gives, and what to do.

### 3.3 Reading

A `REPORT` `calendar-query` (depth 1) on the calendar, for `VEVENT`s in a `time-range` from an hour back to a week ahead (in UTC),
with `getetag` and `calendar-data`. The `calendar-data` asks the server to **`expand`** recurring events into their occurrences in
the same window (RFC 4791, section 9.6.5). A server that does not expand returns the series as it is stored, and the room expands it
itself (3.4). Each resource's `href` and `etag` are kept with its events.

Every 15 seconds (`calendar.sync_interval_seconds`, as for the others) the whole window is asked again. The server's `getctag` and
`sync-token` (RFC 6578) are not used: a week of one room's bookings is a few kilobytes, and one question that always gives the whole
week cannot miss an occurrence that crossed the window's edge.

### 3.4 Recurring events

With `expand`, each occurrence comes back as a `VEVENT` with a `RECURRENCE-ID` and no `RRULE`, and is read as any other event.
Without it, the room expands what it understands and nothing else:

- `FREQ` `DAILY`, `WEEKLY`, `MONTHLY` and `YEARLY`, with `INTERVAL`, `COUNT` and `UNTIL`;
- `BYDAY` (weekdays for a weekly rule; weekdays with or without an ordinal, such as `2TU` or `-1FR`, for a monthly or a yearly
  one), `BYMONTHDAY` (also negative; in a yearly rule with no `BYMONTH`, that day of every month, as RFC 5545 says) and `BYMONTH`;
- `EXDATE` and `RDATE` (dates and times), and overridden occurrences (a `VEVENT` with the same `UID` and a `RECURRENCE-ID`) in place
  of the occurrence they replace, a cancelled one taking it away.

A rule with any other part (`BYSETPOS`, `BYWEEKNO`, `BYYEARDAY`, `BYHOUR`, `BYMINUTE`, `BYSECOND`, `WKST` other than `MO`, or `HOURLY`
and finer) is not guessed at: the series shows its first occurrence and its overridden ones only, and the
journal says once that the server should expand it (with the part named and none of the event's text). Occurrences are made on the
event's own wall clock in its own time zone, so a weekly 9:00 meeting stays at 9:00 across a change of the clocks.

### 3.5 Time zones

- A time in UTC (`…Z`) is that instant. A time with no zone (floating) is the room computer's own clock. A date (an all-day event) is
  the room computer's own midnights, as the Google provider keeps a day.
- A `TZID` is looked up as an IANA name (`Europe/Paris`); then as the IANA name at the end of a longer one
  (`/mozilla.org/20050126_1/Europe/Paris`); then by the calendar's own `VTIMEZONE` of that `TZID`, whose `STANDARD` and `DAYLIGHT`
  rules (`TZOFFSETTO`, a yearly `RRULE` with `BYMONTH` and `BYDAY`, or `RDATE`s) are applied as written, a rule's `UNTIL` included:
  a US zone written with its rule before 2007 beside the current one changes its clocks by the current one alone. That is the zone
  Outlook writes with a Windows name ("W. Europe Standard Time").
- An event whose zone cannot be found any of those ways (a `TZID` with no `VTIMEZONE`, which RFC 5545 does not allow), or whose
  `VTIMEZONE` has a rule with a part the room does not expand (3.4), is left out,
  with one line in the journal that names the zone and holds none of the event's text.

### 3.6 A reader of iCalendar from the standard library

The `icalendar` and `recurring_ical_events` packages would read more of RFC 5545 than the room needs, and a new package needs the
owner's approval and a line in every installer's list. The room reads a small part: unfolded lines, parameters (quoted or not),
escaped text, nested components, the date and time forms, the properties listed in 3.7, and the recurrence of 3.4. That part is a
few hundred lines that the tests drive on every form the servers tried here write, and it fails closed: a property it does not
understand is ignored, an event it cannot read is left out with a journal line that holds none of its text, and a rule it does not
know is not expanded (3.4). Servers expand by themselves in practice (Nextcloud and Radicale did, section 5), so the local expansion
is the fallback.

### 3.7 What is read of an event

| iCalendar | The room |
|---|---|
| `SUMMARY` | The booking's name; "Private meeting" when `CLASS` is `PRIVATE` or `CONFIDENTIAL`. |
| `DTSTART`, `DTEND` or `DURATION` | Its times (no end: an hour for a time, the day for a date). |
| `STATUS:CANCELLED` | Left out, as a cancelled Google booking is. |
| `ATTENDEE` whose address is the room's user name, with `PARTSTAT=DECLINED` | Left out, as a booking the room declined. |
| `ORGANIZER`, `ATTENDEE` | The organizer's address and the guests, as for the other calendars. |
| `CONFERENCE` (RFC 7986), `X-GOOGLE-CONFERENCE`, `X-MICROSOFT-SKYPETEAMSMEETINGURL`, `URL`, `LOCATION`, `DESCRIPTION` | Where its meeting link is looked for, in that order, by host through `croom.links`: the first Zoom or Google Meet link, or link on one of the room's Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call servers, wins, a Teams link when the room joins Teams, as for Microsoft 365. A Zoom passcode is read from the location and the description. |
| `X-CROOM-BOOKING` | The room's own id for a booking made at its screens (3.8). |

### 3.8 Booking

A booking made at the room is one resource of its own in the calendar, named `croom-<id>.ics` after the room's own id for it (12
hexadecimal characters), with `UID` `croom-<id>@croom`, `X-CROOM-BOOKING:<id>`, the name typed at the screen as `SUMMARY`, "Booked on
the <room> door sign" or "Started on the <room> room page" as `DESCRIPTION`, its times in UTC, and no `ORGANIZER` or `ATTENDEE`
(nobody is invited, and the server's scheduling sends nothing).

| Action | Request | On 412 Precondition Failed |
|---|---|---|
| Use now, Book room | `PUT croom-<id>.ics` with `If-None-Match: *` | The resource is there already: an earlier create whose answer was lost. It is the booking; nothing is made twice. |
| Find a booking whose answer was lost | `GET croom-<id>.ics` (the name is the room's own) | — |
| End now on the room's own booking | `GET`, then `PUT` of the same event with the end moved and `SEQUENCE` one higher, `If-Match: <etag>` | Someone changed it meanwhile: read it again and write again, twice at most; then it waits for the next poll. |
| Cancel | `DELETE croom-<id>.ics` | (No condition: a booking of the room's own is the room's to cancel. 404 is cancelled already.) |
| End now on a meeting booked elsewhere | `GET`, then `PUT` with `TRANSP:TRANSPARENT` on the event, or on the occurrence ended (an overridden occurrence is written for it when there is none), `If-Match: <etag>` | As for End now above. |

**End now on a meeting booked elsewhere marks it free** (`TRANSP:TRANSPARENT`), as a Microsoft 365 room shows it **Free**: the room's
screens show it ended at that minute from what the device kept (`ended-early.json`), and the server's free/busy shows the room free.
Nothing is deleted, its times are not changed and no `PARTSTAT` is changed, so the server sends nobody anything (CalDAV servers send
an attendee's answer when its `PARTSTAT` changes), and a mistaken tap is undone in the calendar.

**No change without `If-Match`.** A server that answers the `GET` with no `ETag` (RFC 4791 servers send one; Radicale and Nextcloud
did in the trial) gets no change from the room: a write with no precondition could undo a change made elsewhere meanwhile. The change
is kept on the room and tried again at the next poll, and the journal says why.

**A refused write** (HTTP 403) is `CalendarWriteRefused`. As for Google, and unlike Microsoft 365, the booking is kept and waits, and
the screens say "The room's calendar does not take bookings from Croom: give the room's account write access to it. Bookings made
here are kept and sent when it does.": the room's own account is meant to write to its own calendar. The check proves it with the
quarter hour of January 1, 2000 that the other calendars write and delete.

### 3.9 Where things are kept

| | |
|---|---|
| In `config.yaml` | `calendar.caldav_url`, `calendar.caldav_username`, and the *path* of the password's file. |
| In `/etc/croom/caldav-credentials.json` | `{"password": "…"}`, mode 600, the room's user's, saved by the root helper's `save_credential`. |
| In memory | The password, the calendar's address once found, the etags. |
| In `caldav/` under the data directory | `bookings.json`, `calendar-cache.json`, `ended-early.json`: apart from a Google or a Microsoft 365 room's, so a room whose calendar is changed never sends one calendar's waiting bookings to the other. |
| In the journal, the check's words, the status, any API answer | Not the password, not the server's error texts, not an event's text in an error. |

### 3.10 What the person sees

- **Settings, Calendar**: **Calendar** gains **Your own server (CalDAV)**. Chosen, the page shows **Calendar address**, **User
  name**, **Password** (**Type the password**, **Upload** or **From USB stick** a file `{"password": "…"}`) and the booking hours.
- **Check**, then **Calendar** (and `croom --check-calendar`): the calendar found and its address, the next bookings with their
  links, and whether the room's screens can book; or what is wrong (the certificate, the password, an address that is not a CalDAV
  server, several calendars to choose from).
- **The room page and the door sign** name the calendar in three places ("Not in Google Calendar yet" and two like it). A CalDAV
  calendar has no name people know, so those three have sentences of their own for it: "Not in the calendar yet", "Booked here; not in
  the calendar yet." and "The calendar can't be reached right now; the room will send it when it can.", in the room's 11 languages.

## 4. What is built

- `croom.calendar.ical`: the iCalendar reader and writer (3.4 to 3.7), standard library only.
- `croom.calendar.providers.caldav`: `CalDAVCalendarProvider`, with the Google provider's method names (`get_calendar`, `get_events`,
  `find_booking`, `create_booking`, `update_booking`, `end_meeting_early`, `delete_booking`, `check_booking`), so `RoomBookings`
  drives it; `CalDAVError` in words; `caldav_not_configured_reason`.
- `croom.calendar.service`, `croom.calendar.check`, `croom.core.config.CalendarConfig`, `croom.settings.schema` and
  `croom.settings.credentials` (the `caldav` kind, typed at `POST /api/settings/credentials/caldav/typed`), the room page's and the
  door sign's three sentences.

## 5. Testing, and what was tried by hand

`tests/unit/calendar/caldav_stand_in.py` is a CalDAV server written for the tests on `aiohttp`, served over TLS with a certificate
made for the run: `PROPFIND` (the well-known address, the principal, the home, the calendars), `REPORT` with and without `expand`,
`GET`, `PUT` with `If-None-Match` and `If-Match`, `DELETE`, a wrong password, a calendar it refuses to write. The tests drive the real
provider, the real `RoomBookings` and the real calendar service against it: discovery, recurring events expanded by the server and by
the room, time zones (IANA, a Windows name with its `VTIMEZONE`, floating, all-day), links, the four actions, a lost answer, an etag
conflict, a TLS failure and a wrong password, each with the person's words.

By hand, on 2026-12-08, against two real servers in containers on a development machine, with the real provider driven by a script
(the reference's "What was tried, and how" says the same):

- **Radicale 3.9.3** (`tomsquest/docker-radicale@sha256:7e202356e891644306c26254e9624979eb668f9b1c4808df8a6a4c25767f04df`), with
  Radicale's own TLS and a certificate made for the trial, a user in a plain htpasswd file, the calendar made with `MKCALENDAR`.
  The server's root names the principal. The server expanded the weekly series itself.
- **Nextcloud 35.0.3** (`nextcloud@sha256:8b59ac6b521409e84ae084429f1cc9e4b381aa39d836ac38f7a03e9fb913fd9f`, `nextcloud:apache`,
  SQLite) behind `nginx:1.27` for TLS, a room user and an app password made with `occ user:auth-tokens:add`. The root answers 405,
  `/.well-known/caldav` redirects to `/remote.php/dav/`, and the server expanded the series itself. The first run was refused: the
  new account had two calendars, its own and "Contact birthdays", which it may only read. 3.1 now passes over a calendar the account
  may only read, and the second run went through.

On both: the calendar found from the server's address and from its own; a weekly series on Paris time read as eight occurrences
at 9:00; a Zoom link and its passcode; a booking written, written again with no second copy (412), found, moved (`If-Match`), read
back as the room's own and cancelled; End now on a meeting booked elsewhere (`TRANSP:TRANSPARENT`) and on one occurrence of a series
(an overridden occurrence written, the series still eight); the check's quarter hour written and deleted; a wrong password and a
certificate the device does not trust refused in the words of 3.2. Not seen on a real server: the room's own expansion (both
servers expand), and an etag conflict (only against the stand-in).

## 6. Not verified

A room in use with a real server for days; SOGo, Baïkal, Open-Xchange and Zimbra (not tried); an organization's own authority in a
Raspberry Pi's system store; a server behind a reverse proxy that rewrites `href`s; calendars of thousands of events; the
scheduling of a server that sends invitations when a resource with attendees is written (the room writes none, and changes only
`TRANSP` of another's meeting).
