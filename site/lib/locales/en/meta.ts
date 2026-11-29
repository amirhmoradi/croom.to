// Page titles and descriptions, in English: the source language.
// Titles: 60 characters at most. Descriptions: 40 to 160 characters (the home
// page's description is the project's own sentence and is not shortened).

import type { LocaleMeta } from "@/lib/site-meta";

export const META_EN: LocaleMeta = {
  site: {
    path: "/en",
    ogLocale: "en_US",
    title: "Croom: the open-source meeting room on a Raspberry Pi",
    ogTitle: "Croom: the meeting room that runs on a Raspberry Pi",
    description:
      "Croom turns a Raspberry Pi into a conference room system for Zoom and Google Meet, with a table touch screen, a door sign and a fleet dashboard. Free and open source.",
  },
  guides: {
    title: "Guides: set up a Croom room, step by step | Croom",
    description:
      "Step-by-step guides to set up a Croom room on a Raspberry Pi: Google Calendar, Google Meet, Zoom, the door sign, TV control, the dashboard and Laptop mode.",
  },
  compare: {
    title: "Croom compared with other meeting room systems | Croom",
    description:
      "Croom compared with the room systems people use most: what a room costs, which meetings it joins, and when another system is the better choice. With sources.",
  },
  hardware: {
    title: "Hardware for a Croom room: what you need to buy | Croom",
    description:
      "What a Croom room needs: a Raspberry Pi or a PC, a camera and a TV. What one room takes, what several rooms add, and which TVs the table can control.",
  },
  why: {
    title: "Why Croom exists | Croom",
    description:
      "A meeting room should work for any meeting, on hardware you own. Why Croom runs on a Raspberry Pi, in the open, and what it does not do yet.",
  },
  privacy: {
    title: "Privacy and security: what a Croom room talks to | Croom",
    description:
      "This website sets no cookies and has no analytics. A Croom room has no cloud behind it. What a room talks to, and what to know about your network.",
  },
  contact: {
    title: "Contact the Croom project | Croom",
    description:
      "Write to the people who maintain Croom: questions, hardware notes, partnerships and contributions. Or open an issue on GitHub.",
  },
};
