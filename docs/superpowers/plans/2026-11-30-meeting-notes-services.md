# Meeting notes, phase 1: the services, and no microphone: implementation plan

**Goal:** an organization names a speech service and a language model in **Settings**, saves their keys as the room's other keys
are, and presses **Check** to learn what each answered, where each one is, and whether the model reads a text as long as an hour's
meeting whole. Nothing records: no **Take notes**, no microphone, no `pw-record`, and the Settings group says so.

**Spec:** `docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md`, sections 7.3 and 7.4 and the row "1" of section 11, under
decisions 4 and 10 (settled by the owner on 2026-11-30).

**Architecture:** a new package, `croom.notes` (not the first prototype's `croom.ai`):

- `network`: "on this network" or "outside this network" from an address (private, link-local and loopback ranges, a `.local`
  name, `localhost`; any other name by what it resolves to), and the refusals: outside must be `https://`, and is refused until
  **Allow services outside this network** is on. Standard library only: the schema and the root helper import it.
- `keys`: `/etc/croom/notes-credentials.json`, `{"speech_key", "text_key"}`, either alone; checked by the root helper's
  `save_credential` as a sixth kind of key (`croom.settings.credentials`, kind `notes`, page `ai`). Standard library only.
- `providers`: the interface of section 7.3 (`base.Provider`: `needs`, `where`, `transcribe`, `write`; `Segment`, `Written`,
  `NotesError`), and two files: `openai_compatible` (aiohttp) and `anthropic` (Anthropic's Python package, a new dependency).
  The package's own module lists the kinds without importing them, for the schema.
- `check`: Settings' Check: `check-recording.wav` (a sentence read by Flite 2.2's voice `slt`, 16 kHz, one channel) to the speech
  service, a short fixed text and one as long as an hour's meeting with a code word at each end to the model.

The config gains a `notes` section (`croom.core.config.NotesConfig`); the schema gains the settings of section 7.4 on the **AI &
dashboard** page, in a group (`Setting.group`, drawn by `settings-form.js` with its heading and words); the control service gains
`POST /api/settings/credentials/notes/typed` and `POST /api/settings/notes/check`, and checks what a name resolves to when the AI
page is saved.

**Tech stack:** Python 3.11+ asyncio, aiohttp, `anthropic` (2.15 or later), pytest with pytest-asyncio, Playwright for the page tests.

## Constraints

- Never let a test reach a real provider: every test runs against the stand-in (`tests/unit/notes/stand_in.py`), on 127.0.0.1.
- The key never reaches `config.yaml`, the journal, or a page; a server's own error words never reach a page (they can repeat a key).
- The room ships no address and no model.
- The website's big wording (spec section 12) waits for phase 2; the privacy page's list of what a room talks to and its "Keys"
  gain only what this phase makes true.

## Steps

1. `NotesConfig` and its place in `to_dict`; `croom.notes.network`, `keys`, `providers` (base, the two files), `check`.
2. The sixth key kind, its summary and its typed form; the schema's settings and group, and the cross-check of the addresses in
   `config_errors`; the routes; the AI page's group, key row and **Check the services**.
3. `anthropic` in `pyproject.toml`, `notes/*.wav` in the package data; `pc_install_check.sh` checks that the package is installed
   and that `croom.notes` imports.
4. Tests: the rule (`test_network.py`), the key (`test_keys.py`), each provider against the stand-in with each misbehaviour
   (`test_openai_compatible.py`, `test_anthropic.py`, the Anthropic stand-in held to the real package), Check (`test_check.py`),
   the routes (`tests/unit/control/test_notes_api.py`), the page in Chromium at 1280 by 800 (`test_settings_pages.py`).
5. Documents: `docs/reference.md` (a section, the config table, the room's files, the pages, the routes, what is verified and
   the known limitations), `SECURITY.md`, the spec where this departs from it, `deploy/rooms/notes-credentials.example.json`, and
   the privacy page in eleven languages, last, on top of `main`.

## Verified

Against the stand-in, and the Anthropic call through the real package. Tried once by hand, outside the test suite, against real
whisper.cpp and llama.cpp servers in containers (the reference's "What was verified of the services, and how" says what they
showed). Never against a hosted provider, and never on a Raspberry Pi.
