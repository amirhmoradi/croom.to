import type { Guide } from "./types";

// English guides (en, American spelling as on the product's own screens).
// Plain text only: no links, no HTML, no markdown.
// Every step, name and limit comes from docs/reference.md and docs/guides in the repository.
// 10.0.0.21 stands for the room device's address and 10.0.0.50 for the dashboard's, as in the manuals.

export const GUIDES_EN: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "How to turn a Raspberry Pi into a conference room system",
    metaTitle: "Turn a Raspberry Pi into a Conference Room System",
    description:
      "Turn a Raspberry Pi behind the TV into a conference room system: one install command, the address on the TV, a first call, then the table and door screens.",
    intro:
      "Croom turns a Raspberry Pi behind the room's TV into a conference room system for Zoom and Google Meet. Start with the quick start: one room, one command. For several rooms, each room gets a prepared config, further down.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A Raspberry Pi 4 (4 GB) or Pi 5, the official power supply and a 32 GB microSD card. A PC can take its place, with Debian 13 or Ubuntu 24.04 LTS installed without a desktop: that install is verified in containers only, not yet on real PC hardware.",
          "An HDMI cable to the room's TV, and a USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop, on the same network as the room computer.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      { type: "h2", text: "Flash Raspberry Pi OS" },
      {
        type: "steps",
        items: [
          "On your computer, open Raspberry Pi Imager. Choose your Pi model, then Raspberry Pi OS (64-bit) with desktop, and your microSD card.",
          "When Imager offers customization, set a hostname such as croom-room-1, the username pi with a password you keep, your Wi-Fi network and your time zone, and turn on SSH. Write the card.",
          "Put the card in the Pi. Plug in the TV over HDMI and the camera and speakerphone over USB, then the power. Wait for the desktop to appear on the TV.",
          "Open Preferences, then Raspberry Pi Configuration, then System, and set Auto Login to on, so the room comes back by itself after a power cut.",
        ],
      },
      { type: "h2", text: "Quick start: one room" },
      {
        type: "p",
        text: "Open a terminal on the room computer, or connect over SSH, as its usual user. There is no file to edit:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "It takes several minutes: it downloads the room software and a browser. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and the address of the room page in large type, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. On a new room, the room page shows Get started.",
          "For Google Meet, tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "For Zoom, tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join. The TV shows the meeting, and your phone its controls.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "After the room's first call, the TV goes back to its screensaver and Get started leaves the room page. A calendar, TV control, a table screen, a door sign and the dashboard can each be added later: everything is under Options, then Settings.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page.",
      },
      { type: "h2", text: "Several rooms: a prepared config" },
      {
        type: "p",
        text: "For a fleet, set up the Croom dashboard first: each room's config asks for its address and a token. Give each Pi a fixed address on your router (a DHCP reservation), so the other screens can always find it. Then, in a terminal on the Pi as the desktop user, get the software and make the room's config file:",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "In the file, set the room's name and replace the three REPLACE values: the dashboard's address on port 3001, the enrollment token from the dashboard's Provisioning page, and the room's Google Calendar address. With the calendar address left as it is, the room works with typed links only until you add it under Settings. Then install and start the room:",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "The installer takes 10 to 20 minutes. Run it with sudo from the desktop user's account, because the service runs as that user. Once the service has started, the room's screensaver fills the TV with the room's name, its status and the time.",
      },
      {
        type: "p",
        text: "Then open http://croom-room-1.local:8080, or the Pi's IP address with :8080, on a laptop or phone on the office network. Tap Options, then Settings: the first time, it asks you to choose a PIN of 4 to 8 digits, which opens every setting of the room. To be honest, a first join may be turned away. Zoom refuses the room as an automated guest until its Zoom keys are on the device, and Google Meet needs the room signed in once as its own Google Workspace user. Each has its own guide, as does Google Calendar.",
      },
      { type: "h2", text: "Point a table screen and a door sign at the device" },
      {
        type: "p",
        text: "Neither screen is cabled to the Pi: each only needs a browser, power and the network. For a table screen on a second Raspberry Pi with a touch display, clone the repository on it as above and run this with the room Pi's address:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every login, with its own on-screen keyboard. On it, tap Options, then Settings, then Software, and tap Allow beside the new Pi under Devices waiting to join. On a tablet, set the kiosk browser's start page to the same address. For the door, set a small screen's start page to that address ending in /sign, for example http://10.0.0.21:8080/sign. Use the IP address on the screens: many tablets do not resolve .local names.",
      },
      {
        type: "warning",
        text: "The room's pages are open on the local network by design, over plain HTTP on port 8080 and over HTTPS on port 8443. Anyone who can reach them can control a meeting and read its title. Only Settings is behind the PIN. HTTPS uses a certificate from the room's own authority and protects a screen that trusts it. It has not been tried on real devices. Put rooms on a network you trust.",
      },
    ],
    faq: [
      {
        q: "Which Raspberry Pi and system does it need?",
        a: "A Raspberry Pi 4 with 4 GB or a Pi 5, running Raspberry Pi OS 64-bit with desktop, Bookworm or Trixie. Or a PC (x86-64) with Debian 13 or Ubuntu 24.04 LTS, installed without a desktop: that install is verified in containers only, and a PC has no laptop switch.",
      },
      {
        q: "Does the room join meetings by itself?",
        a: "No. Nothing joins or leaves a meeting by itself. Someone presses Join now, which is offered from ten minutes before a booking.",
      },
      {
        q: "Can it join Microsoft Teams or Webex?",
        a: "Webex, not yet. Teams, where your organization sets up Azure Communication Services, tested against a stand-in and never in a real meeting. The room joins Zoom and Google Meet. For other calls, Laptop mode can lend the room's camera and TV to a laptop at the table, in rooms fitted with its USB switch.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "How to connect a meeting room to Google Calendar",
    metaTitle: "How to Connect a Meeting Room to Google Calendar",
    description:
      "Show a meeting room's Google Calendar bookings on its screens: room resources, one service account and its key, sharing each calendar, and the check.",
    intro:
      "Croom reads each room's own Google Workspace calendar, so bookings show on the table screen and the door sign, and Join now joins them. The Google half is done once for all rooms and takes about 30 minutes. The device half takes about five minutes per room.",
    body: [
      { type: "h2", text: "Create the rooms as resources" },
      {
        type: "p",
        text: "You need a Google Workspace super admin, or someone who can manage Buildings and resources and create a Google Cloud project.",
      },
      {
        type: "steps",
        items: [
          "Open the Admin console at admin.google.com, then Directory, then Buildings and resources, then Manage resources.",
          "Under Buildings, press Add building once and fill in the name, address and floors.",
          "Under Resources, press Add new resource for each room. Choose the category Meeting space (room) and the type Conference room, and give it the same name the device uses, for example Room 1.",
          "Open each room and copy its Resource email, which ends in @resource.calendar.google.com. This is the room's calendar address.",
        ],
      },
      { type: "h2", text: "Create one service account and its key" },
      {
        type: "steps",
        items: [
          "Open the Cloud console at console.cloud.google.com, create a new project named Croom and make sure it is selected.",
          "Go to APIs & Services, then Library, search for Google Calendar API and press Enable.",
          "Go to IAM & Admin, then Service accounts. Press Create service account, name it croom-rooms, press Create and continue, skip the roles, and press Done.",
          "Open the account, go to Keys, press Add key, then Create new key, and choose JSON. A file downloads. Rename it google-service-account.json.",
          "Copy the account's email. It ends in .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "If Google says key creation is not allowed, the organization policy Disable service account key creation is on, the default for newer Google Cloud organizations. Under IAM & Admin, then Organization policies, turn its enforcement off for the Croom project and create the key again.",
      },
      {
        type: "warning",
        text: "The key is a password for the room calendars. Keep it out of email and chat, copy it straight to the devices, and delete the downloaded copy afterward.",
      },
      { type: "h2", text: "Share each room calendar" },
      {
        type: "steps",
        items: [
          "Once, in the Admin console, go to Apps, then Google Workspace, then Calendar, then Sharing settings. Under External sharing options for secondary calendars choose Share all information, and outsiders can change calendars. Room calendars count as secondary calendars, and the service account is an outside address.",
          "Open calendar.google.com. Next to Other calendars press +, choose Browse resources and tick the rooms.",
          "For each room, open Settings and sharing. Under Share with specific people or groups, add the service account's email and set the permission to Make changes to events.",
        ],
      },
      {
        type: "p",
        text: "Make changes to events is the extra permission that booking from the screens needs. A room shared with See all event details shows its bookings, but it cannot be booked at the door sign or the table: what is booked there stays on the device until the sharing is changed.",
      },
      { type: "h2", text: "Put the key on the device from Settings" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, tap Options, then Settings, enter the PIN and open Calendar.",
          "Enter the room calendar's address.",
          "Give the key with Upload from a laptop, or with From USB stick, with the .json file at the top of a stick plugged into the room Pi. Afterward the page shows only whose key it is and when it was saved.",
          "The page says Saved: applies after a restart. Tap Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. The answer names the account it connected as, the room's calendar and the next bookings, and says whether the door sign and the room page can book this calendar. The same check runs from a terminal on the Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then make a test event in Google Calendar a few minutes from now, with the room added under Rooms and a Google Meet or Zoom link. Within a minute the room page lists it under Today, and ten minutes before the start it shows Join now.",
      },
    ],
    faq: [
      {
        q: "Does this work without Google Workspace?",
        a: "This guide needs it: each room is a room resource in the Google Workspace Admin console. A room can read a Microsoft 365 room mailbox instead. It then shows and joins the bookings, and books from its own screens when it is allowed to write to the mailbox; that path is tested against a stand-in only. The steps are in docs/reference.md in the repository.",
      },
      {
        q: "What can the key do?",
        a: "It can only read and book the calendars you shared with it. It stays on the room device. To take its access away, delete the key on the service account's Keys page in the Cloud console.",
      },
      {
        q: "What happens when Google cannot be reached?",
        a: "The room keeps a local copy of its day and goes on working. Bookings made at its screens are kept on the device and sent to Google Calendar once it is reachable again.",
      },
      {
        q: "Why is a booking missing from the room's screens?",
        a: "The room was not added to the event, the room declined it because that time was already taken, or it is more than 7 days away. Canceled bookings never show.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "How to let a conference room join Google Meet without a person signing in",
    metaTitle: "How to Join Google Meet from a Conference Room Device",
    description:
      "Google Meet refuses automated guests. Give each room its own Workspace user, keep its session from expiring, and sign in once from the table.",
    intro:
      "Google Meet refuses guests that arrive through an automated browser, which is how a room device joins. The way through is to give each room a Google Workspace user of its own and sign it in once. After that, people in the room just press Join now.",
    body: [
      { type: "h2", text: "Why Meet refuses an automated guest" },
      {
        type: "p",
        text: "Meet accepts a person's browser as a guest. It refuses the same browser when software drives it, with the message “You can't join this video call”, because a driven browser announces that it is automated. Croom never disguises its browser to get around that. Instead the room joins signed in as a Workspace user, from a browser profile kept on the device. A signed-in room joins your organization's meetings without knocking, and asks to join everyone else's under its own name.",
      },
      { type: "h2", text: "One Workspace user per room" },
      {
        type: "steps",
        items: [
          "In the Admin console open Directory, then Users, then Add new user. For example: first name Room, last name 1, primary email room1@example.com.",
          "Set a strong password yourself, rather than letting Google generate one that has to be changed at the first sign-in.",
          "Repeat for each room. The display name is what hosts see when the room joins, so keep it the room's name.",
        ],
      },
      {
        type: "p",
        text: "This costs one Workspace seat per room; any edition's seat works. One shared account on every room is cheaper, but then every room appears under one name in calls and nobody can tell which room is which.",
      },
      { type: "h2", text: "Sessions that do not expire" },
      {
        type: "steps",
        items: [
          "Under Directory, then Organizational units, create a unit named Meeting rooms. Select the room users in the user list and move them into it with Change organizational unit.",
          "Under Security, then Access and data control, then Google session control, select the Meeting rooms unit and set the web session duration to never expire, or the longest choice offered.",
          "Under Security, then Authentication, then 2-Step Verification, for the same unit: allow users to turn it on, but do not enforce it, so the one-time sign-in needs only the password.",
        ],
      },
      {
        type: "warning",
        text: "Without the session setting, Google signs the rooms out on its own schedule and someone has to sign each one in again. If a room is signed out every couple of weeks, the setting is not applied to the Meeting rooms unit.",
      },
      { type: "h2", text: "The one-time sign-in, from the table on the TV" },
      {
        type: "steps",
        items: [
          "On the table screen tap Options, then Settings, enter the PIN and open Meetings. If the room has no sign-in folder yet, tap Use /var/lib/croom/meet-profile, then Restart now.",
          "Tap Sign in to Google. Google's sign-in page fills the TV, and the table shows a full-screen touchpad with Type on the TV, Done and Cancel.",
          "Use the touchpad to click the email field on the TV, then Type on the TV to enter the room's address, for example room1@example.com. Enter the password and accept Google's prompts the same way.",
          "When Google shows the account, tap Done. The table says Signed in as, with the address, and the TV gets its screensaver back.",
        ],
      },
      {
        type: "p",
        text: "Cancel, or 15 minutes without a touch, changes nothing. The sign-in is refused while the room is in a meeting. When the table cannot be used, the same sign-in runs from a terminal, over VNC, with the room service stopped first. Here pi is the user the service runs as:",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Test it" },
      {
        type: "p",
        text: "Start a meeting from an account in your own organization, type its code or link on the table screen and press Join. The room is in the call within about fifteen seconds, and nobody has to admit it. For a meeting hosted by another organization or a personal Google account, the room asks to join under its own name, and the host has five minutes to admit it.",
      },
      {
        type: "p",
        text: "One limit to know: the English button labels the room looks for on Meet's call page are not yet confirmed on a real room device. A control whose button is not found is hidden rather than pressed wrongly.",
      },
    ],
    faq: [
      {
        q: "What can the room do in a Meet call from the table?",
        a: "Mute, camera, raise hand, captions, layout, reactions, the participants list with Pin, chat and host actions. The table draws only what Meet offers the room at that moment.",
      },
      {
        q: "Where is the signed-in session kept?",
        a: "On the room device, in /var/lib/croom/meet-profile, which belongs to the room service's user and nobody else. To take a room's access away, suspend its user in the Admin console.",
      },
      {
        q: "The room page says the sign-in has expired or was never done. What now?",
        a: "Google's sign-in page came up instead of the meeting. Do Sign in to Google again under Settings, then Meetings.",
      },
      {
        q: "Google asks for a phone or a second factor during the sign-in. Why?",
        a: "2-Step Verification is enforced for the room users. Set the Meeting rooms unit to allow but not enforce it, wait a few minutes and try again.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "How to join Zoom meetings from a Raspberry Pi",
    metaTitle: "How to Join Zoom Meetings from a Raspberry Pi",
    description:
      "Zoom blocks automated guests in its web client. Join from a Raspberry Pi room through Zoom's Meeting SDK: the app, Zoom's review, the credentials file.",
    intro:
      "A Croom room joins Zoom through Zoom's Meeting SDK, the route Zoom supports for a custom client. Meetings on your own Zoom account work as soon as the SDK app's keys are on the device. Meetings hosted by other accounts need Zoom's review first, and that takes weeks.",
    body: [
      { type: "h2", text: "Why the public web client refuses the room" },
      {
        type: "p",
        text: "A room device has nobody at a keyboard, so software drives its browser. Zoom's public web client answers such a browser with “Automated bots aren't allowed to join this meeting”. That is Zoom's policy, not a page-layout problem, and Croom does not disguise its browser to get around it. A room without a credentials file falls back to that web client, and Zoom blocks it.",
      },
      { type: "h2", text: "Create the Meeting SDK app" },
      {
        type: "steps",
        items: [
          "Sign in to the App Marketplace at marketplace.zoom.us as the account owner, or as an admin whose role has the Zoom for developers permission. Open Develop and choose Build App.",
          "Choose General App and press Create. Zoom folded its old Meeting SDK app type into the General App.",
          "On Basic Information, name it, for example Croom rooms, and choose Admin-managed.",
          "Open Features and its Embed tab, switch Meeting SDK on and save. Leave the three switches beneath it off.",
          "On Scopes, add user:read:zak:admin. The build flow will not continue with an empty Scopes page.",
          "Under App Credentials, copy the Development Client ID and Client Secret.",
        ],
      },
      { type: "h2", text: "What works at once with your own account" },
      {
        type: "p",
        text: "The development pair joins meetings hosted on your own Zoom account straight away. If those are the only meetings your rooms join, put the two keys on the device and stop here.",
      },
      { type: "h2", text: "What Zoom's review adds" },
      {
        type: "p",
        text: "Zoom lets an SDK app join meetings hosted by other accounts only once Zoom has reviewed the app and, since March 2026, only as a signed-in Zoom user. For customer and vendor meetings you need three more things:",
      },
      {
        type: "list",
        items: [
          "The review. Choose Request to publish for the app, fill in the listing and a short Technical Design Document, pick the audience External Zoom users and submit. After the approval, set the app Unlisted and use its Production Client ID and Client Secret.",
          "A Server-to-Server OAuth app with the scopes user:read:zak:admin and user:read:token:admin, activated. Copy its Account ID, Client ID and Client Secret.",
          "A Zoom user for each room, of the Basic type, with the room's name as its display name.",
        ],
      },
      {
        type: "p",
        text: "How long to expect: the review takes weeks, and Zoom asks developers to submit at least a month ahead. Zoom wanted the documentation, privacy and terms pages on a verified domain you own, and a demo video or a live session of a room joining. Every organization files its own app; there is no shared Croom app. A worked submission to copy is in deploy/zoom-marketplace/ in the repository.",
      },
      {
        type: "warning",
        text: "The outside-host route is not yet verified against a live meeting hosted by another account. If Zoom still refuses after the approval, the fallback is the SDK app's own OAuth authorization, which is not built.",
      },
      { type: "h2", text: "The credentials file" },
      {
        type: "p",
        text: "Copy deploy/rooms/zoom-credentials.example.json to zoom-credentials.json. Fill in sdk_client_id and sdk_client_secret always, and account_id, s2s_client_id, s2s_client_secret and room_user for outside meetings. Those four go together: fill in all of them or none. Each room gets its own file, because room_user differs.",
      },
      {
        type: "steps",
        items: [
          "On the table screen tap Options, then Settings, enter the PIN and open Meetings.",
          "Give the file by upload from a laptop or from a USB stick in the room Pi, or tap Type the keys for the two SDK keys.",
          "Tap Restart now.",
          "Open Check and tap Zoom keys. The answer ends with Ready.",
        ],
      },
      {
        type: "p",
        text: "The same check runs from a terminal on the Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "Does each room need a paid Zoom license?",
        a: "No. The room's Zoom user is a Basic user, which is free on a paid account. It never hosts anything.",
      },
      {
        q: "Will the app be public after Zoom's review?",
        a: "No. Reviewed does not mean public. You set the app Unlisted after the approval. It has no screens or sign-in of its own, so it is useless without the credentials on your devices.",
      },
      {
        q: "What can the room do in a Zoom meeting from the table?",
        a: "Mute, camera, raise hand, reactions, captions, gallery or speaker view, hide self view, participants, chat (read only), host controls, and Magnify to enlarge a shared screen up to 4 times. The button labels it looks for were read from Zoom's 6.5.0 web client files, not yet from a live meeting; a control whose button is not found is hidden rather than pressed wrongly.",
      },
      {
        q: "Where does the meeting's passcode go?",
        a: "It can be in the link, in the invitation text pasted into the booking, or typed in the Passcode field that appears on the table screen for a bare meeting ID or a link without one.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "How to show whether a meeting room is free on a screen by the door",
    metaTitle: "Show Whether a Meeting Room Is Free on a Door Screen",
    description:
      "Put a sign by the meeting room door: any browser at /sign, green, amber and red status, booking at the door, and the SMT1019 wall panel's light bar.",
    intro:
      "Every Croom room serves a door sign page that says whether the room is free, who has it and until when. Any small screen with a browser can show it. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
    body: [
      { type: "h2", text: "Any browser at /sign" },
      {
        type: "steps",
        items: [
          "Put a small screen by the door, on a network that reaches the room device. It needs only power and the network, over PoE or Wi-Fi.",
          "Set its browser's start page to the room device's address on port 8080, followed by /sign. For example: http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "The sign shows the room's name, the organization's name beside the logo, the time and date, and today's next three bookings; This week shows the next seven days. The page takes no sign-in: it is meant for the office network only. Its buttons need a touch screen.",
      },
      { type: "h2", text: "The colors and what they mean" },
      {
        type: "list",
        items: [
          "Green: free. Nothing is on now and nothing starts within ten minutes. The chip says, for example, Free until 1:00 PM.",
          "Amber: starting soon. A booking begins within ten minutes.",
          "Red: in use or booked. A meeting or a booking is in progress, for example Booked until 2:00 PM.",
          "Gray: Sign not connected. The sign cannot reach the room device.",
        ],
      },
      {
        type: "p",
        text: "The status is shown three ways at once, so it can be read from the hallway: a colored rail down the left edge, a solid chip under the room's name, and a ring around the booking in progress.",
      },
      { type: "h2", text: "Booking at the door" },
      {
        type: "p",
        text: "Booking needs the room connected to a calendar it can write to: Google Calendar, shared so the room can make changes to events, or a Microsoft 365 room mailbox the room is allowed to write to. A Microsoft 365 room that may only read its calendar shows its bookings, and says Book this room in Outlook where the buttons would be. Nobody needs a login or a PIN at the sign.",
      },
      {
        type: "steps",
        items: [
          "To take a free room right away, tap Use now. Type your name or the meeting's name, pick a length and tap Start. The sign turns red.",
          "To book ahead, tap Book. Choose the day, today or one of the next six, then an open start time. Times run every 15 minutes from 8:00 AM to 6:00 PM unless the booking hours were changed.",
          "Type a name, choose How long, from 15 minutes to 4 hours, and tap Book.",
        ],
      },
      {
        type: "p",
        text: "The booking goes into the room's Google calendar. One made at the room's screens that has not started has Cancel beside it. End now is on the table screen only, so nobody in the hallway ends a meeting. A booking made in Google Calendar is changed in Google.",
      },
      {
        type: "tip",
        text: "Meeting titles are public: they show on the door sign. For a confidential meeting, use a plain title.",
      },
      { type: "h2", text: "The SMT1019 wall panel and its light bar" },
      {
        type: "p",
        text: "The SMT1019 is a 10.1-inch PoE wall panel that runs Android 14. The Croom Door Sign app shows the same page full screen and lights the LED bar around the panel: green when free, yellow when a booking starts within ten minutes, red when in use, and off when the sign is not connected.",
      },
      {
        type: "p",
        text: "Set up as the panel's device owner, the app lets the room reboot the panel, change its Wi-Fi and update the app from Settings on the table screen. That takes a factory reset, the release APK over USB and a few adb commands, about 30 minutes per panel; android/door-sign/README.md in the repository has them. The app can also act as an ONVIF camera for UniFi Protect, which is off by default.",
      },
      {
        type: "warning",
        text: "Rebooting, updating and moving a panel from Settings are verified against stand-ins for Android so far, not yet on a real panel. An app update cannot be undone, because Android installs only a newer version.",
      },
      { type: "h2", text: "The choices under Options" },
      {
        type: "p",
        text: "The sign's look is chosen on the table screen under Options, then Door sign, with no PIN. Every door sign of the room follows within a few seconds.",
      },
      {
        type: "list",
        items: [
          "Door sign background: eight photographs of Austin, Texas under a navy overlay, or Plain, which leaves the navy on its own.",
          "Your pictures: photographs of your own, once the room has some. You add them under Settings, then Door sign pictures, behind the PIN, on a laptop or phone on the office network: JPEG, PNG or WebP, twelve at most. So far this has run with picture files in a desktop browser, not yet on a Raspberry Pi, a wall panel or a phone.",
          "Football scores: a strip along the bottom for Texas, Michigan, Texas A&M and Missouri, all off by default. While any is on, the room device reads ESPN's public schedule feed.",
        ],
      },
    ],
    faq: [
      {
        q: "Does the door screen have to be the SMT1019 panel?",
        a: "No. Any small screen with a browser shows the sign. The light bar is the SMT1019's; on another Android tablet the app shows the sign without lights.",
      },
      {
        q: "Can someone end a meeting from the door?",
        a: "No. End now is only on the table's touch screen.",
      },
      {
        q: "What does the sign show when the room device is off?",
        a: "It goes gray and says Sign not connected, and the panel's light bar goes off. It recovers by itself once the room device answers again.",
      },
      {
        q: "Does the door screen need internet access?",
        a: "No. It only needs to reach the room device on port 8080, over plain HTTP. The room device is the one that talks to Google.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "How to control the room's TV from the meeting table",
    metaTitle: "Control the Room's TV from the Meeting Table",
    description:
      "Pair the room's TV from the table screen: LG, Samsung, Sony, Roku TV, Fire TV or Google TV. Find TVs, waking the TV before a meeting, a remote, a touchpad.",
    intro:
      "A Croom room controls its TV over the network. From the table screen you find the TV, pair it once, and get power, input, volume, a full remote and a touchpad. Six kinds of TV can be controlled; any other HDMI screen still shows the meeting.",
    body: [
      { type: "h2", text: "Which TVs, and what the table can do with each" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "What each TV needs switched on" },
      {
        type: "list",
        items: [
          "LG webOS: LG Connect Apps on, and Mobile TV On (some TVs call it Turn on via Wi-Fi) unless Quick Start+ is on. Look under Settings, General, Devices; recent webOS versions usually have them under TV Management or External Devices.",
          "Samsung Tizen: Power On with Mobile on, in the TV's network settings. If the TV keeps asking to allow Croom, set Access Notification to First Time Only under Device Connection Manager.",
          "Sony Bravia: IP control, with Authentication set to Normal and Pre-Shared Key, and Remote start.",
          "Roku TV: Control by mobile apps set to Enabled, and Fast TV start.",
          "Fire TV: ADB debugging, under Settings, My Fire TV, Developer options.",
          "Google TV: nothing on the TV.",
          "All of them: the TV and the room Pi on the same local network, and the TV's address reserved on the router so it stays the same.",
        ],
      },
      { type: "h2", text: "Find TVs and pairing" },
      {
        type: "steps",
        items: [
          "Turn the TV on and keep its own remote at hand.",
          "On the table screen tap Options, then TV, then Find TVs. The TVs it can tell apart on the network are listed after a few seconds.",
          "Tap Connect beside the room's TV. The room saves its brand, its address and the MAC address it could discover, and starts pairing.",
          "Pair it. On an LG or a Samsung, accept the Croom request with the TV's own remote, within a minute. On a Fire TV, tick Always allow from this computer, then Allow. For a Sony or a Google TV, type at the table the code the TV shows. A Roku TV asks nothing.",
          "Tap Change TV and open Connection settings. Check TV MAC address and Room Pi input, which is HDMI 1 unless you change it, then tap Save connection.",
        ],
      },
      {
        type: "p",
        text: "No config file edit or restart is needed. If the MAC address could not be discovered, enter the one shown in the TV's network settings for its active connection. The table connects without it, but turning the TV on needs it.",
      },
      { type: "h2", text: "Waking the TV before a meeting" },
      {
        type: "p",
        text: "An LG or a Samsung is woken with a Wake-on-LAN message, which is why its MAC address matters. The other four are also told to turn on over their own connection, which works while the TV stays on the network in standby. By default the room wakes the TV when its software starts and before every join. Before a join it also switches the TV to the room Pi's input, even from live TV or an app, except on a Samsung. A join waits up to 15 seconds for the TV, then goes ahead without it. A TV turned off from the table stays off until someone turns it on or the next join begins.",
      },
      { type: "h2", text: "The remote" },
      {
        type: "p",
        text: "Open it with Options, then TV, or with TV in the top bar during a meeting: Power, Input, Home, Menu, the volume and Mute, the channel keys, a round d-pad with OK, Back, Exit, Info and Guide, the number keys, and the playback and color keys. Power asks for a second tap to turn the TV off. Input lists the TV's inputs, with the room Pi's marked Croom. Turning a TV on takes up to about 23 seconds.",
      },
      { type: "h2", text: "The touchpad" },
      {
        type: "p",
        text: "Under the keys are three modes. Pointer turns the d-pad into a trackpad for the TV's own cursor, on LG. Room Pi mouse moves a virtual mouse on the Pi behind the TV, to click a dialog on the TV during a call. Full-screen touchpad gives the whole table screen to either. One finger moves, a tap clicks, two fingers scroll, and press and hold, then move, drags.",
      },
      { type: "h2", text: "What some TVs cannot report" },
      {
        type: "p",
        text: "Samsung control uses a local connection, with no SmartThings account. Through it the TV does not reliably report its current input, its volume or whether it is muted. So Input opens the TV's source menu instead of switching directly, Mute toggles the sound, and the room cannot select the HDMI input by itself before a join. Pointer is hidden on a Samsung TV.",
      },
      {
        type: "p",
        text: "Only an LG has a pointer for the TV's own cursor. A Roku TV and a Fire TV do not report their volume or whether they are muted; the volume keys still work. A Fire TV or a Google TV cannot say which input it shows, so the room switches it at every join. If the room Pi does not appear, try the next socket under Connection settings.",
      },
      {
        type: "warning",
        text: "To be honest about testing: none of the six has been run against a real TV by this project. The remote, the pairing and the touchpad are verified against stand-in TVs and a stand-in mouse. A room confirms its own TV the first time it is used.",
      },
    ],
    faq: [
      {
        q: "Does it use HDMI-CEC?",
        a: "No. All TV control is over the network, which is why the TV and the room Pi must share a local network.",
      },
      {
        q: "Find TVs lists nothing. What should I check?",
        a: "That the TV is on, that LG Connect Apps is on for an LG, and that the TV and the room Pi are on the same network. A firewall on the Pi that blocks incoming UDP hides every TV.",
      },
      {
        q: "The TV keeps asking to pair again. What now?",
        a: "The TV has forgotten the table, after a reset for example. Tap Forget TV, then Pair, and accept the new request on the TV with its own remote.",
      },
      {
        q: "Who can use the remote?",
        a: "Anyone on the network who can open the room page: like the rest of the page, the remote takes no sign-in. Put rooms on a network you trust.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "How to watch every meeting room from one dashboard on a Raspberry Pi",
    metaTitle: "A Meeting Room Dashboard on a Raspberry Pi",
    description:
      "Run the Croom dashboard on its own Raspberry Pi: every room at a glance, a one-command install, enrollment tokens, nightly backups, plain HTTP.",
    intro:
      "The Croom dashboard is one small, always-on Raspberry Pi on the office network that every room reports to. One command installs it, and the same command updates it. Plan about 30 minutes, most of it waiting for the Pi to download and build.",
    body: [
      { type: "h2", text: "What it shows" },
      {
        type: "p",
        text: "The dashboard shows every room at a glance: which room devices are online, their status and their meetings. Under each room it lists the room's table screens and door signs, as the room reports them. Its Provisioning page makes the enrollment token each room needs. Rooms keep joining calls while the dashboard is off. They only show Offline until it is back.",
      },
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A Raspberry Pi 4 or Pi 5 with 4 GB or more, its official power supply, an Ethernet cable and a 32 GB microSD card. Any other 64-bit Docker host works too.",
          "A computer with Raspberry Pi Imager and SSH. The dashboard Pi needs no screen or keyboard.",
          "The login to your router, to reserve the Pi's address.",
        ],
      },
      {
        type: "tip",
        text: "Keep the dashboard on its own Pi, not on a room device. A room Pi is busy during calls, and it is the first thing to be unplugged or reinstalled.",
      },
      { type: "h2", text: "Prepare the Pi" },
      {
        type: "steps",
        items: [
          "In Raspberry Pi Imager choose Raspberry Pi OS Lite (64-bit). Set the hostname to croom, a username and a password you keep, and your time zone, and turn on SSH. Skip Wi-Fi and use the cable.",
          "Boot the Pi, wait two minutes, and sign in from your computer with ssh pi@croom.local, with your username in place of pi.",
          "Type hostname -I to see the Pi's address, then reserve that address in your router (a DHCP reservation). It goes into every room's config.",
        ],
      },
      { type: "h2", text: "The one-command install" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "The installer installs Docker, copies the code to /opt/croom-dashboard, writes the secrets once to a private file, builds and starts the dashboard with its PostgreSQL database, and sets up nightly backups. The build takes about ten minutes on a Pi. The last lines show the dashboard's address, the admin email and a password shown this once, so copy it right away. Then open the dashboard from a computer on the office network, sign in, and change the password under Settings.",
      },
      {
        type: "p",
        text: "To update later, run the installer again. It pulls, rebuilds and restarts; devices, users and tokens stay.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Enrollment tokens" },
      {
        type: "steps",
        items: [
          "On Provisioning, type the room's name and press Generate Token.",
          "Copy the token shown under Enrollment Token into that room's config, together with the dashboard's address on port 3001, for example http://10.0.0.50:3001.",
          "Install or restart the room. It appears on Devices as online within a minute.",
        ],
      },
      {
        type: "p",
        text: "A token works once, and for 24 hours. The room exchanges it for a key of its own, which it keeps on the device and proves itself with from then on. If a device is reinstalled, create a new token for it. For a room that already runs, the dashboard's address and the token are also on the table screen, under Settings, then AI & dashboard.",
      },
      { type: "h2", text: "Backups" },
      {
        type: "p",
        text: "A backup runs by itself every night at 02:30 into /var/backups/croom-dashboard, readable by root only, and 14 days are kept. To take one right now:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "Plain HTTP on the office network" },
      {
        type: "warning",
        text: "The dashboard speaks plain HTTP, with no TLS. It is meant for the office network: nothing is reachable from the internet unless you forward a port, which the setup never asks you to do. HTTPS is not built in.",
      },
      { type: "h2", text: "Behind single sign-on, or on Kubernetes" },
      {
        type: "p",
        text: "A reverse proxy of your own can put TLS and your organization's sign-in in front of the dashboard. It is a second gate: people sign in to the proxy, then to the dashboard itself. deploy/dashboard/single-sign-on.md in the repository is the guide, and its two examples were run against stand-ins only.",
      },
      {
        type: "p",
        text: "An organization that runs Kubernetes can install the dashboard with the Helm chart in deploy/kubernetes/croom-dashboard instead of Docker Compose. To be honest, the chart has been rendered and checked against the Kubernetes schemas, and never installed on a real cluster.",
      },
    ],
    faq: [
      {
        q: "Do rooms stop working when the dashboard is down?",
        a: "No. Rooms keep joining calls. They only show Offline on the dashboard until it is back. After a power cut the dashboard comes back on its own within about a minute.",
      },
      {
        q: "Is there a hosted version of the dashboard?",
        a: "No. There is no Croom cloud and no account. The dashboard runs on your own Raspberry Pi or Docker host, on your own network.",
      },
      {
        q: "I forgot the admin password. What now?",
        a: "Delete the admin user from the database and restart the dashboard: the next start creates the admin again from the private settings file. deploy/dashboard/README.md in the repository has the two commands.",
      },
      {
        q: "What does an update do to the database?",
        a: "At every start, the dashboard first upgrades the tables an older version made, without deleting a row, then creates the tables that are missing. After an update from a version without device keys, every room enrolls again once, with a new token; users, rooms and their history are kept.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "How to use the room's camera and TV for a Teams or Webex call from a laptop",
    metaTitle: "Use the Room's Camera and TV for a Teams or Webex Call",
    description:
      "For Webex, or a Teams meeting the room cannot join: Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table.",
    intro:
      "A Croom room joins Zoom and Google Meet, and Microsoft Teams where your organization has set up Azure Communication Services (tested against a stand-in, never in a real meeting). It does not join Webex. For a Webex call, or a Teams meeting the room cannot join, Laptop mode hands the room's camera, microphones and speaker to a laptop at the table and puts the laptop on the TV, without anyone unplugging the room's equipment.",
    body: [
      { type: "h2", text: "What Laptop mode does" },
      {
        type: "p",
        text: "The room's Logitech MeetUp, which is the camera, microphones and speaker in one USB device, normally belongs to the Pi behind the TV. When someone taps Laptop on the table screen, the MeetUp moves to a USB cable on the table and the TV switches to the laptop's HDMI input. The laptop runs the call in its own app, with the MeetUp as its camera, microphone and speaker. When the booking ends, or someone taps Back to room, it all moves back and Join now works as before.",
      },
      {
        type: "p",
        text: "While the laptop has the MeetUp, the room refuses to join a meeting and says: The camera is on the laptop: press Back to room first. Camera framing and the room's volume are the laptop's for that time.",
      },
      { type: "h2", text: "The USB switch and relay it needs" },
      {
        type: "list",
        items: [
          "A Raspberry Pi as the room computer. A PC has no GPIO header for the relay, so it has no laptop switch.",
          "An ATEN US234 USB sharing switch: the MeetUp on one of its device ports, the room Pi on computer port 1, and a cable to the table on computer port 2.",
          "A relay on the room Pi's GPIO 17 (header pin 11), wired across the two contacts of the US234's remote button. The room presses the button through the relay, and the hand button keeps working.",
          "An HDMI cable from the table to a TV input of its own, for the laptop's picture.",
        ],
      },
      {
        type: "p",
        text: "Fitting the relay means opening the remote button's housing and soldering a wire to each contact. The wiring is in docs/superpowers/specs/2026-10-27-laptop-switch-design.md in the repository.",
      },
      {
        type: "warning",
        text: "To be honest: Laptop mode has never run on the real ATEN US234 and relay. Every test so far uses a stand-in switch, and the MeetUp's USB id, 046d:0866, is still to be confirmed. Run Test the switch before you rely on it.",
      },
      { type: "h2", text: "Switch it on" },
      {
        type: "steps",
        items: [
          "On the table screen tap Options, then Settings, enter the PIN and open Laptop switch. Turn Laptop mode on and tap Restart now.",
          "Back on Laptop switch, tap Test the switch. It moves the MeetUp over and back and says what it saw.",
          "Under Options, then TV, open Connection settings and choose the Laptop input, an HDMI input other than the room Pi's. Left at Not set, Laptop mode leaves the TV alone.",
        ],
      },
      {
        type: "p",
        text: "From a terminal on the Pi, with the room service stopped because it holds the pin, this shows the pin and where the MeetUp is now:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Starting and ending it from the table" },
      {
        type: "steps",
        items: [
          "Plug the room's laptop USB cable into your laptop, and the TV's HDMI cable too if you want to show your screen.",
          "On the table's main screen, tap Laptop. If your booking is in progress, it switches in one tap. If the room is free, choose a length under Use a laptop for and tap Switch to laptop.",
          "The table says The camera, microphones and speaker are on the laptop until, with the end time.",
          "In Teams, or your other app, open the audio and video settings and choose Logitech MeetUp as the camera, microphone and speaker.",
          "When you are done, tap Back to room. This also happens by itself when the booking ends.",
        ],
      },
      { type: "h2", text: "The booking it holds" },
      {
        type: "p",
        text: "If a booking is in progress, Laptop mode uses it: the room takes the MeetUp back at its end, and follows the end if someone moves it in Google Calendar. If nothing is booked, it books the room as Laptop from this minute for the length you chose, so the door sign and Google Calendar show the room taken. Back to room ends only a booking Laptop mode made itself; a booking someone else made is never touched. A room with no Google calendar lends the MeetUp with no end and no booking.",
      },
    ],
    faq: [
      {
        q: "Can the room join a Teams or Webex meeting directly?",
        a: "Webex, no. Teams, only where your organization has set it up through Azure Communication Services, and that is tested against a stand-in only. A Webex booking, or a Teams booking the room does not join, still shows on the door sign and the table, so everyone knows the room is taken, but it has no Join button.",
      },
      {
        q: "What if the room has no USB switch?",
        a: "Then there is no Laptop button. Join from your laptop with its own camera and microphone or a headset. To show your screen, plug in the TV's HDMI cable if the room has one and pick the input with TV, then Input on the table.",
      },
      {
        q: "The TV does not show my laptop. What now?",
        a: "Tap TV on the table and use Input to pick the laptop's input. The room cannot switch it for you when no Laptop input is set, when the TV does not answer, or on a Samsung TV.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link, and the Teams meeting Outlook attaches when the room joins Teams. A Zoom or Meet link typed into the invitation wins over the Teams meeting.",
          "A booking that has only a Webex link, or only a Teams link in a room that does not join Teams, is shown as a booking and is not offered to join.",
        ],
      },
      {
        type: "p",
        text: "With the read access this guide sets up, the room reads this calendar and does not book in it: its screens say Book this room in Outlook: booking here is not set up, and people book the room in Outlook. Use now, Book room, Cancel and End now work once the application may also write to the room mailbox: the role Application Calendars.ReadWrite, given with the same scope, so still for the room mailboxes only. The room then starts booking by itself. That step is in docs/reference.md in the repository, and it too is tested against a stand-in only.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting in a room that does not join Teams it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Only when the application is allowed to write to the room mailbox. With the read access this guide sets up, the room reads the calendar and its screens say Book this room in Outlook. With the role Application Calendars.ReadWrite on the room mailboxes, Use now, Book, Cancel and End now write to that calendar. That is tested against a stand-in only, never against a real tenant.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "Only when the room joins Teams, which needs Azure Communication Services set up by your organization and is tested against a stand-in only. Otherwise a booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and with this role it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. The same pages answer over HTTPS on port 8443, with a certificate from the room's own authority: a phone or laptop that trusts it is protected from someone listening on the network, and the room page's address followed by /trust says how. This has not been tried on real devices. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "Webex, no. Teams, where your organization has set it up. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. It also shows the room's HTTPS addresses and the fingerprint of the room's own certificate authority, and can keep Settings to HTTPS. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys, Dashboard and HTTPS.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. Over plain HTTP the PIN and an uploaded key cross the office network unencrypted. Over the room's HTTPS address, on a screen that trusts the room's own authority, they do not. HTTPS is tested on a development machine and in containers, not yet on a room's own devices.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "Join Jitsi Meet on your own server from a meeting room",
    metaTitle: "Join Jitsi Meet on Your Own Server from a Meeting Room",
    description:
      "Let a Croom room join Jitsi Meet on a server you host: name the server in Settings, then press Join now. Tested in containers, not yet in a real room.",
    intro:
      "Jitsi Meet is free software that an organization can run on a server of its own. A Croom room joins a meeting there from Join now, or from a link typed at the table, and the call then runs on the server you named. To be honest from the start: this is tested against a stand-in and a self-hosted server in containers, and not yet in a real room.",
    body: [
      { type: "h2", text: "Why a server of your own" },
      {
        type: "p",
        text: "A Zoom call runs on Zoom's servers, and a Google Meet call on Google's, whatever joins them. Jitsi Meet is different: you can host the server yourself, and a call on it then runs on your own machines. The room joins through Jitsi's own interface for pages that embed it, the IFrame API. Each control on the table is one of its commands, and what the table shows afterwards is what Jitsi answered.",
      },
      {
        type: "warning",
        text: "Where this stands: joining Jitsi Meet is tested against a stand-in for a Jitsi Meet server, and was tried against a self-hosted server in containers, on a development machine with a headless browser. It is not yet tried in a real room with a camera, a microphone and a TV, and nothing checked the sound or the picture.",
      },
      { type: "h2", text: "Before you begin" },
      {
        type: "list",
        items: [
          "A Jitsi Meet server of your own that the room can reach over https, and its name, for example meet.example.org.",
          "The room's Settings PIN.",
          "Only if the server asks for a token: the application's ID and the secret that the server was given.",
        ],
      },
      { type: "h2", text: "Name the server in Settings" },
      {
        type: "steps",
        items: [
          "On the room page tap Options, then Settings, enter the PIN and open Meetings.",
          "Under Platforms, turn on Jitsi Meet.",
          "Under Jitsi Meet servers, type the server's name, one a line: meet.example.org, or meet.example.org:8443 for a server on a port of its own. Type the name alone, with no https in front and no meeting's name after it.",
          "Tap Save, and restart the room software when the page says so.",
        ],
      },
      {
        type: "p",
        text: "The list is empty until someone names a server, and a link is a Jitsi meeting only when its server is on the list. The match is exact: sub.meet.example.org is another server. A link to a server that is not on the list is never opened. A booking that has one is shown with no Join now, and a typed one is answered “Unsupported meeting link”.",
      },
      { type: "h2", text: "Put the link in a booking, or type it at the table" },
      {
        type: "p",
        text: "A meeting's link is the server's name and the meeting's name:",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "In a booking, in Google Calendar or Microsoft 365, the room reads the link from the location and the description, and Join now joins it. At the table, type or paste the whole link into the box on the idle screen: there is no short form, as a Zoom meeting ID is. The room reads the server and the meeting's name and nothing else of the link, because it joins with its own settings, as itself. Its name in the meeting is the room's name, unless Name in meetings is set under Settings, Meetings.",
      },
      { type: "h2", text: "What the table can do in the meeting, and what it cannot" },
      {
        type: "list",
        items: [
          "Mute, Turn camera off and Raise hand, as on the other platforms.",
          "Gallery view and Speaker view: Jitsi's tile view, on and off.",
          "Participants: Jitsi's own list, with Muted, Video off, Hand raised, and Host for a moderator.",
          "Chat: read, and send a message.",
          "While the room is a moderator: Mute all, and Mute and Remove on a person's row.",
          "Leave, and the room's own Magnify, TV, Touchpad, volume and camera controls.",
        ],
      },
      {
        type: "p",
        text: "Not offered, because Jitsi's interface gives no way: Reactions, Captions, Hide self view, Pin, admitting people from a lobby at the table, recording, locking the meeting and ending it for everyone. The room does not share its screen. The camera's live picture on the table does not show during a Jitsi meeting, and Frame people and Auto framing have no picture to work from then: the room takes that picture from the call's own page, and Jitsi opens the camera inside its frame. The presets and the nudges move the camera as ever. A control whose command the server's version of Jitsi Meet does not have is not drawn.",
      },
      { type: "h2", text: "A password and a lobby" },
      {
        type: "list",
        items: [
          "A password. A Jitsi link carries none. When the meeting has one, the join ends with “Jitsi needs the meeting password”, and the card on the table puts the link back with the Passcode field and Join again.",
          "A lobby. The room knocks by itself, with its name, and the table says “Waiting for the host to let the room in.” for up to five minutes. If a moderator refuses, the join ends with “The meeting's moderator did not let the room in”.",
          "Not let in, for any reason. The table says why in plain words, and the TV goes back to its screensaver. The room is never left knocking at a meeting with nobody at the TV to see it.",
        ],
      },
      { type: "h2", text: "A server that asks for a token" },
      {
        type: "p",
        text: "A Jitsi Meet server can be set to let only its own people start or join meetings, with a JSON Web Token (JWT). The room then holds a key file, kept like its other keys. The file names the one server it is for, and holds the application's ID and its secret:",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "On the room page tap Options, then Settings, enter the PIN and open Meetings.",
          "Under Jitsi server key, tap Upload to give the file from a laptop, or From USB stick.",
          "Read what the page then shows: the application and the server the key is for, and the date. The key itself is never shown again.",
        ],
      },
      {
        type: "p",
        text: "With that file, the room signs a token for each join: for that meeting only, good for three hours, carrying its name in the meeting. The key goes to the server it names and to no other, and a join on any other listed server is made as a guest. There is one key file, so one secured server. Without a key, such a server refuses the room, and the table says to add the server's key in Settings, Meetings.",
      },
      { type: "h2", text: "What the room's page loads" },
      {
        type: "p",
        text: "The meeting is shown on a page of the room's own, served to the room's own browser and to nobody else. Its security policy lets it load a script and a frame from the server you named, and from nowhere else. It hands the camera, the microphone and the speakers to that server alone, and it does not hand over the screen.",
      },
      {
        type: "p",
        text: "What this does not cover: the meeting page inside the frame is the server's, under the server's own rules. What it loads, and where the call's sound and picture travel, are decided by whoever runs that server. That is the point of naming it.",
      },
      { type: "h2", text: "Why not meet.jit.si" },
      {
        type: "p",
        text: "meet.jit.si is Jitsi's own public service. It is on the room's list only if you type it, and it is not a server of yours. It asks the first person in a meeting to sign in with a Google, GitHub or Facebook account. Its own interface says of a call embedded in another page, as the room's is, that embedding is only meant for demo purposes, and that the call disconnects after some minutes. Nothing was tried against it. Do not count on it for a room.",
      },
    ],
    faq: [
      {
        q: "Does the room need an account to join Jitsi Meet?",
        a: "No, unless the server asks for a token. The room needs the server's name in Settings, and it joins under the room's own name. For a server that asks for a token, the room signs one from the key file you gave it in Settings.",
      },
      {
        q: "Has this been tried in a real meeting room?",
        a: "No. It is tested against a stand-in for a Jitsi Meet server at every change, and it was tried against a self-hosted server in containers, on a development machine, with a headless browser and a made-up camera and microphone. It is not yet tried in a real room, and nothing checked the sound or the picture.",
      },
      {
        q: "Does a Jitsi Meet call stay on our own machines?",
        a: "The call runs on the server you named. If you host that server yourself, the call runs on your own machines. What the server's meeting page loads, and where the sound and picture travel, are decided by whoever runs the server. A Zoom or Google Meet call runs on Zoom's or Google's servers.",
      },
      {
        q: "The table says “Unsupported meeting link”. Why?",
        a: "The link's server is not on the room's list. Add its name under Settings, then Meetings, then Jitsi Meet servers, exactly as it is written in the link, then save and restart the room software. A name with something in front, such as sub.meet.example.org, is another server.",
      },
      {
        q: "Can the table let people in from the lobby, or record the meeting?",
        a: "No. Jitsi's interface for pages that embed it gives no way, so the table offers neither. When someone knocks, Jitsi's own notice shows on the TV, and the Touchpad on the table answers it.",
      },
    ],
    updated: "2026-11-30",
  },
];
