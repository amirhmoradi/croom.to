# Security policy

Croom runs in meeting rooms: it joins calls, holds a calendar key and controls a TV. Every vulnerability is taken seriously.

## Reporting a vulnerability

**Please do not open a public issue.** Use GitHub's private reporting: the **Security → Report a vulnerability** tab of
[amirhmoradi/croom.to](https://github.com/amirhmoradi/croom.to/security/advisories/new).

Please include:

- the commit or version, and which device it concerns (the room device, a table screen, a door sign, the dashboard);
- the steps to reproduce;
- the impact you expect (joining or controlling a meeting, reading a key, running a command on a device, and so on).

We acknowledge reports within 7 days and aim to fix a confirmed vulnerability within 30 days, sooner if it is being
used. Reporters are credited in the advisory unless they prefer otherwise.

## What Croom protects, and what it does not yet

Croom is built for a network you trust, such as an office LAN or a VLAN for the rooms. Know these limits before you
install it; they are design choices or work not yet done, not secrets:

- **The room's pages are open on the local network.** The table screen, the door sign and the TV page need no
  sign-in, by design. Anyone who can reach the room device on port 8080 can join, leave and control a meeting, drive
  the room's touchpad, and read the meeting's title, link, participants and recent chat from `/api/status`. Two things are
  not open: the camera's live picture and the meeting notes' link go only to a table screen that was allowed in Settings.
- **Only Settings is behind a PIN**, 4 to 8 digits, stored hashed (scrypt) on the device. The first person to open
  Settings chooses it.
- **Plain HTTP still answers.** The room's pages are served over plain HTTP on port 8080, as they always were: over
  it the PIN, its unlock token, an uploaded key and a Wi-Fi password typed in Settings cross the network unencrypted.
- **HTTPS protects a screen only once that screen trusts the room.** The same pages are served over HTTPS on port
  8443 with a certificate from a certificate authority that each room makes for itself (no public domain, no outside
  service). A table screen set up with the HTTPS address, or a phone or laptop on which someone installed the
  authority's certificate, talks to the room encrypted and knows it is the room. A browser that does not trust the
  authority shows its warning, and going on past it keeps out someone who listens but not someone in the middle. A
  screen learns the authority from the room over the network (trust on first use): compare the fingerprint with the
  one **Settings**, then **Security** shows. **Settings over HTTPS only** makes the PIN's routes refuse plain HTTP.
  The authority may only sign for `.local` names and private addresses, and its key is a file on the room device.
  The door sign app does not use HTTPS yet. None of this has been tried on a Raspberry Pi, a phone or a wall panel
  ([docs/reference.md](docs/reference.md#https-on-the-rooms-pages)).
- **The dashboard does not use TLS**, so its sign-in crosses the network unencrypted. A reverse proxy can put TLS and
  your organisation's sign-in in front of the dashboard
  ([deploy/dashboard/single-sign-on.md](deploy/dashboard/single-sign-on.md)); it does not protect the room devices'
  own pages.
- **Keys are files on the room device**, readable by the room's user only: the Google service-account key, the Zoom
  credentials, the Microsoft 365 client secret, the password of the room's account on a CalDAV server, the Azure Communication Services key for Teams, the key of a Jitsi
  Meet server that asks for one, the meeting notes services' keys, the password of the mail relay that mails them and the password or secret of the folder or webhook they may be sent to, the TV's pairing key, the room's key for the dashboard
  and the key of its own HTTPS certificate authority. They are not encrypted on the disk: whoever has the SD card has
  them.
- **Meeting notes**, when switched on, are kept on the room device for a set time, encrypted with a key that is only in
  the link shown on the table screen. Whoever has that link reads them; without it the kept file cannot be read, by the
  device's own user or by whoever has the SD card. The sound and the words cross your network to the services you set,
  unencrypted if their address is an `http://` one, and go beyond it if those are hosted. The link is shown only on the
  room's allowed table screen opened over HTTPS, and the notes page is served on the HTTPS port only; an address outside
  your network is refused until **Allow services outside this network** is on. In a call, notes are taken only of a Jitsi
  Meet call on a server you name as your organization's own, judged by the server the meeting's frame comes from, and only
  once the room has changed its name in the call and written in its chat, each confirmed by Jitsi's own event in the room's
  page: that says Jitsi took the name and sent the message, not that anyone read it. When a person at the table ticks it for
  one meeting, the notes are also mailed to the organizer of the booking under way, as the room's calendar names them, and to
  nobody else, through the mail relay you set: a mail is a copy the room cannot delete, it never holds the notes' link, and the
  organizer's address is shown only on the allowed table screen over HTTPS. A relay outside your network is refused until
  **Allow services outside this network** is on and is reached only with TLS whose certificate is verified; a relay on your
  network may be reached with no encryption, and the notes then cross your network in the clear. When a person at the table
  ticks it, the notes' text is also sent to the one WebDAV folder or webhook you name, shown on the card by its name and its
  host: a copy there is your organization's, the room cannot delete it, and it never holds the notes' link or any sound. A
  destination outside your network is refused until **Allow services outside this network** is on and is reached only over
  HTTPS whose certificate is verified, at the address the room judged, with no redirect followed. A Nextcloud file drop with a
  password lets the room add files and read none; a webhook is signed as Standard Webhooks says, and its secret is the key. This
  is verified against stand-ins only (the mail against a stand-in mail server, the destinations against a stand-in WebDAV
  server and receiver, and once against Nextcloud and a receiver in containers), and the telling of a call against a
  self-hosted Jitsi Meet in containers ([docs/reference.md](docs/reference.md#meeting-notes)).
- **Software updates** install a commit of this repository's `main` branch after asking GitHub's public API whether
  that commit is on `main`. Commits are not signed. The files of a tagged release are signed by its release workflow, once
  the owner approves the run ([docs/reference.md](docs/reference.md#check-a-release)); no release has been signed yet, and a
  room checks no signature.
- **A room proves itself to the dashboard with its own key**, handed out once when it enrols and kept by the dashboard
  only as a hash (SHA-256). Over plain HTTP the key, like the token before it, can be read by someone who can watch
  the network between the room and the dashboard.

Reports that only restate one of these limits are welcome as issues, but are not treated as vulnerabilities. A way
past the PIN, a way to run a command through the root helper that it should refuse, a way to reach a room's keys, a
way to make a screen that trusts a room's authority accept another server as the room, a way to read meeting notes
without their link, or anything reachable from outside the local network is.

## Scope

In scope: the code in this repository (the room software, the installers, the table Pi's agent, the door sign app, the
dashboard) and the website [croom.to](https://croom.to).

Out of scope: the first-prototype modules the room software does not use (`src/croom/ai`, `security`, `provisioning`,
`monitoring`, `installer`, `integrations`, `ui`, and `src/croom-ui`), compromised devices or networks, and reports from
automated tools without a demonstrated impact.

## Supported versions

Only the latest commit of the `main` branch receives security fixes.
