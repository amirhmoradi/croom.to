# HTTPS on the room's pages

**Date:** 2026-11-29. **Status:** approved by the owner as an item of the public roadmap ("HTTPS on the room's pages. Today the
room's pages use plain HTTP, so rooms belong on a network you trust. With HTTPS on the devices, the table screen and the door sign
would be protected on a shared network too."); the design was left to this spec. Built on the branch `feat/https-room-pages`.
**Builds on:** `2026-09-24-room-control-page-design.md` (the room's pages, open on the local network), `2026-10-29-room-settings-design.md`
(Settings behind the PIN, the unlock token, the root helper, the table Pi's agent and its check-in) and the quick start's first-run
screen (`docs/quick-start.md`).

## 1. The gap

The room device serves the room page, the door sign and the TV page on port 8080 over plain HTTP. The Settings PIN, its unlock
token, an uploaded Google key, typed Zoom keys, a Microsoft 365 client secret and a Wi-Fi password typed under **Network** all cross
the network as they are. Anyone who can listen on that network can read them, and anyone who can stand between a screen and the
room can change what either side sees. That is why the documents say "a network you trust".

## 2. What it does, and what it does not

**It does.** Each room makes a small certificate authority of its own and serves the same pages a second time, over HTTPS, on port
8443, with a certificate from that authority. A screen that opens the HTTPS address **and trusts the room's authority** talks to the
room encrypted and knows it is the room: nobody on the network reads the PIN or a key, and nobody in between can change the page.
Nothing here uses a public domain, an outside service, the internet or an account.

**It does not**, and no document may say otherwise:

- **It does not close the room's pages.** They need no sign-in, over either port, as before: anyone who can reach the device can
  join, leave and control a meeting. HTTPS protects what travels, not who may ask.
- **It does not protect a screen that is still on the HTTP address.** Port 8080 serves everything it served (section 4). The owner
  can make **Settings** refuse plain HTTP (section 7); the rest of the page stays on both.
- **It does not protect a screen that does not trust the authority.** A browser that has never seen the room shows its warning for
  an unknown authority ("Your connection is not private"). A person who taps through it gets a connection that is encrypted but not
  proven to be the room's: someone who only listens is kept out, someone in the middle is not.
- **The first time a screen learns the authority is trust on first use.** The authority's certificate is fetched from the room over
  the network (section 5). Whoever is in the middle at that one moment could hand over their own. The fingerprint is there to be
  compared by eye with the one the room's own TV and **Settings** show, and the documents say so.
- **The door sign app is not part of this change** (section 5.4). It stays on HTTP.
- **Whoever has the room device's SD card has the authority's key**, as they have the room's other keys.
- **The dashboard link is unchanged** (section 9).
- **Nothing of it has been tried on real devices**: not on a Raspberry Pi, a phone, an iPad or a wall panel (section 10).

## 3. The authority and the certificate

| Decision | Reason |
|---|---|
| **One authority per room, made by the room software at its first start with this version**, with the `cryptography` library the room already has. No authority is shared between rooms, and none ships with Croom. | A key that ships in a public repository protects nothing. One per room means a room's key leaking is that room's problem only. |
| **The files are in the room's data directory, `https/`** (`/var/lib/croom/https/`, mode 700, the room's user's): `authority-key.pem`, `authority.pem`, `server-key.pem` and `server.pem`, each mode 600 from its first byte. | Where the room's other keys are, with the same protection: "readable by the room's user only, not encrypted on the disk". The room must read the server's key to serve, and it makes a new certificate by itself when its address changes, so it needs the authority's key at hand. |
| **Not kept by the root helper.** Considered: the helper holds the authority's key in `/var/lib/croom-admin` (root's alone) and signs only for names it reads from the machine itself. Rejected for now. | On a Raspberry Pi the room's user has `sudo` without a password, so root's folder is no wall there; the helper would become something the room needs at every start, where today it is only asked behind the PIN; and a room without the helper would have no HTTPS. The name constraints below limit what a stolen key is good for instead. This is the decision most worth overruling if rooms get a locked-down user. |
| **The authority may only sign for local names**: its certificate carries critical name constraints that permit `.local` names, `localhost`, and the private, link-local, shared (100.64.0.0/10) and loopback address ranges, and nothing else. | A person is asked to install this authority on a phone or a laptop. Without constraints, a stolen key could vouch for any website to that phone. With them, a verifier that honours name constraints refuses a certificate for `bank.example` from this authority. OpenSSL does, and so does Chromium for an authority a user installed (both tested: a certificate for `bank.example` signed with the room's own key is refused). Firefox, Safari, Android and Windows document that they do; that was not tried here. The authority's certificate also says it is for servers' certificates only. |
| **ECDSA P-256 keys, SHA-256 signatures.** | Small and quick on a Raspberry Pi, and accepted by every current browser, Android and iOS. |
| **The authority lasts ten years; nothing renews it.** The check (section 7) does not pass in its last 90 days; **Make a new authority** replaces it. | An authority that renews itself would have to be trusted again by every screen anyway: a phone trusts a certificate, not a key. Ten years is longer than a room's devices live. |
| **The server's certificate lasts 397 days and is replaced by the room itself**, with a new key, when 30 days or fewer are left, when one of the device's addresses or its `.local` name is not in it, or when it does not belong to the authority. The room looks every minute and at every start, and puts the new certificate into the running listener: no restart, nobody's hand. | 397 days is inside every browser's limit for a certificate (Apple's is the strictest). A minute is how long a room that got a new address from DHCP shows a certificate warning. |
| **The names in the certificate**: each IPv4 address the device has (the one its default route leaves by first), `127.0.0.1`, `localhost` and `<hostname>.local`. An address outside the permitted ranges (a public one) is left out and **Settings** says so. Addresses the device no longer has are dropped at the next issue, never before. | They are the addresses a person can type, as the first-run screen finds them (`croom.control.addresses`). A certificate is not reissued because the Wi-Fi dropped for a moment: only a name that is missing triggers one. |
| **Both start one day in the past.** | A table Pi has no clock battery: after a power cut its clock can be behind until the network sets it. |
| **The fingerprint is the SHA-256 of the authority's certificate**, shown in 16 groups of four. | It is what Android, iOS, Windows, macOS and Firefox show for an installed certificate, so the two can be compared. It is long because a short one can be forged. |

## 4. The two ports

| Decision | Reason |
|---|---|
| **HTTPS listens on `control.https_port`, 8443 by default; 0 turns it off.** It is the same application: every page, route and WebSocket. | One room, one behaviour. 443 would need root or a capability the service does not have. |
| **Port 8080 serves everything it served, unchanged. It does not redirect.** | A table Pi's kiosk, a door sign app and a bookmark made before this version open port 8080 and trust no authority: a redirect would put a certificate warning on every installed screen the day the room updates. The root helper watches `http://127.0.0.1:8080/api/status` after a restart and an update, and the version before this one, which **Switch back to** returns to, has no HTTPS at all. |
| **No `Strict-Transport-Security` header.** | A browser applies it to the name, whatever the port: it would turn `http://room.local:8080` into `https://room.local:8080`, which nothing serves. |
| **A room that cannot make its authority or open the port goes on without HTTPS**, says why in its log, in **Settings** and in the check, and tries again every minute. A room whose authority is damaged or has lost its key does not make another by itself: **Make a new authority** is a person's choice. | HTTPS must never be the reason a room does not start. A new authority ends every screen's trust, so the room never decides that alone. |
| **Updating a room** opens port 8443 beside 8080 at the first start of the new version. Nothing else changes until a person moves a screen to the HTTPS address. **Switching back** to the version before closes it again: a table screen already moved to HTTPS must be put back on the HTTP address first (the documents say so). The files in `https/` stay and are used again by the next update. A config that names `control.https_port` does not load in the version before (it reads a section with a key it does not know as no config at all), so that line is taken out before switching back; the installer's own config never has it. | Existing rooms must not break on update, and the update's own undo must still work. |

## 5. How each screen comes to trust the room

**5.1 The TV's own page** stays `http://127.0.0.1:8080/tv`. It never leaves the room device, and a browser already treats the
loopback address as a secure page.

**5.2 The table screen (a Raspberry Pi or a PC set up by `install-kiosk.sh`).** `sudo bash installer/install-kiosk.sh --url
https://<device>:8443/` fetches the authority's certificate from the room, prints its fingerprint to compare with **Settings**, then
**Security** (or stops unless it equals `--fingerprint`), proves that the room's certificate checks against it for the address
given, keeps it as `/etc/croom-kiosk/room-authority.pem`, and adds it to the kiosk user's certificate database (`~/.pki/nssdb`,
with `certutil` from `libnss3-tools`), which is where Chromium on Linux reads the authorities a user trusts. The kiosk command waits
for the room with that certificate, and the table Pi's agent checks in over HTTPS with it and nothing else. An update of the table
Pi runs the setup again and keeps the authority it has; it never fetches one by itself. With an `http://` address the installer
does what it always did, package for package.

**5.3 A phone or a laptop.** `/trust` on either port is a page that says what trusting the room means, shows the fingerprint,
offers the authority's certificate (`/api/https/authority.crt`, and `.pem`) and gives the steps for Android, iPhone and iPad,
Windows, macOS and Firefox. Without that step the browser shows its warning (section 2).

**5.4 The door sign app.** Not in this change. The app would have to pin the authority at pairing and check it in two places: its
own check-in and downloads, and the WebView that shows the sign. The second is the part that cannot be made safe here: WebView's
answer to a certificate it does not know is one callback, and a mistake in it either accepts every certificate (worse than HTTP,
because the documents would then promise protection) or leaves a door showing nothing. It cannot be tried without a panel, and a new
version of the app needs the owner's release key. So the app stays on HTTP: its check-in, the camera password the room hands it and
a Wi-Fi password sent to it still cross the network as they are. A door sign shown in an ordinary browser is a screen like any
other (5.3). What the app needs from the room is already there: `GET /api/https` and the authority's certificate.

**5.5 The quick start's TV screen** keeps the HTTP address and its QR code. A phone that has never seen the room cannot trust its
authority yet, so an HTTPS code would open on a browser warning and teach people to tap through one. Under the address the TV now
shows a line with `/trust` and the authority's fingerprint: the TV is the one screen nobody on the network can alter.

## 6. What browsers allow only on secure pages; mixed content

- **The unlock token is not a cookie**, so there is none to mark `Secure`. It is a header (`X-Croom-Unlock`) the page adds itself,
  kept in the tab's `sessionStorage`, which a browser keeps per scheme, name and port: the HTTPS page's token is never readable by
  the HTTP page. A page loaded over HTTPS sends it over HTTPS only.
- **No mixed content.** Every page asks for its files and routes by path, and the two WebSockets (`/ws/pointer`, `/api/camera/view`)
  already choose `wss:` on an HTTPS page. Nothing loads from the internet. The WebSockets' same-origin check compares the page's
  name and port with the request's, which holds on either port.
- **Nothing the pages do needs a secure page.** The TV's camera preview uses `getUserMedia` on the loopback address, as before.

## 7. Settings

**Security** keeps the PIN pad and gains **HTTPS**: whether it is on and at which addresses, whether this very screen is on it, the
names in the certificate and until when, the authority's fingerprint, where `/trust` is, and two controls behind the PIN:

- **Make a new authority** (a second tap): a new key and certificate at once, in the running listener. Every screen that trusted
  the room must trust it again, and the page says so before the second tap. For a key that may have been copied, and for an
  authority near its end.
- **Settings over HTTPS only** (off by default, kept in `control-settings.json`, applied at once). While it is on, the PIN's routes
  and every route behind the PIN answer plain HTTP from another machine with 403 and the HTTPS address, and the PIN pad says so
  before a digit is typed. It can be turned on only from a screen that is itself on HTTPS, so that nobody locks the room's
  Settings behind an address that does not work for them; it can be turned off from HTTPS or at the room device itself.

**Check** gains **HTTPS**: it opens a real connection to the room's own HTTPS port, checks the certificate against the authority,
and says the addresses, the days left of both, and the fingerprint; or why HTTPS is off.

## 8. The routes

Open, as the status is (they tell no secret): `GET /trust` (the page); `GET /api/https` (`on`, `configured`: false when the
config turns HTTPS off, `port`, `urls`, `trust_url`, `names`, `left_out`, `fingerprint`, `authority_until`, `certificate_until`,
`settings_only`, `secure`: whether this request came over HTTPS, and `problem` when HTTPS is off); `GET /api/https/authority.pem` and `GET /api/https/authority.crt` (404 while there is none).
`GET /api/settings/pin` also carries `https_only` (the HTTPS address, when Settings refuses this request for being plain HTTP).
`/api/setup` carries `https` (the address of `/trust` and the fingerprint) for the TV.
Behind the PIN: `POST /api/settings/https/authority` (make a new one) and `POST /api/settings/https/only` (`{"on": true}`).
`POST /api/settings/checks/https`.

## 9. The dashboard

Unchanged. A room connects out to the dashboard's address and keeps doing so; the room's authority has no part in it. TLS for the
dashboard is still a reverse proxy in front of it (`deploy/dashboard/single-sign-on.md`), with a certificate of the owner's
choosing, and a room given an `https://` dashboard address checks it against the system's authorities as before. The dashboard
never opens a room's pages, so it needs nothing of the room's authority.

## 10. What is verified, and how

Tests on a development machine: the authority and its certificates read back with `cryptography` and OpenSSL; a real TLS handshake
against the running room page with the room's own authority (accepted), with the system's authorities (refused) and with another
room's authority (refused); a certificate for an outside name refused by OpenSSL and by Chromium because of the name constraints;
the address changing under a running room (the next handshake has the new name, with no restart); a room started on the data of a
version without HTTPS; a room that cannot open the port; Chromium opening the HTTPS page with the authority in its certificate
database, unlocking Settings there and opening a WebSocket, and refusing the page without the authority; the installer's own
steps (the fetch, the fingerprint, `certutil`) against a real room, followed by a Chromium started with that user's home; the
agent's check-in over HTTPS. In CI's containers: an installed room answers `curl --cacert` on port 8443 and a client without the
authority is refused (Debian 13 and Ubuntu 24.04); a table screen set up with an HTTPS address, against a stand-in room whose
authority is made with `openssl` in the same shape, opens the page in Debian's own Chromium in kiosk mode (Debian 13).

**Not verified:** anything on a Raspberry Pi; a phone, an iPad, Windows, macOS or Firefox installing the authority (the steps on
`/trust` are written from those systems' own documentation); whether each browser enforces the name constraints on an authority a
user installed; the table screen's Chromium on a real table Pi; a room that changes network; ten years.

## 11. Left for later

The door sign app (5.4). Moving a table Pi to HTTPS from **Settings**, without SSH. A DNS name of the office's own in the
certificate (only `.local` names and addresses are in it). An authority held by the root helper (section 3).
