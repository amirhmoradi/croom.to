# The room's screens in more languages

**Date:** 2026-11-29. **Status:** approved by the owner as an item of the public roadmap ("The room's screens in more languages. The
table screen, the door sign and the TV page in languages other than English."); built on the branch `feat/room-screens-languages`.
**Builds on:** `2026-10-13-door-sign-design.md` (the sign and its sizes), `2026-10-07-tv-screensaver-and-one-page-design.md` (the TV page),
`2026-10-13-meeting-controls-and-dialogs-design.md` (the meeting screen), `2026-10-25-room-booking-design.md` (the booking steps) and
`2026-10-29-room-settings-design.md` (Settings, the schema).

## 1. The gap

Every word on a room's own screens is English. The website and its guides exist in eleven languages (`en fr de es pt nl ja zh ar fa
id`), and the ten translated READMEs say plainly that the room's screens are in English. A room in Lyon, Utrecht or Tehran shows its
hallway, its TV and its table in a language that many people who walk past do not read first.

## 2. Who the screens are for, and what this first change contains

| Screen | Read by | In this change |
|---|---|---|
| **Door sign** (`/sign`) | Everyone who walks past, often without stopping | All of it: the state, the times, the Today list, the week, Use now, Book, Cancel, the booking steps, the scoreboard's two words |
| **TV page** (`/tv`) | Everyone in the room, from across it | All of it: the state, the first-run screen, the camera preview's caption |
| **Table screen, everyday** (`/`) | Whoever runs a meeting | The top bar; the idle screen (the status card in every state, Join with a link, the Today list, Join now, Use now, Book room, End now, Laptop); the booking steps; the meeting screen (the meeting's card, Mute, Turn camera off, Raise hand, Reactions, the second row, Leave, the dialog card's own title, the dock's Sound, Mic, Camera and Upcoming meetings, the camera's quick controls); the Upcoming, Participants, Chat and Host screens; the Laptop screen |
| **Table screen, the rest** | The person who looks after the room, now and then | English for now: **Options** and the screens behind it (Camera framing, Mic level, Screensaver, Door sign, TV remote and touchpad, Key click), **Settings** and its PIN, **Get started**, **Magnify**'s screen and the on-screen keyboard's keys |

The order follows the readers: the sign and the TV are read by everyone, so they are done whole; the table's everyday screens are
read by whoever runs a meeting, so everything a meeting touches is done; Settings and the tools behind **Options** are read by one
person who set the room up in English and can keep doing so. A first step that does the first three well and tested is worth more
than everything half done. Settings stays English, and its pages say so beside the new setting.

The on-screen keyboard keeps its Latin letters: a name typed at the table for a booking is typed in Latin letters, whatever the
room's language (a phone or a laptop types any script, and the sign shows any name). This is said in the reference.

## 3. Decisions

| Decision | Why |
|---|---|
| **One language per room, `room.language` in `config.yaml`**, beside the room's name, chosen under **Settings**, **Room**, **Language**, and English (`en`) when the config does not say. | A room is in one place; the language is a property of that place, as its name is. English as the default means a room that is updated changes nothing. The dashboard does not set it: rooms are configured where they are, as their names are. |
| **No visitor's choice of language** on the sign or the table. | These are shared screens: a sign or a table left in the last visitor's language confuses the next person, and a flag button is one more thing to tap in a hallway. |
| **The setting applies after the room software restarts**, as the room's name does; Settings offers **Restart now**. Every open page (the table, the TV, every door sign) then reloads itself once, because the language is part of the page token the status carries (`status.page`). | The page token is how an open page already learns that it is out of date. Nothing new to poll for. |
| **The server writes the language into the page it serves**: `<html lang="fr">` (and `dir="rtl"` for Arabic and Persian), and the language's word list before the page's scripts. An English room is served the files exactly as they are. | The pages are plain static files with no build step, and stay that way. A page that knows its language before its first script runs never shows English for a moment. |
| **The words are looked up by key, with the English inline in the code**: `T("sign.free_until", "Free until {time}", { time: … })`. Each language has one catalog, `static/i18n-<lang>.js`, a JSON object of key to words. A key the catalog lacks shows its English. | English stays word for word where it is, so the thousands of English words the page tests pin keep passing untouched, and the source still reads as English. A missing word is English, never a blank or a key. A test reads every `T(` and `TN(` call to list what each catalog is missing. |
| **Sentences are whole, with named places for what changes** (`{time}`, `{title}`, `{name}`), never glued from pieces. **Counts go through `Intl.PluralRules`** (`TN(key, count, one, other)`): a catalog gives the language's own forms (Arabic six, French and English two, Japanese, Chinese and Indonesian one). | Word order differs between languages, and so does how a count changes a word. |
| **Times and dates come from `Intl.DateTimeFormat` in the room's language** (French 14:30, Arabic 2:30 م, the date in the language's own order), in the screen's own time zone as today. English keeps its own formatting byte for byte (12-hour, a no-break space before AM or PM). Numbers in sentences go through `Intl.NumberFormat`. Persian shows Persian digits and the Persian calendar, which is what the browser gives for `fa` and what an office in Iran reads. | The browser knows each language's form. The time zone is the screen's own, as it was: a table Pi, a TV Pi and a panel are set to the room's zone. |
| **Right to left for Arabic and Persian** with `dir="rtl"` on the page, and the few style rules that were drawn left to right made logical (`margin-inline-start`, `text-align: start`, `inset-inline-end`). The door sign's rail, the status chip and the bookings' times follow the direction; the clock and the arrows of a camera pad do not move. | The layouts were drawn left to right; with `dir="rtl"` the browser mirrors flex rows and grids by itself, and only physical properties need changing. |
| **Words that come from the server.** The booking refusals that a person meets at the screens travel as a code beside their English words (`{"error": "That time is already booked", "code": "slot_taken"}`), and the page words a code it knows; an unknown code shows the English. Day names in the booking steps and the week are written by the page from the date. Everything else the agent says stays English in this change: a join's failure, a control's refusal, the calendar's own warning and its refusal of a write (a Microsoft 365 mailbox the room may only read), a booking made in the calendar at the same moment ("That time was just booked in Outlook: …", which names a title), the laptop switch's problem, and what the room says of a Jitsi Meet meeting (the password asked for or refused, a moderator's or a server's refusal, the recording notice under the title, all made by the Jitsi provider in English). Those answers keep exactly the JSON they had, which the API tests hold. The platform's own words (a dialog's title, text and buttons, the notice line, the name of the join button) are the platform's, in whatever language it shows. | A booking's refusal is the one a passer-by meets; the agent's other refusals are rare and are read by the person who runs the meeting. Translating English sentences in the browser by matching them would break the day a sentence changes. |
| **Fit.** Every screen of the table must fit 1280 by 800 without scrolling, and the sign its sizes (1280 by 800, 800 by 1280, 800 by 480 and 1920 by 1080). The page tests keep measuring English; new tests measure the same screens in every language, with the room's busiest states (the idle card with Join opens at, Use now, Book room and Laptop; a host's meeting screen with every control; the booking steps), and the sign and the TV in each language. German and French run a third longer than English: the words are chosen short, and a button's words may wrap to a second line where English does not. | The fit is a rule (AGENTS.md); it must hold in the longest language, not only in English. |
| **The ten languages of the website**, in each language's existing vocabulary: the words for room, table screen, door sign and booking, and the glosses the guides already give the English buttons ("Join now (rejoindre maintenant)"), so that a guide and the screen agree. | Each language already has a chosen vocabulary there; a reader moving between the guide and the screen meets the same word. |
| **Guides keep quoting the English names**, as a room shows them until its language is changed, with the word the screen shows in the reader's language beside them, as they already do. The translated READMEs say that the screens follow the room's language. | Most rooms stay English (the default), and the English name is what a person searching the reference finds. The gloss beside it is now the screen's own word. |
| **The door sign app** (`android/door-sign/`) shows the room's `/sign` page, so the sign follows the room's language with no new app. The app's own words stay English: its error screen ("Can't reach Croom at …") shows exactly when the room cannot be reached, so it cannot know the room's language, and its setup screens are for the person who installs the panel. | No new APK to build, sign and roll out. |
| **Typefaces.** The page's own typeface, Lexend, has Latin letters only; Japanese, Chinese, Arabic and Persian are drawn in a typeface the screen has for that script. The reference says to install one (`fonts-noto-cjk`) on a table Pi and a TV Pi set to Japanese or Chinese; the installers do not add it. | Bundling CJK typefaces would add tens of megabytes to every room for a few, and the installers' package lists for a Pi are held as they are by their tests (AGENTS.md, rule 8). A door sign's Android has the typefaces. |
| **The translations have not been read by native speakers.** The reference and the READMEs say so, and a reader reports a wrong word with the repository's **Translation or wording fix** issue form, which now names the room's screens. | Say what is true. |

## 4. The mechanism

- `static/i18n.js`, loaded first by the three pages: `croomI18n.lang`, `T(key, english, values)`, `TN(key, count, one, other,
  values)` (the count is `{n}`), `time(date)`, `date(date, options)`, `weekday(isoDay, long)`, `dir`, and `apply(root)`, which puts
  the catalog's words into the elements of the page that carry `data-i18n` (text), `data-i18n-placeholder` and `data-i18n-label`
  (`aria-label`). In English it changes nothing on the page.
- `static/i18n-<lang>.js`: `window.croomCatalog = {"lang": "fr", "words": {...}, "same": [...]};` with strict JSON after the `=`.
  A plural entry is an object of the language's categories. `same` lists the keys whose words are, on purpose, the English ones
  (Zoom, Chat in Dutch), so that a test can tell them from a word left in English by accident.
- The server (`ControlService._serve_page`): the language from the config, checked against `LANGUAGES` (`croom.core.config`); an
  unknown one is English. The page token mixes the language in when it is not English.
- `croom.settings.schema`: `room.language`, a choice of the eleven, each named in its own language.
- `croom.calendar.bookings`: `BookingError(words, code=…)`; the service answers `{"error", "code"}`.
- `scripts/i18n_catalogs.py`: writes the catalogs again in one form, and with `--missing` lists what each lacks.

## 5. Tests

- `tests/unit/control/test_room_languages.py` (no browser): every key the scripts and the pages use is in every catalog; no
  catalog has a key nobody uses; every placeholder of the English is in each translation, and no other; each plural entry has its
  language's categories; no word equals its English unless the catalog lists it as the same; one key never has two English texts;
  the server writes `lang`, `dir` and the catalog into the page and leaves an English page as it is; the page token changes with the
  language; the setting takes the eleven and refuses others; a booking refusal carries its code.
- `tests/unit/control/test_page_languages.py` (browser): in every language, the table's idle screen with its busiest card, the
  booking steps and a host's meeting screen fit 1280 by 800 without scrolling; the sign fits its four sizes and the TV 1920 by 1080;
  no word on the translated screens is the English one; Arabic and Persian are right to left; a booking refusal is in the language;
  times and day names are the language's.
- The English page tests are untouched and keep passing.

## 6. Verified, and not

Verified in Chromium (Playwright) on the development machine against the test server, at the sizes the tests use. Not tried on a
table Pi, a wall panel or a TV; not read by native speakers.

## 7. Left for later

Options and the screens behind it, Settings, Get started, Magnify's screen; the agent's own refusals as codes; a keyboard for other
scripts.
