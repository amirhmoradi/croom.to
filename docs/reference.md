# Croom reference

Everything the room software does, setting by setting: the pieces and how they fit, how a room is set up and
configured, **Settings** on the table screen, software updates, the TV, the dashboard, and the decisions and
known limitations behind them. The [README](../README.md) is the short version, and its
[Documentation](../README.md#documentation) section says which document answers which question; the guides in
[docs/guides](../docs/guides) walk through each setup step by step. What has been run on real hardware, and what only
against stand-ins, is in one table: [What is verified, and what is not](#what-is-verified-and-what-is-not).

## Contents

- [How the pieces fit](#how-the-pieces-fit)
- [Use a room, and look after one](#use-a-room-and-look-after-one)
- **Set a room up**
  - [Set up a room](#set-up-a-room): one room or several, the commands, the installer's options, updating
  - [A room's first run](#a-rooms-first-run): the quick start's room, the address on the TV, **Get started**
  - [Install from the package](#install-from-the-package): the installer as a `.deb`, and what `apt remove` does
  - [Start from the SD card image](#start-from-the-sd-card-image): a card that installs the room at its first start
  - [Check a release](#check-a-release): the Sigstore signature beside each release file, and the bills of materials; no room checks them yet
  - [A PC as the room computer](#a-pc-as-the-room-computer)
  - [Read a Microsoft 365 room calendar](#read-a-microsoft-365-room-calendar)
  - [Read a calendar on your own server (CalDAV)](#read-a-calendar-on-your-own-server-caldav): Nextcloud, Radicale and others; tried in containers, not in a real room
  - [Join Jitsi Meet on a server of your own](#join-jitsi-meet-on-a-server-of-your-own): name the server, links, passwords and lobbies, a server that asks for a token
  - [Join BigBlueButton on a server of your own](#join-bigbluebutton-on-a-server-of-your-own): name the servers, Greenlight rooms and signed links, waiting, what the table offers; tested against a stand-in, and in meetings on a real server in containers
  - [Join La Suite Meet on a server of your own](#join-la-suite-meet-on-a-server-of-your-own): name the servers, a call's link, waiting for a host, what the table offers; tested against a stand-in, and in calls on a real server in containers
  - [Join Nextcloud Talk on a server of your own](#join-nextcloud-talk-on-a-server-of-your-own): name the servers, a conversation's link and its password, the lobby, what the table offers; tested against a stand-in, and in calls on a real server in containers
  - [Join Element Call on a server of your own](#join-element-call-on-a-server-of-your-own): name the servers, the room's Matrix account, joining as a guest, a call's link, waiting to be let in, what the table offers; tested against a stand-in, and joined once through Element Call's own page in containers, alone in the call with a made-up camera and microphone, never in a call with anyone else
  - [Join Microsoft Teams through Azure Communication Services](#join-microsoft-teams-through-azure-communication-services): what your organization sets up and pays, links, the lobby, what the table offers
  - [Meeting notes](#meeting-notes): notes of a meeting held in the room, or of a call on a Jitsi Meet server your organization runs, by a speech service and a language model of your choosing; off until you switch it on, verified against stand-ins only
  - [The room's state for building systems (MQTT)](#the-rooms-state-for-building-systems-mqtt): booked, in use, the people count and the next booking, sent to a broker you name, for Home Assistant; off until you switch it on
  - [Report a problem from the table](#report-a-problem-from-the-table): a ticket in your own helpdesk (GLPI, Zammad, mail or a webhook) with the room's state, from a button at the table; off until you switch it on, tested against stand-ins only
- **Run a room**
  - [Configure a room](#configure-a-room): every section of `config.yaml`, and the room's files
  - [Settings on the table screen](#settings-on-the-table-screen): [the PIN](#the-pin), [the pages](#the-pages),
    [the root helper](#the-root-helper), [software updates](#software-updates),
    [devices that check in](#devices-that-check-in), [Wi-Fi](#wi-fi-with-the-safety-net),
    [Sign in to Google](#sign-in-to-google-on-the-tv),
    [Meet's participants from Google's API](#who-is-in-a-google-meet-call-from-googles-api),
    [Auto framing and counting people](#auto-framing-and-counting-the-people-in-the-room),
    [capturing Meet's page](#capture-google-meets-page), [Mic level](#mic-level),
    [your own photographs on the door sign](#your-own-photographs-on-the-door-sign),
    [the door sign as device owner](#the-door-sign-as-the-panels-device-owner),
    [the hands-on checklist](#hands-on-checklist)
  - [The room's language](#the-rooms-language): the door sign, the TV and the table's everyday screens in eleven languages
  - [HTTPS on the room's pages](#https-on-the-rooms-pages): the room's own certificate authority, and how a screen comes to trust it
  - [Select the room TV from the table](#select-the-room-tv-from-the-table) and [TV brands](#tv-brands)
- **Run a fleet**
  - [Run the dashboard](#run-the-dashboard): [rooms and the dashboard](#rooms-and-the-dashboard),
    [Kubernetes](#the-dashboard-on-kubernetes), [single sign-on](#single-sign-on-in-front-of-the-dashboard)
  - [Upgrade a room to room settings](#upgrade-a-room-to-room-settings): once, for a room installed before **Settings** existed
- **Change Croom**
  - [Develop and test](#develop-and-test)
  - [Implementation notes](#implementation-notes): [specs and plans](#specs-and-plans),
    [decisions](#decisions-worth-knowing-before-changing-things),
    [what is verified](#what-is-verified-and-what-is-not), [known limitations](#known-limitations)

## How the pieces fit

| Piece | Where it runs | What it does |
|---|---|---|
| Room device, the `croom` agent | A Raspberry Pi behind the TV, one per room, with no keyboard or mouse (or a PC: [A PC as the room computer](#a-pc-as-the-room-computer)) | Owns the one browser page on the TV: the screensaver between meetings, the meeting when Join is pressed. Reads the room's calendar (Google Calendar, a [Microsoft 365 room mailbox](#read-a-microsoft-365-room-calendar), or a [calendar on your own server](#read-a-calendar-on-your-own-server-caldav)), serves the room page, the door sign and the TV page, reports to the dashboard. For a TV of one of six brands ([TV brands](#tv-brands)) it also pairs with the TV, keeps it on, and carries the table's remote to it; the touchpad moves an LG's own pointer, and on every room a virtual mouse on the Pi itself. A root helper beside it, `croom-admin`, does the few privileged jobs the room page's **Settings** asks for (the config, the keys, restarts, updates, Wi-Fi). |
| Room page `http://<device>:8080/` | Any browser on the office network: a tablet on the table, or a Raspberry Pi with the touch display set up by `installer/install-kiosk.sh --url http://<device>:8080/` | An idle screen (today's bookings, Join now, **Use now** and **Book room** to book the room in its calendar for an in-person meeting and **End now** for the meeting in progress, whether it was booked at the room's screens or in Google Calendar (the room declines one it was invited to, or shortens one in its own calendar, and shows itself free at once), a box to type a Zoom meeting ID, a Meet code (`abc-defg-hij`, with or without its dashes) or a link, with its own on-screen keyboard, and an **Options** button for **Camera framing**, **Mic level**, the **Screensaver**, the **Door sign**, the **TV** remote, the keyboard's **Key click** and **Settings**, behind a PIN) and a meeting screen that appears on its own during a call. It draws only what the platform offers the room right now, as the platform has it, as a control deck: the meeting's card on the left (the time in the call in large type, how many people are in it, the chat that waits, whether the room is host, and **Leave** at its foot), and on the right Mute, Turn camera off, Raise hand and **Reactions** as tiles, a second set of **Captions**, the view (**Gallery view** or **Speaker view**), **Hide self view**, **Participants**, **Chat** and **Host** (only while the room is host or co-host), and at the foot a dock of the room's volume, **Camera** for presets and nudges and **Upcoming meetings**, with **Magnify**, **Touchpad** and **TV** in the top bar; the dock's **Mic** button, on the volume's line, opens **Mic level**, as **Options** does outside a call. A muted microphone and a camera that is off turn their tile red, with **Muted** or **Camera off** at its corner, while its words go on saying what a tap does. **Magnify** makes the TV's picture larger, to read a shared screen, in Zoom and Meet alike: a pad stands for the whole picture and a box on it for the part the TV shows (tap to magnify a spot, drag the box, pinch, or step from 1× to 4×; **Whole picture** puts it back), and the button says by how much while the TV is magnified. A Google Meet call offers Mute, Turn camera off, Raise hand, **Reactions** and **Captions**, **Layout** (Auto, Tiled, Spotlight or Sidebar), **Hide self view**, **Participants** (with **Pin**), **Chat** (read, and send a message) and, while the room has Meet's host controls, **Host** (**Mute everyone**, **End call for everyone** and Meet's host switches; Admit, Deny and Remove on Participants), each drawn only while Meet draws its own button for it; Meet has no recording, lock, Ask all to unmute or mute for one person here (Leave, **TV** and the rest of the screen are as ever). A call on a platform that reports no controls at all keeps Mute, Turn camera off and Leave, and **TV**, which is the room's own and never depends on the platform. A line under the meeting's title says what the meeting has disclosed of itself (recorded, transcribed; two lines at most, cut short with an ellipsis), and a Zoom or Meet dialog that waits for a tap shows as a card above the controls with the platform's own buttons. **Participants**, **Chat** (read only on Zoom; on Meet the room can also send a message) and **Host** are screens of their own, each with **Back**, and each returns to the meeting screen after two idle minutes; Leave, Remove and End meeting for everyone (and, on Meet, Mute everyone) ask for a second tap. Every button on the meeting screen has a [Lucide](https://lucide.dev) icon before its label (the buttons of a Zoom dialog's card excepted: their words are Zoom's), and so do Join, Options and the menu buttons. Every screen fits the table Pi's 10.1-inch display without the page scrolling (the bookings boxes scroll inside themselves; the kiosk runs Chromium at 1.5 times scale, 1280 by 800); an options screen left alone returns to the idle screen after ten minutes. The on-screen keyboard has three layers like an iPad's (letters, **123** for numbers and the symbols a link or a passcode needs, and **#+=**); Shift gives one capital and a double tap locks it; every key acts the moment a finger lands, so two thumbs typing fast lose nothing; a pressed letter shows a larger copy above its key; and each key clicks softly until **Key click off** is chosen under **Options**, then **Keyboard**. The TV remote opens from **Options**, then **TV** on the idle screen and from **TV** in the top bar on the meeting screen, beside **Touchpad**, which opens the full-screen touchpad on the room Pi's mouse in one tap; **Back** returns to the screen that opened it, and left alone it returns by itself after ten minutes (two on the meeting screen). It fits one screen: **Power** (a second tap turns the TV off), **Input** with the room Pi's input marked Croom, Home, Menu, volume and mute, channel up and down, a round d-pad with OK, Back, Exit, Info and Guide, the number keys with Go, the playback and colour keys, and **Forget TV**; in the remote's place a room with no TV set up shows **Find TVs** and how to set one up, a TV not yet paired shows **Pair** (and **Find TVs**), and a TV that no longer accepts the table shows **Forget TV** and **Pair**; under any of those cards **Full-screen touchpad** stays, so a room with no TV still has the room Pi's mouse. Under the keys, **Pointer** turns the d-pad into a trackpad for the TV's cursor, **Room Pi mouse** moves the mouse of the Pi behind the TV (a virtual mouse that the Pi's desktop takes like a USB mouse, so its pointer should appear on the TV; the first use in a room confirms it) and **Full-screen touchpad** gives the whole table screen to either, with a switch between them and **Done**, and returns to the TV screen on **Done** or after ten idle minutes. The TV hides its pointer, on the screensaver and in a meeting alike, but while the touchpad is driving the room Pi's mouse and for five seconds after. It also parks the pointer in the screen's bottom-right corner (only the tip of the arrow is left there) as the room Pi's desktop starts, as the TV's browser starts and each time the screensaver has loaded, because the desktop shown before the browser is up has a pointer of its own and Chromium hides the page's pointer only once the mouse moves; the first touchpad move after that starts from the corner. One finger moves, a tap clicks, two fingers scroll, a two-finger tap right-clicks the Pi, and press and hold, then move, drags. A blue border on the pad means a hold is armed: after a short rest the next move drags, a touch that moves sooner is a move for good, and after a rest a nudge under 8 pixels does nothing. When the link to the device drops, the pad says **Reconnecting…** and the page tries again after 1 second, then 2, then every 5 seconds. |
| Door sign `http://<device>:8080/sign` | A small screen by the door, PoE or Wi-Fi | The room's name, the organization's name beside the logo, the time and date, and today's next bookings, over a photograph of Austin under a navy overlay (nine backgrounds, chosen on the room page under **Options**, then **Door sign**), or over a photograph of your own, added under **Settings**, then **Door sign pictures** ([Your own photographs on the door sign](#your-own-photographs-on-the-door-sign)). The status is a coloured rail down the left edge, a solid chip under the room's name and a ring round the booking in progress: green when free, amber ten minutes before a booking, red while in use or booked. **This week** shows the next seven days. **Use now** (while the room is free) and **Book** under the status book the room in its Google calendar for an in-person meeting: a name and a length in steps of 15 minutes, from this minute or from an open start time of today or the six days after it; a booking of the room's own that has not started has **Cancel** in Today. On an SMT1019 wall panel the Door Sign app (`android/door-sign`) shows the page and lights the panel's bar in the same colour (off while the sign is not connected). A strip of football scores for Texas, Michigan, Texas A&M and Missouri can run along the bottom (off by default; the device reads ESPN's public schedule feed for it). |
| TV page `http://<device>:8080/tv` | The room's TV, in the device's own browser | The screensaver between meetings: Information (name, status, next booking, clock), Quiet, Brand, or the bouncing Croom logo. Chosen on the room page under **Options**, then **Screensaver**, and remembered; while someone frames the camera (**Options**, then **Camera framing**) it shows the camera instead. On a room's first run it says where the room page is, in large type, in place of all that ([A room's first run](#a-rooms-first-run)). |
| Dashboard, `src/croom-dashboard` | A Raspberry Pi of its own (or any 64-bit Docker host) on the office network, from `deploy/dashboard/` | Fleet overview, each room's status and its table screens and door signs, enrollment tokens on the Provisioning page ([Run the dashboard](#run-the-dashboard)). A room works without one. |

Neither screen is cabled to the Pi: each only needs a browser, power and the
network. The device joins nothing by itself; someone presses Join now.

## Use a room, and look after one

For everyone at your organization, [Book the conference room and run your meeting from the table](../docs/guides/croom-employee-guide.pdf)
covers booking in Google Calendar, Google Meet and Zoom meetings, booking at the door sign and the table, running a call, and
what to do for Teams, Webex and other calls. For whoever looks after the rooms, there are three technical manuals, each with every
screen, setting, command and a troubleshooting table: the [touch Pi](../docs/guides/croom-touch-pi-manual.pdf), the
[TV Pi](../docs/guides/croom-tv-pi-manual.pdf) and the [door sign](../docs/guides/croom-door-sign-manual.pdf). The
same text, as pages for the Confluence space, is in [docs/guides/confluence](../docs/guides/confluence/README.md).

## Set up a room

**One room, to try it:** [the quick start](quick-start.md) is one command, one reboot and one page, with no dashboard,
no calendar and no file to edit. What such a room does when it first starts is under
[A room's first run](#a-rooms-first-run). The rest of this section is the path for several rooms.

The installer also comes as a Debian package, with the command `croom-setup` in the script's place:
[Install from the package](#install-from-the-package). For a Raspberry Pi there is also a card image that runs the
installer by itself at its first start, which has never yet been started on a Raspberry Pi:
[Start from the SD card image](#start-from-the-sd-card-image).

Follow the five guides in this order:

1. [Set up the Croom dashboard](../docs/guides/croom-dashboard.pdf): a
   Raspberry Pi of its own on the office network runs the dashboard under Docker;
   one install command, a fixed address, nightly backups.
2. [Set up a Croom room](../docs/guides/croom-room-setup.pdf): prepare
   the Pi, create the room on the dashboard, install with the room's config,
   first run, point the table screen and the door sign at the device and, for a TV of a supported brand ([TV brands](#tv-brands)), pair it and use its remote and touchpad.
   For a Raspberry Pi table screen, clone the repository on it and run `sudo bash installer/install-kiosk.sh --url http://<device>:8080/`: the room page opens full screen at every login, a Room controls icon on its desktop reopens it, and the table Pi's agent asks the room to let it join (tap **Allow** under **Options**, then **Settings**, then **Software**). From then on **Settings** updates the table Pi with the TV Pi: its agent runs the install-kiosk setup of the new version and reboots it, which is what puts a new kiosk command, and its 1.5 times scale, into effect (nothing relaunches the browser). A table Pi set up before room settings has no agent: once, pull the repository on the table Pi too, run the install-kiosk command again and reboot it ([Upgrade a room to room settings](#upgrade-a-room-to-room-settings)). Given the room's HTTPS address instead (`--url https://<device>:8443/`), the same command also makes the table screen trust the room's own certificate authority ([HTTPS on the room's pages](#https-on-the-rooms-pages)). The TV Pi gets a Start Croom icon on its desktop (over VNC) that starts the service if it ever stops.
3. [Connect Croom rooms to Google Calendar](../docs/guides/croom-google-calendar.pdf):
   room resources in Google Workspace, one service account and key, share each
   room calendar with it, put the key and the calendar address on the device.
4. [Let Croom rooms join Google Meet](../docs/guides/croom-google-meet.pdf):
   one Workspace user per room in a unit whose sessions never expire, and the
   one-time sign-in on each Pi, so Meet accepts the room instead of refusing an
   automated guest.
5. [Connect Croom rooms to Zoom](../docs/guides/croom-zoom.pdf): a
   Meeting SDK app, its submission to Zoom's review (unlisted, needed only for
   meetings hosted by other accounts), a Server-to-Server app for tokens, one
   Zoom user per room, and the credentials file on the device.

A room whose bookings are in Microsoft 365 skips guide 3 and follows [Read a Microsoft 365 room calendar](#read-a-microsoft-365-room-calendar)
below: an app registration, the permission to read the room mailboxes (and to write to them, for a room that is booked from its
screens), and four values in **Settings**. A room whose bookings are on your organization's own calendar server skips guide 3 too
and follows [Read a calendar on your own server (CalDAV)](#read-a-calendar-on-your-own-server-caldav): an account for the room, and
three values in **Settings**.

For an SMT1019 wall panel at the door, set a new panel up as
[android/door-sign/README.md](../android/door-sign/README.md#room-settings-the-app-as-the-panels-device-owner) says under
"Room settings: the app as the panel's device owner": a factory reset, the release APK over USB and the app made the panel's
device owner, so that the room can reboot, update and move it from **Settings**. The panel starts into the door sign, and
the light bar round it turns green, yellow or red with the room's status. The PDF guide
[Set up a Croom door sign panel](../docs/guides/croom-door-sign-panel.pdf) predates the device owner and is out
of date until it is redone: follow the README for a new panel.

The commands the guides walk through, for reference:

```bash
git clone https://github.com/amirhmoradi/croom.to.git && cd croom.to
cp deploy/rooms/room-1.yaml ~/room.yaml            # then edit the three REPLACE values, and the location if the room has one
sudo bash installer/install.sh --config ~/room.yaml --credentials ~/google-service-account.json --zoom-credentials ~/zoom-credentials.json
sudo systemctl start croom
/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml
/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml
/opt/croom/venv/bin/croom --check-tv -c /etc/croom/config.yaml     # as the desktop user: the TV's key is private to it; with no TV set up it lists the TVs it finds on the network
/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml   # the laptop switch's pin and where the MeetUp is; --switch moves it once; service stopped first (croom holds the pin)
sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml   # once per room, service stopped
sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --check-meet https://meet.google.com/abc-defg-hij -c /etc/croom/config.yaml   # service stopped first
```

Installer options: `--config FILE` installs a prepared room config as
`/etc/croom/config.yaml`; with no `--config`, on a machine that has no config yet, the
installer writes one for a single room, named by `--name NAME` or after the machine
([A room's first run](#a-rooms-first-run)), and on a room that has a config it keeps it;
`--credentials FILE` installs a Google service
account key as `/etc/croom/google-service-account.json` and
`--zoom-credentials FILE` the Zoom credentials as
`/etc/croom/zoom-credentials.json`, both readable only by the service user;
`--enable-ui` enables `croom-ui.service`, the first prototype's Qt touch UI, which is
untested and is not the table screen (the installer enables it for this option alone; one
that an earlier install enabled by itself, on a Raspberry Pi with a touchscreen, is left as
it is and named with the command that turns it off, `sudo systemctl disable --now croom-ui.service`;
on a PC the option is refused);
`--no-service` installs everything and creates no systemd service: no unit is written, enabled or started,
a Raspberry Pi gets no Start Croom desktop icon, and units that an earlier install left are not touched and are
named with the command that stops them. The installer then ends with the two commands that start the root helper
and the room software by hand, which are the units' own. Nothing starts such a room at boot, and **Settings**
restarts the room through systemd, so its **Restart** and the restart after a saved change or an update do not
happen there. It cannot be combined with `--enable-ui`;
`--user NAME` names the account the room runs as when the installer is run as
root without `sudo`; the
`CROOM_REPO` environment variable overrides the pip source, which defaults to
the Croom repository's `main` branch. Run the installer with `sudo` from the desktop user
account: the service runs as that user so Chromium can use the TV and the
room's audio. What follows is a Raspberry Pi's install; a PC's has steps of its own
([A PC as the room computer](#a-pc-as-the-room-computer)). It installs the agent as a release, `/opt/croom/releases/<commit>/venv`
(root's, readable by all), with `/opt/croom/venv` a link to it, Playwright's
Chromium into `/opt/croom/browsers`, a `croom.service` unit that waits for
the desktop before starting, and `croom-admin.service`, the root helper. It also
sets the room Pi's keyboard layout to US (`XKBLAYOUT="us"` in `/etc/default/keyboard`
and `XKB_DEFAULT_LAYOUT=us` in the desktop user's labwc environment), because
**Sign in to Google** types on the TV with US key codes and Raspberry Pi OS starts
with a GB layout, where Shift and 2 is `"` and not `@`; a reboot applies it. It drives the TV at 1920x1080 and 60 Hz,
whatever mode the TV prefers (a TV can prefer 4K at 30 Hz, where a call's video judders): kanshi's profile for the desktop
user, `~/.config/kanshi/config` (a file that was there is kept once as `config.before-croom`), applied at the next boot.
A TV switched off and on comes back at the mode it prefers, and kanshi does not apply its profile again by itself, so the
desktop's autostart also runs `python -m croom.tv.keep_screen_mode`: every 5 seconds it reads each enabled output's current
mode and scale from `wlr-randr` (which Raspberry Pi OS with the desktop has; without it the watch says so and stops), and
when one is not 1920x1080 at 60 Hz (within the 50 mHz kanshi allows) and scale 1, it sends kanshi SIGHUP, which applies the
profile again. An output whose modes have no 1920x1080 at 60 Hz (a TV without it, a headless or virtual output) is named
once in the desktop's log and left as it is, because kanshi cannot give it that mode. Should signals still change nothing
(kanshi not running), after 3 it says so once, looks once a minute and signals no more until the screen changes. Its
reading of `wlr-randr` follows the format in `wlr-randr`'s source and is tested against stand-in answers; it has not been
run on a real TV by the project (the fault, and a first version of the watch, were seen on a Raspberry Pi with a Samsung TV).
A room installed before the watch existed gets it when the installer is run again: a software update from **Settings** brings
the module and not the autostart line.

Since room settings, everything in the commands above but the install is on the table screen, under **Options**, then **Settings**, behind the room's PIN: the keys (**Calendar** and **Meetings**, by upload or from a USB stick in the TV Pi), the Google sign-in (**Meetings**, on the TV, with the service running), the checks (**Check**) and the log (**Logs**); the commands still work from a terminal.

To update a room device, open **Options**, then **Settings**, then **Software** on the table screen: **Update** on a device's card, or **Update all**, installs the newest commit of `main` on GitHub (or of the branch of a mirror root named: [Updates from a mirror of your own](#updates-from-a-mirror-of-your-own)) on the TV Pi and the table Pi, each of which goes back by itself if it does not come back healthy, and the newest door sign release on the panel ([Software updates](#software-updates)). A room set up before room settings is moved to them once by hand, in the order [Upgrade a room to room settings](#upgrade-a-room-to-room-settings) gives. By hand, the installer can always be run again on the TV Pi, `cd ~/croom.to && git pull && sudo bash installer/install.sh`, then `sudo reboot`: it builds the newest `main` as a release beside the running one, as **Software** does, keeps the two newest, and leaves the room's config and keys as they are (the old `pip install --force-reinstall` steps are gone: `/opt/croom/venv` is now a link to a root-owned release, and a pip run into it would leave its recorded version wrong). The room guide's section Updating a room device says the same.

## A room's first run

A room the installer wrote the config for starts on its **first run**: an install with no `--config`, on a machine that
had no config ([the quick start](quick-start.md)). Nothing else does. A room given its config with `--config`, a room
that was installed before, and a second run of the installer are as they always were.

**The one-line command.** `curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash`
runs the installer as `sudo bash installer/install.sh` does, from a clone or not; its options go after `bash -s --`
(`| sudo bash -s -- --name "Board room"`). The script knows it is read from a pipe, where bash names no source file.

**The config the installer writes.** One room, named by `--name NAME` (one line, 80 characters at most) or after the
machine: the first part of its hostname, or **Conference Room** when it has none. `--name` with `--config` is refused,
because the file names its own room. In that config `dashboard.enabled` is `false`, `calendar.providers` is empty (no
calendar), `tv.enabled` is `false`, the platforms are Zoom and Google Meet, and `meeting.google_profile_dir` is
`/var/lib/croom/meet-profile`, so that **Sign in to Google** works from the room's first start, with no folder to choose
and no restart. Zoom keys given to the installer with `--zoom-credentials FILE` are the room's from that start too: the
config names the file they are installed as (`/etc/croom/zoom-credentials.json`). Every value can be changed under
**Settings**. A room that starts with this config writes nothing about a dashboard or a calendar in its log.

**The mark.** The installer leaves an empty file, `first-run`, in the data directory (`/var/lib/croom/first-run`),
owned by the room's user. While it is there:

- **The TV says where the room page is**, in place of its status and whatever the screensaver style: the room's name,
  **Set up this room**, and the address in large type, on one line (the type steps down for a long one). The address
  is the device's own, the one its default route leaves by, with the room page's port (`http://192.168.1.20:8080`).
  Beside it is the same address as a QR code, for a phone's camera: the room software makes it itself
  (`croom.control.qr`, with no library added), and the tests read it back with OpenCV's reader. An address longer than
  106 bytes has no code. A `.local` name is shown under it only when the
  system answers for one: the room asks Avahi itself, on its socket (`/run/avahi-daemon/socket`), and keeps the name
  only when it leads to this device. Raspberry Pi OS runs Avahi. A PC installed without a desktop does not, and its TV
  shows the address alone. A device with no network yet says "This device has no network address yet", and shows the
  address when it has one: the TV asks every 10 seconds. Under it, in small type, the TV says "For HTTPS, add /trust to
  that address" and shows the fingerprint of the room's own certificate authority, to compare by eye
  ([HTTPS on the room's pages](#https-on-the-rooms-pages)); the address and its code stay the HTTP ones.
- **The room page shows Get started** on its idle screen, over **Today**: **Sign in to Google** (needed to join Google
  Meet), **Add Zoom keys** (needed to join Zoom), **Choose a Settings PIN**, **Connect a calendar** (optional) and
  **Pair the TV** (optional). Each row says where it stands, read from the room every 5 seconds, and a tap opens the
  screen that does it: the page of **Settings**, behind the PIN (chosen then, the first time), or **Options**, then
  **TV**. A line over the rows says what the room can join now. With no calendar the list has the column to itself;
  over a **Today** list each row keeps to its first line on the table screen. It fits the table screen (1280 by 800)
  without the page scrolling.
- **A join that fails says first what the room lacks**: "The room is not signed in to Google, which Google Meet needs:
  open Options, Settings, Meetings, then Sign in to Google." or "The room has no Zoom keys, which Zoom needs: open
  Options, Settings, Meetings, then add the Zoom SDK keys.", and then the platform's own words. A room past its first
  run is told the platform's words alone, as before.

**It ends for good** when the room joins its first call (the meeting is connected), or when someone taps **Hide this
list** twice. The room software removes the mark, the TV goes back to its screensaver, and the list leaves every
screen. To bring it back, as the room's user: `sudo -u <user> touch /var/lib/croom/first-run`, then
`sudo systemctl restart croom`.

**The routes.** `/api/status` carries `setup`, `{"first_run": true}` or `false`. `GET /api/setup` answers `first_run`,
`addresses` (`url`, `name_url` or null, and `qr`, the code's rows of `1` and `0`), in a room whose HTTPS is on `https` (`trust_url` and `fingerprint`), and `items`: `pin`, `google`, `zoom`, `calendar` and `tv`, each true or
false; an item the room cannot read, and a platform it does not join, are left out. It is open on the network, as the
status is, and tells no secret: not the Google address, not a key, not the PIN. `POST /api/setup/dismiss` (JSON, as
every POST) hides the list.

**What was verified, and how.** `.github/scripts/pc_install_check.sh quick` runs all of it in a `debian:trixie`
container, and CI runs it at every change: the installer read from a pipe, the config it writes, the room starting with
it and saying nothing of a dashboard or a calendar, the address on the TV page with a QR code that reads back, **Get
started** on the room page (at 1280 by 800 and at a phone's width), the `.local` name once Avahi runs, hiding the list, and a second run of the
installer keeping the room as it is. **Not verified**: any of it on a Raspberry Pi or on real PC hardware, on a real
TV, and a first call through it. What a container cannot show is listed under
[What was verified, and how](#what-was-verified-and-how).

## Install from the package

The room computer's installer also comes as a Debian package, `croom_<version>_all.deb`. It is for people who do not pipe
a script into a root shell, and for organisations that install software only as packages. One file serves every room
computer the installer does: a Raspberry Pi (Raspberry Pi OS 64-bit, Bookworm or Trixie) and a PC (Debian 13 or Ubuntu
24.04 LTS).

**The package has not been installed on a Raspberry Pi or on a real PC yet.** It is checked in containers only
([What was verified of the package](#what-was-verified-of-the-package)). Treat the first room installed from it as a
trial.

```bash
sudo apt install ./croom_<version>_all.deb       # the installer and what it needs first; it starts nothing
sudo croom-setup --name "Board room"             # the installer itself: several minutes, and it needs the internet
sudo reboot
```

**Where the file is.** Releases that carry it are tagged `v<version>` on GitHub, with the file's SHA-256 beside it. Until
the project has published one, build it from a clone: `bash packaging/build-deb.sh` writes
`dist/croom_<version>_all.deb` (it needs `dpkg-deb` only, and installs nothing). The workflow
`.github/workflows/package.yml` builds and checks the package on demand, on a tag `v*` and when a change touches it, keeps
it as a workflow artifact, and on a tag attaches it to a draft release that the maintainer publishes. There is **no apt
repository**: `apt upgrade` finds no newer package by itself. Beside the file a release carries its Sigstore signature,
`croom_<version>_all.deb.sigstore.json`, and its bill of materials, `croom_<version>_all.cdx.json`
([Check a release](#check-a-release)).

**The package is the installer, not the room's software.** It carries `installer/install.sh` as it was at the commit the
package was built from (`/usr/share/croom/installer/install.sh`, with that commit in `/usr/share/croom/COMMIT`) and the
command `croom-setup` (`/usr/sbin/croom-setup`), which runs it with the same options (`sudo croom-setup --help`). It
depends on what the installer needs before it can ask apt for anything: Python 3.11 or newer with `venv` and its headers,
`gcc` and `libc6-dev` (the installer compiles `evdev`), `git`, `curl` and `ca-certificates`. The browser, the desktop and
the sound are still installed by the installer, after its checks: a PC that it refuses was given no desktop by apt.

The room's software stays where the installer puts it: in release folders under `/opt/croom/releases`, which
**Settings**, then **Software** updates and switches back ([Software updates](#software-updates)). The package owns no
file there, nor under `/etc/croom` or `/var/lib/croom`, so apt and the room's own updates never write the same file.
`croom-setup` installs the newest commit of `main`, as the script does, and not the commit the package was built from: a
room that **Settings** had moved forward would otherwise be moved back.

Installing the package does not run the installer, for three reasons: the installer asks apt for packages, which apt
cannot give while it is installing this one; it downloads for several minutes; and it must be told which account the
room runs as (`sudo`'s user, or `--user NAME`).

### What install, upgrade, remove and purge do

| Command | What it does |
|---|---|
| `sudo apt install ./croom_<version>_all.deb` | Puts the installer and `croom-setup` in place and says what to run next. It starts nothing and makes no room. |
| The same command with a newer file | Replaces the installer and `croom-setup`. On a machine that is a room it says "this machine is a room already, and its software was not changed or restarted": no release is built, the link is not moved, no service is restarted. |
| `sudo croom-setup` | Runs the installer: on a new machine it makes the room; on a room it updates the software and keeps the settings, as running the script again does. |
| `sudo apt remove croom` | The machine stops being a room. `croom.service`, `croom-admin.service` and `croom-ui.service` are stopped, disabled and deleted, and `/opt/croom` is removed (the releases and the meeting browser), with `/etc/sudoers.d/croom`, the Start Croom desktop icon, the lines of the desktop's autostart that park the pointer and keep the TV's mode and, on Ubuntu, `/etc/apparmor.d/croom-chromium`. **Kept:** `/etc/croom` (the config and the keys), `/var/lib/croom` (the Google sign-in, the PIN, the bookings), `/var/lib/croom-admin` and `/var/log/croom`. Installing the package and running `croom-setup` again brings the same room back. |
| `sudo apt purge croom` | Also removes those four folders, and the small system files the installer wrote for the room: `/etc/udev/rules.d/99-croom-uinput.rules`, `/etc/modules-load.d/croom-uinput.conf`, `/etc/systemd/journald.conf.d/90-croom.conf` and, on a PC, `/etc/lightdm/lightdm.conf.d/50-croom.conf` (the PC then shows LightDM's sign-in screen at its next start). |

**Never undone**, by remove or by purge: the keyboard layout, kanshi's profile for the TV (the one it replaced is still
beside it as `config.before-croom`), the groups the room's user joined, the packages the installer added and, on a PC,
the desktop it set up. Undoing them could take from the machine something its owner uses.

**A room installed with the script is the same room.** The package looks at the folders, not at how they came to be.
Installing it on a room the script installed changes nothing, `sudo croom-setup` then updates that room, and
`sudo apt remove croom` removes it.

Not in the package: the table screen (`install-kiosk.sh`) and the dashboard (`install-dashboard.sh`), which are still
run from a clone of the repository.

### What was verified of the package

Everything below was run in disposable Docker containers by `.github/scripts/pc_install_check.sh package`, on the file
the workflow built. Nothing was run on a Raspberry Pi or on real PC hardware.

- **Debian 13 and Ubuntu 24.04 (x86-64), the package's whole life.** apt installs it with what it depends on, and with no
  desktop, browser or sound; installing it makes no room and asks systemd nothing; `croom-setup` refuses a system without
  systemd and leaves every file as it was, then installs a single room, which starts on a desktop without a screen and
  answers on port 8080 on its first run; a newer package installed over the running room leaves its release, its units,
  its config and its process as they were; `apt remove` asks systemd to stop and disable the services, deletes them and
  `/opt/croom`, and keeps the settings; the package and `croom-setup` again bring the room back with the config it had;
  `apt purge` leaves none of the folders and files named above.
- **Debian 12 (x86-64).** The package installs (Python 3.11 is its floor), and `croom-setup` refuses the PC as the
  installer does, changing nothing.
- **Debian 12 and 13 on arm64**, the systems Raspberry Pi OS is built from. apt installs the package with what it
  depends on, and `croom-setup --help` runs. A Raspberry Pi's install steps are not run there: a container is not a
  Raspberry Pi, and Debian lacks Raspberry Pi's own packages.

**Not verified:** the package on a Raspberry Pi with Raspberry Pi OS, or on a real PC. `croom-setup` on a Raspberry Pi
is the installer that real rooms were installed with, run from another path: that it is the same file is tested, and
that it behaves the same there is not. systemd really stopping and disabling the services on `apt remove` was not seen
either: in a container `systemctl` is a stand-in that writes down what it was asked.

## Start from the SD card image

A memory card written with Croom's image becomes a room by itself. At its first start it installs the room's software,
restarts, and the TV says where to open the room page. Nobody signs in to run the installer.

**The image has never been started on a Raspberry Pi.** It was built from Raspberry Pi's own image, and what was built
was read back and inspected. Two tries at starting it in an emulator did not reach Raspberry Pi OS
([What was verified of the image](#what-was-verified-of-the-image)). Treat the first card as a trial, and please
[tell us how it went](https://github.com/amirhmoradi/croom.to/issues).

**What it is.** Raspberry Pi OS (64-bit, with the desktop, Debian 13 "trixie") exactly as Raspberry Pi publishes it, with
five files added and nothing changed or removed. It is for a Raspberry Pi 4 (4 GB) or 5, and not for a PC. Raspberry Pi
is a trademark of Raspberry Pi Ltd.

**The room's software is not in the image.** The card installs it at its first start, so that first start needs the
internet and takes the time of an install. How long that is on a Raspberry Pi has not been timed.

**No user and no password is in the image.** Raspberry Pi OS asks for them on the TV at its first start, as it does on
any card.

**Where the file is.** `croom-<version>-for-raspberry-pi-arm64.img.xz`, about 1.5 GB, with its SHA-256 beside it.
Releases that carry it are tagged `v<version>` on GitHub. Until the project has published one, build it from a clone:
`bash image/build-image.sh` writes it to `dist/`. The build needs no root (it writes inside the image file with mtools
and `debugfs`), downloads Raspberry Pi's image (1.4 GB) and checks its SHA-256, and needs about 10 GB of disk. The
workflow `.github/workflows/image.yml` builds and inspects the image on demand, on a tag `v*` and when a change touches
it, keeps it as a workflow artifact, and on a tag attaches it to a draft release that the maintainer publishes. Beside the
file a release carries its Sigstore signature and the image's bill of materials,
`croom-<version>-for-raspberry-pi-arm64.cdx.json`: Raspberry Pi OS's installed packages and the five files added
([Check a release](#check-a-release)).

### Write the card and start the room

1. **Write the image to a card** of 16 GB or more, with any tool that writes an image file to a card (Raspberry Pi
   Imager can). Unpacked, the system is 6.7 GB, and the room's software adds about 1.4 GB (measured on a PC's Debian).
2. **Name the room, if you like.** The card's first partition is named `bootfs` and opens on any computer. In its file
   `croom.txt`, write the name after `name=`, on one line of 80 characters at most: `name=Board room`. Left empty, the
   room is named after the machine. The name can be changed later under **Options**, **Settings**, **Room**.
3. **Put the card in the Raspberry Pi**, with the TV on its HDMI port, a network cable if you have one, and a keyboard
   and a mouse for the first minutes.
4. **Answer Raspberry Pi OS's first-start questions on the TV.** Among them are a user name and a password, and the
   Wi-Fi when there is no cable. The room runs as that user.
5. **Wait.** The TV shows the Raspberry Pi desktop, and nothing about Croom, while the room is installed. Then the Pi
   restarts by itself and the TV shows **Set up this room** with the address of the room page
   ([A room's first run](#a-rooms-first-run)). From there on it is the quick start's room.

Raspberry Pi Imager can also set the user and the Wi-Fi before it writes a card. **Whether it offers that for an image
file you choose yourself, and which user it then leaves, has not been tried.** The first start waits for a user either
way.

**If the TV still shows the desktop after half an hour**, open a terminal on it (or SSH, if you turned it on):

```bash
sudo tail -n 20 /var/log/croom-first-boot.log     # what the first start is doing, or waiting for
sudo systemctl status croom-first-boot            # an install that failed is tried again 5 minutes later
sudo apt install /usr/lib/croom-image/croom_*_all.deb && sudo croom-setup     # or install by hand, from the card
```

A Pi on which the installer was run by hand is left alone by the first start from then on: it finds a room there, marks
itself done, and neither installs nor restarts.

### What the first start does

`croom-first-boot.service` runs `/usr/lib/croom-image/croom-first-boot` at every start until it has finished once
(`/var/lib/croom-image/done` then says so):

1. It waits for the machine's user: the first-start questions must be finished. The room's user is the one the desktop
   signs in at boot.
2. It waits for the internet (`https://github.com` must answer).
3. It installs the croom package from the card (`/usr/lib/croom-image/croom_<version>_all.deb`; everything the package
   depends on is in Raspberry Pi OS already) and runs `croom-setup --user <user>`, with `--name` when `croom.txt` gives
   a name. A name of more than 80 characters is left out, and the log says so.
4. It marks itself done, disables itself and restarts the Pi.

If the installer fails (the network went, a mirror did not answer), the service ends with an error and systemd starts
it again 5 minutes later. `croom-setup` installs the newest `main`, as the script does: the room's version is the day of
the first start, not the day the image was built, and the room is then updated from **Settings**
([Install from the package](#install-from-the-package)).

| In the image | What it is |
|---|---|
| `croom.txt`, on the boot partition | Where the room can be named before the first start. Read once. |
| `/usr/lib/croom-image/croom-first-boot` | The script above. |
| `/usr/lib/croom-image/croom_<version>_all.deb` | The croom package: the installer and `croom-setup`. |
| `/usr/lib/croom-image/IMAGE` | What the image is: its version, its commit, the Raspberry Pi OS image it was built from and that image's SHA-256. |
| `/etc/systemd/system/croom-first-boot.service` | The unit, enabled. Its log is `/var/log/croom-first-boot.log`. |

### What was verified of the image

- **The build, on Raspberry Pi's image of 2026-10-06**, in an unprivileged Docker container, as a user who is not
  root. Every file added was read back from the image and compared, with its owner and mode; the unit is enabled; the
  root file system passes `e2fsck`; the packed image is 1.48 GB, under the 2 GiB that GitHub allows a release's file.
- **The packed file, read back** (`bash image/build-image.sh --inspect FILE`) and compared with Raspberry Pi's image:
  31 blocks of 4096 bytes differ, of 6.7 GB, in the build that was measured; the partition table, `cmdline.txt`, `config.txt`, `user-data`, `meta-data`
  and `network-config` are identical; `croom.txt` is the one new file on the boot partition.
- **The build's own tests** (`tests/unit/image/test_build_image.py`) run it end to end with the real tools, on a small
  image made for the test.
- **The first-start script, against stand-ins** (`tests/unit/image/test_first_boot.py`): the user it waits for and
  picks, in the states read from Raspberry Pi's image; the name it takes from `croom.txt`; the commands it runs, in
  order; that it calls itself done only after the installer has succeeded.
- The unit passes `systemd-analyze verify`.

**Tried, and it did not work: an emulator.** QEMU's Raspberry Pi 4 machine was given the image as its SD card, with the
image's own kernel. The kernel started and found the card's two partitions; the machine then reset again and again
and never reached Raspberry Pi OS. It showed nothing about the first start.

**Not verified:** the image started on a Raspberry Pi 4 or 5. That the unit starts, that the package installs from the
card, that the installer finishes when a service runs it on a freshly started Raspberry Pi OS, and that the TV then
shows the room's address: none of it has been seen. Nor has Raspberry Pi Imager's customisation with this image, or how
long the first start takes.

## Check a release

Each release tagged `v<version>` carries, beside its files, a Sigstore signature for each one and bills of materials in
CycloneDX 1.6 (JSON) that list what each is made of. The door sign's releases, `door-sign-<versionCode>`, carry the same
for the APK. **No release has been signed yet**: the workflows were checked against stand-ins, and the first tag will make
the first real signature ([What was verified of signed releases](#what-was-verified-of-signed-releases)). **A room does
not check signatures yet**: it still installs commits of its branch, as
[Updates from a mirror of your own](#updates-from-a-mirror-of-your-own) says.

| File | What it is |
|---|---|
| `<file>.sigstore.json` | Beside every file below, and beside the package, the image and `app-release.apk`: Sigstore's bundle, which holds the certificate Sigstore's Fulcio issued to the release job's run, the signature, and the entry in Sigstore's public transparency log (Rekor). |
| `croom_<version>_all.cdx.json` | The package: every file it installs, with its SHA-256, and the packages it depends on, by name only (apt chooses their versions on the machine). |
| `croom-<version>-room.cdx.json` | The room's libraries as pip chose them for the tagged commit on the day of the release, on Python 3.11 and 3.13, amd64 and arm64 (each component says where it was found), and the browser Playwright downloads. A room that builds this version later may get newer libraries: its dependencies are version ranges. |
| `croom-dashboard-<version>.cdx.json` | The dashboard's backend and web app libraries, from their lock files, and what is in the image CI built from the tag; that image's ID is in the file. No dashboard image is published, and a build of your own has another ID. |
| `croom-<version>-for-raspberry-pi-arm64.cdx.json` | The SD card image: the packages its dpkg status says are installed, and the five files Croom adds. A package's address takes the system's name (`debian`): the dpkg status does not say whether a package came from Debian's archive or Raspberry Pi's. |
| `croom-<version>.release.json` | The release statement: the repository, the tag, the commit, and the SHA-256 of the room's, the package's and the dashboard's bills of materials. It is written for a room to read before it installs a version, which no room does yet. |
| `door-sign-<versionCode>.cdx.json` | The door sign app: the libraries of its release build, and the people model with its SHA-256. |

**Who signs.** No key signs the Sigstore signatures, and none is kept for them: each is made by a release job of this repository (`package.yml`,
`image.yml` or `door-sign.yml`) running on the tag, with a certificate that Sigstore issues for a few minutes against that
run's GitHub identity. The job waits in the GitHub environment `release` until the project's owner approves the run, and
refuses to sign when that environment asks for no reviewer. Before it attaches anything it verifies each signature twice,
with Sigstore's trusted root of the day and with the one the release's own commit carries
(`src/croom/admin/sigstore-trusted-root.json`, refreshed by a weekly workflow that proposes a new one in an issue), and checks that the certificate names
the repository, the workflow, the tag, the commit, the environment `release` and one of GitHub's own runners. The door
sign's APK is built by the workflow with no key; only its release job, after the approval, signs it with the door sign's
Android key, kept in the `release` environment's secrets and given to that job alone, then keyless. That Android key is
the only key the releases use.

**The door sign's certificate is pinned.** The SHA-256 of the Android key's certificate is a reviewed file of the
repository, `android/door-sign/release-certificate.sha256`. The door sign's release job signs nothing while that file
holds no fingerprint, and signs nothing keyless and attaches nothing when the APK's certificate, as
`apksigner verify --print-certs` prints it, is another one: a change of the `release` environment's secrets alone cannot
change the key a release is signed with. **The owner committed the fingerprint on 2026-12-09**, before the first
`door-sign-*` tag; no door sign release has been made with it yet. The owner took it where the key is:

```bash
keytool -list -v -keystore door-sign-release.jks -alias door-sign | grep 'SHA256:'
```

and put the line it prints in place of the line `PLACEHOLDER-NO-FINGERPRINT-YET` the file shipped with (colons and capitals
may stay), through a pull request. A new key is pinned the same way.

**Check a file** with cosign 3, the version the workflows sign with (whether older versions read these bundles was not
tried). The package, for example:

```bash
cosign verify-blob croom_2.4.0_all.deb --bundle croom_2.4.0_all.deb.sigstore.json \
    --certificate-identity https://github.com/amirhmoradi/croom.to/.github/workflows/package.yml@refs/tags/v2.4.0 \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

The identity names the workflow that signed: `image.yml` for the image and its bill of materials,
`door-sign.yml@refs/tags/door-sign-<versionCode>` for the door sign's files, `package.yml` for every other file. Without a
route to Sigstore, add `--trusted-root sigstore-trusted-root.json`, a copy of `src/croom/admin/sigstore-trusted-root.json` at
the release's tag. To also see that the run waited for the owner, check the certificate's environment and commit with the
repository's own script (it needs Python's `cryptography`):

```bash
python3 .github/scripts/release.py check-cert croom_2.4.0_all.deb.sigstore.json \
    --repository https://github.com/amirhmoradi/croom.to --workflow package.yml --tag v2.4.0 \
    --commit <the tag's commit> --environment release
```

The design, and what comes next (a room that installs signed versions only, a bill of materials a room writes of itself):
`docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md`.

### What was verified of signed releases

- **The scripts' own tests** (`tests/unit/release`): the package's bill of materials from a package the test builds; the
  image's from a small image made for the test (`tests/unit/image/test_build_image.py`, which needs mtools); the joining of
  the CycloneDX tools' lists from small documents of their shape; the check of a certificate against real certificates that
  Sigstore issued to other projects' release runs (one in an environment `release`, one in none, one issued to a Google
  account) and against certificates made for the test; the refusal to sign without a reviewer against GitHub's documented
  answer; the signing script against a stand-in for cosign; the door sign's certificate check against what `keytool` and
  `apksigner` printed for throwaway keys (here, and on a GitHub runner), and against the older shape of `apksigner`'s lines.
- **The door sign's certificate check, in CI**: on each pull request that touches the app, the door sign workflow signs the
  APK with a throwaway key made for the run and checks the real `apksigner`'s output against that key's `keytool`
  fingerprint, and that the pinned file refuses it.
- **The trusted root a release carries**: sigstore-python 4.6.0 verified a real keyless bundle (cosign's own release of
  2026-11-25) against it, in a container with no network.
- **The bills of materials, in CI**: the workflows make them on each pull request that touches them (the room's libraries
  on four platforms, the dashboard's lock files and image, the image's packages, the door sign's libraries).
- **Not verified:** a signature made by a release job, the gate's answer from GitHub, the door sign's Android signing in the
  workflow, and attaching to a draft with immutable releases on: all of these run only on a tag after the owner's approval,
  and the first release will be the first try. No room checks a signature.


## A PC as the room computer

The room computer behind the TV can be an ordinary PC (a mini PC or NUC, x86-64) in place of the Raspberry Pi. The room
software is the same on both. The installer does more on a PC, because a PC installed without a desktop has none of what
Raspberry Pi OS brings: it adds the desktop the TV's browser opens on, and it checks the machine before it changes anything.

**A PC has not been tried in a room yet.** The PC install is verified in containers only ([What was verified, and
how](#what-was-verified-and-how)): nobody has yet seen a PC sign its user in at boot, show the TV page on a real screen or
join a meeting. Treat the first PC room as a trial.

**Supported systems.** Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), 64-bit (x86-64), **installed without a desktop
environment**: in Debian's installer, untick the desktop at Software selection and keep SSH server and standard system
utilities; for Ubuntu, install Ubuntu Server. Any other system, and any other release of these two, is refused. macOS and
Windows are not supported.

```bash
sudo apt-get install -y git                              # as root (su -) where sudo is not installed
git clone https://github.com/amirhmoradi/croom.to.git && cd croom.to
cp deploy/rooms/room-1.yaml ~/room.yaml                  # then replace the values marked REPLACE
sudo bash installer/install.sh --config ~/room.yaml      # or, as root: bash installer/install.sh --user <name> --config /home/<name>/room.yaml
sudo reboot
```

The room runs as the account you made when you installed the system. Run the installer from it with `sudo`, or as root with
`--user NAME`: Debian installs no `sudo` when root is given a password. After the reboot the room page is at
`http://<device>:8080/`, and everything else is under **Options**, then **Settings**, as on a Raspberry Pi.

### What the installer does on a PC

In this order, so that an install that stops half way has enabled nothing:

1. **It checks the PC, and changes nothing on one it cannot set up.** The system must be Debian 13 or Ubuntu 24.04 LTS
   ("On a PC, Croom is installed on Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), 64-bit"); systemd must be running it;
   it must not already start a desktop of its own, such as GNOME's or KDE's ("This PC already starts a desktop of its own");
   and every package the room needs must be installable, which it asks of apt without installing any
   (`apt-get install --simulate`; on Ubuntu several come from the universe component). Each refusal ends with "Nothing was
   changed."
2. **It fetches the room's software.** The system packages (Python and what compiles `evdev`;
   LightDM, labwc, Xwayland, kanshi and `wlr-randr`; PipeWire with its PulseAudio server, WirePlumber and `pw-dump`;
   `v4l-utils`), without the packages apt only recommends; the room software as a release in `/opt/croom/releases`; the
   meeting browser in `/opt/croom/browsers`, and the libraries and fonts that browser needs (`playwright install-deps chromium`); the room's config and keys. If this
   step stops (the network, a mirror), nothing was enabled and the PC starts as it did before: run the installer again.
3. **Only then it sets the PC up to start the room.** The room's user joins the groups for the camera, the sound, the
   virtual mouse and the GPU (`video`, `audio`, `input`, `render` and `dialout`, those the system has); the virtual mouse
   gets its udev rule and the `uinput` module; LightDM signs the room's user in at boot
   (`/etc/lightdm/lightdm.conf.d/50-croom.conf`) straight into labwc, whose autostart starts kanshi (the TV at 1920x1080,
   60 Hz), parks the pointer and then starts the watch that has kanshi put that mode back after the TV is switched off and on
   (`croom.tv.keep_screen_mode`, as on a Raspberry Pi), with a US keyboard layout for typing on the TV; the journal is kept
   across restarts; and `croom.service` and `croom-admin.service` are written and enabled, the same units as on a Raspberry Pi.

Running the installer again is safe at any point, and is also how a PC is updated by hand.

### What differs from a Raspberry Pi

| | On a Raspberry Pi | On a PC |
|---|---|---|
| The desktop | Raspberry Pi OS's own, as the installer finds it | A bare labwc that the installer sets up: no panel, no file manager, no desktop icons. LightDM signs the room's user in. |
| Laptop switch | A relay on the GPIO header presses the USB switch | **Not available**: a PC has no such header. **Settings**, then **Laptop switch** says "This room computer is not a Raspberry Pi, so it has no GPIO header for the laptop switch's relay", with no fields and no **Test the switch**. |
| Start Croom desktop icon | On the desktop, over VNC | None, and no `/etc/sudoers.d/croom`: if the service ever stops, `sudo systemctl start croom` over SSH. |
| VNC | Raspberry Pi OS's own, where you turned it on | Not set up. Sign the room in to Google from the table (**Settings**, **Meetings**, **Sign in to Google**). |
| Keys from a USB stick | The desktop mounts the stick | A bare desktop mounts no stick by itself, so **From USB stick** finds none: use **Upload** from a laptop. |
| **Settings**, then **Network** | NetworkManager | A PC installed without a desktop sets its network up another way (`/etc/network/interfaces` on Debian, netplan on Ubuntu Server), and the installer leaves that alone. The TV Pi's card then says "This TV Pi has no NetworkManager: its network is set up another way, and cannot be shown or changed here". With NetworkManager installed and managing the interface, the page uses it as on a Pi. |
| The system's keyboard layout | Set to US (`/etc/default/keyboard`) | Left as you set it; only labwc's layout, which the TV's browser gets, is US. |
| Chromium from the system | Installed | Not installed (on Ubuntu it is a snap). The meeting browser is Playwright's own Chromium on both. |
| Ubuntu only | | `/etc/apparmor.d/croom-chromium` lets the meeting browser make the user namespace its sandbox needs, which Ubuntu 24.04 refuses without a profile; **Sign in to Google** opens the browser with that sandbox. |
| The Qt touch UI (`--enable-ui`) | The first prototype's, untested | Refused: its packages are not installed. |
| Software updates from **Settings** | The release, and the meeting browser with it | The same. The system libraries a newer meeting browser may come to need are installed only by the installer (`playwright install-deps chromium`): if the TV stays blank after an update, run the installer again. |

The screens call the room computer the **TV Pi**, its mouse the **Room Pi mouse** and a table screen the **Touch Pi**,
whatever the computers are: those are names on the page, not checks of the hardware.

### The table screen on a PC

`sudo bash installer/install-kiosk.sh --url http://<device>:8080/` sets a PC up as the table screen too, on **Debian 13
only**: it makes the same checks first, then installs LightDM, labwc and Chromium, signs the user in at boot
(`/etc/lightdm/lightdm.conf.d/50-croom-kiosk.conf`) and opens the room page full screen from labwc's autostart; reboot once.
There is no Room controls icon on a PC, because a bare labwc has no desktop icons: if the browser is ever closed, a
reboot opens it again. Ubuntu is refused, because its Chromium is a snap, which this setup was not made for.

The kiosk runs Chromium at 1.5 times scale, chosen for the table Pi's 1920 by 1200 panel, where the page lays out at 1280
by 800. There is no setting for it yet: on a touch screen of another size the page may not fit (a 1920 by 1080 screen lays
it out at 1280 by 720).

### What was verified, and how

Everything below was run in disposable Docker containers of `debian:trixie` and `ubuntu:24.04` (x86-64), by
`.github/scripts/pc_install_check.sh`, which CI runs at every change (the room computer on both systems, the table
screen on Debian 13). Nothing was run on real PC hardware.

- The installer refuses a system without systemd, another release (Debian 12) and a PC with a display manager of its
  own, and leaves every file as it was.
- On Debian 13 (Python 3.13) and Ubuntu 24.04 (Python 3.12) the packages resolve and install, the room software installs
  as a release, the files land where the system reads them, the units pass `systemd-analyze verify`, and LightDM reads the
  sign-in it was given (`lightdm --show-config`).
- `croom --help`, `--check-zoom`, `--check-calendar` and `--check-laptop` answer in words, every module imports, the root
  helper's own check passes and it listens on its socket, the Google TV library is installed with the room software, and
  the meeting browser starts as the room's user.
- With labwc run without a screen (wlroots' headless backend), the desktop's autostart runs, the agent started with
  `croom.service`'s own command line finds the X display, the room page, the door sign and the TV page answer on port 8080,
  and the TV's browser opens in kiosk mode on that desktop. The watch that keeps the TV's mode runs there and reads the real
  `wlr-randr`: the headless output lists one mode, 1280x720 with no refresh rate, so the watch names it once as offering no
  1920x1080 mode at 60 Hz and kanshi is not signalled.
- On Ubuntu, the AppArmor profile is accepted by Ubuntu's own parser.
- A second run of the installer finishes and keeps two releases.
- A third run with `--no-service` finishes, asks systemd nothing about the room's services, leaves the units of the first
  run as they were, and ends with the units' own commands for starting the room by hand.
- For the table screen on Debian 13: the same refusals, the install, the agent's unit and its start on the system's Python,
  and Chromium opening the room page in kiosk mode on the headless desktop (without Chromium's sandbox there, which a
  container cannot make; on Ubuntu, that the setup is refused).

What a container cannot show, and so is **not verified**: LightDM signing the user in at boot and systemd starting the
units (a container has no systemd of its own: `systemctl`, `udevadm` and `modprobe` were stand-ins that wrote down what they
were asked); the picture on a real TV and kanshi's 1920x1080 at 60 Hz there, and the watch putting it back after the TV is
switched off and on; a real camera, microphone and speaker, and sound over HDMI; the virtual mouse and keyboard, which
need `/dev/uinput`; a real Zoom or Google Meet call and **Sign in to Google**; a software update from **Settings**; and what the PC does after a power cut or when it sleeps (the installer
changes no power setting: set the PC's firmware to start when power returns).

## Read a Microsoft 365 room calendar

A room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar, and book in it. It asks Microsoft Graph
as an application of its own (the client credentials grant, with no user signed in): the room mailbox's calendar for the week,
every occurrence of a recurring meeting, checked every 15 seconds like a Google calendar.

**What a Microsoft 365 room does, and does not.** It shows the room mailbox's bookings on the room page, the door sign and the TV,
and **Join now** joins a booking that has a Zoom or Google Meet link, or a link on one of the room's Jitsi Meet, BigBlueButton, La
Suite Meet, Nextcloud Talk or Element Call servers ([Join Jitsi Meet on a server of your own](#join-jitsi-meet-on-a-server-of-your-own)).
When the room joins Teams, the Teams meeting Outlook attaches is joined too, after any of those: one of their links typed into the
invitation wins over it
([Join Microsoft Teams through Azure Communication Services](#join-microsoft-teams-through-azure-communication-services)). A
booking that has only a Webex link, or only a Teams link in a room that does not join Teams, is shown as a booking and is not
offered to join.

**Booking is by permission.** A room whose application may only read the room mailbox reads it and does not book in it: the room
page and the door sign say "Book this room in Outlook: booking here is not set up." under today's bookings, show no booking
buttons, and people book the room in Outlook. While Microsoft cannot be reached such a room keeps the last bookings it read and
says "Calendar offline since" with the time; it keeps them in memory only, so one that restarts while Microsoft is out of reach
has no bookings to show until it answers. A room whose application may also write to the room mailbox has **Use now**, **Book
room**, **Cancel**, **End now**, the booking Laptop mode makes and the release of a booking nobody came to, as a Google room
does: [step 5](#5-book-the-room-from-its-screens-optional).

**This is verified against a stand-in for Microsoft Graph only, never against a real tenant**, the reading and the booking alike.
The tests answer the room with the shapes Microsoft documents; nobody has yet run a room against Microsoft 365. Run **Check**,
then **Calendar** after setting a room up, read the first days' bookings against Outlook, and look in Outlook for the first
bookings made at the room.

### 1. Register the application (Microsoft Entra admin center)

Microsoft's own steps, with the portal's current labels, are in
[Register an application](https://learn.microsoft.com/entra/identity-platform/quickstart-register-app). In short:

1. **Identity**, then **Applications**, then **App registrations**, then **New registration**. Name it (for example "Croom rooms"),
   choose **Accounts in this organizational directory only** (one tenant), leave the redirect URI empty, and **Register**.
2. On the app's **Overview**, copy the **Application (client) ID** and the **Directory (tenant) ID**.
3. **Certificates & secrets**, then **New client secret**. Copy the secret's **Value** at once: it is shown only then. (The
   **Secret ID** beside it is not the secret; Settings refuses it.) A secret expires on the date chosen here, and the calendar
   stops being read that day: the journal and the check then name Microsoft's refusal, `AADSTS7000222`, "the client secret has
   expired". Make a new one and save it in Settings before then.
4. Do **not** add the Microsoft Graph application permission `Calendars.Read` under **API permissions** (nor `Calendars.ReadWrite`,
   for a room that books). Granted there, it lets the application read, or change, every mailbox's calendar in the organization.
   The permission is given for the room mailboxes only, in the next step.

### 2. Let the application read the room mailboxes, and no others (Exchange Online PowerShell)

Microsoft's way to give an application a Graph permission on some mailboxes only is
[RBAC for Applications in Exchange Online](https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac), which
replaces application access policies. It takes a member of the **Organization Management** role group (in Entra, the Exchange
Administrator role). After `Connect-ExchangeOnline`:

```powershell
# The application as Exchange knows it. Both IDs are from Entra's Enterprise applications page (not from App registrations,
# whose Object ID is a different one).
New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName "Croom rooms"

# Mark the room mailboxes Croom reads, and make a scope of them.
Set-Mailbox -Identity room1@example.com -CustomAttribute1 "CroomRoom"
New-ManagementScope -Name "Croom rooms" -RecipientRestrictionFilter "CustomAttribute1 -eq 'CroomRoom'"

# Read-only access to the calendars of those mailboxes.
New-ManagementRoleAssignment -App <Application ID> -Role "Application Calendars.Read" -CustomResourceScope "Croom rooms"

# Prove it: InScope is True for a room, and False for anybody else's mailbox.
Test-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com
Test-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com
```

The role is `Application Calendars.Read`: the room needs each booking's invitation text to find its Zoom or Meet link and passcode,
which the narrower `Calendars.ReadBasic` leaves out, and with this role alone it never writes (a room that is to be booked from
its screens is given one more role, in step 5). Microsoft says a change to an application's permissions
can take from 30 minutes to 2 hours to apply. A grant made here adds to any made in Entra, so the scope holds only while the
application has no `Calendars.Read` there (step 1.4). An organization that still uses an application access policy
(`New-ApplicationAccessPolicy`) to restrict a `Calendars.Read` granted in Entra can keep it: the room asks Graph the same way.

### 3. Keep the invitation in the room's calendar (Exchange Online PowerShell)

A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The
room then shows "Alex" for every meeting Alex books and finds no Zoom or Meet link to join. To keep both:

```powershell
Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false
```

Private meetings: a room mailbox clears the private mark of an invitation unless `-RemovePrivateProperty $false` is set. A booking
that still carries the mark is shown as "Private meeting" on the room's screens.

### 4. Put the values on the room (Settings, then Calendar)

On the table screen, or from a laptop's browser at `http://<device>:8080/` (easier for pasting): **Options**, then **Settings**,
then **Calendar**.

| Setting | What goes in it |
|---|---|
| **Calendar** | **Microsoft 365**. The page then shows the Microsoft 365 settings in place of Google's. |
| **Directory (tenant) ID** | From the app registration's Overview (`calendar.microsoft_tenant_id`). The tenant's own ID or domain: `common` is refused. |
| **Application (client) ID** | From the same page (`calendar.microsoft_client_id`). |
| **Room mailbox** | The room mailbox's address, such as `room1@example.com` (`calendar.microsoft_room_mailbox`). |
| **Client secret** | **Type the secret** (paste the secret's Value), or **Upload** or **From USB stick** a file that holds `{"client_secret": "the Value"}`. It is saved as `/etc/croom/microsoft-credentials.json`, readable by the room's user only (mode 600), and `calendar.microsoft_credentials_path` is pointed at it. The secret is never written to `config.yaml`, never logged, and never shown again: the page says "Client secret, saved <date>". |

**Save**, then **Restart now**. Then **Check**, then **Calendar** (or `croom --check-calendar -c /etc/croom/config.yaml`): it signs
in, names the room mailbox, lists the next seven days' bookings with the link each has ("Teams link (the room does not join
Teams)" for a Teams meeting in a room that does not join Teams) and ends with whether the room's screens book: "Bookings: the application may only read this room
mailbox, so the door sign and the room page do not book it" and what to grant, or "Bookings: the door sign and the room page can
book this calendar." (step 5). It exits 0 when the calendar is read; a room that only reads is not a failure. When the calendar is
not read, it says why: the tenant, the client ID or the secret refused (with Microsoft's `AADSTS` code), or "Room mailbox … not
found or not open to this application", which is step 2.

By hand, the same in `/etc/croom/config.yaml`:

```yaml
calendar:
  providers: [microsoft]
  microsoft_tenant_id: 0a1b2c3d-0000-0000-0000-000000000000
  microsoft_client_id: 9f8e7d6c-0000-0000-0000-000000000000
  microsoft_room_mailbox: room1@example.com
  microsoft_credentials_path: /etc/croom/microsoft-credentials.json
```

The room sends its token to `graph.microsoft.com` only, asks for a new one five minutes before the old one runs out or when Graph
refuses it, and waits as long as Graph asks when Graph is busy (HTTP 429 with `Retry-After`). National clouds (US Government,
China) have other addresses and are not supported.

### 5. Book the room from its screens (optional)

A Microsoft 365 room books when its application may write to the room mailbox, and only then. There is no setting to turn on: the
permission is the switch. In Exchange Online PowerShell, with the scope made in step 2:

```powershell
# Create, change and delete events in the calendars of the room mailboxes, and of no others.
New-ManagementRoleAssignment -App <Application ID> -Role "Application Calendars.ReadWrite" -CustomResourceScope "Croom rooms"
```

The role is `Application Calendars.ReadWrite`, which is what Microsoft Graph asks for to create, change and delete an event. It
covers reading too, so the read role of step 2 may stay or be removed. As in step 1.4, do not grant `Calendars.ReadWrite` in
Entra: there it would let the application change every calendar in the organization.

**How the room finds out.** It cannot read its permission, so it tries: a quarter hour named "Croom booking check" on January 1,
2000, written to the room mailbox's calendar and deleted at once, out of sight of any week anyone looks at. With the read role
alone Microsoft answers HTTP 403 and nothing is written. The room tries when it first reads the calendar and then every 10
minutes while it does not book, so a room starts booking by itself once the grant applies (Microsoft says 30 minutes to 2 hours),
with no restart: **Use now** and **Book room** appear on the room page and the door sign. The journal says which of the two the
room is, once. The room writes down that it may book (`microsoft/can-book.json` in its data directory, for this mailbox and this
application), so it does not write the proof again at each start, and a room that restarts while Microsoft is out of reach keeps
its day and its own bookings (`microsoft/bookings.json`, `calendar-cache.json` and `ended-early.json`, apart from a Google
room's files).

**What it writes.** Each booking is an event in the room mailbox's own calendar: the name typed at the screen as its subject, no
guests (so nobody is mailed), "Booked on the <room> door sign" or "Started on the <room> room page" as its text, and its times in
UTC (Outlook shows them in each person's own time zone; the booking hours are the room computer's clock). The room marks its own
bookings with Graph's `transactionId`, set to `croom-` and the room's id for the booking: that is how the room knows a booking
made at its screens from one made in Outlook (**Cancel** is for its own alone), also after its card was replaced, and how a
booking whose answer was lost on the way is found instead of being made twice. The room never writes an all-day or a recurring
booking.

**End now on a meeting people booked in Outlook** changes one thing in the room's own copy of it: it is shown as **Free**
(`showAs`). The room page, the door sign and the TV show the meeting ended at that minute, and Outlook's scheduling shows the
room free for the rest of its time. Nothing is deleted or declined and nobody is mailed, so a tap made by mistake is undone in
Outlook by showing the meeting as Busy again. **End now** on the room's own booking moves its end to the minute.

**When Microsoft does not take a write.**

| What happens | What the person at the screen sees | What the room does |
|---|---|---|
| Microsoft is busy for a few seconds (HTTP 429, or 503 at a change of a booking, with a `Retry-After` of 10 seconds or less) | A short wait, then the booking as usual | Waits as asked and sends it. |
| Microsoft is busy for longer, out of reach, or silent for 10 seconds; or answers 503 to a new booking | The booking, with "Outlook can't be reached right now; the room will send it when it can.", and "Not in Outlook yet" on it in the list | Keeps the booking and sends it at a later check, not before the time Microsoft named. After a 503 the booking may have been made, so the room looks for it before it sends it again. |
| Someone booked that time in Outlook a moment ago | "That time was just booked in Outlook: " and the meeting's name | Books nothing. |
| The permission to write has been taken away (HTTP 403) | "The room may no longer change its Microsoft 365 calendar: book, end and cancel in Outlook" | Goes back to reading only at once: the booking buttons go, what the room had not yet sent is dropped (the journal says how many), and the proof is tried again every 10 minutes. |

Unlike a Google room, which keeps a booking its calendar refuses and waits, a Microsoft 365 room does not: its calendar may be
meant to be read only, and a booking that exists only on the door would be booked over in Outlook.

**Not yet tried on a real tenant.** The writes are tested against the same stand-in as the reads, in the shapes Microsoft
documents for the three calls (create, update and delete an event). Still to be seen for real: that a room mailbox takes a
booking from an application scoped this way, and leaves one with no guests alone; that the `transactionId` comes back with the
calendar and survives an edit in Outlook; and that showing the room's copy of a meeting as Free frees the room for Outlook's
scheduling and mails nobody. Make a booking at the room and look at it in Outlook before relying on it.

## Read a calendar on your own server (CalDAV)

A room can read its bookings from a calendar on your organization's own server, in place of Google Calendar or Microsoft 365, and
book in it from the door sign and the room page. Nextcloud, Radicale and other servers serve calendars over
CalDAV, the standard way to read and write a calendar on a server (RFC 4791). The room talks to that server and to nobody else for
its calendar: the week from an hour back, every occurrence of a recurring meeting, checked every 15 seconds like the other calendars.

**What a CalDAV room does.** It shows the calendar's bookings on the room page, the door sign and the TV; **Join now** joins a
booking with a Zoom or Google Meet link, or a link on one of the room's Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or
Element Call servers, and a Teams link when the room joins Teams. The link is looked for in the booking's conference properties (`CONFERENCE`, `X-GOOGLE-CONFERENCE`,
`X-MICROSOFT-SKYPETEAMSMEETINGURL`), its `URL`, its location and its description, and a Zoom passcode in the location and the
description. A booking marked private (`CLASS:PRIVATE` or `CONFIDENTIAL`) is shown as "Private meeting". **Use now**, **Book room**,
**Cancel**, **End now**, the booking Laptop mode makes and the release of a booking nobody came to work as for a Google room.

**This is tested against a stand-in CalDAV server and tried by hand against Radicale and Nextcloud in containers, not in a real
room.** SOGo, Baïkal, Open-Xchange and Zimbra are not tried. Run **Check**, then **Calendar** after setting a room up, and look in
your calendar for the first bookings made at the room.

### 1. Give the room an account and a calendar

Make an account for the room on the server (on Nextcloud, a user such as `room1`), and in it the room's calendar, or share the room's
calendar with that account **with editing** (the room writes its bookings to it). On Nextcloud, sign in as the room's account and make
an **app password** (**Settings**, **Security**, **Devices & sessions**, **Create new app password**): the room uses it in place of
the account's password, it can be revoked on its own, and two-factor sign-in can stay on for the account.

### 2. Put the values on the room (Settings, then Calendar)

| Setting | What goes in it |
|---|---|
| **Calendar** | **Your own server (CalDAV)**. The page then shows the CalDAV settings in place of the others. |
| **Calendar address** | The calendar's own address (on Nextcloud, the calendar's **Copy private link**, such as `https://cloud.example.org/remote.php/dav/calendars/room1/personal/`), or the server's address (`https://cloud.example.org`): the room then finds the account's calendar itself, through `/.well-known/caldav`, the account and its calendar home. A calendar the account may only read (Nextcloud's "Contact birthdays") is passed over; when the account has more than one other calendar of events, the room does not guess: the check names them with their addresses, and the one meant goes here. It must be `https://` (`calendar.caldav_url`). |
| **User name** | The room's account on the server (`calendar.caldav_username`). |
| **Password** | **Type the password** (the app password), or **Upload** or **From USB stick** a file that holds `{"password": "…"}`. It is saved as `/etc/croom/caldav-credentials.json`, readable by the room's user only (mode 600), and `calendar.caldav_credentials_path` is pointed at it. It is never written to `config.yaml`, never logged, and never shown again: the page says "Password, saved <date>". |

**Save**, then **Restart now**. Then **Check**, then **Calendar** (or `croom --check-calendar -c /etc/croom/config.yaml`): it signs
in, names the calendar it found and its address, lists the next seven days' bookings with the link each has, and ends with
"Bookings: the door sign and the room page can book this calendar." When it cannot, it says why: "The calendar server refused the
user name or the password", "The calendar server's certificate is not trusted by this device", an address that is not a CalDAV
server's, several calendars to choose from, or that the account may only read the calendar.

By hand, the same in `/etc/croom/config.yaml`:

```yaml
calendar:
  providers: [caldav]
  caldav_url: https://cloud.example.org/remote.php/dav/calendars/room1/personal/
  caldav_username: room1
  caldav_credentials_path: /etc/croom/caldav-credentials.json
```

**TLS, always.** The room speaks to the server over `https://` only, since the password goes with every request, and checks the
server's certificate against the room computer's own list of authorities. A server with a certificate from your organization's own
authority is reached once that authority is added to the room computer (`/usr/local/share/ca-certificates/`, then
`sudo update-ca-certificates`); nothing in Settings turns the check off. A redirect to another server is not followed: the password
is sent to the server named in **Calendar address** and no other.

### 3. What the room reads and writes

**Reading.** The room asks the calendar for the week's events (a `REPORT` with a time range) and asks the server to expand recurring
events into their occurrences. A server that does not is expanded on the room computer, for the rules people make (daily, weekly,
monthly and yearly, with an interval, a count or an end date, weekdays such as "the second Tuesday", days of the month, months,
dates left out, dates added, and occurrences changed or cancelled one by one); a rule with any other part shows its first occurrence
only, and the journal says once that the server should expand it. Times are read in their own time zone: a zone's name
(`Europe/Paris`), a longer name that ends with one, or the zone the calendar itself describes (`VTIMEZONE`), as Outlook writes its
own names; a weekly 9:00 meeting stays at 9:00 when the clocks change. A booking whose zone is none of those is left out, with one
line in the journal that holds none of its text. A booking that is cancelled, or that the room's account declined, is not shown.

**Writing.** Each booking made at the room is one event of its own in the calendar, `croom-<id>.ics`, with the name typed at the
screen, no guests (so the server invites nobody), "Booked on the <room> door sign" or "Started on the <room> room page" as its
description, its times in UTC, and the room's id in `X-CROOM-BOOKING`: that is how the room knows its own bookings (**Cancel** is
for those alone). It is written only where nothing is yet (`If-None-Match`), so a booking whose answer was lost on the way is
found by its name and never made twice. **End now** on the room's own booking moves its end to the minute; on a meeting booked
elsewhere it marks the meeting, or that one occurrence of it, free (`TRANSP:TRANSPARENT`): the room page, the door sign and the TV
show it ended, the server's free/busy shows the room free, and nothing is deleted, no time is changed and nobody's answer is
changed, so nobody is sent anything. Each change is written only if nobody changed the event since the room read it (`If-Match`);
when somebody did, the room reads it again and writes again, and after three tries waits for the next check. A server that sends
no `ETag` for an event gets no change to it from the room, since a change written blindly could undo one made elsewhere: the change
waits, and the journal says why. The room keeps its
bookings, its last calendar and the meetings it ended in `caldav/` under its data directory, apart from a Google or a Microsoft 365
room's.

**When the server does not take a booking.** Out of reach, or silent for 10 seconds: the booking is kept on the room and sent at a
later check, and the person sees "The calendar can't be reached right now; the room will send it when it can." and "Not in the
calendar yet" on the booking. Someone booked that time a moment ago: "That time was just booked in the calendar: " and the meeting's
name, and nothing is kept. The account may only read the calendar (HTTP 403): the booking is kept and waits, and the room page
says "The room's calendar does not take bookings from Croom: give the room's account write access to it. Bookings made here are
kept and sent when it does."

### What was tried, and how

The tests run the real provider, the real bookings and the real calendar service against a stand-in CalDAV server over TLS
(`tests/unit/calendar/test_caldav_provider.py`, `test_caldav_bookings.py`, a link on each platform's servers in
`test_caldav_server_lists.py`, and the iCalendar reader in `test_ical.py`). By hand, on
a development machine, against two servers in containers:

- **Radicale** 3.9.3 (`tomsquest/docker-radicale`, with Radicale's own TLS and a certificate made for the trial).
- **Nextcloud** 35.0.3 (`nextcloud:apache`, behind nginx for TLS, with an app password): found through `/.well-known/caldav`, its
  own calendar chosen over the "Contact birthdays" calendar every Nextcloud account has, which it may only read.

On both: the calendar found from the server's address and from its own; a weekly series on Paris time expanded by the server and
read at 9:00; a Zoom link and its passcode; a booking written, written again without a second copy, found, moved, read back as the
room's own and cancelled; **Use now** through the calendar service and the check command; End now on a meeting booked elsewhere
and on one occurrence of a series; the check's quarter hour; a wrong password and an untrusted certificate refused in the words
above. Not seen on a real server: the room's own expansion of a series (both servers expand them) and a change made by somebody
else at the same moment (tested against the stand-in only).

Not tried: SOGo, Baïkal, Open-Xchange, Zimbra; a room in use for days; a server behind a proxy that rewrites addresses in its
answers; an organization's authority in a Raspberry Pi's list.

## Join Jitsi Meet on a server of your own

A Zoom call runs on Zoom's servers, and a Google Meet call on Google's. [Jitsi Meet](https://jitsi.org/jitsi-meet/) is free
software that an organization can run on a server of its own, and a room can join a meeting there: from **Join now**, when a
booking's link is on one of the room's Jitsi Meet servers, and from a link typed at the table. The call then runs on the server
you named.

**Where this stands:** it is tested against a stand-in for a Jitsi Meet server, and was tried against a self-hosted server in
containers on a development machine. It has never run in a real room, with a camera, a microphone and a TV.
[What was verified of Jitsi Meet, and how](#what-was-verified-of-jitsi-meet-and-how) says exactly what.

### Name the server

On the room page: **Options**, **Settings**, the PIN, then **Meetings**.

1. Under **Platforms**, turn on **Jitsi Meet**.
2. Under **Jitsi Meet servers**, type the server's name, one a line: `meet.example.org`, or `meet.example.org:8443` for a server
   on a port of its own. No `https://`, and no meeting's name.
3. **Save**, and restart the room software when the page says so.

In `config.yaml` that is:

```yaml
meeting:
  platforms: [zoom, google_meet, jitsi]
  jitsi_domains: [meet.example.org]
```

A self-hosted server has any name, so nothing in a link's shape says "Jitsi Meet". **A link is a Jitsi meeting only when its host
is on this list**, and the match is exact: `sub.meet.example.org` is another server, and so is a listed name that appears in a
link's path, in its query or before an `@`. The list is empty until someone names a server. A link to a host that is not on it
is never opened: a booking that has one is shown as a booking with no **Join now**, and a typed one is answered "Unsupported
meeting link". An entry that is not a server's name is left out, with a line in the journal.

`meet.jit.si`, Jitsi's own public service, is on the list only if you type it, and it is not a server of yours: it asks the first
person in a meeting to sign in with a Google, GitHub or Facebook account, and its interface says of a call embedded in another
page, as the room's is, that embedding "is only meant for demo purposes" and that the call disconnects after some minutes.
Nothing was tried against it.

### The link, in a booking and at the table

A meeting's link is the server and the meeting's name, `https://meet.example.org/WeeklyReview` (or a tenant and a name,
`https://meet.example.org/sales/WeeklyReview`). The room reads nothing else of it: a link's query and its fragment are dropped,
because Jitsi takes settings (`#config.…`) and a token (`?jwt=…`) from them, and the room joins with its own settings, as
itself. A link written with `http://` is joined over `https`.

In a booking, the link is read from the location and the description. In Google Calendar a Jitsi link typed into an event wins
over the Meet link Workspace attaches by itself, as a Zoom link does; in a Microsoft 365 booking it is joinable, as Zoom's and
Meet's are. At the table, type or paste the whole link into the box on the idle screen (there is no short form, as a Zoom
meeting ID is).

The room joins as the room: its name in the meeting is the room's name, or **Name in meetings** (Settings, Meetings) when that is
set, and its camera and microphone start as **Camera on at join** and **Microphone on at join** say. Jitsi's own page before a meeting, where a person presses **Join meeting**, is turned
off, because nobody is at the TV.

- **A password.** A Jitsi link carries none. When the meeting has one, the join ends with "Jitsi needs the meeting password",
  and the "Couldn't join" card puts the link back with the **Passcode** field and **Join again**. A wrong one brings the same
  card, saying so. A password is one line of up to 64 characters, and is never read from an invitation's text.
- **A lobby.** The room knocks by itself, with its name, and the table says "Waiting for the host to let the room in." for up to
  five minutes. A moderator's refusal ends the join with "The meeting's moderator did not let the room in". A server whose
  guests wait for a moderator to start the meeting is the same wait.
- **Not let in, for any reason:** the table says why in plain words, the meeting's frame is taken out and the TV goes back to
  its screensaver. The room is never left knocking at a meeting with nobody at the TV to see it.

### In the meeting

The room's page talks to Jitsi through Jitsi's own interface for pages that embed it (the IFrame API): each control is one of
its commands, and what the table shows afterwards is what Jitsi's event or its own answer said, never what was asked. A command
that brings no confirmation within five seconds is said as a refusal ("Jitsi did not unmute the microphone (a moderator may
have to allow it)"), and a control whose command the server's version of Jitsi Meet does not have is not drawn.

| The table | In a Jitsi Meet meeting |
|---|---|
| **Mute**, **Turn camera off**, **Raise hand** | As on the other platforms. A moderator's mute of the room shows on the table within a second or two. |
| **Gallery view**, **Speaker view** | Jitsi's tile view, on and off. |
| **Participants** | Jitsi's own list: names, **Muted**, **Video off**, **Hand raised**, and **Host** for a moderator. |
| **Chat** | Read, and send a message. |
| **Host**, while the room is a moderator | **Mute all**; **Mute** and **Remove** on a person's row. Jitsi's moderator is shown as the host. On a server with no sign-in the first to enter a meeting is usually its moderator. |
| Under the meeting's title | "This meeting is being recorded." and "This meeting is being transcribed.", from Jitsi's own events. |
| **Magnify**, **TV**, **Touchpad**, the volume, the camera's presets and nudges | The room's own, as ever. |
| **Leave** | Hangs up, and the frame is taken out whether Jitsi confirms or not. |

Not offered, because Jitsi's interface gives no way: **Reactions**; **Captions** (nothing says whether the server has a
transcriber); **Hide self view**; **Pin**; the lobby's list with **Admit** (Jitsi says when someone knocks, never that they went
away, so the list could not be kept true: the knock shows on the TV as Jitsi's own notice, and the **Touchpad** answers it);
**Start recording**, **Lock meeting** and **End meeting for everyone**; and Jitsi's own dialogs, which it draws inside its frame
where the room's page cannot read them. The room does not share its screen.

The camera's live picture on the table does not show during a Jitsi meeting, and **Frame people** and Auto framing have no
picture to work from then: the room takes that picture from the call's own page, and Jitsi opens the camera inside its frame,
where the room does not look yet. The presets and the nudges move the camera as ever.

A connection Jitsi loses for good ends the meeting on the room's side: the frame is taken out, the table says "Jitsi Meet on
meet.example.org lost the meeting", and **Join again** is one tap. The room does not sit behind a page that is trying again.

### A server that asks for a token

A Jitsi Meet server can be set to let only its own people start or join meetings, with a JSON Web Token. The room then holds a
key, kept like its other keys: a file that names the one server it is for and holds either the application's ID and secret, or
a token made elsewhere (`deploy/rooms/jitsi-credentials.example.json`).

```json
{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}
```

**Settings**, then **Meetings**, then **Jitsi server key**: **Upload** the file from a laptop, or **From USB stick**. The root
helper checks it and saves it as `/etc/croom/jitsi-credentials.json`, for the room's user only (mode 600), and the config's
`meeting.jitsi_credentials_path` points at it. It is never in `config.yaml`, never logged and never read back: the page shows
"Application croom on meet.example.org" and the date.

- With the ID and the secret, **the room signs a token for each join**: for that meeting only, good for three hours, carrying
  the room's name in the meeting (HS256; `iss` and `aud` are the application's ID, `sub` is `*`, `room` is the meeting's name). Add
  `"audience"` or `"sub"` to the file when the server accepts others.
- With `{"domain": "meet.example.org", "token": "…"}` the token is sent as it is. This is for a server that checks tokens
  against a public key, where the room cannot sign.
- **The key goes to the server it names and to no other.** A join on any other listed server is made as a guest. One key file,
  so one secured server.
- Without a key such a server answers "The Jitsi server meet.example.org asks for a sign-in: add the server's key in Settings,
  Meetings", and with a key it refuses, "The Jitsi server meet.example.org did not accept the room's key: check the key in
  Settings, Meetings".

### What the room's page may load

The page is the room's own, served on the loopback address (`127.0.0.1`) to the room's own browser and to nobody else. It is
served for one server, and only for one on the room's list. Its content security policy lets it load a script and a frame from
`https://<that server>` and from nowhere else, and its permissions policy hands the camera, the microphone, the speakers,
full screen and autoplay to that server's origin and to no other; it does not hand over the screen. So a mistake elsewhere in
the room software could still not make the page load another server's script. The join's parameters, which may hold the token
and the password, are handed to the page once and never cached, and the page asks the server to make no requests to third
parties.

What this does not cover: the meeting page inside the frame is the server's, under the server's own rules. What it loads, and
where the call's sound and picture travel, are decided by whoever runs that server, which is the point of naming it.

### What was verified of Jitsi Meet, and how

- **Against a stand-in**, at every change (`tests/unit/meeting/jitsi_stub.py`): a script served in the place of the server's
  `external_api.js`, with the commands, events and functions Jitsi's handbook documents. The real page, the real loopback site
  and the real provider run against it in a headless Chromium: joining, a lobby, a refusal, a password, a server that asks for
  a token, each control and each refusal, the page's policy, leaving, the meeting ending, being removed.
- **Against a self-hosted server in containers**, by hand, on 2026-11-30 (`experiments/jitsi/`): Jitsi's own Docker setup, the
  release `stable-11509-1`, on a development machine's loopback address with a self-signed certificate, and the room's real
  provider in a headless Chromium with a made-up camera and microphone. A second browser was the other person. As expected, 41
  steps of 41: the join and the room's name; microphone off and camera on at the start; mute, camera, raise hand and both views;
  the roster; chat both ways; a moderator's mute reaching the table; the room being removed; a lobby, let in and refused; a
  password asked for, wrong, and right; the room as moderator using **Mute all**, **Mute** and **Remove**; leaving. On the same
  server set to ask for a token: refused without a key, let in with it (also for meeting names with capitals, a space and an
  accent), refused with a wrong one.
- **That run changed the code three times**, where the server differed from its documentation or from the stand-in: Jitsi's own
  answer to "is the microphone muted" lags its event for a moment, so a control waits until the two agree; its roster says
  nothing of the room's own microphone and camera, so the room's row is filled from the room's own state; and the event for a
  muted participant names the person `id` where the handbook says `participantId`, so both are taken.
- **Never verified:** a real room with a camera, a microphone and a TV; whether people hear and see each other (nothing checked
  the sound or the picture); a Raspberry Pi's Chromium; a server on the internet behind a real certificate, or behind a
  firewall; a server older or newer than that release; a server that checks tokens against a public key; `meet.jit.si`; Jitsi
  as a Service; a recording or a transcription (the server tried had neither); a meeting of more than two.

## Join BigBlueButton on a server of your own

[BigBlueButton](https://bigbluebutton.org/) is free software for online classes and meetings that many universities, schools and
public bodies run on their own servers, usually with Greenlight, its own front end for rooms. A room can join a meeting there:
from **Join now**, when a booking's link is on one of the room's BigBlueButton servers, and from a link typed at the table. The
call then runs on the server you named.

**Where this stands:** it is tested against a stand-in for a BigBlueButton server and its Greenlight, and against a real
BigBlueButton 4.0 with Greenlight 3 in containers, where the room joined meetings with a made-up camera and microphone, and a
moderator in a second browser let it in, turned it away and removed it; it has never run in a real room, with a camera, a
microphone and a TV. [What was verified of BigBlueButton, and how](#what-was-verified-of-bigbluebutton-and-how) says exactly what.

### Name the servers

On the room page: **Options**, **Settings**, the PIN, then **Meetings**.

1. Under **Platforms**, turn on **BigBlueButton**.
2. Under **BigBlueButton servers**, type each server's name, one a line: the host in the meeting links (Greenlight's, such as
   `bbb.example.org`), and the host the meetings run on when it is another (with a load balancer such as Scalelite, each
   server's name). No `https://`, and no room's address.
3. **Save**, and restart the room software when the page says so.

In `config.yaml` that is:

```yaml
meeting:
  platforms: [zoom, google_meet, bigbluebutton]
  bigbluebutton_domains: [bbb.example.org]
```

**A link is a BigBlueButton meeting only when its host is on this list**, matched exactly as the Jitsi Meet list is: a subdomain
is another server, and so is a listed name in a link's path, query or before an `@`. The list is empty until someone names a
server. **While the room joins and while it is in the meeting, a page that leaves the listed servers ends the join**: a link the
page follows to another host is not opened, and a page a server itself redirects elsewhere does load, and the room ends the join
or the meeting as soon as it reads it. The table names the host ("The meeting went on to bbb3.example.org, which is not one of the
room's BigBlueButton servers: add it in Settings, Meetings"). The room watches the page's address only: what the page itself asks
for (its scripts and pictures, the STUN and TURN servers its sound goes through) goes where the listed server sends it.

### The links the room joins

- **A Greenlight room**, `https://bbb.example.org/rooms/abc-def-ghi/join` (or `/rooms/abc-def-ghi`, and under the path
  Greenlight is installed at, if any). The room opens Greenlight's join page and asks Greenlight for the meeting's address as
  that page does, under its **Name in meetings** (blank is the room's name). The link's query and fragment are dropped.
- **A signed join link**, `https://bbb.example.org/bigbluebutton/api/join?fullName=…&meetingID=…&checksum=…`, as a learning
  platform makes one for a person. It is opened as it is written: its signature covers its query, so **the meeting shows the
  name the link was made for**, not the room's.
- **Not joined:** Greenlight 2's links (`/b/…`), a client address with a `sessionToken` (one person's session, made already),
  a link that names no meeting.

In a booking, the link is read from the location and the description, after Zoom's, Meet's and Jitsi Meet's. In Google Calendar
a BigBlueButton link typed into an event wins over the Meet link Workspace attaches by itself; in Microsoft 365 it is joinable
as a Zoom link is. An access code is never read from an invitation.

### Joining, and waiting

The room presses BigBlueButton's own buttons on the TV, by the names BigBlueButton's own browser tests use for them
(`data-test`), since BigBlueButton has no interface for a page that embeds it.

- **The sound.** The room chooses **Microphone**, never **Listen only**, and passes the echo test itself (**Yes**, or **Join
  audio** after the test in the browser, which is what BigBlueButton 4.0 with LiveKit shows), because nobody stands at the TV
  to listen. A server that lets the room only listen
  ends the join: "The BigBlueButton server lets the room only listen, and nobody in the meeting would hear the room".
- **The camera and the microphone** are then set as **Camera on at join** and **Microphone on at join** say. A meeting that
  does not let viewers share a camera, or a moderator who keeps the room muted, is said in the journal; the room joins anyway.
- **An access code.** A Greenlight link carries none. When the room has one, the join ends with "BigBlueButton needs the room's
  access code", the room page puts the link back with the passcode field, and **Join again** sends what you type. A wrong code
  is the same card, saying so.
- **A meeting that has not started**: the table says "Waiting for the meeting to start.", and the room asks Greenlight again
  every five seconds, for five minutes.
- **A moderator who lets guests in**: the table says "Waiting for the host to let the room in.", for five minutes. A refusal
  ends the join with "The meeting's moderator did not let the room in".
- **A recording each person must agree to.** BigBlueButton and Greenlight can ask each person to agree to being recorded. The
  room does not agree for the people in it: the join ends, or the room leaves, with "This meeting is recorded, and
  BigBlueButton asks each person to agree: the room does not agree for the people in it". BigBlueButton's own default is not to
  ask, and it asks only once the recording runs: at the join, or when a moderator starts it, and the room then leaves.
  **Greenlight 3 makes each new room with recording allowed**, and its join page then asks each person to tick that the session
  may be recorded: the room does not tick it, so **it joins a Greenlight room only when the room's owner has turned off Allow
  room to be recorded** in the room's settings. The table says so, in the room's language: "This Greenlight room may be
  recorded, and its page asks each person to agree: the room does not agree for the people in it. Its owner can turn off Allow
  room to be recorded in the room's settings". Settings says it too, beside the servers.
- **A room only signed-in users may join** is refused in words; the room does not sign in to Greenlight.

When the room is not let in, for any reason, the TV goes back to its screensaver and the table says why.

### In the meeting

| The table | In a BigBlueButton meeting |
|---|---|
| **Mute**, **Unmute** | BigBlueButton's own microphone button; the table changes once the page shows the new state. |
| **Turn camera off**, **on** | Its camera button, and **Start sharing** in its camera dialog. |
| **Raise hand**, **Lower hand** | Its hand button. |
| **Magnify** | The room's own browser, as for the other platforms. |
| **Leave** | BigBlueButton's own **Leave meeting**; the TV is given back whether it confirms or not. |

A press that changes nothing within five seconds is said as a refusal ("BigBlueButton did not unmute the microphone (a
moderator may have to allow it)"). BigBlueButton 4.0 drops a press of its microphone button that comes within half a second of
the one before, so the room spaces its presses of that button. Not offered: **Participants**, **Chat**, **Reactions**, **Captions**, the views, **Pin**,
**Hide self view** and the **Host** screen, since the room would have to read BigBlueButton's lists and menus, which its tests
do not keep stable. The room does not share its screen, present or write on the whiteboard. Meeting notes are never taken of a
BigBlueButton call.

The meeting ending returns the room to its screensaver. Being removed by a moderator is said ("A moderator removed the room from
the meeting"), and so are a full meeting and the server's other reasons, read from the address the client goes to.

### What was verified of BigBlueButton, and how

- **Against a stand-in**, at every change (`tests/unit/meeting/bigbluebutton_stub.py`): the browser's requests for a made-up
  server are answered with Greenlight's join page and its status call, bbb-web's join and its refusals, and a page with the
  HTML5 client's buttons as BigBlueButton 2.7 and 4.0 name them. The real provider in the real TV browser runs against it in a
  headless Chromium: a Greenlight room and a signed link, an access code, a meeting that starts later, the guest's waiting
  page, a refusal, each kind of echo test, listen only refused, the camera's dialog, each control and a press that changes
  nothing, a link the page follows off the list never opened, a page off the list the guard did not see, as with a server's
  redirect, ending the meeting by its host's name, leaving, the meeting ending, being removed, the recording question.
- **A real BigBlueButton 4.0.2 with Greenlight 3.9 in containers**, on the development machine (`experiments/bigbluebutton/`,
  the BigBlueButton community's Docker setup with its sound and pictures through LiveKit), with the real provider in Chromium
  with a made-up camera and microphone, on a virtual screen, and a moderator in a second browser pressing BigBlueButton's own
  buttons; BigBlueButton's API said what the server saw of the room. A Greenlight room anyone may start: Greenlight's status
  call started the meeting and the server had the room under its name in meetings, with the microphone joined, not listen
  only, after the room passed the echo test in the browser; muted at join, unmuted and muted again, the camera on at join and
  off, the hand up and down, each by the page's own button; after **Leave** the server's list no longer had the room, about 20
  seconds later, as for a person who leaves in BigBlueButton's own page. An access code asked for, a wrong one said, the right
  one let in; a meeting not started was the waiting room until its moderator started it, and its ending put the room back to
  its screensaver; at a meeting where the moderator lets people in, the table waited for the host, then the room went in;
  removed by the moderator, and turned away, each was said; a signed moderator link joined as a moderator. A recording each
  person must agree to, at the join and started by the moderator during the meeting, made the room refuse and leave; a
  Greenlight room as Greenlight makes it, with recording allowed, was refused. A meeting not running, a link whose signature is
  wrong, and a refused join the server redirected to a host off the list, whether the page there loaded or not, were said in
  words. The run found three things the stand-in had wrong, now as the real server does them: a second press of the
  microphone button within half a second is dropped; a join of a meeting not running is refused as ended
  (`meetingForciblyEnded`), also for one never started; a redirect to a page that does not load made the room repeat the link
  in its words.
- **Never verified:** a real room with a camera, a microphone and a TV; whether people hear and see each other; a Raspberry Pi's
  Chromium; a server on the internet behind a real certificate; BigBlueButton 2.7 and 3.0, and FreeSWITCH's sound dialog
  (Microphone, Listen only and the server's echo test) on a real server; Scalelite.

## Join La Suite Meet on a server of your own

[La Suite Meet](https://github.com/suitenumerique/meet) is free software for video calls, built on LiveKit; its repository says it is
"published under the MIT license by DINUM (Direction interministériel du numérique)". Public bodies run it on their own servers. A room can join a call there: from **Join now**, when a booking's link is on one of the room's La Suite Meet servers,
and from a link typed at the table. The call then runs on the server you named, and its sound and video on the LiveKit server
that La Suite Meet names.

**Where this stands:** it is tested against a stand-in for a La Suite Meet server, and against a real La Suite Meet in containers,
where the room joined calls through La Suite Meet's own page with a made-up camera and microphone, a host in the call on the same
machine; it has never run in a real room, with a camera, a microphone and a TV.
[What was verified of La Suite Meet, and how](#what-was-verified-of-la-suite-meet-and-how) says exactly what.

### Name the La Suite Meet servers

On the room page: **Options**, **Settings**, the PIN, then **Meetings**.

1. Under **Platforms**, turn on **La Suite Meet**.
2. Under **La Suite Meet servers**, type each server's name, one a line, with the port if one has it: the host in the call links,
   such as `visio.example.org`. No `https://`, and no meeting's code.
3. **Save**, and restart the room software when the page says so.

In `config.yaml` that is:

```yaml
meeting:
  platforms: [zoom, google_meet, lasuite_meet]
  lasuite_meet_domains: [visio.example.org]
```

**A link is a La Suite Meet call only when its host is on this list**, matched exactly as the Jitsi Meet list is: a subdomain is
another server, and so is a listed name in a link's path, query or before an `@`. The list is empty until someone names a server.
**While the room joins and while it is in the call, a page that leaves the listed servers ends the join**: a link the page follows
to another host is not opened, and a page a server itself redirects elsewhere does load, and the room ends the join or the call as
soon as it reads it. The table names the host ("The call went on to visio2.example.org, which is not one of the room's La Suite
Meet servers: add it in Settings, Meetings"). Nor does the room sign in on the listed server, whose sign-in leads on to ProConnect
or another identity provider: the room joins only as a guest, and a page that sends it to sign in ends the join with "La Suite Meet
on visio.example.org asked the room to sign in (ProConnect or another identity provider), and the room joins only as a guest",
with nothing to add in Settings. The call's sound and video
go to the LiveKit server La Suite Meet names, which is not a page and is not on the list. The room watches the page's address
only: what the page itself asks for (its scripts and pictures, its LiveKit server) goes where the listed server sends it.

### The links the room joins

- **A call's link**, `https://visio.example.org/abc-defg-hij`, the code as La Suite Meet writes it (three letters or digits, four,
  three; the hyphens may be left out). The link's query and fragment are dropped, and the room opens the call's page under its
  **Name in meetings** (blank is the room's name).
- **Not joined:** a link with no code, or to any other page of the server.

In a booking, the link is read from the location and the description, after Zoom's, Meet's, Jitsi Meet's and BigBlueButton's. In
Google Calendar a La Suite Meet link typed into an event wins over the Meet link Workspace attaches by itself; in Microsoft 365 it
is joinable as a Zoom link is. A passcode is never asked for: a La Suite Meet link carries none, and one typed at the table is not
used.

### Joining, and waiting, on La Suite Meet

La Suite Meet has no interface for a page that embeds it and gives its buttons no test names, so the room drives its own page on
the TV, as a guest: it never signs in. Before the page opens and after the call, the room clears everything the TV's browser keeps
for that server, so each join starts as a new guest. It sets the page to English, since it reads the microphone and camera buttons
by their English names; a page that does not open in English ends the join, saying so.

- **The camera and the microphone** are set on La Suite Meet's own page before **Join**, as **Camera on at join** and
  **Microphone on at join** say. A button a host has disabled is said in the journal; the room joins anyway.
- **A call anyone with the link may join**: the room walks in.
- **A call whose host lets people in**: the table says "Waiting for the host to let the room in.", for five minutes. The room reads
  the waiting from the answers La Suite Meet's own page gets from its server. A refusal ends the join with "The meeting's host did
  not let the room in"; nobody answering, with "Nobody let the room in within 5 minutes".
- **A code nobody has opened yet**, on a server that lets only signed-in people open a call: "There is no meeting abc-defg-hij on
  visio.example.org, and that server lets only signed-in people open one". A deleted call is said too.
- **A call open only to signed-in people or to its members** is joined through the waiting room, as any guest's is: a host lets
  the room in, or not. A server whose page sends the room to sign in all the same ends the join with "La Suite Meet on
  visio.example.org asked the room to sign in (ProConnect or another identity provider), and the room joins only as a guest".
- **The media server.** When the TV cannot reach the call's LiveKit server, the join ends with "The TV could not reach the call's
  media server (LiveKit) for the La Suite Meet call on visio.example.org". La Suite Meet's page draws the call while it tries, for
  most of a minute; the room is not in the call until LiveKit has answered, which it reads from LiveKit's own connection notice on
  the page.

When the room is not let in, for any reason, the TV goes back to its screensaver and the table says why.

### In a La Suite Meet call

| The table | In a La Suite Meet call |
|---|---|
| **Mute**, **Unmute** | La Suite Meet's own microphone button; the table changes once the page shows the new state. |
| **Turn camera off**, **on** | Its camera button. |
| **Raise hand**, **Lower hand** | Its hand button. |
| **Magnify** | The room's own browser, as for the other platforms. |
| **Leave** | La Suite Meet's own **Leave**; the TV is given back whether the page confirms or not. |

A press that changes nothing within five seconds is said as a refusal ("La Suite Meet did not unmute the microphone"). A button a
host has disabled is refused in words ("La Suite Meet's microphone button is disabled: the call's host does not let participants
use theirs"). Not offered: **Participants**, **Chat**, **Reactions**, **Captions**, the views, **Pin**, **Hide self view** and the
**Host** screen, since the room would have to read La Suite Meet's lists and menus, which carry no test names. The room does not
share its screen, and it never starts La Suite Meet's recording, transcription or summary. Meeting notes are never taken of a La
Suite Meet call.

The call ending returns the room to its screensaver. Being removed by a host is said ("A host removed the room from the call"), and
so are a deleted call, the same join used a second time elsewhere, and a lost connection, read from the reason La Suite Meet's
page gives when it ends the room's part. While La Suite Meet's page tries to reach LiveKit again, the call stays on the TV, and the
table with it: the page gives up after three minutes on a server with La Suite Meet's default settings, and the lost connection is
said then.

### What was verified of La Suite Meet, and how

- **Against a stand-in**, at every change (`tests/unit/meeting/lasuite_meet_stub.py`): the browser's requests for a made-up
  server are answered with a page that imitates La Suite Meet's own, built from its source (release 1.39.0): its name field and
  **Join**, its toggles by their English names, its hand and **Leave** by their names, its server's join and waiting answers and
  the reasons its page gives when the call ends. The real provider in the real TV browser runs against it in a headless Chromium:
  an open call, a host who lets the room in and one who refuses, nobody answering, an unknown code, a deleted call, a sign-in
  refused, a page in another language, a link the page follows off the list never opened, a page off the list the guard did not
  see, as with a server's redirect, ending the call by its host's name, each control and a press that changes nothing, a
  disabled microphone, leaving, the call ending, being removed, the same join used twice, a lost connection, a call drawn while
  LiveKit still connects, and LiveKit reconnecting.
- **A real La Suite Meet 1.39.0 in containers**, on the development machine (`experiments/lasuite-meet/`, the spec, section 8):
  its published backend and frontend, LiveKit, PostgreSQL, Redis and Keycloak as the identity provider, with the server's silent
  sign-in on, behind a certificate made for the run. The real provider ran in Chromium with a made-up camera and microphone, on a
  virtual screen (headless Chromium there never answers a page that asks for a camera, as La Suite Meet's join screen does). A
  host signed in through Keycloak in a browser of their own made the calls, and let the room in, refused it, removed it and
  deleted a call with La Suite Meet's own API, the one its page uses. The room joined as a guest, its page in English, and never
  asked the identity provider or the server's sign-in. In an open call with the host in it, the room came in muted as asked
  (LiveKit's own list had no microphone of the room until **Unmute**); **Unmute**, the camera off and on and the hand up and down
  were pressed and confirmed on the page, and in LiveKit's list for the microphone and the camera; the host's page showed the
  room's name and its picture; **Leave** took the room out of LiveKit's room and left the host in the call. A restricted call and
  one open only to signed-in people were the waiting room, the room named on the host's list; let in, the room went in; refused,
  the join ended in words. Removed by the host, and with the call deleted under it, the room said so, and the deleted call's link
  was said as deleted. With the host keeping microphones off, **Mute** was not offered and a tap was refused in words. On the
  server as La Suite Meet's production settings ship it, a code nobody had opened was said; alone in a call with the server's idle
  warning on, the room was let go two minutes after the warning and went back to its screensaver without an error. A meeting
  address the server redirected to a host on no list ended the join, naming the host. With LiveKit stopped under a call, La Suite
  Meet's page kept the call drawn for three minutes before it gave up, and the room then said the connection was lost; with the
  TV unable to reach LiveKit, the join ended in words. A join while LiveKit was stopped showed what the stand-in had missed: La
  Suite Meet's page draws the call, **Leave** enabled and both buttons disabled, while LiveKit still connects, and the room took
  that for the call and wrote that the host kept its microphone off. It now waits for LiveKit's own connection notice to go, and
  the stand-in draws the call that way. A first try, with headless Chromium, had reached only the server's join and waiting
  answers.
- **Never verified:** a real room with a camera, a microphone and a TV; whether people hear each other, and a call between two
  machines (the host was on the same machine); the same join used twice on a real server; a Raspberry Pi's Chromium; a server
  behind ProConnect; a TURN server.

## Join Element Call on a server of your own

[Element Call](https://github.com/element-hq/element-call) is the video call of Matrix, the open protocol for chat and calls,
published by Element under the AGPL-3.0 or Element's commercial licence. An organization that runs a Matrix homeserver can run
Element Call beside it, and the call then stays on its machines. A room can join a call there: from **Join now**, when a booking's
link is on one of the room's Element Call servers, and from a link typed at the table. In an Element Call call every person is a
Matrix account, so **the room joins as its own Matrix account**, whose name and password you give it in a key file, or, with
**Element Call guest join** on, **as a guest** that Element Call's page registers on the homeserver for that call, once a person
at the table has accepted the server's licence agreement ([Joining as a guest](#joining-as-a-guest)).

**Where this stands:** it is tested against a stand-in for Element Call and its homeserver, and the room joined a call once in a
real Element Call, Synapse and media server in containers, through Element Call's own page, as its account and as a guest: alone
in the call, with Chromium's made-up camera and microphone, on a virtual screen of the development machine. It has never been in
a call with anyone else, and never run in a real room, with a camera, a microphone and a TV.
[What was verified of Element Call, and how](#what-was-verified-of-element-call-and-how) says exactly what.

### Name the Element Call servers, and give the room its account

On the room page: **Options**, **Settings**, the PIN, then **Meetings**.

1. Under **Platforms**, turn on **Element Call**.
2. Under **Element Call servers**, type each server the TV reaches in a call, one a line, with the port if one has it: the call
   server (the host in the call links, such as `call.example.org`), the homeserver its `config.json` names (`matrix.example.org`),
   the server name it names when that is another host (`example.org`: Element Call's page asks it for
   `/.well-known/matrix/client`, and the room ends the join there until it is listed), and the host of the media server (SFU)
   and of its authorization service (`rtc.example.org`). No `https://`, and no call's name.
3. Under **Element Call room account**, **Upload** the account's file from a laptop, or **From USB stick**.
4. Only to join as a guest where the room has no account (below), turn on **Element Call guest join**.
5. **Save**, and restart the room software when the page says so.

The account is an ordinary Matrix account that your homeserver's administrator makes for the room, with a password. Its file
(`deploy/rooms/element-call-credentials.example.json`) names the homeserver as the call server's `config.json` names it, the
account's full Matrix ID and its password:

```json
{"homeserver": "matrix.example.org", "user": "@room-4:example.org", "password": "the account's password"}
```

The root helper checks it and saves it as `/etc/croom/element-call-credentials.json`, for the room's user only (mode 600), and
the config's `meeting.element_call_credentials_path` points at it. It is never in `config.yaml`, never logged and never read back:
the page shows "Room account @room-4:example.org on matrix.example.org" and the date. In `config.yaml` the rest is:

```yaml
meeting:
  platforms: [zoom, google_meet, element_call]
  element_call_domains: [call.example.org, matrix.example.org, rtc.example.org]
  element_call_credentials_path: /etc/croom/element-call-credentials.json
```

**A link is an Element Call call only when its host is on this list**, matched exactly as the Jitsi Meet list is: a subdomain is
another server, and so is another port. The list is empty until someone names a server. **While the room joins and while it is
in the call, the room refuses the TV's requests addressed to a host that is not on the list, and ends the join when the call's page
goes to one**: a page (a server's redirect of the page included), a request the call needs (the homeserver's, the authorization service's) or a WebSocket to
another host ends the join, and the table names it ("Element Call went on to
rtc2.example.org, which is not one of the room's Element Call servers: add it in Settings, Meetings"). So a call whose media
server belongs to another organization is joined only once you list its hosts: that is your decision to make, not the room's.
Any other request off the list, such as an analytics service, is refused and said once in the journal. The room sees only where a
request is addressed: a request a listed server redirects to another host (a script, a picture, an answer of its API) is followed,
since Element Call's page sets no policy of its own that would stop it. A listed server that
redirects the TV's page to another host does load that one page before the room sees where it is and ends the join. The sound and the picture
travel to the addresses the media server gives, which a browser cannot filter by name.

The room signs in only on a call server whose `config.json` names the account's homeserver, and only when that homeserver is on
the list: otherwise the join ends before any sign-in, with "Element Call on call.example.org signs in to matrix.example.net,
which is not one of the room's Element Call servers: add it in Settings, Meetings", or with "Element Call on call.example.org
signs in to matrix.example.net, and the room's account is on matrix.example.org: the room signs in only on a call server whose
config.json names its account's homeserver" (with **Element Call guest join** on, that call is joined as a guest instead).

### Joining as a guest

**Element Call guest join** (`meeting.element_call_guest`, off) lets the room join where its account cannot sign in: a call server
whose `config.json` names another homeserver than the account's, or every call server, on a room with no account. Where the
account's homeserver is the call server's, the room signs in as its account, guest join or not, and a sign-in that is refused
never turns into a guest join. As a guest:

- **The homeserver must let anyone register**, with no email address, telephone number, captcha or registration token: on Synapse,
  `enable_registration: true` with `enable_registration_without_verification: true`, which Synapse calls a known vector for spam and
  abuse; Element Call advises a homeserver kept for guests. Element Call's page registers the guest by itself, under a random name,
  and the room reads the homeserver's answers: "The homeserver matrix.example.org does not let guests register: turn on its
  registration, or give the room its own Matrix account in Settings, Meetings", or "The homeserver matrix.example.org asks a guest
  for a captcha, which the room cannot give: open its registration to guests without one, or give the room its own Matrix account
  in Settings, Meetings" (or an email address, a telephone number, a registration token). The page's own **Join as guest** form is
  never filled.
- **A person accepts the licence agreement first.** Joining as a guest accepts the server's Software and Services License
  Agreement: the one its `config.json` names (`ssla`), or Element's own when it names none. So the first try stops after the
  `config.json`, the TV goes back to its screensaver, and the table's **Couldn't join** card says "Element Call on
  call.example.org lets a guest in under its Software and Services License Agreement, https://…: joining as a guest accepts it",
  with **Accept and join** beside **Dismiss**. **Accept and join** sends the same booking or link again with that address, and the
  room joins as a guest only if the server still names it. Every guest join asks again; the TV never opens the agreement. The
  card says it in the table's language ("Joining as a guest accepts this server's Software and Services License Agreement:
  https://…"), the address as the server names it. A card on another table page than the one that started the join offers only
  **Dismiss**. The address travels in the join's request (`agreement`): the table's card sends it, and anything else that
  starts joins through the room's API on the local network could send it too.
- **Element Call's page also accepts the homeserver's own terms of service**, when the homeserver asks for them (`m.login.terms`),
  without showing them; the table shows only the call server's licence agreement.
- **The room's name in the call** is **Name in meetings** (blank is the room's name), given to the page in the call's address
  (`displayName`), which sets it on the homeserver as the guest's display name.
- **The guest's account is deactivated after the call.** Each guest join registers a new account on the homeserver. When the
  meeting ends, however it ended, the room deactivates that account with the guest's own session and the random password Element
  Call's page keeps beside it (the Client-Server API's `/account/deactivate`, with `erase` false: what the guest sent to the call's
  Matrix room stays as it was, its display name too), then ends the session and clears the browser's storage, as for its own
  account. It does the same before each join and when the room software starts, for a guest's session an earlier meeting, a crash
  or a power cut left. The room's own account is never deactivated. When the homeserver cannot be reached, does not answer, or
  answers with a server error, the guest's session is kept with its password (below) and its account deactivated at a later start
  or before the next join. A guest's account stays on the homeserver, signed out, when the homeserver refuses to deactivate it ("The
  homeserver matrix.example.org refused to deactivate the guest account @guest:example.org (it answered 403): it stays on the
  homeserver, signed out, and its administrator can deactivate it") and when the room's file of kept sessions was full, and may
  stay when its session had already been ended (the room cannot tell then whether an earlier try deactivated it); after a crash in a call on a room with no Google profile it stays signed in too (below). The
  homeserver's administrator removes those.
- **A private call** cannot be joined as a guest: "The call's Matrix room is private: Element Call lets only invited people in", or
  "Element Call on call.example.org could not open the call (Something went wrong): check the link, and that the call's Matrix room
  lets guests in (public, or asking to knock)".

### The links the room joins

- **A call's link**, as Element Call shares it: `https://call.example.org/room/#/standup?roomId=!abc123:example.org&password=…`.
  The call's name, its Matrix room's ID, its key (`password`) and `viaServers` are kept; the room sets the page to English and
  to that one call, and drops everything else (a `skipLobby`, an analytics address). The key stays in the address the TV opens and
  nowhere else: the journal and the table name only the call and its server ("standup on call.example.org").
- **Not joined:** the server's home page, a link with no call, the old form without `/room/` (`https://call.example.org/standup`),
  a widget's address, a `matrix.to` or Element Web link to a room, and a room ID that does not start with `!`.

In a booking, the link is read from the location and the description, after Zoom's, Meet's, Jitsi Meet's, BigBlueButton's and La
Suite Meet's. In Google Calendar an Element Call link typed into an event wins over the Meet link Workspace attaches by itself; in
Microsoft 365 it is joinable as a Zoom link is. A passcode is never asked for: the key travels in the link, and one typed at the
table is not used.

### Joining, and waiting, on Element Call

Element Call's own page runs on the TV, as Element Call serves it: the room types its account into Element Call's sign-in page on
the call server, opens the call, sets the microphone and the camera in the call's lobby and presses **Join call**. It finds the
buttons by the test names Element Call's own tests give them. The views that end a join carry none, so it reads their titles by
the keys of the language file Element Call's own page fetches from the call server: the page opens in the room's language when
Element Call has it (French, German, Spanish, Dutch, Japanese, Chinese, Persian, Indonesian; a room in Portuguese or Arabic sees it
in English), and in English when the room did not see that file on the sign-in page. A page in another language whose file the
room never saw ends the join, saying so. It turns Element Call's analytics off before the page first runs.

- **The room's name in the call** is its Matrix account's display name, set on the homeserver: **Name in meetings** is not used
  (as a guest it is, above).
- **The password** is typed into the sign-in page's field and nowhere else: never in an address, the journal or a message. A
  wrong one ends the join with "The homeserver matrix.example.org refused the room's Matrix account (wrong user or password): upload
  the account again in Settings, Meetings".
- **The session** Element Call keeps in the TV's browser is ended on the homeserver at the end of every meeting, however it ended,
  as Element Call's own sign-out ends it, and everything the browser keeps for the call server and the homeserver is cleared. Both
  happen again before each join.
- **A session the room could not sign out**, because the homeserver or the call server could not be reached or the homeserver
  did not end it, is taken out of the TV's browser and kept in `/var/lib/croom/element-call-sign-out.json` (mode 600, readable
  only by the room's user), and the browser's storage is cleared all the same. The room tries again, from a page of the
  homeserver itself, when the room software starts and before each Element Call join, and forgets the session once the
  homeserver has ended it. The journal says so as a warning ("Could not sign out the Matrix session of @room:example.org on
  matrix.example.org (the homeserver could not be reached): the room keeps it in …"), never with the session's token, and
  **Settings › Check › Element Call** lists each session waiting, with since when and why. A homeserver taken off the room's list
  is not tried again: its administrator signs the device out, and the file is deleted by hand. A guest's session is kept with the
  random password Element Call's page gave the guest, so that the room deactivates its account first when it tries again ("Could
  not deactivate the guest account and sign out the Matrix session of …"); the password is never in the journal or on the Check
  page, which says which sessions are a guest's. The file holds at most 32 sessions; the oldest goes first.
- **After a crash or a power cut** the session is still alive on the homeserver. When the room software starts again, the room
  ends it with its own token from the call server's config.json, as after a meeting, then clears the storage, and the
  screensaver comes back. If the homeserver or the call server cannot be reached then, the session is kept as above and
  signed out at a later start or before the next join; until then it stays alive on the homeserver. A room with no Google profile keeps the TV's browser in a temporary folder, which is
  deleted when the room software starts: there the session stays alive on the homeserver with no copy left on the room. The
  homeserver's administrator can sign out the account's old sessions (in Synapse's admin API, or from any Matrix client signed in
  as the room's account).
- **A call anyone with the link may join**: the room walks in.
- **A call whose members let people in** (a Matrix room that asks to knock): the table says "Waiting for the host to let the room
  in.", for five minutes. A refusal ends the join with "The meeting's members did not let the room in"; nobody answering, with
  "Nobody let the room in within 5 minutes".
- **A private call, an unknown call, or a ban.** Synapse hides a private Matrix room from an account that is not in it and refuses
  the join without a reason Element Call names, so Element Call says only "Something went wrong", and the table "Element Call on
  call.example.org could not open the call (Something went wrong): check the link, and that the call's Matrix room lets the room's
  account in (invited, and not banned)". Invite the room's account to a private call's room. A homeserver that does name the
  reason is said in its own words ("The call's Matrix room is private: invite the room's account to it", "There is no such call on
  call.example.org: check the link", "The room's account is banned from the call's Matrix room").

When the room is not let in, for any reason, the room signs out, the TV goes back to its screensaver and the table says why.

### In an Element Call call

| The table | In an Element Call call |
|---|---|
| **Mute**, **Unmute** | Element Call's own microphone button; the table changes once the page shows the new state. |
| **Turn camera off**, **on** | Its camera button. |
| **Magnify** | The room's own browser, as for the other platforms. |
| **Leave** | Element Call's own **Leave**; the room signs out and the TV is given back whether the page confirms or not. |

A press that changes nothing within five seconds is said as a refusal ("Element Call did not unmute the microphone"), and so is a
button the page shows busy or disabled ("Element Call's microphone button is busy or disabled"). Not offered:
**Raise hand** (Element Call's hand is in its reactions menu, found only by its words), **Participants**, **Chat** (an Element Call
call has none: the chat is the Matrix room's, in a Matrix client), **Reactions**, **Captions**, the views and the **Host** screen.
The room does not share its screen. Meeting notes are never taken of an Element Call call.

The call ending returns the room to its screensaver. Being removed is said ("A member removed the room from the call"), and so is a
lost connection: when Element Call's reconnecting notice stays open for 30 seconds, "The TV lost its connection to the Element Call
call on call.example.org".

### What was verified of Element Call, and how

- **Against a stand-in**, at every change (`tests/unit/meeting/element_call_stub.py`): the browser's requests for a made-up call
  server, homeserver and media server are answered with a page that imitates Element Call's own, built from its source (release
  0.30.1): its sign-in page and the session it keeps, the lobby's switches and **Join call**, **Request to join call** and the
  wait, the call's buttons, the views that end a join, the reconnecting notice; and a homeserver's sign-in and sign-out. The real
  provider in the real TV browser runs against it in a headless Chromium: the sign-in right and wrong, an open call, a knock let in
  and refused, nobody answering, a private, unknown and banned call, a room in French (its end views, the call-ended page and the
  reconnecting notice read in French), a room in a language Element Call does not have, a language file never seen, a page in
  another language, a host off the list refused (a page, a request, a WebSocket), each control and a press that changes nothing,
  leaving, being removed, a lost connection, the session ended and the storage cleared after each, and a session a crash left
  ended when the provider starts again; a session the room could not sign out (the homeserver, the call server or both made
  unreachable, or a homeserver that answers 502), at the start and when leaving, kept in its file (mode 600) and never in the
  journal, then signed out at the next start or before the next join, and one for a homeserver no longer listed left alone.
- **A real Element Call 0.30.1, Synapse 1.166.0, lk-jwt-service 0.10.0 and LiveKit 1.13.11 in containers**, once, on the
  development machine, with a certificate authority of the test's own (the spec, section 8): the room account's sign-in answered
  as the room reads it (a wrong password refused with 403); the real provider read the real `config.json`, took its homeserver and
  refused an account on another one and a homeserver off the list; it ended a real session stored as Element Call stores it (the
  homeserver then refused its token) and cleared the call server's storage; after a crash with Synapse stopped, and again
  with the front stopped (no server reachable), it kept the session in its file (mode 600) and cleared the storage, the token
  still worked, and the next start signed it out from the homeserver's own page (the homeserver then refused it); the guard
  refused a request off the list; the
  authorization service gave the room's account a token for the media server (the stack, its configuration and the scripts are
  in `experiments/element-call/`); the homeserver let a knocking account in once it
  was invited, and refused a private room, an unknown room and a banned account with the answers that make Element Call say
  "Something went wrong" (read from Element Call's source).
- **Element Call's own page, in the same containers**, once, in a Chromium with a window on a virtual screen (`xvfb-run`) and
  Chromium's made-up camera and microphone (in a headless Chromium on that machine the browser's list of cameras and microphones
  never answers, and Element Call's page waits on it as it starts, so it never drew there): the real provider and the room's TV
  display signed in on Element Call's own sign-in page, passed its lobby and were in the call, where the homeserver showed the
  room's account and the media server a participant; the microphone and the camera changed by the page's own buttons and the
  table's model followed; **Leave** gave the TV back, the homeserver no longer showed the room in the call, its session was ended
  and the call server's storage cleared. As a guest, with the homeserver's registration open: the first join stopped on the
  agreement the real `config.json` names; the second, with it, was registered by Element Call's own page under the room's name
  and was in the call (a new account, a participant on the media server); after **Leave** its account was deactivated (Synapse's
  admin API: deactivated, not erased; Synapse parted it from the call's Matrix room), its session ended and the storage cleared. A
  second guest left with Synapse stopped: the room kept it, with its password, in its file, the account was not deactivated
  meanwhile, and the next start, with Synapse back, deactivated it and emptied the file. The page asked the server name `config.json` names for
  `/.well-known/matrix/client`: the room ended the join there until that host was on its list. Nobody else was in the call, so
  nobody heard or saw the room, and the made-up camera and microphone sent a test pattern and a tone (`real_join.py`, 31 checks).
- **The guest's way in**, against the stand-in: a call server's licence agreement asked, accepted, named by none and changed in
  between; the page's registration from `displayName`, with the room's name; a registration refused (403), a captcha, a token or an
  email asked, and none ending; which way wins with an account on the same homeserver, on another one, and none; a refused
  account that stays refused; a private call; a room in French; the guest's session ended after a meeting, kept when the
  homeserver could not be reached, and ended at the start after a crash; the guest's account deactivated, with `erase` false,
  before the sign-out after a meeting, after a join that failed, before the next join and at the start, and the room's own account
  never; a guest kept with its password when the homeserver could not be reached, answered 502 or did not answer, and deactivated
  later; signed out and not kept when the homeserver refused (403); a session already ended said. And in the same containers, with `up.sh guest on`: Synapse
  refused a guest's registration with 403 while registration was off; the real provider stopped on the licence agreement the real
  `config.json` names and gave the TV back; with registration open, Synapse's flows asked nothing the page cannot pass alone, the
  registration Element Call's page makes gave a guest a session and its display name, and the provider ended that session after a
  meeting and, after a crash, at the start (the homeserver read from `config.json`), deactivating its account each time (Synapse's
  admin API: deactivated, not erased), and cleared the storage.
- **Never verified:** a call with anyone else in it, as the room's account or as a guest; a real room with a camera, a
  microphone and a TV; whether people hear and see each other; a Raspberry Pi's Chromium; a server on the internet with a real
  certificate; a call over Matrix federation; a homeserver behind the Matrix Authentication Service.

## Join Nextcloud Talk on a server of your own

[Nextcloud Talk](https://github.com/nextcloud/spreed) is the calls and chat of Nextcloud, free software (AGPL) that organizations run
on their own servers. A room can join a Talk call there, as a guest: from **Join now**, when a booking's link is a conversation on
one of the room's Nextcloud Talk servers, and from a link typed at the table. The call then runs on the server you named, and its
sound and video go through the servers that Nextcloud names.

**Where this stands:** it is tested against a stand-in for a Nextcloud Talk server, and against a real Nextcloud with Talk in
containers, where the room joined calls with a made-up camera and microphone and nobody else in them; it has never run in a real
room, with a camera, a microphone and a TV. [What was verified of Nextcloud Talk, and how](#what-was-verified-of-nextcloud-talk-and-how) says
exactly what.

### Name the Nextcloud Talk servers

On the room page: **Options**, **Settings**, the PIN, then **Meetings**.

1. Under **Platforms**, turn on **Nextcloud Talk**.
2. Under **Nextcloud Talk servers**, type each Nextcloud server's name, one a line, with the port if one has it: the host in the
   conversation links, such as `cloud.example.org`. No `https://`, and no conversation's link.
3. **Save**, and restart the room software when the page says so.

In `config.yaml` that is:

```yaml
meeting:
  platforms: [zoom, google_meet, nextcloud_talk]
  nextcloud_talk_domains: [cloud.example.org]
```

**A link is a Talk call only when its host is on this list**, matched exactly as the Jitsi Meet list is: a subdomain is another
server, and so is a listed name in a link's path, query or before an `@`. The list is empty until someone names a server. A host on
both this list and the Jitsi Meet list is read as Nextcloud Talk. **While the room joins and while it is in the call, a page that
leaves the listed servers ends the join**: a link the page follows to another host is not opened, and a page the server itself
redirects elsewhere (its sign-in, another host) does load, and the room ends the join as soon as it reads it. The table names the
host ("The call went on to cloud2.example.org, which is not one of the room's Nextcloud Talk servers: add it in Settings,
Meetings"). The room never signs in: it joins only as a guest, and a conversation whose link sends the page to Nextcloud's sign-in
ends the join with "This Talk conversation does not let guests in,
or does not exist: its moderator can allow guests in its settings".

The Talk page itself then talks to the servers your Nextcloud names, which the room neither sees in advance nor limits: the
signaling server and the TURN servers of a server with Talk's high-performance backend, and, when the server keeps Talk's default,
the STUN server `stun.nextcloud.com`, run by Nextcloud GmbH, which then sees the room's public address. When someone shares a
location in the chat, the page draws the map from OpenStreetMap's tile servers.

### The links the room joins

- **A conversation's link**, `https://cloud.example.org/call/abc123de`, or with `index.php`
  (`https://cloud.example.org/index.php/call/abc123de`), and on a Nextcloud installed under a path such as `/nextcloud`. The
  token is as Talk writes it: lowercase letters and digits. The link's query and fragment are dropped, and the room opens the
  conversation's page under its **Name in meetings** (blank is the room's name).
- **Not joined:** a link with no token, any other page of the server, and a personal invitation by mail (a link with `email=` or
  `access=`).

In a booking, the link is read from the location and the description, after Zoom's, Meet's, Jitsi Meet's, BigBlueButton's and
La Suite Meet's. In Google Calendar a Talk link typed into an event wins over the Meet link Workspace attaches by itself; in
Microsoft 365 it is joinable as a Zoom link is.

**A conversation with a password:** the room asks for it as it asks for a Zoom passcode. The table says "Nextcloud Talk needs the
conversation's password" and puts the link back with the passcode field; type the password there (one line of up to 64 characters)
and press **Join** again. A wrong one is said ("Nextcloud Talk needs the conversation's password: the one that was typed is not
it").

### Joining, and waiting, on Nextcloud Talk

Talk has no interface for a page that embeds it and gives its buttons no test names, so the room drives Talk's own page on the TV,
as a guest: it never signs in. Before the page opens and after the call, the room clears everything the TV's browser keeps for that
server, so each join starts as a new guest. It asks for the page in English, since it reads Talk's buttons by their English names;
a server that shows Talk in another language all the same ends the join ("This Nextcloud server shows Talk in another language, and
the room reads only its English page"). The room reads where the conversation stands from Talk's own documented API, with the
page's own guest session.

- **The name** is typed in Talk's name dialog, or given through Talk's API when no dialog asks for it.
- **The camera and the microphone** are set in Talk's device check before the call, as **Camera on at join** and **Microphone on
  at join** say, and set again once in the call if Talk did not keep them.
- **A conversation with no call yet**: the room starts it, when Talk lets guests start a call.
- **A conversation whose moderator does not let guests start a call**: the table says "Waiting for the meeting to start.", for five
  minutes, until someone starts it.
- **A conversation with a lobby**: the table says "Waiting for the host to let the room in.", for five minutes, until a moderator
  lifts the lobby or lets the room through. Talk's page shows it at its next look at the conversation, up to 30 seconds later
  without Talk's high-performance backend, and the room goes in then. Nobody doing so ends the join with "Nobody let the room in
  within 5 minutes". A moderator who removes the room from the conversation while it waits ends the join with the words for a
  removal.
- **A call that may be recorded, on a server that asks each person to agree**: the room does not agree on behalf of the people in
  the room, and the join ends with "This call may be recorded, and Nextcloud Talk asks each person to agree: the room does not
  agree for the people in it".
- **A button that is not there**: Talk's page changes from one version to the next, and when a button the room needs does not
  appear within 20 seconds (once a lobby is lifted or a call started, 20 seconds after the 30 that Talk's page may take to show
  it), the join ends naming it ("The room did not find Talk's Start call button: this Talk version may have
  changed it").

When the room is not let in, for any reason, the TV goes back to its screensaver and the table says why.

### In a Nextcloud Talk call

| The table | In a Nextcloud Talk call |
|---|---|
| **Mute**, **Unmute** | Talk's own microphone button; the table changes once the page shows the new state. |
| **Turn camera off**, **on** | Its camera button. |
| **Magnify** | The room's own browser, as for the other platforms. |
| **Leave** | Talk's own **Leave call**; the TV is given back whether the page confirms or not. |

A press that changes nothing within five seconds is said as a refusal ("Nextcloud Talk did not unmute the microphone"). A
button the conversation has disabled is refused in words. A call being recorded is said on the table ("This meeting is
being recorded."). Not offered: **Raise hand**, which in Talk is inside a menu whose state the room cannot read, **Participants**,
**Chat**, **Reactions**, **Captions**, the views, **Pin**, **Hide self view** and the **Host** screen, since the room would have to
read Talk's lists and menus, which carry no test names. The room does not share its screen, and it never starts Talk's recording
or transcription. Meeting notes are never taken of a Nextcloud Talk call.

The call ending returns the room to its screensaver. Being removed is said ("The room was removed from the Talk conversation, or
the conversation was deleted or closed to guests"), and so are being taken out of a call that goes on ("Nextcloud Talk took the
room out of the call") and the same guest session opened a second time elsewhere.

### What was verified of Nextcloud Talk, and how

- **Against a stand-in**, at every change (`tests/unit/meeting/nextcloud_talk_stub.py`): the browser's requests for a made-up
  server are answered with a page that imitates Talk's own, built from its source (Talk 25): the password page, the name dialog,
  **Start call** and **Join call**, the device check, the toggles and **Leave call** by their English names, a page in German, and
  the documented calls of Talk's API the room reads. The real provider in the real TV browser runs against it in a headless
  Chromium: an open conversation, a call already going on, a password asked, wrong and right, a conversation closed to guests, a
  lobby lifted and nobody lifting it, a call the room may not start, the recording question, a page in another language, a button
  that is not there, a link the page follows off the list never opened, each control and a press that changes nothing, leaving, the call ending,
  being removed, being taken out of the call, the same guest session opened twice.
- **A real Nextcloud 35.0.3 with Talk 25.0.8 in containers**, on the development machine (`experiments/nextcloud-talk/`, the
  spec, section 8), with the real provider in Chromium with a made-up camera and microphone, on a virtual screen (headless
  Chromium there never answers a page that asks for a camera, as Talk's lobby and device check do). A conversation closed to
  guests ended at Nextcloud's sign-in page and the join ended in words; the password page came in English on a server that forces
  German; no password, then a wrong one posted in the page's own form, were each said; at a conversation with a lobby the table
  said "Waiting for the host to let the room in.", and once the moderator lifted the lobby the room went in, about 20 seconds
  later, when Talk's page showed it; removed by the moderator while it waited, the join ended with the words for a removal. The
  right password, the name, **Start call** and Talk's device check brought the room into the call, muted as asked; **Unmute** and
  **Turn camera off** were pressed and confirmed on Talk's page, and **Leave** took the room out of the call. A first run, with
  headless Chromium, had shown the line for a call not yet started in the lobby: the room read Talk's answer to a page that had
  not joined the conversation yet, which the room now leaves aside.
- **Never verified:** a call with another person in it on a real Talk server, and there the call ending, being removed during a
  call or taken out of one; a real room with a camera, a microphone and a TV; whether people hear and see each other; a Raspberry Pi's Chromium, and how many people a Pi can hold in a call without Talk's high-performance
  backend; Talk's high-performance backend; Talk 22 or another Nextcloud version; a server behind a real certificate on the
  internet; a TURN server; `stun.nextcloud.com` from a room.

## Join Microsoft Teams through Azure Communication Services

A room can join a Teams meeting from **Join now**, when a booking's link is a Teams meeting, and from a Teams link typed at the
table. It joins the way Microsoft documents for applications: as an external participant, through **Azure Communication
Services** (ACS), with Microsoft's own calling library running in a page of the room's own on the TV. Your organization creates
the ACS resource and pays for it; Croom does not ship Microsoft's library, the room downloads it when you ask.

**Where this stands:** it is tested against a stand-in for Microsoft's calling library, and the room's page was run against the
real library with nothing off the machine reachable. **No Croom room has ever joined a real Teams meeting**: nobody has seen or
heard a room in a Teams call, a token from a real ACS resource has never been used, and no organizer has ever let a room in from
a real lobby. [What was verified of Teams, and how](#what-was-verified-of-teams-and-how) says exactly what. Until it has been
tried in your organization, keep [Laptop mode](#configure-a-room) at hand for Teams calls.

### What your organization sets up, and what it costs

1. **An Azure subscription and an Azure Communication Services resource.** In the Azure portal: create a **Communication
   Services** resource. Make one for the rooms alone, with no phone numbers and nothing else on it: the room holds its key, and
   whoever has the room computer's root has that key.
2. **The resource's key, on the room.** On the resource's **Keys** page, copy a **Connection string**, and put it in a file:

   ```json
   {"connection_string": "endpoint=https://croom-rooms.communication.azure.com/;accesskey=the key the Keys page shows"}
   ```

   (`deploy/rooms/teams-credentials.example.json`; a file that holds `"endpoint"` and `"access_key"` apart is taken too.)

   On the room page: **Options**, **Settings**, the PIN, **Meetings**, **Teams key**: **Upload** the file from a laptop, or **From
   USB stick**. The root helper checks it and saves it as `/etc/croom/teams-credentials.json` for the room's user only (mode
   600); the config's `meeting.teams_credentials_path` points at it. It is never in `config.yaml`, never logged and never read
   back: the page shows "Key for croom-rooms" and the date. If a room computer is lost, rotate the resource's key in the portal
   (that revokes every token made with it) and upload the new one to the other rooms.
3. **Microsoft's calling library, on the room.** On the same page, **Teams calling library**, **Download from npm**. The room
   downloads `@azure/communication-calling` version 2.0.0 from npm, checks it against the SHA-512 written in Croom, and keeps its
   script and its licence under `/var/lib/croom/teams-library/2.0.0/`. Its licence does not let Croom ship it, so the download is
   your organization's: pressing the button accepts Microsoft's licence terms for it. Nothing is downloaded without the button.
4. **Turn on Teams:** under **Platforms**, **Microsoft Teams**; **Save**, and restart the room software when the page says so.

   ```yaml
   meeting:
     platforms: [zoom, google_meet, teams]
     teams_credentials_path: /etc/croom/teams-credentials.json
   ```

**What it costs:** ACS bills each participant's minutes; Microsoft charges nothing more for joining Teams meetings. The Azure price
list gives USD 0.004 per participant-minute (read on 2026-11-30): a room is one participant, so an hour's meeting is about USD 0.24
per room. The room uses nothing else that ACS bills (no chat, no recording, no phone number).

**On the Teams side** there is nothing to create, but the meeting's organization decides whether a room gets in, as it decides
for any guest: **Anonymous users can join a meeting** (tenant-wide), **Let anonymous people join a meeting** in the organizer's
meeting policy, and a policy may block ACS participants by name (`BlockedAnonymousJoinClientTypes`). The organizer's **Who can
bypass the lobby** decides whether the room waits in the lobby. A meeting of another organization is joined the same way, if
that organization lets guests in.

**Never joinable:** Teams meetings for personal use (`teams.live.com`), end-to-end encrypted meetings, webinars, town halls and
live events, and meetings in Microsoft's government clouds. Use Laptop mode for those.

**2028.** Microsoft is retiring Azure Communication Services as a standalone service on 2028-09-30. Joining Teams meetings is one of
the uses that stays supported, with a new major version of the calling library; a room will need a Croom update that moves to it
before that date.

### The link, in a booking and at the table

A Teams meeting is recognised by its link, by rule: its host is `teams.microsoft.com` or `teams.cloud.microsoft`, and it is either a
`…/l/meetup-join/…` link with its `context` part (what Outlook attaches to an invitation) or a `…/meet/<number>?p=<passcode>` link.
A link written with `http://` is joined over `https`.

- In a **Microsoft 365** booking, the Teams meeting Outlook attaches is the booking's link when the room joins Teams; a Zoom or Google
  Meet link, or a link on one of the room's Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk or Element Call servers, typed
  into the invitation still wins. In **Google Calendar** a Teams link in the event's text is joined the
  same way.
- At the table, type or paste the whole link into the box on the idle screen.
- A `teams.live.com` link is answered "This is a Teams meeting for personal use (teams.live.com), which a room cannot join: use
  Laptop mode", and a meetup-join link that lost its `context` part "This Teams link is incomplete: ask for the meeting's full
  invitation link". A Teams launcher page, a channel or a chat is not a meeting link.
- With the platform on but no key, or no library, a Teams link is answered at once with what is missing: "Teams needs the Azure
  Communication Services key: add it in Settings, Meetings", or "Teams needs Microsoft's calling library: download it in
  Settings, Meetings".

The room joins as the room: its name in the meeting is the room's name, or **Name in meetings** (Settings, Meetings) when that is
set, and its camera and microphone start as **Camera on at join** and **Microphone on at join** say. The room's own row in the
people list carries that name.

- **The lobby.** The table says "Waiting for someone in the meeting to let the room in" for up to five minutes. A refusal ends the
  join with "Someone in the meeting did not let the room in".
- **A meeting whose organization does not let guests in** ends the join with Teams' code: "Teams did not let the room in (code
  403/…). The meeting's organization may not let guests join: use Laptop mode for this meeting". Microsoft documents no single
  code for it, so the room cannot say more.
- **The key refused:** "Azure Communication Services did not accept the room's key: check it in Settings, Meetings".
- **Not let in, for any reason:** the table says why, the room lets go of the call and the TV goes back to its screensaver. The
  room is never left in a lobby with nobody at the TV to see it.

### In the meeting

Microsoft's library gives the room one picture per person and no layout, so the page lays out the meeting itself: a shared screen
large with the speaker beside it; otherwise **Speaker view** (whoever is speaking large, up to four others beside) or **Gallery
view** (a grid of up to nine); each picture with its person's name, and the room's own picture in a corner.

| The table | In a Teams meeting |
|---|---|
| **Mute**, **Turn camera off**, **Raise hand** | As on the other platforms, answered from the library's own events. A control the meeting does not allow the room (an attendee who may not unmute, say) is not drawn. |
| **Reactions** | Like, Heart, Laugh, Applause, Surprised, when the meeting allows them. |
| **Gallery view**, **Speaker view**, **Hide self view** | The page's own layout on the TV. |
| **Participants** | Names, **Muted**, **Hand raised**. |
| Under the meeting's title | "This meeting is being recorded.", "This meeting is being transcribed.", and "This meeting asks for consent to be recorded." The room never gives that consent itself. |
| **Magnify**, **TV**, **Touchpad**, the volume, the camera's presets and nudges | The room's own, as ever. |
| **Leave** | Hangs up; the room deletes the identity it joined with, which revokes its token. |

Not offered: **Chat** (it needs a second Microsoft library, which Microsoft retires in 2028), **Captions**, **Pin**, the **Host**
screen (a room joins as an external participant, which Teams makes an attendee), **Start recording**, **Lock meeting**, **End
meeting for everyone**, breakout rooms. The room does not share its screen. The camera's live picture on the table does not show
during a Teams meeting (the library opens the camera inside the page), and **Frame people** and Auto framing have no picture to
work from then.

The meeting ending for everyone takes the room back to its screensaver. Being removed is said ("Someone removed the room from the
meeting"), and so is a lost connection, with Teams' code. **Join again** is one tap; nothing retries by itself.

### What the room's page may load

The page is the room's own, served on the loopback address to the room's own browser only, at `http://localhost:<port>` (the
library refuses to start on `127.0.0.1`). Its content security policy lets it run only scripts the room serves itself, Microsoft's
library among them, never one from a CDN; start workers from blobs, as the library does; and reach only the domains Microsoft
lists for calling (`*.skype.com`, `*.microsoft.com`, `*.azure.net`, `*.azure.com`, `*.office.com`). Its permissions policy hands the
camera, the microphone, the speakers, autoplay and full screen to the page and to nothing else; it does not hand over the screen.
The token reaches the page once, never cached; the resource's key never leaves the agent. The library sends its own telemetry to
Microsoft, as its licence says.

### What was verified of Teams, and how

| What | How |
|---|---|
| The link forms the library takes, and the two it throws on | Microsoft's real library, loaded offline on 2026-11-30: a meetup-join link without `context` and a launcher link throw "The provided Teams meeting link is invalid." (400/40210), a `teams.live.com` link throws 400/40238. |
| The library under the page's policy | The same run: no violation; the hosts it tried were all in Microsoft's documented list. |
| The room's page, site and provider with the real library | The same run: the join went as far as it could with nothing reachable, and the provider said "Teams ended the call (code 410/3111: …)" and gave the TV back. |
| The download and its check | Against npm's registry, with the real archive. |
| Joining, the lobby, refusals, removal, the end for everyone, the controls, the layout, token renewal, leaving | Against a stand-in for the library written from its 2.0.0 type definitions (`tests/unit/meeting/acs_stub.py`). |
| The key's signature and the Identity API | Against a stand-in that checks Microsoft's documented HMAC signature. |
| **A real Teams meeting, a real ACS resource, sound and pictures, a Raspberry Pi** | **Never.** |

## Meeting notes

Meeting notes are the first of the AI features the [design note](../docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md)
sets out: a person at the table starts them for one meeting, the room says so for as long as it listens, and afterwards the
people there have a summary, the decisions, the action items and the words they were made from. **This version takes notes of a
meeting held in the room, with no call, and of a call on a Jitsi Meet server your organization runs and names in Settings**
([Notes of a call on your own Jitsi Meet server](#notes-of-a-call-on-your-own-jitsi-meet-server)). No other call allows notes: a
room in a Zoom, Google Meet or Teams call, or in a Jitsi Meet call on any other server, offers no **Take notes**, and a join stops
notes of a meeting in the room first. Nothing starts by itself, and none of it exists until the organization switches **Meeting
notes** on in **Settings** and sets both services. **Verified against stand-ins only**: a stand-in for `pw-record` and stand-in
services, never a real microphone in a real room, never a real hosted provider, never on a Raspberry Pi. The silence is cut out on
the room computer before the sound is sent ([Less sound sent](#less-sound-sent)), and the notes may also be mailed to the booking's
organizer, verified against a stand-in mail server only ([The notes by mail to the organizer](#the-notes-by-mail-to-the-organizer)), or sent
to a folder or a webhook your organization names, tested against stand-ins and against Nextcloud in a container ([The notes sent to your own tools](#the-notes-sent-to-your-own-tools)). How a room tells a call
(its name and its chat message) was also tried against a self-hosted Jitsi Meet in containers; nothing was recorded there. Where
your Jitsi server transcribes the call itself, a room can take that server's lines instead of recording the call, tested against a
stand-in only ([Words from your Jitsi server's own transcription](#words-from-your-jitsi-servers-own-transcription)). Tell the
people who use the room, and talk to your works council, where you have one, before you switch it on.

### Taking notes of a meeting in the room

1. **Off until switched on.** With **Meeting notes** off, or either service without an address and a model, nothing new shows
   anywhere: no **Take notes**, no `notes` in `/api/status`, no badge.
2. **The tap.** **Take notes** is on the idle screen's card, beside **Book room**, while the room is in no call and the laptop
   does not have its microphone. It opens a card, not a recording: "The room will listen to this meeting: to the people here.
   The sound goes to *whisper.lan, on this network*. The words go to *api.mistral.ai, outside this network*. The notes are kept 24
   hours for whoever scans the code. Tell everyone before you start." Then **Start taking notes** and **Cancel**. An address the
   room refuses (outside this network while **Allow services outside this network** is off, an `http://` one outside it, a name
   that cannot be found), a service with no key that needs one, or a room with no folder in memory to record into (below) starts
   nothing, and the card says why.
3. **Only at the room's table screen, over HTTPS.** Notes start, and the code to read them is shown, only at a table screen
   allowed in **Settings**, then **Devices**, that checked in within the last 30 seconds (the rule the camera's live picture
   follows, by the socket's own address), and only when that screen opens the room page over HTTPS
   ([HTTPS on the room's pages](#https-on-the-rooms-pages)): the link opens the notes, and over plain HTTP it would cross the
   network in the clear. A table screen on `http://…:8080/` shows the card and says so; anyone may still pause or stop.
4. **Telling the room.** While the room listens, the TV shows "This room is taking notes" in its lower right corner ("Notes
   paused" while paused), and the table's tile turns red with a **Taking notes** badge. `/api/status` carries
   `"notes": {"on": true, "paused": false}` and nothing else about the notes.
5. **Listening.** `pw-record --rate 16000 --channels 1 --format s16` takes the room's microphone (PipeWire's default source,
   which **Mic level**'s choice makes the room's microphone) into `$XDG_RUNTIME_DIR/croom-notes/`. The room records only when
   that folder is on a filesystem in memory (`tmpfs` or `ramfs`, read from `/proc/self/mountinfo`), never onto the card, and
   refuses to start otherwise: the installed unit sets `XDG_RUNTIME_DIR=/run/user/<uid>`, which systemd-logind mounts as tmpfs
   for the room's user while its autologin session is open; this was not checked on a room computer. A power cut loses the
   recording, by design. An hour of sound is 115 MB; `/run/user/<uid>` is usually limited to a tenth of the memory, so the room
   stops and writes the notes when less than 24 MB is left there (about 1 hour 40 minutes on a 2 GB Raspberry Pi).
   **Pause** ends the recording until **Go on**; nothing is recorded in between.
6. **Stopping.** Anyone at the table, with no PIN: **Stop and write the notes**, or **Stop and throw away** (asked twice), which
   deletes the recording and writes nothing. Three hours after the start the room stops and writes the notes by itself; so it
   does when the microphone stops recording, when the memory is nearly full, when a call is joined (the meeting screen then says
   "Notes stopped when the room joined a call.") and when the laptop takes the camera, microphone and speaker. A stop of the room
   software throws the recording away.
7. **The code.** While notes are taken and written, the table screen's card shows a QR code and the link under it. The page it
   opens says "The notes will be here when the meeting is over." and looks again every 20 seconds.
8. **Writing.** Each take is cut into pieces of ten minutes at most, each cut at the quietest half second of the minute before
   the limit (a plain energy measure), and sent to the speech service; a piece that fails is tried again, after waits of 5
   seconds growing to 5 minutes, until an hour has passed since the first failure. Each piece is deleted once it is words, and
   every piece left after an hour of failed tries: the meeting then has no notes, and the table says so. The words, each marked
   "In the room" with its time since the start, go to the language model with fixed instructions: write in the meeting's own
   language; a summary, the decisions, the action items with a name only when one was said, the open questions; invent nothing;
   say where the words were unclear. A model that says it read fewer tokens than the words can have at the fewest (one for each
   6 characters) read only the first part of the meeting, and makes no notes: "The model read only the first part of the meeting:
   its context length must be raised." A refusal, a reply that stopped at the length limit and words longer than the model's
   context make no notes either. The model is given **Language model time limit (seconds)** to answer; a request that runs out
   of time is tried again as the pieces are. The services are judged again by the rule of [On this network, or outside it](#on-this-network-or-outside-it)
   before anything is sent.
9. **Keeping.** The notes and, with **Keep the words with the notes** on, the words are one file in `/var/lib/croom/notes/`,
   mode 600 in a folder of mode 700, encrypted with AES-GCM under a key that is only in the link. The link is
   `https://<room>:8443/notes/<id>/<key>`: the id is 96 random bits and the key 128, both from Python's `secrets`. The file is
   named by the SHA-256 of the id, and the room never writes the key down: it holds the link in memory while the notes are taken
   and written, and lets go of it then. So the room's own user, a copy of the card and a later bug in a route cannot read a
   meeting's notes; only a holder of the link can. The file is deleted after **Keep notes for (hours)**, looked at every minute
   and at each start of the room software.
10. **Reading.** On the HTTPS port only: the notes, the words under **What was said** (each "In the room" with its time),
    **Copy**, **Download** (a text file), **Delete now** (asked twice; the file is deleted at once), the day and hour they will be
    deleted, and the line "Written by a language model from this room's recording. Check it against what you remember." The
    page sends no Referer and is not cached. A link that opens nothing (a wrong id, a wrong key, notes already deleted) is the
    404 of any unknown path, after the same steps: the id's hash is compared with every file's name in constant time, and a miss
    decrypts a dummy as a wrong key would be. The plain HTTP port serves no notes path. No route lists notes.
11. **What the journal and the dashboard learn.** The journal (`journalctl -u croom`, whatever the agent's level): that notes
    started, paused, went on and stopped, after how many minutes and why, which hosts the sound and the words went to, how many
    pieces, and until when the notes are kept; with the silence cut, how many seconds were recorded and how many sent; and that the
    notes were mailed or not, through which relay host and why, and sent or not to their destination, its host and why; never a word
    of them, never a link, never the organizer's address and never the destination's path. The access log (written with `-v` only)
    writes a notes page's path as `/notes/…` and no Referer. The dashboard learns nothing.

What leaves the room computer, case by case: with both services on your network, the sound of that one meeting goes to the
speech server and its words to the model's server, and nothing leaves your network; with a hosted speech service, the sound of
that meeting goes to that provider; with a hosted model, its words do. When the person at the table ticked the mail, the notes go
to the mail relay you named, for the booking's organizer; when they ticked the destination, the notes' text goes to the folder or
the webhook you named. Nothing goes to the project, and nothing to the dashboard.

### Notes of a call on your own Jitsi Meet server

A call is told before the room keeps a second of its sound, and a call that could not be told has no notes.

1. **Which calls.** Only a Jitsi Meet call ([Join Jitsi Meet on a server of your own](#join-jitsi-meet-on-a-server-of-your-own))
   on a server named under **Jitsi servers your organization runs** (`notes.jitsi_servers`, empty until you name one). Each must
   also be under **Jitsi Meet servers** on the Meetings page, which says only which servers a room may join and may well name
   `meet.jit.si`, a server that is not your organization's. Never a Zoom, Google Meet or Teams call. The server is the one the
   meeting's frame really comes from, as the TV's browser has it (the browser's own list of the page's frames, and the page's
   own address), read at the moment of starting and again at **Go on**: not a link's text. A server taken off the list while
   notes are taken stops them at the next look, five seconds at most.
2. **The tap.** In such a call, **Take notes** is in the meeting screen's top bar, beside **Magnify** (its picture alone while the
   bar also holds the next booking's warning). It opens the same card, which says "The room will listen to this meeting: to the
   people here and to the people on the call." and "First its name in the call becomes “Room name (taking notes)”, and it writes
   in the chat that it is taking notes." Notes start, as in a meeting in the room, only at the room's allowed table screen opened
   over HTTPS. In any other call the button is not there, and the start route refuses with the reason.
3. **Telling the call.** On **Start taking notes** the room first changes its name in the call to "Room name (taking notes)"
   (the IFrame API's `displayName` command) and waits for Jitsi's `displayNameChange` event for the room's own id with that name;
   then it writes to everyone in the chat "Room name is taking notes of this meeting with an AI model. Tell the room if you
   object: anyone there can stop it." (`sendChatMessage`) and waits for Jitsi's `outgoingMessage` with that text. Each has five
   seconds. Anything not confirmed in time: nothing is recorded, the name goes back, and the table says which Jitsi did not
   confirm ("The call could not be told, so nothing was recorded: Jitsi did not confirm the chat message."). The words are in the
   room's language. "Room name" is the name the room joined the call under, **Name in meetings** when it is set, and the name
   put back is that one. Jitsi keeps the first 50 characters of a name, so a long room name is shortened to keep "(taking notes)"
   whole. Every participant list and tile shows the name to people who join later. While notes are paused the name stays
   "Room name (taking notes)" and the chat is not told: the notes of the call are still under way, **Go on** resumes them, and
   the TV says "Notes paused".
4. **Listening.** Two streams side by side, into the same folder in memory: the room's microphone, as for a meeting in the room,
   and what the room's speaker plays, `pw-record --rate 16000 --channels 1 --format s16 -P '{ "stream.capture.sink": true }'`
   (PipeWire's default sink's monitor; PipeWire documents the property for its loopback module). That command was not tried on
   a room computer. Two streams take twice the memory: about 50 minutes on a 2 GB Raspberry Pi before the room stops and writes
   the notes. **Pause** stops both, **Go on** starts both.
5. **Writing.** Each stream's words keep their mark, "In the room" or "On the call", and their time, and are merged in time
   order for the model and for **What was said**. The model's fixed instructions gain one sentence: the room's microphone may
   also have picked up the call from the room's speaker, so the same words may appear under both marks, to be counted once.
   Whether the speakerphone keeps the call out of the microphone's stream is not known, and nothing removes the double.
6. **Stopping.** The table's **Leave** stops the notes and writes them before the room hangs up; the call ending, the room
   being removed from it, Jitsi losing the meeting, and the meeting's page changing stop and write them too. Whichever way notes
   stop, the room puts its name back and writes in the chat "Room name has stopped taking notes of this meeting." while it is
   still in the call, and it does so first when the room software stops (the room then leaves the call with the TV's browser).
   A call that is already over is not told; the room is no longer in it.
7. **What was verified.** The telling, against a stand-in for Jitsi's script taught to confirm, to swallow and to confirm late the
   name and the chat message (`tests/unit/meeting/test_jitsi_notes.py`), and the whole of it against stand-ins for the provider,
   `pw-record` and the services (`tests/unit/notes/test_room_call.py`, `tests/unit/control/test_notes_call_api.py`,
   `tests/unit/control/test_notes_call_page.py`). Against a self-hosted Jitsi Meet in containers (release `stable-11509-1`,
   `experiments/jitsi/real_notes.py`), with a second browser as the other person: the server read from the frame, the new name
   and the chat message each confirmed, the other person seeing the name and reading the message under it, the name back and the
   message that the room stopped, the message in French for a room set to French, a long name kept whole, and a room that left under the new name joining again under its own (Jitsi keeps its settings in the browser, but the join's name wins). Nothing was
   recorded there: no real microphone, speaker or room, and no real hosted provider.

### Words from your Jitsi server's own transcription

Since July 2026 a self-hosted Jitsi Meet server can transcribe a call itself, each person's microphone apart (Jitsi's
transcription service, `opus-transcriber-proxy`, to which the server's videobridge sends each person's sound), and send the lines
to everyone in the call. With **Take a call's words from your Jitsi server's transcription** switched on (`notes.jitsi_transcripts`,
off until you switch it on), a room takes those lines for its notes instead of recording the call. Decided by the owner on
2026-12-08 ([spec](../docs/superpowers/specs/2026-12-08-notes-from-jitsi-transcription-design.md)).

1. **Which calls.** The calls of [Notes of a call on your own Jitsi Meet server](#notes-of-a-call-on-your-own-jitsi-meet-server),
   and of those only one that Jitsi says its server is transcribing (the IFrame API's `transcribingStatusChanged`), when the card
   opens and again at **Start taking notes**. The room never starts or stops the server's transcription: the server transcribes
   every call, or someone in the call started it. Any other call on those servers is recorded as before. The card says which of
   the two the room will do before anyone taps: "The words come from meet.example.org's own transcription, which is running in
   this call: the room records nothing." and "Where that server sends the sound is set on the server; the room cannot see it." The
   tap on **Start** carries the way the card showed: when Jitsi's word has changed in between, nothing starts, nothing is told or
   recorded, and the card shows the other way first ("How the room would take these notes changed since the card opened, so
   nothing started: read the card again."). A take keeps its way once started.
2. **Nothing is recorded.** No `pw-record`, no sound in memory, nothing sent to the speech service, and **Cut the silence out
   before sending** does not apply. The call is told first, exactly as above: the room's name and the chat message, each
   confirmed by Jitsi, or nothing is kept.
3. **The lines.** The meeting's page hands the room each final line of the server's transcription (the IFrame API's
   `transcriptionChunkReceived`; the partial ones are dropped), and only while the room takes notes of that call. A line is kept
   when it comes after the call was told and while notes are not paused, once; its time is when it arrived, since Jitsi passes
   none. Each line is one person's microphone: the room's own is "In the room", one mark for everyone at its table; anyone
   else's is "On the call" with the name that person typed in the call, as the call's list of people has it ("On the call, Anna
   Schmidt"; a person the list does not have yet is "On the call" alone). Jitsi does not check that name, and a guest may type any:
   the model is told so. No voice is recognized. The lines are held in the room software's memory only, and a stop of the room
   software throws them away.
4. **Pause.** While notes are paused the room keeps no line, and the card says "The room keeps nothing while notes are paused":
   the server goes on transcribing for everyone else in the call, and the room cannot pause it.
5. **Writing.** The kept lines are the words. They go to the language model with the fixed instructions of a call and one
   sentence more: each line is one person's microphone, and a name is the one typed in the call, which nobody checked. The
   sentence that the room's microphone may also have picked up the call stays. The notes page and the mail say "Written by a
   language model from the transcription made by meet.example.org. Check it against what you remember."
6. **Stopping.** Every stop of a call above, and two more. Jitsi saying the call is no longer transcribed stops the notes and
   writes them from the lines kept ("Notes stopped when the Jitsi server stopped transcribing the call."). And no line at all within
   3 minutes of the telling stops them and writes nothing: Jitsi says a call is transcribed when its server has transcription on,
   not when lines reach the people in the call, so a server set up without `sendBack=true`, or whose transcription service cannot
   reach its provider, says it transcribes and sends none. The table then says "No words came from meet.example.org's
   transcription in 3 minutes, so the room stopped. The server may not be sending its lines to the people in the call.", the name
   goes back and the chat is told, and for the rest of that call the card offers the recording. A silence later, once lines have
   come, is not acted on. The 3 minutes are a starting value, not measured against a server.
7. **Where the sound goes.** In such a call the room sends no sound anywhere. The call's sound, the room's included, goes from the
   Jitsi server to the transcription service its administrator set up (OpenAI, Deepgram, Google Gemini, xAI, Mistral, or a server
   of your own that speaks OpenAI's realtime transcription protocol), under that provider's terms. The room cannot see which,
   nor where it is: it says neither "on this network" nor "outside this network" of it, and **Allow services outside this
   network** does not govern it. The server transcribes the call whether or not the room takes notes. The words still go to the
   language model you set, under [On this network, or outside it](#on-this-network-or-outside-it). The speech service is still
   needed: a meeting in the room, and a call whose server is not transcribing, are recorded.
8. **What the server's administrator enables** (Jitsi's handbook, Transcription): the transcription service with a provider's
   key; Prosody's room metadata `asyncTranscription`, which only a server module can set, and the room's
   `recording.isTranscribingEnabled`; Jicofo's `transcription.url-template` with `sendBack=true`; and `transcription: { enabled:
   true }` in `config.js`. While a call is transcribed it goes through the videobridge even with two people, and a call with
   end-to-end encryption is not transcribed.
9. **The journal** learns that the take was of the server's lines, on which server, how many lines were kept and how many were not
   (before the call was told, while paused, repeated): never a word of them and never a name.
10. **What was verified.** Against a stand-in for Jitsi's script taught `transcriptionChunkReceived` in the shape jitsi-meet's own
    code sends it (the line's fields under `data`, read in jitsi-meet's `modules/API/API.js` and `external_api.js` on 2026-12-08;
    the handbook shows them at the top, and the page takes either) and `transcribingStatusChanged`, in Chromium
    (`tests/unit/meeting/test_jitsi_notes.py`); and against stand-ins for the provider and the services, with a stand-in for
    `pw-record` that fails the test if it is started (`tests/unit/notes/test_room_lines.py`,
    `tests/unit/control/test_notes_call_api.py`, `tests/unit/control/test_notes_call_page.py`). **Never against a Jitsi server
    that transcribes**: no transcription service, no provider, no real room. That a line's id is the person's id in the call's
    list, that the videobridge's lines carry no name, how long a line takes to arrive, and whether the room's microphone also
    carries the far end, are read in Jitsi's code, not seen.

### Less sound sent

With **Cut the silence out before sending** on (`notes.cut_silence`, the default), the room computer cuts the silence out of each
piece before it goes to the speech service, so that fewer minutes are sent, and billed by a hosted service.

1. **The measure.** Silero VAD, a model of 2.2 MB that ships with the room (`src/croom/notes/models/silero_vad.onnx`, release
   v6.3, MIT License; its source and SHA-256 are in `CREDITS.md` beside it), run with the room's `onnxruntime` on one thread. It
   gives the chance of speech in each 32 ms of sound: speech from a chance of 0.5 until it falls below 0.35.
2. **What is kept.** Half a second before and after every stretch of speech, where the model is least sure (the soft beginning
   or end of a word, a breath). Then only a silence still longer than one second is cut: the pauses between sentences stay, no
   cut falls inside a word, and each join keeps a second of quiet between the two parts.
3. **The times stay true.** The piece sent carries the list of the stretches it keeps, and every time the speech service gives
   back is mapped through it to the meeting's own clock, so the words keep "In the room, 00:14:05" as it was said.
4. **A piece with no speech** (ten minutes at most) is not sent at all, and the notes page says "From 00:10:00 to 00:20:00 no
   speech was heard in the room, so nothing of it was sent." A meeting with no speech anywhere has no notes.
5. **In a call** each stream, the room's microphone and what its speaker plays, is cut by itself.
6. **If the measure fails** (the model cannot be loaded or run), the piece is sent whole, and the journal says so: the cut never
   stands between a meeting and its notes. The journal says, for each meeting, how many seconds were recorded and how many were
   sent, and how long the cutting took.
7. **What it risks.** Speech too quiet or too far from the microphone for the model may be taken for silence, and is then not
   in the words. Switch it off and every second is sent.
8. **What was measured.** On the four recordings that ship with the room and its tests, all read by a synthesized voice (Flite
   2.2's `slt`; no recording of a real person): 67.9 seconds recorded, 41.0 sent (`tests/unit/notes/silence-recording.wav`, four
   sentences with silences of up to 12 seconds between them, 33.3 to 13.5). The cutting took about 3.4 ms for each second of
   sound on one thread of an Intel Core i7-8700, a development PC and not a Raspberry Pi: about 12 seconds for an hour. How long
   it takes on a Raspberry Pi, and how well it tells a table microphone's speech from a real room's noise, were not measured.

### The notes by mail to the organizer

The notes may also be mailed to the organizer of the booking under way, through a mail relay your organization names. It is in
addition to the room's own encrypted copy, never instead of it. **Verified against a stand-in mail server written for the tests
only: no real relay, no real mailbox.**

1. **Off until switched on.** **Mail the notes to the organizer** (`notes.mail_enabled`, off), with **Mail relay**
   (`notes.mail_host`), **Mail relay port** (`notes.mail_port`, 587), **How the relay is reached** (`notes.mail_security`),
   **Mail relay user name** (`notes.mail_user`, blank for no sign-in) and **Sender's address** (`notes.mail_from`). The relay's
   password is the third field of the services' key file, `mail_password` ([The services' keys](#the-services-keys)).
2. **Who receives it: the booking's organizer, and nobody else.** Only when exactly one booking of the room's calendar (Google
   Calendar or Microsoft 365) is under way, not all day, and the calendar gives its organizer's address, which is not the room's
   own (its calendar's address, its room mailbox, a Google service account). A booking made at the door sign or the room page
   has the room as its organizer, and two bookings at once have no one organizer: no mail then. Never the attendees, never an
   address typed at the table, never one from the call. The organizer is taken when notes start.
3. **The tick, for each meeting.** The card on the table has a tick that is off each time it opens: "Also mail the notes to the
   organizer (anna@example.org) through mail.example.org, on this network", and under it "A mail is a copy the room cannot
   delete." The organizer's address is shown only to the room's allowed table screen over HTTPS, the rule of the code to the
   notes; every other screen sees "the booking's organizer", and while notes are taken that mail was asked for, not to whom.
   `/api/status` says nothing of it. With mail on and no organizer to mail, the card says so in one line and has no tick.
4. **Where the relay is**, by the rule of [On this network, or outside it](#on-this-network-or-outside-it): a relay outside this
   network is refused until **Allow services outside this network** is on, and must be reached with TLS, **STARTTLS** (the relay
   must offer it, or nothing is sent: never an unencrypted session instead) or **TLS** from the first byte. The relay's
   certificate and name are always checked against the room computer's trusted authorities, on your network as well: a relay
   with a certificate of your organization's own authority needs that authority in the room computer's trust store. A relay on
   your network may be reached with **No encryption**, and the notes then cross your network in the clear. Settings refuses a
   relay the rule refuses when it saves, and the room judges it again before each try and connects to the very address it judged.
5. **What is mailed.** Plain text, in the room's language: a subject with the room's name and the date; the notes; the stretches
   with no speech; the words only when **Keep the words with the notes** is on; the line "Written by a language model from this
   room's recording. Check it against what you remember."; and the day and hour the room deletes its own copy. **Never the notes
   link**: the link is the key to the room's copy.
6. **A mail is a copy the room cannot delete.** It is the organizer's, kept by their mailbox for as long as they keep it; **Delete
   now** on the notes page and the end of **Keep notes for (hours)** delete the room's copy only.
7. **When it cannot be sent.** A failure that may pass (the relay cannot be reached or drops the connection, a 4xx answer) is
   tried again after 30 seconds, 90 seconds and 3 minutes; a refusal that will not pass (the sign-in or the recipient refused, no
   STARTTLS, a certificate that does not verify, a relay the rule refuses) ends the tries at once. Then the notes page says, in
   words, that the mail could not be sent and why; nothing else changes. A stop of the room software while it tries gives it up.
8. **The journal** says that a mail was sent or could not be, through which relay host and why; never the recipient's address,
   never the password, never a word of the notes.

### The notes sent to your own tools

The notes may also be sent to one destination your organization names: a WebDAV folder (a Nextcloud folder first) or a webhook
signed by Standard Webhooks. It is in addition to the room's own encrypted copy and to the mail, never instead of them. **Tested
against stand-ins written for the tests, and the room's own sending code run once by hand against Nextcloud 35 and a receiver
using Standard Webhooks' own library, in containers on a development machine (2026-12-08); never a real organization's
Nextcloud, a receiver in production, a real room or a Raspberry Pi.**

1. **Off until chosen.** **Send the notes to** (`notes.send_kind`: `off`; `webdav`, **A WebDAV folder (Nextcloud)**; `webhook`,
   **A webhook**), with **Address** (`notes.send_address`), **User name** (`notes.send_user`, WebDAV only: `anonymous` for a file
   drop, which a blank also means there) and **What the table calls it** (`notes.send_name`, up to 60 characters). The password or
   secret is the fourth field of the services' key file, `send_secret` ([The services' keys](#the-services-keys)).
2. **A Nextcloud file drop is the setup to choose.** In Nextcloud, share the folder by link with **File drop** (upload only) and a
   password. The address is `https://cloud.example.org/public.php/dav/files/<token>/` (the token is the end of the share link), the
   user name `anonymous`, the secret the share's password. The room can then add files to the folder and can neither read nor list
   it (Nextcloud answers 405): whoever copies the room's card can add files there and read none of the earlier notes. Without a
   password the address alone would be the key, and the address is in `config.yaml`. An account's folder also works
   (`https://cloud.example.org/remote.php/dav/files/<user>/<folder>/`, the account's name and an app password, made in Nextcloud's
   own security settings or with `occ user:auth-tokens:add`), but the room's account can then read every file in it, and a folder
   another account shares with it comes with read as well. The folder must exist: the room makes none.
3. **A webhook** receives a `POST` of JSON signed as Standard Webhooks 1.0.0 says: `webhook-id` (`msg_` and 128 random bits, the
   same for every try of one meeting, so that a receiver keeps one copy), `webhook-timestamp` and `webhook-signature` (`v1,` and an
   HMAC-SHA256 with the `whsec_…` secret). The body is `{"type": "meeting_notes.written", "timestamp", "data": {"room", "language",
   "written_at", "room_copy_deleted_at", "notes", "silent", "words", "caution"}}`, `words` only when they are kept. The signature is
   the key, not the address: give an address with no token in its path or query, since the address is in `config.yaml`, and let the
   receiver check the signature (n8n, Node-RED or a short script with one of Standard Webhooks' libraries).
4. **Named at the table, ticked for each meeting.** The card has a second tick under the mail's, off each time it opens: "Also send
   the notes to the Sales team's Nextcloud folder (cloud.example.org, on this network)", and under it "A copy there is kept by
   cloud.example.org, and the room cannot delete it." The name is your words; the host and "on this network" or "outside this
   network" are the room's, so a misleading name still shows where the notes go. Every screen shows it: neither is anyone's personal
   data. While notes are taken: "The notes will also be sent to …"; afterwards, on the card and on the notes page: being sent, sent,
   or could not be sent and why. Any meeting may be sent, booked or not. `/api/status` says nothing of it.
5. **Where it is**, by the rule of [On this network, or outside it](#on-this-network-or-outside-it): outside this network the address
   must be `https://` and is refused until **Allow services outside this network** is on. `http://` only on your network, and the
   card then says the notes cross your network in the clear. An `https://` address's certificate is always checked against the room
   computer's trusted authorities, on your network as well. Settings refuses an address the rule refuses when it saves; the room
   judges it again before each try, connects to the very address it judged, follows no redirect and takes no proxy from the
   environment.
6. **What is sent.** The text the room keeps, in the room's language: the notes, the stretches with no speech, the words only when
   **Keep the words with the notes** is on, the line "Written by a language model from this room's recording. Check it against what
   you remember.", and the day and hour the room deletes its own copy. A WebDAV folder receives one Markdown file named like
   "2026-12-08 14-05 Room 3.md": the room and the minute, never a booking's title. **Never the notes link, never the organizer's
   address, never the booking's title, never the call's address, never sound.** It leaves once the room's copy is saved and the
   recording folder emptied, at the same moment as the mail. At most 1 MiB, under which three hours of words fit; with the words, a
   long meeting's webhook body is larger than the 20 KB Standard Webhooks recommends, and a receiver that refuses its size (413) ends
   the tries: turn the words off or raise the receiver's limit.
7. **A copy there is your organization's.** The room cannot delete it; **Delete now** on the notes page and the end of **Keep notes
   for (hours)** delete the room's copy only.
8. **When it cannot be sent.** Cannot connect, a dropped connection, a timeout, 408, 429, 500, 502, 503 and 504 are tried again after
   30 seconds, 90 seconds and 3 minutes (a `Retry-After` longer than the next wait is waited for, up to 5 minutes; a longer one ends the
   tries), each request given 30 seconds. 401 or 403 (the password or secret), 404 or 409 (the folder does not exist), 507 (no room
   left), 413 (too large), 410 (a webhook gone), a redirect or any other answer end the tries at once. In an account's folder a name
   taken is tried as "… (2).md" up to "… (9).md", and never overwritten; a name taken after a try whose answer was lost is the room's
   own file from that try, counted as sent. A file drop keeps both files then ("… (2).md"): it renames rather than refuses. The card
   and the notes page say, in words, that the notes could not be sent and why; nothing else changes. A stop of the room software
   during the tries gives them up: the room keeps no notes in the clear to send later.
9. **The journal** says that the notes were sent or not, to which host and why; never the address's path or query (a file drop's
   token), never the secret, never a word of the notes. The start line ends "; the notes will also be sent to <host>".
10. **Send a test**, on **Settings**' **Check** page, sends one request: a short file "Croom test, <room>, <date and time>.md" (it
    stays: a file drop does not let the room remove it), or a webhook of `type` `meeting_notes.test` with the room's name and no notes,
    and says what came back, in the room's words.
11. **Nextcloud's file drop and `X-Requested-With`.** The room sends `X-Requested-With: XMLHttpRequest` with every write, which
    Nextcloud's manual asks of a file drop. In the container run, a write without it was refused (401) once Nextcloud's outgoing
    server-to-server sharing was off, and taken while it was on.

### What you set up

**Settings**, then **AI & dashboard**, a group **Meeting notes**:

| Setting | Config (`notes:`) | What it is |
|---|---|---|
| **Meeting notes** | `enabled` (`false`) | Off until you switch it on. On, with both services set, the table offers **Take notes** for a meeting in the room with no call, and in a Jitsi Meet call on a server under `jitsi_servers` (each also under `meeting.jitsi_domains`; empty, no call allows notes). |
| **Speech service**, **Speech service address**, **Speech model** | `speech_kind` (`openai_compatible`), `speech_address`, `speech_model` | What turns sound into words: an OpenAI-compatible address, such as `http://speech.example.lan:8000/v1` for Speaches or vLLM on your network, or a hosted provider's `https://` address. The room adds `/audio/transcriptions`. |
| **Language model service**, **Language model address**, **Language model** | `text_kind` (`openai_compatible` or `anthropic`), `text_address`, `text_model` | What writes notes from the words: an OpenAI-compatible address (the room adds `/chat/completions`), such as Ollama, llama.cpp or vLLM on your network, or a hosted provider; or Anthropic's own interface, at the address you type (`https://api.anthropic.com`). |
| **Language model time limit (seconds)** | `text_timeout_seconds` (1200, 60 to 3600) | How long the room waits for the language model's answer, for the notes and for **Check**'s hour-long text. A model on a computer with no graphics card can take ten minutes or more to read an hour's words; a hosted provider answers in seconds. Each request to the speech service, a piece of ten minutes at most, is given 180 seconds. |
| **Language of the meetings** | `language` (`any`) | Told to the speech service; **Any** lets it find the language. |
| **Allow services outside this network** | `allow_outside` (`false`) | Off, the room refuses an address outside your network. |
| **Keep notes for (hours)** | `keep_hours` (24, 1 to 168) | How long notes stay on the room computer before they are deleted. |
| **Keep the words with the notes** | `keep_words` (`true`) | The words the notes are written from, kept beside them for the same time; off, the notes alone. |
| **Cut the silence out before sending** | `cut_silence` (`true`) | Before the sound goes to the speech service, the room computer finds the speech in it and sends only that, with half a second kept on each side; a stretch with no speech is not sent ([Less sound sent](#less-sound-sent)). Off, every second is sent. |
| **Keys of the services** | `credentials_path` | The key file, below. |
| **Mail the notes to the organizer** | `mail_enabled` (`false`) | Off until you switch it on; on, the card offers a tick for each meeting that is a booking with an organizer ([The notes by mail to the organizer](#the-notes-by-mail-to-the-organizer)). |
| **Mail relay**, **Mail relay port** | `mail_host`, `mail_port` (587) | The relay the room hands the mail to, a host name or an address. |
| **How the relay is reached** | `mail_security` (`starttls`) | `starttls` (required and verified), `tls` (from the first byte) or `none` (only for a relay on your network). |
| **Mail relay user name**, **Sender's address** | `mail_user`, `mail_from` | Blank user: no sign-in. The password is in the key file. |
| **Send the notes to** | `send_kind` (`off`) | `off`, `webdav` or `webhook`; chosen, the card offers a tick for each meeting ([The notes sent to your own tools](#the-notes-sent-to-your-own-tools)). |
| **Address**, **User name**, **What the table calls it** | `send_address`, `send_user`, `send_name` | The folder's or the webhook's address; WebDAV's user name (`anonymous` for a file drop); up to 60 characters the card shows. The password or secret is in the key file. |
| **Jitsi servers your organization runs** | `jitsi_servers` (empty) | The Jitsi Meet servers whose calls a room may take notes of, each also under **Jitsi Meet servers**; empty, no call allows notes ([Notes of a call on your own Jitsi Meet server](#notes-of-a-call-on-your-own-jitsi-meet-server)). |
| **Take a call's words from your Jitsi server's transcription** | `jitsi_transcripts` (`false`) | Off until you switch it on. On, a call on one of those servers whose own transcription is running has its words from that server's lines, and the room records nothing; where the server sends the sound, the room cannot see ([Words from your Jitsi server's own transcription](#words-from-your-jitsi-servers-own-transcription)). |

The room ships no address and no model's name: you type both. The config section is `notes`, not the first prototype's `ai`.
The settings apply at once: the room reads them again at each **Take notes**.

### On this network, or outside it

The room says where each service is from its address, and that is all it can say: it cannot know what the machine at the
address does with what it receives. An address is **on this network** when it is in the private ranges (`10.0.0.0/8`,
`172.16.0.0/12`, `192.168.0.0/16`, and IPv6's `fc00::/7`), the link-local ranges (`169.254.0.0/16`, `fe80::/10`) or the
loopback ranges (`127.0.0.0/8`, `::1`), or is a `.local` name or `localhost`. Any other name is placed by the addresses it
resolves to: on this network only when every one of them is. Everything else is **outside this network**.

- An address outside this network must be `https://`, and the room refuses it until **Allow services outside this network**
  is switched on. Settings refuses it when it saves (by the address's text, and in the room software by what a name resolves
  to), and **Check** refuses it again before it sends anything.
- An address on your network may be `http://`, as self-hosted servers mostly are: what is sent then crosses your network
  unencrypted. The setting's help says so.
- With a hosted service, what is sent goes to that provider, which keeps it under its own terms (most keep what they receive
  for about 30 days unless you have arranged otherwise). The sound is the more sensitive of the two; keeping the speech service
  on your own network is the better setup.

### The services' keys

`/etc/croom/notes-credentials.json`, mode 600, the room's user's, saved by the root helper from **Settings** (**Type the
keys**, **Upload** or **From USB stick**), as the room's other keys are:

```json
{"speech_key": "the speech service's key", "text_key": "the language model's key", "mail_password": "the mail relay's password",
 "send_secret": "the notes destination's password or secret"}
```

Any may be left out: a server on your network may need none, and Anthropic's needs one; `mail_password` is the mail relay's,
for the notes mailed to the organizer, and may hold a space; `send_secret` is the notes destination's password (a file drop's, or
an account's app password) or its webhook's `whsec_…` secret, held to the same rule. A typed field left blank keeps the
key the room has for that service. The keys are never in `config.yaml`, never written to the journal and never sent back to a
page, which is told only which services have a key and since when ("Keys for the speech service and the language model, saved
<date>"). The file is not encrypted on the card: whoever has the card has the keys, as [SECURITY.md](../SECURITY.md) says of
the others.

### Check

**Check the services**, under the form, uses the settings as they are saved and the keys from their file, and needs no
restart. It sends the speech service a recording that ships with the room (`src/croom/notes/check-recording.wav`: one sentence
read by a synthesized voice, made with Flite 2.2, Carnegie Mellon University's speech synthesizer, voice `slt`; 16 kHz, one
channel, 6.4 seconds), never the room's microphone. It sends the language model a short fixed text, then a fixed text as long as
the words of a one-hour meeting (about 9,000 words) with a code word at its start and another at its end. It says, for each:

- where it is ("whisper.lan, on this network");
- what came back: the speech service's words beside the sentence the recording says, and whether it gave times with them
  (Ollama, for one, gives none); the model's reply;
- whether the model read the long text whole. A model that reports fewer tokens than the text can have at the fewest (one for
  each 6 characters), or cannot name both code words, read only part of it: "The model read only the first part of a text as
  long as an hour's meeting: raise its context length." Ollama's default context of 4,096 tokens is such a case.

The long text is given **Language model time limit (seconds)**; the speech service and the short text, 180 seconds each. When
the long text runs out of time, Check says so and what to change: "A text as long as an hour's meeting: the model did not answer
within 1200 seconds, the Language model time limit. Notes of a long meeting may not be written in that time: raise the limit in
Settings, or use a faster server or a smaller model". A Check can then take longer than the 5 minutes Settings stays unlocked: it
goes on, and when its answer comes while the page is closed, the page shows it once, with the time it finished, when you open
**AI & dashboard** again on the same screen.

A failure is said in the room's own words (a refused key, too many requests or no credit, no such model, a timeout, a server
that cannot be reached, a refusal by the model, a reply cut at the length limit), never in what the server sent back, which can
repeat part of a key. The journal gets one line for each service: where it is, and whether it answered. With a hosted
provider, each Check is billed by it: a few cents at most with the models of section 8.2 of the design note. The route is
`POST /api/settings/notes/check`, behind the PIN, one at a time.

The two providers are one small interface each (`src/croom/notes/providers/`): `openai_compatible` sends
`POST <address>/audio/transcriptions` (asking for times with each piece of text, and asking again for plain `json` when a
server refuses that; an answer that is not the JSON asked for is a failure, "The speech service's answer could not be read as a
transcription", never words) and `POST <address>/chat/completions`, with `Authorization: Bearer <key>` when a key is set; `anthropic`
sends Anthropic's Messages call through Anthropic's Python package, one of the room software's dependencies, and has no speech
service. A model's refusal and a reply that stopped at the length limit are failures, never notes. The call is plain text in
and plain text out: no tools, no caching, no setting of how a model thinks, and no fallback to another model than the one you
named.

### Both services on a computer of your own

[deploy/meeting-notes-local](../deploy/meeting-notes-local/README.md) starts the speech service and the language model on one
computer of yours with Docker Compose: whisper.cpp's server and llama.cpp's server, with a profile for a computer with no
graphics card (`--profile cpu`) and one for an NVIDIA card (`--profile gpu`). A one-shot service downloads the two models and
checks their SHA-256; the servers download nothing themselves. In **Settings** the addresses are
`http://<that computer>:8000/v1` and `http://<that computer>:8080/v1`, the language model is `notes`, and no key is needed.
The room says both are on this network by their addresses, as above, and no more; the README says what the two servers were
seen to do, how long they took, and how to put them behind TLS. **Run in containers on one workstation, not with a real
room**: on that workstation's processor, with no graphics card, **Check** passed for the speech service, and the language
model read the text as long as an hour's meeting whole in 681 seconds, within **Language model time limit (seconds)** (1200 by
default; that run was given 1500 seconds by the same code). The graphics card profile was not tried.

### What was verified of the services, and how

| What | How |
|---|---|
| Both providers' requests and answers, times or none, a refused key (401), too many requests (429), no such model (404), a server error, a timeout, a refusal, a reply cut short, a model that read less than it was sent | Against a stand-in server (`tests/unit/notes/stand_in.py`) that answers `/v1/audio/transcriptions`, `/v1/chat/completions` and `/v1/messages` in the documented shapes and misbehaves on request. |
| The Anthropic call | Through Anthropic's real Python package (2.15) sent at the stand-in; the package's own client is held to the stand-in's request and reply shapes with its strict validation. |
| On this network or outside it, the refusals, the key never in a log, a page or `config.yaml` | Tests of the rule and of the Settings routes, with the root helper's real jobs on a temporary folder. |
| **Settings** and **Check** in a browser | The page tests, in Chromium at 1280 by 800, against the stand-in. |
| The language model's time limit, and a transcription that is not JSON | Against the stand-in, taught to answer the long text late and a transcription with text that is not JSON (`tests/unit/notes/test_check.py`, `test_openai_compatible.py`, `test_room.py`), and a Check that outlasts the unlocked minutes in Chromium (`tests/unit/control/test_settings_pages.py`). The default of 1200 seconds is from one run in containers on one workstation's processor with no graphics card, not with a room: Qwen3 4B Instruct read Check's hour-long text whole in 681 seconds. The answer that was not JSON was seen once from whisper.cpp's server on that workstation, for a ten-minute piece, and not seen again. |
| Notes of a meeting in the room: the card, Start, Pause, the two Stops, the three-hour limit, the microphone that stops and the memory that fills, the pieces cut at a pause, the tries again and the hour, the model that read only part, the encrypted file, the deleting on time, the folder emptied at every way out | Against phase 1's stand-in services and a stand-in for `pw-record` that writes a WAV which ships with the tests (`tests/unit/notes/room-recording.wav`), with a clock the tests hold (`tests/unit/notes/test_room.py`, `test_store.py`, `test_writing.py`, `test_recorder.py`). |
| The code for the table screen only, the notes page on the HTTPS port only, a wrong link as any 404, the access log and the journal, `/api/status` | Against the running listeners with real TLS handshakes (`tests/unit/control/test_notes_room_api.py`). |
| The table's card, the TV's badge and the notes page in a browser | The page tests, in Chromium at 1280 by 800 (and the notes page at a phone's 390 by 844), against the stand-ins (`tests/unit/control/test_notes_room_page.py`). |
| Notes of a call: which calls, by the server the frame comes from; the name and the chat message, each confirmed or nothing recorded; the two streams, marked and merged; every stop putting the name back | Against the Jitsi stand-in taught to confirm, to swallow and to confirm late (`tests/unit/meeting/test_jitsi_notes.py`), a stand-in for `pw-record` writing a second WAV for the call (`tests/unit/notes/call-recording.wav`, `test_room_call.py`), the running listeners (`tests/unit/control/test_notes_call_api.py`) and the meeting screen in Chromium at 1280 by 800 (`tests/unit/control/test_notes_call_page.py`). The name and the chat message were also tried against a self-hosted Jitsi Meet in containers (`experiments/jitsi/real_notes.py`). |
| A redirect or an environment proxy | Neither provider follows a redirect to another host, nor takes a proxy from the environment: tested with a second server standing for the other host. |
| whisper.cpp's and llama.cpp's servers | Tried once by hand, outside the tests, in containers on a development machine (2026-11-30). whisper.cpp's server (model `base.en`, run with `--inference-path /v1/audio/transcriptions`) took the room's request and gave the words of the recording, with times. llama.cpp's server answered the short text; with a context of 4,096 tokens it refused the long text with a 400, which Check says as "longer than the model's context"; with 20,000 and a model of 0.5 billion parameters it said it read 12,465 tokens and did not give back the code words; a model of 1.5 billion did not answer within Check's 180 seconds on that machine's processor. |
| The Compose file in `deploy/meeting-notes-local` | Run in containers on one workstation with no graphics card, not with a real room (2026-12-07 and 2026-12-08): started from an empty volume, then the room's own Check code run against it. The speech service passed; the language model answered the short text and read the hour-long text whole, with both code words, in 681 seconds when given more than the 180 seconds Check then gave it; the language model's limit is now a setting, 1200 seconds by default. Both servers answered with no network at all. The graphics card profile was not tried. ([Both services on a computer of your own](#both-services-on-a-computer-of-your-own)) |
| The silence cut out: no sentence losing a sample, the long silences cut and the short pauses kept, the times mapped back, a piece with no speech not sent, a measure that fails, each stream of a call by itself | With Silero VAD itself and a recording of known speech and silences read by a synthesized voice (`tests/unit/notes/silence-recording.wav`, made by `make_silence_recording.py`; `tests/unit/notes/test_silence.py`). |
| The mail: where the relay is, STARTTLS required and verified, TLS from the first byte, no encryption on this network only, a certificate not trusted, a refused sign-in or recipient, a dropped connection and the tries, only the organizer as recipient, never the link, the address in no log | Against a stand-in mail server written for the tests (asyncio, with a certificate the tests make; `tests/unit/notes/smtp_stand_in.py`, `test_mail.py`, `test_room_mail.py`), the running listeners with a stand-in calendar (`tests/unit/control/test_notes_mail_api.py`) and the card and the Settings group in Chromium at 1280 by 800 (`tests/unit/control/test_notes_mail_page.py`, `test_settings_pages.py`). |
| The notes sent to a folder or a webhook: the rule, the address judged the one connected to, no redirect, no proxy from the environment, the certificate checked, every answer of the tries, a name taken, an answer lost, the file drop's header, the signature, the size, never the link or sound, the secret in no log | Against a stand-in WebDAV server and webhook receiver written for the tests (aiohttp, with a certificate the tests make, answering as Nextcloud 35 was found to; `tests/unit/notes/destination_stand_in.py`, `test_destination.py`, `test_room_destination.py`), the running listeners (`tests/unit/control/test_notes_send_api.py`), and the card, the notes page and the Settings group in Chromium at 1280 by 800, the card with both ticks in every language (`tests/unit/control/test_notes_send_page.py`, `test_settings_pages.py`). The signature is held to a value made by Standard Webhooks' own library (`standardwebhooks` 1.4.2, in a container: `experiments/notes-destinations/signature_vector.py`). |
| The notes sent to Nextcloud and to a receiver | Run once by hand on 2026-12-08 (`experiments/notes-destinations/`): the room's own sending code against Nextcloud 35.0.3 (`nextcloud:apache`, SQLite) behind a TLS proxy, and a receiver checking with `standardwebhooks` 1.4.2, both in containers on a development machine. An account's folder took the file, a second one of the same name went to "… (2).md", an answer dropped by the proxy was counted as sent from the name taken, a missing folder, a wrong app password and a full quota ended the tries; a file drop took the file and answered 405 to reading and listing, kept two files after a lost answer, and refused a write without `X-Requested-With` once outgoing server-to-server sharing was off; the receiver verified the room's request after a 503, with the same id, and refused a changed byte. |
| **A hosted provider (OpenAI, Anthropic, Mistral and the others), Speaches, vLLM, Ollama, a Raspberry Pi** | **Never.** No real provider was called. |
| **A real mail relay or mailbox** | **Never.** No mail left the test machine. |
| **A real organization's Nextcloud or WebDAV server, a webhook receiver in production** | **Never.** Only the stand-ins and the containers above. |
| **A real microphone, `pw-record` itself, a real room, `/run/user/<uid>` on a room computer** | **Never.** No test records a microphone. |

## The room's state for building systems (MQTT)

A building's own systems (Home Assistant, a building management system behind an MQTT broker) can learn from the room whether it is
booked and in use, to drive the light, the heating or the air. When you switch it on, the room publishes a few facts to an MQTT
broker your organization names, and Home Assistant finds them by itself through its MQTT discovery. **Off until you switch it on:
until then no connection is opened and nothing is sent.** The room sends and subscribes to nothing, so nothing reaches the room
from the broker. **Tested against a stand-in broker written for the tests, and once by hand against Eclipse Mosquitto and Home
Assistant in containers; never against a building's real broker or system, and never on a Raspberry Pi.**

### What is sent, and nothing else

Under `croom/<room id>/`, each retained, at QoS 1:

| Topic | Payload |
|---|---|
| `status` | `online`; `offline` as the connection's last will and when the room software stops |
| `booked` | `ON` while a booking of the room's calendar is under way (with a meeting link or without), else `OFF` |
| `in_use` | `ON` while a call is joined or joining, the laptop has the room's camera and microphone (Laptop mode), or **Count the people in the room** saw someone at its last look; else `OFF` |
| `people` | The number counted at the last look, or `None` when it is not known; **only while Count the people in the room is on** |
| `next_start` | The start of today's next booking, as `2026-12-07T14:00:00+01:00`, or `None` |
| `next_title` | Its title, or `None`; **only while Send the next booking's title is on** (off by default) |

Never a picture, a sound, a person's name (organizer, attendees, who booked), a meeting link, the room's address or the
calendar's. The room's name is in the discovery messages, as the device's name. A fact that is off (the count, the title) is
taken off the broker, its discovery message and its state replaced by empty retained messages, at each connection and when it is
turned off. The room id is `croom_` and the first 12 hex digits of the SHA-256 of the room computer's `/etc/machine-id`: it stays
the same when the room is renamed, and it is not the machine id itself.

**Home Assistant** finds a device named as the room, with **Booked**, **In use** (an occupancy sensor), **People** (a measurement,
in people), **Next booking** (a timestamp) and, while the title is on, **Next booking's title**. Their discovery messages are
retained on `<prefix>/binary_sensor/croom_<id>/<fact>/config` and `<prefix>/sensor/croom_<id>/<fact>/config`, the prefix being
`homeassistant` unless you changed it. When the room is gone the broker publishes its retained `offline`, and the entities show
as unavailable rather than their last state. An entity you delete by hand in Home Assistant comes back at the room's next
connection, since its discovery message is retained; to take the room away, switch it off and clear its topics on the broker
(`mosquitto_pub -r -n -t <topic>` for each).

### The broker, and how it is reached

- **TLS** (`tls`, the default, usually port 8883): TLS 1.2 at least, the broker's certificate and its name checked against the
  room computer's trusted authorities, with no way to skip it. A broker with a certificate of your organization's own authority
  needs that authority in the room computer's trust store.
- **No encryption** (`none`, often port 1883) only for a broker on this network, by the rule of
  [On this network, or outside it](#on-this-network-or-outside-it): **Settings** refuses it for a broker whose address is outside
  when it saves, and the room judges the broker's name again at each connection, by what it resolves to then, and connects to the
  very address it judged. The room's state then crosses your network in the clear.
- **A user name and password**, when the broker asks for them: **MQTT user name** in **Settings**, and the password in
  `/etc/croom/mqtt-credentials.json`, mode 600, the room's user's, saved by the root helper from **Settings** (**Type the
  password**, **Upload** or **From USB stick**) as the room's other keys are: `{"password": "..."}`. It is never in `config.yaml`,
  never written to the journal and never sent back to a page.
- **When the connection fails or drops**, the room tries again after 5 seconds, then waits twice as long each time, up to a minute;
  a refusal by the broker is said once in the journal and in **Check**. The room keeps the connection alive every 60 seconds, and
  ends it when the broker does not answer within 15. At each connection it sends `online`, every discovery message and every fact;
  then it looks at its state every 5 seconds and sends what changed.

### What you set up

**Settings**, then **AI & dashboard**, a group **Building systems (MQTT)**. The settings apply when the room software restarts.

| Setting | Config (`building:`) | What it is |
|---|---|---|
| **Send the room's state to an MQTT broker** | `enabled` (`false`) | Off until you switch it on. |
| **MQTT broker**, **MQTT broker port** | `broker_host`, `broker_port` (8883) | A host name or an address, without `mqtts://`. |
| **How the broker is reached** | `security` (`tls`) | `tls` or `none` (only for a broker on your network). |
| **MQTT user name**, **MQTT password** | `user`, `credentials_path` | Blank user: no sign-in. The password is in the key file above. |
| **Home Assistant discovery prefix** | `discovery_prefix` (`homeassistant`) | Where Home Assistant looks for new devices. |
| **Send the next booking's title** | `send_title` (`false`) | Off: the next booking's start is sent, never its title. |

The facts come from the room page's own state, the one `/api/status` draws from: a room whose room page is off sends nothing.
**Check**, then **Building systems** says which broker, whether the room is connected, since when and with which TLS version, or
why not, and the topics it publishes; it opens no connection of its own, and never says the password.

### What was verified, and how

| What | How |
|---|---|
| The client: CONNECT with its will, user name and password, QoS 1 and its PUBACK, the keep alive, a broker that refuses, never answers or drops the connection, a certificate that does not verify | Against a stand-in MQTT broker written for the tests, plain and with TLS under a test authority (`tests/unit/building/`). |
| What is sent, and only that; the count and the title added and taken away; the reconnection and its waits; nothing while it is off | The same stand-in; the list of topics and payloads is held by `tests/unit/building/test_publisher.py`. |
| **Settings**, the password file, **Check** and the facts | Tests of the schema, of the root helper's real jobs on a temporary folder, and of the room page's state. |
| Eclipse Mosquitto and Home Assistant | Tried once by hand, outside the tests, in containers on a development machine (2026-12-07): the room software's client connected to Mosquitto 2.1.4 with TLS 1.3 and a password, and Home Assistant 2026.12.1 found the device and its entities, showed their states, an unknown for `None`, unavailable once the room stopped, and took the title away when it was turned off. |
| **A building's real broker or building management system, a Raspberry Pi** | **Never.** |

## Report a problem from the table

A person at the table can tell IT that something is wrong: **Report a problem** opens a ticket in your organization's own helpdesk
(GLPI, Zammad, a mail address or a webhook), sent by the room itself, with what the room knows of its own state, so IT does not have
to ask. **Off until you switch it on: until then the table shows no button and nothing is sent.** The room sends only when a person at
the table presses **Send**, and when someone presses **Check** in **Settings**; nothing goes through the dashboard, and the Croom
project receives nothing. **Tested against stand-ins for GLPI's and Zammad's APIs, a stand-in mail relay and a stand-in webhook,
written for the tests, and once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers on a development machine;
never against an organization's real helpdesk or mail relay, in a real room, or on a Raspberry Pi.**

### At the table

**Report a problem** is an item of **Options**, and a second button under a failed join's error, while it is on. Three steps:

1. **What is wrong?** Nine large buttons: Sound, Camera, TV, Joining or in a call, Bookings, Door sign, Table screen, Laptop mode
   (only in a room with Laptop mode) and Something else.
2. **A note**, optional: one field the on-screen keyboard types into, 500 characters at most; **Skip** or **Next**.
3. **Send**, under two sentences that say what goes with the report: "Sent with it: the room's name, place and address on the
   network, its software, what it is doing now, its table screen and door signs, and the problems it has noted. Never a picture or a
   sound, and nothing said, shown or named in a meeting: only whether a call is under way, on which platform, and its error."

The answer: "Sent. Ticket 1234." (the helpdesk's number; "Sent." for mail or a webhook, which give none); "Not sent yet: the room
tries again for an hour." when the helpdesk could not be reached; "Reported 4 minutes ago (ticket 1234)." when a report was sent less
than 10 minutes before; "Not sent: the helpdesk refused it. Tell IT." when the helpdesk refused it. The page goes back to where it
was after 10 seconds, or at a tap. The steps and their answers are in the room's language, like the everyday screens
([The room's language](#the-rooms-language)); the ticket is in English.

### What is sent, and nothing else

The ticket's title is "Croom: Sound problem in Lab" (the category's word, or "Croom: problem in Lab" for Something else), and its body
says, in plain English text:

- **The category and the note**, the person's own words, cut to 500 characters.
- **The room**: its name, its location, the **Asset tag of the room computer** when you set one, and the room page's address on the
  network.
- **Its software**: the Croom version, the commit the room computer runs, when it was installed and the commit before it, the last
  update's state and time, whether it is a Raspberry Pi or a PC, and the operating system's name.
- **Now**: whether a call is under way, joining or failed and on which platform, never its title, link, meeting ID or people; the
  calendar's kind, whether it is reached and since when it is not; the TV (set up, paired, answering, on, a refused key); the speaker,
  microphone and camera the room uses, by their names; Laptop mode (who has the camera); the dashboard's connection; whether HTTPS is
  on; whether building systems are connected; whether Meeting notes are offered.
- **Its table screens and door signs**, as the dashboard is told of them: kind, name, joined or waiting, online, when seen, version,
  what it cannot do and its last update's state; never a device's token, address, job or photograph.
- **The problems it has noted**: each part's own problem (the failed join's error, the calendar's and the bookings', the TV's, Laptop
  mode's, the dashboard's, HTTPS's, building systems', a key file that cannot be used), newest first, ten at most, each one line of 300
  characters at most, with links replaced by `<link>`, mail addresses by `<address>`, and today's bookings' titles and organizers by
  `<booking>`.
- **The log**: how many warnings and errors the room software wrote in the last 24 hours, two numbers and never a line of it, and where
  to read it (`journalctl -u croom`, or **Settings**, then **Logs**).

The same report goes as a JSON file, `croom-report.json`: attached to the Zammad ticket and the mail, and as the webhook's body.
Never a picture or a sound, the camera's or a door sign's; nothing said, shown or named in a meeting (its title, chat, participants,
dialogs); notes; the people count; a booking's title or organizer; a key, a PIN or a password; a Wi-Fi name.

### The helpdesks

| Way | What the room does | The room's account |
|---|---|---|
| **GLPI** | Its legacy REST API, `apirest.php`: `initSession` with the account's remote access key (`Authorization: user_token`) and GLPI's App-Token when GLPI asks for one, `POST Ticket` (an incident, at **GLPI urgency**, in **GLPI category** when it is not 0, with the account itself as requester), then `killSession`, also after a failure. GLPI's API names no requester by itself, so the room asks `initSession` for the session, for the account's ID alone (it reads up to 1 MiB of it; a session larger than that, or one it cannot read, opens the ticket with no requester). | A Self-Service account of its own, with a remote access key; **Enable login with external token** on in GLPI's API settings; and an API client whose addresses take in the room computers (GLPI's own client takes its own computer alone), with an App-Token if you want one. **Check** warns when the account's profile has GLPI's central interface: it can do more than open tickets. |
| **Zammad** | `POST /api/v1/tickets` with the account's token (`Authorization: Token token=`), in the **Zammad group**, the article from the customer, with the JSON attached. | A customer account of its own with a token of its own, with `ticket.customer`. Zammad's Customer role cannot make tokens (it lacks `user_preferences.access_token`): give the account a role of its own with that one permission, then make the token as the account (in its profile under **Token Access**, or with `POST /api/v1/user_access_token` signed in as it, as the run below did). **API Token Access** is on in a new Zammad. **Check** warns when one of the account's roles is named Agent or Admin: Zammad's `users/me` names no permissions, so a role of another name with an agent's or an administrator's permissions is not caught; give the account Customer and the token role alone. |
| **Mail** | A mail to **Helpdesk's mail address**, from **Sender's address**, through **Mail relay**, as the meeting notes' mail goes: STARTTLS (never sent without it when it is chosen), implicit TLS, or no encryption on this network only; the JSON attached. Many helpdesks turn such a mail into a ticket (GLPI's and Zammad's mail receivers among them). | The relay's user name and password, when it asks for them. |
| **Webhook** | `POST` to the address of `{"event": "problem_report", "report": {...}, "text": "..."}`, with `Authorization: Bearer` and the token when one is saved; any 2xx answer is taken as sent. | Whatever the receiver asks; the room never follows a redirect. |

**The key** is in `/etc/croom/helpdesk-credentials.json`, mode 600, the room's user's, saved by the root helper from **Settings**
(**Type the keys**, **Upload** or **From USB stick**) as the room's other keys are: `{"helpdesk_token": "...", "glpi_app_token":
"...", "helpdesk_mail_password": "..."}`, each optional (the token is GLPI's remote access key, Zammad's token or the webhook's bearer
token). It is never in `config.yaml`, never written to the journal and never sent back to a page. A field left blank in **Type the
keys** keeps what the room has. Anyone who can read the room computer's files can use the key: give the room an account that can only
open tickets.

### On this network, or outside it

The helpdesk and the relay follow the meeting notes' rule ([On this network, or outside it](#on-this-network-or-outside-it)): an
address outside this network is refused while **Allow services outside this network** is off, and one outside it must be `https://`
(the relay: TLS). The room judges the name again when it sends, by what it resolves to then.

### Sending, the tries again, and the limits

The room sends at once and answers the table within 15 seconds: up to 3 to put its state together, 12 for the send. **A report the
helpdesk could not take** (unreachable, no answer, a 429 or a 5xx) is kept in memory and tried again 1, 5, 15 and 60 minutes after the first try, then dropped with a line in the log;
three are kept at most (a fourth drops the oldest), and a restart of the room software drops them, with a line in the log. **A
refusal** (a wrong key, a missing right, a 4xx, a redirect) is not tried again: the table says so, and the journal says why (the table
is never told the helpdesk's address; the journal names it). **A send that outlasts the 12 seconds is not cut**: the table is told the
room tries again, and the next try waits for that send's own answer first, so a slow mail relay (the room waits up to 30 seconds for
one) or helpdesk that takes the report after all is not sent it twice. **A retry can open a second ticket** when the helpdesk made the
first one and its answer was lost: neither GLPI's legacy API nor Zammad's takes a key that would make a repeat harmless. If the room
could not put its state together, nothing is sent, the table says so, and the report does not count against the limits below.

The room page is open to anyone on the local network over plain HTTP, so anyone there can press **Send**: **one report in 10 minutes
and 12 in 24 hours per room**, and the note cut to 500 characters. That bounds what a person on the network can do to the helpdesk
to 12 tickets a day per room, each with the room's real state.

### What you set up

**Settings**, then **AI & dashboard**, a group **Report a problem**. The room reads the settings when it sends, so a change applies
at once.

| Setting | Config (`helpdesk:`) | What it is |
|---|---|---|
| **Report a problem** | `enabled` (`false`) | Off until you switch it on. |
| **Helpdesk** | `kind` (`glpi`) | `glpi`, `zammad`, `mail` or `webhook`; the page shows the chosen one's settings. |
| **Helpdesk address** | `url` | GLPI's `apirest.php` address, Zammad's address, or the webhook's. |
| **Allow services outside this network** | `allow_outside` (`false`) | As above. |
| **GLPI urgency**, **GLPI category** | `glpi_urgency` (3), `glpi_category` (0) | 1 (very low) to 5 (very high); a category's ID, or 0 to leave it to GLPI's rules. |
| **Zammad group** | `zammad_group` (`Users`) | The group the ticket goes to. |
| **Helpdesk's mail address**, **Mail relay**, **Mail relay port**, **How the relay is reached**, **Mail relay user name**, **Sender's address** | `mail_to`, `mail_host`, `mail_port` (587), `mail_security` (`starttls`), `mail_user`, `mail_from` | For a mail. |
| **Asset tag of the room computer** | `asset_tag` | In the report, for IT's inventory. |
| **Helpdesk key** | `credentials_path` | The key file above. |

**Check**, then **Report a problem** opens no ticket: for GLPI, `initSession`, `getActiveProfile` (the profile's name and interface)
and `killSession`; for Zammad, `GET /api/v1/users/me` (the account's roles); for mail, a connection and a sign-in to the relay, and no
mail; for a webhook, a `POST` of `{"event": "check"}` with nothing of the room. Each failure says what to change, and the key is never
part of what it says.

### What was verified of Report a problem, and how

| What | How |
|---|---|
| The report, field by field; nothing planted in the room (a meeting title, a Zoom link with its passcode, a Jitsi link, an organizer's address, a booking title in a calendar problem, a people count, a device token, a Wi-Fi name and password, a camera picture, a sign's photo, notes, log lines) in the GLPI body, the Zammad request, the mail's parts or the webhook's JSON | Tests on a room made of stand-ins (`tests/unit/report/`). |
| GLPI, Zammad and the webhook: the requests, each refusal to its words, a 207, a 5xx tried again, a redirect refused, **Check** and its warnings | Against stand-ins written for the tests from GLPI's and Zammad's documents (`tests/unit/report/stand_in.py`), and made to answer as the servers of the run below did. |
| Mail: STARTTLS required, the attachment, a busy relay tried again, **Check**'s sign-in | Against the meeting notes' stand-in relay. |
| The limits and the tries again | On a clock of the tests' own. |
| The table's steps, in English and in the ten languages, at 1280 by 800 with the keyboard open | Browser tests (`tests/unit/control/test_report_page.py`). |
| GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1: the room's own code, **Check** and a report, the ticket read back as the administrator | Run once by hand on 2026-12-08 (`experiments/helpdesks/`), in containers on a development machine, over plain HTTP on the loopback address: GLPI from GLPI's own image with MariaDB, Zammad from the images of `zammad-docker-compose` (PostgreSQL, Elasticsearch, Redis, memcached). The rooms' accounts and their keys were made through each helpdesk's own API, as an administrator would. GLPI, both versions: the ticket's title; its content as the room sent it, and GLPI's ticket page showing a note's accents, quotes, `<`, `>` and `&` as written, one line per field; an incident at the urgency and category set; the rooms' account its requester; `killSession` ending the session; no App-Token, a wrong one, a wrong key and login with a key switched off each refused in the room's words; **Check** naming Self-Service, and warning for a Super-Admin's key; the Self-Service account refused another user's ticket and the list of users. That run found that GLPI's API gives a ticket no requester unless it is told one: the room now names its account. Zammad: the ticket in its group, the rooms' account its customer, one article from the Customer, of type web, not internal, in plain text, with `croom-report.json` the report field by field; a plain customer refused a token until given `user_preferences.access_token`; a wrong token and a group that does not exist refused (401, 422) and not tried again; **Check** naming the roles, and warning for an administrator's token; the customer's token refused another customer's ticket and user, and listed only its own tickets and itself. None of the things planted in the room was in a ticket. |
| **An organization's real helpdesk or mail relay, GLPI or Zammad over HTTPS, a mail turned into a ticket by a helpdesk's mail receiver, a real room, a Raspberry Pi** | **Never.** |

## Configure a room

`deploy/rooms/` holds one config per room with placeholders, and its README
lists the values to replace. Once the room runs, **Settings** on the table screen
edits the same file, `/etc/croom/config.yaml`, through the root helper: every
value is checked first, the five versions before are kept as `config.yaml.1` to
`config.yaml.5`, and a comment in a hand-written file is lost at the first save
(this table holds the explanations). The sections that matter:

| Section | Keys | Notes |
|---|---|---|
| `room` | `name`, `location`, `company`, `language` | The name is shown on the page, the sign and the dashboard. `language` is the language of the room's own screens, `en` (the default), `fr`, `de`, `es`, `pt`, `nl`, `ja`, `zh`, `ar`, `fa` or `id` ([The room's language](#the-rooms-language)); any other value is English. A `timezone` line that an older config has here is not read: the room's time zone is the room computer's own, which **Settings**, **Room** shows and sets. `company` is the organization's name beside the logo on the door sign: blank unless you set it, and a blank one (`company: ""`) shows the logo alone. |
| Door sign settings (not in the config file) | `sign_background` | Chosen on the room page under **Options**, then **Door sign**: `skyline` (the default), `capitol`, `tower`, `bridge`, `pool`, `star`, `hills`, `stadium` or `plain` (the navy alone). Kept in `control-settings.json` under the data directory, with the screensaver's choice, and read by the sign from `/api/status`, so every door sign of the room follows it. The photographs are in `src/croom/control/static/backgrounds/`, with their authors and licences in `CREDITS.md`. A room that has photographs of its own ([Your own photographs on the door sign](#your-own-photographs-on-the-door-sign)) offers them on the same screen, under **Your pictures**, and the setting then holds the picture's key (`own-` and 16 hex digits). |
| Door sign settings (not in the config file) | `sign_scores` | The schools whose football scores run along the bottom of the sign, any of `texas`, `michigan`, `texas_am` and `missouri`; empty, the default, is off. Chosen under **Options**, **Door sign**, **Football scores** and kept in `control-settings.json`. While any is on, the agent reads each school's schedule from ESPN's public feed (`site.api.espn.com`, no account or key) every ten minutes, so the device needs outbound HTTPS to it. |
| `meeting` | `platforms: [zoom, google_meet]`, `display_name`, `zoom_credentials_path`, `google_profile_dir`, `kiosk`, `meet_api_domain`, `jitsi_domains`, `jitsi_credentials_path`, `teams_credentials_path`, `bigbluebutton_domains`, `lasuite_meet_domains`, `nextcloud_talk_domains`, `element_call_domains`, `element_call_credentials_path`, `element_call_guest` | Which links the room can join; joins are limited to those platforms' hostnames, and for `jitsi` to the servers `jitsi_domains` names (none by default; `jitsi_credentials_path` is the key of a server that asks for a token), see [Join Jitsi Meet on a server of your own](#join-jitsi-meet-on-a-server-of-your-own), and for `bigbluebutton` to the servers `bigbluebutton_domains` names (none by default), see [Join BigBlueButton on a server of your own](#join-bigbluebutton-on-a-server-of-your-own), and for `lasuite_meet` to the servers `lasuite_meet_domains` names (none by default), see [Join La Suite Meet on a server of your own](#join-la-suite-meet-on-a-server-of-your-own), and for `nextcloud_talk` to the servers `nextcloud_talk_domains` names (none by default), see [Join Nextcloud Talk on a server of your own](#join-nextcloud-talk-on-a-server-of-your-own), and for `element_call` to the servers `element_call_domains` names (none by default; `element_call_credentials_path` is the room's Matrix account, and `element_call_guest`, false by default, joins as a guest where the account cannot sign in), see [Join Element Call on a server of your own](#join-element-call-on-a-server-of-your-own). `platforms` is a list: a bare word (`platforms: zoom`) is that one platform, and a value that is not a list (`platforms: no`, which YAML reads as false) is replaced by the default list, `google_meet` and `zoom`, with a warning in the journal. Those two are the platforms a room joins unless its config names more: `jitsi` joins Jitsi Meet on the servers `jitsi_domains` names, and `teams` joins Teams through the Azure Communication Services key `teams_credentials_path` names and Microsoft's calling library downloaded in **Settings**, see [Join Microsoft Teams through Azure Communication Services](#join-microsoft-teams-through-azure-communication-services). A config written by hand may also name `webex`: the room then tries its links with the first prototype's join code, which is untested and not supported, and says so in the journal at each start; no default names it (`teams` was in the default list until November 2026, with the first prototype's code; it is no default now either). Zoom joins go through Zoom's Meeting SDK with the credentials file (`deploy/rooms/zoom-credentials.example.json`); without it the public web client is used, and Zoom blocks automated guests there. **Settings**, then **Meetings** saves that file from an upload, a USB stick or two typed keys and points `zoom_credentials_path` at `/etc/croom/zoom-credentials.json`; a room with no `google_profile_dir` is offered **Use /var/lib/croom/meet-profile** there, before **Sign in to Google**. `display_name` (blank unless you set it, at most 64 characters) is the name the room joins Zoom, Jitsi Meet, La Suite Meet, Nextcloud Talk and Teams calls, and BigBlueButton meetings from a Greenlight link, under: blank, or only spaces, is the room's `name`; a signed-in Google profile joins Meet under the account's own name. `meet_api_domain` (blank, off) is your Workspace domain for Meet's participants list from Google's API, see [Who is in a Google Meet call, from Google's API](#who-is-in-a-google-meet-call-from-googles-api). |
| `meeting.dialogs` | `acknowledge`, `ask_everything` | What the agent does with a dialog Zoom or Google Meet draws over the TV (the stock config and `deploy/rooms/` write the defaults out). A dialog whose title or words contain a phrase of `acknowledge` (any case), and which has one button besides any that leaves or ends the meeting, has that button pressed at once and its sentence is kept under the meeting's title (Zoom's recording notice, **Leave Meeting** and **OK**, is answered with OK), except that a notice which only says a state changed (`has been muted`, `has been unmuted`, `recording has stopped`) refreshes the state and discloses nothing, and that a button which leaves or ends the meeting (the whole word `Leave`, `End`, `Exit` or `Quit` in its label, in any case) is never pressed for the room, whatever the words say, so a dialog with no other button waits; every other dialog waits for a tap on the room page, and `ask_everything: true` (default `false`) makes every dialog wait for a tap. Every dialog Zoom or Meet draws is written to the journal (`journalctl -u croom`) with its title, words and buttons and what was done with it, whether or not the agent runs with `-v`, so a new one can be judged and added to the list. The default `acknowledge` list is `is being recorded`, `is being transcribed`, `AI Companion`, `Zoom AI is on`, `has been muted`, `has been unmuted`, `recording has started`, `recording has stopped` and `others may see your video differently` (Google Meet's notice as the room joins; Meet's boxes are answered by the same policy, and it is pressed with no line under the title: it is a tip, not a disclosure). **Upgrading:** a room whose `acknowledge` is exactly the first eight phrases (installed or saved from mid-October 2026 on, and not edited) is given `others may see your video differently` as the agent starts, in memory (the file is not written); a room whose list was edited must add it under **Settings**, **Meetings**, **Dialogs the room answers**, or Meet's notice waits on the table for a tap. A mistake under `dialogs:` or `controls:` costs only its own setting, with a warning in the journal: a value that is not a list (`acknowledge: no`, which YAML reads as false) is replaced by its default; an `ask_everything` that is not true or false is read as false (the words yes, no, on and off, in quotes, are read as they say); an unknown key is ignored; a section that is not a set of settings gives the defaults. Without a warning: a bare word is a one-item list, a setting with nothing after it takes its default, and `acknowledge: []` acknowledges nothing, so every dialog waits. A section with nothing under it (`meeting:` with its lines deleted) is that section's defaults, in every section of the file, with no warning and the rest of the file in force. Inside any other section an unknown key makes the agent set the whole file aside: none of the file's settings take effect and the agent runs on its built-in defaults (the one line it prints about it is block-buffered and reaches the journal only when the service stops); an unknown key at the top of the file, outside every section, is ignored without a word. |
| `meeting.controls` | `reactions` | The reactions the **Reactions** button offers, by the names Zoom's picker gives them: `Thumbs Up`, `Clap`, `Heart`, `Joy`, `Open Mouth` and `Tada` by default (shown on the table as Thumbs up, Clap, Heart, Laugh, Wow and Celebrate); `reactions: []` offers none, and the **Reactions** button is not drawn. |
| `calendar` | `providers: [google]`, `google_credentials_path`, `google_calendar_id`, `sync_interval_seconds`, `booking_start`, `booking_end`; for Microsoft 365, `providers: [microsoft]`, `microsoft_tenant_id`, `microsoft_client_id`, `microsoft_room_mailbox`, `microsoft_credentials_path` | The first provider named is the one the room reads. For a Microsoft 365 room mailbox see [Read a Microsoft 365 room calendar](#read-a-microsoft-365-room-calendar): the room reads it, and books in it once its application may write to the mailbox (the booking hours here are then its hours too, and its bookings are kept in `microsoft/` under the data directory). For a calendar on your own server, `providers: [caldav]`, `caldav_url`, `caldav_username`, `caldav_credentials_path`: see [Read a calendar on your own server (CalDAV)](#read-a-calendar-on-your-own-server-caldav) (its bookings are kept in `caldav/` under the data directory). The room's calendar address looks like `c_1885...@resource.calendar.google.com`. A placeholder or a missing key logs one line and the room works with pasted links only. `booking_start` and `booking_end` (`"08:00"` and `"18:00"` unless set, on the quarter hour) are the hours the door sign and the room page offer start times in; the room books its calendar from them only when the calendar is shared with the service account with **Make changes to events**. What is booked there is kept in `bookings.json` under the data directory and sent to Google, and the last calendar read in `calendar-cache.json`, so the room books and shows its day while Google is out of reach. **Settings**, then **Calendar** saves the key (to `/etc/croom/google-service-account.json`, and `google_credentials_path` with it) and the address; the booking hours saved there apply at once, with no restart. |
| `control` | `enabled`, `host`, `port`, `https_port`, `screensaver`, `camera_presets`, `camera_auto_framing`, `occupancy`, `release_empty_minutes`, `door_sign_camera_password`, `door_sign_camera_sound`, `door_sign_camera_people` | The room page, sign and TV page on port 8080, open on the LAN by design (but for the camera's live picture, `/api/camera/view`, which goes to the allowed touch Pi only). `https_port` (8443; `0` turns it off) serves the same pages over HTTPS with a certificate from the room's own authority ([HTTPS on the room's pages](#https-on-the-rooms-pages)); no page of **Settings** offers it. `screensaver` is the TV's style until someone picks another on the room page (`info`, `quiet`, `brand` or `bounce`); the choice is kept in `control-settings.json` under the data directory. `camera_presets` is the three preset names the Camera screens show (default `Wide`, `Table`, `Whiteboard`); the saved Home and presets are kept in the same file, and so is the keyboard's click, `key_click` (on until someone turns it off under **Options**, then **Keyboard**): the page sets it through `/api/settings` and finds it in every `/api/status`. The preset names saved under **Settings**, then **Devices** apply at once; `enabled`, `host` and `port` are refused there, since the room page, Settings included, would no longer be found. `camera_auto_framing` (`off`, `call_start`, `dynamic` or `track`), `occupancy` (`false`) and `release_empty_minutes` (0) are **Settings**, then **AI & dashboard** ([Auto framing, and counting the people in the room](#auto-framing-and-counting-the-people-in-the-room)). `door_sign_camera_password` (blank: no camera), `door_sign_camera_sound` and `door_sign_camera_people` (both `false`) are **Settings**, then **Devices**: the door signs' camera for UniFi Protect, which the room hands to joined door signs in the check-in answer. |
| `audio` | `output_device`, `input_device` | `input_device` is the microphone **Mic level** drives, chosen the same way (`auto`, or the first source whose name contains the text, which then becomes PipeWire's default source); the level chosen is `mic_level` in `control-settings.json`. `output_device` is the speaker the meeting screen's Sound row drives: `auto` means PipeWire's default output; otherwise the first output whose name contains this text (`HDMI`, `MeetUp`), so `audio.output_device: HDMI` sends the room's sound to the TV. With no match the room page says No speaker found. With a name set, the chosen output also becomes PipeWire's default sink, so the call plays there too (WirePlumber remembers it: to go back, name the other speaker rather than `auto`), and the original audio service, which reads the same key as a PyAudio device id, matches no device to a name like `HDMI` and falls through harmlessly (a room device has no PyAudio). |
| `video` | `device`, `ptz_travel_seconds` | The camera the Camera screens drive (`auto`: the first video node with zoom or pan controls; with none, the room page says No controllable camera found) and how long it is driven to reach an end stop when homing (8 s). |
| `tv` | `enabled`, `brand`, `host`, `mac`, `pi_input`, `laptop_input`, `keep_on` | Optional manual defaults; selecting a TV on the table overrides these connection settings. `brand` is `lg` (default), `samsung`, `sony`, `roku`, `firetv` or `androidtv`; what differs for each is under [TV brands](#tv-brands). For an LG webOS TV configured manually, control starts when `enabled` is `true` (the room files in `deploy/rooms/` carry the block with `enabled: false`). The TV needs **LG Connect Apps** switched on in its settings, and **Mobile TV On** too unless Quick Start+ is on (the room guide's The TV section says where). `host` is the TV's address, which **Options**, then **TV**, then **Find TVs** lists on the table; `mac` is the TV's MAC address, which every Turn on needs (the wake-up message goes out first, so a missing or malformed one stops it even with Quick Start+), and a `mac` of digits only, such as `001122334455` or `10:20:30:40:50:59`, is a number to YAML and must be quoted. `pi_input` is the TV input the room Pi is on (the default, `HDMI_1`, is a guess). `laptop_input` is the TV input a laptop at the table is on, chosen under **Options**, then **TV**, as **Laptop input**; empty (the default) leaves the TV alone in Laptop mode. `keep_on` (default `true`) wakes the TV when the agent starts, before every join and after an unexpected off, and before every join it also switches the TV to `pi_input`, live TV and apps included, and leaves a TV whose state is not known alone; a manual **Off** from the table holds until a manual **On** or the next join (`held_off` lives in memory only, so a restart forgets it). For legacy LG configurations, the key the TV hands out at pairing is kept in `tv-client-key` under the data directory, mode 600, never in the config. Selected TVs and Samsung configurations use a separate key per brand and address. `croom --check-tv` checks the TV from a terminal. |
| `laptop` | `enabled`, `gpio_pin`, `active_low`, `press_ms`, `usb_id`, `switch_wait_s` | On a Raspberry Pi only (a PC has no GPIO header for the relay). Laptop mode: the room's Logitech MeetUp lent to a laptop at the table through an ATEN US234 USB switch whose remote button a relay on the pin presses (`enabled` is `false` by default; `gpio_pin` is 17, which is header pin 11; `active_low` is `false`, set it for a relay that closes on a low level; `press_ms` is how long the button is held, 200; `switch_wait_s` is how long a press is given to move the MeetUp, 10 seconds). Where the MeetUp is is read from the Pi's USB: `usb_id` is its vendor and product id, `046d:0866` by default (`lsusb` shows it). `croom --check-laptop -c /etc/croom/config.yaml` shows the pin, the GPIO chip and where the MeetUp is now, and with `--switch` moves it once; stop croom first, which holds the pin. From the table, **Settings**, then **Laptop switch** has **Test the switch**, which presses through the running service, moves the MeetUp over and back and says what it saw (refused in a meeting, and while the switch is off in the settings). The wiring is in `docs/superpowers/specs/2026-10-27-laptop-switch-design.md`. |
| `ai` | `enabled`, `backend` and a switch per feature | From the first prototype. Nothing in the room software acts on it, and no page of **Settings** shows it: the settings on **AI & dashboard** are `control.camera_auto_framing`, `control.occupancy` and `control.release_empty_minutes`, above, and the `notes` section, below. |
| `notes` | `enabled`, `speech_kind`, `speech_address`, `speech_model`, `text_kind`, `text_address`, `text_model`, `language`, `allow_outside`, `keep_hours`, `keep_words`, `credentials_path`, `jitsi_servers`, `cut_silence`, `mail_enabled`, `mail_host`, `mail_port`, `mail_security`, `mail_user`, `mail_from`, `text_timeout_seconds`, `send_kind`, `send_address`, `send_user`, `send_name`, `jitsi_transcripts` | Meeting notes ([Meeting notes](#meeting-notes)): **Settings**, then **AI & dashboard**, **Meeting notes**, applied at once. Off (`enabled: false`), no address and no model unless you type them, `language: any`, `allow_outside: false`, `keep_hours: 24` (1 to 168), `keep_words: true`; `credentials_path` is `/etc/croom/notes-credentials.json` once a key is saved there. `cut_silence: true`; `mail_enabled: false`, `mail_port: 587`, `mail_security: starttls`, no relay and no sender unless you type them; `text_timeout_seconds: 1200` (60 to 3600); `send_kind: off`, no destination unless you name one; `jitsi_transcripts: false`. An address outside this network is refused while `allow_outside` is off, and one outside it must be `https://`. On, with both services set, the table offers **Take notes** for a meeting in the room with no call, and in a Jitsi Meet call on a server under `jitsi_servers` (each also under `meeting.jitsi_domains`; empty, no call allows notes). |
| `building` | `enabled`, `broker_host`, `broker_port`, `security`, `user`, `credentials_path`, `discovery_prefix`, `send_title` | The room's state for building systems over MQTT ([The room's state for building systems (MQTT)](#the-rooms-state-for-building-systems-mqtt)): **Settings**, then **AI & dashboard**, **Building systems (MQTT)**, applied at a restart. Off (`enabled: false`), no broker unless you type one, `broker_port: 8883`, `security: tls`, `discovery_prefix: homeassistant`, `send_title: false`; `credentials_path` is `/etc/croom/mqtt-credentials.json` once a password is saved there. |
| `helpdesk` | `enabled`, `kind`, `url`, `allow_outside`, `glpi_urgency`, `glpi_category`, `zammad_group`, `mail_to`, `mail_host`, `mail_port`, `mail_security`, `mail_user`, `mail_from`, `asset_tag`, `credentials_path` | Report a problem from the table ([Report a problem from the table](#report-a-problem-from-the-table)): **Settings**, then **AI & dashboard**, **Report a problem**, applied at once. Off (`enabled: false`), `kind: glpi`, no address unless you type one, `allow_outside: false`, `glpi_urgency: 3` (1 to 5), `glpi_category: 0` (none), `zammad_group: Users`, `mail_port: 587`, `mail_security: starttls` (or `tls`, or `none` on this network only), no relay, recipient or sender unless you type them, no asset tag; `credentials_path` is `/etc/croom/helpdesk-credentials.json` once a key is saved there. |
| `dashboard` | `enabled`, `url`, `enrollment_token`, `heartbeat_interval_seconds` | A room with `enabled: false`, or with no `url`, reports to no dashboard and works the same. The token comes from the dashboard's Provisioning page and works once: the room exchanges it for its own device key, which it keeps with its id in `dashboard-state.json` under the data directory, mode 600, never in the config and never in the log. A new token is needed only to enrol again: a reinstalled room, one removed from the dashboard, or one enrolled before device keys. |
| Room settings files (not in the config file) | `settings-pin.json`, `devices.json`, `door-sign/`, `sign-pictures/` | Under the data directory: the Settings PIN, hashed (scrypt with a random salt), mode 600; the table Pis and door signs that joined the room or were refused, with their tokens hashed, mode 600; the door sign releases the TV Pi downloaded, the two newest; and the room's own photographs for the door sign, twelve at most. The root helper keeps its own record (restarts, updates, Wi-Fi changes, the release kept before) in `/var/lib/croom-admin`, root's alone. |

Never commit a real token or key.

### The room's files

Where a room device keeps things. The data directory is `/var/lib/croom` (the installer makes it and gives it to the
room's user); the room software falls back to `~/.local/share/croom` when it cannot write there, and `data_dir` in the
config names another.

| Path | What it is |
|---|---|
| `/etc/croom/config.yaml` | The room's config (owner the room's user, mode 640), with `config.yaml.1` to `.5`, the five versions before, and `config.yaml.good`, the one the room last started with. |
| `/etc/croom/google-service-account.json`, `zoom-credentials.json`, `microsoft-credentials.json`, `jitsi-credentials.json`, `teams-credentials.json`, `notes-credentials.json`, `caldav-credentials.json`, `element-call-credentials.json`, `mqtt-credentials.json`, `helpdesk-credentials.json` | The Google service-account key, the Zoom keys, the Microsoft 365 client secret, the key of a Jitsi Meet server that asks for a token, the Azure Communication Services key Teams needs, the meeting notes services' keys, the password of the room's account on a CalDAV server, the room's Matrix account for Element Call, the MQTT broker's password and the helpdesk's key of Report a problem, each readable by the room's user only (mode 600). |
| `/var/lib/croom/teams-library/2.0.0/` | Microsoft's calling library for Teams (`sdk.bundle.js`, its `LICENSE`), downloaded from npm when **Settings** asks; not part of Croom. |
| `/opt/croom/releases/<commit>/venv`, `/opt/croom/venv` | The room software's releases (root's, the two newest) and the link to the running one. `/opt/croom/browsers` holds the meeting browser. |
| `/var/lib/croom/first-run` | The mark of a room on its first run ([A room's first run](#a-rooms-first-run)). |
| `/var/lib/croom/meet-profile/` | The TV browser's profile, with the room's Google sign-in. |
| `/var/lib/croom/element-call-sign-out.json` | The Matrix sessions of the room's Element Call account that the room could not sign out yet, each with its token, and of its Element Call guests, each with its token and its random password, to deactivate its account (mode 600); there only while one is waiting ([Joining, and waiting, on Element Call](#joining-and-waiting-on-element-call)). |
| `/var/lib/croom/control-settings.json` | What is chosen on the room page outside the PIN: the screensaver, the door sign's look, the key click, the camera's home, presets and picture settings, the mic level. |
| `/var/lib/croom/settings-pin.json`, `devices.json`, `door-sign/` | The Settings PIN, hashed; the table Pis and door signs that joined or were refused; the door sign releases downloaded. |
| `/var/lib/croom/sign-pictures/` | The room's own photographs for the door sign: for each, `own-<16 hex digits>.jpg` and a small `-small.jpg`, written by the room software as its own user. Nothing else in the folder is offered or served. |
| `/var/lib/croom/tv-settings.json`, `tv-<hash>-key`, `tv-client-key` | The TV selected at the table, and the pairing keys: one file per brand and address, and the older LG key. |
| `/var/lib/croom/bookings.json`, `ended-early.json`, `calendar-cache.json` | Bookings made at the room's screens and what is still to send to Google, meetings ended early there, and the last calendar read. |
| `/var/lib/croom/microsoft/bookings.json`, `ended-early.json`, `calendar-cache.json`, `can-book.json` | The same three for a Microsoft 365 room that books, and the note that it has proven it may write to its room mailbox (for which mailbox and which application). |
| `/var/lib/croom/caldav/bookings.json`, `ended-early.json`, `calendar-cache.json` | The same three for a room whose calendar is on a CalDAV server. |
| `/var/lib/croom/laptop.json` | Laptop mode: who has the camera and until when, so that a restart gives it back on time. |
| `/var/lib/croom/dashboard-state.json` | The room's id and device key for the dashboard, mode 600. |
| `/var/lib/croom/https/` | The room's own certificate authority and the certificate its HTTPS port serves: `authority-key.pem`, `authority.pem`, `server-key.pem` and `server.pem`, mode 600 in a folder of mode 700 ([HTTPS on the room's pages](#https-on-the-rooms-pages)). |
| `/var/lib/croom/notes/` | Meeting notes: one file per meeting, named by the SHA-256 of its link's id, mode 600 in a folder of mode 700, encrypted under the link's key, which is nowhere on the device; each deleted after **Keep notes for (hours)** ([Meeting notes](#meeting-notes)). |
| `$XDG_RUNTIME_DIR/croom-notes/` (`/run/user/<uid>/croom-notes/`) | The recording of the meeting whose notes are being taken (`take-<n>.wav`, the room's microphone, and in a Jitsi call `call-<n>.wav`, what the room's speaker plays), in memory only, emptied at every stop, every failure and every start of the room software. |
| `/var/lib/croom/meet-capture-<UTC time>.zip` | Captures of Google Meet's page, the newest three. |
| `/var/lib/croom-admin/` | The root helper's own record, root's alone (mode 700). `/run/croom-admin.sock` is its socket. |
| `croom.service`, `croom-admin.service` | The room software and its root helper, under `/etc/systemd/system`. |
| `/usr/lib/croom-image/`, `/var/lib/croom-image/done`, `/var/log/croom-first-boot.log` | Only on a room started from the SD card image: what the image added, the mark that its first start has finished, and that first start's log ([Start from the SD card image](#start-from-the-sd-card-image)). |
| `/usr/sbin/croom-setup`, `/usr/share/croom/` | Only on a room installed from the package: the command that runs the installer, and the installer with the commit it is from ([Install from the package](#install-from-the-package)). |

## Settings on the table screen

**Options**, then **Settings** holds every room setting that used to take SSH: the
config, the keys, the Google sign-in, the checks, the log, restarts and reboots,
software updates and Wi-Fi, for the TV Pi, the table Pi and the door sign panel.
The same pages work in a laptop browser at `http://<device>:8080/` (without the
on-screen keyboard). The everyday controls (Camera framing, Mic level, the
Screensaver, the Door sign's look, the TV remote, Key click) stay outside the PIN,
as before.

### The PIN

The first time, **Settings** asks to choose a PIN of 4 to 8 digits and to enter it
again. After that it asks for the PIN, and stays unlocked for 5 minutes after the
last thing done in it (the top bar says **Locks in 4 min**); **Lock** ends it at
once, and so does leaving the Settings area for the idle screen, a meeting or
another screen than **Options** and **TV**, or reloading the page. Five wrong PINs
lock the pad for 10 minutes ("Too many wrong PINs: try again in 10 minutes"); the
count lives in memory, so a restart of the room software clears it. **Security**
changes the PIN (the current one, then the new one twice), which ends every other
screen's unlock. The PIN is kept hashed in `settings-pin.json` in the data
directory, mode 600. **A forgotten PIN is reset only at the TV Pi**: over SSH,
`sudo rm /var/lib/croom/settings-pin.json` (with no restart: every open unlock ends
at once, and the next person to open **Settings** chooses a new PIN). Over
plain HTTP on the office network, as port 8080 serves the room page, the PIN and an
uploaded key cross the LAN unencrypted. Over the room's HTTPS address, on a screen that
trusts the room's own authority, they do not, and **Security** can keep Settings to HTTPS
([HTTPS on the room's pages](#https-on-the-rooms-pages)).

### The pages

| Page | What it holds |
|---|---|
| **Room** | The room's name, location and company (the name beside the logo on the door sign), the time zone, and the **Language** of the room's own screens ([The room's language](#the-rooms-language)), in force after a restart. The time zone is the room computer's own and not a line of the config: the page shows the zone the system is in and, when another is chosen, the root helper sets it (`timedatectl set-timezone`), in force for the room software after a restart. The times on the TV and the booking hours follow it. Every other screen of the room (a table Pi, a door sign, a phone) shows times in its own device's time zone. |
| **Calendar** | Which calendar the room reads, **Google Calendar**, **Microsoft 365**, **Your own server (CalDAV)** or none: the page shows the chosen one's settings. For Microsoft 365, the tenant and client IDs, the room mailbox and the client secret ([Read a Microsoft 365 room calendar](#read-a-microsoft-365-room-calendar)). For CalDAV, the calendar's address, the user name and the password, typed (**Type the password**) or as a file ([Read a calendar on your own server (CalDAV)](#read-a-calendar-on-your-own-server-caldav)). For Google: the room calendar's address; the Google service-account key, by **Upload** (from a laptop) or **From USB stick** (a `.json` file at the top of a stick plugged into the TV Pi), shown afterwards only as "Key for <client_email>, saved <date>". For both: the booking hours. A file that is not what it is uploaded as is refused, naming what it is. |
| **Meetings** | The platforms, Zoom, Google Meet, Jitsi Meet, Microsoft Teams, BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call (Webex is shown, marked **not supported**, only where the config file names it, so that it can be taken off); the **Jitsi Meet servers** and the **Jitsi server key** ([Join Jitsi Meet on a server of your own](#join-jitsi-meet-on-a-server-of-your-own)); the **BigBlueButton servers** ([Join BigBlueButton on a server of your own](#join-bigbluebutton-on-a-server-of-your-own)); the **La Suite Meet servers** ([Join La Suite Meet on a server of your own](#join-la-suite-meet-on-a-server-of-your-own)); the **Nextcloud Talk servers** ([Join Nextcloud Talk on a server of your own](#join-nextcloud-talk-on-a-server-of-your-own)); the **Element Call servers**, the **Element Call room account** and **Element Call guest join** ([Join Element Call on a server of your own](#join-element-call-on-a-server-of-your-own)); the **Teams key** and, under it, **Teams calling library** with **Download from npm** ([Join Microsoft Teams through Azure Communication Services](#join-microsoft-teams-through-azure-communication-services)); **Name in meetings**, what the other people in a Zoom, Jitsi Meet, La Suite Meet, Nextcloud Talk or Teams call, or a BigBlueButton meeting joined from a Greenlight link, see the room as (blank, the default, is the room's name; in Google Meet the room has its Google account's name), in force after a restart; camera and microphone on at join, kiosk, the dialogs the room answers and the reactions it offers; the Zoom SDK keys (upload, USB stick or **Type the keys**); the **Meet participants domain** ([Who is in a Google Meet call, from Google's API](#who-is-in-a-google-meet-call-from-googles-api)); **Sign in to Google** and the account the room is signed in as. |
| **Devices** | The speaker, the microphone and the camera, from what the TV Pi finds now (or Automatic), the camera's travel time and the preset names; and, for door signs that serve their camera to UniFi Protect, the **Door sign camera password**, **Door sign camera sound** and **Door sign camera people detection** ([android/door-sign/README.md](../android/door-sign/README.md)). |
| **TV** | Opens **Options**, then **TV**, as it is; its **Back** comes back to Settings. |
| **Laptop switch** | Laptop mode on or off, the GPIO pin, the level it switches on, the press length, the camera's USB id and the wait for a move; **Test the switch**. On a room computer that is not a Raspberry Pi (a PC) the page says why there is no switch, in place of all that. |
| **Door sign pictures** | The room's own photographs for the door sign: **Add pictures** (from a laptop or a phone; the table screen shows the pictures and says where to add them from), a tap on a picture to put it on the sign, and **Remove** (a second tap). See [Your own photographs on the door sign](#your-own-photographs-on-the-door-sign). |
| **AI & dashboard** | **Auto framing**, **Count the people in the room** and **Release a booking nobody came to after (minutes)** ([Auto framing, and counting the people in the room](#auto-framing-and-counting-the-people-in-the-room)); the dashboard on or off, its address and the enrollment token ([Rooms and the dashboard](#rooms-and-the-dashboard)); the group **Meeting notes**, which says what **Take notes** does at the table and that it is verified against stand-in services only: its settings, **Keys of the services** (upload, USB stick or **Type the keys**), the destination the notes may also be sent to, and, under the form, **Check the services** ([Meeting notes](#meeting-notes)); the group **Building systems (MQTT)**, off until switched on: the broker, how it is reached, the user name, **MQTT password** (upload, USB stick or **Type the password**), the discovery prefix and **Send the next booking's title** ([The room's state for building systems (MQTT)](#the-rooms-state-for-building-systems-mqtt)); the group **Report a problem**, off until switched on: the helpdesk, its address, its own settings, **Helpdesk key** (upload, USB stick or **Type the keys**) and the room computer's asset tag ([Report a problem from the table](#report-a-problem-from-the-table)). The config's `ai:` section, from the first prototype, is on no page: nothing acts on it. |
| **Network** | A card per device (TV Pi, each table Pi and door sign that joined): Wi-Fi or Ethernet, the network, the signal, the address; **Change Wi-Fi** (a list to pick from, **Look again**, **Hidden network**, a password field, **Join**) and **Forget** for a saved network. |
| **Check** | **Calendar**, **TV**, **Laptop switch**, **Google sign-in**, **Zoom keys**, **Dashboard**, **HTTPS**, **Building systems**, **Report a problem**, **Send a test** and **Element Call**: one button each, and the answer in the words the `--check-…` commands print (**Dashboard** has no command: it says whether the room is connected to the dashboard and as which device, or why not and what to do, such as enrolling again with a new token; it opens no connection of its own. **HTTPS** has none either: it opens one connection to the room's own HTTPS port, as a screen that trusts the room's authority, and says what the certificate names and until when it and the authority last. **Building systems** has none either: it says where the room's MQTT publisher stands, from what it knows, and opens no connection. **Report a problem** has none either: it reaches the helpdesk as a report would and opens no ticket. **Element Call** has none either: it says the Element Call servers and the room account as Settings has them, and each Matrix session the room could not sign out yet, with since when and why, never its token; it opens no connection). **Send a test** sends one short file or test webhook to the meeting notes' destination ([The notes sent to your own tools](#the-notes-sent-to-your-own-tools)). Below them, **Capture the next Google Meet call** with **Screenshots**, **1 / 3 / 5 min**, **Cancel** and **Download** (see Capture Google Meet's page below). The calendar and Zoom checks read the config file as it is now, so a key saved a moment ago is checked before the restart that puts it to use; the TV check looks through the room's own connection to the TV (it opens no second one), and the laptop check only looks. None is refused in a meeting, and each stops after 60 seconds. |
| **Logs** | The room software's log (`journalctl -u croom`, read by the root helper), newest first, 200 lines at a time with **Load more**; **All** or **Warnings and errors**. Under systemd the agent now gives each line its level, which the filter needs; lines written before this release stay at info in the journal, though the page still shows the level their text says. The installer keeps the journal across restarts (`/etc/systemd/journald.conf.d/90-croom.conf`, at most 200 MB: Raspberry Pi OS keeps it in memory only); a TV Pi installed before that keeps it once someone runs `sudo bash installer/install.sh` again, or the lines in that file are written by hand and `sudo systemctl restart systemd-journald` run. During a Zoom call, what Zoom's page prints as errors and warnings is written too, each line once (`croom.meeting.zoom_page`, whether or not the agent runs with `-v`). |
| **Software** | A card per device: its version, the newest on GitHub (or on the mirror root named), the changes between, **Update**, **Reboot** (a second tap) and, for the TV Pi, **Restart room software** and **Switch back to** the version before; **Update all**; **Devices waiting to join**, with **Allow** and **Refuse**. |
| **Security** | Change the PIN. Under it, **HTTPS**: where it is, whether this screen is on it, the authority's fingerprint, **Make a new authority** and **Settings over HTTPS only** ([HTTPS on the room's pages](#https-on-the-rooms-pages)). |

**Saving.** Every field is checked before anything is written; a refused value says
why beside it and nothing is saved. A value a hand-written config already holds and
the check refuses blocks every save, from any page, until it is put right on its own
page, which the message names ("AI & dashboard: Auto framing: choose one of the list").
A setting the room applies at once (the booking hours, the camera preset names) says
**Saved**; any other says **Saved: applies after a restart**, and the page shows
**Restart now**. Restart, reboot, update, Wi-Fi changes and the Google sign-in are
refused during a meeting: "Leave the meeting first". Restart, reboot, update and
**Update all** are refused too while Laptop mode has the MeetUp, and a join is refused
while the TV Pi updates ("The room is updating: it restarts in a few minutes").

**Restarting, and the undo.** **Restart now** (and **Restart room software**) asks
the root helper to restart `croom`, and the helper then watches `GET /api/status`
for 2 minutes. The helper keeps `/etc/croom/config.yaml.good`, the config the room
last started with (root writes it, owner the room user, mode 640): the installer
writes it at every install and upgrade, and the helper each time a watch sees the room
answer. If the room does not answer and a saved change was waiting for the restart
when it was asked for (however long before: no time window), the helper puts
`config.yaml.good` back, keeps the config the room did not start with as
`config.yaml.1`, restarts again and records why, naming the change undone; the page
says "Your last change was undone: the room did not start with it". A change is undone
once only, and a room that does not come back with no change waiting is left as it is.
A save of only the settings the room applies at once (the booking hours, the camera
preset names) leaves nothing waiting. A reboot or a power cut after a save starts the
room with the change and no Restart now: the helper, starting, waits for systemd to
start `croom` (up to 5 minutes) and watches it the same way. On a real room the
restarted agent has forgotten the unlock, so the PIN pad comes up first.

### The root helper

`croom-admin.service` runs `python -m croom.admin` from the running release as root.
It listens on `/run/croom-admin.sock` (the room user's group, mode 660), takes one JSON
request per connection and answers `{"ok": true, …}` or `{"ok": false, "error": words}`.
It does a fixed list of jobs and refuses any other: `write_config` (the check, the
rotation to `config.yaml.1` … `.5`, the write, owner the room user, mode 640; and
`config.yaml.good`, the config the room last started with, which the restart watch
puts back),
`save_credential` (the key's check, then `/etc/croom/google-service-account.json` or
`zoom-credentials.json`, mode 600), `usb_files` and `read_usb_file` (`*.json` directly
under `/media/*/*/`, 64 KB at most), `restart` and `restart_status`, `reboot`,
`set_timezone` (one of the time zones the machine knows, by name, handed to
`timedatectl set-timezone`), `journal`, `version`, `update`, `update_status` and `rollback`, and `wifi_status`,
`wifi_scan`, `wifi_connect` and `wifi_forget`. It never runs a shell (every command is
an argument list) and checks every argument. Its own record (restarts, the last config
write, updates, the release kept before, Wi-Fi changes) is in `/var/lib/croom-admin`,
root's alone (mode 700), so the room's user cannot steer what root does. The room
software is its only client, and only behind the PIN; a machine without the helper (a
developer's) shows the privileged pages as "Not available on this device", and every
other page works.

### Software updates

Versions are commits of `main` on GitHub (`amirhmoradi/croom.to`). The TV Pi asks
GitHub's API, without an account, for the newest commit and the commit titles between
each device's version and it, and keeps the answer 10 minutes; when GitHub does not
answer, **Software** says "Can't check for updates right now" and everything else
works.

- **The TV Pi.** **Update** builds the new version as a release beside the running one
  (`/opt/croom/releases/<commit>/venv`: a venv, pip from GitHub, the meeting browser,
  an import check, a check that its helper starts), with its progress on the card,
  then moves the `/opt/croom/venv` link to it in one step and restarts the room. If the
  room does not answer within 3 minutes the link goes back and the room restarts on the
  version before ("The update to … was undone: the room did not start with it"). A
  build that fails, or is cut off by the power, never touched the running release; its
  folder is removed at the helper's next start. Two releases are kept, and **Switch back
  to** goes to the one before, offered only when that release's own helper starts (its
  `python -m croom.admin --check`: a release from before room settings has none). The
  helper installs only a commit that is on `main` (on the branch named, with a mirror), and refuses an update during a
  meeting, a restart, a Wi-Fi change, or while a saved config waits for a restart
  ("Restart now first, then update"). Before it switches, it asks the room on the
  loopback whether a meeting is on (`GET /api/devices/busy`) and waits for it to end,
  up to 30 minutes, then goes on, saying so in its lines.
- **The table Pi.** Its agent (`croom-kiosk-agent.service`, standard-library Python,
  run as root from `/opt/croom-kiosk`) fetches `main` into its own clone, checks the
  commit is on it, unpacks it as a release beside the running one, runs that version's
  `install-kiosk.sh` and reboots. If it has not checked in with the new version within
  5 minutes of the reboot, it switches back and reboots again ("The update to … was
  undone: the touch Pi did not check in with it within 5 minutes").
- **The door sign.** Each release of the app is a GitHub release tagged
  `door-sign-<versionCode>` with the APK attached as `app-release.apk`. The TV Pi
  downloads and checks it; the panel downloads it from the TV Pi, checks its size,
  SHA-256, package, version and signing key, and installs it without asking. There is
  no going back (Android installs only a newer version), and a panel that has not
  checked in within 5 minutes of installing shows "Door sign didn't check in after
  updating".
- **Update all** queues the devices first and updates the TV Pi last, because its
  update restarts the room and the device jobs live in its memory.

### Updates from a mirror of your own

By default a room updates from GitHub, as above. An organization that keeps its own copy
of the code can have its rooms update from it instead, and hold them at a version it names
([spec](../docs/superpowers/specs/2026-12-07-updates-from-a-mirror-design.md)).

**Where it is set.** The source, branch and hold are set by root over SSH with
`python -m croom.admin --update-source`, kept in `/etc/croom/update-source.json`; Settings
shows them and cannot change them. On the TV Pi:

```bash
sudo /opt/croom/venv/bin/python -m croom.admin --update-source https://git.example.org/it/croom.to.git \
     --branch stable --hold v2.4.0 --door-sign https://git.example.org/it/door-sign/door-sign.json
sudo /opt/croom/venv/bin/python -m croom.admin --update-source show
sudo /opt/croom/venv/bin/python -m croom.admin --update-source github      # back to GitHub and main, with no hold
```

The installer does the same on a new room with `CROOM_UPDATE_SOURCE` (and
`CROOM_UPDATE_BRANCH`, `CROOM_UPDATE_HOLD`, `CROOM_UPDATE_DOOR_SIGN`,
`CROOM_UPDATE_BROWSER_DOWNLOAD_HOST`): it builds the first release from the mirror, named by
its commit, and that release's own helper writes the file before the switch; when it
refuses, the release is removed and nothing is switched. The source is an `https://`
address with no user, password, query or fragment, checked against the system's trusted
authorities (a private authority goes into the system's store). Mirrors that need a
sign-in are not supported. Before it writes the file, the command asks the source, in the
helper's own clone: the branch must be there, and a hold must name a commit on it that
reads the file ("That version is from before updates from a mirror: it would update from
GitHub again"). The file is root's (mode 644); the helper reads it only when `/etc/croom`
and the file are root's and no one else can write them, and otherwise updates from nowhere
("The update source in /etc/croom/update-source.json is not root's: fix it over SSH"),
never from GitHub. Croom runs as the user who ran the installer with `sudo`. On Raspberry Pi OS that user usually keeps passwordless `sudo`: then the
room's user is root already, and the update source file protects nothing until the administrator removes that.

**What the room does with it.** The TV Pi keeps a partial clone of the branch
(`git clone --bare --filter=tree:0`) and takes from it the newest commit, the titles
between and whether a commit is on the branch, at most every 10 minutes, as it does
GitHub's answers; **Software** says where updates come from, "Updates from
git.example.org, stable (set over SSH)". Git is run with `GIT_ALLOW_PROTOCOL=https`, no
prompt, no hooks, and a redirect followed only on the first request. A commit the mirror
does not have reads "Can't check for updates right now" on git before 2.44, and "not on the
branch" from 2.44 on: the update is refused either way. With a hold the room installs that
version only ("Held at v2.4.0 (abc1234)"); a hold older than the running version offers
**Move to v2.4.0**, and a held tag that moves is offered again. **Switch back to** a release
from before this change brings the room back to GitHub and `main`, and its button says so
before it is pressed ("Switch back to 1a2b3c4 (updates from GitHub)").

**The table Pi** has a source of its own, set when `install-kiosk.sh` runs, with
`KIOSK_REPO_URL` (its clone's `origin`, an `https://` address as above) and `KIOSK_BRANCH`
(default `main`): the TV Pi never tells it where to fetch from, so a TV Pi someone took
over cannot make it run their code as root. The table Pi takes any commit on its own branch
of its own source; the hold is held by the TV Pi. Its agent checks its `origin` at each
update ("This touch Pi's update source is not an https:// address: run install-kiosk.sh on
it once more"), and tells the TV Pi its source; when it is not the TV Pi's, its card says
so ("The touch Pi updates from https://github.com/amirhmoradi/croom.to, main; the TV Pi
from https://git.example.org/it/croom.to, main: run install-kiosk.sh on it with
KIOSK_REPO_URL") and offers no **Update**. An agent from before this change says nothing,
and is taken as GitHub and `main`.

**The door sign.** `--door-sign` is `github`, `none` ("Door sign updates are off: no
source for them is named"; **Update all** leaves the signs), or the `https://` address of
a list of releases the organization serves beside the APKs. Without it, a room on GitHub
keeps `github` and a room on a mirror takes `none`. The list:

```json
{"releases": [{"version_code": 12, "title": "Door sign 12", "date": "2026-12-01", "file": "door-sign-12.apk",
               "size": 4183022, "sha256": "<64 hex>"}]}
```

`file` is relative to the list's address (an `https://` address on the same host is taken
too); `size` and `sha256` are required. The list and its APKs are fetched over `https://`
only, a redirect to anything else refused, and the APK is checked as one from GitHub is.
With a hold, **Update all** leaves the door signs to `--door-sign`.

**What an update still reaches.** The source is where the room software comes from.
Building a TV Pi release also reaches the Python package index, for its libraries and
pip's build tools: the helper's pip reads root's `/etc/pip.conf`, where an organization
names its own index (`index-url`) and, with a private authority,
`cert = /etc/ssl/certs/ca-certificates.crt` (Croom does not write that file). It reaches
Playwright's download host for the meeting browser: `--browser-download-host` names a
mirror of it (`PLAYWRIGHT_DOWNLOAD_HOST`). The table Pi's own setup may install system
packages from the system's sources. Commits are not signature-checked: the room trusts
what the mirror serves over HTTPS. Releases carry signatures ([Check a release](#check-a-release)),
which a room does not check yet.

**What was verified.** Against a stand-in HTTPS git server (git's own `http-backend`, smart
and dumb) in the tests, and by hand against Forgejo 11 in a container (newest, titles,
on the branch, both kinds of tag, the partial clone, a renamed repository's redirect, the
table Pi's fetch, a door sign list and its APK from Forgejo's raw files). Never with a real
organization's mirror, a full room build from a mirror, or on a Raspberry Pi.

### Devices that check in

The table Pi and the door sign check in with the TV Pi every 5 seconds
(`POST /api/devices/checkin`) and take their jobs from the answer: nothing listens on
them for that. A table Pi set up with the room's HTTPS address checks in over HTTPS, against
the room's own authority; one set up with the HTTP address, and the door sign app, check in
over plain HTTP ([HTTPS on the room's pages](#https-on-the-rooms-pages)). (A door sign whose room has a **Door sign camera password** also serves its
camera to UniFi Protect, on ONVIF TCP 8000, RTSP TCP 8554 and WS-Discovery UDP 3702.) A new device makes its own id and token and appears under **Devices waiting to
join**; **Allow** lets that id with that token in (the TV Pi keeps only the token's
hash, in `devices.json`), and every later check-in must carry it. **Refuse** removes
it and remembers the id, so it is turned away from then on; **Forget**, on a joined
device's card, removes it and remembers nothing, for a Pi or panel that was replaced
(if it is still there, it asks to join again). A room enrolled with a dashboard tells
it of these devices (see Rooms and the dashboard): which there are, joined or waiting,
when each last checked in, its version, what it cannot do and whether an update is
under way or failed; never a token, an address or a network. To take back a **Refuse**, give the
device a new identity: on a table Pi, `sudo rm /var/lib/croom-kiosk/identity.json &&
sudo systemctl restart croom-kiosk-agent`; for either, at the TV Pi,
`sudo systemctl stop croom`, empty the `"refused"` list in `/var/lib/croom/devices.json`,
and `sudo systemctl start croom`. A device that stops checking in shows "Not seen since
10:42 AM", and its jobs wait.

### Wi-Fi, with the safety net

**Change Wi-Fi** on a card moves that device to another network, and no change can
leave a device unreachable without its putting itself back. The device keeps the
network it is on, joins the new one, and within 90 seconds must do its job there: a
table Pi or a door sign must reach the TV Pi (`GET /api/status`); the TV Pi must reach
its gateway and see its table Pi check in again (the gateway alone when it is on
Ethernet or no table Pi has joined). Otherwise it goes back to the old network and
says why ("Joined New Net, but the touch Pi did not check in within 90 seconds. The TV
Pi is back on Office"). The new network is saved so that it does not connect by itself
until it is proven, so a power cut during the 90 seconds comes back on the old one;
the device finishes or undoes the change when it starts. On the Pis the password never
goes on a command line: the helper and the agent write NetworkManager's own keyfile
(`/etc/NetworkManager/system-connections/croom-<uuid>.nmconnection`, mode 600) and
load it. The network left is kept as a saved network; **Forget** removes one (not the
one a device is on, unless it also has Ethernet). The limits:

- A device cannot be moved to a separate LAN through the page: on the new network it
  must still reach the TV Pi (and the TV Pi its table Pi), or the change is undone. A
  room moving to another network is moved by hand, at each device.
- The TV Pi's Wi-Fi cannot change while its joined table Pi is offline: the check
  waits for a check-in that never comes, and the change is undone after 90 seconds.
- `nmcli` is run with `LC_ALL=C` and its words are matched in English.
- WPA-Enterprise and WEP networks are refused; a hidden network typed with a password
  is joined as WPA2 (a WPA3-only one fails and goes back).
- The door sign refuses a new password for the network it is on ("join another network
  first") and for any other network it has saved ("Forget … first, then join it
  again"), because Android saves it over the old one and an app cannot put that back;
  and Android does not tell an app that a password was wrong, so a wrong one there
  shows as "Could not join … within 90 seconds".

Wi-Fi changes are refused in a meeting; looking for networks is not.

### Sign in to Google on the TV

**Settings**, then **Meetings**, then **Sign in to Google** replaces `croom
--sign-in-meet` and its keyboard on the Pi. The TV's browser closes and Google's
sign-in page fills the TV, in the room's own Google profile; the table shows the
full-screen touchpad on the room Pi's mouse with **Type on the TV** (the on-screen
keyboard, typing on the room Pi with US key codes, which is why the installer sets the
Pi's layout to US) and **Done** and **Cancel**. **Done** checks that Google kept the
session ("Signed in as conference-a@example.com", or "the room's Google account"
when the profile does not say), closes the sign-in browser and gives the TV its
browser back; **Cancel**, 15 minutes without a touch, the browser closing by itself or
the room software stopping does the same and puts the profile's cookies back as they
were. It is refused during a meeting and while the laptop has the MeetUp, and a join
waits until it ends. A room with no `meeting.google_profile_dir` is offered **Use
/var/lib/croom/meet-profile** first (applied after a restart). Typing on the room Pi
is refused at any other time.

### Who is in a Google Meet call, from Google's API

On a Google Meet call the touch Pi's **Participants** list normally comes from Meet's own people panel, which the room
opens on the TV only while that screen is open. For a meeting organized in your own Google Workspace domain the room can
read the list from Google's Meet REST API instead, so it is there before the panel opens (Pin and Remove still use the
panel's own list once it is open). Without the steps below nothing changes: the list comes from Meet's page.

1. In the Google Admin console go to **Security**, then **Access and data control**, then **API controls**, then
   **Domain-wide delegation**, and **Add new**.
2. **Client ID**: the room's service account's client ID (the number in the key file the calendar uses,
   `calendar.google_credentials_path`; also on the service account's page in Google Cloud). **OAuth scopes**:
   `https://www.googleapis.com/auth/meetings.space.readonly`. **Authorize**.
3. Turn on the **Google Meet API** for the Cloud project the service account belongs to (APIs & Services, then Library).
4. On the table screen, **Settings**, then **Meetings**, then **Meet participants domain**: your domain, e.g.
   `example.com` (or `meeting.meet_api_domain` in `config.yaml`). Restart the room software.

The room asks as the booking's organizer (their address, from the calendar), only when that address is in that domain and
the meeting is joined from a booking, every 15 seconds while connected. A meeting someone outside the domain organized, a
call joined from a typed link, or a missing grant is refused by Google; the room logs that once for the call, does not
ask again for 5 minutes, and the list comes from Meet's page. The API gives names only, so a person found by it is
acted on by name at the moment of the press: two people with the same name are refused ("Two people in the call are called ...").
Leave the setting blank to turn it off.

### Auto framing, and counting the people in the room

**Settings**, then **AI & dashboard** holds three settings for what the room does with its camera's picture. All three
are off until someone chooses them, and each applies at once, with no restart.

- **Auto framing** (`control.camera_auto_framing`) frames the people in the room by itself during calls, as **Frame
  people** does on a tap. **Off** (`off`). **At the start of calls** (`call_start`): once, 8 seconds after a call
  connects with the room's camera on. **Throughout calls** (`dynamic`): after that the picture is looked at every 3
  seconds, and framed again when someone has come into it or reached its edge (for about 9 seconds) or has left it
  (for about 15), never sooner than 20 seconds after the last framing. **Throughout calls, following people (AI HAT)**
  (`track`): the same and, in a room with the AI HAT and a camera that says where it points (a Logitech Rally does, a
  MeetUp does not), the camera turns to keep the people in the middle as they move; the meeting screen's **Camera**
  then has **Tracking on** or **Tracking off** for that call (`POST /api/camera/tracking` with `{"on": true}`). A room
  without both is given **Throughout calls**. Moving the camera by hand pauses Auto framing until **Frame people** is
  tapped.
- **What finds the people.** On a Raspberry Pi with the AI HAT (a Hailo-8 or 8L), the HAT finds bodies and faces. It
  needs the HAT's driver (`/dev/hailo0`) and Raspberry Pi's model
  (`/usr/share/hailo-models/yolov5s_personface_h8l.hef`, from Raspberry Pi OS's `hailo-all` package): the Croom
  installer installs neither. Without the HAT, or when it fails, faces are found on the Pi's own processor with the
  YuNet model that comes with the room software, which is slower and loses a face that turns away.
- **Count the people in the room** (`control.occupancy`): the camera looks at the room once a minute, in and out of
  calls, and its light comes on for each look. Only the number is kept, never a picture. `/api/status` carries it as
  `occupancy` (`enabled`, `count`, `at`), and a room enrolled with a dashboard sends it there (the dashboard's Average
  and Peak Occupancy). There is no look in Laptop mode or while the room's camera is off in a call: the count is then
  not known, never 0. Tell the people who use the room.
- **Release a booking nobody came to after (minutes)** (`control.release_empty_minutes`, 0 to 60; 0 never releases):
  it needs the count. A booking in progress with the room empty at every look for that many minutes is ended as **End
  now** ends it, so the room shows free and can be booked. Anyone seen once, or a call joined, keeps the booking for
  good. It needs a calendar the room books in, as **End now** does (Google Calendar, or a Microsoft 365 room mailbox the room
  may write to). Use it only where the camera's home shows every seat.

The tests run all of this against stand-ins for the camera, the AI HAT and the calendar (`tests/unit/devices`).

### Capture Google Meet's page

The Google Meet controls (spec 2026-10-30) look for Meet's English labels as the plan
words them: a capture made in a room is what confirms or corrects them. Settings closes when a meeting starts, so the
capture is armed beforehand: **Settings**, then **Check**, then **Capture the next
Google Meet call**, with **Screenshots** (on: the screenshots are not redacted, so turn
it off when the screen shows anything that must not leave the room) and the delay, **1**,
**3** (the default) or **5 min**. The arm lasts two hours and is kept in memory only
(a restart of the room software forgets it); arming again replaces it, and **Cancel**
ends it. Once the room has been connected to a Google Meet call for the delay, the TV
opens Meet's chat, people panel, reactions, **More options**, **Change layout**, the
room's own tile menu, the host controls and any box on the screen, one after another
(about 30 seconds, a minute at most), records each one's elements and a screenshot, and
closes it; then the arm is spent. A call that ends sooner leaves it armed for the next.
It presses only what opens or closes a panel (never Admit, Deny, a reaction, Send,
Remove, Mute everyone, End or Leave), stops opening when the call ends, and a tap on a
box on the table meanwhile is refused ("The room is capturing Meet's page; try again in
a minute"). Names, email addresses, chat messages and the meeting's title are replaced
by `Person 1`, `person1@example.com`, `Message 1` and `Meeting title` in what is
recorded.

The test call (spec section 3): arm the capture with **3 min**, start a Google Meet from
a laptop and have the room join it; from a second account, ask to join and be admitted,
send a chat message and a reaction; make the room a co-host; and, for the "wants to join"
box, have a third account knock and wait, unanswered, in the last minute. The **Check**
page then says what each step did: opened and closed, not opened (with why), or
**unknown — look at the TV** when the page did not come back as it was (close what is
left with the TV's mouse).

The zip, `meet-capture-<UTC time>.zip` (`capture.json` and a PNG per step), is kept in
the data directory (`/var/lib/croom` unless `data_dir` is set), the newest three.
**Download** on the Check page saves it on the device the page is open on, so open
the room page from a laptop's browser (the TV Pi's address, port 8080) to get it there,
or copy it over SSH. `POST /api/settings/meet-capture` (with the PIN's
`X-Croom-Unlock` token) runs one at once, during a call, for curl.

### Mic level

**Mic level** is a screen of its own, from **Options** and from the meeting dock's
**Mic** button (a slider under the speaker's would not fit the meeting screen at 1280
by 800): a slider from 0 to 150, where 100 is the microphone's normal level, and
**Quieter** and **Louder**, 5 at a time, for "they can't hear us". It drives the room
microphone's PipeWire source (`audio.input_device`, or the default source) with
`wpctl`, as the volume drives the speaker, and is outside the PIN. The level chosen is
kept (`mic_level` in `control-settings.json`) and put back at each join and every 5
seconds during a call, because the meeting apps' automatic gain control in the browser
moves the source's level by itself; not while the laptop has the MeetUp. "No
microphone found" when the TV Pi sees none.

### Your own photographs on the door sign

**Settings**, then **Door sign pictures** puts photographs of your own behind the
door sign, in place of the eight of Austin that come with Croom. It needs no
terminal and no root helper: the room software keeps the pictures itself, in
`sign-pictures/` under its data directory.

- **Add pictures** takes one or several files from the browser the page is open in: a
  laptop's, or a phone's on the office network at `http://<device>:8080/`. The table
  screen has no photographs on it, so there the page shows the pictures, with
  **Remove**, and says where to add them from.
- **What the room takes:** a JPEG, a PNG or a WebP, 20 MB at most, of at least 640
  by 360 pixels and at most 50 megapixels. What a file is, is read from its first
  bytes and never from its name: a file that is something else is refused in words,
  whatever it is called (an iPhone's HEIC and a GIF are named as such). A moving
  WebP is refused.
- **What the room keeps is never the file that was sent.** Each picture is decoded and
  written again as a JPEG of at most 1920 pixels on its longer side (a smaller one
  is not enlarged), turned upright if the phone stored it on its side, with a small
  copy for the screens that list the pictures. What a phone writes into a file beside
  the picture (where it was taken, when, with which phone) is not in what the room
  keeps. The name of the file is used nowhere: a picture is known by a key the room
  makes from the file's content, so the same file added twice is kept once.
- **Twelve pictures at most.** The thirteenth is refused until one is removed.
- **Choosing.** A tap on a picture puts it on the sign: every door sign of the room
  learns of it at its next look at the room (a sign looks every 5 seconds) and shows
  it once it has loaded. The room's pictures are also on the screen where the
  background has always been chosen, outside the PIN: **Options**, then **Door sign**,
  under **Your pictures**. One picture at a time: there is no slide show.
- **Removing** takes a second tap. Removing the picture that is on the sign puts the sign
  back to **Austin skyline**.
- **On the sign** the picture fills the screen under the navy overlay and is cropped
  from its centre where its shape is not the sign's (a wide picture on a tall panel
  loses its sides). The overlay is a shade heavier over a picture of your own than
  over the built-in ones, 62 % navy at the right edge where they have 55 %: the
  built-in photographs were each measured for the contrast of every word, and
  nobody measures yours, so the sign is made to read over any picture. Over a
  picture that is white all over, every word keeps WCAG AA contrast, measured at
  1280 by 800 and at 800 by 1280.
- **A sign that is offline** keeps the picture it shows. A change made while it is away
  reaches it with its first answer from the room, and a picture it could not load is
  asked for once more then.
- **The door sign app** shows the room's `/sign` page, so it needs no new version.

The pictures are for everyone who passes the door, and the room serves them to any
device on the office network without the PIN, as it does the built-in ones and the
sign itself. Adding and removing are behind the PIN. Croom does not look at what a
picture shows or whose it is: that is for the person with the PIN.

Decoding a picture is work for a library (OpenCV, which the room software already
has), and a damaged file can make a decoder fail. The room therefore decodes in a
process of its own, one picture at a time, on one processor thread at low priority,
and ends it after 60 seconds: such a file is refused ("This file could not be read
as a picture: it may be damaged") and the room in a call is not disturbed.

**What was verified:** the checks, the conversion and the routes against real files
made for the tests, with OpenCV as a room has it, and the screens in a desktop
Chromium. **Not yet tried:** on a Raspberry Pi (how long a Pi takes over a 50
megapixel picture is not known), on a wall panel, or from a phone's own browser.

Not built: a slide show of several pictures, cropping or moving a picture, pictures
from a USB stick, photographs on the TV's screensaver (it has none: its styles are
drawn), and sending pictures to many rooms from the dashboard.

### The door sign as the panel's device owner

The Door Sign app, set once per panel as its **device owner** (a factory reset, the
release APK over USB, `adb shell dpm set-device-owner to.croom.doorsign/.AdminReceiver`),
checks in like the table Pi: **Reboot**, **Change Wi-Fi** and **Update** then work from
**Settings** with nobody at the panel, and the panel runs the sign in Android's
lock-task kiosk. A device-owner panel can also serve its front camera to UniFi Protect, once the
room has a **Door sign camera password** (**Settings**, then **Devices**). Without it the sign and its light bar work as before, and its card
says what it cannot do. [android/door-sign/README.md](../android/door-sign/README.md)
has the setup, the release key, how a release is published and the panel's checklist.

### Hands-on checklist

What the fakes in the tests cannot prove, to try once on a real room:

- **The PIN:** choose one; five wrong ones lock the pad for 10 minutes; `sudo rm
  /var/lib/croom/settings-pin.json` at the TV Pi lets the next person choose.
- **Saving and restarting:** change the room's name, **Restart now**: the room comes
  back with the new name. Upload the Google key from a laptop and from a USB stick in
  the TV Pi; **Check**, then **Calendar** passes.
- **Sign in to Google:** type an address with `@` on the TV; **Done** says "Signed in
  as …" and the screensaver comes back; **Cancel**, and 15 minutes left alone, bring
  it back too.
- **Logs:** **Warnings and errors** lists the warnings written since this release.
- **Mic level:** in a call, set 130: the far end hears the room louder, and the level
  holds for the whole call.
- **Software:** **Update** the TV Pi to a newer commit: the progress, the restart,
  "Updated to …". Pull the TV Pi's power during the build: it comes back on the old
  version with "The update was cut off before it was finished". **Switch back**.
  **Update** the table Pi: it reboots and checks in with the new version.
- **Wi-Fi:** move the TV Pi to a network the table Pi cannot reach: back on the old one
  within about 2 minutes, in words. A wrong password: back, in words. Pull the power
  during the 90 seconds: back on the old one after it starts. The same for the table Pi.
  Watch for NetworkManager on Bookworm taking the SSID written as bytes, `connection
  load` and WPA3 (`sae`).
- **Laptop switch:** **Test the switch** moves the MeetUp over and back.
- **HTTPS:** **Check**, then **HTTPS** passes on the TV Pi. On a phone, open `/trust`, compare the fingerprint with
  **Security**, install the certificate (Android, and an iPhone): the HTTPS address then opens with no warning, and a
  phone without it shows one. Set a table Pi up with `--url https://<TV Pi>:8443/`: the fingerprint it prints is the one
  on **Security**, the room page opens after a reboot, and the Pi checks in. Give the TV Pi another address (a DHCP
  lease, or its Wi-Fi): within a minute or so the HTTPS address by the new one opens with no warning. **Make a new
  authority**: the table Pi no longer reaches the room until its setup is run again. Unplug a table Pi for a day and
  start it: note what it shows until the network has set its clock (the kiosk command waits two minutes for the room's
  certificate to check, and then opens the browser whatever the answer).
- **Languages:** choose another language under **Settings**, **Room**, **Language** and restart: the table screen, the TV and every door sign come back in it, and a room in Japanese or Chinese draws their letters (a typeface for them installed, [The room's language](#the-rooms-language)). Put it back to English.
- **The door sign:** the checklist in `android/door-sign/README.md`.

## HTTPS on the room's pages

The room computer serves its pages twice: over plain HTTP on port 8080, as it always has, and over HTTPS on port 8443, with a
certificate from a certificate authority that the room makes for itself. Nothing in it uses a public domain, an outside
service, the internet or an account. The design, with the reason for each choice, is in the
[spec](../docs/superpowers/specs/2026-11-29-https-room-pages-design.md).

**What it protects, and what it does not.** A screen that opens the HTTPS address **and trusts the room's authority** talks to
the room encrypted and knows it is the room: nobody on the network reads the Settings PIN, its unlock token, an uploaded key or
a Wi-Fi password, and nobody in between changes the page. That is all it does:

- The pages still need no sign-in, over either port. HTTPS protects what travels, not who may ask.
- A screen that is still on the HTTP address is not protected. Port 8080 serves everything it served and does not redirect:
  the table screens, door signs and bookmarks set up before open it and trust no authority, the root helper watches the room
  on it after a restart and an update, and the version before this one has no HTTPS.
- A browser that has never seen the room shows its warning for an unknown authority. Going on past it gives a connection that is
  encrypted but not proven to be the room's: someone who only listens is kept out, someone in the middle is not.
- A screen learns the authority from the room, over the network: trust on first use. The fingerprint is there to compare by eye.
- The door sign app does not use it yet. It stays on HTTP, and its check-in, the camera password the room hands it and a Wi-Fi
  password sent to it cross the network as they are. A door sign shown in an ordinary browser is a screen like any other.
- Whoever has the room computer's SD card has the authority's key, as they have the room's other keys.

**The authority and the certificate.** At its first start with this version the room software makes, in `https/` in the data
directory (`/var/lib/croom/https/`, mode 700, every file mode 600): `authority-key.pem` and `authority.pem`, an authority of
its own that lasts ten years, and `server-key.pem` and `server.pem`, the certificate it serves, which lasts 397 days. The keys
are ECDSA P-256. The authority's certificate says itself, in critical name constraints, that it may only sign for `.local`
names, `localhost` and the private, link-local, shared (100.64.0.0/10) and loopback address ranges: a person installs it on a
phone, and a copied key must not be able to vouch for a website. The certificate names each IPv4 address the device has,
`<hostname>.local`, `localhost` and `127.0.0.1`; an address outside those ranges (a public one) is left out, and **Security**
says so. The room looks every minute and replaces the certificate by itself, with a new key and without a restart, when 30 days
or fewer are left, when one of the device's addresses or its name is missing from it (DHCP gave the room another address), or
when it is not the authority's. Nothing renews the authority: the check warns in its last 90 days, and **Make a new authority**
replaces it. A room whose authority cannot be read does not make another by itself, because that ends every screen's trust: it
goes on with plain HTTP and says why. Both certificates start a day in the past, for a screen whose clock is behind.

**The config.** `control.https_port` is the port (8443); `0` turns HTTPS off. A room that cannot open the port, or cannot write
its `https/` folder, starts all the same, on plain HTTP, says why in its log, on **Security** and in the check, and tries again
every minute. There is no redirect and no `Strict-Transport-Security` header (a browser would apply it to the room's name on
port 8080 too).

**How each screen comes to trust the room.**

- *The TV's own page* stays `http://127.0.0.1:8080/tv`: it never leaves the room computer.
- *The table screen.* `sudo bash installer/install-kiosk.sh --url https://<device>:8443/` fetches the authority's certificate
  from the room, prints its fingerprint to compare with **Security** (with `--fingerprint` and the fingerprint it stops unless
  the room's authority is that one), checks the room's certificate against it for the address given, keeps it as
  `/etc/croom-kiosk/room-authority.pem`, and adds it to the desktop user's certificate database (`~/.pki/nssdb`, with
  `certutil` from the package `libnss3-tools`), where Chromium reads the authorities a user trusts. The kiosk command waits for
  the room with that certificate, and the table Pi's agent checks in over HTTPS against that authority and no other
  (its `config.json` names the file). An update of the table Pi keeps the authority it has and never fetches one. Use an
  address the certificate names. With an `http://` address the installer does what it always did.
- *A phone or a laptop.* `http://<device>:8080/trust` (the page is on both ports) shows the fingerprint, offers the authority's
  certificate (`/api/https/authority.crt`) and gives the steps for Android, iPhone and iPad, Windows, macOS, Firefox, and
  Chrome on Linux.
- *The quick start's TV screen* keeps the HTTP address and its QR code: a phone that has never seen the room trusts no authority
  yet, and an HTTPS code would open on a browser warning. Under the address the TV shows "For HTTPS, add /trust to that
  address" and the authority's fingerprint: the TV is the one screen nobody on the network can alter.

**Settings.** **Security** shows, under the PIN pad's words: whether HTTPS is on and at which addresses, whether this very screen
is on it, the authority's fingerprint (the SHA-256 of its certificate, in 16 groups of four: what a phone shows for an installed
certificate, and what `sha256sum` gives for the `.crt` file), what the certificate names and until when, and where `/trust` is.
**Make a new authority** (a second tap) makes a new key and certificate at once, in the running listener: every screen that
trusted the room must trust it again. **Settings over HTTPS only** (off until someone turns it on, kept in
`control-settings.json`, in force at once) makes the PIN's routes and every route behind the PIN answer plain HTTP from another
machine with a 403 and the HTTPS address, and the PIN pad says so before a digit is typed. It can be turned on only from a
screen that is itself on HTTPS, and it is not in force while the room has no HTTPS. The rest of the room page stays on both
ports. **Check** has **HTTPS**: one real connection to the room's own port as a screen that trusts its authority, then the
addresses, the days left of both, and the fingerprint.

**The unlock token** is a header the page adds, kept in the tab's `sessionStorage`, which a browser keeps apart for the HTTP and
the HTTPS address: there is no cookie to mark `Secure`. The pages ask for everything by path and their WebSockets use `wss:` on
an HTTPS page, so nothing is mixed.

**Updating and switching back.** An update opens port 8443 beside 8080 at the new version's first start and changes nothing
else: every screen stays where it was until someone moves it. **Switch back to** the version before closes the port again, so
put a table screen that was moved to HTTPS back on the HTTP address first (`install-kiosk.sh --url http://<device>:8080/`). A
config that has a `control.https_port` line does not load in a version from before HTTPS: take the line out before switching
back.

**The routes.** Open, as the status is: `GET /trust`; `GET /api/https` (`on`, `configured`, `port`, `urls`, `trust_url`, `names`,
`left_out`, `fingerprint`, `authority_until`, `certificate_until`, `settings_only`, `secure` and `problem`);
`GET /api/https/authority.crt` and `authority.pem` (the certificate, never a key). `/api/setup` carries `https` (`trust_url` and
`fingerprint`) and, while Settings refuses a screen for being on plain HTTP, `GET /api/settings/pin` carries `https_only`, the
address to open. Behind the PIN: `POST /api/settings/https/authority`, `POST /api/settings/https/only` (`{"on": true}`) and
`POST /api/settings/checks/https`.

**The dashboard is unchanged.** A room connects out to it as before. The room's authority has no part in that, and TLS for the
dashboard is still a reverse proxy in front of it
([Single sign-on in front of the dashboard](#single-sign-on-in-front-of-the-dashboard)).

**What was verified, and how.** On a development machine: real TLS handshakes against the running room page (a screen that
trusts the room's authority, one that trusts the system's authorities only, one that trusts another room's), the address
changing under a running room, a room started on the data of a version without HTTPS, a port that is taken, a certificate for
an outside name refused by OpenSSL and by Chromium because of the name constraints, Chromium opening the room over HTTPS with
the authority in its certificate database (put there by the installer's own steps) and refusing it without, and the table Pi's
agent checking in over HTTPS. In CI's containers: an installed room answers on port 8443 to a client that has its authority and
is refused by one that does not (Debian 13 and Ubuntu 24.04), and a table screen set up with an HTTPS address opens a stand-in
room's page in Debian's own Chromium, in kiosk mode, with no certificate warning (Debian 13). **Not verified:** anything on a
Raspberry Pi or a real table screen; a phone, an iPad, Windows, macOS or Firefox installing the authority (the steps on `/trust`
are written from those systems' own documentation); whether those browsers honour the name constraints; a room that moves to
another network.

## The room's language

A room shows its door sign, its TV page and the table screen's everyday screens in one language: English, French, German, Spanish,
Portuguese, Dutch, Japanese, Simplified Chinese, Arabic, Persian or Indonesian, the languages of the website. It is chosen under
**Settings**, **Room**, **Language** (each language named in its own words) and kept as `room.language` in `config.yaml`; a room whose
config does not say is English, so an updated room changes nothing. The choice takes effect when the room software restarts
(**Restart now**), and every open page (the table, the TV, each door sign) then reloads itself into the new language. The dashboard does
not set it. There is no language button on the sign or the table: a shared screen left in the last visitor's language would confuse the
next one.

What follows the room's language:

- **The door sign**, all of it: the state, the times and the date, the Today list, the week, **Use now**, **Book**, **Cancel** and the
  booking steps.
- **The TV page**, all of it, the first-run screen included.
- **The table screen's everyday screens**: the top bar, the idle screen (every state of its card, **Join with a link**, the Today list,
  **Join now**, **Use now**, **Book room**, **End now**, **Laptop**), the booking steps, the meeting screen with its controls, its dock
  and the camera's quick controls, and the **Upcoming meetings**, **Participants**, **Chat** and **Host** screens.

**Report a problem** is in the room's language too: its item of **Options**, its button under a failed join's error, its steps and its
answers; the ticket it opens is in English.

What stays in English in this release: the `/trust` page, **Options** and the screens behind it (Camera framing, Mic level, Screensaver, Door sign, the TV
remote and the touchpad, Key click), **Settings** and its PIN, **Get started**, **Magnify**'s own screen and the on-screen keyboard,
whose letters are Latin (a name typed at the table for a booking is typed in Latin letters; a phone or a laptop types any script, and
the sign shows any name). The words of the room software itself stay English too: why a join failed, a control's refusal, the
calendar's own warning, the laptop switch's problem, and, in a Jitsi Meet meeting, what the room says of Jitsi (that it needs
the meeting's password or that the one typed is not it, a moderator who did not let the room in, a server's refusal, and
"This meeting is being recorded." under the meeting's title); the card, its buttons, the password field and the lobby's wait
around them are in the room's language. The refusals a person meets when booking at a screen (that time is taken, the room
is booked now, a length the time does not allow, a booking that has started or ended) are in the room's language. The meeting
platform's own words, a dialog's title, text and buttons, the line about recording and the name of its join button, are Zoom's or
Meet's, in whatever language the platform shows.

Times and dates are written as the language writes them (French 14:30, Arabic 2:30 م, Persian with Persian digits and the Persian
calendar), from the browser's own formats, and English keeps its 12-hour times. A count takes the language's own plural forms. Arabic
and Persian run right to left; the clock moves to the left of the sign and the status rail to its right, and a camera's arrows keep
pointing where they point.

The page's own typeface, Lexend, has Latin letters only. Japanese, Chinese, Arabic and Persian are drawn in a typeface the screen
itself has for that script. A door sign's Android has them. On a table Pi or a TV Pi, Raspberry Pi OS may lack a typeface for Japanese
and Chinese: install one (`sudo apt install fonts-noto-cjk`) on each Pi of a room set to those languages. The installer does not add
it.

The guides keep quoting the English names of buttons, as a room shows them until its language is changed, with the word the room's
screen shows in the reader's language beside them in the translated guides on the website.

The translations have not yet been read by native speakers, and they have been tried in Chromium on a development machine against the
test server, at the sizes the page tests use, not yet on a table Pi, a wall panel or a TV. A wrong or awkward word is reported with the
repository's **Translation or wording fix** issue form. Each language's words are one file,
`src/croom/control/static/i18n-<lang>.js`; the English is in the scripts beside each key (`T("status.free_until", "Free until {time}")`),
and `python3 scripts/i18n_catalogs.py --missing` lists the keys a catalog lacks (a missing key shows its English on the screen).

## Select the room TV from the table

Open **Options > TV > Find TVs**, select the TV, and pair it: accept
**Croom** on an LG or Samsung TV with its own remote, allow debugging on a Fire TV,
or type at the table the code that a Sony or a Google TV shows (a Roku TV asks
nothing). The room Pi saves its brand,
IP address and discovered MAC and connects immediately. No YAML edit or service
restart is needed. If the MAC could not be found, the table can still connect;
enter the active Ethernet or Wi-Fi connection's MAC in the connection settings
to enable waking the TV. Choose the Pi's HDMI socket there if it is not HDMI 1.
Keep the TV and Pi on the same local network and reserve the TV's IP on the router.

The selection lives in `tv-settings.json` under the agent's data directory and
overrides the YAML connection defaults. Pairing keys are kept per brand and
address, mode 600. Existing LG configurations and their `tv-client-key` continue
to work; `tv.brand` defaults to `lg` and also accepts the other brands under
[TV brands](#tv-brands). Both the agent
and `croom --check-tv` restore the saved selection. **Find TVs** can change the
room's TV later; connection settings update its MAC and HDMI socket without
pairing again.

Samsung S90HD/Tizen control uses a local secure WebSocket, with no SmartThings
account. Power/wake, volume keys, mute, navigation, Home, Back, the source menu,
channel and playback keys are supported. Samsung does not expose reliable
input/volume/mute feedback through this connection: **Input** opens its source
menu, **Mute** toggles the sound, and automatic HDMI selection before joining
is unavailable. TV-pointer mode is hidden; **Room Pi mouse** and
**Full-screen touchpad** remain available. Enable **Power On with Mobile** for
wake and use **First Time Only** in Device Connection Manager if approval
prompts repeat. See [Samsung wake settings](https://www.samsung.com/us/support/troubleshoot/TSG10002365/)
and the [Samsung protocol reference](https://github.com/xchwarze/samsung-tv-ws-api).

The picker uses `POST /api/tv/select` with a host from the server's recent
discovery results, then saves and pairs that TV. `POST /api/tv/settings` changes
the selected TV's MAC and HDMI socket. Both return the current `tv` status,
which also includes `brand`, `mac` and `capabilities`. While a pairing waits
for a code that the TV shows, the status carries `pairing_code` (its `length`
and its `kind`, `digits` or `hex`), the pairing card shows a field for it, and
`POST /api/tv/pair/code` with `{"code": "..."}` hands it to the pairing; a code
of the wrong length is refused before it reaches the TV.

## TV brands

The table controls six kinds of TV. **Find TVs** lists the ones it can tell
apart on the network; any of them can also be written into `config.yaml` as
`tv.brand` with `tv.host`.

| `tv.brand` | TVs | Switch on at the TV first | Pairing | What the TV does not report |
|---|---|---|---|---|
| `lg` | LG webOS | **LG Connect Apps**, and **Mobile TV On** unless Quick Start+ is on | Accept **Croom** on the TV | Nothing: power, volume, mute, input and a pointer |
| `samsung` | Samsung Tizen | **Power On with Mobile** | Accept **Croom** on the TV | Volume, mute and input; **Input** opens the TV's source menu, and there is no pointer |
| `sony` | Sony Bravia TVs and professional displays | **IP control** with Authentication set to **Normal and Pre-Shared Key**, and **Remote start** | Type the four-digit code the TV shows | No pointer and no app list |
| `roku` | Roku TVs (TCL, Hisense, Sharp, onn and others) | **Control by mobile apps** set to Enabled, and **Fast TV start** | Nothing to accept | Volume and mute; no pointer |
| `firetv` | TVs with Fire TV built in (Amazon, Xiaomi, Toshiba, Hisense, TCL, Panasonic and others) | **ADB debugging**, under Settings, My Fire TV, Developer options | Tick **Always allow from this computer**, then **Allow** | Volume, mute and the input on screen; no pointer |
| `androidtv` | Google TV and Android TV sets (TCL, Hisense, Xiaomi, Philips, Sharp and others) | Nothing | Type the six-character code the TV shows | The input on screen, and a list of its inputs; no pointer |

- **Turning on.** An LG or a Samsung is woken with Wake-on-LAN, so it needs its
  MAC address. The other four are also told to turn on over their own
  connection, which works while the TV stays on the network in standby (the
  settings above; a network cable helps), so a missing MAC address stops nothing.
- **Inputs.** A TV that reports its input is switched to the room Pi's before a
  join only when it shows something else. A Fire TV or a Google TV cannot say
  which input it shows, so it is switched at every join. A Fire TV's HDMI
  sockets are numbered in the order of the TV's own hardware numbers, and a
  Google TV is sent the HDMI 1 to HDMI 4 keys that Android defines: if the room
  Pi does not appear, try the next socket under **Connection settings**. A Fire
  TV stick or a Roku stick has no inputs to switch.
- **Volume.** A Sony takes a volume as a number. A Google TV reports its volume
  and takes the up and down keys. The others take the keys and report nothing.
- **What pairing keeps.** One private file per brand and address under the data
  directory, mode 600: the key an LG or Samsung handed out, the RSA key a Fire
  TV allowed, a Sony's code with the id the room registered, a Roku's serial
  number (so that another Roku given the same address is not taken for the
  room's TV), or a Google TV's certificate and key.
- **Google TV's library.** The Android TV Remote protocol is spoken by
  [androidtvremote2](https://github.com/tronikos/androidtvremote2), which is one
  of the room software's dependencies: the installer and an update install it.
  A room whose software was installed while the library was an optional extra
  gets it with its next update (**Settings**, then **Software**); until then,
  selecting a Google TV answers that the library is not installed.
- **Not covered.** Hisense TVs that run VIDAA, and Philips TVs that do not run
  Google TV.
- **What is verified.** All six are tested against stand-ins, and none is yet
  confirmed on a real TV by this project. The LG adapter, the pairing and the
  touchpad are tested against a fake TV and a fake virtual mouse, not yet on an
  LG C6 behind a room Pi, and the Samsung adapter against a fake TV: the S90HD
  still needs a test on the TV itself. The Sony, Roku and Fire TV adapters are tested against
  stand-ins for each TV on a local socket, built from the makers' published
  protocols and from what
  [pybravia](https://github.com/Drafteed/pybravia),
  [python-rokuecp](https://github.com/ctalkington/python-rokuecp),
  [adb-shell](https://github.com/JeffLIrion/adb_shell) and
  [python-androidtv](https://github.com/JeffLIrion/python-androidtv) record of
  real TVs; the Fire TV wire protocol was also checked against adb-shell's own
  client. The Google TV adapter is tested against a stand-in for its library,
  and held to the library itself for its interface, the numbers of its keys and
  the certificate it makes; the protocol was not run against a TV.
  None of the four has been run against a real TV by this project.

## Run the dashboard

A dashboard is for several rooms: it shows every room at a glance, and it is
where a room is given the token it enrols with. A room works without one.
In production the dashboard runs on its own Raspberry Pi, or any 64-bit Docker
host, from `deploy/dashboard/`: Postgres and the dashboard image built from
this repo, under Docker Compose. One command installs it and later updates it:

```bash
sudo bash installer/install-dashboard.sh --admin-email you@example.com
```

It installs Docker, clones this repository into `/opt/croom-dashboard`, writes the
secrets once to `deploy/dashboard/.env` there (mode 600, never committed),
builds and starts the stack on ports 3001 and 80, and adds a nightly `pg_dump`
to `/var/backups/croom-dashboard`. `--address HOST` names the machine as the
rooms will see it, for `BASE_URL` and `WS_URL` in that file (without it, the
machine's first IPv4 address); the file is written on the first run only, so
`--admin-email` and `--address` change nothing on a later one. The machine needs
a 64-bit system and 2 GB of memory or more (4 GB builds faster). The first admin comes from `ADMIN_EMAIL` and
`ADMIN_PASSWORD` in that file and is created only when missing. At every
start the backend first upgrades the tables an older dashboard made (the steps
in `src/croom-dashboard/backend/src/migrations.ts`, which delete no row), then
creates the tables that are missing. The dashboard guide covers the Pi; `deploy/dashboard/README.md`
has the operator's commands.

### Rooms and the dashboard

A room is added with a token from the dashboard's Provisioning page. The token
is 64 hex digits, shown once; it works once, and for 24 hours (168 at most,
`expiresInHours`); the database keeps only its SHA-256. The room sends it to
`POST /api/provisioning/enroll` and gets `deviceId` and `deviceKey` back: its
own key, 64 hex digits, which the dashboard keeps only as a SHA-256 and never
shows again. The token is used up in the same statement that stores the key's
hash, so two rooms cannot enrol with one token.

The room then keeps a WebSocket open at `/ws`. Every message is
`{"type": ..., "payload": {...}}`. Within 10 seconds of connecting the room
must send `auth` with `deviceId` and `deviceKey`, or the connection is closed;
the key is compared in constant time with the stored hash. The answer is
`auth_success`, or `auth_error` with a `code` (`enrol_again`,
`invalid_credentials`, `auth_required`, `auth_timeout`) and a `message` in
words, after which the dashboard closes the connection (close code 1008). From
then on the connection is that room: `heartbeat`, `status`, `metrics`,
`meeting_event` and `room_devices` are recorded for the room that authenticated, and a `deviceId`
inside a message is never read. A room silent for 60 seconds is dropped.

The dashboard asks two things of a room, and each waits for the room's
acknowledgement: `command` carries a `requestId`, and the room answers
`command_result` with the same id, `success` and `data` or `error`.
`POST /api/devices/{id}/command` with `{"command": "get_status"}` reads the
room's status; `PUT /api/devices/{id}` with `roomName`, `location` or both
sends `configure_room`, which the room saves through its own **Settings**
(the same check, the same `config.yaml`), and the dashboard records the new
name only after the room has said it saved it. A room's name and location
apply on the room after its software restarts, as they do when changed on the
table screen. With no acknowledgement within 10 seconds the answer is a 504
"The room did not acknowledge within 10 seconds"; for a room that is offline,
or that refuses, a 409 with the words. The room's time zone is not sent: it is
the room computer's own, which **Settings**, **Room** on the room page sets.
There is no shell, no reboot and no
software update from the dashboard.

A room's table screens and door signs do not speak to the dashboard: the room
tells it of them, over the connection it has. Once authenticated a room sends
`room_devices`: for each device its `id`, `kind` (`touch` or `sign`), `name`,
`state` (`joined` or `waiting`), whether the room counts it as checking in
(`online`) and how many seconds ago it last did (`seenSecondsAgo`), its
`version`, the names of what it says it cannot do (`cannot`), and an `update`
that is under way or failed; then how many devices the room has refused. The
room sends the list again when it changes (it looks every 15 seconds) and every
5 minutes as a refresh. No token or its hash, no address, no network name, no
password and none of a device's own words is in it. The dashboard checks the
list (32 devices at most, 64 characters a text, one list in 5 seconds from a
connection), keeps the newest one of each room, whole, in
`devices."roomDevices"`, and removes it with the room. A room's page lists them
under **Devices**, and the overview counts them, with a mark for a device that
is not seen (it has joined and has not checked in with its room for 5 minutes;
devices check in every 5 seconds, and the room gives a door sign 5 minutes to
come back from an update), for an update that failed and for a device waiting
to join. The dashboard only shows them: a device is allowed, updated, restarted
or forgotten on the room's table screen, under **Settings**, then **Software**.
`auth_success` names the message in `accepts`, and a room sends it only to a
dashboard that does, so here too the dashboard and the rooms can be updated in
either order: an older dashboard is sent nothing it does not know, and of a
room whose software does not send the list the dashboard says "This room does
not report its devices yet". Whether a newer version exists is not shown: the
dashboard shows the version each device runs. None of this has been run with a
real table Pi or door sign: the tests and the end-to-end run use stand-ins that
check in as they do.

Upgrading from a dashboard without device keys: the dashboard and the rooms
can be updated in either order. A room that has no key yet (it was enrolled
before device keys) still speaks as rooms did then, its id in `auth` and in
every message, and a dashboard from before keys takes that as it always did.
Once the dashboard is updated, users, rooms and their history are kept, and
every room that was already enrolled must enrol again, once, with updated
software and a new token (Provisioning, **Rooms that must enrol again**,
**Create token**), entered on the room under **Settings**, then **AI &
dashboard**; on the dashboard there is no fallback to the old
handshake, which sent the room's id and nothing to prove it. Until then the
dashboard shows the room offline and refuses it with `enrol_again`, whose
words the room logs and shows under **Settings**, then **Check**, then
**Dashboard**.

For development on this machine:

```bash
docker run -d --name croom_postgres -e POSTGRES_USER=croom -e POSTGRES_PASSWORD=croom -e POSTGRES_DB=croom \
  -p 127.0.0.1:5432:5432 -v croom_pgdata:/var/lib/postgresql/data --restart unless-stopped postgres:16-alpine
cd src/croom-dashboard/backend && npm install && npm run dev     # API and WebSocket on :3001; settings in backend/.env (not committed)
cd src/croom-dashboard/frontend && npm install && npm run dev    # web app on :3000, proxies /api and /ws to :3001
```

Open `http://localhost:3000` and sign in; on an empty database the backend
creates the admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.
That file also needs `JWT_SECRET`, 32 characters or more (`openssl rand -hex 32`
prints one): the backend does not start without a real one, here or in
production, where the installer writes it.
Use Provisioning to create one token per room.
Devices enrol with `POST /api/provisioning/enroll`, get their device key, and
then keep a WebSocket open, authenticated with that key, for heartbeats,
status and meeting events (see Rooms and the dashboard above). Under WSL2, turn on mirrored
networking or forward ports 3000 and 3001 so the Pis can reach the dashboard.
Restart the Vite dev server after changing `tailwind.config.js`.

### Metrics and alerts from the dashboard

Both are off until the dashboard's `.env` (or, on Kubernetes, the chart's
Secret) sets them. `METRICS_TOKEN`, 32 characters or more, turns on
`GET /metrics` in Prometheus's text format. The dashboard has one port: the
web app, `/api`, `/ws` and `/metrics` all answer on 3001 (and on 80 under
Docker Compose), so that token is the only guard of `/metrics`. A request
must carry it as `Authorization: Bearer`; it is compared in constant time
(both sides hashed with SHA-256 first), a request without it gets 401, and
without `METRICS_TOKEN` the route answers 404, as an unknown path does. A
shorter token, or a placeholder, leaves the route off with a line in the log.
`/metrics` is outside `/api` and the dashboard's sign-in, with a rate limit of
its own (600 requests a minute). Its gauges:

| Metric | What it is |
|---|---|
| `croom_rooms` | Rooms on the dashboard, not counting tokens no room has used yet |
| `croom_rooms_online` | Rooms connected now |
| `croom_room_online` | 1 when the room is connected now, else 0 |
| `croom_room_last_checkin_age_seconds` | Seconds since the room's last heartbeat, status or list of its devices |
| `croom_room_in_meeting` | 1 when the room is connected and its last meeting event of the past 24 hours was a join |
| `croom_room_devices_not_seen` | Its table screens and door signs that are not seen, for a room that reports them |
| `croom_room_devices_update_failed` | Its devices whose last update failed, for a room that reports them |

Each room's line is labelled with `room_id` and `room`, the room's name as
the dashboard shows it; no meeting title, link or person is in it. A room that
loses the dashboard during a call does not send its `meeting_left`, so it can
show in a meeting until its next call ends, for 24 hours at most.
`deploy/dashboard/prometheus/scrape-croom.yml` is a scrape job that reads the
token from a file, and `deploy/dashboard/grafana/croom-rooms.json` a Grafana
board to import (rooms known, online, offline and in a meeting, rooms online
over time, a row per room, and each room's online state over time).

`ALERT_WEBHOOK_URL` turns on a message when a room has been offline for
`ALERT_OFFLINE_MINUTES` (5 unless set, 1 to 1440) and another when it is back.
Offline means its WebSocket is gone: closed, or silent for 60 seconds. The
count starts when the room first went away, and a return of less than a
minute does not restart it, so a room that drops every few minutes is still
reported; the back message comes once the room has stayed connected for a
minute, and only after an offline message, so a room away for less than the
minutes sends nothing. `ALERT_WEBHOOK_FORMAT` is `json` (the default:
`event`, `room`, `offlineSince`, `at` and `text`), `ntfy` (the words as the
body, with a title, tags and a priority), `matrix` (an `m.text` sent with a
`PUT` to the room's `/_matrix/client/v3/rooms/{room id}/send/m.room.message`
under a transaction id of the message's own, with a Matrix access token in
`ALERT_WEBHOOK_TOKEN`) or `slack-compatible` (`{"text": ...}`).
`ALERT_WEBHOOK_TOKEN`, when set, is sent as `Authorization: Bearer`. The words
are "Croom: Room 7 has been offline for 5 minutes." and "Croom: Room 7 is back
online after 12 minutes." A message is sent within 10 seconds or tried again
after 10 seconds, 1 minute and 5 minutes when the webhook cannot be reached or
answers 429 or 5xx; another answer in the 400s is not tried again. A redirect
from the webhook is not followed, and not tried again. Messages go
one at a time, and at most 100 wait. The log never holds the webhook's URL or
token. A setting that cannot work stops the dashboard at start, in words.
Which rooms were reported is kept in memory: at a start, a room seen within
the minutes before has the rest of them to come back, and a room seen longer
ago counts as already reported, so its return is announced. The webhook is
sent a room's name, whether it went offline or came back, and when; nothing
else. Tried once in containers: scraped by Prometheus, the alerts received by
ntfy, and the board imported into Grafana with each of its queries answered
(its panels were not looked at); the Matrix and Slack-style formats only
against a stand-in.

### The dashboard on Kubernetes

An organisation that runs Kubernetes can install the dashboard with the Helm
chart in `deploy/kubernetes/croom-dashboard` instead. Docker Compose on one
machine stays the default, and is what the dashboard guide covers. **The chart
has been rendered and checked against the Kubernetes schemas; it has never
been installed on a real cluster.** Its
[README](../deploy/kubernetes/croom-dashboard/README.md) has the steps, every
value, and exactly what was run. What the chart holds to:

- **No image is published.** You build it from `deploy/dashboard/Dockerfile`
  and push it to your own registry; the chart refuses to render without
  `image.repository` and `image.tag`.
- **One replica.** The backend keeps the rooms' connections in its memory, so
  it cannot run as two: `replicaCount` above 1 is refused with a message, and
  the Deployment's strategy is `Recreate`. An upgrade is a short stop, after
  which the rooms reconnect by themselves.
- **No secret has a default.** `JWT_SECRET`, `DB_PASSWORD` and
  `ADMIN_PASSWORD` come from a Secret you name (`secrets.existingSecret`,
  recommended) or from three values you give; the chart never makes one up.
- **The database** is your own PostgreSQL (`database.host`), or a small
  bundled one (`postgresql.enabled`, one pod and one volume, not meant for
  production).
- **An optional Ingress with TLS.** With it the chart sets `TRUST_PROXY=1`,
  for the one ingress controller in front; set `trustProxy` when more, or
  other, proxies stand there. The rate limits count per client address: a
  wrong number makes every browser and room share one counter, or lets a
  client choose its address. The controller must keep the rooms' WebSocket at
  `/ws` open; the README has the annotations.
- **The pods** run as a non-root user with a read-only root filesystem and no
  capabilities; the probes ask `/health`.
- **Backups** are off unless `backup.enabled` adds the nightly `pg_dump`
  CronJob that does what the timer does under Docker Compose. Without it,
  nothing backs the database up.
- **Upgrades.** The backend upgrades its database when it starts (`migrations.ts`,
  as under Docker Compose), so `helm upgrade` needs no extra step, and
  `helm rollback` does not roll the database back: take a backup before an
  upgrade that names a database change.

### Single sign-on in front of the dashboard

A reverse proxy that signs people in with your identity provider (Authelia,
oauth2-proxy, Authentik, a cloud access proxy) can stand in front of the
dashboard. [deploy/dashboard/single-sign-on.md](../deploy/dashboard/single-sign-on.md)
is the guide, with two worked examples in `deploy/dashboard/sso/`: Traefik
with Authelia, and oauth2-proxy. The rule it turns on:

- **Two requests skip the sign-in, and nothing else does:**
  `POST /api/provisioning/enroll` and `GET /ws`. Only rooms make them, and a
  room cannot sign in. The enrolment token protects the first and the room's
  device key the second, as they do without a proxy.
- **It is a second gate, not one sign-in.** The dashboard does not read the
  identity a proxy passes on: people sign in to the proxy, then to the
  dashboard itself. What the gate adds is your identity provider's second
  factor and offboarding in front of everything, and TLS.
- **The dashboard's settings change with it**: `BASE_URL` and `WS_URL` to the
  new `https` address, `TRUST_PROXY=1` for the one proxy, and the dashboard's
  own two ports moved to `127.0.0.1`, or anyone can go around the gate.
  `CORS_ORIGIN` stays unset.
- **Every room enrols again, once**, because a room keeps its id and key for
  one dashboard address.
- **The proxy must leave the `Authorization` header alone**: the dashboard's
  own sign-in travels in it.
- **The room devices' own pages on port 8080 are a separate thing**, and this
  does not protect them.

Both examples were run in Docker on one machine, in front of the real backend,
with a scripted room, a self-signed certificate and a stand-in identity
provider: the guide says what that showed and what it left unverified.

## Upgrade a room to room settings

A room set up before room settings is moved to them once, by hand, device by device:
the TV Pi first (the others check in with it), then the table Pi, then the door sign
panel. Do it outside meeting hours. Before the first room: `room-settings` is merged
into `main` and pushed, because the installer and the table Pi's agent install `main`
from GitHub; and, for the door sign, the release key exists and the release
`door-sign-<versionCode>`, for the app's current `versionCode`, is published with its `app-release.apk`, as
`android/door-sign/README.md` says under "Releases and the signing key".

**1. The TV Pi**, over SSH as the desktop user (about 20 minutes, the room down
throughout):

```bash
sudo systemctl stop croom
cd ~/croom.to && git checkout main && git pull
sudo bash installer/install.sh          # no --config: the room's config and keys are kept
sudo reboot
```

If the installer stops with an error, `sudo systemctl start croom` brings the room back
on its old version (the link still names it); fix what it said and run it again.

The installer moves the old `/opt/croom/venv` into `/opt/croom/releases/<its commit>`
(root's) and makes `/opt/croom/venv` a link to it, builds the newest `main` beside it
(10 to 20 minutes), switches the link and keeps the old release as the one to switch
back to; installs and starts `croom-admin.service` and makes `/var/lib/croom-admin`;
rewrites the units; keeps the room's config as `/etc/croom/config.yaml.good` (the one the
restart watch puts back); and sets the keyboard layout to US, which the reboot applies
(with croom on the new release). Croom is stopped first so that it does not run half on the
old code and half on the new while the link moves. Afterwards, on the table screen:
**Options**, then **Settings**: choose the room's PIN. **Software** shows the TV Pi on
the newest version, and no **Switch back** to the version before this one: it has no
Settings and no helper that starts, so it is not offered (only the installer brings
them back).

**2. The table Pi**, over SSH or at its desktop (about 5 minutes):

```bash
cd ~/croom.to && git checkout main && git pull
sudo bash installer/install-kiosk.sh --url http://<TV Pi address>:8080/
sudo reboot
```

This installs the agent (`/opt/croom-kiosk`, `croom-kiosk-agent.service`). After the
reboot, on the table screen: **Options**, then **Settings**, then **Software**, and
**Allow** beside the Touch Pi under **Devices waiting to join**. From then on
**Settings** updates and reboots it.

**3. The door sign panel**, at the panel with a laptop that has `adb` and the release
APK, per panel (about 30 minutes). The APK is `app-release.apk` from the newest `door-sign-…`
release on GitHub (the repository's Releases), or one built with the room's release key
as "Build a release" in `android/door-sign/README.md` says
([its section](../android/door-sign/README.md#build-a-release); the plain Build section makes
a debug APK, which a panel that updates itself from Settings does not take). The one-time cost: the factory reset erases
everything on the panel (its Wi-Fi, the app's room address and PIN, any other app), so
note the room address and the Wi-Fi password first, and the door shows nothing until it
is done. Then:

1. Android Settings, then System, then Reset options, then **Erase all data**. Go
   through the first-start screens without a Google account, join the Wi-Fi (or plug in
   Ethernet), and turn on USB debugging (About tablet, tap Build number seven times;
   then System, Developer options, USB debugging).
2. Over USB:

   ```bash
   adb install -r app-release.apk
   adb shell dpm set-device-owner to.croom.doorsign/.AdminReceiver
   adb shell cmd package set-home-activity to.croom.doorsign/.MainActivity
   adb shell setprop persist.sys.bootapp to.croom.doorsign/to.croom.doorsign.MainActivity
   adb shell am start -n to.croom.doorsign/.MainActivity
   ```

   `dpm` answers `Success: Device owner set to package to.croom.doorsign`; if it says
   the panel has accounts or users, the reset was not complete.
3. In the app's setup, the room's address (`<TV Pi address>:8080`) and a PIN of its own.
4. On the table screen, **Settings**, then **Software**: **Allow** beside the door sign.

A panel left on its old app keeps working as a sign; it just does not check in, so
**Settings** cannot reboot, update or move it.

## Develop and test

```bash
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]" && .venv/bin/playwright install chromium
.venv/bin/pytest -q -p no:cacheprovider --deselect tests/unit/video/test_v4l2_camera.py::TestV4L2Camera::test_start
.venv/bin/croom -v -c ~/.config/croom/config.yaml                 # run the agent on this machine (WSL2 with WSLg works)
.venv/bin/python docs/guides/croom-room-setup/build.py     # rebuild a guide's PDF after editing its index.html
```

The PC install is checked for real in a container, never on a machine you keep (the script refuses to run outside one):
`docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh`, with `ubuntu:24.04` for
Ubuntu, and `kiosk` after the script's name for the table screen, `quick` for the quick start or `package` for the
package ([Install from the package](#install-from-the-package)); each takes about five minutes, and `package` about ten.

[CONTRIBUTING.md](../CONTRIBUTING.md) has the contributor's path: the commands for each part, the rules, and what CI
runs. The essentials:

- **No test may run a privileged command.** The room software restarts services, reboots and changes Wi-Fi through
  `sudo`, `systemctl` and `nmcli`, and every test fakes them. Before running the suite on a machine you keep, put
  refusing stand-ins for those commands first on `PATH`, as `.github/workflows/ci.yml` does.
- **Which tests must pass.** The suite still carries tests from the project's first prototype that fail because they
  were written for code that never ran, and the deselected test stalls; leave them. `tests/known_failures.txt` lists
  every test that is known to fail, with the reason: those are reported as expected failures, and any other failure
  fails the run. Everything the room software added since lives under `tests/unit/control`, `tests/unit/calendar`,
  `tests/unit/deploy`, `tests/unit/installer`, `tests/unit/image`, `tests/unit/settings`,
  `tests/unit/admin`, `tests/unit/kiosk_agent` and `tests/unit/docs` (and `tv`, `meeting`, `devices`, `laptop`, `scores`
  and `core` beside them) and must
  pass (the door sign app has its own, `./gradlew testDebugUnitTest` in
  `android/door-sign`). The browser tests drive the room page and the sign in the venv's
  Chromium; the docs tests render the PDFs.
- **The documentation is tested.** `tests/unit/docs` holds this reference, the guides and `deploy/` to the code:
  sentences, numbers, routes and file names, and every relative link and `#anchor` in the repository's Markdown
  (`test_links.py`). Change a documented behaviour and its sentence together.
- **The whole suite takes over an hour in one process.** CI runs it as five shards: the room page's browser tests
  (`-n 4`, with `pytest-xdist`), the rest of `tests/unit/control`, `tests/unit/tv`, `tests/unit/meeting`, and everything
  else. CI also lints (ruff, `bash -n` and shellcheck on the installers), runs the room software on Python 3.11, runs
  the installers for real in four containers (**PC install**: the room computer on Debian 13 and Ubuntu 24.04, the table
  screen on Debian 13, and the quick start on Debian 13), tests and builds the dashboard against a real PostgreSQL, and
  runs the door sign app's unit tests. The website has its own workflow, `site.yml`.

The Zoom web SDK version is pinned once, as
`SDK_VERSION` in `src/croom/meeting/providers/zoom_sdk_site.py`; bump it there when Zoom
retires that version from its CDN. Rendering a guide or running the browser tests can leave a `core` file in the
repository's root: delete it, and never commit it.

## Implementation notes

### Specs and plans

Each piece was designed in a spec, built from a plan test-first, and reviewed
by a fresh reviewer before merging. The spec holds the why and the contracts,
the plan holds the how, step by step with the code.

| Work | Spec | Plan |
|---|---|---|
| Agent startup fix and dashboard enrollment: the services join the `Service` framework; REST enroll plus a WebSocket for heartbeats | [spec](../docs/superpowers/specs/2026-09-24-agent-startup-and-dashboard-enrollment-design.md) | [plan](../docs/superpowers/plans/2026-09-24-agent-startup-and-dashboard-enrollment.md) |
| Room control page and API: `croom.control` with `/api/status`, `/api/calendar/events` and `/api/meeting/{join,leave,mute,camera}` | [spec](../docs/superpowers/specs/2026-09-24-room-control-page-design.md) | [plan](../docs/superpowers/plans/2026-09-24-room-control-page.md) |
| Croom brand, three room configs and the installer, the door sign, the setup guide | [spec](../docs/superpowers/specs/2026-09-24-croom-brand-and-rooms-design.md) | [plan](../docs/superpowers/plans/2026-09-24-croom-brand-and-rooms.md) |
| Google Calendar credentials, the check command, the calendar guide | [spec](../docs/superpowers/specs/2026-09-25-google-calendar-credentials-design.md) | [plan](../docs/superpowers/plans/2026-09-25-google-calendar-credentials.md) |
| Zoom joins through the Meeting SDK: signature, per-room Zoom user's ZAK for outside hosts, loopback page, `croom --check-zoom`, the Zoom guide | [spec](../docs/superpowers/specs/2026-09-25-zoom-meeting-sdk-design.md) | [plan](../docs/superpowers/plans/2026-09-25-zoom-meeting-sdk.md) |
| The dashboard on a Raspberry Pi: Docker Compose packaging, production mode in the backend, the dashboard installer and guide | [spec](../docs/superpowers/specs/2026-10-05-dashboard-on-a-pi-design.md) | [plan](../docs/superpowers/plans/2026-10-05-dashboard-on-a-pi.md) |
| Google Meet as a signed-in room: the persistent profile, `croom --sign-in-meet`, pre-join camera and microphone, the Meet guide | [spec](../docs/superpowers/specs/2026-10-07-google-meet-room-account-design.md) | [plan](../docs/superpowers/plans/2026-10-07-google-meet-room-account.md) |
| The TV screensaver and the one page on the TV: `TvDisplay` owns the browser, providers borrow its page, the `/tv` page with four styles, `/api/screensaver`, the picker on the room page | [spec](../docs/superpowers/specs/2026-10-07-tv-screensaver-and-one-page-design.md) | [plan](../docs/superpowers/plans/2026-10-07-tv-screensaver-and-one-page.md) |
| Sound and camera from the room page: volume through PipeWire, MeetUp framing with timed presets, the idle camera preview on the TV | [spec](../docs/superpowers/specs/2026-10-08-sound-and-camera-controls-design.md) | [plan](../docs/superpowers/plans/2026-10-08-sound-and-camera-controls.md) |
| The room page in two modes: an idle screen and a meeting screen behind one view switch, Options with Camera framing and Screensaver, Back on every sub-screen, the ten-minute return to the idle screen, the kiosk at 1.5 times scale, a placeholder location counted as none | [spec](../docs/superpowers/specs/2026-10-12-room-page-modes-design.md) | [plan](../docs/superpowers/plans/2026-10-12-room-page-modes.md) |
| Meeting controls, live state and dialogs: what a participant or host can do from the table on Zoom (hand, reactions, captions, view, self view, participants, chat, host controls) and the four controls Google Meet's shortcuts allow (Meet's other controls came later, in Phase B below), the state as the platform has it, Zoom's dialogs acknowledged by policy or answered from the table (`ask_everything`), a Lucide icon before the label of every button but the dialog card's (whose labels are Zoom's own words), `/api/meeting/control`, `/api/meeting/dialog`, `/api/meeting/chat/seen` and `/api/meeting/diagnostics` | [spec](../docs/superpowers/specs/2026-10-13-meeting-controls-and-dialogs-design.md) | [plan](../docs/superpowers/plans/2026-10-13-meeting-controls-and-dialogs.md) |
| The TV remote and the touchpad: the LG C6 over webOS with pairing from the table, Wake-on-LAN and keep-on, every remote key from the table, the d-pad disc as a trackpad for the TV's cursor, a virtual mouse on the room Pi, a full-screen touchpad and `croom --check-tv` | [spec](../docs/superpowers/specs/2026-10-13-tv-remote-and-touchpad-design.md) | [plan](../docs/superpowers/plans/2026-10-13-tv-remote-and-touchpad.md) |
| The door sign redesigned: the status as a rail, a solid chip and a ring on the current booking, photographs of Austin under a navy overlay (nine backgrounds, eight photographs and plain, chosen on the room page), the company name, a week view, optional football scores for four schools (off by default) | [spec](../docs/superpowers/specs/2026-10-13-door-sign-design.md) | [plan](../docs/superpowers/plans/2026-10-13-door-sign.md) |
| Book the room from its screens: Book and Use now on the door sign and the room page, End now on the room page only (for meetings booked in Google too: declined as the room's guest, kept in `ended-early.json`), Cancel, the bookings kept on the device and sent to Google with the room's tag, the calendar kept for a restart without Google, double bookings flagged, `croom --check-calendar` proving the room can book | [spec](../docs/superpowers/specs/2026-10-25-room-booking-design.md) | built without a separate plan |
| The on-screen keyboard done properly: keys act the moment a finger lands, per finger, iPad layers and key caps, the preview pop, a key click that can be switched off under **Options**, then **Keyboard** | [spec](../docs/superpowers/specs/2026-10-13-on-screen-keyboard-design.md) | [plan](../docs/superpowers/plans/2026-10-13-on-screen-keyboard.md) |
| Laptop mode: the room's MeetUp lent to a laptop at the table through an ATEN US234 USB switch whose remote button a relay on GPIO17 presses, the TV switched to the laptop's HDMI input, a booking holding the time, Join refused meanwhile, `croom --check-laptop` | [spec](../docs/superpowers/specs/2026-10-27-laptop-switch-design.md) | [plan](../docs/superpowers/plans/2026-10-27-laptop-switch.md) |
| Room settings on the table screen: **Settings** behind a PIN, every config page, the keys by upload or USB stick, Sign in to Google on the TV, Check and Logs, restart with the undo, software updates with rollback for the TV Pi and the table Pi and silent updates for the door sign, Wi-Fi with the safety net on every device, the root helper `croom-admin`, check-in for the table Pi and the door sign as device owner, Mic level | [spec](../docs/superpowers/specs/2026-10-29-room-settings-design.md) | [plan](../docs/superpowers/plans/2026-10-29-room-settings.md) |
| Google Meet controls, Phase A: Meet's notices answered by the dialog policy Zoom's use, and the capture of Meet's page (armed on Settings › Check, redacted) that Phase B builds from | [spec](../docs/superpowers/specs/2026-10-30-meet-controls-design.md) | [plan](../docs/superpowers/plans/2026-10-30-meet-controls-phase-a.md) |
| Google Meet controls, Phase B: the touch Pi's Meet screens (chat, participants with Pin, host switches, layout, reactions, Admit, Deny, Remove, Mute everyone, End) pressed on the TV through Meet's own buttons, and the participants list from Google's Meet API for the organization's own meetings; the MeetUp's framing was researched for it ([research](../docs/superpowers/research/2026-11-01-meetup-framing.md)) | [spec](../docs/superpowers/specs/2026-10-30-meet-controls-design.md) | [plan](../docs/superpowers/plans/2026-11-01-meet-controls-phase-b.md) |
| The camera's live picture on the touch Pi (drag to move it, pinch to zoom), Frame people, and the MeetUp's own presets if it has them | [spec](../docs/superpowers/specs/2026-11-01-camera-view-design.md) | [plan](../docs/superpowers/plans/2026-11-01-camera-view.md) |
| The door sign's camera in UniFi Protect: each door sign an ONVIF camera (H.264 1280 × 720 at 15 fps, RTSP on 8554, ONVIF on 8000, WS-Discovery), adopted with user `camera` and the room's **Door sign camera password** (Settings › Devices), which the room hands to joined door signs in the check-in answer | [spec](../docs/superpowers/specs/2026-11-06-door-sign-camera-design.md) | [plan](../docs/superpowers/plans/2026-11-06-door-sign-camera.md) |
| The door sign camera's sound: the panel's microphone as AAC (16 kHz mono, 32 kbit/s) beside the picture, only while the room's **Door sign camera sound** (Settings › Devices, off by default) is on; the microphone permission follows the switch | [spec](../docs/superpowers/specs/2026-11-10-door-sign-camera-sound-design.md) | — |
| The door sign camera's people detection: the panel finds people in its own picture (EfficientDet-Lite0 on TensorFlow Lite, only while something moves) and tells Protect when someone is there, as ONVIF motion over a PullPoint subscription, only while the room's **Door sign camera people detection** (Settings › Devices, off by default) is on; if it can't tell people it tells Protect more, never less. Built, not yet tried on a panel or against a Protect console | [spec](../docs/superpowers/specs/2026-11-22-door-sign-camera-people-design.md) | — |
| In a meeting: **Magnify** in the top bar makes the TV's picture larger to read a shared screen (the TV Pi's browser enlarges Zoom's or Meet's page; a pad on the touch Pi moves the part shown, pinch or step buttons zoom, up to 4×); a muted microphone and a camera that is off turn their tiles red with **Muted** / **Camera off**; Zoom's "This meeting is being recorded" notice, **Leave Meeting** and **OK**, is answered for the room | [spec](../docs/superpowers/specs/2026-11-22-magnify-recording-notice-and-state-tiles-design.md) | — |
| A Microsoft 365 room mailbox as the room's calendar: read through Microsoft Graph as an application (client credentials), the week from `calendarView` with every page and every occurrence, the client secret in a file of its own from **Settings**, the last bookings kept when a read fails, Teams bookings shown and not joined, no booking from the room's screens; after an outside fork's design, verified against a stand-in only | [spec](../docs/superpowers/specs/2026-11-29-microsoft-365-calendar-design.md) | — |
| Booking in a Microsoft 365 calendar: Use now, Book room, Cancel and End now written to the room mailbox through Microsoft Graph with the application's own sign-in; the permission is the switch (`Application Calendars.ReadWrite` on the room mailboxes alone), proven by a write on January 1, 2000 and tried every 10 minutes, so a room with the read role stays read-only and says so; the room's own bookings told apart by `transactionId`; End now on an Outlook meeting shows the room's copy as Free; a refused write turns the room back to reading. Verified against a stand-in only | [spec](../docs/superpowers/specs/2026-11-29-microsoft-365-booking-design.md) | [plan](../docs/superpowers/plans/2026-11-29-microsoft-365-booking.md) |
| A calendar on the organization's own server (CalDAV) as the room's calendar: found from the server's address or given whole, read with a `REPORT` the server expands (or the room, for the common rules), booked in with one event per booking written only where nothing is and changed only if unchanged, End now as a meeting marked free; the password typed in **Settings** into a file of its own; tested against a stand-in and tried by hand against Radicale and Nextcloud in containers, not in a real room | [spec](../docs/superpowers/specs/2026-12-07-caldav-calendar-design.md) | — |
| Rooms prove themselves to the dashboard: a device key for every room, handed out once at enrolment and kept as a hash; enrolment tokens that work once; the WebSocket authenticated within 10 seconds and every message recorded for the room that authenticated; no start without a real `JWT_SECRET`; the room's status, name and location from the dashboard, each acknowledged by the room; the database upgraded at start, and rooms from before enrolling again once. The design is Matt Hanley's, from the fork [Inflection-Space-Systems/croom.to](https://github.com/Inflection-Space-Systems/croom.to) | [spec](../docs/superpowers/specs/2026-11-29-dashboard-device-authentication-design.md) | built without a separate plan |
| Your own photographs on the door sign: **Settings**, then **Door sign pictures** adds up to twelve (JPEG, PNG or WebP by content, 20 MB and 50 megapixels at most), each decoded in a process of its own and kept as a JPEG of the room's own making in the data directory; chosen there or under **Options**, then **Door sign**; a slightly heavier overlay so that every word reads over any picture. Run against real files and a desktop Chromium, not on a Raspberry Pi, a wall panel or a phone | [spec](../docs/superpowers/specs/2026-11-29-door-sign-photos-design.md) | [plan](../docs/superpowers/plans/2026-11-29-door-sign-photos.md) |
| Jitsi Meet on a server the organization names: a link is a Jitsi meeting only when its host is on the room's list (`meeting.jitsi_domains`, **Settings**, then **Meetings**); a page of the room's own on the loopback address embeds Jitsi's IFrame API from that server under a content security policy that names it alone; the table's controls are the API's commands, each answered from the event that follows; a lobby, a password typed at the table, and a secured server's key as a fourth key file from which the room signs a token for each join. Tested against a stand-in, and tried against a self-hosted server in containers; never in a real room | [spec](../docs/superpowers/specs/2026-11-29-jitsi-meet-design.md) | [plan](../docs/superpowers/plans/2026-11-29-jitsi-meet.md) |
| BigBlueButton on servers the organization names: a link is a BigBlueButton meeting only when its host is on the room's list (`meeting.bigbluebutton_domains`, **Settings**, then **Meetings**), a Greenlight 3 room or a signed join link; the room drives BigBlueButton's own page on the TV by the `data-test` names of its buttons, and ends the join when a page leaves the listed servers (a server's redirect loads first); the microphone and never listen only, the echo test passed by the room, an access code typed at the table, waiting for the meeting to start or for a moderator; the microphone, the camera, the hand and leaving at the table. Tested against a stand-in; in meetings on a real BigBlueButton 4.0 with Greenlight 3 in containers | [spec](../docs/superpowers/specs/2026-12-07-bigbluebutton-design.md) | — |
| La Suite Meet on servers the organization names: a link is a La Suite Meet call only when its host is on the room's list (`meeting.lasuite_meet_domains`, **Settings**, then **Meetings**) and its path is a room code; the room drives La Suite Meet's own page on the TV, joins as a guest with the origin's data cleared before and after, sets the page to English to read its toggles, ends the join when a page leaves the listed servers (a server's redirect loads first), reads the waiting room from the answers the page gets from its backend; the microphone, the camera, the hand and leaving at the table. Tested against a stand-in; in calls on a real La Suite Meet 1.39.0 in containers | [spec](../docs/superpowers/specs/2026-12-08-la-suite-meet-design.md) | — |
| Microsoft Teams through the organization's Azure Communication Services resource: a Teams link known by rule; a page of the room's own on `localhost` runs Microsoft's calling library, which the room downloads from npm at the organization's request and checks against a pinned SHA-512; tokens from the Identity API signed with the resource's key, an identity per join deleted after it; the table's controls answered from the library's events; the page lays out the meeting. Webex examined and not built. Tested against a stand-in and the real library offline; never in a real Teams meeting | [spec](../docs/superpowers/specs/2026-11-29-teams-and-webex-design.md) | [plan](../docs/superpowers/plans/2026-11-29-teams.md) |
| A room's table screens and door signs on the dashboard: the room sends the list it has of them (kind, name, joined or waiting, last check-in, version, what each cannot do, an update under way or failed) over its own connection, and never a token, an address or a network; the dashboard keeps the newest list of each room, lists it on the room's page and marks a device not seen for 5 minutes or with a failed update on the overview; read-only; an older room or an older dashboard goes on as before. Run with stand-ins only, not with a real table Pi or door sign | [spec](../docs/superpowers/specs/2026-11-29-room-devices-on-dashboard-design.md) | built without a separate plan |
| HTTPS on the room's pages: each room makes a certificate authority of its own (it may sign for `.local` names and private addresses only) and serves its pages a second time on port 8443, beside plain HTTP on 8080; the certificate renews itself and follows the room's address; `/trust` for a phone or a laptop, `install-kiosk.sh` for the table screen, the fingerprint on **Security** and on the TV's first-run screen, **Settings over HTTPS only**; the door sign app is not on it. Run on a development machine and in containers, not on a Raspberry Pi, a phone or a wall panel | [spec](../docs/superpowers/specs/2026-11-29-https-room-pages-design.md) | [plan](../docs/superpowers/plans/2026-11-29-https-room-pages.md) |
| The dashboard on Kubernetes and behind a sign-in proxy: a Helm chart beside Docker Compose (one replica enforced, no default secret, an external or a small bundled PostgreSQL, an optional Ingress and backup CronJob), rendered and schema-checked but never installed on a real cluster; and a guide to single sign-on in front of the dashboard, where the rooms' enrolment and WebSocket skip the sign-in and the dashboard keeps its own, with two examples run against stand-ins | [spec](../docs/superpowers/specs/2026-11-29-dashboard-kubernetes-and-single-sign-on-design.md) | built without a separate plan |
| The room computer's installer as a Debian package: one `croom_<version>_all.deb` for a Raspberry Pi and a PC, the command `croom-setup`, nothing of the room's software in it (the release folders stay the root helper's), `apt remove` and `apt purge` as the first way to remove a room, built with `dpkg-deb` and checked in containers, never yet on a Raspberry Pi or a real PC | [spec](../docs/superpowers/specs/2026-11-29-system-package-design.md) | [plan](../docs/superpowers/plans/2026-11-29-system-package.md) |
| The room's screens in eleven languages: `room.language` (Settings, Room), the door sign, the TV page and the table's everyday screens worded from one catalog per language with the English inline, times and counts from the browser's `Intl`, right to left for Arabic and Persian, booking refusals as codes | [spec](../docs/superpowers/specs/2026-11-29-room-screens-languages-design.md) | [plan](../docs/superpowers/plans/2026-11-29-room-screens-languages.md) |
| An SD card image for a Raspberry Pi: Raspberry Pi OS as Raspberry Pi publishes it, pinned by its SHA-256, with the croom package and a first-start unit added, so that the card installs the room by itself; built without root or an emulator by writing inside the image file, read back and compared; never yet started on a Raspberry Pi | [spec](../docs/superpowers/specs/2026-11-29-sd-card-image-design.md) | [plan](../docs/superpowers/plans/2026-11-29-sd-card-image.md) |
| AI in the room: a design note, decided by the owner on 2026-11-30. Its phase 1 is built: the services, and no microphone (the provider interface with an OpenAI-compatible file and an Anthropic file, the **Meeting notes** group in **Settings**, the services' key, **Check**, on this network or outside it). So is its phase 2: notes of a meeting in the room, with no call (**Take notes**, the TV's badge, the encrypted notes behind their link on the HTTPS port). So is its phase 3: notes of a call on a Jitsi Meet server the organization runs (the call told in the room's name and in the chat before anything is recorded, a second stream for what the speaker plays). So is its phase 4: the silence cut out on the room computer before the sound is sent (Silero VAD, which ships with the room), and the notes also mailed to the booking's organizer when the person at the table ticks it, through a relay the organization names. All four are tested against stand-ins only. Meeting notes as the first step (started by a person at the table for one meeting, said on the TV and to the call, off until switched on in **Settings**), which meetings a room may take notes of and what Zoom's, Google's and Jitsi's terms say, where the sound and the words go (a model on the organization's own network, or a hosted provider the table names), what is kept and for how long, one small interface for providers, what a meeting costs, and what is never to be built | [spec](../docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md) | [plan](../docs/superpowers/plans/2026-11-30-meeting-notes-services.md), [plan](../docs/superpowers/plans/2026-11-30-meeting-notes-in-the-room.md), [plan](../docs/superpowers/plans/2026-12-01-meeting-notes-jitsi-call.md), [plan](../docs/superpowers/plans/2026-12-01-meeting-notes-silence-and-mail.md) |
| Updates from a mirror of your own: root names an `https://` git mirror, a branch and a version to hold rooms at in `/etc/croom/update-source.json` (`python -m croom.admin --update-source`, or the installer's `CROOM_UPDATE_SOURCE`); the TV Pi reads it from a partial clone, the table Pi from its own `KIOSK_REPO_URL` and `KIOSK_BRANCH`, the door sign from the organization's list of releases or not at all | [spec](../docs/superpowers/specs/2026-12-07-updates-from-a-mirror-design.md) | built without a separate plan |
| The dashboard's rooms for Prometheus and a message when a room goes offline: `GET /metrics` behind its own bearer token, seven gauges and no person's name, a Grafana board and a scrape example; a webhook in json, ntfy, Matrix or Slack-style after a room has been offline for some minutes and when it is back, debounced both ways and retried; the chart's optional Secret keys | [spec](../docs/superpowers/specs/2026-12-07-dashboard-metrics-and-alerts-design.md) | built without a separate plan |
| The room's state for building systems over MQTT: booked, in use, the people count while it is counted and the next booking's start (its title only when allowed), retained at QoS 1 under `croom/<room id>/` with a last will, found by Home Assistant's MQTT discovery; a publish-only MQTT 3.1.1 client in the standard library; TLS always, or no encryption on this network only; the password as a key file; **Check**, then **Building systems**; off by default | [spec](../docs/superpowers/specs/2026-12-07-building-systems-mqtt-design.md) | — |
| Meeting notes of a Jitsi call from the Jitsi server's own transcription, instead of the room recording the call: how a participant receives the server's lines (the IFrame API's `transcriptionChunkReceived`, each line from one person's microphone), what the server's administrator must enable, and the owner's decisions of 2026-12-08 (names typed in the call, only a transcription already running, the recording when there is none, off by default). Built, and tested against a stand-in for Jitsi's script and stand-in services only, never against a Jitsi server that transcribes | [spec](../docs/superpowers/specs/2026-12-08-notes-from-jitsi-transcription-design.md) | [plan](../docs/superpowers/plans/2026-12-08-notes-from-jitsi-transcription.md) |
| Element Call (Matrix) on servers the organization names: a link is an Element Call call only when its host is on the room's list (`meeting.element_call_domains`, **Settings**, then **Meetings**); the room drives Element Call's own page on the TV, signed in as its own Matrix account from a key file, or, with guest join on, as a guest its page registers once a person accepts the server's licence agreement at the table (section 12), signs out and clears the browser's storage after each meeting (a guest's account deactivated first, section 13), reads the views that end a join by the keys of Element Call's language file (so the page is in the room's language when Element Call has it), refuses the TV's requests addressed to any host off the list (a listed server's redirect of one is followed) and ends the join when the call's page goes to one, so a call on another organization's media server is joined only when its hosts are listed; the microphone, the camera and leaving at the table. Tested against a stand-in, and joined once through Element Call's own page in a real Element Call, Synapse and LiveKit in containers, alone in the call with a made-up camera and microphone | [spec](../docs/superpowers/specs/2026-12-08-element-call-design.md) | — |
| Report a problem from the table: a button on the room page opens a ticket in the organization's own helpdesk (GLPI, Zammad, a mail address or a webhook), sent by the room itself, with its software, its devices and the problems it has noted, and no line of its log. Never a picture or a sound, and nothing said, shown or named in a meeting: only whether a call is under way, on which platform, and its error; off by default. Tested against stand-ins, and once by hand against GLPI and Zammad in containers | [spec](../docs/superpowers/specs/2026-12-08-report-a-problem-design.md) | — |
| Meeting notes sent to the organization's own tools, decided by the owner on 2026-12-08 and built: one destination named in **Settings**, a WebDAV folder (Nextcloud, with a file drop the room can add to and not read) or a webhook signed by Standard Webhooks; named on the table's card and ticked for each meeting; text only, once the notes are written, never the link and never sound; the tries of the mail; **Send a test**. Tested against stand-ins, and run once against Nextcloud 35 and a Standard Webhooks receiver in containers; never in a real room. Matrix, Mattermost, Outline, BookStack and La Suite Docs later | [spec](../docs/superpowers/specs/2026-12-08-notes-to-your-tools-design.md) | [plan](../docs/superpowers/plans/2026-12-08-notes-to-your-tools.md) |
| Nextcloud Talk on servers the organization names: a link is a Talk call only when its host is on the room's list (`meeting.nextcloud_talk_domains`, **Settings**, then **Meetings**) and its path is a conversation's; the room drives Talk's own page on the TV as a guest, with the origin's data cleared before and after, asks for the page in English to read its buttons, ends the join when a page leaves the listed servers (a server's redirect, to its sign-in or another host, loads first), reads where the conversation stands from Talk's documented API; the conversation's password at the table, the lobby and a call not yet started as the waiting room; the microphone, the camera and leaving at the table. Tested against a stand-in; in calls on a real Talk 25 in containers | [spec](../docs/superpowers/specs/2026-12-08-nextcloud-talk-design.md) | — |
| Signed releases and a bill of materials: decided by the owner on 2026-12-08 (keyless Sigstore signatures, CycloneDX). Its phase 2 is built: every release file signed by its release job in the `release` environment, which waits for the owner and refuses to sign without a reviewer; each signature verified against the trusted root a room carries; bills of materials for the package, the room's libraries, the dashboard, the image and the door sign; the door sign's APK built and signed in Actions. Nothing has been signed by a real release yet. Phase 3, a room that installs signed versions only, is not built | [spec](../docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md) | [plan](../docs/superpowers/plans/2026-12-08-signed-releases.md) |

### Decisions worth knowing before changing things

- The room page and sign are open on the LAN by design; joins are restricted to the configured platforms' hostnames and every POST must be JSON. The meeting screen's Sound row and the Camera screens call `/api/audio/volume` and `/api/camera/{move,zoom,home,presets/<slot>,setup,preview}`, and **Mic level** `/api/audio/mic` (`{level}` or `{step}`, open like the volume), and `/api/status` carries their `audio`, `mic` and `camera` blocks. The door sign reads `/api/status` (which carries `room.company`, `settings` with `sign_background` and `sign_scores` (and the room page's `key_click`) and, only while a school is on, `scores`: a list with one entry per school, its `last` and `next` null until the first read), `/api/calendar/events` and, when **This week** is tapped, `/api/calendar/week` (the next seven days, today first, each `{date, label, events}` by the device's local day); `POST /api/settings` changes `sign_background`, `sign_scores` and `key_click`, and refuses a bad value with words.
- The room's own photographs for the door sign ([Your own photographs on the door sign](#your-own-photographs-on-the-door-sign)). Behind the PIN: `GET /api/settings/sign-pictures` (`{pictures, limit, max_bytes, background}`, each picture `{key, url, small, width, height, bytes}`), `POST /api/settings/sign-pictures` (the one other Settings POST that is not JSON: multipart, field `file`, 20 MB at most; 201 with the picture, 200 when the room has that very file already) and `POST /api/settings/sign-pictures/{key}/remove`. Open, as the sign is: `GET /api/sign/pictures/{key}.jpg` and `{key}-small.jpg` (`image/jpeg`, `nosniff`; any other name is 404 before a file is looked for), and `/api/status` carries `sign_pictures`, the keys oldest first. `POST /api/settings` takes such a key as `sign_background` only while the room has the picture. The name an upload is sent under and the type the browser states are never used; a refusal is words with 400 (not a picture the room takes), 413 (too large, by the stated length and by count), 409 (twelve already), 415 (not a form upload), 503 (no folder, or the picture not made in 60 seconds) or 500 (the disk refused).
- The camera's live picture and Frame people (the touch Pi's camera screen). `GET /api/camera/view` is a WebSocket and the one route not open on the LAN: it is refused (403) unless the socket's own peer address (never a header) is that of an allowed touch Pi (Settings, then **Devices**) that checked in within the last 30 seconds, and an open socket is closed once that stops being so (refused or forgotten in Settings, or no longer checking in; looked at every 10 seconds) or once the touch Pi stops answering its pings (about 15 seconds). It sends one JPEG per binary message (640 by 360, about ten a second, always the newest: a slow reader skips the ones between) and `{"state": ...}` text messages at the start and at each change (`off`, `starting`, `on`, `camera_off`, `laptop`, `failed`); the TV's Chromium runs its tap on the camera (shared through `getUserMedia`, never opened outside Chromium) only while a socket is open, outside Laptop mode and, in a call, while the room's camera is on. `POST /api/camera/frame` (JSON, as every POST) frames the people in the room once from one picture (up to 1280 by 720, in the camera's own shape): it answers the `camera` block with `framed` (how many people) and `turned` (false without Set up: it only zoomed), or a 409 in words ("Already framing", "Moving…", "The camera is on the laptop", "Your camera is off in the call"). `/api/status` carries `camera.framing` (true while Frame people runs) and `camera.view` (`{"allowed": ...}`: whether the device asking may open the picture).
- Booking at the room's screens: `GET /api/bookings/slots` (`?date=YYYY-MM-DD`: that day's open start times), `POST /api/bookings` (**Book**: `start`, `minutes`, `title` and `source`), `POST /api/bookings/now` (**Use now**), `POST /api/bookings/{key}/cancel` and `POST /api/bookings/{key}/end` (**End now**, answered only with `"source": "room page"`, a 403 otherwise, so that nobody in the hallway ends a meeting). They are open on the LAN as the page is, every POST is JSON, and a room with no calendar to book in (none at all, or a Microsoft 365 room mailbox its application may only read) answers 503 in words.
- The camera's picture settings and Tracking: `POST /api/camera/picture` with `{"name": "brightness", "value": 140}` changes one picture setting of a camera that has it (`brightness`, `contrast`, `saturation`, `sharpness`, `backlight_compensation`, `white_balance_automatic`, `white_balance_temperature`) and keeps it for the room, and `{"reset": true}` puts each back to the camera's default: **Picture** and **Reset picture**, under **Set up** on the **Camera framing** screen. `POST /api/camera/tracking` with `{"on": true}` or `false` is the meeting screen's **Tracking**, for the call that is on ([Auto framing, and counting the people in the room](#auto-framing-and-counting-the-people-in-the-room)); a 409 in words outside a call or in a room that cannot follow people.
- A room's first run ([A room's first run](#a-rooms-first-run)): `GET /api/setup` and `POST /api/setup/dismiss` are open on the LAN as the status is, and `/api/status` carries `setup.first_run`. The mark is `first-run` in the data directory; the room software only ever removes it.
- Meeting notes ([Meeting notes](#meeting-notes)). Open on the LAN as the room's everyday controls are: `GET /api/notes` (the table's card: `offered`, `state` (`off`, `ready`, `listening`, `paused`, `writing`, `written`, `failed`), `where`, `keep_hours`, `keep_words`, `started_at`, `ends_at`, `outcome`, `refused`, `call` (in a call: `{allowed, server, name, way}`, whether notes may be taken of it, the server it is on, the room's name there while notes are taken, and `way`, `lines` when the words come from the Jitsi server's own transcription or `recording`), `mail` (with mail switched on: `offered`, `relay`, `host`, `clear`, `refused`, `why`, or `asked` while notes are taken; its `organizer` only for the room's allowed table screen over HTTPS), `send` (with a destination chosen: `offered`, `name`, `host`, `on_network`, `clear`, `kind`, `refused`, or `asked` while notes are taken; on every screen), `screen`, `can_start`, and `code`, `{link, qr}`, only for the room's allowed table screen over HTTPS), `POST /api/notes/pause` (`{"paused": true}`) and `POST /api/notes/stop` (`{"write": true}` or `false`). `POST /api/notes/start` is answered only to the allowed table screen over HTTPS (403 otherwise), and a 409 with a `code` and words when notes cannot start (in a call: `call`, `call_server`, `call_joining`, or `not_told_name`, `not_told_chat`, `not_told_page` when the call could not be told, and `way_changed` when the body's `way`, the one the card showed, `lines` or `recording`, no longer holds: nothing is told or recorded, and the card shows the new way). Its body `{"mail": true}` asks for the notes to be mailed to the organizer of the booking under way, whom the room takes from its calendar and never from the request; with no organizer, a 409 `mail_no_organizer`, and `mail_off`, `mail_relay_outside`, `mail_relay_clear` or `mail_relay_not_found` when mail cannot be sent. `{"send": true}` asks for them to be sent to the destination Settings names: `send_off`, `send_no_secret`, `send_outside`, `send_clear` or `send_not_found` when they cannot be. `GET /notes/{id}/{key}` and `POST /notes/{id}/{key}/delete` are answered on the HTTPS port only; any link that opens nothing, and any notes path on port 8080, is the 404 of an unknown path. `/api/status` carries `notes`, `{on, paused}`, only in a room that offers notes. No route lists notes.
- HTTPS on the room's pages ([HTTPS on the room's pages](#https-on-the-rooms-pages)): the same application on a second port, `control.https_port`. Open on the LAN as the status is: `GET /trust`, `GET /api/https` and `GET /api/https/authority.crt` (and `.pem`). Behind the PIN: `POST /api/settings/https/authority` and `POST /api/settings/https/only`. Port 8080 never redirects, and no answer carries `Strict-Transport-Security`.
- **Settings** is the one part of the room page behind a PIN. Open: `GET /api/settings/pin` (`{set, locked_minutes, unlocked}`, and `https_only` while Settings is kept to HTTPS and the screen asking is on plain HTTP), `POST /api/settings/pin/set` (only while no PIN is set), `POST /api/settings/unlock` (`{pin}`, answering `{token, expires_in}`) and `POST /api/settings/lock`. Every other `/api/settings/...` route but `/api/settings` itself (the door sign's look and the key click, open as before) needs the token in an `X-Croom-Unlock` header and answers 401 `{"error": "Enter the PIN", "locked": false}` without a good one, or 423 with the minutes left during a lock-out: `pin/change`; `config/{page}` (GET the values and the fields, POST `{"values": {path: value}}`, a 400 with `errors` by path for a refused one); `restart` (GET the undo record, POST Restart now); `credentials` (GET what each key is), `credentials/{google|zoom}` (multipart, field `file`, 64 KB at most), `credentials/{kind}/usb` (`{path}`), `credentials/zoom/typed`, `credentials/microsoft/typed`, `credentials/notes/typed` and `usb-files`; `laptop/test`; `notes/check` (Meeting notes' Check); `google/sign-in` and its `/done`, `/cancel` and `/state`; `checks/{name}`; `logs?level=&before=`; `software`, `software/update` (`{device, commit}`, or a door sign's `version_code`), `software/update-all`, `software/rollback` and `reboot` (`{device}`); `devices`, `devices/{id}/allow|refuse|forget` and `devices/{id}/jobs`; `network` and `network/{device}/scan|connect|forget`. Every POST is JSON (the key upload and a door sign picture's upload excepted) and a refusal is words, `{"error": …}`; restart, reboot, update, Wi-Fi changes and the sign-in are a 409 "Leave the meeting first" in a meeting, and a privileged route is a 503 "Not available on this device" without the helper. The devices' own routes take no PIN: `POST /api/devices/checkin` (a device's id and kind, and its token in `X-Croom-Device-Token`), `GET /api/devices/apk/{versionCode}` (a joined door sign's id and token) and `GET /api/devices/seen-since` (answered only to the TV Pi itself, for the helper's Wi-Fi check).
- Mute and Camera keep their own routes and send the state their button names, `POST /api/meeting/mute` with `{"muted": true}` and `POST /api/meeting/camera` with `{"on": false}`: the agent sets that state (a microphone or camera that is as asked is left alone), so a tap made a moment after the host muted the room, or after the camera went off at the TV, ends as the person asked and does not flip it back; a body that names no state still toggles, as the routes always did, and both answer with the meeting block as well as the state. The meeting screen's other controls are one route: `POST /api/meeting/control` with `{"name": ..., "value": ...}`; a Zoom dialog that waits for a tap is answered with `POST /api/meeting/dialog` (`{"id": ..., "button": ...}`) and the chat the table has read is reported with `POST /api/meeting/chat/seen`. All three answer `{"meeting": ...}`, the block `/api/status` carries, so the table draws from one shape; a control the platform cannot carry out is a 409 with its words, an unknown name included. `GET /api/meeting/diagnostics` is the support route for pinning a platform's real wording from a device: during a call it lists what the platform's page shows (on a Zoom call the footer's buttons, the Reactions picker's and View menu's items, every dialog met and the SDK version; on a Meet call the labels the page draws), and on a Zoom call it briefly opens the Reactions and View menus on the TV, so it is never polled. `/api/status` is unauthenticated on the LAN, as the whole page is, and now carries the participants' names, the last twenty chat messages and the words of a waiting dialog, as it already carried the meeting link (its passcode too, when the link has one); `/api/meeting/diagnostics` is open the same way and lists more of the meeting (the whole roster with its flags, the words of every dialog met).
- The dark theme is Tailwind's stock charcoal (`#111827` page, `#1F2937` cards) with the Croom blue accent and Lexend; navy was rejected for dark mode.
- Brand assets (logo, Lexend, its OFL licence) are bundled under `src/croom/control/static` and in each guide folder, so nothing loads from the internet.
- Icons are [Lucide](https://lucide.dev) (ISC licence, lucide-react 0.303.0), in one sprite, `src/croom/control/static/icons.svg`, with the licence text beside it in `LICENSES.md`; the room guide draws the same symbols inline.
- Nothing joins or leaves by itself; Join now opens ten minutes before a booking.
- The TV remote and the touchpad call `/api/tv/control`, `/api/tv/pair`, `/api/tv/pair/code`, `/api/tv/forget` and `/api/tv/discover` (every POST must be JSON, as elsewhere), and `/api/status` carries the `tv` block they draw from (`configured`, `paired`, `refused`, `prompting`, `on`, `reachable`, `name`, `volume`, `muted`, `input`, `inputs`, `app`, `channel`, `keep_on`, `held_off`, `host` and `pi_input`); `prompting` is true while the TV shows its pairing prompt for the key the table keeps (the agent has waited at it longer than a TV that does not answer takes: the TV has forgotten the table), and the page's status line then says to **Forget TV**, then **Pair**. The touchpad's events travel over one WebSocket, `/ws/pointer`, as JSON messages like `{"target": "tv", "type": "move", "dx": 3, "dy": -2}` (targets `tv` and `pi`; types `move`, `tap`, `right`, `scroll`, `down` and `up`); a `keys` message (`{"target": "pi", "type": "keys", "text": "abc"}`, or `"key": "Enter"` and the like) types on the room Pi through a virtual keyboard beside the virtual mouse, with US key codes, and only while **Sign in to Google** is open; the TV's cursor takes none. The cursor is not a control: it takes no turn behind the controls, which go one at a time (a Turn on waits up to 23 seconds for the TV). Like the rest of the page, the pointer takes no sign-in, so anyone on the network who can open the page can drive the TV and the Pi's mouse; a page from another site is refused the pointer. An LG is reached over webOS's socket (`aiowebostv`) after a one-time pairing; each other brand has an adapter of its own under `src/croom/tv/` ([TV brands](#tv-brands)), and what follows about waking is an LG's. To turn a TV on the agent sends a Wake-on-LAN message first, whatever the TV keeps (`wakeonlan`, a limited broadcast from the default-route interface: the Pi and the TV must share that network), so a missing or malformed `mac` stops a Turn on, a join's wake and the re-wake alike; a TV that is fully off is woken by that message alone, which needs Mobile TV On, and a TV that keeps its socket in standby (Quick Start+) is then told to turn on over it, so it needs no Mobile TV On. The room Pi's mouse is a virtual device on `/dev/uinput` (`evdev`), made in a thread as the TV's browser starts (to park its pointer) or when the first pointer socket opens, so that the desktop has it before the first touch, and kept until the agent stops; the desktop's autostart (`~/.config/labwc/autostart`, written by the installer) runs `python -m croom.tv.park_pointer` to park it before the agent is up (the Pi's desktop takes it like a USB mouse, so its own pointer should appear on the TV from then on; the first use in a room confirms it); the installer's udev rule gives `/dev/uinput` to the `input` group, loads the `uinput` module at boot and puts the desktop user in that group, and `evdev` has no wheel, so `python3-dev`, `gcc` and `libc6-dev` must be on the device before the agent is installed or updated.
- Laptop mode calls `POST /api/laptop`, `{"to": "laptop", "minutes"?: n}` to lend the MeetUp to the laptop at the table (the TV switches to `tv.laptop_input`, and a booking holds the time unless the room has no calendar it books in, when there is no end and no booking) or `{"to": "room"}` to take it back, and answers with the `laptop` status block, or a 409 in words when it cannot be done (every POST must be JSON, as elsewhere). `/api/status` carries that block as `laptop` (`enabled`, `available`, `holder`, `until`, `made_booking`, `switching` and `problem`); `holder` is `room` or `laptop` only. Join (`POST /api/meeting/join`) is refused with a 409 while the laptop has the MeetUp.
- The table Pi's kiosk browser hides the Pi's own on-screen keyboard, so the room page carries its own, opened with `?keyboard=1`; the TV Pi's desktop launcher gets sudo for exactly `systemctl start|restart croom` and nothing else (`/etc/sudoers.d/croom`).
- The room page's keyboard acts on each touch as it lands, one pointer event per finger and never on the click a browser adds after a lift (it adds one for the first finger only), so two thumbs typing fast lose nothing. It builds the rows of a layer once and changes their labels in place, so no key under a finger is ever replaced, and it hides only for a tap elsewhere, its own hide key, Join or a change of screen. Its click is a 1.2 kHz tick that fades out in 4 ms, made by the browser's audio (no sound file, so it plays through the table Pi's audio output), with a short buzz where the device has a motor; the choice is the room's `key_click` setting, kept with the screensaver's in `control-settings.json` and served at `/api/settings`, on until someone turns it off.
- The TV shows one page, owned by the agent: the screensaver when idle, the meeting when joined. The providers borrow that page and hand it back; nothing else ever opens a window on the TV, and the TV needs no keyboard or mouse. The browser runs in kiosk mode (`meeting.kiosk`) with no fixed viewport, so the page fills the TV at whatever resolution the Pi drives it. It always runs on a profile folder: the Meet sign-in profile when one is configured, otherwise a throwaway folder in the temp folder that a clean stop removes and the next start sweeps if the agent was killed, because Chromium keeps kiosk mode for the window it opens at startup only and only a profile launch opens one (a launch without a profile put a tab strip and an address bar on the TV). If the TV page dies, the agent starts the browser again the next time the page is needed, and after a crash on the screensaver without waiting for that (paused for ten seconds when the browser had only just started), rather than opening a replacement page, which would come up in a plain window too.
- With a calendar address configured, only that calendar is read; the room resource's declined (double-booked) and cancelled bookings are dropped; a link typed into an event wins over an automatically added Meet.
- Google Meet refuses guests that arrive through an automated browser, so each room joins Meet signed in as its own Workspace user from a persistent browser profile (`meeting.google_profile_dir`); the browser is never disguised. `croom --sign-in-meet` does the one-time sign-in on the room's screen, and **Sign in to Google** under **Settings**, then **Meetings** does it from the table, on the TV, with the service running.
- Zoom is joined through Zoom's Meeting SDK, never by driving the public web client, which blocks automated guests. Meetings on your own account need only the SDK app's signature; meetings hosted elsewhere need Zoom's review of the SDK app (it may stay unlisted; its production credentials are the approved ones) plus the room's Zoom user and its ZAK, fetched with the Server-to-Server credential.
- Jitsi Meet is joined through Jitsi's own interface for pages that embed it (the IFrame API, from `https://<server>/external_api.js`), on a page of the room's own, as Zoom is joined through its SDK: commands and events, where driving Jitsi's page as the room drives Meet's would mean finding and pressing buttons that change from one server's version to the next. A self-hosted server has any name, so a link is a Jitsi meeting only when its host is on the room's list, which is empty until someone names a server; `meet.jit.si` is never guessed from a link. What Jitsi's interface gives no way to (reactions, captions, the lobby's list) is not offered at the table.
- BigBlueButton has no interface for a page that embeds it, so the room drives its own page on the TV, as it drives Google Meet's, by the `data-test` names BigBlueButton's own browser tests give its buttons (they last from one version to the next because those tests depend on them). A link is a BigBlueButton meeting only when its host is on the room's list, and a page that leaves that list while the room joins or is in the meeting ends the join (a server's redirect loads before the room reads it). The room chooses the microphone, never listen only, and does not agree to a recording on behalf of the people in the room.
- La Suite Meet has no interface for a page that embeds it and gives its buttons no test names, so the room drives its own page on the TV as a guest: it reads the microphone and camera buttons by their English names (it sets the page to English), the hand and **Leave** by the names La Suite Meet's own analytics give them, and the waiting room from the answers the page gets from its server. Everything the TV's browser keeps for the server is cleared before and after each call, so each join is a new guest and nobody's session is left behind. A link is a La Suite Meet call only when its host is on the room's list, and a page that leaves that list while the room joins or is in the call ends the join (a server's redirect loads before the room reads it).
- Element Call makes every person in a call a Matrix account, so the room signs in as its own, from a key file, on Element Call's own sign-in page (or, with guest join on and where that account cannot sign in, joins as a guest Element Call's page registers, once a person at the table accepts the server's licence agreement): only on a call server whose `config.json` names the account's homeserver, and only when that homeserver is on the room's list. The room reads Element Call's buttons by the test names its own tests give them and the views that end a join by the keys of the language file Element Call's page fetches, so the page is in the room's language when Element Call has it; it ends its session on the homeserver and clears the browser's storage after every meeting, before each join and, for a session a crash left, when it starts, and keeps a session it could not end (a server down) in a file of its own until the homeserver ends it; it refuses every request and WebSocket addressed to a host off the list (a request a listed server redirects elsewhere is followed) and ends the join when the page, redirected or not, goes to one, so a call on another organization's media server is never joined unless its hosts are listed.
- The MeetUp reports no pan or tilt position, so presets are timed moves from a home found against the end stops: Set up on the room page is **Find the stops**, nudge to the view, **Save as Home**, then save the presets. The camera homes at service start once a home is saved, on Home, and before a recall that finds its position unknown; the position is tracked in seconds of travel and recalls move only the difference, so Home and a recall take seconds and the page says Moving… meanwhile. Volume goes through PipeWire's own tools (`pw-dump`, `wpctl`), never through the original audio service.
- The room page is two modes, not one column: the idle screen shows how to join and what is booked, the meeting screen shows the call's controls; everything else is a screen behind Options or a button, with Back, so every screen fits without the page scrolling (the bookings boxes scroll inside themselves). A room config that still has `location: "REPLACE_WITH_LOCATION"` shows the room's name alone.

### What is verified, and what is not

One table for the whole project. "Stand-in" means a program the tests run in place of the real thing, built from its
published protocol or from recordings of it. Each row's last column leads to the detail.

| Part | Where it stands | Detail |
|---|---|---|
| The room software on a Raspberry Pi: the room page, the door sign, the TV page, Google Calendar, Google Meet as a signed-in room, Zoom meetings on your own account | Run in real conference rooms, in the fork this work came from. | [Acknowledgements](../ACKNOWLEDGEMENTS.md) |
| Zoom meetings hosted by another account | Not yet verified against a live outside-hosted meeting. It needs Zoom's review of your SDK app. | [Known limitations](#known-limitations) |
| TV control, all six brands | Tested against stand-ins for each TV. None is yet confirmed on a real TV by this project. | [TV brands](#tv-brands) |
| Updates from a mirror of your own, and a version held | Tested against a stand-in HTTPS git server and Forgejo in a container. Never with a real organization's mirror or on a Raspberry Pi. | [Updates from a mirror of your own](#updates-from-a-mirror-of-your-own) |
| **Settings**: saving and the undo, software updates and rollback, Wi-Fi with the safety net, the laptop switch's test, the door sign as device owner | Tested against stand-ins for NetworkManager, systemd, journald, pip, git, GitHub and Android. The hands-on checklist is still to be run on a room's Pis and a panel. | [Hands-on checklist](#hands-on-checklist) |
| Auto framing, the AI HAT, counting people, releasing an empty booking | Tested against stand-ins for the camera, the AI HAT and the calendar. | [Auto framing, and counting the people in the room](#auto-framing-and-counting-the-people-in-the-room) |
| The door sign's camera in UniFi Protect | Its people detection is built and not yet tried on a panel or against a Protect console. What was tried of the picture and the sound is in their specs. | [Specs and plans](#specs-and-plans) |
| The quick start: the install with no config, the first-run screen, **Get started** | Run in a Debian 13 container at every change. Not yet on a Raspberry Pi or on real PC hardware, and no first call through it. | [A room's first run](#a-rooms-first-run) |
| A PC as the room computer or the table screen | Verified in containers only (Debian 13 and Ubuntu 24.04). Never yet on real PC hardware. | [What was verified, and how](#what-was-verified-and-how) |
| The SD card image for a Raspberry Pi | Built from Raspberry Pi's image, read back and compared with it. Two tries at an emulator did not reach Raspberry Pi OS. Never yet started on a Raspberry Pi. | [What was verified of the image](#what-was-verified-of-the-image) |
| The package (`croom_<version>_all.deb`) and `croom-setup` | Installed, upgraded, removed and purged in containers (Debian 12 and 13, Ubuntu 24.04; x86-64 and arm64). Never yet on a Raspberry Pi or on real PC hardware. | [What was verified of the package](#what-was-verified-of-the-package) |
| Signed releases and their bills of materials | The release jobs and their scripts are tested against a stand-in for cosign, GitHub's documented answers and real Sigstore certificates of other projects' runs; the bills of materials are made by the workflows on each pull request that touches them. No release has been signed yet, and no room checks a signature. | [Check a release](#check-a-release) |
| A Microsoft 365 room calendar, read and booked in | Verified against a stand-in for Microsoft Graph only, never against a real tenant. | [Read a Microsoft 365 room calendar](#read-a-microsoft-365-room-calendar) |
| A calendar on your own server (CalDAV), read and booked in | Tested against a stand-in and Radicale and Nextcloud in containers, not in a real room. SOGo, Baïkal, Open-Xchange and Zimbra not tried. | [What was tried, and how](#what-was-tried-and-how) |
| Jitsi Meet, on a server you name | Tested against a stand-in for a Jitsi Meet server, and tried against a self-hosted server in containers with a headless browser. Never in a real room with a camera, a microphone and a TV. | [What was verified of Jitsi Meet, and how](#what-was-verified-of-jitsi-meet-and-how) |
| BigBlueButton, on servers you name | Tested against a stand-in for a BigBlueButton server and its Greenlight. On a real BigBlueButton 4.0 with Greenlight 3 in containers the room joined meetings with a made-up camera and microphone, a moderator in a second browser letting it in, turning it away and removing it. Never in a real room. | [What was verified of BigBlueButton, and how](#what-was-verified-of-bigbluebutton-and-how) |
| La Suite Meet, on servers you name | Tested against a stand-in for a La Suite Meet server. On a real La Suite Meet 1.39.0 in containers the room joined calls through its page with a made-up camera and microphone, waited and was let in or refused, and was removed and saw a call deleted, with a host on the same machine. Never in a real room. | [What was verified of La Suite Meet, and how](#what-was-verified-of-la-suite-meet-and-how) |
| Nextcloud Talk, on servers you name | Tested against a stand-in for a Nextcloud Talk server. On a real Nextcloud with Talk 25 in containers the room read its sign-in for a closed conversation, its password page and its lobby, and joined calls there with a made-up camera and microphone, nobody else in them. Never in a real room. | [What was verified of Nextcloud Talk, and how](#what-was-verified-of-nextcloud-talk-and-how) |
| Element Call, on servers you name | Tested against a stand-in for Element Call and its homeserver. Joined once in a real Element Call, Synapse and LiveKit in containers, through Element Call's own page, as the room's account and as a guest: alone in the call, with a made-up camera and microphone. Never in a call with anyone else, never in a real room. | [What was verified of Element Call, and how](#what-was-verified-of-element-call-and-how) |
| Microsoft Teams, through Azure Communication Services | Tested against a stand-in for Microsoft's calling library; the room's page run against the real library with nothing off the machine reachable. Never in a real Teams meeting, with a real Azure resource, or on a Raspberry Pi. | [What was verified of Teams, and how](#what-was-verified-of-teams-and-how) |
| The dashboard: device keys, enrolment, the database upgrade, acknowledged commands | Verified with the real backend, a real PostgreSQL and the real room client on one machine. Not yet between a dashboard Pi and a room's Pis. | [Rooms and the dashboard](#rooms-and-the-dashboard) |
| A room's table screens and door signs on the dashboard | Run with stand-ins that check in as they do. Not with a real table Pi or door sign. | [Rooms and the dashboard](#rooms-and-the-dashboard) |
| The dashboard's metrics for Prometheus, its Grafana board, and its alerts to a webhook | Tested against a stand-in webhook for each format. Tried once in containers, with a scripted room: scraped by Prometheus, the alerts received by ntfy, and the board imported into Grafana with each of its queries answered; its panels were not looked at. The Matrix and Slack-style formats only against the stand-in; never with a fleet of real rooms. | [Metrics and alerts from the dashboard](#metrics-and-alerts-from-the-dashboard) |
| The dashboard's Helm chart | Rendered with Helm 3 and Helm 4 and checked against the Kubernetes schemas. Never installed on a real cluster. | [The dashboard on Kubernetes](#the-dashboard-on-kubernetes) |
| Single sign-on in front of the dashboard | Two examples run in Docker on one machine, against stand-ins. Never in front of a real installation. | [Single sign-on in front of the dashboard](#single-sign-on-in-front-of-the-dashboard) |
| The room's screens in other languages than English | Tried in Chromium on a development machine against the test server, at the sizes the page tests use (each language fits 1280 by 800 and the sign's sizes). Not yet on a table Pi, a wall panel or a TV, and the translations not yet read by native speakers. | [The room's language](#the-rooms-language) |
| HTTPS on the room's pages | Real TLS handshakes and Chromium on a development machine; an installed room and a table screen's Chromium in containers. Not yet on a Raspberry Pi, a phone, an iPad or a wall panel, and the door sign app is not on it. | [HTTPS on the room's pages](#https-on-the-rooms-pages) |
| Your own photographs on the door sign | Run against real picture files and in a desktop Chromium. Not yet on a Raspberry Pi, on a wall panel or from a phone's browser. | [Your own photographs on the door sign](#your-own-photographs-on-the-door-sign) |
| The football scores on the door sign | The parser was checked against live answers from a development machine. A Pi's network, the postseason and the off-season have not been seen. | [Known limitations](#known-limitations) |
| Meeting notes' services and **Check** | Tested against a stand-in for the speech service and the language model, and through Anthropic's real Python package sent at it; tried by hand against whisper.cpp's and llama.cpp's servers in containers. No real provider and no Raspberry Pi. Nothing records in this version. | [What was verified of the services, and how](#what-was-verified-of-the-services-and-how) |
| Meeting notes' services on a computer of your own (`deploy/meeting-notes-local`) | Run in containers on one workstation with no graphics card, not with a real room: **Check** passed for the speech service; the language model read the hour-long text whole in 681 seconds, within the language model's time limit of 1200 seconds by default. The graphics card profile was not tried. | [Both services on a computer of your own](#both-services-on-a-computer-of-your-own) |
| Notes of a meeting in the room | Tested against stand-in services and a stand-in for `pw-record`, with the table's card, the TV's badge and the notes page in Chromium. No real microphone, no real room, no real hosted provider, no Raspberry Pi. |
| The notes sent to your own tools (a WebDAV folder, a signed webhook) | Tested against a stand-in WebDAV server and webhook receiver, with the card and the notes page in Chromium; the room's sending code run once by hand against Nextcloud 35 and a receiver using Standard Webhooks' own library, in containers. Never a real organization's Nextcloud, a receiver in production, a real room or a Raspberry Pi. | [The notes sent to your own tools](#the-notes-sent-to-your-own-tools) |
| Notes of a call on your own Jitsi Meet server | Tested against the Jitsi stand-in, stand-ins for `pw-record` (both streams) and the services, with the meeting screen in Chromium. The name and the chat message were tried against a self-hosted Jitsi Meet in containers, with a second browser as the other person. Nothing recorded from a real call, no real speaker or microphone, no real room. | [Notes of a call on your own Jitsi Meet server](#notes-of-a-call-on-your-own-jitsi-meet-server) |
| Words from your Jitsi server's own transcription | Tested against the Jitsi stand-in taught the server's lines (in the shape jitsi-meet's own code sends them, read in its source), stand-ins for the provider and the services, and a stand-in for `pw-record` that fails the test if started. Never against a Jitsi server that transcribes, no transcription service or provider, no real room. | [Words from your Jitsi server's own transcription](#words-from-your-jitsi-servers-own-transcription) |
| The room's state for building systems over MQTT | Tested against a stand-in broker; tried once by hand against Eclipse Mosquitto and Home Assistant in containers. Never against a building's real broker or system, or on a Raspberry Pi. | [The room's state for building systems (MQTT)](#the-rooms-state-for-building-systems-mqtt) |
| Report a problem from the table | Tested against stand-ins for GLPI's and Zammad's APIs, a stand-in mail relay and a stand-in webhook, and once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers. Never against an organization's real helpdesk or mail relay, in a real room, or on a Raspberry Pi. | [Report a problem from the table](#report-a-problem-from-the-table) |
| Webex, the first prototype's AI modules and Qt touch UI | Not supported. The code is from the first prototype and is untested. | [Known limitations](#known-limitations) |

### Known limitations

Mostly inherited from the first prototype, or work not yet done:

- Stopping the meeting service can hang while closing the headed Chromium; the service unit's restart covers it.
- A Zoom meeting's passcode is read from the link, from the booking's invitation text, or typed in the **Passcode** field that appears on the room page for a bare meeting ID or a link without one; a join that fails because Zoom wanted one keeps its link on the "Couldn't join" card, with the field and a **Join again** button. A passcode may be letters, digits and `@ - _ *`, up to 32 characters. A failed Meet join logs what Meet showed and saves a screenshot under `/tmp`; `croom --check-meet URL -c CONFIG` reports the same from a terminal.
- The buttons, menus and notices of Zoom's client that the meeting screen relies on were read from Zoom's 6.5.0 web client files, not yet from a live meeting, and the English labels it looks for on Google Meet's call page are the controls plan's wording; a control whose button the page does not find is hidden rather than pressed wrongly. The first real meeting confirms them: the Zoom guide's **In the meeting** section lists the inventory to run with `GET /api/meeting/diagnostics`, and the Meet guide says what to check on a Meet call.
- The TV remote, the pairing and the touchpad are verified against a fake TV and a fake virtual mouse, not yet on an LG C6 behind a room Pi, and the Sony, Roku, Fire TV and Google TV adapters against stand-ins for those TVs ([TV brands](#tv-brands)); the gesture numbers (gain, tap and hold times, the scroll notch) are constants at the top of `touchpad.js`, tuned on the table's own screen.
- Room settings are verified against stand-ins for NetworkManager, systemd, journald, pip, git, GitHub and Android, not yet on a room's Pis or a panel: the hands-on checklist under [Settings on the table screen](#settings-on-the-table-screen) and the door sign's own are still to be run.
- A PC as the room computer or the table screen is verified in containers only, never yet on real PC hardware: [What was verified, and how](#what-was-verified-and-how) lists what was run and what is still to be seen in a room.
- Your own photographs on the door sign are verified with real picture files on a development machine and in a desktop Chromium, not yet on a Raspberry Pi, a wall panel or a phone: how long a Pi takes to convert a 50 megapixel picture is not known (it is given 60 seconds). An iPhone's HEIC pictures are refused: a browser that does not turn them into JPEG when they are chosen must be given JPEGs.
- The package ([Install from the package](#install-from-the-package)) is the installer and not the room's software, and there is no apt repository: a newer package is a file to download and install, and `apt upgrade` finds none by itself. It is verified in containers only, never yet on a Raspberry Pi or on real PC hardware. `apt purge croom` does not undo the keyboard layout, the TV's mode, the user's groups, the packages the installer added or a PC's desktop.
- The SD card image ([Start from the SD card image](#start-from-the-sd-card-image)) has never been started on a Raspberry Pi: it was built and inspected, and an emulator did not get as far as Raspberry Pi OS. Its first start needs the internet, a keyboard and a mouse for Raspberry Pi OS's own questions, and shows no progress on the TV while the room installs. It is for a Raspberry Pi only, and built on one release of Raspberry Pi OS.
- The touch UI (`croom-ui`) is untested.
- `--no-service` is verified by tests of the installer's steps against stand-ins, for a Raspberry Pi and a PC, and by one run in the PC's containers over an install that had its units already. It has not been run on a Raspberry Pi or on a machine that never had the services, and a room started by hand from the two commands was not run for a day.
- The Microsoft 365 calendar is verified against a stand-in for Microsoft Graph and Entra only, never against a real tenant: the sign-in, the pages of the room mailbox's calendar, recurring, all-day and cancelled meetings, a refused token, a busy Graph and a failed read keeping the last bookings are tested against a local server that answers in the shapes Microsoft documents (`tests/unit/calendar/test_microsoft_provider.py`). Still to be seen on a real tenant: that the application's scoped permission lets Graph answer, what an all-day booking's times look like, a room mailbox's own subject and invitation text, and links that Microsoft's safe-links rewriting has changed. Booking in a Microsoft 365 calendar from the room's screens is tested the same way and no further (`tests/unit/calendar/test_microsoft_bookings.py`): the create, the change and the delete of an event, a refusal for an application that may only read, a busy Graph and a lost answer. Still to be seen on a real tenant: that a room mailbox takes and keeps a booking written this way, that `transactionId` comes back with the calendar, and that showing a meeting as Free frees the room in Outlook. A Microsoft 365 room whose application may only read its mailbox does not book: people book it in Outlook.
- A calendar on your own server (CalDAV) is tested against a stand-in and Radicale and Nextcloud in containers, not in a real room (`tests/unit/calendar/test_caldav_provider.py`, `test_caldav_bookings.py`). SOGo, Baïkal, Open-Xchange and Zimbra are not tried. The room expands a recurring event itself only when the server does not, for the common rules; a rule with another part shows its first occurrence only.
- Jitsi Meet has never run in a real room: it is tested against a stand-in, and was tried against a self-hosted server in containers with a headless browser and a made-up camera and microphone, where nothing checked the sound or the picture ([What was verified of Jitsi Meet, and how](#what-was-verified-of-jitsi-meet-and-how)). The table has no **Reactions**, **Captions**, **Hide self view** or **Pin** in a Jitsi meeting, cannot admit from a lobby, record, lock or end the meeting for everyone, and the room does not share its screen. The camera's live picture on the table, **Frame people** and Auto framing do not work during a Jitsi meeting (the picture is taken from the call's own page, and Jitsi's camera is inside its frame). A link's own token (`?jwt=`) is not used, one server at most can have a key, and the key is a file to upload (it cannot be typed). A password is asked for at the table and never read from an invitation.
- BigBlueButton is tested against a stand-in, and joined meetings on a real server in containers only, with a made-up camera and microphone; never in a real room ([What was verified of BigBlueButton, and how](#what-was-verified-of-bigbluebutton-and-how)). The table has only **Mute**, the camera, **Raise hand** and **Leave** in a BigBlueButton meeting; a signed join link shows the name it was made for, not the room's; Greenlight 2 and rooms for signed-in users only are not joined; a meeting that asks each person to agree to a recording is not joined, which is what Greenlight's join page asks in each new room until its owner turns off Allow room to be recorded.
- La Suite Meet has joined calls only on a real server in containers, with a made-up camera and microphone, and against a stand-in, never in a real room ([What was verified of La Suite Meet, and how](#what-was-verified-of-la-suite-meet-and-how)). The table has only **Mute**, the camera, **Raise hand** and **Leave** in a La Suite Meet call; the room joins as a guest and never signs in, so a server that makes the room sign in is not joined, and the room never walks straight into a call open only to signed-in people or to its members (it waits for a host); the page must open in English; a new release of La Suite Meet that renames its buttons stops the room until Croom follows it.
- Element Call has never been in a call with anyone else: it is tested against a stand-in, and joined a call once through Element Call's own page in a real Element Call, Synapse and LiveKit in containers, alone, with a made-up camera and microphone ([What was verified of Element Call, and how](#what-was-verified-of-element-call-and-how)). The room joins as its own Matrix account, with a password (no single sign-on), or as a guest only where the homeserver lets anyone register, and each guest join registers an account there, which the room deactivates after the call (it stays, signed out, where the homeserver refuses); the table has only **Mute**, the camera and **Leave**; a room in Portuguese or Arabic sees Element Call's page in English; a call whose media server is not on the room's list is not joined; after a crash on a room with no Google profile, the room's session stays alive on the homeserver until its administrator signs it out; a new release of Element Call that renames its test names stops the room until Croom follows it.
- Microsoft Teams has never been joined for real: it is tested against a stand-in for Microsoft's calling library, and the room's page was run against the real library with nothing reachable ([What was verified of Teams, and how](#what-was-verified-of-teams-and-how)). It needs the organization's own Azure Communication Services resource, paid by the minute, and the meeting's organization must let guests in. Meetings for personal use, end-to-end encrypted meetings, webinars, town halls and government clouds cannot be joined. The table has no **Chat**, **Captions**, **Pin** or **Host** screen in a Teams meeting, and the camera's live picture, **Frame people** and Auto framing do not work during one. The library is pinned to one version, and Microsoft retires Azure Communication Services as a standalone service on 2028-09-30 (joining Teams stays supported with a new major version). Driving Teams' own web page, which an outside fork tried on a real room, is not what the room does; that attempt is kept as [research](../docs/superpowers/research/2026-11-29-teams-join-findings.md).
- Meeting notes are taken of a meeting held in the room, with no call, and of a call on a Jitsi Meet server the organization runs and names in **Settings**, never of a Zoom, Google Meet or Teams call, and only at a table screen that opens the room page over HTTPS ([Meeting notes](#meeting-notes)). Whether `pw-record` records what the room's speaker plays as PipeWire documents, and whether the speakerphone keeps the call out of the microphone's stream (else the same words come twice, marked both ways), are still to be seen in a real room. They are tested against stand-ins only: how well a table microphone is understood, whether `/run/user/<uid>` is in memory on a room computer and how long a recording it holds, and what a Raspberry Pi can spare, are still to be seen in a real room. Names of who spoke are never given for a recording: only "In the room" and "On the call". A call's lines taken from its Jitsi server's own transcription carry the name each person typed in the call, which nobody checks, beside "On the call"; no voice is ever recognized. The services are tested against a stand-in, and were tried by hand against whisper.cpp's and llama.cpp's servers in containers; never against a real provider. Whether Ollama reports the tokens it really read when it cuts a long text, and whether each provider keeps to OpenAI's shapes, is still to be seen. A self-hosted model on a processor with no graphics card can take ten minutes or more to read a text as long as an hour's meeting: **Check** says whether it does within **Language model time limit (seconds)** (1200 by default).
- Webex is not supported: a Webex booking is shown and not offered to join. It is not planned either: Webex's SDK loads, but a room can join only as the guest of a Service App, which a developer of a paid Webex organization creates and its Full Admin authorizes in Control Hub, and the project has no such organization to build or test it with. What was found is in the [design note](../docs/superpowers/specs/2026-11-29-teams-and-webex-design.md).
- The browser path and boot-ordering fixes in the installer are verified by tests of the generated unit files, not yet on a Pi.
- The football scores come from a public ESPN feed that ESPN does not document for this use: what it lists, and whether it keeps working, is ESPN's to change (the fetcher is one file, `src/croom/scores/espn.py`). While it cannot be reached the strip keeps the last answer it read, which may be days old. The parser was checked against live answers from a development machine; a Pi's network, the postseason and the off-season have not been seen yet. A room name goes down to 1.3 rem and no further. Room names over about 150 characters (five lines of the smallest type on a 7-inch 800 by 480 sign) run off the sign; use a shorter name.
- HTTPS on the room's pages protects a screen only once that screen trusts the room's own authority, and plain HTTP on port 8080 goes on answering for the screens that were set up with it. The door sign app does not use HTTPS yet. None of it has been tried on a Raspberry Pi, a phone, an iPad or a wall panel: the handshakes, the certificate following the room's address and Chromium trusting the authority were run on a development machine and in containers ([HTTPS on the room's pages](#https-on-the-rooms-pages)).
- The dashboard speaks plain HTTP on the office network, with no TLS: a room's token and device key cross it unencrypted, as the dashboard's sign-in does. Device keys, the database upgrade and the acknowledged commands are verified with the real backend, a real PostgreSQL and the real room client on one machine, not yet between a dashboard Pi and a room's Pis.
- The dashboard's Helm chart (`deploy/kubernetes/croom-dashboard`) has been rendered with Helm 3 and Helm 4 and checked against the Kubernetes schemas, and the image was run in Docker under the chart's restrictions; it has never been installed on a real cluster.
- Single sign-on in front of the dashboard is a second gate, not one sign-in: the dashboard does not read a proxy's identity headers, and people still sign in to the dashboard itself. The two worked examples were run in Docker on one machine against stand-ins (a scripted room, a self-signed certificate, a stand-in identity provider, no second factor), never in front of a real installation. Moving the dashboard to a new address makes every room enrol again, and the Provisioning page then makes a new entry for the room instead of keeping the one it had.
- Joining Zoom meetings hosted by other accounts needs the SDK app approved by Zoom's review, which takes weeks, and relies on a ZAK fetched through the Server-to-Server app; this is not yet verified against a live outside-hosted meeting. If Zoom refuses after the approval, the fallback is the SDK app's own OAuth authorization.
- The room's screens in other languages than English are tried in a desktop Chromium only, and their words have not been read by native speakers; Options, Settings, Get started, Magnify's screen and the room software's own refusals stay English, and a Pi needs a typeface for Japanese and Chinese ([The room's language](#the-rooms-language)).
