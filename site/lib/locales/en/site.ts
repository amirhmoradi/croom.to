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
    lead: "Walk in, press Join now, and the call is on the TV. Croom is free, open-source software for Zoom and Google Meet rooms, on hardware you own.",
    pills: ["Free and open source", "No Croom account", "Runs on your network", "Zoom and Google Meet"],
    ctaSetup: "Set up a room",
    ctaCode: "See the code on GitHub",
    tableAlt: "The table screen of Room 1. A meeting starts in 6 minutes, with a Join now button and today's bookings beside it.",
    signAlt: "The door sign of Room 1, with a red In use chip and today's bookings.",
    chipsLabel: "The three states a door sign shows",
    chips: { free: "Free", soon: "Starting soon", busy: "In use" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Works",
    partly: "Partly",
    standIn: "Stand-in only",
    notYet: "Not yet",
    yes: "Yes",
    no: "No",
    legendTitle: "What the marks mean",
    legend: {
      works: "Has run in real rooms.",
      partly: "Works, with a limit.",
      standIn: "Tested in a container or against a stand-in. Not yet tried on the real thing.",
      no: "Not built, or not supported.",
    },
  },
  landing: {
    startTitle: "One room in three steps",
    startLead: "No dashboard, no table screen and no file to edit.",
    needsLabel: "What you need",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["A Raspberry Pi or a PC", "A TV", "A USB camera with a microphone", "Your phone or laptop"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Run one command", body: "On the room computer. Then restart it." },
      { title: "Read the address on the TV", body: "The TV shows where the room page is, with a QR code." },
      { title: "Open it on your phone", body: "Follow Get started there, then join your first call." },
    ],
    startCommandLabel: "The install command",
    startTvAlt: "The TV of a new room. It says Set up this room, shows the address of the room page in large type, and a QR code beside it.",
    startPhoneAlt: "The room page on a phone. A Get started list: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar, Pair the TV.",
    firstCallTitle: "For the first call, one of these two",
    firstCall: ["A Google account for the room, to join Google Meet.", "The keys of a Zoom Meeting SDK app, to join Zoom."],
    startNote: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change.",
    startMore: "Every step, on one page",
    roomTitle: "What a room is made of",
    room: {
      caption: "The room computer is plugged into the TV and the camera. The other screens reach it over your network, and each is optional.",
      wired: "Plugged in",
      network: "Your network",
      optional: "Optional",
      talksTo: "It talks to",
      computer: {
        title: "The room computer",
        body: "A Raspberry Pi or a PC behind the TV. It joins the call when someone presses Join now.",
      },
      tv: {
        title: "The TV",
        body: "The meeting, and a screensaver between meetings.",
        alt: "The TV between meetings: the room's name, the time, and the next meeting, which starts in 6 minutes.",
      },
      camera: { title: "Camera, microphone, speaker", body: "Any USB camera and speakerphone." },
      table: {
        title: "The table screen",
        body: "Join now, the meeting's controls, and every setting behind a PIN. A tablet, or any browser.",
        alt: "The table screen during a Zoom meeting: Mute, Turn camera off, Raise hand, Reactions, camera controls, speaker volume and a red Leave button.",
      },
      sign: {
        title: "The door sign",
        body: "Green when free, amber ten minutes before a booking, red in use.",
        alt: "The door sign while the room is in use: a red rail down the side, a red In use chip, and today's bookings.",
      },
      dashboard: { title: "The dashboard", body: "Every room at a glance, on a computer of your own." },
    },
    trustTitle: "Nothing sits between your room and its meetings",
    trust: [
      { title: "No Croom servers", body: "The room talks to Zoom, to Google and to your own dashboard." },
      { title: "No Croom account, no license fee", body: "Nothing to pay per room, per month or per seat." },
      { title: "Every line is public", body: "One repository, under the Apache 2.0 license." },
      { title: "Keys stay in the room", body: "On the device, readable only by the room's own user." },
    ],
    featuresTitle: "What it does",
    features: [
      { title: "Zoom, the supported way", body: "Croom joins through Zoom's own Meeting SDK, not a disguised browser." },
      { title: "Google Meet, as itself", body: "Each room joins as its own Google Workspace user, so Meet lets it in." },
      { title: "Book it at the door", body: "Use now, Book, Cancel and End now on the room's own screens, written to the room's calendar." },
      { title: "The TV is part of the room", body: "Croom finds the TV on the network, turns it on before a meeting, and gives the table a remote and a touchpad." },
      { title: "A camera that fits everyone in", body: "Pan, tilt, zoom, three presets and Frame people, for cameras that can be steered." },
      { title: "Settings without a terminal", body: "Keys, checks, logs, Wi-Fi and the Google sign-in are on the table screen, behind a PIN." },
      { title: "Updates that undo themselves", body: "A room updates from the table. The room computer and the table Pi go back by themselves to the version before if the new one does not start." },
      { title: "A laptop is welcome", body: "For a Webex call, or a Teams meeting the room cannot join, Laptop mode lends the room's camera and TV to a laptop at the table." },
      { title: "Meeting notes, when you want them", body: "A summary, the decisions and the action items of a meeting in the room, or of a call on your own Jitsi Meet server, from the AI service you choose. Tested against stand-ins only." },
    ],
    worksTitle: "What works today, and what does not",
    works: {
      /** Five groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Meetings",
          rows: [
            { name: "Zoom, on your own account" },
            { name: "Zoom, hosted by another account", note: "Your Meeting SDK app must pass Zoom's review. Not yet verified on a live meeting." },
            { name: "Google Meet", note: "The room signs in to its own Google account. Tried with Google Workspace accounts only." },
            { name: "Jitsi Meet, on a server you name", note: "Tried against a self-hosted server in containers. Not yet in a real room." },
            { name: "BigBlueButton, on servers you name", note: "Tested against a stand-in, and in meetings on a real server in containers, with a made-up camera and microphone. A Greenlight room is joined only once its owner turns recording off. Not yet in a real room." },
            { name: "La Suite Meet, on servers you name", note: "Tested against a stand-in, and in calls on a real server in containers, with a made-up camera and microphone. Not yet in a real room." },
            { name: "Nextcloud Talk, on servers you name", note: "Tested against a stand-in, and in calls on a real server in containers, with a made-up camera and microphone and nobody else in them. Not yet in a real room." },
            { name: "Element Call, on servers you name", note: "Tested against a stand-in, and joined once through Element Call's own page in containers, as the room's account and as a guest, alone in the call with a made-up camera and microphone. Not yet in a call with anyone else or in a real room." },
            { name: "Microsoft Teams", note: "Through Azure Communication Services, which your organization sets up and pays for. Tested against a stand-in, never in a real meeting." },
            { name: "Webex", note: "Use Laptop mode." },
          ],
        },
        {
          title: "Calendars",
          rows: [
            { name: "Google Calendar", note: "Shows, joins and books. Needs Google Workspace." },
            { name: "Microsoft 365", note: "Shows and joins bookings. Books from the room's screens when the room is allowed to write to the room mailbox." },
            { name: "Your own calendar server (CalDAV)", note: "Shows, joins and books. Tried against Radicale and Nextcloud in containers. Not yet in a real room." },
            { name: "No calendar", note: "Join with a link or a meeting ID." },
          ],
        },
        {
          title: "Room computers",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 GB)" },
            { name: "PC with Debian 13 or Ubuntu 24.04 LTS", note: "The install is verified in containers. No laptop switch." },
          ],
        },
        {
          title: "TV control from the table",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
        {
          title: "Your own systems",
          rows: [
            { name: "Building systems, over MQTT", note: "Tried against Mosquitto and Home Assistant in containers. Never with a building's real system." },
            { name: "Prometheus, Grafana and alerts", note: "From the dashboard. Tried in containers with a scripted room, never with a fleet of real rooms." },
            { name: "Updates from a mirror of your own", note: "Tried against Forgejo in a container. Never with a real organization's mirror." },
          ],
        },
      ],
      tvNote: "Any HDMI screen shows the meeting. Control from the table is for these six.",
      network: "The room's pages are open on your network, with no sign-in. Only Settings is behind a PIN. The pages answer over plain HTTP and over HTTPS: each room has its own certificate authority, and a screen is protected once it trusts that authority. The door sign app is not on HTTPS yet, and HTTPS has not been tried on real devices. Keep rooms on a network you trust.",
      closing: "To be honest, Croom is young. Most of it was built and run in real conference rooms, on a Raspberry Pi, in the fork it came from. This project has not yet verified it on real hardware itself.",
    },
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Is Croom really free?", a: "Yes. The software is free and open source under the Apache 2.0 license. You pay for the hardware. There is no Croom account, no subscription and no paid tier." },
      { q: "Which accounts do I need?", a: "None with Croom. To join Google Meet, the room needs a Google account of its own: the project's rooms use Google Workspace users, and a personal account has not been tried. To join Zoom, it needs the keys of a Meeting SDK app, made with a Zoom developer account. To join Jitsi Meet, it needs your server's name in Settings, and no account unless the server asks for a token. Booking from the room's screens needs a calendar the room may write to: Google Workspace, or a Microsoft 365 room mailbox (tested against a stand-in only)." },
      { q: "Does the room listen or record?", a: "Not unless you switch it on. The camera and the microphone are used by the meeting. With Meeting notes switched on in Settings, a person in the room can have the room take notes of one meeting: the TV says so, the sound goes to the speech service you chose and nowhere else, and it is deleted once it is words." },
      { q: "Is it safe to put on my office network?", a: "The room's pages are open to anyone on the same network, so that a table screen and a door sign need no sign-in. Settings are behind a PIN. The pages answer over plain HTTP and over HTTPS, with a certificate from the room's own authority: a screen that trusts that authority is protected from someone listening on the network. That has not been tried on real devices yet. Put rooms on a network you trust, as you would a printer." },
    ],
    guidesTitle: "Guides",
    guidesAll: "All guides",
    originTitle: "Built in France, in the open",
    originBody: "Croom began as a way to stop renting meeting rooms from the companies that sell the meetings. It is built by the people who use it.",
    originBy: "Built by",
    supportTitle: "Help make it better",
    supportBody: "Tried Croom on a TV, a camera or a panel we have not? Tell us what happened.",
    supportIssue: "Open an issue",
    supportContributing: "Read the contributing guide",
    cta: "Set up a room",
    backHome: "Back to the home page",
  },
  hardware: {
    title: "Hardware for a Croom room",
    lead: "Croom is software. You buy the parts, and most of them can be something you already own.",
    needTitle: "What you need",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "One room",
      note: "Enough for a first call.",
      items: [
        "A Raspberry Pi 4 (4 GB) or 5, or a PC",
        "A TV, or any HDMI screen",
        "A USB camera with a microphone",
        "Your phone or laptop, as the remote",
      ],
    },
    fleet: {
      title: "Several rooms",
      note: "Add what each room needs.",
      items: [
        "A table screen: a tablet, or a second Raspberry Pi with a touch display",
        "A door sign: any small screen with a browser",
        "The dashboard: any 64-bit computer that runs Docker",
        "A config file for each room",
      ],
    },
    firstCall: "For its first call, a room also needs a Google account of its own, or the keys of a Zoom Meeting SDK app.",
    tableTitle: "The reference room",
    tableLead: "The room Croom was built and run on, and what else works in each place.",
    colPart: "Part",
    colReference: "The reference room uses",
    colOther: "What else works",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Room device",
        reference: "A Raspberry Pi 5, or a Raspberry Pi 4 with 4 GB of memory, running Raspberry Pi OS 64-bit with desktop (Bookworm or Trixie).",
        other: "A PC (x86-64) with Debian 13 or Ubuntu 24.04 LTS, installed without a desktop. Verified in containers only, not yet on real PC hardware.",
      },
      {
        part: "Camera, microphone and speaker",
        reference: "A Logitech MeetUp. Croom's camera controls were built on it.",
        other: "Any USB camera and speakerphone joins meetings. Pan, tilt, zoom and Frame people need a camera that can be steered.",
      },
      {
        part: "TV",
        reference: "An LG webOS or Samsung Tizen smart TV, so the table can turn it on, change its input and set its volume.",
        other: "A Sony Bravia, a Roku TV, a Fire TV or a Google TV: see the table below. Any other HDMI screen shows the meeting, but cannot be controlled from the table.",
      },
      {
        part: "Table screen",
        reference: "A second Raspberry Pi with a 10.1-inch touch display.",
        other: "Any tablet or laptop with a browser. Or a PC with Debian 13 and a touch screen, verified in containers only.",
      },
      {
        part: "Door sign",
        reference: "An SMT1019 PoE wall panel with Android 14, running the Door Sign app. Its LED bar lights up in the status color.",
        other: "Any small screen with a browser. The LED bar is on the wall panel only.",
      },
      {
        part: "Dashboard",
        reference: "A Raspberry Pi 4 or 5 with 4 GB of memory or more, on its own.",
        other: "Any 64-bit computer that runs Docker. Or Kubernetes, with a Helm chart that has never been installed on a real cluster. A single room does not need a dashboard.",
      },
      {
        part: "Laptop mode",
        reference: "An ATEN US234 USB switch and a relay wired to the Raspberry Pi. A PC has no laptop switch.",
        other: "Leave it out if every call in the room is on Zoom, Google Meet or your Jitsi Meet server.",
      },
    ],
    tvTitle: "TVs the table can control",
    tvLead: "Any HDMI screen shows the meeting. These six can also be turned on and controlled from the table, over your network.",
    costTitle: "What it costs",
    costParas: [
      "The software costs nothing. There is no license per room, per month or per seat, and no paid tier.",
      "You pay for the hardware, once. The cost page lists every part with its price, and compares the total with the licensed room systems.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "What the table can do with each kind of TV",
    colTv: "TV",
    colOn: "Turn on",
    colInput: "Switch input",
    colVolume: "Volume",
    colPointer: "TV pointer",
    colTested: "Tested",
    samsungInput: "Input opens the TV's own source menu.",
    tested: "None of the six has been run against a real TV by this project. A room confirms its own TV the first time it is used.",
  },
  why: {
    title: "Why Croom exists",
    lead: "A meeting room should work for any meeting, on hardware you own.",
    sections: [
      {
        title: "A room should not belong to one platform",
        paras: [
          "Most room systems are sold by the companies that sell the meetings. They cost thousands per room, and then a license every month. And they tie the room to one platform.",
          "We think that is the wrong way round. The room is yours. It should join the meeting you were invited to.",
        ],
      },
      {
        title: "A Raspberry Pi is enough",
        paras: [
          "Joining a video meeting is not heavy work. A Raspberry Pi behind the TV does it. Add a camera with a microphone and a browser on the table, and you have a room.",
        ],
      },
      {
        title: "Open, so you can read it and fix it",
        paras: [
          "A meeting room has a camera and a microphone in it. You should be able to read what the software behind them does. Every line of Croom is public, under the Apache 2.0 license.",
          "If something does not fit your room, you can change it, or ask someone who can. Nobody has to wait for a vendor.",
        ],
      },
      {
        title: "To be honest, it is young",
        paras: [
          "Croom does not join Webex, and has never joined a real Teams meeting: its Teams join is tested against a stand-in only. The room's pages need no sign-in, and HTTPS protects only a screen that trusts the room's own authority, so rooms belong on a network you trust.",
          "Most of Croom was built and run in real conference rooms, on a Raspberry Pi. This project has not yet verified it on real hardware itself. The newer parts are tested only in containers or against stand-ins: the quick start, a PC as the room computer, TV control, the Microsoft 365 calendar, Jitsi Meet, joining Microsoft Teams and Meeting notes. The home page marks which is which.",
        ],
      },
      {
        title: "Who builds it",
        paras: [
          "Croom is built in France by Amir Moradi, in the open: every change is public.",
          "It stands on the work of others, who are thanked in the repository. Set up a room, tell us what happened, and you help build it too.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy and security",
    updated: "Updated December 8, 2026",
    lead: "This website keeps nothing about you. A Croom room has no cloud behind it. Here is what each of them does.",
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
          "There are no Croom servers, no account and no telemetry of ours. A room never reports to us. It talks to:",
        ],
        items: [
          "Zoom, to join Zoom meetings.",
          "Google, for the room's calendar and for Google Meet.",
          "A Jitsi Meet server, only if you name one: the room loads its meeting page from that server, and from no other.",
          "BigBlueButton servers, only if you name them: the room loads a meeting's pages from those servers, and a page that leaves them ends the join (a redirect from the server loads first). Tested against a stand-in, and in meetings on a real server in containers, with a made-up camera and microphone.",
          "La Suite Meet servers, only if you name them: the room loads a call's pages from those servers, and a page that leaves them ends the join (a redirect from the server loads first); the call's sound and video go to the LiveKit server it names. Tested against a stand-in, and in calls on a real server in containers, with a made-up camera and microphone.",
          "Nextcloud servers, only if you name them for Talk: the room loads a call's pages from those servers, and a page that leaves them ends the join (a redirect from the server loads first); the call's page also reaches the signaling, STUN and TURN servers the Nextcloud server names (by default Nextcloud GmbH's stun.nextcloud.com), and OpenStreetMap's map tiles when a location is shared in the chat. Tested against a stand-in, and in calls on a real server in containers, with a made-up camera and microphone and nobody else in them.",
          "Element Call servers, only if you name them: the room signs in there as its own Matrix account, or, with guest join on, as a guest Element Call's page registers on the homeserver under the room's name (a new account for each call, deactivated after it; left signed out where the homeserver refuses), refuses the TV's requests addressed to any other host in those calls (a listed server can still redirect one there), and ends the join when the call's page goes to one; the call's sound and video go to the media server those servers name. Tested against a stand-in, and joined once in containers, alone in the call with a made-up camera and microphone.",
          "Your own calendar server (CalDAV), only if the room reads its calendar there.",
          "Microsoft, only if the room reads a Microsoft 365 calendar.",
          "Microsoft's Azure Communication Services, only if you switch on joining Teams, with your organization's own key. Microsoft's calling library, which runs the meeting in the room's page, sends its own usage data to Microsoft.",
          "The speech service and the language model you chose, only while a room takes notes, and when someone presses Check in Settings. Meeting notes is off by default, and has been tested against stand-in services only.",
          "The mail relay you name, only when a person at the table asks for a meeting's notes to be mailed to the booking's organizer. Mailing the notes is off by default, and has been tested against a stand-in mail server only.",
          "The folder or webhook you name for meeting notes, only when a person at the table ticks it: the notes' text, never their link and never a sound. It is off by default, and has been tested against stand-ins, and once against Nextcloud and a webhook receiver in containers.",
          "The MQTT broker you name, only if you switch on building systems: whether the room is booked and in use, how many people are in it while they are counted, and when its next booking starts (its title only if you allow it). Never a picture or a sound. It is off by default, and has been tested against a stand-in broker, and once against Mosquitto and Home Assistant in containers.",
          "The helpdesk you name (GLPI, Zammad, a mail address or a webhook), only if you switch on Report a problem, and only when a person at the table presses Send: the room's name, place and address, its software, what it is doing, its table screens and door signs, the problems it has noted, the asset tag you gave it, its time zone, how many warnings and errors its log counted in the last day (never a line of it), and the person's note, if they write one. Never a picture or a sound, and nothing said, shown or named in a meeting. Check, in Settings, also reaches the helpdesk, and sends nothing of the room's state. It is off by default; it has been tested against stand-ins, and once by hand against GLPI and Zammad in containers, never against an organization's real helpdesk.",
          "Your own dashboard, if you run one. It sends nothing on, unless you give it a webhook for alerts: then it sends that webhook a room's name, and when the room went offline or came back.",
          "GitHub, or the mirror you name, to look for a newer version of Croom.",
          "ESPN's public feed, only if you switch on football scores on the door sign. They are off by default.",
        ],
      },
      {
        title: "Camera and microphone",
        paras: [
          "The camera and the microphone are used by the meeting, in the meeting's own page. Croom does not record or transcribe a meeting unless Meeting notes is switched on in the room's Settings and a person in the room then starts it for that one meeting.",
          "Meeting notes is off until you switch it on. While a room takes notes, its TV and its table screen say so, and in a call the room tells the other people in its name and in the chat. It takes notes of a call only on a Jitsi Meet server you run, never of a Zoom, Google Meet or Teams call. The room then sends the sound of that meeting to the speech service you chose, and its words to the language model you chose, and to nobody else. If both run on your own network, nothing leaves it. If you chose a hosted service, that service receives the sound or the words and keeps them under its own terms, and the table screen names it before anyone starts. In a call that your Jitsi Meet server transcribes itself, and if you switch that on too, the room sends no sound: it takes the server's own lines, each with the name the person typed in the call. Where the server sends the sound is set on the server, not by the room, and the transcription service it uses may be outside your network.",
          "The sound is deleted as soon as it has been turned into words. The words and the notes stay on the room computer for 24 hours, unless you set another time, and can be read only with the link the table screen showed during the meeting. Then they are deleted. None of it is sent to us, and none of it to your dashboard. If a person at the table asks for it, the notes are also mailed to the booking's organizer: that copy is the organizer's, and the room cannot delete it. If they tick it, the notes are also sent to the folder or webhook you named: that copy is your organization's, and the room cannot delete it either.",
          "If you switch on Auto framing or the people count, the room computer also looks at the camera's picture itself, to find where people are or how many there are. It keeps a number, never a picture.",
          "On the SMT1019 wall panel, the Door Sign app can act as a camera for UniFi Protect. This is off by default, and it stays off until you switch it on.",
        ],
      },
      {
        title: "On your network",
        paras: [
          "The room's pages are open to anyone on the same network. This is by design: a table screen and a door sign need no sign-in.",
          "It also means that anyone who can reach the room device on port 8080 can control a meeting, and read its title, its link and who is in it. Only Settings is behind a PIN, of 4 to 8 digits.",
          "The devices speak plain HTTP and HTTPS. For HTTPS each room makes a certificate authority of its own, with no outside service: a screen that trusts it talks to the room encrypted, and a screen that does not gets its browser's warning. The door sign app still uses plain HTTP, and HTTPS has not been tried on real devices. Put rooms on a network you trust, as you would a printer.",
          "The dashboard speaks plain HTTP too. A reverse proxy of your own can put TLS and your organization's sign-in in front of it. That does not protect the room's pages on port 8080.",
        ],
      },
      {
        title: "Keys",
        paras: [
          "The calendar key or the password of your own calendar server, the Zoom keys, the Azure Communication Services key for Teams, the key of a Jitsi Meet server that asks for one, the keys of the meeting notes services and the mail relay's password, the password or secret of the folder or webhook the notes may be sent to, the MQTT broker's password, the password of the room's Matrix account for Element Call, the helpdesk's key for Report a problem, the TV's pairing key, the room's own dashboard key and the key of its own HTTPS certificate authority stay on the room device, readable only by the room's own user. They are not sent to us, because there is nowhere to send them.",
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
    lead: "Set up a room step by step: the Raspberry Pi, the calendar, Zoom, Google Meet, Jitsi Meet, the door sign, the TV and the dashboard.",
    read: "Read the guide",
    faqTitle: "Frequently asked questions",
    related: "Read next",
    cta: "Get Croom on GitHub",
    ctaNote: "Free and open source. No Croom account, and nothing to pay per room.",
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
    builtBy: "Built in France by",
    icons: "Icons",
    typeface: "Typeface",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Acknowledgements",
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
