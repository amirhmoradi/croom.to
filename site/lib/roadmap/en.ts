// The roadmap page, in English: the source language.
// What a room already does is not repeated here: the page takes it from the
// home page's feature list (landing.features in lib/locales/<lang>/site.ts).

import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Checked on real hardware",
    body: "The quick start, a PC as the room computer, TV control, the Microsoft 365 calendar and booking in it, the system package and the SD card image are tested in containers or against stand-ins only. So are HTTPS on the room's pages, the room's screens in other languages, joining Microsoft Teams, Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call, Meeting notes and where they are sent, calendars on your own server (CalDAV), the room's state for building systems (MQTT), reporting a problem, updates from a mirror and the dashboard's metrics and alerts. Some were also tried against real servers in containers: Jitsi Meet, and how a room tells a Jitsi Meet call that it takes notes; CalDAV against Radicale and Nextcloud; MQTT against Mosquitto and Home Assistant; a mirror on Forgejo; the metrics and alerts with Prometheus, Grafana and ntfy; a report of a problem sent to GLPI and Zammad; Meeting notes sent to Nextcloud and to a webhook receiver; and Meeting notes' services on a computer of your own. The room also joined real calls in containers, with a made-up camera and microphone: on BigBlueButton 4.0.2 with Greenlight 3.9, with a moderator in a second browser; on Nextcloud Talk, with nobody else in the call; and on Element Call, as its own account and as a guest, alone. A real La Suite Meet 1.39 answered a join and a waiting room as the room reads them, but the room has not joined a call there yet. Teams was tested against a stand-in only. The SD card image has never been started on a Raspberry Pi, no room has been in a real Teams meeting or in a call where real people hear each other on any platform, and no room has taken notes with a real microphone. The next step is to confirm each of them in a real room.",
  },
  "zoom-outside-hosts": {
    title: "Zoom meetings hosted by other accounts, checked on a live meeting",
    body: "The way in is built: your own Meeting SDK app, approved by Zoom's review. It has not yet been verified against a live meeting hosted by an outside account.",
  },
  "ai-with-your-provider": {
    title: "More AI help in the room, with the provider you choose",
    body: "Meeting notes are built: a summary, the decisions and the action items of a meeting held in the room, or of a call on your own Jitsi Meet server, with the AI service you choose or a model you host yourself, kept in the room or also mailed to the meeting's organizer. Next: live captions and translation. Off unless you switch it on, and the table says what is sent where before anyone starts.",
  },
  "door-sign-https": {
    title: "HTTPS for the door sign app",
    body: "The room's pages can be served over HTTPS, and a table screen can be set up to use it. The door sign app still talks to the room over plain HTTP.",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Joining calls on La Suite Meet, the open-source video service the French state built for its civil servants, on a server you host or one you name.",
  },
  "settings-in-more-languages": {
    title: "Settings in more languages",
    body: "The door sign, the TV page and the table's everyday screens follow the room's language. Settings, and the messages the room software writes, are still in English.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Joining Nextcloud Talk calls on your own Nextcloud server from the room.",
  },
  "element-call": {
    title: "Element Call",
    body: "Joining Element Call meetings, the video calls of the Matrix network, on a server you run.",
  },
  "jitsi-own-transcripts": {
    title: "Notes from your Jitsi server's own transcription",
    body: "Where your Jitsi Meet server already transcribes its calls, the room could take that text for its notes instead of recording the call again.",
  },
  "signed-releases": {
    title: "Signed releases and a list of what is inside",
    body: "A signature to check each version against, and a software bill of materials that lists every package in it, for those who audit what runs in their rooms.",
  },
  "notes-to-your-tools": {
    title: "Meeting notes sent to your own tools",
    body: "Today the notes are kept in the room and can be mailed to the meeting's organizer. Next: send them to Nextcloud, La Suite Docs, Outline or a chat room you choose, named at the table before anyone starts.",
  },
  "report-a-problem": {
    title: "Report a problem from the table",
    body: "A button at the table that opens a ticket in your helpdesk, such as GLPI or Zammad, with the room's state attached.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Roadmap",
  title: "What's coming",
  lead: "What is next, what we are considering, and what a room already does. To be honest, there are no dates: Croom is built by the people who use it.",
  next: "Next",
  idea: "Ideas we are considering",
  shipped: "What a room does today",
  suggest: "Suggest an idea",
  suggestBody: "Missing something? Open an issue on GitHub. Ideas are welcome in any language.",
  meta: {
    title: "Roadmap: what's coming to Croom",
    description: "What is next for Croom, the open-source meeting room on a Raspberry Pi: checks on real hardware, calls on your own servers, signed releases and AI help.",
  },
};

export default { items: ITEMS, copy: COPY };
