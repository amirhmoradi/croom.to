# Croom

**English** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Open-source conference rooms on a Raspberry Pi.** A Pi behind the TV joins Zoom and Google Meet calls, a touch screen on the table runs the meeting, a small screen by the door shows whether the room is free, and one dashboard watches every room. It runs on your network, on hardware you own.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-green.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![Raspberry Pi](https://img.shields.io/badge/Raspberry%20Pi-5%20|%204-red.svg)](https://www.raspberrypi.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Website](https://croom.to) · [Quick start](#quick-start-one-room) · [Set up a room](#set-up-a-room) · [Documentation](#documentation) · [Reference](docs/reference.md) · [Acknowledgements](ACKNOWLEDGEMENTS.md) · [Contributing](CONTRIBUTING.md)

| The table screen | In a meeting |
|---|---|
| ![The room page on the table screen: today's bookings, Join now and Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![The meeting screen: mute, camera, reactions, participants and leave](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **The TV between meetings** | **The door sign** |
| ![The TV's screensaver with the room's name and next booking](deploy/zoom-marketplace/gallery-4-tv.png) | ![The door sign: the room's status, the time and today's bookings](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Why it exists

A meeting room needs one thing: someone walks in, presses a button, and the call is on the TV. The systems that do this cost thousands per room, plus a licence every month, and tie the room to one meeting platform.

Croom does the same job with a Raspberry Pi and the meeting platforms' own web clients. There is no account to create with us, no cloud service between the room and its meetings, and nothing to pay for the software. Everything the room does is in this repository, to read and to change.

- **What it saves.** A licensed room is its hardware, then a fee for every room, every year. A Croom room is its hardware, once. [What a meeting room costs](https://croom.to/en/cost) has the list prices, their sources and a calculator.
- **What stays yours.** No licence to renew, no vendor cloud, no account: nobody outside can switch a room off. A Zoom or Google Meet call still runs on their servers. A call on a Jitsi Meet server of your own runs on yours: that join is tested against a stand-in and a self-hosted server in containers, not yet in a real room. [What stays in your hands, and what does not](https://croom.to/en/sovereignty).
- **How it compares.** [Croom beside Zoom Rooms, Google Meet hardware, Microsoft Teams Rooms, Cisco and Neat](https://croom.to/en/compare), with sources, and with the cases where the other system is the better choice.

## What a room is made of

| Piece | Where it runs | What it does |
|---|---|---|
| **Room device** (the `croom` agent) | A Raspberry Pi behind the TV, or a PC | Owns the one browser page on the TV: a screensaver between meetings, the meeting when someone joins. Reads the room's calendar, serves the pages below, controls the TV, the camera and the sound. |
| **Room page** `http://<device>:8080/` | Any browser on the network: a tablet, or a second Pi with a touch display | Today's bookings, **Join now**, a box for a meeting ID or link, and the meeting's controls during a call. Books the room for an in-person meeting. Holds every setting behind a PIN. |
| **Door sign** `http://<device>:8080/sign` | A small screen by the door | Free, about to be used, or in use, in colour, with today's bookings and a week view. **Use now** and **Book** on the sign itself. |
| **TV page** `http://<device>:8080/tv` | The room's TV | The screensaver: the room's name, its status, the next booking and the clock. |
| **Dashboard** | Another Pi, or any 64-bit Docker host | Every room at a glance, device status, and the enrollment tokens that add a room. |

Neither screen is cabled to the room device: each only needs a browser, power and the network. Nothing joins or leaves a meeting by itself; someone presses **Join now**.

## What works today

Croom is young, and it says so. This is where each part stands.

| Area | Status |
|---|---|
| **Zoom** | Joins through Zoom's Meeting SDK, with mute, camera, raise hand, reactions, captions, gallery and speaker view, participants, chat and host controls from the table. Meetings on your own Zoom account work today. Meetings hosted by another account need your SDK app approved by Zoom's review, and that route is not yet verified against a live outside-hosted meeting. |
| **Google Meet** | Joins signed in as the room's own Google Workspace user. Mute, camera, raise hand, captions, layout, reactions, participants, chat and host actions from the table. |
| **Jitsi Meet, on a server you name** | Joins a meeting on your organization's own Jitsi Meet server, so that the call itself runs there: from a booking's link or a typed one, with mute, camera, raise hand, gallery and speaker view, participants, chat, and a moderator's mute and remove from the table. A lobby, a password and a server that asks for a token are handled. No reactions and no captions: Jitsi's interface gives no way. Tested against a stand-in, and tried against a self-hosted server in containers; not yet in a real room ([setup](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)). |
| **BigBlueButton, on a server you name** | Joins a meeting on your organization's own BigBlueButton server: a Greenlight room's link, from a booking or typed, under the room's name, or a signed join link. The microphone (never listen only), the camera, raise hand and leave from the table; an access code typed at the table, and waiting for the meeting to start or for a moderator. No participants list and no chat at the table. A page of the meeting that leaves the servers you list ends the join (a redirect from the server loads before the room ends it). A Greenlight room is joined once its owner turns recording off (Greenlight asks each person to agree to it, and the room does not). Tested against a stand-in, and joined meetings on a real BigBlueButton 4.0 in containers with a made-up camera and microphone; never in a real room ([setup](docs/reference.md#join-bigbluebutton-on-a-server-of-your-own)). |
| **La Suite Meet, on a server you name** | Joins a call on your organization's own La Suite Meet server, the free software for video calls published by DINUM: a call's link, from a booking or typed, under the room's name, as a guest. The microphone, the camera, raise hand and leave from the table, and waiting for a host to let the room in. No participants list and no chat at the table. A page of the call that leaves the servers you list ends the join (a redirect from the server loads before the room ends it). Tested against a stand-in, and in calls on a real La Suite Meet in containers, with a made-up camera and microphone and a host on the same machine; never in a real room ([setup](docs/reference.md#join-la-suite-meet-on-a-server-of-your-own)). |
| **Nextcloud Talk, on a server you name** | Joins a Talk call on your organization's own Nextcloud: a conversation's public link, from a booking or typed, under the room's name, as a guest, with the conversation's password typed at the table. The microphone, the camera and leave from the table, and waiting in a lobby or for the call to start. No raise hand, participants list or chat at the table. A page of the call that leaves the servers you list ends the join (a redirect from the server loads before the room ends it). Tested against a stand-in, and in calls on a real Nextcloud in containers, with a made-up camera and microphone and nobody else in them; never in a real room ([setup](docs/reference.md#join-nextcloud-talk-on-a-server-of-your-own)). |
| **Element Call, on a server you name** | Joins a call on your organization's own Element Call server, the video call of Matrix: a call's link, from a booking or typed, as the room's own Matrix account from a key file, or, with guest join on, as a guest Element Call registers on a homeserver that lets anyone register, once a person at the table accepts the server's licence agreement (each guest join registers an account there, which the room deactivates after the call, unless the homeserver refuses). The microphone, the camera and leave from the table, and waiting for a member to let the room in. No hand, participants list or chat at the table. The room refuses the TV's requests addressed to any host off the servers you list (a listed server can still redirect one there) and ends the join when the call's page goes to one, and it signs out after every meeting. Tested against a stand-in, and joined once through Element Call's own page in containers, alone in the call with a made-up camera and microphone; never in a call with anyone else or a real room ([setup](docs/reference.md#join-element-call-on-a-server-of-your-own)). |
| **Google Calendar** | Reads the room's calendar, and books, cancels and ends meetings from the room's screens. Keeps working from its own copy while Google is out of reach. |
| **Microsoft 365 calendar** | Reads a room mailbox's bookings through Microsoft Graph, and joins the ones with a Zoom or Google Meet link, a link on one of the room's Jitsi Meet servers, or a Teams meeting when the room joins Teams. Use now, Book, Cancel and End now at the room's screens write to that calendar when the application is allowed to; with the read permission alone the room stays read-only and says so. Tested against a stand-in for Microsoft Graph, not yet against a real tenant ([setup](docs/reference.md#read-a-microsoft-365-room-calendar)). |
| **A calendar on your own server (CalDAV)** | Reads the room's bookings from a calendar on your organisation's own server (Nextcloud, Radicale and others that speak CalDAV), over HTTPS with an account and an app password for the room, and joins them as for the other calendars. Use now, Book, Cancel and End now write to that calendar when the account may write to it. Tested against a stand-in and tried by hand against Radicale and Nextcloud in containers, not in a real room; SOGo, Baïkal, Open-Xchange and Zimbra not tried ([setup](docs/reference.md#read-a-calendar-on-your-own-server-caldav)). |
| **Microsoft Teams** | Joins as an external participant through Azure Communication Services, which your organization sets up and pays for (about USD 0.24 per room per hour), with Microsoft's calling library downloaded to the room from **Settings**: from a booking's link or a typed one, with mute, camera, raise hand, reactions, gallery and speaker view and participants. Tested against a stand-in for Microsoft's library; never in a real Teams meeting ([setup](docs/reference.md#join-microsoft-teams-through-azure-communication-services)). |
| **Webex** | Not supported. Use a laptop for these calls, and for a Teams meeting the room cannot join: [Laptop mode](docs/reference.md#configure-a-room) lends the room's camera and the TV to a laptop at the table. |
| **TV control** | LG, Samsung, Sony, Roku TV, Fire TV and Google TV sets, found and paired from the table: power, input, volume, a full remote, and a touchpad on the room's screen. Built and tested against stand-in TVs; a room confirms it on first use. What each brand does is in the [reference](docs/reference.md#tv-brands). |
| **Camera and sound** | Pan, tilt, zoom, presets, a live picture on the table, and **Frame people**, for cameras with V4L2 controls such as the Logitech MeetUp. Speaker volume and microphone level through PipeWire. Optional, and off until chosen: [Auto framing](docs/reference.md#auto-framing-and-counting-the-people-in-the-room) during calls, and a count of the people in the room. |
| **Meeting notes** | Off until switched on in **Settings**. A person at the table takes notes of one meeting held in the room, with no call, or of a call on a Jitsi Meet server your organization runs, which the room tells in its name and in the chat before it records anything: the TV and the table say so while the room listens, the sound goes to the speech service and the words to the language model you name (on your network, or a hosted provider the table names before anyone starts), and the notes are kept encrypted on the room computer for whoever scanned the code on the table, then deleted. The room computer cuts the silence out before the sound is sent, so fewer minutes are sent. In a call that your Jitsi Meet server transcribes itself, the room can take the server's own lines instead, each with the name the person typed in the call, and record nothing (off until switched on; tested against a stand-in only, never against a server that transcribes). The person at the table may also tick that the notes be mailed to the booking's organizer, and nobody else, through a mail relay you name: a copy the room cannot delete. They may also tick that the notes' text be sent to one folder or webhook you name (a Nextcloud file drop, any WebDAV folder, or a webhook signed by Standard Webhooks), which the table shows by its name and its host: a copy there is yours, and the room cannot delete it. No Zoom, Google Meet or Teams call allows notes. Verified against stand-in services, a stand-in for the microphone and the speaker and a stand-in mail server only, the destinations against stand-ins and once against Nextcloud and a webhook receiver in containers, and the telling of a call against a self-hosted Jitsi Meet in containers: never in a real room, never with a real hosted provider, a real mail relay or a real organization's Nextcloud ([Meeting notes](docs/reference.md#meeting-notes)). |
| **Report a problem** | Off until switched on in **Settings**. A person at the table presses **Report a problem**, and the room opens a ticket in your own helpdesk (GLPI, Zammad, a mail address or a webhook) with what it knows of its own state, so IT does not have to ask. Tested against stand-ins, and once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers (which found that GLPI's API names no requester by itself: the room now names its account); the mail only against a stand-in relay; never against an organization's real helpdesk or in a real room ([Report a problem from the table](docs/reference.md#report-a-problem-from-the-table)). |
| **Door sign** | Any browser. On an SMT1019 wall panel, the [Android app](android/door-sign) also lights the panel's bar in the status colour, updates itself, and can serve its camera to UniFi Protect. The photograph behind the sign can be [one of your own](docs/reference.md#your-own-photographs-on-the-door-sign), added in **Settings** from a laptop or a phone: run with picture files in a desktop browser, not yet on a Raspberry Pi, a wall panel or from a phone. |
| **Languages** | The door sign, the TV page and the table screen's everyday screens in English, French, German, Spanish, Portuguese, Dutch, Japanese, Simplified Chinese, Arabic, Persian or Indonesian (Arabic and Persian right to left), one language per room, chosen in **Settings**. Settings, **Options** and a few setup screens stay in English. Tried in a desktop Chromium only; the translations have not yet been read by native speakers. [The room's language](docs/reference.md#the-rooms-language). |
| **A PC as the room computer** | Debian 13 or Ubuntu 24.04 LTS on x86-64. The install is verified in containers only; not yet tried on real PC hardware. No laptop switch. |
| **Settings, updates, Wi-Fi** | On the table screen behind a PIN: the room's config, its keys, software updates with automatic rollback, and Wi-Fi changes that undo themselves if the device cannot be reached afterwards. |
| **Dashboard** | Fleet overview, each room's table screens and door signs, enrollment with a key of its own for every room, nightly backups. Runs under Docker on a Pi. Verified on one machine with the real backend and the real room client, not yet between a dashboard Pi and a room's Pis. A [Helm chart](deploy/kubernetes/croom-dashboard) and a guide to [single sign-on in front of it](deploy/dashboard/single-sign-on.md) exist; neither has run on a real installation. |
| **The first prototype's AI modules, Qt touch UI, SAML and OIDC sign-in, provisioning portal** | Code from the first prototype that the room software does not use. Not supported. |

The full list of what is verified on real hardware and what is verified only against stand-ins is in the reference, under [Implementation notes](docs/reference.md#implementation-notes).

## Set up a room

You need a Raspberry Pi 4 (4 GB) or 5 with Raspberry Pi OS (64-bit, desktop, Bookworm or Trixie), a TV on its HDMI port, and a USB camera with a microphone and speaker. A PC can take the Pi's place: see [A PC instead of a Raspberry Pi](#a-pc-instead-of-a-raspberry-pi).

### Quick start: one room

To try Croom in one room, you need no dashboard, no table screen, no door sign and no file to edit. On the room computer:

```bash
curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
sudo reboot
```

After the reboot the TV shows the address of the room page in large type, and as a QR code. Open it on your phone or laptop and follow **Get started** there. The first call needs one of two things: the room signed in to a Google account, to join Google Meet, or Zoom Meeting SDK keys, to join Zoom. A calendar, TV control, a table screen, a door sign and the dashboard can each be added later.

**[The quick start](docs/quick-start.md)** has every step on one page: what you need, what you see, the first call, and what to add next. The quick start itself has not been tried on real hardware by the project yet: it is run in a Debian 13 container at every change.

### Several rooms

For a fleet, each room gets a prepared config, and a dashboard watches them all:

```bash
git clone https://github.com/amirhmoradi/croom.to.git && cd croom.to
cp deploy/rooms/room-1.yaml ~/room.yaml        # then replace the values marked REPLACE
sudo bash installer/install.sh --config ~/room.yaml
sudo systemctl start croom
```

Then open `http://<device>:8080/` from any browser on the same network. From there on, **Options**, then **Settings** holds everything else: the calendar key, the Zoom keys, the Google sign-in, the TV, checks, logs and updates.

Five guides take a room from an empty SD card to its first meeting. Follow them in this order:

1. [Set up the Croom dashboard](docs/guides/croom-dashboard.pdf)
2. [Set up a Croom room](docs/guides/croom-room-setup.pdf)
3. [Connect Croom rooms to Google Calendar](docs/guides/croom-google-calendar.pdf)
4. [Let Croom rooms join Google Meet](docs/guides/croom-google-meet.pdf)
5. [Connect Croom rooms to Zoom](docs/guides/croom-zoom.pdf)

For a touch screen on the table, run `sudo bash installer/install-kiosk.sh --url http://<device>:8080/` on a second Pi. For the dashboard, run `sudo bash installer/install-dashboard.sh --admin-email you@example.com` on a third.

### From a package

The room computer's installer also comes as a Debian package, for a Raspberry Pi and for a PC: `sudo apt install ./croom_<version>_all.deb`, then `sudo croom-setup`, then one reboot. The package is the installer and the command that runs it. It is not the room's software, which the room still updates itself from **Settings**. `sudo apt remove croom` removes a room and keeps its settings; `sudo apt purge croom` removes those too.

The package is checked in Debian and Ubuntu containers at every change to it. It has not been installed on a Raspberry Pi or on a real PC yet, and there is no apt repository. Until the project publishes a release that carries the file, it is built from a clone with `bash packaging/build-deb.sh`. The reference has the details: [Install from the package](docs/reference.md#install-from-the-package).

### From an SD card image

For a Raspberry Pi there is also a card image, `croom-<version>-for-raspberry-pi-arm64.img.xz`: write it to a card, answer Raspberry Pi OS's first-start questions on the TV, and the card installs the room by itself and restarts. It is Raspberry Pi OS (64-bit, with the desktop) as Raspberry Pi publishes it, with the croom package and a first-start step added; the room's software is downloaded at that first start, which needs the internet. No user and no password is in the image.

**The image has never been started on a Raspberry Pi.** It was built from Raspberry Pi's own image and inspected, and two tries at an emulator did not reach Raspberry Pi OS. Until the project publishes a release that carries the file, it is built from a clone with `bash image/build-image.sh`. The reference has the steps and what was verified: [Start from the SD card image](docs/reference.md#start-from-the-sd-card-image). Raspberry Pi is a trademark of Raspberry Pi Ltd.

### A PC instead of a Raspberry Pi

The room computer can be an ordinary PC (a mini PC or NUC, x86-64) with **Debian 13** or **Ubuntu 24.04 LTS**, installed without a desktop environment. The commands are the same, followed by one reboot. The installer checks the PC first and changes nothing on one it cannot set up; it then adds the bare desktop the TV's browser needs and signs the room's user in to it at boot.

Two things to know before you choose a PC:

- **It has not been tried in a room yet.** The PC install is run in Debian and Ubuntu containers at every change, up to the TV page opening on a desktop without a screen. Nobody has yet seen it on real PC hardware: a real TV, camera, microphone and meeting are still to be confirmed.
- **A PC has no laptop switch**, because the switch's relay is wired to a Raspberry Pi's GPIO header, and no Start Croom desktop icon. **Settings** says so in words.

The table screen can be a PC with Debian 13 too. The reference has the details, what differs from a Pi, and exactly what was verified: [A PC as the room computer](docs/reference.md#a-pc-as-the-room-computer).

## Hardware

Croom runs on what you already have, but this is the room it has been built and run on:

| Part | Used in the reference room | Notes |
|---|---|---|
| Room device | Raspberry Pi 5 or Pi 4 (4 GB) | Raspberry Pi OS 64-bit with the desktop. Or a PC (x86-64) with Debian 13 or Ubuntu 24.04 LTS: installed and checked in containers, not yet on real PC hardware. |
| Camera, microphone, speaker | Logitech MeetUp | Any USB camera and speakerphone joins meetings. Framing from the table needs a camera with V4L2 pan, tilt or zoom controls. |
| TV | LG webOS, Samsung Tizen, Sony Bravia, Roku TV, Fire TV or Google TV | Any HDMI screen shows the meeting. The remote, power and input control are for these six. |
| Table screen | A second Pi with a 10.1-inch touch display | Or any tablet or laptop browser, or a PC with Debian 13 and a touch screen. |
| Door sign | SMT1019 PoE wall panel (Android) | Or any small screen with a browser. |
| Laptop switch (optional) | ATEN US234 USB switch and a relay on GPIO 17 | Lends the room's camera to a laptop for calls Croom does not join. Needs a Raspberry Pi as the room device. |

## Documentation

Which document to open:

| You want to | Open |
|---|---|
| **Try Croom** in one room | The [quick start](docs/quick-start.md): one command, one reboot, the first call. |
| **Set up rooms** for an organisation | The five guides under [Several rooms](#several-rooms), in their order, and the room configs in [deploy/rooms](deploy/rooms). A PC as the room computer and a Microsoft 365 calendar are in the reference: [A PC as the room computer](docs/reference.md#a-pc-as-the-room-computer), [Read a Microsoft 365 room calendar](docs/reference.md#read-a-microsoft-365-room-calendar), [Read a calendar on your own server (CalDAV)](docs/reference.md#read-a-calendar-on-your-own-server-caldav). |
| **Run a fleet** | [Set up the Croom dashboard](docs/guides/croom-dashboard.pdf), then the operator's notes in [deploy/dashboard](deploy/dashboard/README.md): backups, updates, rooms and their keys. |
| **Look after rooms** day to day | The three technical manuals below, each with a troubleshooting table, and [Settings on the table screen](docs/reference.md#settings-on-the-table-screen) in the reference. |
| **Tell people how to use a room** | [Book the conference room and run your meeting from the table](docs/guides/croom-employee-guide.pdf). |
| **Know exactly** what a setting, a route or a file does, or what has been verified | The [reference](docs/reference.md). It has a table of contents, and one table of [what is verified, and what is not](docs/reference.md#what-is-verified-and-what-is-not). |
| **Ask a question**, or tell us what you installed Croom on | [Discussions](https://github.com/amirhmoradi/croom.to/discussions). How we treat each other there is in the [code of conduct](CODE_OF_CONDUCT.md). |
| **Contribute** | [CONTRIBUTING.md](CONTRIBUTING.md), then [AGENTS.md](AGENTS.md) for the rules that are easy to break, and the [design specs](docs/superpowers) for why things are as they are. |
| **Report a security problem**, or read what Croom protects | [SECURITY.md](SECURITY.md), and [Privacy and security, plainly](#privacy-and-security-plainly) below. |

All of it:

- **[Quick start](docs/quick-start.md)**: one room, one command, and the first call, on one page.
- **[Reference](docs/reference.md)**: every screen, setting, route, file and decision, and the known limitations.
- **For the people who use a room**: [Book the conference room and run your meeting from the table](docs/guides/croom-employee-guide.pdf).
- **For whoever looks after the rooms**: the technical manuals for the [table Pi](docs/guides/croom-touch-pi-manual.pdf), the [TV Pi](docs/guides/croom-tv-pi-manual.pdf) and the [door sign](docs/guides/croom-door-sign-manual.pdf), each with a troubleshooting table.
- **The door sign panel**: [android/door-sign/README.md](android/door-sign/README.md) for a new panel (the older [panel guide](docs/guides/croom-door-sign-panel.pdf) predates it).
- **Room configs**: [deploy/rooms](deploy/rooms). **The dashboard**: [deploy/dashboard](deploy/dashboard), behind your organisation's [single sign-on](deploy/dashboard/single-sign-on.md), or on Kubernetes with a [Helm chart](deploy/kubernetes/croom-dashboard) (rendered and schema-checked, never yet installed on a real cluster).
- **Meeting notes on your own network**: the speech service and the language model on one computer of yours, with Docker Compose, in [deploy/meeting-notes-local](deploy/meeting-notes-local/README.md) (run in containers on one workstation, not with a real room).
- **Getting a Zoom Meeting SDK app through Zoom's review**: a worked example in [deploy/zoom-marketplace](deploy/zoom-marketplace).
- **Why things are the way they are**: the [design specs and plans](docs/superpowers), one per feature.
- The same guides as pages for a Confluence space: [docs/guides/confluence](docs/guides/confluence/README.md).

## Privacy and security, plainly

- **Your meetings stay between the room and the meeting platform.** Croom has no servers. The room device talks to Zoom, Google (or Microsoft, for a Microsoft 365 calendar, or your own calendar server, for a CalDAV calendar) and your own dashboard, and asks GitHub, or the mirror you name, whether there is a newer version. With the door sign's football scores switched on, it also reads ESPN's public feed. With joining Teams switched on, it talks to Microsoft's Azure Communication Services with your organisation's own key, and Microsoft's calling library, which runs the meeting in the room's page, sends its own telemetry to Microsoft. With Meeting notes switched on, it sends the sound of a meeting someone takes notes of to the speech service you chose, and its words to the language model you chose (in a call your Jitsi Meet server transcribes itself, with that switched on too, it sends no sound and takes the server's own lines; where that server sends the sound is the server's setting, which the room cannot see); and, when the person at the table asks for it, the notes to the booking's organizer through the mail relay you named, and their text to the folder or webhook you named. With building systems switched on, it sends whether the room is booked and in use, the number of people while they are counted, and when today's next booking starts (its title only if you allow it) to the MQTT broker you named. With Report a problem switched on, it sends the room's state (its name, place and address, its software, its devices, the problems it has noted, its asset tag and time zone, how many warnings and errors its log counted in the last day, never a line of it; never a picture, a sound or anything said, shown or named in a meeting) and the person's note, if they write one, to the helpdesk you named, only when someone at the table presses Send; Check, in Settings, reaches the helpdesk too, and sends nothing of the room's state. With BigBlueButton switched on, it talks to the BigBlueButton servers you list; a page of those meetings that leaves them ends the join, though a redirect from the server loads first. With La Suite Meet switched on, it talks to the La Suite Meet servers you list and to the LiveKit server each call names; a page of those calls that leaves them ends the join, though a redirect from the server loads first. With Nextcloud Talk switched on, it talks to the Nextcloud servers you list and to the signaling, STUN and TURN servers they name for Talk (Nextcloud GmbH's `stun.nextcloud.com` when your server keeps Talk's default); a page of those calls that leaves them ends the join, though a redirect from the server loads first. With Element Call switched on, it talks to the Element Call servers you list (the call server, the homeserver, its server name when that is another host, and the media server), signed in as the room's own Matrix account, or, with guest join on, as a guest Element Call's page registers on the homeserver under the room's name (a new account for each call, deactivated after it; left signed out where the homeserver refuses); the room refuses the TV's requests addressed to any other host in those calls (a listed server can still redirect one there), and ends the join when the call's page goes to one. Nothing is sent to the Croom project.
- **The room's pages are open on your network.** Anyone who can reach the device on port 8080 can join, leave and control a meeting, and see the meeting's title, link and participants. That is by design, so a table screen and a door sign need no sign-in. Put the rooms on a network you trust. **Settings** is the one part behind a PIN.
- **Plain HTTP, and HTTPS for a screen that trusts the room.** Over plain HTTP, on port 8080, the PIN and an uploaded key cross your network unencrypted. The same pages answer over HTTPS on port 8443, with a certificate from a certificate authority the room makes for itself: a table screen, a phone or a laptop is protected once it trusts that authority, and **Settings** can be kept to HTTPS. The door sign app is not on HTTPS yet, and none of it has been tried on real devices: see [HTTPS on the room's pages](docs/reference.md#https-on-the-rooms-pages).
- **Keys stay on the device**, readable only by the room's user: the Google service-account key, the Zoom credentials, the Microsoft 365 client secret, the password of the room's account on your CalDAV server, the Azure Communication Services key for Teams, the key of a Jitsi Meet server that asks for one, the meeting notes services' keys and their destination's password or secret, the MQTT broker's password, the password of the room's Matrix account for Element Call, the TV's pairing key, the helpdesk's key for Report a problem, the room's key for the dashboard and the key of its own HTTPS certificate authority.
- **The dashboard's alerts and metrics are off until you set them.** With a webhook set, the dashboard sends it a room's name and whether the room went offline or came back, nothing else. With a metrics token set, `/metrics` answers your Prometheus with the rooms' names and states, and nothing to a request without that token.

### For regulated sectors and confidential work

Public administrations, healthcare, finance, law firms and research labs often cannot let a meeting room depend on a vendor's
cloud, or run software nobody may read. That is where Croom fits best:

- **Every line can be audited.** The code is public under Apache 2.0: read it, build it from source, keep the version you reviewed.
- **It runs where your data already is.** The room, its keys and its dashboard run on your own hardware and network. With a Jitsi
  Meet server of yours and Meeting notes on a model of yours, the call and its notes stay on your machines; a call on a
  BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call server of yours stays there too, without notes.
- **It sends nothing to its makers.** No Croom servers, no account, no telemetry of ours.
- **Nothing changes until you say so.** A room installs a new version only when someone presses **Update**. The room computer
  and the table Pi go back by themselves if the new one does not start. You can point your rooms at a mirror of the code on your
  own network, and hold them at a version you name.

What is not done yet, said plainly: Croom holds no certification, has had no independent security audit and has not been tried
on real hardware; its pages are open on your local network as described above; updates come from GitHub unless you name a
mirror of your own, and commits are not signature-checked yet; and a call on Zoom, Google Meet or Teams runs on those companies'
servers. What may come next is on the [roadmap](https://croom.to/en/roadmap/), with the reasons in
[a research note](docs/superpowers/research/2026-12-07-integrations-and-alternatives.md).

[SECURITY.md](SECURITY.md) has the full list of what Croom protects and what it does not yet. Found a security problem? Please tell the maintainers privately, through a [GitHub security advisory](https://github.com/amirhmoradi/croom.to/security/advisories/new), before opening a public issue.

## Develop and test

```bash
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]" && .venv/bin/playwright install chromium
.venv/bin/pytest -q -p no:cacheprovider --deselect tests/unit/video/test_v4l2_camera.py::TestV4L2Camera::test_start
.venv/bin/croom -v -c ~/.config/croom/config.yaml     # run the agent on this machine
```

The room software's tests must pass. A number of tests written for the first prototype still fail, because the code they describe never ran; the reference says [which folders count](docs/reference.md#develop-and-test). Python 3.11 or newer, and `python3-dev`, `gcc` and `libc6-dev` for the one dependency without a wheel. The room software restarts services and changes Wi-Fi through `sudo`: before you run the tests on a machine you keep, read [the first rule in CONTRIBUTING.md](CONTRIBUTING.md#rules-that-are-easy-to-break).

The dashboard is a Node.js backend and a React frontend under `src/croom-dashboard`; the door sign app is under `android/door-sign`. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Acknowledgements

Croom stands on the work of other people and other projects. Each is thanked by name, with what it brought, in
[ACKNOWLEDGEMENTS.md](ACKNOWLEDGEMENTS.md).

## License

Croom is released under the [Apache License 2.0](LICENSE).
