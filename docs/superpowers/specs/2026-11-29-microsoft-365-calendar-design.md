# A Microsoft 365 room mailbox as the room's calendar

**Date:** 2026-11-29. **Status:** approved by the owner as a second calendar provider, read-only in its first version.
**Since:** booking from the room's screens is built, in `2026-11-29-microsoft-365-booking-design.md`: what this spec says the
room does not do (section 2's non-goal, section 5, the words of the check and the screens in section 3) is the first version's.
**Builds on:** `2026-09-25-google-calendar-credentials-design.md` (the calendar service, the check command),
`2026-10-25-room-booking-design.md` (what the room does not do here) and `2026-10-29-room-settings-design.md` (the key files).
**After:** John MacFadyen's fork ([johnmacfadyen](https://github.com/johnmacfadyen), branch `codex/microsoft-room-calendar`,
commit `8c9116564e291cb0c4f91de1885daa224dec42c2`), which read a room mailbox through Microsoft Graph on the first prototype. Nothing
of it could be merged as it was; its design is kept and built again on today's code.

## 1. Intent

Many organizations keep their rooms in Microsoft 365. A room there is a room mailbox, and its bookings are that mailbox's calendar.
The room should show them and join the ones it can, as it does for a Google resource calendar. Google stays the default, and
nothing about a Google room changes.

## 2. Goals, non-goals

- **Read one room mailbox** through Microsoft Graph, as an application with no user signed in (the OAuth 2.0 client credentials
  grant): `GET /users/{mailbox}/calendar/calendarView` for the same window the Google provider reads (an hour back, a week ahead).
- **Every booking, once:** `calendarView` gives each occurrence of a recurring meeting as an event of its own; every page is
  followed (`@odata.nextLink`); a failed or half-finished read is no read.
- **The last good bookings are kept** when a read fails, and the screens say since when.
- **Zoom and Google Meet links are joinable as today.** A Teams link is shown as a booking the room cannot join.
- **The client secret is a key file** like the Google key and the Zoom keys: entered in Settings, saved by the root helper for the
  room's user only, never in `config.yaml`, never logged, never read back.
- **Verified against a stand-in.** There is no Microsoft 365 tenant to test with. The reference says so.
- Non-goals: booking from the room's screens (section 5), joining Teams, delegated sign-in, certificates in place of a secret,
  national clouds, more than one mailbox per room, a PDF guide.

## 3. What is built

**The provider** (`croom.calendar.providers.microsoft`), on `aiohttp`, which the agent already uses; the first prototype's file
(MSAL, `/me` endpoints, device code flow) is replaced and no dependency is added.

- *Sign-in.* `POST {login}/{tenant}/oauth2/v2.0/token` with `client_id`, `client_secret`, `scope=https://graph.microsoft.com/.default`
  and `grant_type=client_credentials`. The tenant must be the tenant's own ID or domain: `common` and its kin are refused before
  anything is sent. The token is kept in memory and asked for again five minutes before it runs out.
- *Reading.* `calendarView` with `startDateTime` and `endDateTime` in UTC without an offset (Graph reads those as UTC),
  `$orderby=start/dateTime`, `$top` and a `$select` of the fields used, and `Prefer: outlook.timezone="UTC",
  outlook.body-content-type="text"`. The next page is asked for as Graph's link wrote it, and only if the link leads to Graph: the
  token is never sent anywhere else.
- *A 401* drops the token; one new token is asked for and the request made again, once.
- *A 429 or 503* is waited out when `Retry-After` is ten seconds or less (twice at most); a longer one fails the read and is kept
  to: nothing is asked of Graph before the time it named. No `Retry-After` counts as five seconds.
- *Anything else* raises `GraphError` with the status and Graph's error code. Graph's and Entra's own messages are never logged:
  they can quote the mailbox. Entra's refusals are named by their `AADSTS` code, with what to do for the common ones (a wrong
  secret, an expired one, an unknown application or tenant).
- *Times.* Graph answers in UTC as asked. An answer in a zone the device knows is converted; one in a zone it does not (Graph's
  Windows names) fails the read, because a booking at the wrong hour is worse than the last good list. An all-day event becomes
  the device's own midnights, as the Google provider's does.
- *Links.* Candidates are the meeting Outlook attaches (`onlineMeeting.joinUrl`, `onlineMeetingUrl`) and every link in the
  location and the invitation text, sorted by host through `croom.links`. The first Zoom or Google Meet link wins. A booking
  with only a Teams or Webex link keeps the platform's name and **no link**, so no screen offers to join it whatever
  `meeting.platforms` says. A Zoom passcode is read from the location and the invitation, as for Google.
