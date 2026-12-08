# AI in the room: what to build first, and what the owner decided

**Date:** 2026-11-30. **Status:** decided. The owner settled the ten decisions of section 2 on 2026-11-30, each as recommended.
Nothing is built with this note: no code, no setting and no page changes with it. The phases of section 11 build it, and a page
says a thing only once the phase that makes it true has landed. **Phase 1 (the services, and no microphone) is built**
(`src/croom/notes/`, plan `docs/superpowers/plans/2026-11-30-meeting-notes-services.md`); where it departs from this note, the
sentence below was changed with it and says so ("Phase 1:"). **Phase 2 (notes of a meeting in the room, with no call) is built**
(plan `docs/superpowers/plans/2026-11-30-meeting-notes-in-the-room.md`), tested against stand-ins only; its departures say "Phase 2:".
**Phase 3 (notes of a call on the organization's own Jitsi Meet server) is built** (plan
`docs/superpowers/plans/2026-12-01-meeting-notes-jitsi-call.md`), tested against stand-ins, and the telling of a call tried against a
self-hosted Jitsi Meet in containers; its departures say "Phase 3:".
**Phase 4 (less sound sent, and the notes by mail to the booking's organizer) is built** (plan
`docs/superpowers/plans/2026-12-01-meeting-notes-silence-and-mail.md`), tested against stand-ins only (a stand-in mail server, stand-in
services, recordings of a synthesized voice); its departures say "Phase 4:".
**A fix of 2026-12-08** gives the language model a time limit of its own, a setting, and refuses a transcription that is not the JSON
asked for (section 7.3, "The time a request is given"); its departures say "2026-12-08:".
**Builds on:** `2026-10-13-meeting-controls-and-dialogs-design.md` (the notice under a meeting's title, the dialog policy),
`2026-11-22-magnify-recording-notice-and-state-tiles-design.md` (how a room answers "This meeting is being recorded"),
`2026-10-08-sound-and-camera-controls-design.md` (sound through PipeWire), `2026-10-29-room-settings-design.md` (Settings behind
the PIN, the key files, the root helper), `2026-11-01-camera-view-design.md` (the one route that is not open on the network),
`2026-11-22-door-sign-camera-people-design.md` (a small model on a device, off by default) and
`2026-11-29-https-room-pages-design.md` (the room's pages over HTTPS on port 8443, with each room's own certificate
authority) and `2026-11-29-jitsi-meet-design.md` (a call on a server the room names). Both reached `main` on the day this
note was written.

**This is not legal advice.** Section 5 says what the law asks in the places looked at, so that the design leaves room for it. An
organization that switches any of this on decides for itself, with its own counsel and, where it has one, its works council.

The owner asked for "high value AI features with options for top AI providers as well as self-hosted ones". The public roadmap
promises this much and no more: "AI help in the room, with the provider you choose. Notes and a summary after a meeting, live
captions and translation, with the AI service you choose or a model you host yourself. Off unless you switch it on, and the page
will say what is sent where."

## 1. In short

**Build Meeting notes first, and build it narrow.** A person at the table taps **Take notes** for the meeting that is under way.
The room says so on the TV and on the table for as long as it listens. Afterwards the people who scanned the code on the table
have a summary, the decisions and the action items, and the words they were made from. Nothing starts by itself, and none of it
exists until the organization switches it on in **Settings**.

- **Which meetings.** First a meeting held in the room with no call: only the room's own microphone is heard, and everyone
  concerned is in the room, looking at the TV that says so. Then a call on the organization's own Jitsi Meet server, where the
  room also hears the call and tells it, in its name and in the chat. **Not Zoom or Google Meet calls in the first step.** Zoom
  says its Meeting SDK "does not support bots or AI notetakers" and wants an app that takes a meeting's content to light Zoom's
  own indicator; Google Meet gives a page no interface for any of it. In those calls a room goes on doing what it does today:
  the platform's own captions on the **Captions** button, and the platform's own notice of a recording or a transcript shown on
  the table. Whether to go further is decision 1.
- **What does the work.** The room computer records, to memory only, and deletes. The words come from a speech service and the
  notes from a language model that the organization names: an OpenAI-compatible address on its own network (Speaches, vLLM,
  LocalAI, Ollama, llama.cpp), or a hosted provider (OpenAI, Mistral, Google and Azure through the same kind of address,
  Anthropic through its own). A Raspberry Pi can do neither well enough (section 6).
- **What it sends where.** With both on the organization's network, nothing leaves it. With a hosted speech service, the sound
  of that one meeting goes to that provider; with a hosted model, its words do. The table names both destinations before anyone
  starts, and a room refuses an address outside its network until **Allow services outside this network** is switched on.
  Nothing goes to the project, which has no servers, and nothing goes to the dashboard.
- **What is kept.** The sound until it is words, and never on the card. The words and the notes for 24 hours on the room
  computer, encrypted so that only the link from the table opens them, then deleted. There is no list of notes anywhere, so the
  next people who walk in find nothing.
- **What it costs.** Self-hosted: a PC with a graphics card of 8 to 12 GB, and no fee. Hosted, at list prices on 2026-11-30:
  about $0.15 to $0.36 for the speech of a one-hour meeting with most providers, and from under one cent to about 21 cents
  for its notes, by the model chosen (section 8.2).
- **What it does not do.** No captions or translation of the room's own making yet. No names for who spoke: only "in the room"
  and "on the call". (2026-12-08, `2026-12-08-notes-from-jitsi-transcription-design.md`, decided by the owner: a call's lines taken
  from its Jitsi server's own transcription carry, beside "on the call", the name each person typed in the call, which nobody
  checks; a recording still names nobody.) No recognition of people by their voice, no microphone that always listens, no spoken commands: those are
  on the list of things never to build (section 8.3).

The owner settled the ten decisions of section 2 on 2026-11-30, each as recommended. The two that shape the rest are which
meetings are in (1) and where the notes are kept (2).

## 2. Decisions for the owner

Each has the options, what I recommend, and what follows from the choice.

**Decided by the owner, 2026-11-30: the recommendation in each of the ten.** The paragraphs below are kept as they were put to
him, so that the reasons stay beside the choices.

| | Decided |
|---|---|
| 1 | (a): meetings in the room with no call, then calls on the organization's own Jitsi server. No Zoom or Google Meet calls in the first step. |
| 2 | (a) first: on the room computer for 24 hours (1 to 168, a setting), encrypted, opened by the link from the table. (b), mail to the booking's organizer, next. Never (c), the dashboard, by default. Phase 4: (b) is built as an addition to (a), never instead of it: the room's encrypted copy is kept as before, and the mail is ticked for each meeting at the table. Built on 2026-12-08 (spec `2026-12-08-notes-to-your-tools-design.md`): the notes' text may also be sent to one WebDAV folder or signed webhook the organization names, ticked for each meeting in the same way, again in addition to (a). |
| 3 | (a): the words are kept beside the notes, with a setting to keep the notes alone. |
| 4 | (c): sound and words may go to a hosted provider, each named on the table before the start, behind one switch that is off: **Allow services outside this network**. |
| 5 | The three hands only: the organization in **Settings**, a person at the table for each meeting, and anyone at the table may stop it. |
| 6 | (a): notes start only once the call has been told. |
| 7 | (a): the notes link is served on the HTTPS port only. |
| 8 | The list of what is never built is confirmed (section 8.3). |
| 9 | The public words of section 12 are approved. The sentence about Auto framing and the people count goes in at once; the rest when phase 2 lands. |
| 10 | (a): two provider files first, an OpenAI-compatible address and Anthropic's own interface. |

1. **Which meetings the first step covers.**
   (a) Meetings in the room with no call, then calls on the organization's own Jitsi server. (b) Also Google Meet calls, heard
   by the room itself and told by the room in the chat. (c) Also Zoom calls, heard by the room itself. (d) Zoom calls through
   Zoom's own captions, taken as text.
   **I recommend (a).** It proves the whole chain (the tap, the notice, the recording, both services, the private link, the
   deleting) where no platform's rule stands in the way. (b) is defensible, since no Google term was found against it, but the
   room cannot change its name in Meet and its only notice would be a chat message that people may not read. (c) goes against
   the direction of Zoom's rules for apps (section 4.3), and the room's way into Zoom is a set of keys Zoom can withdraw. (d)
   stays inside what Zoom's SDK gives, but only when the host's account lets captions be saved, and whether keeping them is
   allowed is not established. With (a), a room in a Zoom or Meet call offers no **Take notes**, and says why in **Settings**.
2. **Where the words and the notes are kept, for how long, and how they reach people.**
   (a) On the room computer for 24 hours (1 to 168, a setting), encrypted, opened by a link shown as a code on the table during
   the meeting. (b) Sent by mail to the booking's organizer through a mail relay the organization names, and not kept. (c) On
   the dashboard. (d) Posted in the call's chat.
   **I recommend (a) first and (b) next; never (c) by default.** (a) needs nothing new from the organization and works for a
   meeting nobody booked; it reaches people on the organization's network only, so someone on the call has the notes when a
   person in the room passes them on. (b) is what people expect, but it needs mail settings and one more key, and only a booked
   meeting has an organizer. Phase 4: built so, with the room's own copy kept as well (section 9, point 8). (c) would make the dashboard the one place that holds every room's meetings: the thing most worth
   stealing, behind a sign-in built for watching rooms. (d) reaches everyone in the call fairly, but a chat is gone when the
   call ends and the notes are not ready before it does.
3. **Whether the words are kept beside the notes.** (a) Both, for the same time, deleted together. (b) The notes alone.
   **I recommend (a), with (b) as a setting.** Notes written by a model can be wrong, and nobody can check them against sound
   that is already deleted. The Spanish authority asks for "human oversight of transcriptions". A word-for-word record is a
   heavier thing than a summary, which is why the time is short and why (b) is there.
4. **Whether a hosted provider may receive sound, or only words.** (a) Neither: addresses on the organization's network only.
   (b) Words may leave, sound may not. (c) Both may, each named on the table before the start.
   **I recommend (c), behind one switch that is off: Allow services outside this network.** The owner asked for the top
   providers, and the roadmap promises "the AI service you choose". The switch means that no room sends anything outside by a
   typing mistake, and that the choice is made once, knowingly, behind the PIN. The documents should say plainly that the
   sound is the more sensitive of the two and that keeping it inside is the better setup. With (b) the speech service must be
   self-hosted, which rules out the simplest setup for a small office.
5. **Who may switch it on.** Three hands, never fewer: the organization, once, in **Settings** behind the PIN; a person at the
   table, for each meeting, by a tap on a card that says what will happen; and anyone at the table may stop it, with no PIN.
   The other options: (b) on for every meeting in a room, (c) started by a word in the invitation, (d) started from the
   dashboard. **I recommend the three hands only.** The Bavarian authority says a blanket or lasting activation is "regelmäßig
   nicht geboten", and the Spanish one that consent "must be specific to each recording activity". (b), (c) and (d) each start
   a recording that nobody in the room chose.
6. **How the people are told.** In the room: a badge on the TV for as long as the room listens, and a red tile on the table.
   On a call: the room's name gains "(taking notes)", and the room writes in the chat at the start. (a) Notes start only once
   the call has been told: if the chat message is not confirmed, nothing is recorded. (b) Notes start anyway and the person at
   the table is asked to say it aloud.
   **I recommend (a).** A room that records a call it could not tell is what the lawsuits of section 5 allege of others. The card
   also asks the person to say it aloud, because a chat is easy to miss; that is a request, and the room cannot check it.
7. **Whether the notes link waits for HTTPS on the room's pages.** (a) The link is served on the HTTPS port only, which
   `main` has since today (spec 2026-11-29, HTTPS on the room's pages). (b) Also over plain HTTP, with the limit said.
   **I recommend (a).** Notes are the most sensitive thing a room would ever hold, and over HTTP anyone who can listen on the
   network reads them. Even with (a) a phone that has not been taught to trust the room's certificate authority shows its
   browser's warning; the documents must say that tapping through it keeps out a listener and not someone in the middle.
8. **What is never built.** A microphone that always listens, a wake word or spoken commands; recognizing a person by their
   voice; reading emotion, attention or "engagement"; talk time or any score per person; notes that start without a notice;
   reading Google Meet's captions off its page; sound kept after it is words. **I recommend the owner confirm this list**, so
   that the website can say it and a later contribution can be refused by pointing at it (section 8.3 has the reasons).
9. **The public words.** Section 12 proposes the new privacy sentence exactly. **I recommend it be approved before any code**,
   and that the roadmap's text stay as it is until something is built.
10. **Which provider files ship first.** (a) Two: an OpenAI-compatible address, which covers most self-hosted servers and
    most hosted providers, and Anthropic's own interface. (b) Also Azure Speech, Google Speech, Deepgram and Amazon Bedrock.
    **I recommend (a).** Each of (b) is one more file later and needs no redesign (section 7.3). The Anthropic file needs
    Anthropic's Python package as one more dependency of the room, because Anthropic says its OpenAI-compatible layer is "not
    considered a long-term or production-ready solution for most use cases".

## 3. What the room promises today, and what the new promise would be

**Today.** The website's privacy page and its questions say: "The camera and the microphone are used by the meeting, in the
meeting's own page, and by nothing else. Croom does not record, transcribe or send anything anywhere." The same page says: "There
are no Croom servers, no account and no telemetry." The sovereignty page says what stays in the organization's hands (the
hardware, the software, the management, the keys, the switch) and what does not (the call itself, the calendar, the meeting
services' rules). `SECURITY.md` says the room's pages are open on the local network, over plain HTTP and since today also over
HTTPS for a screen that trusts the room's own certificate authority, that anyone who can reach port 8080 can read a meeting's
"title, link, participants and recent chat", and that keys are files only the room's user reads.

**One thing in that sentence is already not whole.** With **Auto framing** or **Count the people in the room** switched on, the
room computer itself looks at the camera's picture, outside the meeting's page, to find where people are or how many; it keeps a
number and never a picture (`docs/reference.md`, "Auto framing, and counting the people in the room"). The reference says so. The
website's "and by nothing else" does not. Section 12 proposes a sentence for it, to be fixed whatever is decided here.

**What a room already does when someone else records.** A recording, a transcript or an AI assistant started by the meeting's
host puts up the platform's notice. The room answers it by its dialog policy and keeps the sentence under the meeting's title on
the table ("This meeting is being recorded."); a Jitsi room is told by `recordingStatusChanged` and `transcribingStatusChanged`.
So a room knows how to be told. Meeting notes turn it around: the room becomes the one that must tell, and it owes others at
least what it shows its own table.

**The new promise, case by case.** The exact words are in section 12. What they must hold to:

| Case | What leaves the room computer | What leaves the organization's network |
|---|---|---|
| Meeting notes off, which is how every room starts | Nothing. The sentence of today stays true. | Nothing |
| On, and nobody has tapped **Take notes** in this meeting | Nothing | Nothing |
| Notes taken, speech service and model both on the organization's network | The sound of that meeting, to the speech server. Its words, to the model's server. | Nothing |
| Notes taken, hosted speech service | The sound, to that provider | The sound of that one meeting |
| Notes taken, hosted model | The words, to that provider | The words of that one meeting |

In every case: nothing is sent to the project, nothing to the dashboard, nothing starts without a tap, and the sound is deleted
once it is words.

**"On the organization's own network" is a claim about addresses.** The room can tell a private address (the private, link-local
and loopback ranges, a `.local` name) from a public one, and say "on this network" or "outside this network" from that. It
cannot know what the machine at that address does with what it receives. The promise is about what Croom sends and to whom, and
the page must be worded that way.

**How the room tells the people in it.** A badge in a corner of the TV, "This room is taking notes", for as long as the room
listens, "Notes paused" while it is paused. The table's **Take notes** tile turns red with a **Taking notes** badge, as a muted
microphone's tile does. This is what the Spanish authority asks for: "a visible and active indicator — whether an on-screen
notice, a light signal, a periodic audible tone or another equivalent mechanism". `/api/status` carries that notes are on, and
nothing else about them.

**How the room tells the people on the call** (a Jitsi call, in the first step). Before a second of sound is kept: the room's
name becomes "Room name (taking notes)" and stays so, which every participant list and tile shows to people who join later; and
the room writes in the chat: "Room name is taking notes of this meeting with an AI model. Tell the room if you object: anyone
there can stop it." When notes stop, the name goes back and the chat says so. If the chat message is not confirmed, nothing
starts (decision 6). Phase 3: built so, and the name is confirmed too: Jitsi's own events in the room's page (`displayNameChange`
for the room's own id with the new name, then `outgoingMessage` with the message) must each come within five seconds, or nothing
is recorded, the name goes back and the table says which did not come. The words are in the room's language, from the room
screens' catalogs, and the chat at the stop says "Room name has stopped taking notes of this meeting." Jitsi keeps the first 50
characters of a name, so a long room name is shortened to keep "(taking notes)" whole. While notes are paused the name stays
"Room name (taking notes)" and the chat is not told: the notes of that call are still under way and **Go on** resumes them without
telling it again; the TV says "Notes paused". Which calls: a new setting, **Jitsi servers your organization runs**
(`notes.jitsi_servers`, empty by default, each also under `meeting.jitsi_domains`, which says only which servers a room may join
and may name `meet.jit.si`), judged by the server the meeting's frame really comes from, as the TV's browser has it.

## 4. How a room could hear a meeting

### 4.1 Where the sound is today

The meeting runs in one Chromium page on the TV. Zoom's Meeting SDK (version 6.5.0, client view) runs inside a page of the
room's own; Google Meet runs in Google's own page, signed in as the room; Jitsi runs in a frame from the organization's server,
which the room's page cannot read into. Chromium plays the call through PipeWire to the room's speaker and takes the room's
microphone from PipeWire. The room software touches levels only (`pw-dump`, `wpctl`: `croom.devices.volume` and
`croom.devices.mic`). It never reads a sample of sound, and neither page hands it one.

### 4.2 The honest options

| Way | What it hears | Who spoke | Quality | Who is told, and by whom |
|---|---|---|---|---|
| **A. The room records its own microphone and what its own speaker plays**, through PipeWire | Both sides, on every platform, and a meeting with no call at all | Two streams: "in the room" and "on the call". No names. | The call is as clear as the call. The room is a table microphone some metres from each mouth: the hard case for speech recognition. | By the room alone. No platform's indicator lights. |
| **B. The platform's own captions, taken as text** | Everyone, as the platform's recognizer heard them | By name, where the platform sends one | The platform's | By the platform, as far as it tells anyone of captions |
| **C. The platform's own recording, transcript or notes**, read afterwards | Everyone | By name | The platform's | By the platform, to everyone |
| **D. Zoom's Realtime Media Streams** | Everyone: "Separated audio for individual and merged tracks", "Diarized transcripts" | By name | Zoom's | By Zoom: "The content of this meeting is being sent to one or more apps." |

**A, as it would be done.** `pw-record` takes a stream from a node named by `--target`, at a rate and format it is given, into a
WAV file (PipeWire's manual page for `pw-cat`). Recording what a sink plays needs the stream property `stream.capture.sink`,
which an example in PipeWire's Rust bindings and community notes use and its manual page does not describe. Neither was tried on
a room. Phase 3: PipeWire's own documentation of its loopback module does name it, for exactly this: "if you want to capture sink
monitor ports, uncomment the next line and set the target.object to the sink name. #stream.capture.sink = true"
([module-loopback](https://docs.pipewire.org/page_module_loopback.html)), and `pw-record` takes stream properties as a JSON object
(`-P`, its manual page). The room records the call with `pw-record --rate 16000 --channels 1 --format s16 -P '{ "stream.capture.sink":
true }'` and no target: the default sink, which the room's volume setting makes its speaker. Still not tried on a room.

### 4.3 What each platform says (looked up 2026-11-30)

**Zoom.**

- The Meeting SDK's documentation now opens with: "The Meeting SDK is designed for human use cases and does not support bots or
  AI notetakers. To build an AI notetaker application or access realtime media, use Zoom RTMS (Real-time media streams)."
  ([Meeting SDK for web](https://developers.zoom.us/docs/meeting-sdk/web/)). A room with people in it is a human use. A room
  that also takes notes is not decided by any Zoom text found. A staff answer on Zoom's forum, about another app, says that an
  app "a real human is using and operating" counts as human use
  ([forum](https://devforum.zoom.us/t/meeting-sdk-app-compliance/144762), 2026-07-16); that is an answer, not a term.
- An app that takes a meeting's content is expected to go through Zoom's own permission and indicator: "The app triggers Zoom's
  recording or live streaming feature which will trigger the native recording/streaming indicator, and provide proper
  notifications to all participants when accessing Zoom meeting and webinar content", and "The app must stop accessing content
  if permission is revoked" ([content access requirements](https://developers.zoom.us/docs/distribute/sdk-feature-review-requirements/)).
  That page is about apps Zoom reviews. Way A lights no Zoom indicator at all.
- Raw sound is for native platforms only: "Direct access to raw video and audio data on native platforms"
  ([Meeting SDK](https://developers.zoom.us/docs/meeting-sdk/)). The room uses the web SDK.
- Caption text does reach the web SDK: `onReceiveTranscriptionMsg`, "Listens for transcriptions. Only works when "save closed
  captions" is on" ([reference](https://marketplacefront.zoom.us/sdk/meeting/web/functions/ZoomMtg.inMeetingServiceListener.html)).
  The room does not listen for it today: it only presses the client's **Captions** button for the TV.
- Zoom's API terms, which cover the SDK (last updated July 16, 2025), forbid using content "to train, develop, evaluate, test,
  improve, or modify artificial intelligence or machine learning models" without Zoom's permission, forbid "To scrape, build
  databases, or otherwise create copies of any data accessed or obtained using the Zoom APIs by your Application", and make the
  developer "solely responsible for ensuring" that "all consents have been obtained"
  ([API License and Terms of Use](https://www.zoom.com/en/trust/legal/zoom-api-license-and-tou/)). Notes train nothing. Whether
  keeping caption text is "creating copies" is not established.
- Realtime Media Streams is Zoom's own answer. It needs "Zoom Developer Pack credits", an account setting ("Share realtime
  meeting content with apps") and the host's leave, and "RTMS apps must be user-managed apps"
  ([RTMS](https://developers.zoom.us/docs/rtms/meetings/)). It sends the meeting through Zoom to an app's server: a different
  product from a room on a local network.
- Zoom's own notes: only the host or a co-host starts the meeting summary, and the plan must be Pro or higher, as its help
  article was reported to say. Whether a room that is a guest can read a summary or a transcript by API is not established.

**Google Meet.**

- There is no interface. The Meet Media API, the one way to a call's sound, is ending: "we have decided to wind down the Google
  Meet Media API and permanently turn down its endpoints on January 15, 2027"
  ([release notes](https://developers.google.com/workspace/meet/release-notes), October 28, 2026).
- Captions live on the page only, and nobody else is told of them: "The captions are turned on only for you"
  ([help](https://support.google.com/meet/answer/15077804)). A transcript made by reading them off the page would be made of
  everyone and shown to no one. Google's terms (effective July 30, 2026) also forbid "using automated means to access content
  from any of our services in violation of the machine-readable instructions on our web pages"
  ([terms](https://policies.google.com/terms)), and `meet.google.com/robots.txt` disallows nearly everything. Whether Google
  applies that to a signed-in browser is not established. Reading captions off the page is on the never list either way.
- Google Workspace's acceptable use policy (last modified October 12, 2026) puts consent on the customer: not "to record audio
  or video communications without consent if such consent is required by applicable laws and regulations"
  ([policy](https://workspace.google.com/intl/en/terms/use_policy.html)). No term specific to Meet about recording by a
  participant's own device was found.
- Google's own transcript is the announced way: "a Transcripts icon displays for everyone in the meeting", it needs certain
  Workspace editions, and afterwards "If you're a meeting space owner or participant, you can call the get and list methods on
  the recordings, transcripts, transcripts.entries, and smartNotes resources", with entries "deleted 30 days after the
  conference ends" ([Meet REST API](https://developers.google.com/workspace/meet/api/guides/artifacts), updated 2026-09-14).

**Jitsi.**

- Self-hosted Jitsi is free software with no terms of service. Its interface for embedders has
  `transcribingStatusChanged` and `transcriptionChunkReceived`, the second with the participant's name and the text
  ([IFrame API events](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe-events/)). They fire only when the
  server has a transcriber. Jitsi's new one takes "any OpenAI-compatible transcription API… e.g. an in-house / self-hosted
  model" ([handbook](https://github.com/jitsi/handbook/blob/master/docs/devops-guide/transcription.md)), and the older Jigasi
  one "is now deprecated" ([blog](https://jitsi.org/blog/a-new-architecture-for-transcription-and-more/), July 14, 2026).
- The IFrame API's documented functions give an embedding page no sound. The server can ask consent of its own:
  `recordings.requireConsent`.
- `meet.jit.si` is not a server of the organization's. Its terms (2020) ask users to obtain "all required consents", its
  configuration today has transcription switched off, and its meetings are limited to 95 minutes.

### 4.4 What follows

- **A meeting in the room with no call** has no platform and no far end. Way A, with one stream, is the whole of it.
- **A Jitsi call on the organization's own server** has no terms to breach, and the server is the organization's. Way A works
  with two streams. Where the server has its own transcriber, way B gives names and the server's own notice, and is the better
  second step.
- **A Zoom call**: way A goes against the direction of Zoom's rules, way B exists but is not cleared, way D is another product.
  The first step leaves Zoom calls alone.
- **A Google Meet call**: way B is never. Way A is not forbidden by any term found, with the room as the only one who tells.
  Way C, summarizing Google's own transcript with the organization's model, is the announced way and worth a later look.

## 5. The law and the people

Not legal advice. What follows is what the design leaves room for, and where it comes from. All of it was looked up on
2026-11-30 (section 15).

- **Words spoken in a meeting are personal data**, and so is a transcript. The Bavarian authority says of exactly this: "Die
  automatisierte Transkription stellt eine Verarbeitung personenbezogener Daten dar" (its report for 2025, section 13.1). An
  organization that takes notes is the controller. A hosted provider it chose is its processor, under a contract the
  organization signs with it (GDPR Art. 28). The project is neither: nothing reaches it.
- **Consent is a weak basis at work.** The European Data Protection Board "deems it problematic for employers to process
  personal data of current or future employees on the basis of consent as it is unlikely to be freely given" (Guidelines
  05/2020, paragraph 21). The Bavarian authority says the same of transcription and points to a documented balancing of
  interests instead. So the design does not pretend that a tap is everyone's consent. It makes sure of the things an
  organization needs whatever its basis: people are told before and during, anyone can stop it, little is kept, and briefly.
- **Tell people before, and while.** GDPR Art. 13 asks for information "at the time when personal data are obtained". The
  Spanish authority's guidance on AI voice transcription (April 20, 2026) asks that information reach "all participants
  effectively before the session begins", that there be "a visible and active indicator" during it, that consent be "specific
  to each recording activity" with "automatic cancellation of the recording status upon conclusion of the activity", and that
  people be told how long "both the voice recording and the transcription" are kept. It rejected "by joining they give their
  consent". The data protection authority of Baden-Württemberg, writing about council meetings, asks for a signal while a
  recording runs, a pause, deletion of sound and transcript once the minutes are approved, no use for training, and prefers a
  system on the organization's own premises.
- **An objection must work in practice.** The Bavarian authority: "ein Widerspruch gegen die Transkription [muss] praktisch
  wirksam ausgeübt werden k[önnen]". Hence **Stop** for anyone at the table with no PIN, **Stop and throw away**, **Pause**, and
  **Delete now** on the notes page.
- **A voice is not biometric data until it is used to tell who someone is.** GDPR Art. 4(14) and Art. 9 cover data processed
  "for the purpose of uniquely identifying a natural person". Both German authorities say transcription alone normally stays
  outside Art. 9, and that matching voices to people would not. Voiceprints kept of every participant are what one lawsuit
  against a notetaker is about (Cruz v. Fireflies.AI, as reported). So: no voice recognition of people, ever, and the two
  labels "in the room" and "on the call" come from which stream the words were in, not from anyone's voice.
- **Works councils.** In Germany the works council co-determines "the introduction and use of technical devices designed to
  monitor the behaviour or performance of the employees" (BetrVG §87(1) no. 6). France asks that the staff committee be
  consulted on "les moyens ou les techniques permettant un contrôle de l'activité des salariés" (Code du travail L2312-38) and
  that no information about an employee be collected "par un dispositif qui n'a pas été porté préalablement à sa connaissance"
  (L1222-4). The Netherlands (WOR art. 27(1)(k) and (l)) and Austria (ArbVG §96 and §96a) have their like. The documents must
  tell an organization to talk to its works council before it switches this on, and the design keeps away from anything that
  measures a person.
- **Recording a conversation can be a crime.** Germany's StGB §201 punishes whoever "unbefugt … das nichtöffentlich gesprochene
  Wort eines anderen auf einen Tonträger aufnimmt". In the United States federal law is content with one party's consent, and
  about eleven states ask for everyone's (California, Florida, Illinois, Washington and others, by the Reporters Committee's
  guide). A court in California let a case against a notetaker go on because the plaintiffs "plausibly alleged that Otter is a
  third-party eavesdropper" (In re Otter.AI Privacy Litigation, order of August 13, 2026): a notetaker that "joins meetings as
  a 'silent participant'". A room that records must never be that.
- **The EU AI Act.** It forbids "the use of AI systems to infer emotions of a natural person in the areas of workplace and
  education institutions" (Art. 5(1)(f), in force). It counts as high-risk a system meant "to monitor and evaluate the
  performance and behaviour of persons" at work (Annex III, point 4(b); that part applies from December 2, 2027 after this
  year's amendment). Plain notes are neither, on my reading; a score per person would be the second. The Commission's
  guidelines on Art. 50 name "automated translation or transcription tools" as outside the duty to announce an AI system.
- **What the others do.** Zoom shows "a recording consent disclaimer" with "Click OK to grant consent", and on a Zoom Room
  "Tap Continue to provide consent". Google's notes show a pencil for everyone, and its room hardware has "a dedicated badge on
  the touch controller screen" and a pause. Microsoft's room devices "are auto consented … without any participant
  interaction. They get a consent notification." So the largest vendor does not ask each person in a room; it notifies the
  room. The badge on the TV and the tap at the table are at least that.

## 6. Where the computing happens

Looked up 2026-11-30. Every figure for a Raspberry Pi was measured on an idle Pi; a Pi in a call is decoding video in Chromium,
and no figure was found for that.

| The work | On the room's Raspberry Pi | On a machine of the organization's, on its network | At a hosted provider |
|---|---|---|---|
| Record, cut into pieces, delete | Yes. An hour of one stream at 16 kHz is 115 MB as WAV. | | |
| Tell speech from silence | Yes. Silero VAD is about 2 MB (MIT) and takes "less than 1ms" for a 30 ms piece "on a single CPU thread" (the processor is not named). The room already ships `onnxruntime`. Phase 4: built with Silero VAD v6.3's `silero_vad.onnx` (2.2 MB), shipped with the room, run on one thread (section 9, point 7). | | |
| Speech to words, after the meeting | Marginal. faster-whisper, 8-bit, English-only models, on news recordings: `tiny.en` takes about 0.2 to 0.3 of the sound's length on a Pi 5 and 0.6 on a Pi 4; `base.en` about 0.55 to 0.8 and 1.15. That is 11 to 17 minutes for an hour with `tiny.en`, 33 to 48 with `base.en`, all four cores busy, 0.75 to 1.3 GB of memory, with a fan. | A graphics card of 8 GB runs faster-whisper's `large-v2` at about 12 times the sound's speed, 46 times in batches: an hour in 1.3 to 5 minutes. With no card, an i7-12700K runs `small` at about 7.6 times. | $0.15 to $0.96 an hour (section 7.2) |
| Speech to words, live | Marginal. Moonshine's streaming models (MIT) give the maker's own figures of 0.24 to 0.8 s behind the speaker on a Pi 5, in ten languages; French, Dutch, Portuguese and Farsi are not among them. | Speaches says "Real-time performance can only be achieved when using CUDA". Mistral's open Voxtral Mini 4B Realtime needs "a single GPU with >= 16GB memory". | $0.15 to $1.02 an hour |
| Notes from the words | No. The only published reading speeds (a 2-billion-parameter model, Raspberry Pi's own test) are 24 to 99 tokens a second on a Pi 5: 2 to 9 minutes to read an hour's words, then 4 to 9 tokens a second to write. Only on a Pi 5 with 8 GB, only after the meeting, and how good such a model's notes are is unverified. A Pi 4 class machine writes 1.6 tokens a second with a 3-billion model. | A 12 GB card with a 12 to 14 billion parameter model writes about 60 tokens a second: notes in well under a minute. Ollama's default context is 4,000 tokens below 24 GiB of card memory, so it must be raised, or the model reads the first part of the meeting only. | Under 1 cent to 21 cents a meeting (section 8.2) |
| Who spoke, from the sound | Not established for a Pi. Not wanted either (section 5). | | |

**So.** The Pi's part is to record, to cut and to delete. The words and the notes are made on one machine of the organization's
(a PC with a graphics card of 8 to 12 GB serves many rooms, one meeting after another) or at a hosted provider. Speech on the Pi
itself, for English after the meeting, is a possible later option for a room with nothing else, said to be slow and rough.

**The AI HAT does not change this.** The room's Hailo-8 or 8L is the camera's. Hailo's own Whisper port covers the two smallest
models only. Raspberry Pi's newer AI HAT+ 2 (Hailo-10H, 8 GB of its own memory) runs models of 1 to 1.5 billion parameters, and
an independent test found the Pi's own processor faster than it.

**What the room's existing models allow.** The room already runs small models of its own: YuNet for faces on the Pi's processor,
a person-and-face model on the AI HAT, and EfficientDet-Lite0 (4.6 MB) on the door sign. Each is on the device, off until
someone chooses it, keeps a number or a yes or no and never the picture, and is said in the reference with "Tell the people who
use the room". A model that tells speech from silence fits that precedent exactly. A model that turns speech into words does
not: what it keeps is the content itself. That is why notes have rules of their own.

## 7. The providers

### 7.1 Language models (looked up 2026-11-30)

Prices are list prices in US dollars per million tokens, in then out.

| Provider | Models today | Price | How it is called | Training on what is sent | Kept | In Europe |
|---|---|---|---|---|---|---|
| **Anthropic** | `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`, `claude-fable-5-2` | 0.10 / 0.50 (prompts to 100,000 tokens), 2 / 10, 4 / 20, 8 / 40 | `POST https://api.anthropic.com/v1/messages`, headers `x-api-key` and `anthropic-version` | "By default, we will not use your inputs or outputs from our commercial products" | "within 30 days"; flagged content up to 2 years. No retention only by arrangement, and not for `claude-fable-5-2`. | Its own API runs in "us" or "global" only; European regions through Amazon Bedrock or Google Cloud |
| **OpenAI** | `gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.2-sol`, `gpt-6.2-astra` | 0.10 / 0.50, 1 / 5, 2 / 10, 8 / 40 | `POST https://api.openai.com/v1/chat/completions`, `Authorization: Bearer` | "not used to train or improve OpenAI models" unless opted in | Abuse logs "up to 30 days"; no retention by approval | `eu.api.openai.com`, arranged with sales, 10% dearer for newer models |
| **Google (Gemini API)** | `gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-carbon` | 0.30 / 2.50; 0.75 / 3.75 until 2026-12-31, then 1.50 / 7.50; 1.50 / 7.50; 3 / 15; 4 / 20 from 2026-12-01 | Its own, or an OpenAI-compatible address ("still in beta") | Paid tier: no. Free tier: yes, and "human reviewers may read" it; an application offered to users in the EEA, Switzerland or the UK may use the paid tier only. | Paid: "for a limited period of time"; how long is not established | Through Vertex AI's European endpoint; its prices not established |
| **Mistral** | `mistral-small-latest`, `mistral-large-4-0` | 0.15 / 0.60, 0.70 / 2.10 | `POST https://api.mistral.ai/v1/chat/completions`, `Authorization: Bearer` | Free mode: "we may use your data"; pay-as-you-go: may opt out (which is the default is not established) | "thirty (30) rolling days", unless no retention is granted | "hosted in the European Economic Area" unless the US endpoint is used |
| **Azure OpenAI** | OpenAI's models, as deployments | Not established (the page showed no figures) | `https://<resource>.openai.azure.com/openai/v1/`, `api-key` or Entra; the model is the deployment's name | "NOT used to train any generative AI foundation models without your permission", "NOT available to OpenAI" | Abuse monitoring; the period is not established | Data Zone Standard: "within the Azure EU Data Boundary" |
| **Amazon Bedrock** | Claude, Amazon Nova, Mistral, Llama, OpenAI and others | Mostly not established | Its Converse API, signed (SigV4) or with a Bedrock key; its OpenAI-compatible address does not serve Claude or Nova | "not shared with any model providers", not used to train | A retention mode `none`; Claude Fable "retains all traffic for up to 30 days" | Profiles named `eu.` stay in European regions |

Two things matter more than the table. The **free tiers are not for this**: Google's and Mistral's free modes may train on what
is sent. And **each provider keeps what it receives for about 30 days** unless the organization has arranged otherwise: "sends
the words to a provider" means that too, and the documents must say it.

### 7.2 Speech to words (looked up 2026-11-30)

Hosted, in US dollars for one hour of sound:

| Provider and model | After the meeting | Live | Notes |
|---|---|---|---|
| OpenAI `gpt-transcribe` | $0.27 ($0.0045 a minute) | `gpt-live-transcribe` $1.02 | `whisper-1` and the `gpt-4o-transcribe` family ($0.36, $0.18) are announced to shut down on 2027-02-26. Files up to 25 MB. |
| Mistral Voxtral 3 | $0.21 (Mini) to $0.24 (Small) | $0.48 | "Mistral's EU-hosted API"; what it keeps is not established |
| Deepgram Nova-3 | $0.26 ($0.31 multilingual) | $0.29 ($0.35) | A European address; a training programme to opt out of on each request |
| Azure Speech | $0.18 (batch), $0.36 (fast) | $1.00 | A region is chosen; "no data is stored at rest" |
| Google Speech-to-Text v2 | $0.96, or $0.18 as "dynamic batch" | $0.96 | European endpoints; logging off unless opted in |
| AssemblyAI | $0.15 to $0.21 | $0.15 to $0.45 | A European address at the same price |

Self-hosted, speaking the OpenAI transcription call (`POST /v1/audio/transcriptions`):

| Server | What its documentation says |
|---|---|
| Speaches (MIT; faster-whisper inside) | OpenAI-compatible; also a live address |
| vLLM | `/v1/audio/transcriptions` with `pip install vllm[audio]`; uploads of 25 MB by default |
| LocalAI | `/v1/audio/transcriptions` (seen in a search excerpt only) |
| Ollama | `/v1/audio/transcriptions`, WAV only, "up to 512 MB and 2 hours"; which speech models it serves well is not established |
| whisper.cpp's server | Serves `/inference` by default; `--inference-path` moves it. It does not claim to be OpenAI-compatible. Phase 1: tried in a container (`ghcr.io/ggml-org/whisper.cpp:main`, model `base.en`, `--inference-path /v1/audio/transcriptions`), it took the room's request, `verbose_json` included, and gave the words of the recording Check sends, with times. |

For the notes, the same machine runs any of Ollama ("supports a subset of the OpenAI API"), llama.cpp's `llama-server`
("OpenAI-compatible Chat Completions API"), vLLM, LM Studio or LocalAI.

### 7.3 One small interface

The room speaks two sentences to a provider, and a provider file answers one or both:

```python
class Provider:                                   # one file in croom/notes/providers/, one class
    name = "openai_compatible"                    # what the config names
    label = "An OpenAI-compatible address"        # what Settings shows

    def needs(self) -> dict: ...                  # which of address, key and model it asks for, for speech and for text
    def where(self) -> Destination: ...           # the host it sends to, and "on this network" or "outside this network"

    async def transcribe(self, wav: bytes, language: str | None) -> list[Segment]: ...   # Segment(text, start_s, end_s) or raises
    async def write(self, instructions: str, text: str) -> Written: ...                  # Written(text, tokens_read) or raises
```

- **Nothing of any one vendor's.** Plain text in, plain text out: no tools, no caching, no structured output, no setting of how
  a model thinks. The model's name is typed by the organization; the room ships no default model and no default address.
- **`openai_compatible`** sends `POST <address>/audio/transcriptions` and `POST <address>/chat/completions` with a bearer key
  when one is set. One file is then OpenAI, Mistral, Google's compatible address, Azure's `v1` address, and Speaches, vLLM,
  LocalAI, Ollama, llama.cpp and LM Studio on the organization's network. It asks for times with each piece of text and goes
  on without them when the server gives none (Ollama gives none).
- **`anthropic`** sends Anthropic's own Messages call, with Anthropic's Python package, and answers `write` only: Anthropic
  sells no speech service. A reply that stopped as a refusal or at the length limit is a failure in words on the table, never
  notes. Phase 1: the package (2.15) sends the key as `Authorization: Bearer` with `anthropic-version: 2026-10-21`, not as the
  `x-api-key` of the table in 7.1; a reply that stopped because the model's context was full (`model_context_window_exceeded`)
  is a failure too; and no server-side fallback to another model is asked for, since the model is the one the organization named.
  Phase 2: the package's own HTTP client follows redirects and takes a proxy from the environment (`HTTPS_PROXY`, `ALL_PROXY`)
  by default; the room gives it one that does neither, as its OpenAI-compatible calls already do (aiohttp, which reads no proxy
  from the environment, with redirects off), so the words go to the host the table named and to no other.
- **Sound goes in pieces**: WAV, 16 kHz, one channel, ten minutes at most, cut at a pause. Ten minutes is 19 MB, under OpenAI's
  and vLLM's 25 MB, and WAV is all Ollama reads. A piece that fails is tried again; a meeting whose pieces cannot all be turned
  into words has no notes, and says so. Phase 4: before a piece is sent, the room computer cuts the silence out of it (section 9,
  point 7), and maps every time the service gives back to the meeting's own clock.
- **A model that read only part of the meeting must not pass.** `write` reports how many tokens the model says it read. When
  that is far below what the room sent (Ollama with its default context), the notes page is not made: "The model read only the
  first part of the meeting: raise its context length." Whether Ollama reports the cut count this way is to be checked.
  Phase 1: "far below" is fewer tokens than one for each 6 characters sent, which no tokenizer known gives English text; and
  llama.cpp's server, tried in a container with a 4,096-token context, does not cut: it refuses the text with a 400 whose
  `type` is `exceed_context_size_error`, which the room says as "longer than the model's context: raise its context length"
  (OpenAI documents the code `context_length_exceeded` for the same).
- **The time a request is given.** 2026-12-08: phase 1 gave every request 180 seconds. On a processor with no graphics card that is
  too short for the language model to read an hour's words: run against the Compose file of `deploy/meeting-notes-local` on one
  workstation (a six-core i7-8700, other work running beside it), every model tried, from 0.6 to 4 billion parameters, ran out of
  time on Check's hour-long text, and Qwen3 4B Instruct, given the time, read it whole in 681 seconds (Qwen3 1.7B in 275). So the
  language model's limit is a setting, **Language model time limit (seconds)** (`notes.text_timeout_seconds`, 1200, from 60 to
  3600), used for every request the notes send it and for Check's hour-long text. A setting, not a limit worked out from the text's
  length: a worked-out limit hides a speed the room assumes, and a slower server would then fail with nothing in Settings to change;
  a setting is what Check can point to. 1200 is the 681 seconds with room to spare; a hosted provider answers in seconds, so the
  long limit costs time only when a server hangs, and the writing tries again for an hour either way. No more than 3600: the writing
  gives up an hour after its first failure. The speech service keeps 180 seconds for each piece of ten minutes: on the same
  workstation whisper.cpp's `small` model turned a ten-minute piece into words in 124 seconds, and `large-v3-turbo` took 647, which
  is why the Compose file's processor profile uses `small`. Check gives the speech service and the short text 180 seconds (a short
  answer takes seconds, and a server that hangs is said sooner), and the long text the setting's limit; when that runs out it says
  so and what to change: raise the limit, or use a faster server or a smaller model. A Check that takes longer than the 5 minutes
  Settings stays unlocked keeps going, and its answer is shown when the page is opened again.
- **A transcription that is not the JSON asked for is refused.** 2026-12-08: phase 1 took any answer that was not JSON as plain
  words. The room asks for `verbose_json` or `json`, both JSON objects in OpenAI's documentation; once, on the same workstation,
  whisper.cpp's server answered a ten-minute piece with something the room could not read as JSON (not seen again in a second run),
  and the room would have put that text in the transcript. Now such an answer is a failure, "The speech service's answer could not
  be read as a transcription", tried again as any failure that may pass.
- **Adding a provider is a file**: a class with these four methods, a line in the list of names, a stand-in for its tests.
  Azure Speech, Google Speech, Deepgram and Bedrock are such files. Live captions will need a third sentence, a stream; it is
  deliberately not designed here.

### 7.4 Settings and the key

- **Where.** **Settings**, then **AI & dashboard**, a group **Meeting notes**: the switch (`notes.enabled`, off); the speech
  service and the language model, each a kind, an address and a model's name; the language, or "any"; **Allow services outside
  this network** (off); **Keep notes for (hours)** (24); **Keep the words with the notes** (on). The config section is `notes`,
  not `ai`: `ai` is the first prototype's section, which room configs still carry as `ai: enabled: false`.
- **The key is kept as the room's other keys are**: `/etc/croom/notes-credentials.json`, mode 600, the room's user's, saved by
  the root helper from **Settings** (typed, **Upload** or **From USB stick**), never in `config.yaml`, never logged, never read
  back to a page, which is told only that there is a key and since when. A server on the organization's network may need none.
  It is not encrypted on the disk: whoever has the card has it, as `SECURITY.md` says of the others. Phase 1: the file is
  `{"speech_key": "...", "text_key": "..."}`, either alone; a typed field left blank keeps the key the room has for that service.
  Phase 4: a third field, `mail_password`, the mail relay's password, saved, kept and never read back as the two keys are; unlike
  a key, it may hold a space. The group gains **Cut the silence out before sending** (`notes.cut_silence`, on) and the mail
  settings, all off or empty until set: **Mail the notes to the organizer** (`notes.mail_enabled`), **Mail relay**
  (`notes.mail_host`), **Mail relay port** (`notes.mail_port`, 587), **How the relay is reached** (`notes.mail_security`: STARTTLS
  required and verified, the default; TLS from the first byte; or no encryption, for a relay on this network only), **Mail relay
  user name** (`notes.mail_user`) and **Sender's address** (`notes.mail_from`).
- **An address outside the network must be `https://`.** One on the organization's network may be `http://`, as self-hosted
  servers mostly are: the sound then crosses that network as it is, and the page that sets the address says so. Phase 1: an
  address that is a name (`whisper.lan`) is placed by the addresses it resolves to, on this network only when every one is in
  the ranges of section 3 (a `.local` name and `localhost` by their text); Settings judges it when it saves, and Check again
  before it sends. A name that resolves to nothing is saved, and Check says it cannot be found and sends nothing.
  Phase 4: the mail relay is placed by the same rule. One outside this network is refused until **Allow services outside this
  network** is on, and must be reached with TLS: implicit TLS, or STARTTLS that the relay must offer (never an unencrypted session
  instead). The relay's certificate and name are always verified against the room computer's trusted authorities, on this network
  as well; there is no setting to skip it. The room connects to the very address it judged. A relay on this network may be reached
  with no encryption, and the setting's help and the card say the notes then cross the network in the clear.
- **Check.** Phase 1: the sentence is read by a synthesized voice, not a person: Flite 2.2, Carnegie Mellon University's speech
  synthesizer (whose licence lets its output be used and shipped freely), voice `slt`, made in a Debian 13 container with
  `flite -voice slt -t "<the sentence>" -o check-recording.wav`; 16 kHz, one channel, 6.4 seconds. The long text is as long as
  the words of a one-hour meeting (about 9,000 words), with a code word at its start and another at its end that the model is
  asked to give back. Check uses the settings as they are saved, and works whether **Meeting notes** is on or off.
  A button sends a recording that ships with the room (a sentence read aloud, never the room's microphone) to the
  speech service and a fixed text to the model, and says what came back, where each one is, and whether the model read a long
  text whole.

## 8. What is worth building

### 8.1 The candidates, ranked

| | Candidate | Worth to the people in the room | On this hardware | Hosted, per one-hour meeting | What it puts at risk | Verdict |
|---|---|---|---|---|---|---|
| 1 | **Notes, a summary and action items after a meeting** | High. It is what people ask a room for, and a meeting with no call has no other way to get it. | The Pi records; words and notes need a machine on the network or a provider. | About $0.2 to $0.6 | A record of what was said: the notice, the storage, the deleting | **First** |
| 2 | **What the room's use says, with no sound** (booked against used, meetings nobody came to) | Useful to whoever runs the rooms; nothing for the people in one | All there: the people count exists, the rest is arithmetic. No model. | Nothing | Nothing new | **Alongside, as its own small item; it is not AI and needs no provider** |
| 3 | **Live captions on the TV, of the room's own making** | Real for a meeting with no call and for a Jitsi server with no transcriber, and for anyone who hears badly. In Zoom and Meet the platform's own captions are already one tap away. | Marginal on a Pi; a graphics card on the network; or a provider | $0.15 to $1.02 | Sound leaving for as long as the meeting lasts, if hosted. Nothing need be kept: the Bavarian authority calls captions without storage the sparing variant. | **Second**, for meetings with no call and for Jitsi |
| 4 | **Live translation of those captions** | High where people do not share a language. Google Meet has its own in some Workspace editions. | Needs 3, then a model for each line | 3, plus about 1 to 22 cents | As 3 | **Third**, after 3 |
| 5 | **A question to the room, typed or spoken** ("join my next meeting", "book this room for an hour") | Low. **Join now**, **Use now** and **Book room** are each one tap, and a tap is never misheard. | A wake word is small. The cost is a microphone that always listens. | Nothing to speak of | The promise itself | **Never spoken. Typed is not worth building.** |
| 6 | **Who a voice belongs to, mood, attention, talk time** | None that outweighs it | | | Biometric data; a practice the AI Act forbids at work; monitoring that needs a works council | **Never** |

### 8.2 What notes cost with a hosted provider (list prices of 2026-11-30)

The assumptions are mine. A one-hour meeting is 9,000 spoken words (150 a minute). I count 1.7 tokens a word, a generous figure
(Anthropic says its newer tokenizer "produces approximately 30% more tokens for the same text"): about 16,000 tokens read,
instructions included. I count 2,000 tokens written, the model's own thinking included. Cost = 16,000 × the price in + 2,000 ×
the price out, each per million.

| Model | The arithmetic | Per meeting |
|---|---|---|
| `claude-haiku-5-5`, `gpt-6-luna` | 0.016 × $0.10 + 0.002 × $0.50 | $0.003 |
| `mistral-small-latest` | 0.016 × $0.15 + 0.002 × $0.60 | $0.004 |
| `gemini-3.5-flash-lite` | 0.016 × $0.30 + 0.002 × $2.50 | $0.010 |
| `mistral-large-4-0` | 0.016 × $0.70 + 0.002 × $2.10 | $0.015 |
| `gpt-6.1-terra` | 0.016 × $1 + 0.002 × $5 | $0.026 |
| `gemini-4-hydrogen` | 0.016 × $1.50 + 0.002 × $7.50 | $0.039 |
| `claude-sonnet-5-5`, `gpt-6.2-sol` | 0.016 × $2 + 0.002 × $10 | $0.052 |
| `claude-opus-5-5`, `gemini-4-carbon` | 0.016 × $4 + 0.002 × $20 | $0.104 |
| `claude-fable-5-2`, `gpt-6.2-astra` | 0.016 × $8 + 0.002 × $40 | $0.208 |

The speech costs more than the notes with every model but the dearest: $0.15 to $0.36 for an hour with most providers (section
7.2). A call has two streams, the room and the call. Sent whole, that is two hours of sound; with the silence cut out of each,
about one, since people take turns. So a hosted hour of notes is about **$0.2 to $0.6**. A room that takes notes of four
one-hour meetings a day, 21 days a month, at $0.27 for speech and $0.05 for notes: 84 × $0.32 = **about $27 a month**.

Translating an hour of captions (row 4 of the table above), counted as 32,000 tokens read and 16,000 written, since each line
goes with a little of what came before: $0.011 with `claude-haiku-5-5`, $0.22 with `claude-sonnet-5-5`.

Self-hosted, the cost is the machine and its electricity. The price of a suitable PC was not looked up.

### 8.3 Never, and why

- **A microphone that always listens, a wake word, spoken commands.** "The camera and the microphone are used by the meeting"
  is the promise people can check by looking at the TV. A room that listens for its name between meetings breaks it for three
  buttons' worth of convenience.
- **Recognizing a person by their voice.** It is the step that makes a voice biometric data (section 5), and it is what
  notetakers are sued over.
- **Mood, attention, engagement.** The AI Act forbids inferring emotions at work.
- **Talk time, or any score per person.** It turns a meeting room into a device that monitors employees.
- **Notes that start without the notice**, or that are started by a schedule, an invitation or the dashboard.
- **Reading Google Meet's captions off its page.** Nobody in the call is told captions are on.
- **Sound kept after it is words**, and **notes sent to the dashboard by default**.

## 9. The first step, as it would work

1. **Off until switched on.** A room whose **Meeting notes** is off, or whose services are not set, shows nothing new anywhere.
2. **The tap.** **Take notes** is on the idle screen for a meeting in the room, and in the meeting screen's top bar in a call
   that allows it (beside **Magnify**: the meeting screen's rows are full at 1280 by 800). It opens a card, not a recording:
   "The room will listen to this meeting: to the people here [and to the people on the call]. The sound goes to *whisper.lan,
   on this network*. The words go to *api.mistral.ai, outside this network*. The notes are kept 24 hours for whoever scans the
   code. Tell everyone before you start." Then **Start taking notes** and **Cancel**.
   Phase 3: built so; in a call the card says "to the people here and to the people on the call" and that the room's name becomes
   "Room name (taking notes)" and it writes in the chat first; beside the next booking's warning the button is its picture alone,
   as **Magnify**'s is, so that the kiosk's bar keeps its one row.
3. **Telling.** The TV's badge, the table's red tile, and on a call the name and the chat message (section 3). A call that
   could not be told has no notes.
4. **Listening.** `pw-record` writes the room's microphone, and on a call what the room's speaker plays, at 16 kHz into a
   folder in memory (`$XDG_RUNTIME_DIR`, which I take from memory to be memory-backed on these systems), never onto the card: a
   power cut loses the recording, by design. **Pause** stops the
   writing and the badge says "Notes paused". Three hours is the longest; then the room stops and writes the notes.
   Phase 2: the room checks where `$XDG_RUNTIME_DIR` is (the mount it is on, from `/proc/self/mountinfo`) and records only when
   that is `tmpfs` or `ramfs`; otherwise Take notes says it cannot record, and nothing falls back to the card. Whether it is in
   memory on a room computer is still not checked (section 13): the installed unit sets it to `/run/user/<uid>`, which
   systemd-logind mounts as tmpfs for the autologin session. That folder is usually a tenth of the memory, so the room also stops
   and writes the notes when less than 24 MB is left there. The three hours are counted from the start, pauses included, so the
   badge cannot stay up for longer. Pause ends a take of `pw-record` and going on starts the next: nothing is recorded between.
   Phase 3: in a call both streams are recorded side by side into the same folder (`take-<n>.wav` and `call-<n>.wav`), each under
   these limits and rules; two streams take twice the memory, so the room stops and writes sooner (about 50 minutes on a 2 GB
   Raspberry Pi). Pause and **Go on** take both; **Go on** reads the call's server again first.
5. **Stopping.** Anyone at the table, with no PIN: **Stop and write the notes**, or **Stop and throw away**. Leaving a call
   stops it. Joining a call on a platform where notes are not offered stops it first, and the table says so. Phase 2: in this
   phase no call allows notes, so any join stops them first (and writes them); so does handing the camera, microphone and speaker
   to the laptop, and the microphone's own stop. **Stop and throw away** asks twice.
   Phase 3: a join still stops notes of a meeting in the room (a join is only ever from no call); notes of a call stop, and are
   written, when the table's **Leave** is tapped (before the room hangs up, so that the call is told), when the call ends or the
   room is removed from it or Jitsi loses it, when the meeting's page is no longer the one told, when the call's recording stops
   by itself, and when its server is taken off the list in Settings. Every stop puts the name back and tells the chat while the
   room is still in the call, the stop of the room software too.
6. **The code.** While notes are being taken the card on the table shows a QR code and a short address. Only an allowed table
   screen is given them, by the rule the camera's live picture already follows: the socket's own address must be that of a
   table screen allowed in **Settings** that checked in within 30 seconds. `/api/status` never carries them. People scan the
   code during the meeting; the page it opens says "The notes will be here when the meeting is over." Phase 2: the code is given
   to that screen only over HTTPS, and notes are started only there: over plain HTTP the link would cross the network in the
   clear every two seconds, which decision 7 keeps the notes page from. A table screen on port 8080 shows the card and says why
   it cannot start; anyone may still pause or stop. A room with no table screen on HTTPS takes no notes.
7. **Writing.** The pieces go to the speech service; each stream's words keep their mark, "In the room" or "On the call", and
   their time. The words go to the model with fixed instructions: write in the meeting's own language; a summary, the
   decisions, the action items with a name only when one was said, the open questions; invent nothing; say where the words
   were unclear. The sound is deleted as each piece becomes words, and after an hour of failed tries in any case. Phase 2:
   the pieces are cut and sent after the stop, not during the meeting; each is cut at the quietest half second (by the mean
   energy of 20 ms frames) of the minute before its ten-minute mark, from the end of the take, so the memory used grows by one
   piece at most. The waits between tries grow from 5 seconds to 5 minutes, and the hour is counted from the first failure of the
   meeting's writing. A refusal, a reply cut at the length limit and words longer than the model's context are not tried again.
   Phase 4: with **Cut the silence out before sending** on (the default), each piece is measured by Silero VAD on the room computer
   before it is sent (32 ms windows, speech from a chance of 0.5 until it falls below 0.35, on one thread). Half a second is kept
   before and after each stretch of speech, where the model is least sure (soft beginnings and ends of words, a breath), and only a
   silence still longer than one second after that is cut, so no cut falls inside a word and each join leaves a second of quiet.
   The piece sent carries the list of what it keeps, and every time the service gives back is mapped through it to the meeting's
   own clock. A piece with no speech in it is not sent; the notes page says that stretch was silent. A measure that fails sends the
   piece whole. In a call each stream is cut by itself. Measured on the four recordings that ship with the room and its tests, all
   read by a synthesized voice: 67.9 seconds recorded, 41.0 sent once cut (`silence-recording.wav`, four sentences with silences of
   up to 12 seconds, 33.3 to 13.5; `call-recording.wav` 13.5 to 7.8; `room-recording.wav` 14.7 to 13.4; Check's recording 6.4 to
   6.4). The measure took about 3.4 ms for each second of sound on one thread of an Intel Core i7-8700, a development PC and not a
   Raspberry Pi: about 12 seconds for an hour. Its time on a Pi was not measured.
   Phase 3: in a call each stream is sent in its own pieces, and the words are merged in time order. The fixed instructions gain
   one sentence when there are words from the call: the room's microphone may also have picked up the call from the room's
   speaker, so the same words may appear under both marks, to be counted once. That the double is removed is not claimed
   (section 13).
8. **Keeping.** The notes and the words are one file in `/var/lib/croom/notes/`, mode 600, encrypted (AES-GCM, with the
   `cryptography` library the room already has) with a key that is only in the link. The room keeps the file under a hash of
   the link's first half and never keeps the key. So the room's own user, a copy of the card, and a later bug in a route
   cannot read a meeting's notes; only a holder of the link can. The file is deleted after the hours set, looked at every
   minute and at each start. Phase 2: the id is 96 random bits and the key 128, both from Python's `secrets`, each in URL-safe
   base64 (16 and 22 characters). A guesser must find an id first, and every wrong one is the same 404: 2^96 ids at a million
   tries a second is about 2.5 × 10^15 years, against notes kept 168 hours at most. Whoever has the card has the files and their
   names, and must find a 128-bit AES key, the work AES-128 is trusted for. The link stays short enough for the QR code the room
   already draws (106 characters at most). The file's name, the SHA-256 of the id, and its header (the hour it is deleted) are
   sealed with it, so a file copied under another name opens with no link. The room holds the link in memory while the notes are
   taken and written, and lets go of it then; for notes that could not be written it keeps, until their hours are over, a hash of
   the key (never the key), so that the page can say there are none.
   Phase 4: the notes may also be mailed, in addition to this copy, to the organizer of the booking under way, and to nobody else:
   only when **Mail the notes to the organizer** is on in Settings, when exactly one booking of the room's calendar is under way and
   the calendar gives its organizer's address (not the room's own), and when the person at the table ticks it for this meeting, on
   the card, with a tick that is off each time ("Also mail the notes to the organizer (anna@example.org) through mail.example.org,
   on this network"). The address is shown only to the allowed table screen over HTTPS, the rule of the code; other screens see
   that mail was asked for, not to whom, and `/api/status` says nothing of it. The mail is plain text: a subject with the room's
   name and the date, the notes, the words only when they are kept, the line "Written by a language model from this room's
   recording. Check it against what you remember.", and the hour the room's own copy is deleted. Never the link. A mail is a copy
   the room cannot delete, and the card and the setting's help say so. A failure that may pass is tried again after 30 seconds,
   90 seconds and 3 minutes; a refusal that will not pass ends the tries; then the notes page says in words that the mail could not
   be sent, and nothing else changes.
9. **Reading.** `https://<room>:8443/notes/<id>/<key>`: the notes, the words under **What was said**, **Copy**, **Download**,
   **Delete now**, the hour they will be deleted, and one line: "Written by a language model from this room's recording. Check
   it against what you remember." A wrong link is a 404 like any other. No route lists notes. Phase 2: the id's hash is compared
   with every file's name in constant time, and a miss decrypts a dummy as a wrong key would be decrypted, so a wrong id and a
   wrong key take the same steps; the page sends no Referer and is not cached; the plain HTTP port serves no notes path; and the
   access log writes a notes page's path as `/notes/…`, with no Referer.
10. **What the journal and the dashboard learn.** The journal: that notes started and stopped, how long, and to which hosts
    the sound and the words went. Never a word of them, and never a notes link. The dashboard: nothing. Phase 2: the journal's
    lines come from a logger of their own that writes at INFO whatever the agent's level, as Zoom's dialogs do. Phase 4: the
    journal also says how many seconds were recorded and how many sent, and that a mail was sent or not, through which relay host
    and why; never the recipient's address and never a word of the notes.

Considered and left out of the first step: a chime in the room when notes start (the Spanish and Baden-Württemberg texts both
name a sound; the badge is the first answer, and a chime would be sent into the call by the room's own microphone); a word in
the chat from the far end that stops the notes by itself (the room reads Meet's chat only while its panel is open, so it could
not be promised everywhere); names from the platform's "who is speaking" events.

## 10. The first prototype's code

`src/croom/ai` is code from the first prototype that nothing uses, and nothing here builds on it. Read once, for what it claimed:

- It is about the camera, not about language: five detection back ends (Hailo, Coral, NVIDIA, OpenVINO and the plain processor),
  an auto-framing engine, speaker tracking from sound levels, gesture recognition, camera control, and a "privacy mode". The
  room's real framing and people count are in `croom.devices`. "Transcription" and "meeting insights" appear in it only as two
  names in a list of features a privacy mode could switch off.
- `src/croom/integrations/vexa.py`, equally unused, is a client for a self-hosted transcription platform: 16 kHz sound over a
  WebSocket, with classes for a summary and action items. It was never given a microphone.
- `core/config.py` still reads the prototype's `ai` section. The first prototype's planning documents (`docs/roadmap/`) list a
  wake word and voice commands.

**Worth keeping, as ideas only:** that an indicator shows whenever such a feature runs (its `show_indicator`: here the badge on
the TV); that the model for speech runs on a server of the organization's and not on the Pi; and 16 kHz, one channel, as the
sound's form. **Not worth keeping:** the code, the accelerator back ends, privacy by timetable, gestures, and voice commands,
which section 8.3 says never to build.

## 11. Phases

Each is one pull request, small enough to verify by itself. Everything outside the room computer is tested against a stand-in,
and every document says "verified against stand-ins only" until someone has run it in a room.

| | What it contains | How it is tested | What a person can check when it lands |
|---|---|---|---|
| **0** | The owner's decisions (section 2), written into this note. The public words (section 12) agreed. No code. **Done on 2026-11-30.** | | |
| **1** | **The services, and no microphone.** The interface of 7.3, the two provider files, the **Meeting notes** group in **Settings**, the key file through the root helper, **Check**, and "on this network" or "outside this network" from the address. | A stand-in server (aiohttp, as the Microsoft 365 tests have) that answers `/v1/audio/transcriptions`, `/v1/chat/completions` and `/v1/messages` in the documented shapes, and misbehaves on request: a 401, a 429, a timeout, a refusal, a reply cut short, a model that read less than it was sent. An outside address refused while the switch is off. The key never in a log, a page or `config.yaml`. | **Check** says what each service answered and where it is. Nothing can be recorded yet. |
| **2** | **Notes of a meeting in the room.** **Built on 2026-11-30, tested against stand-ins only.** The card, the badge on the TV, the red tile, Pause, the two Stops, the three-hour limit, the pieces, the writing, the encrypted file, the code for the allowed table screen only, the notes page on the HTTPS port, the deleting. | `pw-record` behind the runner the sound tests already fake, writing a WAV that ships with the tests. The stand-in services. The page in a real browser at 1280 by 800. The store: no file opens without the link, each is gone on time, no route lists them, `/api/status` says only that notes are on. The reference, the privacy words and `SECURITY.md` held to the code by `tests/unit/docs`. | A whole meeting's notes, on a development machine with a microphone and a stand-in or a real service |
| **3** | **A call on the organization's Jitsi server** (Jitsi Meet is on `main` since #63). **Built on 2026-12-01, tested against stand-ins; the name and the chat message also tried against a self-hosted Jitsi Meet in containers.** The second stream, the name, the chat message with its confirmation, stopping on leave. | The Jitsi stand-in the provider's tests have (`jitsi_stub.py`), taught to confirm or to swallow the chat message and the name. A fake runner for the second stream. | Notes of a Jitsi call, both sides marked |
| **4** | **Less sound sent, and mail.** **Built on 2026-12-01, tested against stand-ins only.** Silence cut on the Pi before sending; notes mailed to a booking's organizer through a relay the organization names, if the owner chose (b) in decision 2. | Recordings with known silences. A stand-in mail server. | The same notes for fewer minutes billed; a mail that arrives |
| **5** | **Zoom and Google Meet**, only as the owner decides in 1: Zoom's own captions as text; Google's own transcript, or the room's own recording with its own notice. | The Zoom stub taught the caption event. A stand-in for Google's Meet API, as its participants list has. | Depends on the decision |
| **Later** | Captions of the room's own making for a meeting with no call and for Jitsi, then translation; speech on the Pi itself for a room with nothing else. Each needs its own note: a stream is another interface, and captions on the TV are another promise. | | |

A real room is needed to learn what no stand-in can say: how well a table microphone is understood, whether the call's sound
stays out of the microphone's stream, what a Pi in a call can spare. Phase 4 adds: how well Silero VAD tells a table microphone's
speech from a real room's noise, how long it takes on a Raspberry Pi, and whether a real relay delivers the mail.

## 12. What changes in the documents when it lands

Nothing changes with this note. When phase 2 is merged, and not before:

**The privacy page** (`site/lib/locales/en/site.ts`, `privacy`, "Camera and microphone"). The first paragraph becomes these
four, in exactly these words:

> The camera and the microphone are used by the meeting, in the meeting's own page. Croom does not record or transcribe a meeting
> unless Meeting notes is switched on in the room's Settings and a person in the room then starts it for that one meeting.
>
> Meeting notes is off until you switch it on. While a room takes notes, its TV and its table screen say so, and in a call the
> room tells the other people in its name and in the chat. The room then sends the sound of that meeting to the speech service
> you chose, and its words to the language model you chose, and to nobody else. If both run on your own network, nothing leaves
> it. If you chose a hosted service, that service receives the sound or the words and keeps them under its own terms, and the
> table screen names it before anyone starts.
>
> The sound is deleted as soon as it has been turned into words. The words and the notes stay on the room computer for 24 hours,
> unless you set another time, and can be read only with the link the table screen showed during the meeting. Then they are
> deleted. None of it is sent to us, and none of it to your dashboard.
>
> If you switch on Auto framing or the people count, the room computer also looks at the camera's picture itself, to find where
> people are or how many there are. It keeps a number, never a picture.

The last of the four is true today and missing today; it can go in at once. "In a call" means a Jitsi call until phase 5.

**"What a room talks to"**, on the same page, gains: "The speech service and the language model you chose, only while a room
takes notes. Meeting notes is off by default." **"Keys"** gains the key of those services.

**The question "Does the room listen or record?"** (among the home page's questions): "Not unless you switch it
on. The camera and the microphone are used by the meeting. With Meeting notes switched on in Settings, a person in the room can
have the room take notes of one meeting: the TV says so, the sound goes to the speech service you chose and nowhere else, and
it is deleted once it is words."

**The sovereignty page** (`site/lib/sovereignty/en.ts`). "The keys" names the new key. "What still depends on someone else"
gains: "AI services, if you choose a hosted one. Meeting notes can run on a model on your own network, and then nothing leaves
it. A hosted provider receives the sound or the words of each meeting it is used for." "Does Croom keep my meetings in-house?"
gains a sentence: notes follow the services chosen. "Does Croom send data to its makers?" still answers no, and its list of
what a room talks to gains the two services, "if you switch Meeting notes on".

**The roadmap** (`site/lib/roadmap/en.ts`): "ai-with-your-provider" keeps captions and translation as what is coming, and notes
move to what a room does, with "verified against stand-ins only" for as long as that is true.

**`SECURITY.md`.** The line on keys names the notes key. A new line: "**Meeting notes**, when switched on, are kept on the room
device for a set time, encrypted with a key that is only in the link shown on the table screen. Whoever has that link reads
them; without it the kept file cannot be read, by the device's own user or by whoever has the SD card. The sound and the words
cross your network to the services you set, unencrypted if their address is an `http://` one, and go beyond it if those are
hosted." A way to read notes without the link joins the list of what is treated as a
vulnerability.

Phase 4: "What a room talks to" gains the mail relay the organization names, only when a person at the table asks for the notes
to be mailed; "Keys" gains the relay's password; and the paragraph on what is kept says that a mailed copy is the organizer's and
is not deleted by the room. `SECURITY.md` says the same, and that an outside relay is reached only with verified TLS.

**The rest.** `docs/reference.md` (a section, the room's files, the config table, the routes), the quick start if the first-run
screen mentions it, a guide with its PDF, the ten translations of each sentence above, the site's published copy under `docs/`,
and the needles in `tests/unit/docs` and the site's tests that hold today's sentence.

## 13. What I could not establish

- **Zoom.** Whether Zoom counts a room that people sit in, and that also takes notes, as a human use or as an "AI notetaker".
  Whether keeping its caption text is "creating copies" under its API terms. Whether the web SDK's caption event names the
  speaker in the client view the room uses (the component view's does), and whether it fires when another account hosts.
  Whether a guest's account can read a summary or a transcript by API. Zoom's help articles were read through a tool that
  summarizes pages, not as written.
- **Google.** Whether Google applies its "automated means" clause to a signed-in browser. How long the paid Gemini API keeps
  what it logs. Vertex AI's prices.
- **Jitsi.** The terms of Jitsi as a Service (8x8's site refused every request). The command by which a room would change its
  name during a call (`displayName`) is from memory and was not looked up. Phase 3: looked up on 2026-12-01 and tried. The
  handbook's command is `displayName`, "Sets the display name of the local participant", with the new name as its one argument
  ([IFrame API commands](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe-commands/)); `sendChatMessage` takes the
  message and an empty `to` for the whole group. The events that report them are `displayNameChange` (`id`, `displayname`) and
  `outgoingMessage` (`message`, `privateMessage`) ([IFrame API events](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe-events/)).
  The handbook does not say that `displayNameChange` comes for one's own name; a self-hosted server (release `stable-11509-1`, in
  containers) sent it for the room's own id within milliseconds, sent `outgoingMessage` for the room's own message, showed both to
  a second participant (the message under the new name), kept the first 50 characters of a longer name, and named a room that had left under the new name by its own name when it joined
  again (Jitsi keeps its settings in the browser, but the join's `userInfo.displayName` wins).
- **Prices and terms.** Azure OpenAI's and most of Amazon Bedrock's prices; how long Azure's abuse monitoring keeps data;
  whether Mistral's paid plan trains by default; what Mistral keeps of sound. OpenAI's, Google's and the speech providers'
  pages were read through the summarizing tool: every figure should be read again on the day anything is published.
- **The Pi.** whisper.cpp's speed on a Pi 5; any model's speed on a Pi that is in a call; a multilingual model on a Pi; how any
  small model does with a table microphone in a real room (the published error rates are for read speech).
- **Sound.** Whether PipeWire on Raspberry Pi OS records what a sink plays with `stream.capture.sink` as the example code says.
  Phase 3: PipeWire's documentation of its loopback module names the property for this (section 4.2), and the room uses it with
  the default sink; it was not run on any machine, nor checked that WirePlumber links such a stream with no target to the
  default sink's monitor.
  Whether `$XDG_RUNTIME_DIR` is in memory on a room computer.
  Whether the speakerphone removes the call from the microphone's stream as PipeWire hands it over, or the room would
  transcribe the far end twice.
- **Software.** Whether Ollama reports the number of tokens it really read when it cuts a long prompt. Whether Mistral's
  address takes the OpenAI call unchanged: its documentation does not claim so in words. Phase 1 answered one question and
  added one: whisper.cpp's server takes OpenAI's request once its path is moved (tried in a container); llama.cpp's server
  refuses a text longer than its context rather than cutting it, and on a processor with no graphics card a model of 1.5 billion
  parameters did not read the hour's text within Check's 180 seconds, so how long a self-hosted model needs on a room's server
  is to be seen. 2026-12-08: on one workstation's processor a model of 4 billion parameters needed 681 seconds; the language
  model's limit is now a setting (section 7.3). How long a room's own server needs is still its own to measure, with Check.
- **The law.** Where the EU-US Data Privacy Framework stands today. Whether Germany's StGB §201 covers words turned to text
  with no sound kept. France's and the Netherlands' criminal law on recording was not read. The EU's own site refused
  automated reading: the GDPR's words are from the United Kingdom's copy of the original text, the AI Act's from the
  Commission's service desk.
- **Hardware prices.** What a PC that can run both models costs.
- **Everything practical.** Nothing was run for this note: no recording, no model, no service, on any hardware. Phase 1 was
  tested against stand-ins, and tried by hand against whisper.cpp's and llama.cpp's servers in containers on a development
  machine; no hosted provider was called. Phase 2 was tested against a stand-in for `pw-record` and stand-in services: no
  microphone was recorded and no room was used. Phase 3 was tested against the Jitsi stand-in, a stand-in for `pw-record` for both
  streams and stand-in services; the name and the chat message were tried against a self-hosted Jitsi Meet in containers with a
  second browser as the other person. No call was recorded, and no speaker, microphone or room was used. Phase 4 was tested
  against a stand-in mail server written for the tests, stand-in services, a stand-in for `pw-record` and recordings read by a
  synthesized voice, with Silero VAD itself on a development PC: no real relay, mailbox, microphone or Raspberry Pi was used.

## 14. How this was looked up

One research pass on 2026-11-30 fetched the pages below. The quotes from Zoom's Meeting SDK page, Zoom's caption event,
Google's Meet release note and Google's captions help page were checked again in the saved text of those pages. Anthropic's
documentation, Microsoft Learn, AWS's documentation, llama.cpp's README, Mistral's legal pages, the Jitsi handbook and the legal
texts were read as written. OpenAI's, Google's, Zoom's help center, Ollama's, vLLM's and most speech providers' pages were read
through a tool that summarizes a page, so their quotes are short extracts. The Raspberry Pi speech figures were read off a bar
chart in workshop slides and are approximate.

## 15. Sources (all read 2026-11-30)

**Meeting platforms.**
[Zoom Meeting SDK for web](https://developers.zoom.us/docs/meeting-sdk/web/) ·
[Zoom content access requirements](https://developers.zoom.us/docs/distribute/sdk-feature-review-requirements/) ·
[Zoom API License and Terms of Use](https://www.zoom.com/en/trust/legal/zoom-api-license-and-tou/) (July 16, 2025) ·
[Zoom Terms of Service](https://www.zoom.com/en/trust/terms/) (August 11, 2023) ·
[Zoom web SDK listener reference](https://marketplacefront.zoom.us/sdk/meeting/web/functions/ZoomMtg.inMeetingServiceListener.html) ·
[Zoom RTMS](https://developers.zoom.us/docs/rtms/meetings/) ·
[Zoom SDK notices](https://developers.zoom.us/docs/meeting-sdk/ui-notices/) ·
[Google Terms of Service](https://policies.google.com/terms) (July 30, 2026) ·
[Google Workspace Acceptable Use Policy](https://workspace.google.com/intl/en/terms/use_policy.html) (October 12, 2026) ·
[Meet release notes](https://developers.google.com/workspace/meet/release-notes) ·
[Meet REST API artifacts](https://developers.google.com/workspace/meet/api/guides/artifacts) ·
[Meet captions](https://support.google.com/meet/answer/15077804) ·
[Meet transcripts](https://support.google.com/meet/answer/12849897) ·
[Meet "Take notes for me"](https://support.google.com/meet/answer/14754931) ·
[Jitsi IFrame API events](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe-events/) ·
[Jitsi IFrame API commands](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe-commands/) (read 2026-12-01) ·
[Jitsi transcription](https://github.com/jitsi/handbook/blob/master/docs/devops-guide/transcription.md) ·
[Jitsi's new transcription architecture](https://jitsi.org/blog/a-new-architecture-for-transcription-and-more/) ·
[meet.jit.si terms](https://jitsi.org/meet-jit-si-terms-of-service/).

**Language models.**
[Anthropic models](https://platform.claude.com/docs/en/about-claude/models/overview) ·
[Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) ·
[Anthropic and the OpenAI SDK](https://platform.claude.com/docs/en/api/openai-sdk) ·
[Anthropic on training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) ·
[Anthropic on retention](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) ·
[Anthropic data residency](https://platform.claude.com/docs/en/build-with-claude/data-residency) ·
[OpenAI pricing](https://developers.openai.com/api/docs/pricing) ·
[OpenAI on your data](https://developers.openai.com/api/docs/guides/your-data) ·
[OpenAI data residency](https://developers.openai.com/api/docs/guides/data-residency) ·
[Gemini API pricing](https://aistudio.google.com/docs/pricing) ·
[Gemini API terms](https://aistudio.google.com/docs/terms) ·
[Vertex AI data governance](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/data-governance) ·
[Mistral pricing](https://docs.mistral.ai/inference/pricing) ·
[Mistral on training](https://help.mistral.ai/en/articles/347617-do-you-use-my-user-data-to-train-your-artificial-intelligence-models) ·
[Mistral privacy policy](https://legal.mistral.ai/terms/privacy-policy) ·
[Azure OpenAI data privacy](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy) ·
[Azure OpenAI v1 API](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/api-version-lifecycle) ·
[Bedrock data protection](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html) ·
[Bedrock data retention](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html) ·
[Bedrock chat completions](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-chat-completions.html) ·
[Ollama OpenAI compatibility](https://docs.ollama.com/api/openai-compatibility) ·
[Ollama context length](https://docs.ollama.com/context-length) ·
[llama.cpp server](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/tools/server/README.md) ·
[vLLM OpenAI-compatible server](https://docs.vllm.ai/en/latest/serving/online_serving/openai_compatible_server/).

**Speech and hardware.**
[faster-whisper](https://github.com/SYSTRAN/faster-whisper) ·
[Whisper on Raspberry Pi, workshop slides](https://botyue.github.io/docs_25/paper_slides/SEC25_RaspPi_slides.pdf) ·
[Moonshine](https://github.com/moonshine-ai/moonshine) ·
[Silero VAD](https://github.com/snakers4/silero-vad) ·
[Speaches](https://github.com/speaches-ai/speaches) ·
[vLLM speech to text](https://docs.vllm.ai/en/latest/serving/online_serving/speech_to_text/) ·
[whisper.cpp server](https://github.com/ggml-org/whisper.cpp/blob/master/examples/server/README.md) ·
[Voxtral Mini 4B Realtime](https://huggingface.co/mistralai/Voxtral-Mini-4B-Realtime-2602) ·
[Raspberry Pi on Gemma and LiteRT](https://www.raspberrypi.com/news/mastering-edge-ai-on-raspberry-pi-with-litert-and-gemma/) ·
[LLM benchmarks on small computers](https://github.com/geerlingguy/ai-benchmarks) ·
[Raspberry Pi AI HAT+ 2](https://www.raspberrypi.com/products/ai-hat-plus-2/) ·
[an independent test of it](https://jeffgeerling.com/blog/2026/raspberry-pi-ai-hat-2) ·
[Hailo's Whisper port](https://github.com/hailocs/hailo-whisper) ·
[OpenAI deprecations](https://developers.openai.com/api/docs/deprecations) ·
[Voxtral 3](https://mistral.ai/news/voxtral-3) ·
[Deepgram pricing](https://deepgram.com/pricing) ·
[Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/) ·
[Google Speech-to-Text pricing](https://cloud.google.com/speech-to-text/pricing) ·
[AssemblyAI pricing](https://www.assemblyai.com/pricing) ·
[PipeWire's pw-cat](https://docs.pipewire.org/page_man_pw-cat_1.html) ·
[PipeWire's loopback module](https://docs.pipewire.org/page_module_loopback.html) (read 2026-12-01).

**The law and the practice.**
[GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) ·
[EDPB Guidelines 05/2020 on consent](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf) ·
[AEPD, AI voice transcription (II)](https://www.aepd.es/en/press-and-communication/blog/ai-voice-transcription-ii-accountability-rights-and-transparency) (April 20, 2026) ·
[BayLDA, report for 2025](https://www.lda.bayern.de/media/baylda_report_15.pdf) ·
[LfDI Baden-Württemberg, AI transcription of council meetings](https://www.baden-wuerttemberg.datenschutz.de/wp-content/uploads/2026/06/Leitfaden-Ki-Transkription-Gemeinderat-260611.pdf) ·
[BetrVG](https://www.gesetze-im-internet.de/englisch_betrvg/englisch_betrvg.html) ·
[Code du travail L2312-38](https://code.travail.gouv.fr/code-du-travail/l2312-38) ·
[Code du travail L1222-4](https://code.travail.gouv.fr/code-du-travail/l1222-4) ·
[StGB §201](https://www.gesetze-im-internet.de/stgb/__201.html) ·
[18 U.S.C. §2511](https://www.law.cornell.edu/uscode/text/18/2511) ·
[Reporters Committee recording guide](https://www.rcfp.org/introduction-to-reporters-recording-guide/) ·
[In re Otter.AI Privacy Litigation, order of August 13, 2026](https://storage.courtlistener.com/recap/gov.uscourts.cand.454675/gov.uscourts.cand.454675.68.0.pdf) ·
[Cruz v. Fireflies.AI, as reported](https://natlawreview.com/article/lawsuit-alleges-firefliesai-corp-illegally-collects-biometric-data-virtual-meetings) ·
[AI Act, Article 5](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-5) ·
[AI Act, Annex III](https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3) ·
[Microsoft Teams, consent to recording](https://learn.microsoft.com/en-us/microsoftteams/participant-agreement-recording-transcription) ·
[Google Meet hardware, notes from the touch controller](https://workspaceupdates.googleblog.com/2026/08/control-take-notes-for-me-directly-from-Google-Meet-hardware-touch-controllers.html).
