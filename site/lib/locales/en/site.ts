// The website's words, in English: the source language. Every other language
// (lib/locales/<lang>/site.ts) has exactly this shape, and the parity tests
// (lib/site-copy.test.ts) compare each of them to this file.
//
// Voice: plain words for readers who are not technical, short sentences,
// candour about limits, no hype, no exclamation marks, sentence case, American
// spelling. Buttons are named as the product names them (Join now, Leave…).
// Never promise something the product does not do.

export const SITE_EN = {
  ui: {
    langMenu: "Choose language",
    share: "Share",
    shareCopied: "Link copied",
    shareLang: (name: string) => `Copy the link to this site in ${name}`,
    breadcrumb: "Breadcrumb",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "This page has moved.",
  },
  nav: {
    guides: "Guides",
    compare: "Compare",
    hardware: "Hardware",
    why: "Why Croom",
    privacy: "Privacy",
    contact: "Contact",
    menu: "Menu",
    close: "Close menu",
    github: "GitHub",
    githubLabel: "Croom on GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "a conference room you own",
  },
  hero: {
    title: "The meeting room that runs on a Raspberry Pi",
    lead: "Walk in, press Join now, and the call is on the TV. Croom turns a Raspberry Pi into a conference room system for Zoom and Google Meet, with a touch screen on the table and a sign by the door. It is free, open source, and it runs on your own network.",
    pills: ["Free and open source", "No account", "Runs on your network", "Zoom and Google Meet"],
    ctaSetup: "Set up a room",
    ctaCode: "See the code on GitHub",
    tableAlt: "The table screen of Room 1. A meeting starts in 6 minutes, with a Join now button and today's bookings beside it.",
    signAlt: "The door sign of Room 1, with a red In use chip and today's bookings.",
    chipsLabel: "The three states a door sign shows",
    chips: { free: "Free", soon: "Starting soon", busy: "In use" },
  },
  landing: {
    trustTitle: "Nothing sits between your room and its meetings",
    trust: [
      { title: "No Croom servers", body: "There is no Croom cloud. The room talks to Zoom, to Google and to your own dashboard." },
      { title: "No account, no license fee", body: "Nothing to sign up for, and nothing to pay per room, per month or per seat." },
      { title: "Every line is public", body: "The room software, the door sign app and the dashboard are in one repository, under the Apache 2.0 license." },
      { title: "Keys stay in the room", body: "The calendar key, the Zoom keys and the TV's pairing key are kept on the device, readable only by the room's own user." },
    ],
    checkTitle: "Check it yourself: watch what the room talks to",
    checkBody: "Put a room on a network you can watch. You will see it reach Zoom, Google, your dashboard, and GitHub when it looks for an update. Nothing goes to us, because there is nowhere for it to go.",
    howTitle: "How it works",
    how: [
      { title: "Book the room", body: "Invite the room to a meeting in Google Calendar, like any other guest. Or walk up and book it on the door sign." },
      { title: "Press Join now", body: "The table screen shows today's bookings. One press, from ten minutes before the meeting, and the call opens on the TV." },
      { title: "Run the meeting from the table", body: "Mute, turn the camera off, raise a hand, see who is there, move the camera, turn the TV up. Press Leave and the room is free again." },
    ],
    partsTitle: "What a room is made of",
    parts: {
      device: {
        title: "The room device",
        body: "A Raspberry Pi behind the TV. It shows a screensaver between meetings and the meeting when someone joins, and it looks after the TV, the camera and the sound.",
        alt: "The TV between meetings: the room's name, the time, and the next meeting, which starts in 6 minutes.",
      },
      table: {
        title: "The table screen",
        body: "A touch display, a tablet or any browser. Today's bookings, Join now, and the meeting's controls. Every setting is here too, behind a PIN.",
        alt: "The table screen during a Zoom meeting: Mute, Turn camera off, Raise hand, Reactions, camera controls, speaker volume and a red Leave button.",
      },
      sign: {
        title: "The door sign",
        body: "Green when the room is free, amber ten minutes before a booking, red while it is in use. Book the room right there.",
        alt: "The door sign while the room is in use: a red rail down the side, a red In use chip, and today's bookings.",
      },
      dashboard: {
        title: "The dashboard",
        body: "Every room at a glance, on a small computer of its own. Which rooms are online, which are in a meeting, and the tokens that add a new room.",
      },
    },
    featuresTitle: "What it does",
    features: [
      { title: "Zoom, the supported way", body: "Croom joins through Zoom's own Meeting SDK, not a disguised browser. Mute, camera, reactions, captions, gallery view, participants, chat and host controls, all from the table." },
      { title: "Google Meet, as itself", body: "Each room joins as its own Google Workspace user, so Meet lets it in. Captions, layout, raise hand, participants and host actions from the table." },
      { title: "Book it at the door", body: "Use now, Book, Cancel and End now on the room's own screens, written to the room's Google calendar. The room keeps its day even when Google is out of reach." },
      { title: "The TV is part of the room", body: "Croom finds LG and Samsung TVs on the network, turns the TV on before a meeting, and gives the table a full remote and a touchpad." },
      { title: "A camera that fits everyone in", body: "Pan, tilt and zoom from the table, three presets, a live picture, and Frame people. For cameras that can be steered, such as the Logitech MeetUp." },
      { title: "Settings without a terminal", body: "Keys, checks, logs, Wi-Fi and the Google sign-in are on the table screen, behind a PIN. Nobody needs SSH to look after a room." },
      { title: "Updates that undo themselves", body: "A room updates from the table. If it does not come back healthy, it returns to the version before, by itself. A Wi-Fi change does the same." },
      { title: "A laptop is welcome", body: "For a Teams or Webex call, Laptop mode lends the room's camera and TV to a laptop at the table, and holds the room in the calendar meanwhile." },
    ],
    worksTitle: "What works today, and what does not",
    works: {
      colWhat: "What",
      colStatus: "Today",
      colNote: "Good to know",
      status: { works: "Works", condition: "Works, with a condition", notYet: "Not yet" },
      /** Eight rows, in the order of WORKS_STATUS (lib/works.ts). A row with nothing to add has no note. */
      rows: [
        { name: "Zoom meetings on your own account" },
        { name: "Zoom meetings hosted by another account", note: "Your Meeting SDK app must pass Zoom's review. Not yet verified on a live meeting hosted by an outside account." },
        { name: "Google Meet", note: "Needs Google Workspace, with one user per room." },
        { name: "Google Calendar booking", note: "Needs Google Workspace." },
        { name: "LG and Samsung TV control", note: "Tested against stand-in TVs so far." },
        { name: "Microsoft Teams and Webex", note: "Use Laptop mode." },
        { name: "Microsoft 365 calendar" },
        { name: "HTTPS on the room's pages", note: "Keep rooms on a network you trust." },
      ],
      closing: "To be honest, Croom is young. This table is updated when something changes, in both directions.",
    },
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Is Croom really free?", a: "Yes. The software is free and open source under the Apache 2.0 license. You pay for the hardware: a Raspberry Pi, a camera, and the screens you choose. There is no account, no subscription and no paid tier." },
      { q: "Which meetings can a room join?", a: "Zoom and Google Meet today. Microsoft Teams and Webex are not supported yet; for those, Laptop mode hands the room's camera and TV to a laptop at the table." },
      { q: "Do I need Google Workspace?", a: "For the calendar and for Google Meet, yes: the room has its own calendar and its own Workspace user. A room without a calendar still joins any Zoom meeting from a typed ID or a pasted link." },
      { q: "Does the room listen or record?", a: "No. The camera and the microphone are used by the meeting, in the meeting's own page, and by nothing else. Croom does not record, transcribe or send anything anywhere." },
      { q: "Is it safe to put on my office network?", a: "The room's pages are open to anyone on the same network, so that a table screen and a door sign need no sign-in. Settings are behind a PIN. The pages use plain HTTP for now. Put rooms on a network you trust, as you would a printer." },
      { q: "Can I use the TV and the camera I already have?", a: "Yes. Any HDMI screen shows the meeting and any USB camera with a microphone joins it. TV control needs an LG or Samsung smart TV, and camera framing needs a camera that can be steered." },
      { q: "What if something breaks?", a: "A room that fails to start after a change puts the last working settings back by itself, and an update that does not come back healthy is undone. Every device has a troubleshooting table in its manual." },
      { q: "Who makes Croom?", a: "Croom is an open-source project started in France by Amir Moradi, built on PiMeet by Peter Mansour. Most of what a room does today was built by Ben, who runs Croom in real conference rooms." },
    ],
    guidesTitle: "Guides",
    guidesLead: "Each part of a room has its own guide, written for someone doing it for the first time.",
    guidesAll: "All guides",
    originTitle: "Started in France, built in the open",
    originBody: "Croom began as a way to stop renting meeting rooms from the companies that sell the meetings. It is built by the people who use it, and everything is in one public repository.",
    originBy: "Started by",
    supportTitle: "Help make it better",
    supportBody: "Tried Croom on a TV, a camera or a panel we have not? Tell us what happened. Bug reports, hardware notes and pull requests all make the next room easier to set up.",
    supportIssue: "Open an issue",
    supportContributing: "Read the contributing guide",
    cta: "Set up a room",
    backHome: "Back to the home page",
  },
  hardware: {
    title: "Hardware for a Croom room",
    lead: "Croom is software. The room is made of parts you buy yourself, and most of them can be swapped for something you already own.",
    tableTitle: "The reference room",
    tableLead: "This is the room Croom is built and tested on. The last column says what else works in each place.",
    colPart: "Part",
    colReference: "The reference room uses",
    colOther: "What else works",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Room device",
        reference: "A Raspberry Pi 5, or a Raspberry Pi 4 with 4 GB of memory, running Raspberry Pi OS 64-bit with desktop (Bookworm or Trixie).",
        other: "A 64-bit PC with Ubuntu 22.04 or 24.04. The installer accepts it too.",
      },
      {
        part: "Camera, microphone and speaker",
        reference: "A Logitech MeetUp. Croom's camera controls were built on it.",
        other: "Any USB camera and speakerphone joins meetings. Pan, tilt, zoom and Frame people need a camera that can be steered.",
      },
      {
        part: "TV",
        reference: "An LG webOS or Samsung Tizen smart TV, so the table can turn it on, change its input and set its volume.",
        other: "Any HDMI screen shows the meeting. It just cannot be controlled from the table.",
      },
      {
        part: "Table screen",
        reference: "A second Raspberry Pi with a 10.1-inch touch display.",
        other: "Any tablet or laptop with a browser.",
      },
      {
        part: "Door sign",
        reference: "An SMT1019 PoE wall panel with Android 14, running the Door Sign app. Its LED bar lights up in the status color.",
        other: "Any small screen with a browser. The LED bar is on the wall panel only.",
      },
      {
        part: "Dashboard",
        reference: "A Raspberry Pi 4 or 5 with 4 GB of memory or more, on its own.",
        other: "Any 64-bit computer that runs Docker. A single room does not need a dashboard.",
      },
      {
        part: "Laptop mode",
        reference: "An ATEN US234 USB switch and a relay wired to the room device.",
        other: "Leave it out if every call in the room is on Zoom or Google Meet.",
      },
    ],
    costTitle: "What it costs",
    costParas: [
      "The software costs nothing. There is no license per room, per month or per seat, and no paid tier.",
      "You pay for the hardware, once. For a first room, that means a Raspberry Pi with its power supply and memory card, a camera with a microphone, and a speaker if the camera has none. You probably own the TV already.",
      "A table screen, a door sign and a dashboard each add a device. None of them is required to start: a tablet or a laptop on the same network can be the table screen.",
      "To be honest, we do not quote prices here. They change from month to month and from country to country. Add up the parts you still need where you usually buy them.",
    ],
    minTitle: "The minimum",
    minLead: "The smallest room that joins a meeting has four things.",
    minItems: [
      "A Raspberry Pi 4 with 4 GB of memory.",
      "Any USB camera with a microphone.",
      "Any HDMI screen.",
      "A browser for the table: a tablet or a laptop on the same network.",
    ],
    minNote: "With these, a room joins Zoom and Google Meet meetings. TV control, camera framing and the door sign come with the parts in the table above.",
  },
  why: {
    title: "Why Croom exists",
    lead: "A meeting room should work for any meeting, on hardware you own.",
    sections: [
      {
        title: "A room should not belong to one platform",
        paras: [
          "Most room systems are sold by the companies that sell the meetings. They cost thousands per room, and then a license every month. And they tie the room to one platform: when a guest sends a link from another service, the room cannot open it.",
          "We think that is the wrong way round. The room is yours. It should join the meeting you were invited to.",
        ],
      },
      {
        title: "A Raspberry Pi is enough",
        paras: [
          "Joining a video meeting is not heavy work. A Raspberry Pi behind the TV does it. Add a camera with a microphone and a browser on the table, and you have a room. You choose every part, and you can replace any of them.",
          "Croom joins Zoom and Google Meet today. For a call on another service, Laptop mode lends the room's camera and TV to a laptop at the table.",
        ],
      },
      {
        title: "Open, so you can read it and fix it",
        paras: [
          "A meeting room has a camera and a microphone in it. You should be able to read what the software behind them does. Every line of Croom is public, under the Apache 2.0 license. There is no Croom cloud and no account. The room talks to Zoom, to Google and to your own dashboard, and you can watch it do so.",
          "If something does not fit your room, you can change it, or ask someone who can. Nobody has to wait for a vendor.",
        ],
      },
      {
        title: "To be honest, it is young",
        paras: [
          "Croom does not join Microsoft Teams or Webex yet. The room's pages use plain HTTP, so rooms belong on a network you trust. TV control has been tested against stand-in TVs, not yet on real sets. The home page keeps a table of what works and what does not, and it is updated in both directions.",
        ],
      },
      {
        title: "Where it comes from",
        paras: [
          "Croom grew out of PiMeet, by Peter Mansour, which first showed that a Raspberry Pi could run a meeting room. Amir Moradi started Croom in France, to stop renting meeting rooms from the companies that sell the meetings.",
          "Most of what a room does today was built by Ben while running Croom in real conference rooms: the table screen, the door sign, TV control, booking, and settings that update and undo themselves. It is built by the people who use it. Set up a room, and you are one of them.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy and security",
    updated: "Updated November 28, 2026",
    lead: "This website keeps nothing about you. A Croom room has no cloud behind it. Here is what each of them does, and what you should know before you put a room on your network.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "This website",
        items: [
          "It sets no cookies.",
          "It has no analytics, no advertising and no tracking.",
          "It loads nothing from other sites. Fonts, pictures and scripts all come from croom.to.",
          "It keeps one thing in your browser: the language you chose. Nothing else is stored.",
        ],
      },
      {
        title: "The contact form",
        paras: [
          "The contact form sends what you type, and the time you sent it, to the people who maintain the project. Nothing else is added: no cookie, no identifier, no details about your browser.",
          "It goes through a small relay at contact.croom.to. It is the only address outside croom.to that this website is allowed to reach, and only when you press Send message.",
        ],
      },
      {
        title: "What a room talks to",
        paras: [
          "There are no Croom servers, no account and no telemetry. A room never reports to us. It talks to:",
        ],
        items: [
          "Zoom, to join Zoom meetings.",
          "Google, for the room's calendar and for Google Meet.",
          "Your own dashboard, if you run one.",
          "GitHub, to look for a newer version of Croom.",
          "ESPN's public feed, only if you switch on football scores on the door sign. They are off by default.",
        ],
      },
      {
        title: "Camera and microphone",
        paras: [
          "The camera and the microphone are used by the meeting, in the meeting's own page, and by nothing else. Croom does not record, transcribe or send anything anywhere.",
          "On the SMT1019 wall panel, the Door Sign app can act as a camera for UniFi Protect. This is off by default, and it stays off until you switch it on.",
        ],
      },
      {
        title: "On your network",
        paras: [
          "The room's pages are open to anyone on the same network. This is by design: a table screen and a door sign need no sign-in.",
          "It also means that anyone who can reach the room device on port 8080 can control a meeting, and read its title, its link and who is in it. Only Settings is behind a PIN, of 4 to 8 digits.",
          "The devices speak plain HTTP for now. HTTPS on the devices is not built yet. Put rooms on a network you trust, as you would a printer.",
        ],
      },
      {
        title: "Keys",
        paras: [
          "The calendar key, the Zoom keys and the TV's pairing key stay on the room device, readable only by the room's own user. They are not sent to us, because there is nowhere to send them.",
        ],
      },
      {
        title: "How to check it yourself",
        items: [
          "The source code is public: the room software, the door sign app, the dashboard and this website.",
          "Put a room on a network you can watch, and look at what it reaches.",
          "This website's security policy forbids your browser from connecting anywhere except croom.to and the contact relay.",
        ],
      },
    ],
    source: "Source code",
  },
  contact: {
    title: "Contact",
    lead: "A question, a hardware note or an idea? Write to the people who maintain Croom.",
    required: "required",
    name: "Name",
    namePlaceholder: "Your name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    type: "What is it about?",
    typePlaceholder: "Choose one",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "General question",
      technical: "Technical support",
      enterprise: "Enterprise inquiry",
      partnership: "Partnership",
      contribution: "Contributing to the project",
      other: "Other",
    },
    organization: "Organization",
    organizationPlaceholder: "The name of your organization",
    subject: "Subject",
    subjectPlaceholder: "A few words",
    message: "Message",
    messagePlaceholder: "Tell us more",
    check: (a: number, b: number) => `Security check: what is ${a} + ${b}?`,
    checkPlaceholder: "The answer",
    checkHelp: "This keeps automated spam out.",
    submit: "Send message",
    sending: "Sending…",
    note: "The form sends what you type to the people who maintain the project, and nothing else.",
    successTitle: "Message sent",
    successBody: "Thank you for writing. We answer by email.",
    errorTitle: "The message was not sent",
    errorCheck: "That is not the right answer to the security check. Here is a new one.",
    errorGeneric: "Something went wrong on the way. Try again later, or use one of the other ways below.",
    otherTitle: "Other ways to reach us",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Questions, ideas and general talk about Croom, in the open.",
    issuesTitle: "Report a problem",
    issuesBody: "Found a bug, or tried hardware we have not? Open an issue on GitHub.",
  },
  guidesUi: {
    title: "Guides",
    lead: "Set up a room step by step: the Raspberry Pi, the calendar, Zoom, Google Meet, the door sign, the TV and the dashboard.",
    read: "Read the guide",
    faqTitle: "Frequently asked questions",
    related: "Read next",
    cta: "Get Croom on GitHub",
    ctaNote: "Free and open source. No account, and nothing to pay per room.",
    updated: (date: string) => `Updated ${date}`,
    allGuides: "All guides",
  },
  compareUi: {
    title: "Croom compared with other meeting room systems",
    lead: "Plain-language, fact-checked comparisons with the room systems people use most: what a room costs, which meetings it joins, and when another system is the better choice.",
    read: "Read the comparison",
    verdictTitle: "In short",
    tableTitle: "Side by side",
    criterion: "Criterion",
    edgeCroom: "Advantage Croom",
    edgeOther: (name: string) => `Advantage ${name}`,
    chooseOther: (name: string) => `When ${name} is the better choice`,
    chooseCroom: "When Croom is the better choice",
    sourcesTitle: "Sources",
    checked: (date: string) =>
      `Facts checked on ${date} on each publisher's public pages. Products change: if something here is out of date, tell us on GitHub and we will fix it.`,
    disclosure: "Written by the people who make Croom. We aim to be factual and fair: every claim about another product links to its source.",
    allComparisons: "All comparisons",
    related: "Other comparisons",
  },
  footer: {
    tagline: "The meeting room that runs on a Raspberry Pi. Free and open source.",
    /** One line that explains the name. */
    name: "Croom: a conference room you own",
    startedBy: "Started in France by",
    builtOn: "Built on",
    by: "by",
    roomSoftware: "Room software by",
    icons: "Icons",
    typeface: "Typeface",
    source: "Source code",
    /** Followed by a link to Cachety. */
    licenseSite: "Site code AGPL-3.0, from",
    licenseCroom: "Croom itself Apache-2.0",
  },
  notFound: {
    message: "This page does not exist.",
    back: "Back to Croom",
  },
};
