# Croom quick start: one room

This page is for one person with one room who wants to try Croom. You need one computer on a TV, a camera, and your phone
or laptop as the remote. There is no dashboard, no table screen, no door sign and no calendar to set up first. Each of
those is a next step ([What to add next](#4-what-to-add-next)), not something you need before the first call.

For several rooms, follow the guides in the [README](../README.md#set-up-a-room) instead.

**What has been tried, and what has not.** The quick start itself (the install with no config, the first-run screen on
the TV, and **Get started**) has not been tried on real hardware by the project. It is run in a Debian 13 container at
every change, up to the TV page showing the room's address and the room page showing **Get started**. The room software
it installs has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware yet. If you try
it, please [tell us how it went](https://github.com/amirhmoradi/croom.to/issues).

## What you need

- **A room computer.** A Raspberry Pi 4 (4 GB) or 5 with Raspberry Pi OS (64-bit, with the desktop, Bookworm or Trixie).
  Or a PC (x86-64) with Debian 13 or Ubuntu 24.04 LTS, installed without a desktop
  ([A PC as the room computer](reference.md#a-pc-as-the-room-computer)).
- **A TV** on its HDMI port.
- **A USB camera with a microphone**, and a speaker (the camera's own, or the TV's).
- **Your network.** The room computer and your phone or laptop must be on the same one.
- **For the first call, one of these two:**
  - a Google account for the room, to join Google Meet. The project's rooms use a Google Workspace user. A personal
    Google account has not been tried.
  - Zoom Meeting SDK keys, to join Zoom. They come from an app you create with a Zoom developer account
    ([Connect Croom rooms to Zoom](guides/croom-zoom.pdf)).

Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives
through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get round
that.

## 1. Install

On the room computer, signed in as its usual user (with a keyboard, or over SSH):

```bash
curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
sudo reboot
```

That is the whole install. There is no file to edit. It takes several minutes: it downloads the room software and a
browser.

- **To name the room**, end the first line with `| sudo bash -s -- --name "Board room"`. Without a name, the room is
  named after the machine.
- **To read the script before you run it as root**, clone the repository and run it from there:
  `git clone https://github.com/amirhmoradi/croom.to.git && cd croom.to`, then
  `sudo bash installer/install.sh --name "Board room"`, then `sudo reboot`.
- **On Debian without `sudo`**, run it as root and name the room's user: `bash installer/install.sh --user <name>`.
- **To install without the script**: from a package (`croom_<version>_all.deb`, then `sudo croom-setup`:
  [Install from the package](reference.md#install-from-the-package)), or, on a Raspberry Pi, from a card image that
  runs this install at its first start (`croom-<version>-for-raspberry-pi-arm64.img.xz`:
  [Start from the SD card image](reference.md#start-from-the-sd-card-image)). The package has not been
  installed on a Raspberry Pi or on a real PC yet. The image has never been started on a Raspberry Pi yet.

The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Running it again
later updates the software and keeps your settings.

## 2. What you see

After the reboot the TV shows **Set up this room** and an address in large type, such as `http://192.168.1.20:8080`,
with the same address as a QR code beside it. On a system that answers for a `.local` name (Raspberry Pi OS does), it
shows that too, such as `http://raspberrypi.local:8080`. A PC installed without a desktop has no such name, and the TV
shows the address alone.

Open the address on your phone or laptop, or point your phone's camera at the code. This is the **room page**. On a new
room it shows **Get started**:

| Row | What it is for |
|---|---|
| **Sign in to Google** | Needed to join Google Meet |
| **Add Zoom keys** | Needed to join Zoom |
| **Choose a Settings PIN** | Settings asks you to choose it the first time |
| **Connect a calendar** | Optional: today's bookings and Join now |
| **Pair the TV** | Optional: turn the TV on and change its input from here |

Each row says where it stands now, and a tap opens the screen that does it.

If the TV shows nothing new a few minutes after the reboot, look at the room software on the room computer:
`sudo systemctl status croom`, and `sudo journalctl -u croom -n 50` for its log.

## 3. The first call

**With Google Meet**

1. Tap **Sign in to Google**. The first time, you choose a PIN of 4 to 8 digits. Settings asks for it from then on.
2. On the page that opens, tap **Sign in to Google**. Google's sign-in page opens on the TV. Your phone becomes a
   touchpad for it, and **Type on the TV** brings up a keyboard. Sign in as the room's Google account, then tap **Done**.
   The page now says whom the room is signed in as.
3. Go back to the first screen. Under **Join with a link**, paste a Meet link or type its code (`abc-defg-hij`), and
   tap **Join**.

The room joins as that account. A meeting hosted by someone else may ask its host to let the room in.

**With Zoom**

1. Create a Meeting SDK app, as [Connect Croom rooms to Zoom](guides/croom-zoom.pdf) describes. It gives you two keys.
2. Tap **Add Zoom keys** (the first time, you choose the Settings PIN, as above), then **Type the keys**. Enter the SDK
   key and the SDK secret, tap **Save the keys**, then **Restart now**.
3. Under **Join with a link**, type the meeting ID or paste the link, and tap **Join**.

Meetings on your own Zoom account work with the two keys alone. Meetings hosted by another account also need Zoom's
review of your app, which the guide covers.

During the call your phone shows the meeting's controls: mute, camera, and **Leave**.

After the room's first call, the TV goes back to its screensaver and **Get started** leaves the room page, for good.
You can also hide it yourself with **Hide this list** (two taps). Everything it listed stays under **Options**, then
**Settings**.

## 4. What to add next

| To add | Where | More |
|---|---|---|
| A calendar, so that the room shows its bookings and **Join now** | **Options**, **Settings**, **Calendar** | [Google Calendar guide](guides/croom-google-calendar.pdf), or [a Microsoft 365 room mailbox](reference.md#read-a-microsoft-365-room-calendar) |
| TV control: power, input, volume and a remote | **Options**, **TV**, **Find TVs** | [TV brands](reference.md#tv-brands) |
| A table screen | Any tablet's browser at the same address. Or a second Raspberry Pi with a touch display: `sudo bash installer/install-kiosk.sh --url http://<device>:8080/` | [Set up a Croom room](guides/croom-room-setup.pdf) |
| A door sign | Any small screen with a browser at `http://<device>:8080/sign` | [Door sign app](../android/door-sign/README.md) |
| The dashboard, to watch several rooms | `sudo bash installer/install-dashboard.sh --admin-email you@example.com` on another machine, then **Options**, **Settings**, **AI & dashboard** on the room | [Set up the Croom dashboard](guides/croom-dashboard.pdf) |
| More rooms | The same command on each, or a prepared config for each | [Set up a room](../README.md#set-up-a-room) |

## Good to know

- **The room's pages are open on your network, over plain HTTP.** Anyone who can reach the room computer on port 8080
  can join and leave a meeting from it. **Settings** is the one part behind the PIN. Put the room on a network you trust.
- **The same pages answer over HTTPS**, on port 8443, with a certificate from a certificate authority the room makes
  for itself. A phone or a laptop is protected from someone listening on the network once it trusts that authority:
  open the room page's address followed by `/trust` and compare the fingerprint with the one on the TV. Not yet tried
  on real devices ([HTTPS on the room's pages](reference.md#https-on-the-rooms-pages)).
- **A forgotten PIN** is reset on the room computer: `sudo rm /var/lib/croom/settings-pin.json`.
- **To update the room**, open **Options**, **Settings**, **Software**, or run the installer again.
- **Everything else** is in the [reference](reference.md): every screen, setting, file and known limitation. What a
  room's first run does is under [A room's first run](reference.md#a-rooms-first-run).