- *Privacy.* An event still marked private is titled "Private meeting".
- *An event that cannot be read* is left out with one line in the journal that holds none of its text.

**The calendar service.** `from_config` builds the Microsoft credentials (tenant, client ID, the secret's *file*) and the mailbox as
the one calendar id, with `microsoft_not_configured_reason` saying what is missing. It gets no `RoomBookings` and is marked
`read_only`. `offline_since` is the time of the last good read while the last poll failed. A provider may say why a sign-in
failed (`problem`) and what to do about a calendar it cannot open (`unreadable_words`); Google's words are unchanged.

**The check.** `croom --check-calendar`, and **Check**, then **Calendar**: sign-in, the mailbox's name, the next bookings with
their links, and "Bookings: the room reads this calendar and does not book in it." Exit 0 when the calendar is read.

**Settings.** The Calendar page begins with **Calendar** (Google Calendar, Microsoft 365, No calendar), a new kind of setting,
`single`: the config keeps a list (`calendar.providers`) of which the room uses the first, the page offers one choice, and a list
of that one is written. A setting may carry `when`, and is shown only while another has a given value: the Google settings
(the booking hours among them) for Google, the Microsoft ones (**Directory (tenant) ID**, **Application (client) ID**, **Room
mailbox**, **Client secret**) for Microsoft 365. The client secret is a third kind of key file, `microsoft`:
`/etc/croom/microsoft-credentials.json`, `{"client_secret": "…"}`, mode 600, through the helper's `save_credential`; **Type the
secret** (`POST /api/settings/credentials/microsoft/typed`), **Upload** or **From USB stick**. A value shaped like a GUID is
refused as the secret's ID, the easy thing to copy by mistake.

**The screens.** `/api/status` gains `calendar.read_only` and `calendar.offline_since`. With `read_only`, the room page and the
door sign add "Book this room in Outlook: booking here needs Google Calendar." to the line under the bookings; there are no
**Use now**, **Book** or **End now** buttons (there is no `calendar.booking` block, as for a room with no calendar), and the
booking routes answer 503 with the same reason in words.

## 4. Where the secret lives, and what is logged

| | |
|---|---|
| In `config.yaml` | The tenant ID, the client ID, the mailbox, and the *path* of the credentials file. |
| In `/etc/croom/microsoft-credentials.json` | The client secret, mode 600, the room's user's. |
| In memory | The secret after the sign-in, and the token. |
| In the journal, the check's words, the status, any API answer | Neither. Not Graph's or Entra's messages either. |

## 5. Why the room does not book in this calendar

Booking from the room's screens (spec 2026-10-25) writes, finds, moves, shortens, declines and deletes events, tags its own with a
private property, and names Google in every word it says. On Graph each of those is a different call with its own rules (an
extended property and its filter for the tag, `decline` for a meeting the room is a guest of, which also removes it from the
calendar), and it needs `Calendars.ReadWrite` on the mailbox. None of it could be tried against a real mailbox. Code that deletes
and declines meetings in a calendar nobody has tested it on is not worth a button; reading correctly comes first. So the first
version reads, and says plainly on the room page, the door sign and in Settings that booking needs Google Calendar.

## 6. Testing

`tests/unit/calendar/test_microsoft_provider.py` runs the real provider against a local aiohttp server that stands in for Entra's
token service and for Graph: the sign-in's form, paging, a recurring series, an all-day event, a cancelled and a declined event, a
401 then a fresh token, a 429 with a short and with a long `Retry-After`, a 503, a next-page link that leaves Graph, a zone that
is not UTC, the links, and, through the real calendar service, a failed read keeping the last good bookings and the check
command's words. `tests/unit/settings/test_microsoft_settings.py`, `tests/unit/control/test_microsoft_calendar_api.py` and
`tests/unit/control/test_microsoft_calendar_pages.py` cover Settings and the screens; `tests/unit/docs/test_microsoft_calendar_docs.py`
holds the reference to the code.

## 7. Not verified

Everything about a real tenant: that a token for an application scoped with RBAC for Applications is taken by Graph for the room
mailbox and refused for another; the exact shape of an all-day event's times; whether `calendarView` honours
`outlook.body-content-type` (Microsoft documents the header for listing events; the provider strips HTML when it is not honoured);
what a room mailbox's subject and body hold once `Set-CalendarProcessing` keeps them; links rewritten by safe-links; throttling
at one read every 15 seconds; a client secret's expiry in a running room.
