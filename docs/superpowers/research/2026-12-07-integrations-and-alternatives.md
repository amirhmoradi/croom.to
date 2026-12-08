# Vexa, its alternatives, and the integrations worth adding

Research note, 2026-12-07. It records what was looked up and what follows from it for Croom. It is not a design: each item
it recommends gets its own spec in `../specs/` before anything is built, and the public roadmap (`site/lib/roadmap/`) lists them.

**The short of it:** the Vexa prototype is not worth reviving, because Vexa solves a problem Croom decided not to take on
(a bot that joins Zoom, Google Meet and Teams calls). The useful part of that space, a speech service and a language model on
the organization's own machines, Croom can already call. What people who host their own tools will look for first are
other things: a calendar on their own server, call services they run themselves, building systems, fleet alerts, and updates
they control. Those are the items below.

## 1. The Vexa prototype

`src/croom/integrations/vexa.py` (with `tests/unit/integrations/test_vexa.py`) is first-prototype code that nothing uses. It
sends 16 kHz sound over a WebSocket to a Vexa server and has classes for a summary and action items. It was never given a
microphone. The AI design note already sets it aside ("Not worth keeping: the code", `../specs/2026-11-30-ai-in-the-room-design.md`,
section 10). It probably never matched a real Vexa interface either: Vexa's own README still marks WebSocket streaming of
transcripts as planned, with polling today.

Removing it is a separate decision for the owner, like the rest of the first prototype's code (`AGENTS.md`: do not fix it in
passing).

The prototype's code was removed on 2026-12-08 (#94).

## 2. Vexa today

From its README and release pages, read 2026-12-07:

- **What it is.** An Apache-2.0 meeting bot and transcription server, version 0.12 and 0.13. A bot joins a Google Meet,
  Microsoft Teams or Zoom call as a participant and streams what is said, with who said it. Jitsi Meet support is
  "built and offline-proven; live validation pending". An agent layer builds a Markdown knowledge base from meetings.
- **What it is made of.** An API gateway, a meetings API, an agents API, a runtime that starts each bot in its own container,
  an admin API, Postgres, Redis and object storage. Speech to text (faster-whisper, said to be OpenAI-compatible) is a
  separate unit that wants a graphics card. A single-container "lite" mode and a Helm chart exist.
- **Its limits, in its own words.** Zoom bots join as web clients, and some Zoom accounts and meetings refuse them.
  Changing a bot's settings mid-call and making it speak return 404 in the open-source stack. WebSocket streaming is planned.
- **What it does not offer.** No documented way to send it sound from a device. Every path goes through a bot joining a call.

## 3. Why Vexa does not fit Croom

1. **The decision says no.** The owner's AI decisions (2026-11-30) keep notes out of Zoom, Google Meet and Teams calls. Zoom's
   Meeting SDK page says it "does not support bots or AI notetakers". Vexa's main purpose is exactly those calls.
2. **It does not serve what Croom built.** Croom takes notes of a meeting held in the room and of a call on the organization's
   own Jitsi Meet server, from the room's own microphone (`src/croom/notes/`). Vexa has no input for that sound.
3. **The useful part is already reachable.** Vexa's speech unit is faster-whisper behind an OpenAI-style API, the kind of
   service the room's `openai_compatible` provider calls. The room does not need the rest of Vexa to use it. Whether that unit
   serves `/v1/audio/transcriptions` exactly was not established.

**Left open for the owner:** a "send our notetaker" button at the table that asks the organization's own Vexa to send a bot
into the call. The bot would be a participant everyone sees, which is not the room recording quietly. It would still reopen the
Zoom, Meet and Teams decision, so this note does not recommend it and it is not on the roadmap.

## 4. Alternatives in the same space

