// The roadmap page, in English: the source language.
// What a room already does is not repeated here: the page takes it from the
// home page's feature list (landing.features in lib/locales/<lang>/site.ts).

import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS on the room's pages",
    body: "Today the room's pages use plain HTTP, so rooms belong on a network you trust. With HTTPS on the devices, the table screen and the door sign would be protected on a shared network too.",
  },
  "real-hardware": {
    title: "Checked on real hardware",
    body: "The quick start, a PC as the room computer, TV control and the Microsoft 365 calendar are tested in containers or against stand-ins only. The next step is to confirm each of them in a real room.",
  },
  "zoom-outside-hosts": {
    title: "Zoom meetings hosted by other accounts, checked on a live meeting",
    body: "The way in is built: your own Meeting SDK app, approved by Zoom's review. It has not yet been verified against a live meeting hosted by an outside account.",
  },
  "sd-card-image": {
    title: "A ready-made SD card image",
    body: "An image to copy onto a memory card, so that a room starts without running the installer by hand.",
  },
  "self-hosted-meetings": {
    title: "Meetings on a service you host yourself",
    body: "Joining Jitsi Meet, so that the call itself can run on a server of your own. Today a room joins Zoom and Google Meet, whose calls run on their servers.",
  },
  "ai-with-your-provider": {
    title: "AI help in the room, with the provider you choose",
    body: "Notes and a summary after a meeting, live captions and translation, with the AI service you choose or a model you host yourself. Off unless you switch it on, and the page will say what is sent where.",
  },
  "teams-webex": {
    title: "Microsoft Teams and Webex",
    body: "Joining Teams and Webex meetings from the room itself. Today, Laptop mode covers those calls.",
  },
  "microsoft-365-calendar": {
    title: "Booking in a Microsoft 365 calendar",
    body: "A room reads a Microsoft 365 room calendar today. Booking it from the room's screens still needs Google Calendar.",
  },
  "screens-in-more-languages": {
    title: "The room's screens in more languages",
    body: "The table screen, the door sign and the TV page in languages other than English.",
  },
  "door-sign-photos": {
    title: "Your own photographs on the door sign",
    body: "Choosing the pictures behind the door sign yourself.",
  },
  "packaged-installer": {
    title: "A packaged installer",
    body: "Installing Croom as a system package, instead of running the install script.",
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
    description: "What is next for Croom, the open-source meeting room on a Raspberry Pi: HTTPS on the room's pages, Jitsi Meet, and AI help with the provider you choose.",
  },
};

export default { items: ITEMS, copy: COPY };
