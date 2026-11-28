import type { Comparison } from "./types";

// English comparison pages (American English).
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

export const COMPARISONS_EN: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom vs Zoom Rooms: should you license Zoom Rooms or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Zoom Rooms: Open-Source Alternative Compared",
    description:
      "Zoom Rooms is licensed per room and joins Zoom, Teams, Meet and Webex. Croom is free, runs on a Raspberry Pi and joins Zoom and Meet. A fair comparison.",
    intro:
      "Zoom Rooms is Zoom's own software for conference rooms, licensed per room and run on Zoom Rooms appliances or on a Windows or Mac computer. Croom is free open-source software that turns a Raspberry Pi into a room system for Zoom and Google Meet. They answer the same need at very different scales.",
    verdict:
      "If your organization lives on Zoom and wants a commercial product with certified hardware that also reaches Teams, Google Meet and Webex meetings, Zoom Rooms is the safer choice. Croom suits a small team on Google Workspace that is comfortable installing software on a Raspberry Pi and wants no per-room license. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi behind the TV.",
        other: "Zoom's room software, run on a Zoom Rooms appliance or on a Windows or Mac computer, with a controller.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no account, no fee.",
        other: "A Zoom Rooms license for each room, billed monthly or annually. Zoom offers a 30-day trial.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) or Pi 5, any USB camera and speakerphone, any HDMI screen.",
        other: "A Zoom Rooms appliance, an iPad, or a macOS or Windows computer. Zoom lists certified hardware tested with major vendors.",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "Zoom's own room software. Its setup guide lists a Zoom Rooms license, a supported device and an admin role as the prerequisites.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "Joined through Zoom's interoperability setting. Zoom's article says this works with a single camera, microphone and speaker, on the first display only.",
      },
      {
        criterion: "Microsoft Teams and Webex meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Zoom Rooms plan lists joining Teams and Webex meetings. The features article lists SIP and phone for both, and the web client for Teams.",
        edge: "other",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar only, through a Google Workspace resource calendar.",
        other: "Microsoft 365, Exchange, Google Calendar and Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Door sign and booking",
        croom: "A door sign page with Use now and Book on the sign itself, and booking from the table screen.",
        other: "Scheduling displays, with an unlimited number listed in the Rooms plan, plus workspace reservation and a kiosk mode.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Centralized room management in Zoom's web portal, for admins whose role includes Zoom Rooms, with remote monitoring, updates and analytics.",
        edge: "other",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty.",
        other: "A commercial product from Zoom with a certified hardware program.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Rooms are added and administered in the Zoom web portal, under your Zoom account.",
      },
    ],
    body: [
      { type: "h2", text: "What each one is" },
      {
        type: "p",
        text: "Zoom Rooms is software from Zoom that runs the screen, camera and controller of a meeting room. Zoom's setup guide says each room needs a Zoom Rooms appliance, an iPad, or a macOS or Windows computer, plus a controller unless the screen is a touch device. Rooms are added and managed in the Zoom web portal. Croom is an open-source agent for a Raspberry Pi behind the TV. It shows a screensaver between meetings, reads the room's Google Calendar, and joins when someone presses Join now on the table screen. There is no Croom cloud and no account.",
      },
      { type: "h2", text: "The real differences" },
      {
        type: "p",
        text: "The first is reach. The Zoom Rooms plan lists joining Microsoft Teams, Google Meet and Webex meetings as well as Zoom's own, and calendar integration with Microsoft 365, Exchange and Google. Croom joins Zoom and Google Meet only, and reads Google Calendar only, so it needs Google Workspace. For a Teams or Webex call, Laptop mode hands the room's camera, speakerphone and TV to a laptop at the table.",
      },
      {
        type: "p",
        text: "The second is how Zoom itself is joined. Croom uses Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review, a free Zoom user per room and a Server-to-Server app, and that route is not yet verified against a live outside-hosted meeting. To be honest, if most of your Zoom calls are hosted by clients or partners, that is a real obstacle today.",
      },
      {
        type: "p",
        text: "The third is maturity. Zoom Rooms is a commercial product with certified hardware and central management. Croom is a young project. Its room pages are open on the local network over plain HTTP, with only Settings behind a PIN, and its TV control has been tested against stand-in TVs so far.",
      },
      { type: "h2", text: "What each costs, in kind" },
      {
        type: "p",
        text: "Zoom Rooms needs a license for each room, billed monthly or annually, on top of the room hardware. Croom has no license fee. You buy the Raspberry Pi, a USB camera and speakerphone, a screen and, if you want them, a touch display for the table and a panel for the door. You also pay in time: you install it, you update it, and you fix it when it breaks.",
      },
      { type: "h2", text: "Who should choose which" },
      {
        type: "p",
        text: "Choose Zoom Rooms if the room must work for anyone who walks in, on any major platform, with a vendor behind it. Choose Croom if you have a few rooms, Google Workspace, meetings mostly on your own Zoom account or on Meet, and someone on the team who is at ease with a Raspberry Pi and a command line.",
      },
    ],
    chooseOther: [
      "Your meetings are often hosted by other organizations on Zoom, Teams or Webex, and the room has to join them from the calendar invite.",
      "Your room calendars are in Microsoft 365 or Exchange.",
      "You want certified hardware, a vendor behind the product and central management for many rooms.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
      "Nobody on the team wants to install and maintain software on a Raspberry Pi.",
    ],
    chooseCroom: [
      "You run on Google Workspace and your meetings are on Google Meet or on your own Zoom account.",
      "You want no per-room license and no vendor account for the room system.",
      "You want to read and change the software that runs your room. It is under the Apache License 2.0.",
      "You want a table screen, a door sign and a TV screensaver from one small system, on hardware you choose.",
      "Your rooms are on a network you trust, and someone on the team enjoys this kind of setup.",
    ],
    faq: [
      {
        q: "Is a Croom room a Zoom Room?",
        a: "No. Croom joins Zoom meetings through Zoom's Meeting SDK. It is not Zoom Rooms software, it does not use a Zoom Rooms license, and it is not certified by Zoom.",
      },
      {
        q: "Can Croom join a Zoom meeting hosted by another company?",
        a: "Not out of the box. Meetings on your own Zoom account work. For meetings hosted by another account, your organization needs its own Meeting SDK app approved by Zoom's review (it can stay unlisted), a free Zoom user per room and a Server-to-Server app. That route is not yet verified against a live outside-hosted meeting.",
      },
      {
        q: "Does Zoom Rooms need a license for every room?",
        a: "Zoom's setup guide says that to deploy a full Zoom Room, your account must include Zoom Rooms licenses or a free 30-day trial. Its product page shows the plan as billed per room, monthly or annually.",
      },
      {
        q: "Can Zoom Rooms run on a Raspberry Pi?",
        a: "Zoom's requirements pages recommend Windows 11, macOS 12 or later, or Android-based appliances for the room computer. The pages we read do not mention the Raspberry Pi. Croom is built for it.",
      },
    ],
    sources: [
      { label: "Zoom Rooms product page and plan", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Zoom Support: Getting started with Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Zoom Support: Zoom Rooms system requirements",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Zoom Support: Zoom Rooms features",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Zoom Support: Joining a third-party meeting from a Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Zoom Support: Zoom Rooms interoperability with Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom vs Google Meet hardware: do you need a Meet hardware license to put Google Meet on the room TV?",
    metaTitle: "Croom vs Google Meet Hardware: A Fair Comparison",
    description:
      "Google Meet hardware needs a partner device and a yearly license per device. Croom runs on a Raspberry Pi with no fee. Both need Google Workspace.",
    intro:
      "Google Meet hardware is Google's room system: devices from partners such as Asus, Logitech, Neat and HP Poly, each with a Meet hardware license. Croom is free open-source software that puts Google Meet and Zoom on a TV from a Raspberry Pi. Both are for organizations on Google Workspace.",
    verdict:
      "Google Meet hardware is Google's own way to run Meet in a room. It is managed from the Google Admin console, and it also joins Zoom, Webex and Teams meetings. Croom does without the device license and the partner hardware, but it is a young project that you install and maintain yourself, with no vendor support. If you have more than a handful of rooms, or nobody to look after them, Meet hardware is the better fit.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi behind the TV.",
        other: "Room devices from Google's hardware partners that run Google Meet, each with a license from Google.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no account, no fee.",
        other: "A Meet hardware license for each device, sold for a one-year term, in addition to the Google Workspace subscription.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) or Pi 5, any USB camera and speakerphone, any HDMI screen.",
        other: "Google Meet compatible devices from the partners Google names: Asus, Logitech, Neat and HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Required: a resource calendar for the room and a Google Workspace user for each room.",
        other: "Required. Licenses are assigned and devices are managed in the Google Admin console.",
      },
      {
        criterion: "How the room joins Google Meet",
        croom: "Signed in as the room's own Google Workspace user from a persistent browser profile, after a one-time sign-in.",
        other: "As an enrolled Meet hardware device, with a calendar assigned to it in the Admin console.",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "Built-in interoperability, on by default, at no additional cost. Closed captions, sending chat and dual screens are not supported on these calls.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams and Webex meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Built-in interoperability for Webex and Teams, on by default. Presenting over HDMI is listed as not supported on Teams calls.",
        edge: "other",
      },
      {
        criterion: "Calendar and booking",
        croom: "Google Calendar. The room books, cancels and ends meetings from its screens and keeps a local copy for when Google is unreachable.",
        other: "Google Calendar. A calendar is assigned to each device, and people schedule and join meetings through Calendar.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Devices are enrolled, licensed and managed from the Google Admin console.",
        edge: "other",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty.",
        other: "A commercial Google Workspace product, on devices from Google's named hardware partners.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "What each one is" },
      {
        type: "p",
        text: "Google describes Meet hardware as meeting room devices from its partners that bring Google Meet to rooms of any size. The devices come as kits, video bars and boards. Each one is enrolled in your Google Workspace, given a license and a calendar in the Google Admin console, and then people join meetings from it through Calendar. Croom is an open-source agent for a Raspberry Pi behind the TV. It reads the room's Google Calendar with a service account, shows a screensaver between meetings, and joins when someone presses Join now on the table screen.",
      },
      { type: "h2", text: "The real differences" },
      {
        type: "p",
        text: "Both need Google Workspace. The difference is how the room gets into a meeting. A Meet hardware device is a licensed Google device. Croom has no such status: Meet refuses automated guests, so each Croom room joins signed in as its own Google Workspace user, from a browser profile that is signed in once on the TV.",
      },
      {
        type: "p",
        text: "Meet hardware also reaches further. Google's help pages say the devices join Zoom, Webex and Microsoft Teams meetings through built-in interoperability that is on by default, with some features missing on those calls. Croom joins Zoom and Google Meet only. Teams and Webex are not supported; Laptop mode lends the room to a laptop instead. For Zoom, meetings on your own account work, but meetings hosted by another account need your own Meeting SDK app to pass Zoom's review.",
      },
      {
        type: "p",
        text: "To be honest, Croom is a young project. Its room pages are open on the local network over plain HTTP, with only Settings behind a PIN. There is no vendor support, no certification and no warranty, and its TV control has been tested against stand-in TVs so far.",
      },
      { type: "h2", text: "What each costs, in kind" },
      {
        type: "p",
        text: "Meet hardware means buying a device from a partner and a Meet hardware license for it. Google says the license is sold for a one-year term, on top of your Google Workspace subscription, and that a small number can be bought directly in the Admin console and larger numbers through a reseller. Croom has no license fee. You buy the Raspberry Pi, a USB camera and speakerphone and a screen, and you give each room a Google Workspace user. You also pay in time: you install it, update it and repair it yourself.",
      },
      { type: "h2", text: "Who should choose which" },
      {
        type: "p",
        text: "Choose Meet hardware if the rooms must be managed centrally, join whatever platform the invite names, and be someone else's job to keep working. Choose Croom if you have a few rooms on a network you trust, meet on Google Meet or your own Zoom account, and have someone who is at ease with a Raspberry Pi.",
      },
    ],
    chooseOther: [
      "You want Google's own room product, enrolled and managed in the Google Admin console.",
      "The room must join Teams or Webex meetings, or Zoom meetings hosted by other organizations.",
      "You have many rooms and want one console for all of them.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
      "You would rather buy a finished device than assemble and maintain one.",
    ],
    chooseCroom: [
      "You have a few rooms and do not want a yearly license for each device.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want the room to book, cancel and end meetings from a table screen and a door sign, with a local copy of the calendar.",
      "You also meet on your own Zoom account and want the same room to join both.",
      "You want open-source software with no vendor account, and you are ready to look after it.",
    ],
    faq: [
      {
        q: "Does Google Meet hardware need a license?",
        a: "Yes. Google's help says you need to buy and assign a Meet hardware license for each device, that licenses are sold for a one-year term, and that they are required in addition to your Google Workspace subscription.",
      },
      {
        q: "Can Meet hardware join Zoom or Teams meetings?",
        a: "Google's help says Meet hardware devices can join Webex, Zoom and Microsoft Teams calls at no additional cost, and that this is on by default. It lists features that are not supported on those calls, such as closed captions and sending chat messages.",
      },
      {
        q: "Does Croom work without Google Workspace?",
        a: "No. Croom reads a Google Workspace resource calendar for the room, and each room joins Google Meet as its own Google Workspace user. Microsoft 365 calendars are not supported.",
      },
      {
        q: "Is Croom an official Google Meet device?",
        a: "No. Croom is an independent open-source project. It is not Meet hardware, it is not certified by Google, and it has no vendor support or warranty.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Google Workspace Help: Introduction to Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Google Workspace Help: Buy Meet hardware licenses",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Google Workspace Help: Meet interoperability FAQ",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Google Workspace Help: Allow Meet hardware to join third-party video conferencing services",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom vs Microsoft Teams Rooms: can an open-source room system replace a Teams Room?",
    metaTitle: "Croom vs Microsoft Teams Rooms: An Honest Comparison",
    description:
      "Teams Rooms runs on certified devices with a Basic or Pro license and joins Teams, Zoom, Webex and Meet. Croom is free but does not join Teams.",
    intro:
      "Microsoft Teams Rooms is Microsoft's room system for Teams meetings, run on certified Windows or Android devices with a Teams Rooms license. Croom is free open-source software for a Raspberry Pi that joins Zoom and Google Meet. The short answer: if your meetings are on Teams, Croom cannot replace a Teams Room today.",
    verdict:
      "For an organization on Microsoft 365, Teams Rooms is the right tool. It joins Teams meetings natively, reads Exchange room calendars, and can join Zoom, Webex and Google Meet meetings as a guest. Croom supports neither Teams nor Microsoft 365 calendars. Croom makes sense only where the organization runs on Google Workspace, meets on Zoom or Meet, and is willing to maintain a young open-source project itself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi behind the TV.",
        other: "Microsoft's room software for Teams, on a Windows compute module with a touch console, an Android device, or a Surface Hub.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no account, no fee.",
        other: "Every shared meeting device needs a Teams Rooms license. Basic comes at no additional cost with a certified system, for up to 25 rooms. Pro is a paid license per room, paid yearly.",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) or Pi 5, any USB camera and speakerphone, any HDMI screen.",
        other: "Certified Teams Rooms systems and peripherals from Microsoft's device partners. Microsoft publishes the list.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Native: one-touch join, proximity join and join by meeting ID.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "Direct Guest Join with Basic or Pro, at up to 720p on one display, or SIP join with Pro and a paid SIP dialing plan.",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "Direct Guest Join from the calendar or by meeting ID, or SIP join with Pro and a paid SIP dialing plan.",
      },
      {
        criterion: "Webex meetings",
        croom: "Not supported.",
        other: "Direct Guest Join from the calendar, or SIP join with Pro and a paid SIP dialing plan.",
        edge: "other",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar only, through a Google Workspace resource calendar. Microsoft 365 calendars are not supported.",
        other: "An Exchange Online room mailbox on the room's resource account. Exchange Server needs a hybrid configuration.",
      },
      {
        criterion: "Management and security",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Teams admin center and the Pro Management Portal. Secure boot and Assigned Access with both licenses; remote configuration, analytics and Conditional Access with Pro.",
        edge: "other",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty.",
        other: "Microsoft's Teams Devices Certification Program covers hardware design and performance, including security, audio and video quality.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "The device signs in to Microsoft 365 with its resource account and needs network access to Microsoft's services.",
      },
    ],
    body: [
      { type: "h2", text: "What each one is" },
      {
        type: "p",
        text: "Microsoft Teams Rooms is the Teams app for a shared room. Microsoft defines a Teams Rooms system as a Windows compute module with a touch console, an Android device with a console, or a Surface Hub. Each device signs in with a resource account that has an Exchange mailbox, which is also what people invite to book the room. Croom is an open-source agent for a Raspberry Pi behind the TV. It reads the room's Google Calendar, shows a screensaver between meetings, and joins a Zoom or Google Meet meeting when someone presses Join now on the table screen.",
      },
      { type: "h2", text: "The real differences" },
      {
        type: "p",
        text: "The two live in different worlds. Teams Rooms belongs to Microsoft 365: Teams meetings, Exchange calendars, the Teams admin center. Croom belongs to Google Workspace: Google Calendar and Google Meet, plus Zoom. Croom does not join Teams meetings and does not read Microsoft 365 calendars. Its workaround is Laptop mode, which lends the room's camera, speakerphone and TV to a laptop at the table and blocks the room's calendar for that time.",
      },
      {
        type: "p",
        text: "Teams Rooms also crosses platforms. Microsoft's documentation describes Direct Guest Join for Webex, Zoom and Google Meet meetings, at up to 720p on one display, and a SIP route with the Pro license. Croom joins Zoom through Zoom's Meeting SDK, and meetings hosted by another Zoom account need your own Meeting SDK app to pass Zoom's review.",
      },
      {
        type: "p",
        text: "To be honest about the rest: Croom is a young project with no vendor support, no certification and no warranty. Its room pages are open on the local network over plain HTTP, with only Settings behind a PIN, and its TV control has been tested against stand-in TVs so far.",
      },
      { type: "h2", text: "What each costs, in kind" },
      {
        type: "p",
        text: "Teams Rooms means buying a certified system and assigning it a Teams Rooms license. Microsoft says Basic comes at no additional cost for up to 25 rooms, and that Pro is a paid license per room that adds features such as dual screens, remote management and device analytics. Croom has no license fee. You buy the Raspberry Pi, a USB camera and speakerphone and a screen, you need Google Workspace, and you spend your own time installing and maintaining it.",
      },
      { type: "h2", text: "Who should choose which" },
      {
        type: "p",
        text: "If your organization uses Microsoft 365 and meets on Teams, choose Teams Rooms. Croom is not an alternative there. If you run on Google Workspace, meet on Google Meet or your own Zoom account, and only now and then get a Teams invite, Croom with Laptop mode can cover a small room.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "Your room calendars are in Exchange or Microsoft 365. Croom reads Google Calendar only.",
      "You want certified hardware and central management, with Conditional Access and device analytics on the Pro license.",
      "You have up to 25 rooms and the Basic license covers what you need at no additional license cost.",
      "The room must also join Webex meetings, or Zoom meetings hosted by other organizations.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "Teams invites are rare, and plugging a laptop into the room through Laptop mode is acceptable for them.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you choose, with no room license.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Can Croom join a Microsoft Teams meeting?",
        a: "No. Teams is not supported. For a Teams call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, and blocks the room's calendar for that time.",
      },
      {
        q: "Is Teams Rooms Basic free?",
        a: "Microsoft says Teams Rooms Basic provides core meeting experiences at no additional cost to organizations that purchase a certified Teams Rooms system, and that up to 25 Basic licenses can be assigned. Beyond that, or for the Pro features, a Teams Rooms Pro license is needed.",
      },
      {
        q: "Can a Teams Room join Zoom or Google Meet meetings?",
        a: "Yes, according to Microsoft's documentation. Direct Guest Join covers Webex, Zoom and Google Meet, with limits such as 720p video, one display and no content sharing over HDMI. A SIP route is available with the Pro license and a paid SIP dialing plan.",
      },
      {
        q: "Does Croom work with Microsoft 365 calendars?",
        a: "No. Croom reads a Google Workspace resource calendar. Microsoft 365 calendar support is not available today.",
      },
    ],
    sources: [
      {
        label: "Microsoft Teams Rooms product page",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: Microsoft Teams Rooms licenses",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: Third-party meetings on Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: Teams Rooms certified systems and peripherals",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: Create and configure resource accounts for Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: Prepare your environment for Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom vs Cisco Room Kit: is a Raspberry Pi room a realistic alternative to Cisco collaboration devices?",
    metaTitle: "Croom vs Cisco Room Kit: Open-Source Room Compared",
    description:
      "Cisco Room Kit devices run RoomOS and join Webex, Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Cisco Room Kit devices are purpose-built room systems: a codec, a camera and a touch controller running Cisco's RoomOS and managed from Control Hub. Croom is free open-source software that builds a simpler room from a Raspberry Pi and a USB camera. They are aimed at very different rooms.",
    verdict:
      "Cisco's devices are the choice for larger rooms, mixed platforms and IT teams that need central management, encrypted administration and a warranty. Croom covers a small room on Google Workspace that meets on Zoom or Google Meet, for the cost of the parts and your own time. Croom does not join Webex or Teams, has no vendor support, and is a young project.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi behind the TV.",
        other: "Hardware and software together: kits with a codec, a camera and a Room Navigator touch controller, running Cisco RoomOS.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no account, no fee.",
        other: "A hardware purchase. Cisco's data sheets list some software options as ordered separately, and Zoom's signed-in mode needs a Zoom Rooms subscription.",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) or Pi 5 and any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Cisco's own codecs, cameras and controllers. The Room Kit EQ data sheet describes a multi-lens camera and computing unit for large rooms.",
      },
      {
        criterion: "Webex meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Native, with end-to-end encryption for calls and meetings on Webex listed in the data sheets.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported.",
        other: "Joined by WebRTC or Cisco's video integration (CVI) once enabled in Control Hub. Some models can run Microsoft Teams Rooms itself.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "Four ways, per Cisco's help: SIP, Zoom's Conference Room Connector, guest mode, or signed-in mode with a Zoom Rooms subscription, on supported models.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "Joined by WebRTC once enabled in Control Hub. One-button join needs Cisco's Hybrid Calendar with Google or Microsoft 365.",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar only, through a Google Workspace resource calendar.",
        other: "Google Calendar, Microsoft Exchange or Office 365, through Cisco's Hybrid Calendar.",
        edge: "other",
      },
      {
        criterion: "Where it registers",
        croom: "Nowhere. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "To the Webex cloud, or on premises to Cisco Unified Communications Manager.",
      },
      {
        criterion: "Management and security",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Control Hub for provisioning, monitoring and analytics. Administration over HTTPS and SSH, and encrypted media, per the data sheets.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty.",
        other: "A one-year limited warranty on the kits whose data sheets we read, and Cisco Support.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "What each one is" },
      {
        type: "p",
        text: "A Cisco Room Kit is a bundle of Cisco hardware. The Room Kit Pro G2 data sheet lists a codec, a camera and a Room Navigator touch controller. The devices run RoomOS and are managed in Control Hub, Cisco's cloud dashboard. The Room Kit EQ data sheet says that device can register in the Webex cloud or on premises. Croom is an open-source agent for a Raspberry Pi behind the TV, with a USB camera and speakerphone. It reads the room's Google Calendar, shows a screensaver between meetings, and joins when someone presses Join now on the table screen.",
      },
      { type: "h2", text: "The real differences" },
      {
        type: "p",
        text: "Start with platforms. Cisco's devices join Webex natively, and Cisco's help pages describe joining Microsoft Teams and Google Meet by WebRTC and Zoom in four different ways. Some models can run Microsoft Teams Rooms or Zoom Rooms as the room's own interface. Croom joins Zoom and Google Meet only. Webex and Teams are not supported; Laptop mode hands the room's camera, speakerphone and TV to a laptop instead. On Zoom, meetings hosted by another account need your own Meeting SDK app to pass Zoom's review.",
      },
      {
        type: "p",
        text: "Then security and management. Cisco's data sheets list administration over HTTPS and SSH, encrypted media and end-to-end encryption for Webex meetings. Croom's room pages are open on the local network over plain HTTP, and only Settings is behind a PIN. HTTPS on the devices is not built. Croom's dashboard is something you host yourself.",
      },
      {
        type: "p",
        text: "To be honest, this is not a contest between equals. Cisco sells engineered hardware with a warranty and a support organization. Croom is a young project with no vendor support, no certification and no warranty, and its TV control has been tested against stand-in TVs so far.",
      },
      { type: "h2", text: "What each costs, in kind" },
      {
        type: "p",
        text: "With Cisco you buy the kit. The data sheets list some software options as ordered separately, and Cisco's help says the signed-in Zoom experience also needs a Zoom Rooms subscription. Any other license or subscription terms are a question for Cisco or a reseller. With Croom there is no license fee. You buy a Raspberry Pi, a USB camera and speakerphone and a screen, you need Google Workspace, and you spend your own time on installation and upkeep.",
      },
      { type: "h2", text: "Who should choose which" },
      {
        type: "p",
        text: "Choose Cisco for boardrooms, for organizations on Webex or Teams, and wherever IT needs encrypted management and a contract. Choose Croom for a small room on a trusted network, in an organization on Google Workspace that meets on Google Meet or its own Zoom account and has someone happy to run a Raspberry Pi.",
      },
    ],
    chooseOther: [
      "You meet on Webex or Microsoft Teams. Croom joins neither.",
      "You are equipping a large room and want cameras, audio and a controller engineered as one system.",
      "IT requires encrypted administration and central management of every room.",
      "You need a warranty and a vendor's support organization behind the room.",
      "You want the option to register devices on premises rather than in a cloud.",
    ],
    chooseCroom: [
      "You have a small room and a small budget, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software with no license fee and no vendor account.",
      "Your rooms are on a network you trust, and someone on the team can install and maintain the system.",
    ],
    faq: [
      {
        q: "Can Croom join Webex meetings?",
        a: "No. Webex is not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, so someone can run the Webex call from their own computer.",
      },
      {
        q: "Do Cisco Room Kit devices need the Webex cloud?",
        a: "Not necessarily. Cisco's Room Kit EQ data sheet says the device can register on premises or in the Webex cloud, and lists native registration on Cisco Unified Communications Manager.",
      },
      {
        q: "Can a Cisco room device join Zoom and Google Meet meetings?",
        a: "Yes, according to Cisco's help pages. Google Meet is joined by WebRTC once it is enabled in Control Hub. Zoom can be joined by SIP, through Zoom's Conference Room Connector, or in guest or signed-in mode on supported models.",
      },
      {
        q: "Is a Croom room as secure as a Cisco device?",
        a: "No. Cisco's data sheets list administration over HTTPS and SSH and encrypted media. Croom's room pages are open on the local network over plain HTTP, with only Settings behind a PIN, so anyone who can reach the device can control a meeting. Put Croom rooms on a network you trust.",
      },
    ],
    sources: [
      {
        label: "Cisco: Collaboration endpoints",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Cisco Room Kit EQ data sheet",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Cisco Room Kit Pro G2 data sheet",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Webex Help: Enable WebRTC and CVI to join a Microsoft Teams meeting from Board, Desk, and Room Series",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Webex Help: Enable WebRTC to join Google Meet meetings on Board, Desk, and Room Series",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Webex Help: Enable Zoom meetings on Board, Desk, and Room Series",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Webex Help: Introduction to Zoom Rooms on Cisco devices",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Webex Help: Cisco video collaboration devices with Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Webex Help: Add shared devices and services to a workspace",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom vs Neat: should you buy a Neat Bar or build the room yourself?",
    metaTitle: "Croom vs Neat Bar: Buy a Device or Build the Room?",
    description:
      "Neat devices run Zoom Rooms, Teams Rooms or Google Meet with that platform's license. Croom is free software for a Raspberry Pi. An honest comparison.",
    intro:
      "Neat makes meeting room devices, such as the Neat Bar, that are certified for Zoom, Microsoft Teams and Google Meet. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera you choose. One is a finished device; the other is a project you run yourself.",
    verdict:
      "A Neat device is the simpler route if you want a finished product with a warranty that runs your platform's own room software, including Microsoft Teams. Croom has no license fee and lets you choose every part, but you assemble and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi behind the TV.",
        other: "Hardware: video bars, boards and touch controllers that run a meeting platform's room software.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no account, no fee.",
        other: "A hardware purchase, plus the platform's license: a Zoom Rooms license, Teams Rooms Basic or Pro, or a Google Meet hardware license. Neat Open needs no paid subscription.",
      },
      {
        criterion: "Hardware",
        croom: "Parts you choose: Raspberry Pi 4 (4 GB) or Pi 5, any USB camera and speakerphone, any HDMI screen.",
        other: "Neat's own devices. The Neat Bar is described as a meeting room device for small to medium-sized spaces.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Certified for Google Meet, Microsoft Teams and Zoom, plus Neat Open for use without a single video platform.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Neat Bar page lists Microsoft Teams Rooms on Android as a native platform.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode over USB, and Neat Open, which lets someone run the meeting from a laptop with the device's camera and audio.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Neat Pad, a dedicated touch controller that doubles as a room availability display.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Neat Pulse, a cloud management service: automatic updates, remote control and audit logs on the free Starter plan; single sign-on and API access on paid plans.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty.",
        other: "A one-year warranty is listed with purchase on the Neat Bar page. Paid Neat Pulse plans add priority support and, on Pro, an extended warranty and advance hardware replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Neat Open is configured through Neat Pulse. Zoom, Teams and Google Meet devices use that platform's license and admin tools.",
      },
    ],
    body: [
      { type: "h2", text: "What each one is" },
      {
        type: "p",
        text: "Neat makes the hardware for a meeting room: bars, boards and the Neat Pad touch controller. Neat says its devices are certified for Google Meet, Microsoft Teams and Zoom, and they run that platform's room software. Neat Open is a further option for rooms that are not tied to one video platform. Croom is software only. It runs on a Raspberry Pi behind the TV with a USB camera and speakerphone, reads the room's Google Calendar, and joins a Zoom or Google Meet meeting when someone presses Join now on the table screen.",
      },
      { type: "h2", text: "The real differences" },
      {
        type: "p",
        text: "A Neat device is one product from one company. Croom is a set of parts: a Pi, a camera, a speakerphone, a TV, perhaps a second Pi with a touch display for the table and a panel by the door. You choose them and you put them together. Croom's camera controls were built on the Logitech MeetUp, and its TV control for LG and Samsung sets has been tested against stand-in TVs so far.",
      },
      {
        type: "p",
        text: "Platforms differ too. A Neat device can run Microsoft Teams Rooms, Zoom Rooms or Google Meet. Croom joins Zoom and Google Meet only, needs Google Workspace, and does not support Teams or Webex. For Zoom meetings hosted by another account, your organization needs its own Meeting SDK app approved by Zoom's review.",
      },
      {
        type: "p",
        text: "To be honest, Croom is a young project. Its room pages are open on the local network over plain HTTP, with only Settings behind a PIN, and there is no vendor support, no certification and no warranty. Neat sells its devices with a warranty and a management service, Neat Pulse.",
      },
      { type: "h2", text: "What each costs, in kind" },
      {
        type: "p",
        text: "With Neat you buy the device, and Neat's licensing guide says the platform license comes on top: a Zoom Rooms license per space, Teams Rooms Basic or Pro, or a Google Meet hardware license. Neat Pulse has a free Starter plan and paid plans with more support. Neat Open needs no paid subscription. With Croom there is no license fee. You buy the parts, and you spend your own time installing, updating and repairing the room.",
      },
      { type: "h2", text: "Who should choose which" },
      {
        type: "p",
        text: "Choose Neat if you want to mount one device, sign it in and have a warranty. Choose Croom if you like building things, your organization is on Google Workspace, your meetings are on Google Meet or your own Zoom account, and a room that needs occasional attention is acceptable.",
      },
    ],
    chooseOther: [
      "You want a finished device with a warranty rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management with audit logs, and single sign-on on a paid plan.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You want to choose and reuse your own parts: a Raspberry Pi, a USB camera and speakerphone, the TV already on the wall.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Neat Bar need a subscription?",
        a: "Neat's pages say its devices require a license from the meeting platform, bought separately from Zoom or Microsoft, or a Google Meet hardware license for Google Meet. Neat Pulse Starter is free, and Neat says Neat Open needs no paid subscription.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "How is Croom installed?",
        a: "From a terminal on Raspberry Pi OS: you clone the repository, copy and edit a room configuration file, and run the installer. Settings, updates and rollback are then on the table screen behind a PIN. If a terminal sounds unfamiliar, a finished device is the better route.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Neat device running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      { label: "Neat: home page and device range", url: "https://neat.no/" },
      { label: "Neat Bar product page", url: "https://neat.no/bar/" },
      { label: "Neat Pulse plans", url: "https://neat.no/pulse/" },
      {
        label: "Neat licensing guide for dedicated platforms",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat for Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Neat Support: Neat Open overview", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },
];