| What | How it relates to Croom | Verdict |
|---|---|---|
| Speaches, whisper.cpp's server, vLLM, LocalAI, Ollama (speech); Ollama, llama.cpp's server, vLLM (notes) | The room's providers already speak their API. whisper.cpp and llama.cpp were tried in containers during Meeting notes phase 1. Mistral's open Voxtral models served by vLLM suit European rooms. | **Roadmap: a ready setup** for Meeting notes with nothing leaving the network (a guide and a Compose file). |
| Jitsi's new transcription (`jitsi/opus-transcriber-proxy`, announced 2026-07-14) | Jigasi transcription is deprecated. The videobridge sends each participant's sound to a proxy in front of OpenAI, Deepgram, Gemini, xAI or any OpenAI-compatible server. No summaries. | **Roadmap idea:** where the organization's Jitsi server already transcribes, take its text instead of recording the call again. |
| La Suite Meet (the French state's LiveKit-based video service) | Transcription with WhisperX after a recording, summaries in beta, results sent to La Suite Docs. Self-hosted with Compose or Helm. | **Roadmap: join La Suite Meet calls** from the room, as a browser page, like Jitsi Meet. Its notes stay its own. |
| Attendee (open-source meeting bot API) | Same kind of tool as Vexa. | Same verdict as Vexa. Its 2026 status was not established. |
| Meetily, Anarlog (formerly Hyprnote), Meet2Notes, Scriberr, Speakr, Whishper | Desktop notetakers, or servers that work on an uploaded recording. | **Not a fit.** The room keeps no sound once it has the words, so there is nothing to upload. |

## 5. Integrations beyond AI

Ranked by what they are worth to an organization that hosts its own tools:

1. **Calendars on your own server (CalDAV).** Nextcloud, SOGo, Radicale, Baïkal, Open-Xchange and Zimbra. A room reads Google
   Calendar or Microsoft 365 today, and nothing else. This is the largest gap for the audience the sovereignty page speaks to.
2. **Call services an organization runs itself.** BigBlueButton (schools and universities) and La Suite Meet next; Nextcloud
   Talk and Element Call (Matrix) as ideas. Each is a browser join, as Jitsi Meet is (`../specs/2026-11-29-jitsi-meet-design.md`).
3. **Building systems.** The room knows whether it is booked, whether it is in use and how many people are in it. Publishing
   only those facts over MQTT, with Home Assistant discovery, lets facilities drive lights, heating and blinds.
4. **Fleet alerts.** The dashboard has a metrics API (`/api/metrics`) but no Prometheus endpoint and no alert. A Prometheus
   endpoint, a Grafana board, and an alert through a webhook (ntfy, Gotify, Matrix, Mattermost) when a room goes offline.
5. **Updates from a source you control.** A room installs the newest commit of `main` from GitHub, and only when someone presses
   **Update**. An organization that cannot let rooms reach GitHub needs a mirror of its own, and a way to name a version.
6. **Signed releases and a bill of materials.** An auditor asks what is in the room and whether it is what was published: an
   SBOM for each release and signatures to check. An idea for now.
7. **Where the notes go.** Today the notes leave as a link and, when asked, as a mail. Nextcloud, La Suite Docs, Outline,
   BookStack, or a Matrix or Mattermost room. An idea: each destination is a new place the words go, and the notice must name it.
8. **Report a problem at the table**, opening a ticket in GLPI, Zammad or Snipe-IT with the room's state attached. An idea.

Live captions and translation are already on the roadmap under AI, and each needs its own note (the AI design note,
section 11). Single sign-on in front of the dashboard is already documented (`deploy/dashboard/single-sign-on.md`).

## 6. Where Croom fits best

Regulated sectors and organizations that handle confidential information (public administration, healthcare, finance, law,
research) ask three things of a meeting room: that they can read what it does, that it runs on their own machines, and that it
sends nothing to its maker. Croom answers all three today: the code is public under Apache 2.0, the room and its dashboard run on
the organization's own hardware and network, and nothing is sent to the Croom project. Items 1, 2, 5 and 6 above are what such an
organization would still miss.

What must be said with it, because it is true: Croom holds no certification, has had no independent security audit, has not been
tried on real hardware, serves its pages over plain HTTP on the local network unless a screen trusts the room's own authority,
and fetches updates from GitHub. A call on Zoom, Google Meet or Teams runs on those companies' servers; only a call on a server
the organization runs (Jitsi Meet today) stays on its own machines.

## 7. Sources (read 2026-12-07)

- Vexa: [repository](https://github.com/Vexa-ai/vexa), [README](https://raw.githubusercontent.com/Vexa-ai/vexa/main/README.md),
  [releases](https://github.com/Vexa-ai/vexa/releases), [v0.12.26 notes](https://newreleases.io/project/github/Vexa-ai/vexa/release/v0.12.26),
  [v0.12.4 notes (Jitsi)](https://newreleases.io/project/github/Vexa-ai/vexa/release/v0.12.4)
- Jitsi: [A new architecture for transcription](https://jitsi.org/blog/a-new-architecture-for-transcription-and-more/)
- La Suite Meet: [transcription, self-hosting](https://documentation-meet.beta.numerique.gouv.fr/self-hosting/configuration/transcription/)
- Overviews, several written by a vendor of one of the tools they rank: [OpenAlternative](https://openalternative.co/collections/self-hosted/categories/meeting-transcription),
  [Meetily](https://meetily.ai/blog/best-self-hosted-meeting-transcription-tools-2026), [Anarlog](https://anarlog.so/blog/open-source-note-taking-apps/),
  [Humla](https://humla.team/blog/best-open-source-meeting-notetakers), [Meet2Notes](https://github.com/estebanstifli/Meet2Notes)
