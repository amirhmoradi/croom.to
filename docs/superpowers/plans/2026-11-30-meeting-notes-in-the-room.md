# Meeting notes, phase 2: notes of a meeting in the room, with no call: implementation plan

**Goal:** a person at the table taps **Take notes** for a meeting held in the room with no call. The card names where the sound
and the words go and how long the notes are kept; **Start taking notes** starts the room's microphone into a folder in memory, the
TV and the table say so for as long as it listens, and the table screen shows a code for the notes page. **Stop and write the
notes** sends the sound in pieces to the speech service and the words to the language model, keeps the notes encrypted under a key
that is only in the link, and deletes the sound. The notes page is on the HTTPS port only, and the notes are deleted after the hours
set. Off until **Meeting notes** is switched on and both services are set in **Settings**.

**Spec:** `docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md`, section 9 for a meeting in the room with no call only, the
row "2" of section 11 and the documents of section 12, under the ten decisions of section 2 (settled by the owner on 2026-11-30).
Sections 3, 5, 7 and 8.3 say what it must and must never do. Where this departs from the spec, the spec's sentence changes with it
and says "Phase 2:".

**Architecture:** in `croom.notes`, beside phase 1's files:

- `store`: the notes on the room computer. One file per meeting in `/var/lib/croom/notes/`, mode 600, named by the SHA-256 of the
  link's id, holding a plain header (the hour it is deleted) and the notes and the words encrypted with AES-GCM (the `cryptography`
  package) under the link's key, which the room never writes down. The link's id is 96 random bits and its key 128, both from
  `secrets`. Opening compares the id's hash with every file's name in constant time and, on a miss, decrypts a dummy, so a wrong id
  and a wrong key answer alike. A sweep deletes what is due: at each start and every minute, with a clock the tests control.
- `recorder`: `pw-record --rate 16000 --channels 1 --format s16` from the room's microphone into a folder in memory
  (`$XDG_RUNTIME_DIR/croom-notes`, refused unless the mount it is on is `tmpfs` or `ramfs`), behind a spawner the tests fake. One WAV
  per take: **Pause** ends a take, resuming starts the next. The folder is emptied at every stop, every failure and every start.
- `pieces`: the takes cut into pieces of ten minutes at most, each cut at the quietest half second of the minute before the limit (a
  plain energy measure); cut from the end of each take by truncating it, so the memory used never grows by more than a piece.
- `writing`: each piece to the speech service, tried again on failure for an hour at most, deleted once it is words; the words, each
  marked "In the room" with its time, to the language model with the fixed instructions of section 9 point 7; the rule of 7.3 that a
  model which read only the first part makes no notes.
- `room`: the meeting's notes in the room, one at a time: off, ready, listening, paused, writing, written or failed; the three-hour
  limit; the link held in memory until the notes are written, and dropped then; what the journal learns (through a logger at INFO
  whatever the agent's level); the minute's sweep.

The control service gains the routes (`GET /api/notes`, `POST /api/notes/start`, `/pause`, `/stop`; `GET /notes/{id}/{key}` and
`POST /notes/{id}/{key}/delete` on the HTTPS listener only), the `notes` key of `/api/status` (`on` and `paused`, only in a room that
offers notes), an access log that never writes a notes path or a Referer, and a stop of the notes before a join. The table page gains
`notes.js` (the tile, the card, the code), the TV page a badge, and a page of its own reads the notes (`notes.html`, `notes-page.js`,
`notes.css`). The words go into `static/i18n.js` and the ten `i18n-<lang>.js`.

**Tech stack:** Python 3.11+ asyncio, aiohttp, `cryptography` (AESGCM), pytest with pytest-asyncio, Playwright for the page tests.

## Constraints

- No test records a microphone: `pw-record` is a fake spawner that copies a WAV which ships with the tests
  (`tests/unit/notes/room-recording.wav`). No test reaches a real provider: phase 1's stand-in on 127.0.0.1.
- The link never reaches the journal, the access log, `/api/status`, the dashboard client, or a screen that is not the allowed table
  screen over HTTPS. The plain HTTP port serves no notes path.
- Every screen of the room page and the notes page fits 1280 by 800 without scrolling.
- Nothing about calls: a room in a call offers no **Take notes**, and a join stops the notes first.

## Steps

1. This plan.
2. `store` and its tests: the file opens with the link only, no word of the notes on the disk, a wrong id or key is the same miss,
   **Delete now**, the sweep on time with a controlled clock, no key kept after writing.
3. `recorder`, `pieces`, `writing`, `room` and their tests: the memory folder refused when it is not in memory, the fake `pw-record`,
   pause and resume, the cut at a pause, the tries again and the hour, the model that read only part, the three-hour limit, the
   folder emptied on every way out, the journal's lines.
4. The routes, the access log and the notes page, with their tests (`tests/unit/control/test_notes_room_api.py`), then a draft pull
   request.
5. The table's tile and card with the code, the TV's badge, the catalogs in eleven languages, and the pages in Chromium at 1280 by
   800 (`tests/unit/control/test_notes_room_page.py`).
6. The documents: `docs/reference.md`, `SECURITY.md`, `README.md`, `AGENTS.md` rule 5, the guides where they describe the table's idle
   screen, the spec's "Phase 2:" sentences, and the website (privacy, the home page's question, sovereignty) in eleven languages.

## Verified

Against phase 1's stand-in services and a fake `pw-record`, in Chromium at 1280 by 800. Never with a real microphone in a real room,
never against a real hosted provider, never on a Raspberry Pi.
