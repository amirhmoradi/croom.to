# Meeting notes sent to the organization's own tools: implementation plan

**Goal:** a person at the table may tick, for one meeting, that the notes are also sent to one destination the administrator names in
**Settings**: a WebDAV folder (Nextcloud first) or a webhook signed by Standard Webhooks. The room's own encrypted copy and the mail are
kept as before: this is in addition to them.

**Spec:** `docs/superpowers/specs/2026-12-08-notes-to-your-tools-design.md`, decided by the owner on 2026-12-08 (section 8: the
recommendation in each of the four). Where this plan departs from the spec, the spec's sentence is the one that holds.

## The steps, each test-first

1. **The sending, alone** (`src/croom/notes/destination.py`). The address read and placed by the services' rule (`croom.notes.network`),
   with the addresses to connect to; an aiohttp connector whose resolver answers the judged address alone; no redirect, no proxy from
   the environment, the certificate checked against the name. WebDAV: one PUT of a Markdown file, `If-None-Match: *` in an account's
   folder, `X-Requested-With: XMLHttpRequest` always; a name taken tried as "(2)" to "(9)"; a name taken after a lost answer counted as
   sent. Webhook: Standard Webhooks' headers and signature, the id made once per meeting. The tries of the mail (30, 90, 180 seconds),
   `Retry-After` up to 5 minutes, the answers of section 4.4. aiohttp's own re-sending of an idempotent request after a dropped
   connection is switched off for the session, so that a lost answer is the room's to see. aiohttp is imported only when sending:
   Settings' schema, which the root helper imports with the standard library alone, uses the module's rule.
   *Tests:* a stand-in WebDAV server and webhook receiver (`tests/unit/notes/destination_stand_in.py`) answering as Nextcloud 35 was
   found to in section 2; the signature held to a value made by `standardwebhooks` 1.4.2 in a container.
2. **The settings and the key.** `notes.send_kind`, `send_address`, `send_user`, `send_name` in `NotesConfig` and the schema (the address
   refused by its text when it saves, and by what its name resolves to in the room software); `send_secret` as the fourth field of the
   notes key file (`croom.notes.keys`: `FIELDS`, `problem_with`, `summary`, `typed`, `read`; `save_typed_notes`).
3. **The room** (`croom.notes.room`). The card's `send` block; `start(..., send=True)` refused before anything is recorded
   (`send_off`, `send_no_secret`, `send_outside`, `send_clear`, `send_not_found`); the mail and the destination sent from one place,
   `_finished`, once the room's copy is saved and the recording folder emptied; what became of it kept by the file's name until the
   notes' hours are over, for the card and the notes page; a stop of the room software gives the tries up.
   *Tests:* `tests/unit/notes/test_room_destination.py`, with the folder looked at when the stand-in's request arrives.
4. **The routes and the screens.** `POST /api/notes/start {"send": true}`, the notes page's `send`, the typed secret, Settings'
   save-time judgement of a name; **Send a test** on the Check page (`croom.settings.checks`, `notes_send`); the second tick on the
   card and the line on the notes page, in eleven languages.
   *Tests:* `tests/unit/control/test_notes_send_api.py`; in Chromium, `test_notes_send_page.py` (the card with both ticks in every
   language) and `test_settings_pages.py`.
5. **Against real servers, by hand** (`experiments/notes-destinations/`): Nextcloud 35 behind a TLS proxy, a file drop with outgoing
   server-to-server sharing on and off, and a receiver using `standardwebhooks`; the run written into the reference.
6. **The documents** of the spec's section 5, and the docs tests.
