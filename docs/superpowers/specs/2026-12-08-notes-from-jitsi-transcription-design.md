# Meeting notes from the Jitsi server's own transcription

**Date:** 2026-12-08. **Status:** roadmap item T-203. Phase 1, this spec, was written before any code; the owner accepted every recommendation of section 3 on 2026-12-08 ("all recommended"), and phase 2 builds it, test-first, from the plan `docs/superpowers/plans/2026-12-08-notes-from-jitsi-transcription.md`. What was built and what it was tested against is said in `docs/reference.md`, "Words from your Jitsi server's own transcription". The container run of section 5, item 6, was not done in phase 2 (section 6): everything below that waits on it is still unseen.
**Builds on:** `2026-11-30-ai-in-the-room-design.md` (Meeting notes; section 4.3 on Jitsi, section 4.4 "Where the server has its own
transcriber, way B gives names and the server's own notice, and is the better second step", decisions 1 to 6, and phase 3, notes of
a call on the organization's own Jitsi Meet server, plan `docs/superpowers/plans/2026-12-01-meeting-notes-jitsi-call.md`) and
`2026-11-29-jitsi-meet-design.md` (the room in a Jitsi call through the IFrame API). Research note:
`docs/superpowers/research/2026-12-07-integrations-and-alternatives.md` (the row on Jitsi's new transcription).

## 1. Intent

Phase 3 takes notes of a call on a Jitsi Meet server the organization runs by recording two streams on the room computer: the
room's microphone and what the room's speaker plays (`src/croom/notes/call.py`, `docs/reference.md` "Notes of a call on your own
Jitsi Meet server"). Since July 2026 a self-hosted Jitsi server can transcribe a call itself, each person's microphone apart, and
send the lines to every participant. Where the organization's server does so, the room can take those lines for its notes instead
of recording the call again:

- **nothing is recorded on the room computer** in such a call: no `pw-record`, no sound in memory, no sound sent to the room's
  speech service;
- **each line comes from one person's own microphone**, so the room's lines and the call's are told apart by the server, not
  guessed, and the far end need not be transcribed twice: the server takes it from the far end's own microphone (whether the
  room's microphone still picks it up from the room's speaker is not known, section 4, point 6; phase 3 warns the model that it
  may);
- **the server's own notice** that the call is transcribed adds to the room's own telling, which stays as it is.

What does not change: notes are taken only of a Jitsi call on a server named under **Jitsi servers your organization runs**, and
the call is told (the room's name and the chat message, both confirmed by Jitsi) before the room keeps anything (decision 6). The
three hands of decision 5, the card, the TV's badge, the red tile, the language model, the encrypted store, the link and the
24 hours stay as phase 2 to 4 built them.

Out of scope: Zoom, Google Meet and Teams calls (decision 1 and phase 5 are unchanged); the room starting or stopping the server's
transcription (section 3, decision 2); live captions on the TV from these lines (a stream is another promise, AI note section 11,
"Later"); Jigasi's older transcriber, which Jitsi has deprecated (section 2.6).

## 2. What Jitsi's sources say, as read on 2026-12-08

Read as written (the files themselves, not a summary), at these commits: the handbook `7fe6f8c334` (2026-12-03), jitsi-meet
`aa2f42712d` (2026-12-08), lib-jitsi-meet `d0a6d27ae5` (2026-12-04), jitsi-videobridge `9478546e7a` (2026-12-07),
opus-transcriber-proxy `efe889be7d` (2026-11-23). The blog post was read through a tool that summarizes a page; its quotes are short.

### 2.1 The path of a line

1. **The bridge sends each person's sound to the transcription service.** "The transcription proxy is a real-time transcription
   service that the Jitsi Videobridge (JVB) connects to over a WebSocket. The bridge forwards each participant's Opus audio to the
   service, which decodes it and relays it to a speech-to-text backend (OpenAI, Deepgram, Google Gemini or xAI). Transcription
   results are streamed back and injected into the conference." "Jicofo decides when transcription is active and tells the bridge
   which URL to connect to." ([handbook, Transcription](https://github.com/jitsi/handbook/blob/master/docs/devops-guide/transcription.md)).
   The bridge tags each stream with its source name, which the client makes as `<endpointId>-<type><index>`
   (`jvb/.../export/MediaJsonSerializer.kt`, "Tag the stream with its source name"; `jvb/.../export/CLAUDE.md`).
2. **The service answers one line at a time.** Its result, as its README documents it ([opus-transcriber-proxy](https://github.com/jitsi/opus-transcriber-proxy)):
   `{"event": "transcription-result", "type": "transcription-result", "is_interim": false, "transcript": [{"text": "hello world",
   "confidence": 0.98}], "participant": {"id": "participant-id"}, "timestamp": 1768341932000, "language": "en"}`. Lines come back
   only with `sendBack=true` in the address ("Return final transcriptions"); interim ones only with `sendBackInterim=true`. The
   service sets `participant.id` to the hexadecimal start of the tag, the endpoint's id, and keeps the tag beside it
   (`src/OutgoingConnection.ts`, `tagMatcher = /^([0-9a-fA-F]+)-/`). It sends no display name: it has none.
3. **The bridge sends every line to every participant.** `Conference.java`, `handleTranscriptionResult`: an `EndpointMessage` whose
   `msgPayload` is the line, `setFrom(TRANSCRIBER_ID)`, then `broadcastMessage(endpointMessage, true)`, which goes to all the
   bridge's local endpoints and to the bridges it relays to. The CLAUDE.md of the export code says it in words:
   "`TranscriptionResultEvent`. The conference broadcasts it to the endpoints." It travels on the bridge channel, the connection each
   participant keeps with the videobridge (a WebSocket or a WebRTC data channel): **not the chat**, and not an address anyone polls.
4. **lib-jitsi-meet hands it to the page as a message from no participant.** `JitsiConferenceEventManager.ts`: a bridge message
   `if (from === 'transcriber')` is emitted as `NON_PARTICIPANT_MESSAGE_RECEIVED` with that payload.
5. **jitsi-meet tells the embedding page.** `react/features/subtitles/middleware.ts` takes `NON_PARTICIPANT_MESSAGE_RECEIVED` with
   `action.id === TRANSCRIBER_ID` (`'transcriber'`), and also an endpoint message from a hidden participant (Jigasi's way); for a
   `transcription-result` it calls `notifyTranscriptionChunkReceived(transcriptMessageID, json.language, participant, txt)` with
   `participant = { avatarUrl, id, name }` copied from `json.participant`, and `txt` holding `final` for a final line, `stable` or
   `unstable` for an interim one. This is done **before** the check of whether captions are shown ("First, notify the external
   API."), so a page receives the lines whether or not anyone shows subtitles. A `translation-result` never reaches it.
6. **The IFrame API's event.** `transcriptionChunkReceived`, "Provides event notifications about new transcription chunks being
   available", with `language`, `messageID`, `participant: { avatarUrl, id, name }`, and `final`, `stable` or `unstable`
   ([IFrame API events](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe-events/)); and `transcribingStatusChanged`,
   `{ on: boolean }`. The room's Jitsi page already listens to the second (`providers/jitsi_page/meeting.js`, `known.transcribing`,
   which the table shows as "This meeting is being transcribed.").

The jitsi-meet client of the release the room was tried against in phase 3 (`stable/jitsi-meet_11509`) has the same handling of
`NON_PARTICIPANT_MESSAGE_RECEIVED` from `TRANSCRIBER_ID` (read in its `subtitles/middleware.ts`).

### 2.2 Who said it

- **By microphone, not by voice.** Each line is the transcription of one endpoint's own sound, so it belongs to whoever sends that
  sound: a person at home is their own line, and the room is one line for everyone at its table. No voice is recognized; the
  attribution is the stream's.
- **The id only, on this path.** The event's `participant.id` is the endpoint's id; `participant.name` is empty, since the service
  sends none and nothing on the way adds one (read in the code above, not yet seen on a server). The room has the roster: the
  page's `participantJoined` and `displayNameChange` events give each id its display name, and `videoConferenceJoined` gives the
  room its own id. Jigasi's older transcriber did send a name (`LocalJsonTranscriptHandler.java`, `JSON_KEY_PARTICIPANT_NAME`).
- **A display name is what the person typed.** Jitsi does not check it; a guest may call themselves anything.
- **No time in the event.** The line carries `timestamp` (milliseconds) but the middleware does not pass it to the IFrame API: the
  room stamps a line when it arrives, a few seconds after it was said (the delay is the provider's, not measured).
- The service can number speakers within one stream (`speaker`, with diarization by xAI or Deepgram, and the bridge's per-endpoint
  `diarize`), but jitsi-meet shows it only in its own captions (`renderTranscriptDetails`) and does not pass it to the IFrame API.

### 2.3 What the server's administrator must enable

From the handbook's four pieces:

1. **The transcription service**, `jitsi/opus-transcriber-proxy` (a container, port 8080, `/transcribe`), with a key for at least
   one provider: OpenAI, Deepgram, Gemini, xAI or (README) Mistral; or "any OpenAI-compatible transcription API instead of OpenAI
   itself — e.g. an in-house / self-hosted model exposing the OpenAI realtime transcription protocol"
   (`ENABLE_OPENAI_CUSTOM_PROVIDER=true`). That is OpenAI's realtime protocol over a WebSocket, not the `/v1/audio/transcriptions`
   upload the room's own speech service takes.
2. **Prosody**: the room's metadata `asyncTranscription`, which "clients are explicitly forbidden from setting", set by a server
   module (the handbook gives `mod_force_async_transcription.lua`, which sets it on every room). "It is also gated by the room's
   `recording.isTranscribingEnabled`; both must be true for Jicofo to start transcribing."
3. **Jicofo**: `jicofo.transcription.url-template`, for example
   `ws://localhost:9090/transcribe?sessionId={{MEETING_ID}}&sendBack=true`, and optional `http-headers`.
4. **config.js**: `transcription: { enabled: true }`.

Who then turns it on for a call: either the module forces `recording.isTranscribingEnabled` as well ("To unconditionally transcribe
every room you would also force that flag on"), or a participant asks for it, which writes that flag to the room's metadata
(`_requestingSubtitlesChange` in the subtitles middleware). A participant's request goes through only when
`isJwtFeatureEnabled(state, MEET_FEATURES.TRANSCRIPTION, false)`: with no `transcription` feature in the participant's token, the
answer is no (`base/jwt/functions.ts`, `isJwtFeatureEnabledStateless`: "if (typeof features?.[feature] === 'undefined') return
ifNotInFeatures"). Whether a self-hosted server with no tokens grants that feature some other way was not established.

Two more facts from the code: while transcription is enabled the call leaves peer-to-peer ("When transcribing is enabled, p2p is
disabled", `JitsiConference.ts`), so even a call of two goes through the bridge and is transcribed; and with end-to-end encryption
on, jitsi-meet refuses subtitles ("nothing server-side can transcribe encrypted media").

Jitsi's Docker setup (`docker-jitsi-meet` `stable-11509-2`, 2026-12-03) still documents only Jigasi ("Enable transcription (requires
Jigasi)", `env.example`); the bridge path is set through its custom configuration files. Whether the Jicofo and videobridge of the
`stable-11509` images already carry the bridge path is to be seen in the container run of section 5.

### 2.4 Where the sound goes

To the provider the Jitsi server's administrator chose, under that provider's terms: the room cannot see which, nor where it is.
The proxy can also forward lines to a "dispatcher" (`USE_DISPATCHER`, `DISPATCHER_WS_URL`) and dump sessions to disk
(`DUMP_WEBSOCKET_MESSAGES`); both are the server's business and invisible to a participant.

### 2.5 What the server tells the people

jitsi-meet plays a sound and shows a notification when the call's transcription starts (`recording/middleware.ts`,
`TRANSCRIPTION_ON_SOUND_ID`, `descriptionKey: 'transcribing.on'`), and tells an embedding page through `transcribingStatusChanged`.
The room does not depend on any of it: what each client shows, and for how long, was not looked at, and a server can be set up
otherwise.

### 2.6 Jigasi

"Jigasi-based transcription is now deprecated and will be removed in a future release"
([Jitsi blog, A new architecture for transcription](https://jitsi.org/blog/a-new-architecture-for-transcription-and-more/), July 14,
2026; the handbook says the same). Its lines reach the page through the same `transcriptionChunkReceived` event, with a name. The
room would take them the same way, but this spec plans no test of Jigasi.

## 3. Decided by the owner on 2026-12-08

The owner answered "all recommended" on 2026-12-08: each decision below is the recommended choice, and that is what
phase 2 builds. The options and the reasons are kept as they were put.

| # | Decision | Answer |
|---|---|---|
| 1 | Names on the call's lines | (b): "On the call, Anna Schmidt", the display name Jitsi shows everyone, read from the roster by the line's id; the notes page and the model told that a name is the one typed in the call and not checked |
| 2 | Who turns the server's transcription on | (a): the room takes the lines only of a transcription already running |
| 3 | When the server is not transcribing | (a): the room records the call itself, as phase 3 does, and the card says which way before anyone taps |
| 4 | The switch | **Take a call's words from your Jitsi server's transcription** (`notes.jitsi_transcripts`), off by default |
| 5 | What the room says about the server's provider | the card names the server as the place the words come from; the setting's help and the reference say the room cannot see where that server sends the sound; no tick claiming it stays inside |
| 6 | The speech service | still required in the first build |
| 7 | When no line arrives | (a): no final line within 3 minutes of the confirmed telling stops the take and writes nothing, the name goes back and the chat is told, and the card offers the recording for the rest of the call |

As put to the owner:

1. **Names on the call's lines.** The AI note's section 1 says "No names for who spoke: only "in the room" and "on the call"",
   because the room could not know, and the reference promises the same today: "Names of who spoke are never given: only "In the
   room" and "On the call"." (`docs/reference.md`, "What is verified, and what is not", the Meeting notes item). The server now
   knows whose microphone each line came from. (b) changes both sentences (section 7).
   (a) Keep "On the call" for every line from the call. (b) "On the call, Anna Schmidt": the display name Jitsi shows everyone in
   the call, read from the roster by the line's id; "In the room" stays one mark for everyone at the table.
   **I recommend (b)**, with the notes page and the model told that a name is the one typed in the call and not checked. Action
   items with a name are what people want from notes, and the name is one everyone in the call already sees beside the speaker.
   It is not recognizing a person by their voice (the never list, AI note section 8.3). It does make the notes a heavier record of
   who said what; with (a) the feature still records nothing on the room computer.
2. **Who turns the server's transcription on.** (a) The room takes the lines only of a transcription already running, because the
   server transcribes every call or someone in the call started it. (b) The room may also start it, after telling the call, with
   the IFrame API (`setSubtitles` or `startRecording` with `transcription: true`).
   **I recommend (a).** (b) changes what the server does for everyone in the call, needs a token with the `transcription` feature
   on a server that checks one (section 2.3), and raises the question of who stops it afterwards; each is unknown until tried.
   (b) can follow once the container run has shown how a self-hosted server behaves.
3. **When the server is not transcribing.** (a) The room records the call itself, as phase 3 does, and the card says which of the
   two it will do before anyone taps. (b) No notes in that call.
   **I recommend (a)**: it keeps what works today, and the card is drawn from the call as it is when it opens. A take does not
   change its way once started: if the server starts transcribing during a recorded take, the room goes on recording; if the
   server stops transcribing during a take of its lines, the notes stop and are written (section 4, point 7).
4. **The switch.** One setting, **Take a call's words from your Jitsi server's transcription** (`notes.jitsi_transcripts`, off), for
   every server under **Jitsi servers your organization runs**. **I recommend off by default**: it moves the call's sound from
   the speech service the organization set in **Settings** to whatever the Jitsi server uses, which the room cannot see.
5. **What the room says about the server's provider.** The room cannot know where the Jitsi server sends the sound, so it cannot
   say "on this network" or "outside this network" for it, and **Allow services outside this network** cannot govern it.
   **I recommend** that the card name the server as the place the sound is transcribed ("The words come from meet.example.org's
   own transcription"), that the setting's help and the reference say the room cannot see where that server sends the sound, and
   that there be no tick in **Settings** claiming the server's transcription stays inside: the room could not check it, and a tick
   would read as if it did.
   **This changes how the AI note's decision 4 (c) applies.** Decision 4 lets sound and words go to a hosted provider only "each
   named on the table before the start, behind one switch that is off: **Allow services outside this network**". Here the words
   come from a provider the room cannot name, and the switch cannot govern it. Why that is acceptable: decision 4 governs what the
   room sends, and in such a take the room sends no sound at all; the call's sound, the room's included, goes to the server's
   provider because the server transcribes the call, and under decision 2 (a) it does so whether or not the room takes notes. What
   goes outside is the server administrator's choice, made on the server for every call. The language model, which the room does
   send the words to, stays under the AI note's decision 4 as today. An owner who prefers to keep that decision whole can drop this
   feature, or have this spec's switch (decision 4 above) shown only while **Allow services outside this network** is on.
6. **The speech service.** Meeting notes needs both services set today. **I recommend keeping that rule in the first build**: a
   meeting in the room and a call on a server that is not transcribing (decision 3, (a)) still need the speech service.
7. **When no line arrives.** `transcribingStatusChanged` says only that the server transcribes: jitsi-meet drives it from Jicofo's
   word that transcription is enabled for the conference (`react/features/transcribing/reducer.ts`), not from any line reaching a
   participant. A server whose `url-template` lacks `sendBack=true`, or whose proxy cannot reach its provider, is "on" and sends no
   line; a take of its lines would keep nothing and write empty notes. The room cannot tell that from a call in which nobody has
   spoken yet. (a) If no final line arrives within 3 minutes of the confirmed telling, the take stops and writes nothing, the name
   goes back and the chat is told, the table says "No words came from meet.example.org's transcription in 3 minutes, so the room
   stopped. The server may not be sending its lines to the people in the call.", and for the rest of this call the card offers the
   phase 3 recording instead (decision 3, (a)). (b) The room switches to recording by itself at that point. (c) The room waits for
   as long as the take lasts.
   **I recommend (a).** (b) would start a recording the card had said would not happen; (c) ends a meeting with no notes and no
   reason given. Three minutes is a starting value, to be checked against the line delay the container run measures. A silence
   later in a take, once lines have come, is not acted on: the notes are written from what came.

## 4. How it works, as decided

1. **Which calls.** Unchanged: `call_refusal` (`src/croom/notes/call.py`) still allows only a Jitsi call on a server on both lists,
   by the meeting frame's real origin.
2. **Which way.** At the card's opening and again at **Start taking notes**, with `notes.jitsi_transcripts` on: if Jitsi says the
   call is transcribed (`transcribingStatusChanged`, `on: true`, the page's `known.transcribing`), the take is of the server's
   lines; otherwise it is the phase 3 recording. The card says which: "The words come from meet.example.org's own transcription,
   which is running in this call: the room records nothing. Where that server sends the sound is set on the server; the room cannot
   see it." and names the language model's host as today.
3. **Telling.** Exactly as phase 3: the name, then the chat message, each confirmed by Jitsi within five seconds, or nothing is
   kept, the name goes back and the table says which was not confirmed.
4. **Taking the lines.** The Jitsi page forwards `transcriptionChunkReceived` to the agent only when the event has `final`, as
   `{messageID, id, language, final}`; interim lines are dropped. The provider hands them to the notes only while a take of the
   server's lines is under way. A line is kept when it arrives after the telling was confirmed and while notes are not paused; its
   time is its arrival since the start. A second line with a `messageID` already kept is dropped. The line's id is the room's own
   id: "In the room"; another id: "On the call" and, with decision 1 (b), the display name the roster has for that id when the line
   arrives (an id the roster does not know: "On the call" alone). The lines are held in the room software's memory only, never
   written in the clear, and a stop of the room software throws them away, as it throws a recording away.
5. **Pause.** The room keeps no line until **Go on**; the server goes on transcribing for whoever else reads its lines, and the
   room cannot pause it. The card and the reference must not say "nothing is recorded" here but "the room keeps nothing".
6. **Writing.** The kept lines are the words: no piece goes to the speech service and **Cut the silence out before sending** does
   not apply. They go to the language model with the fixed instructions of phase 3. The sentence about the room's microphone
   picking up the call stays: the room's stream is the one the call hears, after the browser's echo cancellation, and whether that
   keeps the far end out in a real room is not known. The notes page and the mail say "Written by a language model from the
   transcription made by meet.example.org. Check it against what you remember." instead of "from this room's recording".
7. **Stopping.** Every stop of phase 3 (**Leave**, the call ending, the room removed, Jitsi losing the meeting, the page changing,
   the three hours, the two Stops), and one more: Jitsi saying the call is no longer transcribed (`transcribingStatusChanged`,
   `on: false`) stops the notes and writes them from the lines kept, and the table says "Notes stopped when the Jitsi server stopped
   transcribing the call." The name goes back and the chat is told, as in phase 3. And with decision 7 (a): no final line within
   3 minutes of the confirmed telling stops the take and writes nothing, with the table's sentence of decision 7, and the card
   offers the recording for the rest of the call. The memory limit of phase 2 and 3 does not apply: there is no sound.
8. **What the journal learns.** That the take was of the server's lines, on which server, how many lines were kept and how many
   dropped (before the telling, while paused, repeated), never a word of them and never a name.
9. **What leaves the room computer.** In such a call the room sends no sound anywhere: the words go to the language model, and the
   notes to the organizer's relay if ticked, as today. The call's sound goes from the Jitsi server to its transcription service,
   which the server's administrator set up and which every participant's lines come from.

## 5. How it will be tested

Everything below the room is a stand-in unless said otherwise; every document will say so.

1. **The Jitsi stand-in** (`tests/unit/meeting/jitsi_stub.py`) taught `transcriptionChunkReceived` (final, stable and unstable;
   the room's own id, another id, an unknown id, no name; a repeated `messageID`) and `transcribingStatusChanged` (on at the join,
   on later, off during a take). Tests in `tests/unit/meeting/test_jitsi_notes.py`: the page forwards finals only, with the four
   fields, and nothing when the provider has not asked.
2. **The notes with a fake runner** (`tests/unit/notes/test_room_call.py`): a take of the server's lines never starts `pw-record`
   (the runner the sound tests fake fails the test if called) and never calls the speech service; lines before the telling's
   confirmation, while paused and repeated are not kept; marks and names as section 4; the server stopping its transcription stops
   and writes the notes; the switch off, or a call not transcribed, gives the phase 3 recording as today. The stand-in "on, and no
   lines": no final line within the limit (on the notes' own clock, never a patched `time.monotonic`) stops the take, writes
   nothing, puts the name back, tells the chat, and the next card in that call offers the recording; a line just inside the limit
   keeps the take going, and a later silence does not stop it.
3. **The writing and the store** (`tests/unit/notes/`): the words of such a take are written and encrypted as any other; the
   model's request holds the marks and names and the line about the server's transcription; the journal holds counts and no word.
4. **The API and the page** (`tests/unit/control/test_notes_call_api.py`, `test_notes_call_page.py`): the card's words for each
   way in a real browser at 1280 by 800, in the 11 languages of the room screens; the notes page's line naming the server.
5. **Settings and documents**: the setting held by `tests/unit/settings/test_schema.py`; the reference section, its row in "What
   is verified, and what is not", the settings table, the TV Pi manual's config table (with its HTML and PDF) and the privacy
   sentences held by `tests/unit/docs` and the site's tests.
6. **A self-hosted Jitsi with transcription, in containers.** Feasible here: phase 3 ran Jitsi's own Compose files in Docker
   (`experiments/jitsi/up.sh`, `stable-11509-1`). The run would add, in the throwaway configuration folder only: the
   `jitsi/opus-transcriber-proxy` image; Jicofo's `transcription.url-template` with `sendBack=true`; the handbook's Prosody module,
   extended to force `recording.isTranscribingEnabled` too (decision 2, (a)); and `transcription.enabled` in config.js. No hosted
   provider is called: the proxy's custom OpenAI-compatible provider points at a small stand-in for OpenAI's realtime transcription
   WebSocket that answers each stream with known text, or, if that protocol is too much for a stand-in, a stand-in in the proxy's
   place that speaks the bridge's mediajson and sends `transcription-result` lines back. Two Chromium browsers join, the room page
   and a second person, each with a fake microphone playing one of the synthesized recordings that ship with the tests. It would
   show: whether the `stable-11509` images carry the bridge path (else Jitsi's `unstable` images, said so); that the room's page
   receives every final line, its own and the other person's, with the ids the roster has and an empty name; how many seconds
   after the sound a line arrives; what the other person's client shows; the room's telling still confirmed; and a full take
   ending in notes from a stand-in language model. A second run with `sendBack=true` left out of the `url-template` would show
   whether Jitsi still says the call is transcribed while no line reaches anyone, and that the room then stops as decision 7 says.
   It would not show how well any real provider understands a real room, nor anything about Jigasi.

## 6. What I could not establish

- Whether the Jicofo and videobridge of the `stable-11509` images carry the bridge path (the client does).
- That `participant.name` is empty on a real server: read in the code of the proxy, the bridge and jitsi-meet, not seen.
- Whether a server without `sendBack=true`, or with a proxy that cannot reach its provider, still says the call is transcribed: the
  client's code says it follows Jicofo's `audio-recording-enabled`, not the lines, but it was not seen (decision 7). Whether
  3 minutes is the right limit.
- How long a line takes to arrive, and whether lines are lost while the proxy reconnects to its provider (it reconnects with a
  backoff; what is said meanwhile was not traced).
- Whether a participant with no token can start the server's transcription on a self-hosted server (decision 2), and whether
  `recordings.requireConsent` applies to transcription.
- Which self-hosted speech servers speak OpenAI's realtime transcription protocol, which the proxy's custom provider needs.
- Whether lines arrive the same way through several bridges (the bridge sends them to its relays too; not tried), and from visitors.
- What each provider keeps of the sound: that is the Jitsi server's administrator's choice and the provider's terms.
- Whether the browser's echo cancellation keeps the far end out of the room's stream in a real room (section 4, point 6).
- Nothing was run for this spec: no server, no proxy, no browser, no room.
- **Phase 2 did not do the container run of section 5, item 6.** The build was tested against the Jitsi stand-in only (Chromium on
  this workstation hangs on a call's camera request, and the run was left). So whether the `stable-11509` images carry the bridge
  path, how long a line takes, whether 3 minutes suits a real server and whether a server without `sendBack=true` still says the
  call is transcribed all stay unseen, as `docs/reference.md` says ("Never against a Jitsi server that transcribes").

## 7. What changes in the documents when it lands

Nothing changes with this spec. When the build lands, and not before: `docs/reference.md` (a part of "Notes of a call on your own
Jitsi Meet server", the settings table, the verification row, the room's words in the journal); the TV Pi manual's config table
with its HTML and PDF (`docs/guides/confluence/92-tv-pi-manual.md` and the guide built from it); the privacy page's "Camera and
microphone" paragraph, which says "The room then sends the sound of that meeting to the speech service you chose", in its 11
languages, to say that in a call whose Jitsi server transcribes it the room sends no sound and takes the server's words; the README
privacy lines that say the same; if the owner chooses decision 1 (b), the AI note's section 1 sentence on names and the
reference's "Names of who spoke are never given: only "In the room" and "On the call"." (its "What is verified, and what is not"),
both to say that a call's lines from the Jitsi server's transcription carry the name typed in the call; and the needles
in `tests/unit/docs` and `site/lib/site-copy.test.ts` that hold those sentences. No new destination is added for the room itself:
the Jitsi server and the language model are already named.
