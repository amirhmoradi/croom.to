import type { Comparison } from "./types";

// English comparison pages (American English).
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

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
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Zoom's room software, run on a Zoom Rooms appliance or on a Windows or Mac computer, with a controller.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A Zoom Rooms license for each room, billed monthly or annually. Zoom offers a 30-day trial.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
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
        croom: "Webex: not supported. Teams: joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in; tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
        other: "The Zoom Rooms plan lists joining Teams and Webex meetings. The features article lists SIP and phone for both, and the web client for Teams.",
        edge: "other",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar or a Microsoft 365 room mailbox, with booking from the room's screens. The Microsoft 365 path is tested against a stand-in only.",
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
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Centralized room management in Zoom's web portal, for admins whose role includes Zoom Rooms, with remote monitoring, updates and analytics.",
        edge: "other",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Zoom with a certified hardware program.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one (that join is tested against a stand-in and a self-hosted server in containers, not yet in a real room).",
        other: "Rooms are added and administered in the Zoom web portal, under your Zoom account.",
      },
    ],
    chooseOther: [
      "Your meetings are often hosted by other organizations on Zoom, Teams or Webex, and the room has to join them from the calendar invite.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom reads a Microsoft 365 room mailbox and books in it, but has not yet been tried against a real one.",
      "You want certified hardware, a vendor behind the product and central management for many rooms.",
      "Your security policy does not allow room controls served with no sign-in, or needs certificates from an authority your organization manages.",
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
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Room devices from Google's hardware partners that run Google Meet, each with a license from Google.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A Meet hardware license for each device, sold for a one-year term, in addition to the Google Workspace subscription.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Google Meet compatible devices from the partners Google names: Asus, Logitech, Neat and HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Needed for Google Meet and for booking: a Google Workspace user for each room, and a resource calendar.",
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
        croom: "Webex: not supported. Teams: joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in; tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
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
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Devices are enrolled, licensed and managed from the Google Admin console.",
        edge: "other",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial Google Workspace product, on devices from Google's named hardware partners.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You want Google's own room product, enrolled and managed in the Google Admin console.",
      "The room must join Teams or Webex meetings, or Zoom meetings hosted by other organizations.",
      "You have many rooms and want one console for all of them.",
      "Your security policy does not allow room controls served with no sign-in, or needs certificates from an authority your organization manages.",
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
        a: "Partly. A room joins Zoom with the keys of a Zoom Meeting SDK app, and it can read a Microsoft 365 room calendar and book in it, though that is tested against a stand-in only. It also joins Jitsi Meet on a server you name, which needs no Google account (tested against a stand-in and a self-hosted server in containers, not yet in a real room). Joining Google Meet needs Google: a Google Workspace user for each room.",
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
      "Teams Rooms runs on certified devices with a license and joins Teams, Zoom, Webex and Meet. Croom is free; its Teams join is tested against a stand-in only.",
    intro:
      "Microsoft Teams Rooms is Microsoft's room system for Teams meetings, run on certified Windows or Android devices with a Teams Rooms license. Croom is free open-source software for a Raspberry Pi that joins Zoom and Google Meet. The short answer: if your meetings are on Teams, Croom cannot replace a Teams Room today.",
    verdict:
      "For an organization on Microsoft 365, Teams Rooms is the right tool. It joins Teams meetings natively, reads Exchange room calendars, and can join Zoom, Webex and Google Meet meetings as a guest. Croom joins Teams only as an external participant through Azure Communication Services, never yet in a real meeting, and its Microsoft 365 calendar, reading a room mailbox and booking in it, has not yet been tried against a real tenant. Croom makes sense only where the organization runs on Google Workspace, meets on Zoom or Meet, and is willing to maintain a young open-source project itself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Microsoft's room software for Teams, on a Windows compute module with a touch console, an Android device, or a Surface Hub.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "Every shared meeting device needs a Teams Rooms license. Basic comes at no additional cost with a certified system, for up to 25 rooms. Pro is a paid license per room, paid yearly.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Certified Teams Rooms systems and peripherals from Microsoft's device partners. Microsoft publishes the list.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in. Tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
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
        croom: "Google Calendar or a Microsoft 365 room mailbox, with booking from the room's screens. The Microsoft 365 path is tested against a stand-in only.",
        other: "An Exchange Online room mailbox on the room's resource account. Exchange Server needs a hybrid configuration.",
      },
      {
        criterion: "Management and security",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Teams admin center and the Pro Management Portal. Secure boot and Assigned Access with both licenses; remote configuration, analytics and Conditional Access with Pro.",
        edge: "other",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "Microsoft's Teams Devices Certification Program covers hardware design and performance, including security, audio and video quality.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one (that join is tested against a stand-in and a self-hosted server in containers, not yet in a real room).",
        other: "The device signs in to Microsoft 365 with its resource account and needs network access to Microsoft's services.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom joins Teams meetings only as an external participant, through a service you set up, and has never been tried in a real one.",
      "Your room calendars are in Exchange or Microsoft 365. Croom reads a Microsoft 365 room mailbox and books in it, but has not yet been tried against a real one.",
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
        a: "Only through Azure Communication Services, which your organization sets up and pays for: the room then joins as an external participant, when the meeting's organization lets guests in. This is tested against a stand-in and has never been tried in a real Teams meeting. Otherwise Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, and blocks the room's calendar for that time.",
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
        a: "Partly. A room can read a Microsoft 365 room mailbox: it shows the bookings and joins those with a Zoom or Google Meet link. It books in that calendar from its own screens when it is allowed to write to the mailbox. A booking with only a Teams link is joined when the room joins Teams, and shown but not joined otherwise. This is tested against a stand-in only, not yet against a real tenant.",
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
      "Cisco's devices are the choice for larger rooms, mixed platforms and IT teams that need central management, encrypted administration and a warranty. Croom covers a small room on Google Workspace that meets on Zoom or Google Meet, for the cost of the parts and your own time. Croom does not join Webex, joins Teams only through a service you set up and has never tried it in a real meeting, has no vendor support, and is a young project.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware and software together: kits with a codec, a camera and a Room Navigator touch controller, running Cisco RoomOS.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Cisco's data sheets list some software options as ordered separately, and Zoom's signed-in mode needs a Zoom Rooms subscription.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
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
        croom: "Joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in. Tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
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
        croom: "Google Calendar or a Microsoft 365 room mailbox, with booking from the room's screens. The Microsoft 365 path is tested against a stand-in only.",
        other: "Google Calendar, Microsoft Exchange or Office 365, through Cisco's Hybrid Calendar.",
        edge: "other",
      },
      {
        criterion: "Where it registers",
        croom: "Nowhere. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one (that join is tested against a stand-in and a self-hosted server in containers, not yet in a real room).",
        other: "To the Webex cloud, or on premises to Cisco Unified Communications Manager.",
      },
      {
        criterion: "Management and security",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Control Hub for provisioning, monitoring and analytics. Administration over HTTPS and SSH, and encrypted media, per the data sheets.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A one-year limited warranty on the kits whose data sheets we read, and Cisco Support.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You meet on Webex or Microsoft Teams. Croom does not join Webex, and its Teams join has never been tried in a real meeting.",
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
        a: "No. Cisco's data sheets list administration over HTTPS and SSH and encrypted media. Croom's room pages are open on the local network with no sign-in, with only Settings behind a PIN, so anyone who can reach the device can control a meeting. Croom serves them over HTTPS too, with a certificate from the room's own authority that each screen must be made to trust, and that has not been tried on real devices. Put Croom rooms on a network you trust.",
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
      "A Neat device is the simpler route if you want a finished product with a warranty that runs your platform's own room software, including Microsoft Teams. Croom has no license fee and lets you choose every part, but you assemble and maintain it, and it joins only Zoom, Google Meet, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Teams through a service you set up (tested against a stand-in only). Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: video bars, boards and touch controllers that run a meeting platform's room software.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase, plus the platform's license: a Zoom Rooms license, Teams Rooms Basic or Pro, or a Google Meet hardware license. Neat Open needs no paid subscription.",
      },
      {
        criterion: "Hardware",
        croom: "Parts you choose: a Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Neat's own devices. The Neat Bar is described as a meeting room device for small to medium-sized spaces.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom, Google Meet, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Microsoft Teams through Azure Communication Services, which you set up (tested against a stand-in only).",
        other: "Certified for Google Meet, Microsoft Teams and Zoom, plus Neat Open for use without a single video platform.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in. Tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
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
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Neat Pulse, a cloud management service: automatic updates, remote control and audit logs on the free Starter plan; single sign-on and API access on paid plans.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A one-year warranty is listed with purchase on the Neat Bar page. Paid Neat Pulse plans add priority support and, on Pro, an extended warranty and advance hardware replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one.",
        other: "Neat Open is configured through Neat Pulse. Zoom, Teams and Google Meet devices use that platform's license and admin tools.",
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
        a: "From a terminal on the room computer: one command, then a restart. The TV then shows the address of the room page, and the rest is done from a phone or the table screen, behind a PIN. If a terminal sounds unfamiliar, a finished device is the better route.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Neat device running Teams Rooms?",
        a: "Only through Azure Communication Services, which your organization sets up and pays for: the room then joins as an external participant, when the meeting's organization lets guests in. This is tested against a stand-in and has never been tried in a real Teams meeting. Otherwise Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins only Zoom, Google Meet, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Teams through a service you set up (tested against a stand-in only). Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom, Google Meet, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Microsoft Teams through Azure Communication Services, which you set up (tested against a stand-in only).",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in. Tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served with no sign-in, or needs certificates from an authority your organization manages.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "Only through Azure Communication Services, which your organization sets up and pays for: the room then joins as an external participant, when the meeting's organization lets guests in. This is tested against a stand-in and has never been tried in a real Teams meeting. Otherwise Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins only Zoom, Google Meet, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Teams through a service you set up (tested against a stand-in only). Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom, Google Meet, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Microsoft Teams through Azure Communication Services, which you set up (tested against a stand-in only).",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in. Tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins only Zoom and Google Meet meetings, Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room), and Microsoft Teams through Azure Communication Services, which you set up (tested against a stand-in only). For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Joined as an external participant through Azure Communication Services, which your organization sets up and pays for, when the meeting's organization lets guests in. Tested against a stand-in, never in a real Teams meeting. For the rest, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one (that join is tested against a stand-in and a self-hosted server in containers, not yet in a real room).",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom joins Teams meetings only as an external participant, through a service you set up, and has never been tried in a real one.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served with no sign-in, or needs certificates from an authority your organization manages.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "Only through Azure Communication Services, which your organization sets up and pays for: the room then joins as an external participant, when the meeting's organization lets guests in. This is tested against a stand-in and has never been tried in a real Teams meeting. Otherwise Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar, or a Microsoft 365 room mailbox that has not yet been tried against a real tenant, on a screen you supply and power, and it is open on the local network with no sign-in. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen. It also joins Jitsi Meet on a server you name (tested against a stand-in and a self-hosted server in containers, not yet in a real room).",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar or a Microsoft 365 room mailbox, with booking from the room's screens. The Microsoft 365 path is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs a calendar the room may write to: Google Calendar, or a Microsoft 365 room mailbox (tested against a stand-in only).",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network, with no sign-in; only Settings is behind a PIN. They answer over plain HTTP and over HTTPS with the room's own certificate authority, which each screen must be made to trust.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub, and to a Jitsi Meet server if you name one.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom reads a Microsoft 365 room mailbox and books in it, but has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served with no sign-in, or needs certificates from an authority your organization manages.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "Yes, when the room is allowed to write to the room mailbox; with read access alone the door sign says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar and booking in it are tested against a stand-in only, not yet against a real tenant.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },
];
