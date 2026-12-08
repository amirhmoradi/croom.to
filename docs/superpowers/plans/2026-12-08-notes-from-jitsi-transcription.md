# Meeting notes from the Jitsi server's own transcription: implementation plan

**Goal:** in a Jitsi Meet call on a server the organization runs, whose own transcription is running, a room with **Take a call's
words from your Jitsi server's transcription** switched on takes that server's lines for its notes instead of recording the call:
no `pw-record`, no sound in memory, no sound sent to the speech service. Each line is one person's microphone: the room's own is
"In the room", anyone else's "On the call" with the display name the call shows for them. The call is told first, exactly as in
phase 3. A call whose server is not transcribing is recorded as in phase 3, and the card says which of the two the room will do.

**Spec:** `docs/superpowers/specs/2026-12-08-notes-from-jitsi-transcription-design.md`, decided by the owner on 2026-12-08 (all
seven recommendations), sections 3 and 4.

## Decisions taken here

- **The event's shape.** The IFrame API's handbook shows `transcriptionChunkReceived`'s fields at the top of the object; jitsi-meet's
  own code sends them under `data` (`modules/API/API.js`, `notifyTranscriptionChunkReceived(data)` sends `{name, data}`, and
  `external_api.js` emits everything but `name`; read on 2026-12-08). The page takes either.
- **Names live beside the mark.** A line keeps `where` ("In the room", "On the call") as phase 3 has it, and the name in a field of
  its own, `who`, so that the notes page and the mail still translate the mark; the model reads "On the call, Anna Schmidt:".
- **The roster is the provider's last reading** of the meeting (`getRoomsInfo`, refreshed on every join, leave and name change):
  the room's own id is "In the room"; an id the reading does not have yet is "On the call" with no name.
- **One small new module**, `croom.notes.lines`, holds a take of the server's lines (kept, dropped, the three minutes), so that
  `croom.notes.room` changes only where a take starts, pauses, stops and is written.
- **The memory folder is not asked for** in a take of the server's lines: nothing is recorded.
- **"This call"** for decision 7 is the meeting the provider is in (its `MeetingInfo`, held by identity): the next join is a new
  call, whose card may offer the server's lines again.

## Architecture

- `croom.core.config.NotesConfig.jitsi_transcripts` and its `Setting` in `croom.settings.schema`.
- `croom.meeting.providers.jitsi_page/meeting.js`: `notesLines(on)`; `transcriptionChunkReceived` forwarded as a "line" event only
  while asked and only for a final line, as `{messageID, id, language, final}`.
- `croom.meeting.providers.jitsi`: `notes_lines(sink)`, `notes_transcribed()`, `notes_person(id)`.
- `croom.notes.call.Call`: `transcribed()`, `take_lines(sink)`, `drop_lines()`, `person(id)`, `meeting`.
- `croom.notes.lines.Lines`: the sink; `croom.notes.room`: the way chosen at the card and at the start, the two new stops
  (`untranscribed`, `no_lines`), the writing from the lines; `croom.notes.writing`: one sentence more for the model, the name in the
  transcript.
- The table (`notes.js`), the notes page (`notes-page.js`) and the mail (`croom.notes.mail`): the words for this way, in the eleven
  languages of the room screens.

## Steps

1. The spec's owner section turned into the owner's answers; this plan.
2. The page and the provider, against the Jitsi stand-in taught `transcriptionChunkReceived` (`tests/unit/meeting/test_jitsi_notes.py`).
3. The setting; the take of the server's lines with a fake runner that fails if `pw-record` is started (`tests/unit/notes/test_room_lines.py`).
4. The routes and the card (`tests/unit/control/test_notes_call_api.py`, `test_notes_call_page.py`), the catalogs.
5. The documents: `docs/reference.md`, the TV Pi manual's config table with its HTML and PDF, `README.md`, the privacy page in eleven
   languages, the AI design note's sentence on names.

## Verified

See `docs/reference.md`, "Notes of a call on your own Jitsi Meet server": against the Jitsi stand-in in Chromium and phase 1's
stand-in services. Not against a Jitsi server that transcribes, never in a real room.
