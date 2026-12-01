# Meeting notes, phase 4: less sound sent, and the notes by mail to the booking's organizer: implementation plan

**Goal:** two things, each independent of the other. (A) Before a piece of the recording goes to the speech service, the room
computer cuts the silence out of it, so that fewer minutes are sent and billed, and the words keep their true time in the
meeting. (B) A person at the table may tick, for one meeting, that the notes are also mailed to the organizer of the booking under
way, through a mail relay the organization names in **Settings**. The room's own encrypted copy is kept as before: the mail is in
addition (decision 2: (a) first, (b) next).

**Spec:** `docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md`: section 6 (telling speech from silence on the room
computer), decision 2 (mail to the booking's organizer next, never the dashboard), decision 5 (the three hands), and the row "4" of
section 11. Where this departs from the spec, the spec's sentence changes with it and says "Phase 4:".

## Part A: the silence cut out before sending

- **The measure.** Silero VAD, the model file `silero_vad.onnx` of release v6.3 of `snakers4/silero-vad` (MIT), 2.2 MB, shipped
  with the room in `src/croom/notes/models/` with a `CREDITS.md` beside it that gives its source, version, licence and SHA-256.
  It runs with the `onnxruntime` the room already has, on one thread (the room's other cores stay with the call and the TV), and
  gives the chance of speech for each 32 ms of sound (512 samples at 16 kHz, with the 64 samples before each as its context, as
  Silero's own code feeds it). Its state starts afresh with each piece.
- **What is speech.** A window is speech from a chance of 0.5, and speech goes on until the chance falls below 0.35 (Silero's own
  rule: the threshold, and 0.15 below it to end). A stretch of speech of a single window is kept too: a click costs a fraction of
  a second, a short "yes" that is dropped costs a word.
- **What is cut, and what is kept.** Half a second is kept before and after every stretch of speech: the model decides per 32 ms
  and the soft beginnings and ends of words (a breath, an "f", a final "t") are where it is least sure, and a speech service hears
  a word better with a little sound around it. Silero's own default margin is 30 ms, tuned for tight cuts, not for safety. Then
  only a silence that is still longer than one second is cut: the pauses between sentences stay, and no word has a second of
  silence inside it, so no cut falls inside a word. Each cut leaves a second of quiet between the two parts it joins (the two
  margins), so the speech service never hears the end of one sentence glued to the next.
- **The times stay true.** A cut piece carries the list of the stretches it keeps (`spans`: where each starts in the meeting, where
  it starts in the piece sent, how long it is). Every time the speech service gives back is in the piece sent; it is mapped back
  through that list to the meeting's own clock ("In the room, 00:14:05"). A time that falls in a join belongs to the stretch that
  follows it.
- **A piece with no speech in it** is not sent at all. The notes keep, beside the words, where the silent pieces were
  (`silent`: from, to, which stream), and the notes page says "From 00:10:00 to 00:20:00 no speech was heard in the room, so nothing
  of it was sent." A meeting whose every piece is silent has no notes: "No words were heard in the recording" (phase 2's words).
- **A measure that fails** (the model file missing or unreadable, `onnxruntime` failing): the piece is sent whole, as in phase 2,
  and the journal says once that the silence was not cut. The cut never stands between a meeting and its notes.
- **On a call** both streams are cut, each by itself, and each stream's silent pieces are said under its own mark.
- **The setting.** **Cut the silence out before sending** (`notes.cut_silence`, on), in the Meeting notes group. Its help says what
  it does and what it risks: very quiet or distant speech that the model takes for silence is not sent, and so is not in the words.
- **The journal** says how many seconds of sound were recorded and how many were sent, for each meeting, never a word.
- **The test recordings.** A new one, `tests/unit/notes/silence-recording.wav`, made like phase 1's and phase 3's: sentences read by
  Flite 2.2's voice `slt` in a Debian 13 container, with known silences between them, written into a WAV by a script kept beside
  the tests (`tests/unit/notes/make_silence_recording.py`, which records each sentence's place). No recording of a real person.
- **Measured and reported.** On the shipped recordings: the seconds sent with and without the cutting, and how long the cutting
  took on this development machine (an x86-64 PC, not a Raspberry Pi), written into the spec's section 6 and the reference.

## Part B: the notes by mail to the organizer

- **Off by default.** New settings in the Meeting notes group: **Mail the notes to the organizer** (`notes.mail_enabled`, off), **Mail
  relay** (`notes.mail_host`, a host name or address), **Mail relay port** (`notes.mail_port`, 587), **How the relay is reached**
  (`notes.mail_security`: `starttls`, "STARTTLS, required and verified", the default; `tls`, "TLS from the first byte"; `none`, "No
  encryption: only for a relay on this network"), **Mail relay user name** (`notes.mail_user`, blank for no sign-in) and **Sender's
  address** (`notes.mail_from`). The relay's password is a third field of the notes key file, `mail_password`, saved by the root
  helper exactly as the other two keys are (typed, **Upload** or **From USB stick**): never in `config.yaml`, never logged, never
  read back. A typed field left blank keeps what the room has. Unlike a service's key, a password may hold a space.
- **Where the relay is**, by phase 1's rule (`croom.notes.network`): by the address's text, or by every address its name resolves
  to. A relay outside this network is refused until **Allow services outside this network** is on, and must be reached with TLS
  (`tls`, or `starttls`); `none` is refused for it. Settings refuses both when it saves (by the text, and in the room software by
  what the name resolves to), and the room judges again before each try, by what the name resolves to then, and connects to the
  very address it judged (not a second lookup). A relay on this network may be reached with `none`: the setting's help, the card
  and the reference say the notes then cross the network in the clear.
- **TLS is never optional once chosen.** `starttls`: the relay must offer STARTTLS, or nothing is sent (never an unencrypted
  session instead). Both ways verify the relay's certificate and its name against the room computer's trusted authorities, for a
  relay on this network as well: there is no setting to skip it. (A relay with a certificate of the organization's own authority
  needs that authority in the room computer's trust store. Decision taken here; the owner may prefer a lighter rule on the
  network.)
- **Who receives it.** The organizer of the booking under way, and nobody else. The room reads its calendar's bookings: exactly one
  booking under way now, not all day, not cancelled, whose organizer's address the calendar gives (Google's `organizer.email`,
  Microsoft 365's `organizer.emailAddress.address`), and that address is not the room's own (its calendar's address, its room
  mailbox, a Google service account). Two bookings under way at once, or a booking the room made itself at the door sign or the
  room page (its organizer is the room), give no organizer and no mail. Never the attendees, never an address typed at the table,
  never one from the call. The organizer is taken at **Start taking notes** and held in memory with the notes in hand; the request
  only says yes or no.
- **The third hand stays.** The card has a tick that is off each time it opens: "Also mail the notes to the organizer
  (anna@example.org) through mail.example.org, on this network", and under it "A mail is a copy the room cannot delete." The address
  is shown only to the room's allowed table screen over HTTPS (the rule of the notes link); every other screen sees "the booking's
  organizer", and, while notes are taken, that mail was asked for, not to whom. `/api/status` says nothing of it. With mail on in
  Settings and no organizer to mail, the card says why in one line ("No booking under way names an organizer, so the notes cannot be
  mailed.") and has no tick.
- **What is mailed.** Plain text, UTF-8, to the organizer alone (no Cc, no Bcc; the envelope's one recipient is the organizer). The
  subject: the room's name and the date. The notes; the words only when **Keep the words with the notes** is on; the silent
  stretches; the line "Written by a language model from this room's recording. Check it against what you remember."; and the hour
  the room's own copy is deleted. **Never the notes link**: the link is the key. The words of the mail are in the room's language,
  from the room screens' catalogs, as the call's chat message is.
- **When.** Once the notes are written and kept, the mail goes in a task of its own. A failure that may pass (the relay cannot be
  reached, drops the connection, answers 4xx) is tried again after 30 seconds, 90 seconds and 3 minutes: four tries over about five
  minutes. A refusal that will not pass (the sign-in refused, the recipient refused, no STARTTLS, a certificate that does not
  verify, a relay the rule refuses) ends the tries at once. Then the notes page says, in words, that the mail could not be sent and
  why, and nothing else changes: the notes stay on the room computer for their hours. A stop of the room software while the mail is
  being tried gives it up, and the journal says so. What the notes page says of the mail is held in memory by the file's name until
  the notes' hours are over (no key, no address).
- **The journal** says that a mail was sent, or could not be, through which relay host and why; never the recipient's address, never
  the sender's password, never a word of the notes.
- **Standard library only.** `smtplib` in a thread, through `ssl.create_default_context()`; no new dependency.

## Steps, each a commit

1. This plan, and the spec's "Phase 4:" sentences.
2. Part A: `croom.notes.silence`, the model and its credits, the package data, the container install's check, the setting, the
   writing's cut and its times, the notes page's silent stretches; tests with the new recording.
3. Part B: the mail settings and their rule, the key file's third field, `croom.notes.mail`, a stand-in SMTP server for the tests
   (asyncio; STARTTLS and implicit TLS under a certificate the test makes; refusing the login, refusing the recipient, dropping the
   connection, offering no STARTTLS, answering 4xx). The draft pull request opens here.
4. The card's tick, the routes, the organizer from the calendar, the notes page's word on the mail; the card and the Settings group
   in Chromium at 1280 by 800.
5. The room screens' catalogs, in ten languages, for every new word.
6. The documents: the reference, `SECURITY.md`, `README.md`'s Meeting notes row, `AGENTS.md` rule 5, the guides that describe the
   card (page, PDF and Markdown copy), and the website in eleven languages (the privacy page, the sovereignty page where a sentence
   becomes untrue), after `git merge origin/main`.

## What is verified, and what is not

Against stand-ins only: a stand-in mail server written for the tests, stand-in speech and language services, a stand-in for
`pw-record` writing WAV files made with a synthesized voice. No real relay, no real mailbox, no real microphone, no Raspberry Pi.
How well Silero tells a table microphone's speech from a real room's noise is not known.
