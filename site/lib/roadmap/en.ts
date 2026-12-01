// The roadmap page, in English: the source language.
// What a room already does is not repeated here: the page takes it from the
// home page's feature list (landing.features in lib/locales/<lang>/site.ts).

import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Checked on real hardware",
    body: "The quick start, a PC as the room computer, TV control, the Microsoft 365 calendar and booking in it, the system package and the SD card image are tested in containers or against stand-ins only. So are HTTPS on the room's pages, the room's screens in other languages, joining Microsoft Teams and Meeting notes. Joining Jitsi Meet, and how a room tells a Jitsi Meet call that it takes notes, were also tried against a server in containers. The SD card image has never been started on a Raspberry Pi, no room has been in a real Teams meeting, and no room has taken notes with a real microphone. The next step is to confirm each of them in a real room.",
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
  "webex": {
    title: "Webex",
    body: "Joining Webex meetings from the room itself. Today, Laptop mode covers those calls.",
  },
  "settings-in-more-languages": {
    title: "Settings in more languages",
    body: "The door sign, the TV page and the table's everyday screens follow the room's language. Settings, and the messages the room software writes, are still in English.",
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
    description: "What is next for Croom, the open-source meeting room on a Raspberry Pi: checks on real hardware, AI help with the provider you choose, and Webex.",
  },
};

export default { items: ITEMS, copy: COPY };
