# The room's screens in more languages: implementation plan

**Goal:** a room shows its door sign, its TV page and the table's everyday screens in one of eleven languages, chosen under
**Settings**, **Room**, **Language**, with English unchanged word for word.

**Architecture:** `room.language` in the config and the schema; `ControlService` writes `lang`, `dir` and the catalog's script into
the three pages it serves (an English page is the file as it is) and mixes the language into the page token; `static/i18n.js` looks
words up by key with the English inline, and builds times, dates, day names and counts with `Intl`; one catalog per language,
`static/i18n-<lang>.js`; the booking refusals carry a code.

**Spec:** `docs/superpowers/specs/2026-11-29-room-screens-languages-design.md`

## Constraints

- English must stay byte for byte what it is: the English page tests are not touched.
- No build step: plain scripts, no library.
- `feat/https-room-pages` and `feat/jitsi-meet` touch the same scripts: change them locally (a call around a string, not a rewrite),
  and merge `main` often.
- Never run a privileged command in a test: the refusing stand-ins go first on `PATH`.

## Steps

1. **Spec and plan** (this file), committed first.
2. **The setting and the serving.** `LANGUAGES` and `RTL_LANGUAGES` in `croom.core.config`, `RoomConfig.language`; `room.language` in
   the schema (a choice, not live); `ControlService` takes `language`, serves `/`, `/sign` and `/tv` through one `_serve_page`, and
   `page_files_hash(static_dir, language)`. Tests: the setting, the serving, the token.
3. **`static/i18n.js`** and the three pages loading it first.
4. **The door sign** (`sign.html`, `sign.js`, `sign.css` for right to left), **the TV page** (`tv.html`, `tv.js`, `tv.css`), **the
   booking steps** (`booking.js`), then **the table's everyday screens** (`index.html` with `data-i18n`, `app.js`, the dock's words in
   `devices.js`, `style.css` for right to left).
5. **Booking codes** in `croom.calendar.bookings` and the service's answers; the page words them.
6. **The tests that list what is missing** (`test_room_languages.py`), which read the English from the scripts and the pages.
7. **The ten catalogs**, in each language's vocabulary from `site/lib/guides/<lang>.ts` and `site/lib/locales/<lang>/site.ts`.
8. **The browser tests** (`test_page_languages.py`): fit in every language, right to left, the language's words.
9. **Documents**: `docs/reference.md`, `README.md`, the ten `README.<lang>.md`, the guides' and locales' notes on button names in
   `site/lib`, the issue form, the Settings guide pages that list the Room page's settings.
10. Run `tests/unit/control` (the files touched, and the page tests in parallel), `tests/unit/settings`, `tests/unit/docs`, ruff, and
    the site's tests; open the pull request.
