# Meeting notes, phase 3: notes of a call on the organization's own Jitsi Meet server: implementation plan

**Goal:** in a Jitsi Meet call on a server the organization has said it runs, a person at the table taps **Take notes** in the
meeting screen's top bar. The same card as phase 2 opens, now saying "to the people here and to the people on the call". On
**Start taking notes** the room first tells the call: its name becomes "Room name (taking notes)" and it writes in the chat
"Room name is taking notes of this meeting with an AI model. Tell the room if you object: anyone there can stop it." Only when
Jitsi has confirmed both does the room record, now two streams: its microphone ("In the room") and what its speaker plays ("On the
call"). When the notes stop, however they stop, the name goes back and the chat says the room has stopped. A call that could not
be told has no notes, and nothing of it was recorded.

**Spec:** `docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md`: section 3 ("How the room tells the people on the call"),
section 9 as it applies to a call, decisions 1 (a) and 6 (a), and the row "3" of section 11. Where this departs from the spec, the
spec's sentence changes with it and says "Phase 3:".

## Decisions taken here

- **Which calls.** A new setting in the Meeting notes group, **Jitsi servers your organization runs** (`notes.jitsi_servers`, a
  list, empty by default): the servers whose calls a room may take notes of. Each must also be on **Jitsi Meet servers**
  (`meeting.jitsi_domains`), which says only which servers a room may join (and may name `meet.jit.si`, which is not the
  organization's). Empty: notes are never offered in a call. Zoom, Google Meet, Teams and any Jitsi server not on the list: no
  **Take notes**, and the start route refuses with a code the table words.
- **By the real origin.** At the start, and again before **Go on**, the server is the origin of the meeting's frame as the
  browser has it (Playwright's own frame list, not a link's text and not anything the page's script says), and it must equal the
  server the join's page was served for (whose content security policy lets it frame that one origin only). That server must be
  on both lists at that moment.
- **Telling, confirmed.** The room page's bridge (`jitsi_page/meeting.js`) gets two calls. `notesTell(name, message)`: the
  IFrame API's `displayName` command, confirmed by the `displayNameChange` event for the room's own id with that name; then
  `sendChatMessage` to everyone, confirmed by the `outgoingMessage` event with that text, not private. Each has five seconds (the
  page's `confirmMs`). Anything not confirmed: the name is put back, nothing is recorded, and the table says in words which of the
  two Jitsi did not confirm. `notesUntell(name, message)`: the name back and the chat message that the room has stopped, each
  confirmed or said in the journal.
- **While paused** the name stays "Room name (taking notes)" and the chat says nothing: the notes of this call are still under way,
  and **Go on** at the table resumes them without telling the call again. The TV says "Notes paused".
- **The words in the chat** are in the room's language, from the room screens' catalogs (`static/i18n-<lang>.js`), read by the
  agent (`croom.notes.call`).
- **The second stream** is `pw-record --rate 16000 --channels 1 --format s16 -P '{ "stream.capture.sink": true }'`, with no
  target: the default sink's monitor ports. PipeWire's own documentation of its loopback module says: "if you want to capture sink
  monitor ports, … `stream.capture.sink = true`". Not tried on a room.
- **Stopping.** Leaving at the table stops the notes and writes them before the room hangs up, so that the call is told. The call
  ending, the room removed, Jitsi losing the meeting: the meeting state's change stops and writes them. A join still stops notes
  of the meeting in the room first (phase 2). A stop of the room software throws the recording away and puts the name back first.

## Architecture

- `croom.core.config.NotesConfig.jitsi_servers`, `croom.settings.schema` (the setting, and the rule that each is on
  `meeting.jitsi_domains`).
- `croom.notes.call`: the words told to the call in the room's language, and `call_refusal(config, platform, server)`.
- `croom.notes.recorder`: a `Recorder` per stream; the call's has `capture_sink=True`.
- `croom.notes.writing`: `transcribe(…, where=…)` marks each stream's words; the words are merged in time order; the fixed
  instructions gain one sentence when there are words from the call.
- `croom.notes.room`: `start(call=…)` tells the call first (a teller the service gives it), then starts both streams; pause and go
  on take both; every stop puts the name back and tells the chat; new reasons: `left`, `ended`.
- `croom.meeting.providers.jitsi`: `notes_server()` (the frame's real origin), `tell_notes(on, name, message)`.
- `croom.control.service`: the card and the start route in a call, the stop before Leave, the state callback.
- The table: `index.html` and `app.js` (the top-bar button; the notes view belongs to the mode that opened it), `notes.js` (the
  card's words for a call), the catalogs in eleven languages. The notes page marks "On the call".

## Steps

1. This plan.
2. The setting and the rule for which calls, with tests (`tests/unit/notes/test_call.py`, `tests/unit/settings`).
3. Telling the call with confirmation in the Jitsi page, its stand-in taught to confirm, to swallow or to confirm late the chat
   message and the name, and the provider's tests (`tests/unit/meeting/test_jitsi_notes.py`).
4. The second stream and the merged words (`tests/unit/notes/test_room_call.py`, a second shipped WAV `call-recording.wav`),
   the routes (`tests/unit/control/test_notes_call_api.py`); then a draft pull request.
5. The meeting screen's button and the card in Chromium at 1280 by 800 (`tests/unit/control/test_notes_call_page.py`), the
   catalogs.
6. The documents: `docs/reference.md`, `SECURITY.md`, `README.md`, `AGENTS.md` rule 5, the manuals where they describe the meeting
   screen's top bar or the Meeting notes settings, the spec's "Phase 3:" sentences, the website (privacy, the home question,
   sovereignty) in eleven languages.

## Verified

Against the Jitsi stand-in in Chromium, a fake `pw-record` for both streams and phase 1's stand-in services. The name and the chat
message were also tried against a self-hosted Jitsi Meet in containers (Jitsi's own Docker setup, release `stable-11509-1`, by
`experiments/jitsi/up.sh`) with `experiments/jitsi/real_notes.py`: the room's real provider, loopback site and page in a headless
Chromium, and a second browser as the other person. All eleven steps went as expected: the server read from the meeting's frame; the
new name and the chat message each confirmed by Jitsi's own event; the other person seeing the new name and reading the message under
it; the name back and the message that the room stopped; the message in French for a room set to French; a long room name kept whole
within Jitsi's 50 characters; a room that left under the new name joining again under its own. That run recorded nothing. Never in a real room, never with a real microphone or speaker, never against
a real hosted provider, never on a Raspberry Pi.
