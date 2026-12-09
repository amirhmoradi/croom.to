// The sovereignty page, in English: the source language.
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts. What is said of Croom is the
// reference's, with its limits: a Zoom or Google Meet call still runs on Zoom's
// or Google's servers, and only a call on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server you host runs on
// your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Sovereignty",
  home: {
    title: "The room stays yours",
    lead: "Where Croom fits best: public administrations, healthcare, finance, law firms, research labs, and any organization that must keep things confidential.",
    points: [
      "No license to renew. Nobody outside can switch a room off.",
      "No vendor cloud. The dashboard runs on a computer of your own.",
      "No lock-in. The hardware is a Raspberry Pi or a PC, and every line of the code is public.",
    ],
    limit: "Croom keeps the room in your hands, and a call too when it runs on a server you host. It holds no certification, has had no independent security audit and has not been tried on real hardware, so review it as you would any software you run yourself. A call on Zoom, Google Meet or Teams still runs on those companies' servers.",
    link: "What stays in your hands, and what does not",
  },
  title: "A meeting room that stays yours",
  lead: "Digital sovereignty, for a meeting room, comes down to three plain things. The room runs on hardware you own. Nobody outside can switch it off. And you can read what it does. Here is what Croom keeps in your hands, and what it does not.",
  ownTitle: "What is in your hands",
  own: [
    { title: "The hardware", body: "A Raspberry Pi or a PC that you bought, a TV and a USB camera. Each can be replaced by another, from any shop." },
    { title: "The software", body: "Every line is public, under the Apache 2.0 license. You may run it, read it, change it and keep your changes." },
    { title: "The management", body: "The dashboard runs on a computer of your own. There is no vendor portal to sign in to, and no Croom account." },
    { title: "The keys", body: "The calendar key or the password of your own calendar server, the Zoom keys, the Azure Communication Services key for Teams, the key of a Jitsi Meet server that asks for one, the keys of the meeting notes services and the mail relay's password, the password or secret of the folder or webhook the notes may be sent to, the MQTT broker's password, the password of the room's Matrix account for Element Call, the helpdesk's key for Report a problem, the TV's pairing key, the room's own dashboard key and the key of its own HTTPS certificate authority stay on the room device. They are not sent to us: there is nowhere to send them." },
    { title: "The switch", body: "There is no license to renew. A room asks nobody's permission to start a meeting." },
  ],
  dependTitle: "Who a room depends on",
  dependLead: "A room that is licensed from a vendor works for as long as the vendor says so. This is what the vendors themselves say, on their public pages.",
  colCroom: "A Croom room",
  colLicensed: "A licensed room",
  depend: [
    {
      criterion: "To start a meeting",
      croom: "Nobody's permission. There is no license.",
      licensed: "A license that is paid up. Google's help says that when Meet hardware licenses are not renewed, the devices cannot join meetings, and are later deprovisioned with their data deleted.",
    },
    {
      criterion: "To manage the rooms",
      croom: "A dashboard on a computer of your own. One room needs none.",
      licensed: "The vendor's cloud. Meet hardware is enrolled in the Google Admin console. Microsoft says Teams Rooms devices without a Pro license lose access to the Pro management features.",
    },
    {
      criterion: "When the hardware gets old",
      croom: "No vendor sets a date. Replace the Raspberry Pi with another one, or with a PC.",
      licensed: "The vendor sets the date. Google says a device past its end of Meet support date might stop working completely at any time. Microsoft says some certified Teams Rooms devices cannot be upgraded to Windows 11 and need to be replaced.",
    },
    {
      criterion: "If the maker moves on",
      croom: "The rooms keep running the version they have. The code stays public, and nothing in a room calls us.",
      licensed: "The room follows. Zoom announced that its controller app on some older Android devices would stop operating when that version reached its end of life, in February 2025.",
    },
    {
      criterion: "What it costs to keep",
      croom: "Nothing. There is no fee per room.",
      licensed: "A fee for every room, every year. Microsoft Teams Rooms Basic is the exception: free, for a limited number of rooms.",
    },
  ],
  othersTitle: "What still depends on someone else",
  othersLead: "To be honest, the room is yours, and a call is yours only on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server of your own. This is what a Croom room still needs from others.",
  others: [
    { title: "The meeting itself", body: "A Zoom call runs on Zoom's servers, and a Google Meet call on Google's. Croom joins them and does not replace them. A room also joins Jitsi Meet on a server you name: host that server yourself, and the call runs on your own machines. That join is tested against a stand-in and a self-hosted server in containers, not yet in a real room. It also joins BigBlueButton on servers you name, in the same way; that join is tested against a stand-in, and in meetings on a real server in containers, never in a real room. It also joins La Suite Meet on servers you name, in the same way; that join is tested against a stand-in, and in calls on a real server in containers, never in a real room. It also joins Nextcloud Talk on servers you name, in the same way, as a guest; that join is tested against a stand-in, and in calls on a real server in containers with nobody else in them, never in a real room. Unless your server names another, Talk's page uses Nextcloud GmbH's STUN server, which sees the room's public address. It also joins Element Call on servers you name, signed in as the room's own Matrix account, or as a guest its page registers there; that join is tested against a stand-in, and was made once in containers through Element Call's own page, alone in the call with a made-up camera and microphone, never in a call with anyone else." },
    { title: "The calendar", body: "A room reads Google Calendar, Microsoft 365, or a calendar on a server of your own that speaks CalDAV, such as Nextcloud: then the calendar stays on your machines too. That is tested against a stand-in and against Radicale and Nextcloud in containers, not yet in a real room. It also runs with no calendar: join with a link or a meeting ID." },
    { title: "The meeting services' rules", body: "To join Zoom, a room needs the keys of a Zoom Meeting SDK app. Zoom reviews that app before it may join meetings hosted by other accounts." },
    { title: "AI services, if you choose a hosted one", body: "Meeting notes can run on a model on your own network, and then nothing leaves it. A hosted provider receives the sound or the words of each meeting it is used for." },
    { title: "Updates", body: "A room looks for a newer version of Croom on GitHub. With root access to the room computer, you can name a git mirror of your own instead, and hold rooms at a version; the door sign then takes its app from a list of releases you serve, or does not update. An update still needs the Python package index and Playwright's download host, or mirrors of those you run. If the room cannot reach where it updates from, it keeps running the version it has." },
    { title: "You", body: "Croom is a young project, with no company behind it and no support line. You install the room and look after it, or you ask someone who can." },
  ],
  fitTitle: "For organizations that must keep things confidential",
  fitLead: "Public administrations, healthcare, finance, law firms and research labs often cannot let a meeting room depend on a vendor's cloud, or run software nobody may read. That is where Croom fits best.",
  fit: [
    { title: "Every line can be audited", body: "The code is public, under the Apache 2.0 license. Your security team can read all of it, build it from source and keep the version it reviewed." },
    { title: "It runs where your data already is", body: "The room, its keys and its dashboard run on your own hardware and your own network. With a Jitsi Meet server of yours and Meeting notes on a model of yours, the call and its notes stay on your machines. A call on a BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server of yours stays on your machines too, without notes." },
    { title: "It sends nothing to its makers", body: "There are no Croom servers, no account and no telemetry of ours. The privacy page lists what a room talks to, line by line." },
    { title: "Nothing changes until you say so", body: "A room installs a new version only when someone presses Update. The room computer and the table Pi go back by themselves to the version before if the new one does not start." },
  ],
  fitLimits: "To be honest about what is not done yet: Croom holds no certification, has had no independent security audit and has not been tried on real hardware. Its pages are open on your local network, over plain HTTP unless a screen trusts the room's own certificate authority, and its updates come from GitHub unless you name a mirror of your own. Updating from a mirror is tested against a stand-in and Forgejo in a container, not in a real organization, and commits are not signature-checked yet.",
  whatIfTitle: "If something goes wrong",
  whatIf: [
    { q: "The internet connection drops", a: "The room's own pages come from the room computer, on your network, so the table screen and the door sign still open. A Zoom or Google Meet call needs the internet, because those services are on the internet." },
    { q: "The dashboard is down", a: "Rooms join meetings without it. The dashboard shows the rooms; it does not run them." },
    { q: "A Raspberry Pi fails", a: "Buy another one, or use a PC, and install the room again from its config file and its keys." },
    { q: "An update goes wrong", a: "The room computer and the table Pi go back by themselves to the version they ran before, if the new one does not start." },
    { q: "A meeting service changes its price or its terms", a: "The room is not that service's product. It joins Zoom, Google Meet and Jitsi Meet on a server you name, and you can stop using any of them without replacing the room." },
    { q: "The Croom project stops", a: "Nothing in a room calls us, so nothing stops. You keep the software, and the right to change it." },
  ],
  privacyLink: "What a room talks to, line by line",
  costLink: "What a meeting room costs",
  faq: [
    {
      q: "What does digital sovereignty mean for a meeting room?",
      a: "That the room is under your control: it runs on hardware you own, on your network, with software you can read, and no vendor can switch it off or decide when it is too old. Croom is built that way. A call still runs on the meeting service you join. On a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server of your own, that service is yours too.",
    },
    {
      q: "Does Croom keep my meetings in-house?",
      a: "Only when the meeting runs on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server that you host. A Zoom call runs on Zoom's servers and a Google Meet call on Google's, whatever joins them. A room also joins Jitsi Meet on a server you name, and when that server is yours the call runs on your own machines. That join is tested against a stand-in and a self-hosted server in containers, not yet in a real room. The same goes for BigBlueButton on a server of yours, a join tested against a stand-in and in meetings on a real server in containers. And for La Suite Meet and Nextcloud Talk on a server of yours, joins tested against a stand-in and in calls on a real server in containers. And for Element Call on a server of yours, a join tested against a stand-in, and made once in containers, alone in the call. In every case the room itself stays in-house: its software, its keys, its settings and its dashboard. Meeting notes, if you switch them on, follow the services you choose: with a model on your own network they stay in-house too. A copy of the notes mailed to a booking's organizer goes wherever that mailbox is.",
    },
    {
      q: "Does a Croom room work without the internet?",
      a: "Its own pages do, on your network: the table screen and the door sign still open. A Zoom or Google Meet call does not, because those services are on the internet. A call on a Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server on your own network has not been tried without the internet.",
    },
    {
      q: "Does Croom send data to its makers?",
      a: "No. There are no Croom servers, no account and no telemetry of ours. A room talks to the meeting services, to its calendar, to your own dashboard and to GitHub, or the mirror you name, for updates, and to the speech service and the language model you chose, if you switch Meeting notes on. And to the mail relay you name, when someone at the table asks for the notes to be mailed, and to the folder or webhook you name, when someone asks for them to be sent there.",
    },
    {
      q: "Is Croom suited to regulated sectors and confidential work?",
      a: "It answers what they ask first: code anyone can audit, a room and a dashboard on your own machines, and nothing sent to its makers. It holds no certification, has had no independent security audit and has not been tried on real hardware, so review it as you would any software you run yourself. A call on Zoom, Google Meet or Teams still runs on those companies' servers.",
    },
    {
      q: "What happens to a licensed room when the license ends?",
      a: "It depends on the vendor. Google's help page says that Meet hardware whose licenses are not renewed cannot join meetings. A Croom room has no license, so there is nothing to end.",
    },
  ],
  meta: {
    title: "Digital sovereignty for meeting rooms | Croom",
    description: "A Croom room runs on hardware you own, with no license to renew, no vendor cloud and no account. What stays in your hands, and what still depends on others.",
  },
  sharePoints: [
    "Open source, every line can be audited",
    "On your own machines, no vendor cloud, no account",
    "No license anyone can take away",
    "Calls can stay on a server you host",
  ],
};

export default COPY;
