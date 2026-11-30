# Jitsi Meet, on a server the organization names: implementation plan

**Goal:** a room joins a Jitsi Meet meeting on a server its organization named, from **Join now** and from a typed link, shows it
on the TV and gives the table the controls Jitsi's IFrame API confirms.

**Architecture:** a new provider, `croom.meeting.providers.jitsi.JitsiProvider`, beside Zoom's: a page of the room's own on the
loopback address (`jitsi_site.py`, `jitsi_page/`) loads `external_api.js` from the join's server and is a bridge between Jitsi's
commands and events and the provider. `croom.links` says whether a link is on one of the room's Jitsi servers; the config, the
calendar providers, the control service and Settings ask it. A secured server's key is a fourth key file (`jitsi_auth.py`).

**Spec:** `docs/superpowers/specs/2026-11-29-jitsi-meet-design.md`

## Constraints

- Branch `feat/jitsi-meet`. Tests with the refusing stand-ins for `sudo`, `systemctl` and the rest first on `PATH`; the browser
  tests under `xvfb-run -a`.
- No new dependency: the token is signed with the standard library, as Zoom's signature is.
- Shared files (`control/service.py`, `meeting/service.py`, `docs/reference.md`) get small, local changes: HTTPS for the room's
  pages and Microsoft 365 booking are being built at the same time.
- Nothing about Zoom or Google Meet changes: their tests pass as they are.
- Every screen of the room page fits 1280 by 800 without scrolling.
- Say everywhere what was verified: against a stand-in, against a container, never in a real room.

## Review focus

- No path opens a link whose host is not on the room's list: the calendar, the join route, the provider, the site's page.
- The key and a token reach the server the key names and nothing else: not the journal, not the status, not another server.
- A control answers from what Jitsi said afterwards, never from what was asked.
- The join's parameters are served once and never cached.

---

### Task 1: links and config (`src/croom/links.py`, `src/croom/core/config.py`, `tests/unit/core/test_jitsi_links.py`)

- `jitsi_domain(text)`, `jitsi_domains(values)`, `link_jitsi_room(url, domains)`.
- `MeetingConfig.jitsi_domains`, `jitsi_credentials_path`; `to_dict`.
- Tests: an exact host, a port, a subdomain (not a match), a host inside a path or a query, a name before an `@`, a link with
  no path, a tenant, a fragment and a query dropped.

### Task 2: the calendar (`src/croom/calendar/providers/base.py`, `google.py`, `microsoft.py`, `service.py`, `check.py`)

- `MeetingPlatform.JITSI`; the three link functions take `jitsi_domains`; the providers hold the room's list.
- Tests: a booking with a Jitsi link in its location, its description and its conference; a link on an unlisted host is no
  meeting link; Google's attached Meet loses to a typed Jitsi link; Microsoft 365 joins it.

### Task 3: the key and the token (`src/croom/meeting/jitsi_auth.py`, `tests/unit/meeting/test_jitsi_auth.py`)

- The two shapes of the file, every not-configured reason in one sentence, the token's claims, its signature checked in the test.

### Task 4: the site and the page (`jitsi_site.py`, `jitsi_page/`, `tests/unit/meeting/test_jitsi_site.py`)

- Loopback only; the page's policies name the join's server; an unlisted server is 404; join parameters once, never cached.

### Task 5: the stand-in and the provider (`tests/unit/meeting/jitsi_stub.py`, `providers/jitsi.py`, `providers/__init__.py`,
`tests/unit/meeting/test_jitsi_provider.py`)

- Join, the room's name and start state, a lobby, a refusal, a password asked for and given, a wrong password, a server that
  wants a token, the token sent to its server only, a script that does not load, an unlisted link, leaving, joining again.
- Mute, camera, raise hand, the view, people, chat in and out, the moderator's three, a command that brings no event, a script
  without a command, a recording, being removed, the meeting ending, a fatal error.

### Task 6: the join route, Settings and the room page (`control/service.py`, `settings/schema.py`, `settings/credentials.py`,
`control/static/app.js`, `settings-pages.js`, their tests)

- `_platform_for`; a Jitsi password's alphabet; the platform, the servers and the key in Settings; the platform's name and the
  passcode card on the room page.

### Task 7: the real join (`experiments/`, nothing shipped)

- Jitsi's own `docker compose` on the loopback address, a headless browser, the real provider; what it showed goes into the
  spec's section 8 and the reference.

### Task 8: the documents

- `docs/reference.md`, `README.md` and its ten translations, `deploy/rooms/README.md`, the guides that say which meetings a room
  joins (index, PDF, Confluence copy), and the website in eleven languages (`works`, the home page's rows, the FAQ, the
  sovereignty page, the comparisons, `seo.ts`, a guide page). Not `site/lib/roadmap/`.
