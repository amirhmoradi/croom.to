// The roadmap page, in English: the source language.
// What a room already does is not repeated here: the page takes it from the
// home page's feature list (landing.features in lib/locales/<lang>/site.ts).

import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS on the room's pages",
    body: "Today the room's pages use plain HTTP, so rooms belong on a network you trust. With HTTPS on the devices, the table screen and the door sign would be protected on a shared network too.",
  },
  "zoom-outside-hosts": {
    title: "Zoom meetings hosted by other accounts, checked on a live meeting",
    body: "The way in is built: your own Meeting SDK app, approved by Zoom's review. It has not yet been verified against a live meeting hosted by an outside account.",
  },
  "tv-real-sets": {
    title: "TV control confirmed on real LG and Samsung sets",
    body: "TV control has been tested against stand-in TVs so far. The next step is to confirm it on real LG webOS and Samsung Tizen sets.",
  },
  "sd-card-image": {
    title: "A ready-made SD card image",
    body: "An image to copy onto a memory card, so that a room starts without running the installer by hand.",
  },
  "teams-webex": {
    title: "Microsoft Teams and Webex",
    body: "Joining Teams and Webex meetings from the room itself. Today, Laptop mode covers those calls.",
  },
  "microsoft-365-calendar": {
    title: "Microsoft 365 calendar",
    body: "Reading and booking a room from a Microsoft 365 calendar, as a room does today with Google Calendar.",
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
    body: "Installing Croom as a package, instead of copying the repository and running a script.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Roadmap",
  title: "What's coming",
  lead: "What we are working on next, the ideas we are considering, and what a room already does. To be honest, there are no dates: Croom is built by the people who use it.",
  next: "Next",
  idea: "Ideas we are considering",
  shipped: "What a room does today",
  suggest: "Suggest an idea",
  suggestBody: "Missing something? Open an issue on GitHub. Ideas are welcome in any language.",
  meta: {
    title: "Roadmap: what's coming to Croom",
    description: "What is next for Croom, the open-source meeting room on a Raspberry Pi: HTTPS on the room's pages, more meeting services, and what a room already does.",
  },
};

export default { items: ITEMS, copy: COPY };
