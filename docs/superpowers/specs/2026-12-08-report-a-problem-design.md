# Report a problem from the table

**Date:** 2026-12-08. **Status:** roadmap item, approved by the owner as an item on 2026-12-08; this spec was written before any code.
The owner decided its five questions on 2026-12-08 (section 8), and it is built, tested against stand-ins, and run once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers (section 7, "As run"), which found that GLPI's API names no requester by itself: the room now names its account. **Builds on:** `2026-11-29-room-devices-on-dashboard-design.md` (what the room knows of its table
screen and door signs, and the rule that it is sent field by field), `2026-10-29-room-settings-design.md` (settings, key files,
**Check**), `2026-11-30-ai-in-the-room-design.md` (the rule of "on this network" and the mail relay the notes use),
`2026-11-29-room-screens-languages-design.md` (the room's eleven languages) and `2026-12-07-dashboard-metrics-and-alerts-design.md`
(the dashboard's outbound webhook, and what was learned there about redirects). Research note:
`../research/2026-12-07-integrations-and-alternatives.md`, section 5, item 8.

## 1. Intent

When something in a meeting room does not work, the person who finds it out is at the table, often with a meeting starting. Today
they tell someone in a chat or by phone, and IT then asks the room what it runs and what it sees, if they can reach it. The room
already knows its software version, its table screen and door signs and how they are, and the problems it has noted.

So: a **Report a problem** button on the room page. The person says what is wrong, in two taps, adds a note if they want, and the
room opens a ticket in the organization's own helpdesk, with the room's state attached. **Off by default**: the button appears only
in a room where an administrator has named a helpdesk. **A picture or a sound is never sent**, and nothing said, shown or named in a meeting (its title, link,
people, chat): only whether a call is under way, on which platform, and its error, cleaned (section 3.4).

Out of scope: reading a ticket back (its answers, its status) on the table; a ticket opened by the room on its own, without a person
asking (the dashboard's alerts already say when a room goes offline); Snipe-IT (section 3.3); the dashboard.

## 2. What the helpdesks say, as read on 2026-12-08

Sources are in section 9. The newest releases that day: GLPI 12.0.3 and 11.0.14 (both 2026-12-02), Zammad 7.3.1.

**GLPI.**

- GLPI has two APIs. The **legacy REST API**, `apirest.php`, is still served by GLPI 12.0.3: its own document, `apirest.md`, is in
  that release with no notice of deprecation, and the new API's page says the original API "is still available" under `v1`. It must
  be switched on by an administrator (**Setup**, **General**, **API**: the REST API, and login with an external token).
- A session starts with `GET apirest.php/initSession/` and the header `Authorization: user_token <token>`, the token being the
  "Remote access key" of a GLPI user's preferences; or with HTTP basic and the user's password. An `App-Token` header is needed as
  well when the administrator has defined an API client with one. The answer is `{"session_token": …}`. Sessions are read-only
  unless a call asks for `session_write=true`; that is about the session's own data, and the document's own example adds an item
  without it.
- `POST apirest.php/Ticket/` with header `Session-Token` and `{"input": {…}}` answers 201, `{"id": n}` and a `Location` header.
  A Ticket's fields include `name`, `content`, `type` (1 incident, 2 request: `Ticket::INCIDENT_TYPE`, `DEMAND_TYPE`), `urgency` (1
  very low to 5 very high), `itilcategories_id`, and `items_id` as `{"<itemtype>": [ids]}` to link items (read in GLPI 12.0.3's
  `src/Ticket.php` and `src/CommonITILObject.php`, `handleItemsIdInput`). `GET apirest.php/killSession/` ends the session.
- Errors are a JSON pair `["ERROR_…", "words"]`; those a room can meet are `ERROR_LOGIN_WITH_TOKEN_DISABLED`,
  `ERROR_GLPI_LOGIN_USER_TOKEN`, `ERROR_APP_TOKEN_PARAMETERS_MISSING`, `ERROR_WRONG_APP_TOKEN_PARAMETER`, `ERROR_NOT_ALLOWED_IP`,
  `ERROR_RIGHT_MISSING` and `ERROR_GLPI_ADD`.
- The **high-level API** (`/api.php/v2`, version 3.0.0 in GLPI 12) creates tickets at `/Assistance/Ticket`, but signs in with
  OAuth 2: its client-credentials grant "is only supported for the `inventory` scope", and anything else needs a user, through the
  password grant (client id, client secret, user name and password) or the authorization-code grant (a person in a browser).
- GLPI also makes tickets from mail: a **Receiver** (mail collector) reads a mailbox and turns each mail into a ticket, placed in an
  entity by the rules engine.

**Zammad.**

- `POST /api/v1/tickets`, permission `ticket.agent` or `ticket.customer`, answers 201 with the ticket (its `id` and its `number`).
  The body names `title`, `group`, `customer` and a first `article` (`subject`, `body`, `type`, `sender`, `internal`,
  `content_type` `text/plain` or `text/html`). An article may carry `attachments`: `[{"filename", "data" (base64), "mime-type"}]`.
  `customer_id` names another user only with `ticket.agent`; without it the token's own user is the customer.
- Sign-in by HTTP token, `Authorization: Token token=<token>` (or `Bearer <token>`); basic authentication is discouraged. A user
  makes a token in their profile under **Token Access**, and only with the `user_preferences.access_token` permission ("Generated
  tokens will never have more permissions than the user that generated them", on the same permissions page). A third-party guide says token access must be switched on under **Settings**, **System**, **API**; Zammad's own
  page for that setting was not found, so the build confirms it in the container run (section 7). Confirmed there: the setting is
  **API Token Access** (`api_token_access`, area `API::Base`), on in a new Zammad 7.3.1; and the Customer role has no
  `user_preferences.access_token`.
- Zammad also makes tickets from mail: an email channel's account watches a mailbox and files each mail into a group.

**Snipe-IT** is an asset manager and has no tickets. Its API finds an asset by its tag (`GET /api/v1/hardware/bytag/{asset_tag}`)
and records a maintenance (`POST /api/v1/maintenances`, which needs a supplier and a maintenance type), with a bearer token.

## 3. Decisions

### 3.1 From the room, not through the dashboard

The room sends the ticket itself, to the helpdesk. The dashboard is not involved.

| | From the room | Through the dashboard |
|---|---|---|
| A room without a dashboard | Works: the dashboard is optional | No button |
| A room whose dashboard is down or unreachable | Works | No ticket, when it is most likely needed |
| What is attached | All of section 3.4: the room holds it | Only what the dashboard was sent; the problems the room has noted would need a new message |
| The path the report takes | Room to helpdesk, over HTTPS (or plain HTTP on this network only, section 3.6) | Room to dashboard over plain HTTP (the dashboard speaks plain HTTP today), then to the helpdesk |
| Mail as the fallback | The room already sends mail with the standard library (`croom.notes.mail`) | The dashboard has no mail sender: a new Node package, or a hand-written SMTP client |
| Where the helpdesk's key is | On every room that reports | On one server |
| Setting it up | On each room, in **Settings**, as its calendar and call keys are today | Once |

The first four rows decide it: a button that fails when the dashboard is down, or that needs a dashboard at all, fails the person at
the table, and the room is the one that knows what it sees. The cost is the last two rows. A key on every room is weighed by what
the room already holds: its calendar's key (a Google service account, a Microsoft 365 client secret, a CalDAV password), its call
keys and its mail relay's password are each worth more than a helpdesk account that may only open tickets and read its own (section
3.5). Setting a key on each room is how every key of a room is set today. If owners ask for one key for the whole fleet, the
dashboard can relay later, as a second way that does not replace this one.

### 3.2 Four ways to send it, one at a time

`helpdesk.kind` is one of:

- **`glpi`**: the legacy REST API, with the remote access key of a GLPI account the organization makes for its rooms, and the
  `App-Token` when its API client has one. Not the high-level API: it would need, on every room, that account's password and an
  OAuth client's secret, where the legacy API needs one key that can be revoked alone. If GLPI announces the legacy API's end, the
  high-level API becomes a second choice then.
- **`zammad`**: `POST /api/v1/tickets` with the token of a Zammad account the organization makes for its rooms.
- **`mail`**: a plain-text mail to an address the organization names: GLPI's receivers and Zammad's email channels take it, and so
  does nearly any other helpdesk. Sent through a relay with the same choices as the notes' mail (STARTTLS required and verified, TLS
  from the first byte, or no encryption on this network only).
- **`webhook`**: `POST` of the report as JSON (section 3.7) to a URL, with an optional bearer token, for an organization's own
  automation. Redirects are not followed: a 3xx is a failure (the alerts' lesson: it could carry the report and its token elsewhere).

One way at a time, so the person at the table gets one answer and the helpdesk gets one ticket.

### 3.3 Snipe-IT

Not in the first build. It has no tickets, and recording a maintenance is not asking for help: a maintenance needs a supplier and a
type that the person at the table does not know. What a Snipe-IT user needs is to find the room computer's record from the ticket:
`helpdesk.asset_tag` is typed in **Settings** and goes into every report. Linking the GLPI ticket to the room's GLPI computer
(`items_id`) is left for the container run to show whether an account that may only open tickets can link an item (section 7).

### 3.4 What is attached, exactly

The report is built field by field by one function (`croom.report.build`, a new package beside `notes` and `building`), from the
state the room page and Settings already draw from. Nothing else goes in.

| Part | Fields | From |
|---|---|---|
| The report | what is wrong (one of the categories of section 3.8), the note the person typed (500 characters at most, the only free text a person writes), the room's time and time zone | The table |
| The room | its name, its location, `helpdesk.asset_tag`, the room page's address (as the TV shows it) | `room.*`, the config, the addresses the TV shows |
| Software | Croom's version; the room computer's commit, when it was installed and the one before (the root helper's `version` job); the last update's state and time (not its words); Raspberry Pi or PC; the operating system's name and version (`PRETTY_NAME` of `/etc/os-release`) | `croom.__version__`, `_tv_software`, the platform |
| Now | the meeting's state (idle, joining, in a call, error) and its platform's name; the calendar's kind, whether it is reached and since when not; whether the TV answers and is on; whether a speaker, a microphone and a camera are found, by their device names; Laptop mode's state where there is one; the dashboard's connection state; HTTPS on or off; the MQTT connection's state where building systems are on; whether meeting notes are offered (yes or no only) | `/api/status`'s blocks and `DashboardClient.status()` |
| Devices | each table screen and door sign, with every field of `room_devices`'s entries: `id` (the id the device made for itself, a name and not a secret), `kind`, `name`, `state` (joined or waiting), `online`, `seenSecondsAgo`, `version` and `versionName`, `cannot` (what it cannot do), `update` (under way or failed); and the payload's `refused` (how many were refused) and `more` (how many were left out to keep the list within its bounds) | `croom.dashboard.devices.room_devices`, the same function |
| Problems the room has noted | at most 10, newest first: which part (meeting, calendar, booking, TV, laptop, dashboard, HTTPS, building systems, a key file), its words (section 3.4.1) and how long ago, where the part keeps when | The `problem` and `error` fields the parts keep already |
| The log | how many warnings and how many errors the room's software logged in the last 24 hours: two numbers | A counting handler on the room's log; no line of the log |

**Never sent**, and each of these is planted in a test's room and looked for in all four forms of the report (section 7): a picture
from the camera or the door sign (`/api/camera/picture`, the camera view, the sign's photos), a frame of the TV, a sound or a
recording, the meeting notes or a transcript; a meeting's title, link, id, passcode, participants, chat or dialog; a booking's
title or organizer; the people counted in the room; a device's token, address or network (the Wi-Fi's name, addresses, MAC); a key or
a key file's content; the Settings PIN; the room's config beyond the fields above; any line of the room's log.

**Why no log lines.** The log is the most useful thing IT could read, and it cannot be sent as it is: a failed join is logged with its
link (`Join failed for …`), which can hold a passcode, and a booking that could not be sent is logged with its title
(`croom.calendar.bookings`), and every dialog Zoom or Google Meet draws is logged with its words. Cleaning a whole log by patterns
misses what the patterns do not know. The problems of section 3.4.1 are another matter: a handful of short fields, mostly Croom's own
sentences, that the room's own pages already show (the meeting's error to whoever is at the table, the others in **Settings**). The ticket says where to read the log instead: **Settings**, then **Logs** on the table, behind the PIN, or `journalctl -u croom` on the room computer.

#### 3.4.1 The problems' words

The parts' `problem` and `error` fields are mostly Croom's own sentences, but some carry what an outside service said (a call
platform's error, a server's answer). Before they go in: anything that reads as a link (`scheme://…`) becomes `<link>`, an email
address becomes `<address>`, the titles and organizers of today's bookings are taken out wherever they appear, line breaks become
spaces, and each is cut to 300 characters. The meeting's error is taken only while the meeting block shows it, as the table does.

### 3.5 The helpdesk's account, and its key

- The organization makes **one account for its rooms** (or one per room), with the least it can do: in GLPI the **Self-Service**
  profile (opens tickets and follows its own), in Zammad a **customer** (`ticket.customer`). A Zammad user makes a token only with
  the `user_preferences.access_token` permission, which the customer role may not have: the administrator gives it to the rooms'
  account (or to a role made for it), then signs in as that account once to make the token. A token never has more rights than its
  user (Zammad says so; a GLPI key acts as its user). **Check** says when the account can do more: a GLPI profile whose interface is
  the central one, a Zammad user with `ticket.agent` or `admin` (replaced by section 7, "As run": Zammad's `users/me` names no permissions, so the warning goes by the role names Agent and Admin only). It is a warning, not a refusal.
- **The key file.** `helpdesk-credentials.json`, a new `Kind` in `croom.settings.credentials`: `{"helpdesk_token": …}` for GLPI's
  remote access key, Zammad's token or the webhook's bearer token, with `"glpi_app_token"` beside it when GLPI needs one, or
  `{"helpdesk_mail_password": …}` for the relay. Names of their own, so the file is not mistaken for another kind's (CalDAV's and the
  MQTT broker's are both `{"password"}`). Typed or uploaded in **Settings**; the room's pages are told what the file is and when it was
  saved, never its content.
- **Where it is kept.** Like every key of the room: the root helper writes it under root's `/etc/croom/`, mode 600, **owned by the
  room's user**, because the room's software reads it to send the report. It is not readable by any other user; it is not
  root-only. On a Raspberry Pi set up with passwordless `sudo`, the room's user can become root anyway, so a root-only file would
  protect nothing there. A truly root-only key would mean the root helper sends the ticket itself, which puts a network client
  talking to an outside server inside the root process: we recommend against it.

### 3.6 Where the helpdesk may be

The rule of the meeting notes (`croom.notes.network`): a helpdesk on this network (private, link-local or loopback addresses, a
`.local` name) may be `http://`, and what is sent then crosses the network unencrypted; any other must be `https://` and needs
**Allow services outside this network** (`helpdesk.allow_outside`, its own switch, off by default), since a hosted helpdesk is a
service outside the organization's network. The room judges the name again just before it sends. Certificates are verified, always.

### 3.7 What the helpdesk receives

The words of the ticket are in **English** in every room: the categories, the labels, the subject. The note is as the person typed
it. A helpdesk's rules can then match one subject from every room, whatever the room's language (section 8, question 3).

- **Subject:** `Croom: <category> problem in <room>` (`Croom: problem in <room>` for **Something else**).
- **Body:** plain text, a heading per part of section 3.4, one line per field, and at the end where to read the log.
- **GLPI:** `initSession`, then `POST Ticket` with `name` (the subject), `content` (the body, HTML-escaped, a `<br>` per line),
  `type` 1 (incident), `urgency` `helpdesk.glpi_urgency` (3 by default), `itilcategories_id` `helpdesk.glpi_category` when it is set,
  then `killSession`, also after a failure. The ticket's number is its `id`.
- **Zammad:** `title` (the subject), `group` `helpdesk.zammad_group` (`Users` by default), and an article of `type` `web`, `sender`
  `Customer`, `internal` false, `content_type` `text/plain`, the body, and one attachment, `croom-report.json` (the report as JSON,
  `application/json`). The ticket's number is its `number`.
- **Mail:** to `helpdesk.mail_to`, from `helpdesk.mail_from`, the subject and the body, and `croom-report.json` attached.
- **Webhook:** `{"event": "problem_report", "report": {…}, "text": <the body>}`.
- The JSON is the same in all three: section 3.4's fields under fixed English names, and a `version` of the shape (1).

### 3.8 At the table

- **Where.** **Report a problem** is an item of **Options** (the menu behind the top bar's **Options** button), and a second way in
  sits under a failed join's error on the meeting screen. Both only while the helpdesk is on (`status.report` present, as
  `status.notes` is only in a room that offers notes).
- **Step 1, what is wrong:** nine large buttons in a grid of three by three: Sound, Camera, TV, Joining or in a call, Bookings, Door
  sign, Table screen, Laptop mode (only in a room with Laptop mode; otherwise the grid has eight), Something else.
- **Step 2, a note:** optional, one field with the on-screen keyboard, 500 characters, as the booking's name field is typed; **Skip**
  and **Next**.
- **Step 3, send:** what goes with the report, in two sentences ("Sent with it: the room's name, place and address on the network,
  its software, what it is doing now, its table screen and door signs, and the problems it has noted. Never a picture or a sound,
  and nothing said, shown or named in a meeting: only whether a call is under way, on which platform, and its error."),
  then **Send** and **Cancel**.
- **The answer:** "Sent. Ticket 1234." (the helpdesk's number, or "Sent." when mail or a webhook gives none); "Not sent yet: the room
  tries again for an hour." when the helpdesk could not be reached; "Reported 4 minutes ago (ticket 1234)." when the room refuses a
  second report too soon. The page goes back to where it was after 10 seconds, or at a tap.
- **Every step fits 1280 by 800 without scrolling**, the keyboard open included, in all eleven languages (the page tests measure it,
  AGENTS.md rule 6). So do the two screens that gain a button: the **Options** view, with its seventh item beside the keyboard
  picker, and the meeting screen showing a failed join with its second button. German and French are a third longer: the category
  words are chosen short and may wrap to two lines.
- **The words are in the room's eleven languages**, by key with the English inline (`T("report.sound", "Sound")`), in each
  `static/i18n-<lang>.js`, in the vocabulary each language already uses for the room's screens; the catalogs' test finds a missing
  one. Refusals travel as a code beside their English words (`too_soon`, `retrying`, `refused`, `off`) and the page words the code. The
  translations are not read by native speakers, as the reference already says of the room's screens.

### 3.9 Sending, retrying, and limits

- `POST /api/report` with `{"category", "note"}` (JSON only; no PIN: it is for whoever is at the table). The room sends at once and
  answers within 15 seconds: `{"sent": true, "ticket": "1234"}`, or `{"sent": false, "retrying": true}` with the report kept.
- **A kept report** is tried again 1, 5, 15 and 60 minutes after the first try, then dropped with a line in the log. At most 3 are kept, in memory:
  a restart drops them, with a line in the log. A network error, a timeout, a 429 or a 5xx is tried again; a refusal (a wrong key, a
  missing right, a 4xx) is not: trying again will not mend it, and the table says "Not sent: the helpdesk refused it. Tell IT."
- **A retry can make a second ticket** when the helpdesk made the first one and its answer was lost. Neither GLPI's legacy API nor
  Zammad's takes a key that would make a repeat harmless; the reference says so.
- **Built (review of PR #117):** the room's state is put together in at most 3 seconds (the helper's two answers and the address
  side by side), the send has 12; a send that outlasts them is not cut, and the next try waits for its answer first, so a mail
  relay that is slow to answer (the mail code waits 30 seconds) is never sent the same report twice. The page is told a code and
  words that name no host; the journal names it. A report whose state could not be put together is not sent and does not count.
- **Limits.** The room page is open to anyone on the local network over plain HTTP, so anyone there can press **Send**. One report in
  10 minutes per room (the answer names the one before it) and 12 in a day; the note is cut to 500 characters. That bounds what a
  person on the network can do to the helpdesk to 12 tickets a day per room, each with the room's real state.
- `status.report`: `{"on": true, "last": {"at", "ticket", "state"}}` or no key at all when off.

### 3.10 Settings and Check

A group **Report a problem** on the **AI & dashboard** page: `helpdesk.enabled` (off), `helpdesk.kind`, `helpdesk.url` (GLPI's
`apirest.php` address, Zammad's address, or the webhook), `helpdesk.allow_outside`, `helpdesk.glpi_urgency`, `helpdesk.glpi_category`,
`helpdesk.zammad_group`, `helpdesk.mail_to`, `helpdesk.mail_host`, `helpdesk.mail_port`, `helpdesk.mail_security`,
`helpdesk.mail_user`, `helpdesk.mail_from`, `helpdesk.asset_tag`, `helpdesk.credentials_path`. Each a `Setting` in
`croom.settings.schema` and a key of a new `HelpdeskConfig` in `croom.core.config`. The room reads them when it sends, so a change
applies at once. Settings stays English.

**Check**, then **Report a problem** (`helpdesk` in `croom.settings.checks.NAMES`) opens no ticket: GLPI, `initSession`,
`getActiveProfile` (its name and interface, for the warning of section 3.5), `killSession`; Zammad, `GET /api/v1/users/me` (its
roles); mail, a connection and a sign-in to the relay, no mail; webhook, a `POST` of `{"event": "check"}` with no room state, which
says so. Each failure in words that say what to change.

## 4. What is built, in phase 2

`src/croom/report/` (`build.py` the report, `send.py` the four ways, `limits.py`, `room.py` the kept reports and their tries, `keys.py`
the key file, `log.py` the log's two numbers), its routes in `croom.control.report` beside `croom.control.service`, `report.js` and its
view in the room page with the catalogs' words, the settings, the key kind and the check. The mail transport of `croom.notes.mail` is
imported from where it is, unchanged (as built: moving it would have changed the notes' imports for nothing; it needs the standard
library, the notes' network rule and the catalogs of `croom.notes.call`, and pulls in nothing of the recorder). No new third-party package: `aiohttp` (already used) and the standard
library. No change to the installers, the table Pi's agent, the door sign app or the dashboard.

Documents, in the same PR: `docs/reference.md` (a section, the settings and key file rows, the verification row, the specs row); the
README's "Privacy and security, plainly" (the helpdesk as a destination, its key on the device); the privacy page's "What a room talks
to" in all eleven languages (`site/lib/locales/<lang>/site.ts`, needles in `site/lib/site-copy.test.ts`) and the sovereignty page's
keys item; the TV Pi manual (config keys, key file and its mode, the helpdesk as an outbound host) and the touch Pi manual (the button's
words), each in Markdown, HTML and PDF; their docs tests.

## 5. Privacy

The helpdesk is a new destination, set by an administrator, and the room sends to it only when a person at the table presses
**Send** (and when someone presses **Check**). What it sends is section 3.4, and the table says it in one sentence before **Send**.
It is the organization's own helpdesk; the Croom project receives nothing.

## 6. What must be said with it (AGENTS.md rule 5)

Tested against stand-ins for GLPI's and Zammad's APIs, a mail relay and a webhook, and, by hand, against GLPI and Zammad in containers
on a development machine (section 7); never in a real room, against an organization's real helpdesk, or on a Raspberry Pi. A retry
can open a second ticket. The room's log is not sent. The ticket is in English. The key is on the room computer, readable by the
room's user.

## 7. Testing

**Without a network** (`tests/unit/report/`):

- The report from a room made of stand-ins with every part filled: each field of section 3.4 where it should be.
- **Never sent:** a room with a meeting title, a Zoom link with `pwd=`, a Jitsi link, an organizer's address, a booking title inside a
  calendar problem, a people count, a device token, a Wi-Fi name and password in a device's job, a camera picture, a sign's photo, notes
  being taken, log lines holding a title and a link: none of them is in the GLPI body, the Zammad request, the mail (all its MIME
  parts) or the webhook's JSON. The report module imports nothing of the camera, the pictures, the notes' recorder or the TV's frames,
  and its only attachment is `croom-report.json`.
- The problems' words (section 3.4.1): links, addresses, today's titles and organizers out, line breaks, the cut.
- Limits on a clock of the test's own: 10 minutes, 12 a day, 3 kept, the retry times, what is retried and what is not.

**Against stand-ins** (local `aiohttp` servers that answer as the documents of section 2 say, from the request shapes quoted there):

- GLPI: `initSession` with `user_token` and with `App-Token`, `POST Ticket`, `killSession` after success and after a failure; each
  error of section 2 to its words; a 207; a 5xx retried; `getActiveProfile` for **Check**'s warning.
- Zammad: the ticket and its attachment as Zammad reads them, both token header forms refused or taken as the stand-in says, a 401, a
  422; `users/me` with and without `ticket.agent`.
- Mail: the notes' stand-in relay, STARTTLS required, the attachment.
- Webhook: the JSON, the bearer token, a redirect refused and not retried.
- The rule of section 3.6 with the notes' resolver stand-in.

**The table** (browser tests, `-n 4` in CI): the button only when on, from **Options** and from a failed join; the three steps and
each answer; every step fits 1280 by 800 without scrolling in all eleven languages, the keyboard open, and so do the **Options** view
with its seven items and the keyboard picker, and the meeting screen with a failed join and its second button; no English word left on the
translated screens; right to left in Arabic and Persian.

**By hand, in containers, once before the PR, recorded in the reference** with the versions used (as the CalDAV and alerts runs were):

- **GLPI** 12.0.3 and 11.0.14, from GLPI's own images (`glpi/glpi`, the project's `docker-compose.example.yml` with its database):
  the API and external-token login switched on, a Self-Service account with a remote access key, an API client with an App-Token;
  the real sender driven by a script; then, as an administrator, the ticket read back through the API: its title, its content as
  GLPI shows it, its requester the rooms' account. Also: whether that account can link the ticket to a computer (`items_id`), and that
  it cannot read another user's ticket.
- **Zammad** 7.3, from `zammad-docker-compose`: token access switched on (confirming where the setting is); whether a plain
  customer has **Token Access**, and what giving it `user_preferences.access_token` takes; a customer account with a token, the ticket and its attachment read back as an agent, the article's sender `Customer`; whether the customer's token can
  read anything beyond its own tickets (`/api/v1/users`, another customer's ticket): it must not.
- **Mail into a helpdesk**, if the run allows it: a mail server in a container (GreenMail, SMTP and IMAP), the room's mail to it, and
  GLPI's receiver turning it into a ticket. Otherwise the mail is tested against the stand-in relay only, and the reference says so.
- The script is kept in `scripts/` so the run can be repeated; it is not run in CI (two databases and a search engine are too heavy
  for every push). Containers and volumes are removed afterwards. As run, the images (about 8.1 GB) are kept until the owner decides; `experiments/helpdesks/README.md` gives the line that removes them: `docker image rm glpi/glpi:12.0.3 glpi/glpi:11.0.14 mariadb:11.4 ghcr.io/zammad/zammad:7.3.1-0033 elasticsearch:9.5.7 postgres:17.12-alpine redis:8.12.1-alpine memcached:1.6.46-alpine`.

**As run, on 2026-12-08** (`experiments/helpdesks/`: `up.sh` and `real_send.py`, kept there with the other runs against real servers
rather than in `scripts/`). GLPI 12.0.3 and 11.0.14 from `glpi/glpi` with MariaDB 11.4, and Zammad 7.3.1 from the images of
`zammad-docker-compose` (PostgreSQL 17, Elasticsearch 9.5.7, Redis, memcached), in containers on a development machine, over plain
HTTP on the loopback address. The rooms' accounts and their keys were made through each helpdesk's API, as an administrator would;
the room's own `Sender` ran **Check** and sent a report of the tests' room of stand-ins, with a note holding accents, quotes, `<`, `>`
and `&`; the tickets were read back as the administrator. 81 checks, all 81 passed on the second run (`real_send.py`); the first failed on the requester.

- **GLPI** (both versions alike). The API is off in a new GLPI; GLPI's own console switched it on, with login by credentials and by
  external token. GLPI's own API client takes 127.0.0.1 alone: from any other computer every call is `ERROR_NOT_ALLOWED_IP` until an
  administrator adds a client for its addresses (here one with an App-Token, set through the API; GLPI keeps App-Tokens and remote
  access keys encrypted). A super-administrator may set the rooms' account's remote access key through the API. The ticket: its title,
  its content stored as the room sent it and shown on GLPI's ticket page as written, one line per field; an incident at the urgency
  and the category set. **Found: GLPI's API gave the ticket no requester** (`glpi_tickets_users` empty, only the writer set): GLPI's
  form fills in the default requester, its API does not. The room now asks `initSession` for the session
  (`get_full_session=true`, under 4 KB for a Self-Service account) and names `glpiID` as `_users_id_requester`; the second run read
  the rooms' account back as the requester. The room reads up to 1 MiB of the session; past that it takes the session token from the answer's start, and a 200 with no token it can find signs in again without the session: either way the ticket names no requester, and the session is ended (tested against the stand-in, with sessions past 64 KiB and past 1 MiB). `killSession` ends the session (a call with the same token is then 401). Refusals: no
  App-Token and a wrong one (400), a wrong key (401), login with a key switched off (400), each in the room's words, not tried again;
  `ERROR_RIGHT_MISSING` comes at 403 (the stand-in said 401; it now says 403). **Check** named Self-Service (helpdesk interface), and
  warned for a Super-Admin's key. The Self-Service account was refused another user's ticket and the list of users (403), and listed
  only its own tickets. It **can** link its ticket to a computer with `items_id`; the room does not send one (the asset tag is in the
  text). Recommended: not yet; the asset tag is in the ticket's text, and finding the computer needs a search the Self-Service profile may not be allowed (not tried).
- **Zammad**. A plain customer is refused a token (403); a role "Croom rooms" with `user_preferences.access_token` alone, given to
  the account beside Customer, lets it make one, with `ticket.customer`, through `POST /api/v1/user_access_token` (what the profile's
  **Token Access** page calls). **Check** named the roles; `users/me?expand=true` gives role names and no permissions, so the warning
  rests on the names Agent and Admin, and it fired for an administrator's token. The ticket: in the group, the rooms' account its
  customer, one article from the Customer, of type web, not internal, in plain text, with `croom-report.json` equal to the report; the
  number the room was told is the ticket's number. A wrong token 401 and a group that does not exist 422 ("No lookup value found for
  'group'"), each refused and not tried again. The customer's token was refused another customer's ticket and user (403), and listed
  only its own tickets and itself. The `Bearer` form of the token is taken too. **Check**'s warning stays by role name (an account whose agent role has another name is not warned of); probing what the token can do is a later task.
- None of the things planted in the room was in a ticket, an article or the attachment.
- **Not run:** a mail into a helpdesk's mail receiver (the mail stays tested against the stand-in relay), HTTPS, and anything outside
  the loopback address. Elasticsearch refuses every shard on a disk past its 95% watermark, and Zammad's setup then waits forever:
  `zammad.yml` turns the disk watermark off for this throwaway index.

**Docs:** `tests/unit/docs` holds the reference's sentences, the README and privacy lines, the manuals' rows, and every link.

## 8. Decided by the owner on 2026-12-08

**The recommendation in each of the five.** The questions below are kept as they were put to him, so that the reasons stay beside
the choices.

| | Decided |
|---|---|
| 1 | No relay through the dashboard now: the room sends to the helpdesk itself. Revisit it when a fleet asks for one key. |
| 2 | No maintenance in Snipe-IT: only `helpdesk.asset_tag` goes in the ticket. |
| 3 | The ticket is in English in every room; the person's note keeps their own words. |
| 4 | No address is asked for at the table in the first build; a person who wants an answer puts one in the note. |
| 5 | Two sets of mail relay settings, the notes' (`notes.mail_*`) and the report's (`helpdesk.mail_*`); the code that sends is shared. |

The questions as they were put:

1. **The dashboard as a relay, later.** This spec sends from the room only (section 3.1). Should a fleet be able to keep one helpdesk
   key on the dashboard and have rooms relay through it, as a second way? We recommend not now: it is a new message, a second path to
   build and test, and a report that crosses the network to the dashboard over plain HTTP. Revisit it when a fleet asks for one key.
2. **Snipe-IT.** Only its asset tag goes in the ticket. Is recording a maintenance in Snipe-IT wanted at all? We recommend no: the tag
   finds the asset's record from the ticket, and a maintenance needs a supplier and a type the person at the table cannot know.
3. **The ticket's language.** English in every room, so that one helpdesk rule matches every room. Or the room's own language? We
   recommend English, as section 3.7 chooses: the reader is IT, and the person's note keeps their own words.
4. **A person's address.** The ticket's requester is the rooms' account; the person at the table is not asked for a name or an
   address, so IT cannot answer them through the helpdesk. Should step 2 offer an optional address? We recommend not in the first
   build: the room's screens ask no one for personal details today, an address typed on a shared screen is easily wrong, and a person
   who wants an answer can put one in the note.
5. **One mail relay.** The notes have their relay settings (`notes.mail_*`); the report has its own here. Should a room have one relay
   for both, which means moving the notes' settings? We recommend two sets for now: moving the notes' keys would change configs
   already saved, and the code that sends is shared either way (section 4).

## 9. Sources (read 2026-12-08)

- GLPI legacy REST API: `apirest.md` at tag 12.0.3, https://github.com/glpi-project/glpi/blob/12.0.3/apirest.md (also on `main`).
- GLPI 12.0.3 source: `src/Ticket.php` (ticket types), `src/CommonITILObject.php` (`getUrgencyName`, `handleItemsIdInput`),
  `src/Glpi/Api/HL/Controller/ITILController.php` (`/Assistance/{itemtype}`), https://github.com/glpi-project/glpi/tree/12.0.3;
  `CHANGELOG.md` (High-Level API 3.0.0 in 12.0.0).
- GLPI releases: https://github.com/glpi-project/glpi/releases (12.0.3 and 11.0.14, 2026-12-02).
- GLPI high-level API: https://help.glpi-project.org/documentation/modules/configuration/general/api/restful-api-v2
- GLPI receivers: https://help.glpi-project.org/tutorials/receivers/collect_and_convert_mail_into_tickets
- GLPI images: https://github.com/glpi-project/docker-images
- Zammad tickets: https://docs.zammad.org/en/latest/api/ticket/index.html
- Zammad articles and attachments: https://docs.zammad.org/en/latest/api/ticket/articles.html
- Zammad API authentication: https://docs.zammad.org/en/latest/api/intro.html
- Zammad permissions (tokens and their user): https://admin-docs.zammad.org/en/latest/manage/roles/permissions.html
- Zammad token access switch (third-party guide; to confirm): https://docs.n8n.io/integrations/builtin/credentials/zammad/
- Zammad email channel: https://admin-docs.zammad.org/en/latest/channels/email/index.html
- Zammad releases and Compose: https://github.com/zammad/zammad (7.3.1), https://github.com/zammad/zammad-docker-compose
- Snipe-IT API: https://snipe-it.readme.io/reference/hardware-by-asset-tag and https://snipe-it.readme.io/reference/maintenances-1
