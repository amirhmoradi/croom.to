# Zoom Marketplace listing text for "Croom Rooms"

Copy these into the Production pages of the app. Replace the example.com
addresses with real pages before submitting; every address must be on a domain
verified for the account on the Publish page.

## App Listing, App Information

- App name: Croom Rooms
- Short description: your organization's conference-room devices join Zoom meetings
  from the room's TV when someone presses Join on the room's screen.
- Long description: Croom is your organization's internal conference-room
  system. A small computer behind each room's TV joins Zoom meetings through
  Zoom's Meeting SDK when a person in the room presses Join on the table
  screen, and shows the meeting on the TV with the room's camera and
  speakerphone. The device joins as the room's own Zoom user and appears in the
  participant list under the room's name. It has no screens of its own inside
  Zoom, collects no data beyond the room's own Zoom Access Key, and is used only
  by Example Company, [TO CONFIRM: what your company does, in one line].
- App icon: icon.png (160 by 160), light and dark mode.
- App gallery: five images, each 1200 by 780, uploaded in this order, with these captions:
  1. gallery.png: Croom rooms join Zoom meetings from the room's TV when someone presses Join on the table screen.
  2. gallery-2-room-page.png: The room page on the table's touch screen: today's bookings, with Join now for a Zoom meeting about to start.
  3. gallery-3-in-meeting.png: During a Zoom meeting, the room page offers Mute, Turn camera off and Leave.
  4. gallery-4-tv.png: Between meetings the TV shows the room's status and next booking; Zoom's meeting appears here when someone presses Join.
  5. gallery-5-door-sign.png: The door sign shows the room as in use while it is in a meeting.
  render_assets.py draws the first; render_gallery.py renders the other four from the real room page, TV page and door sign.
- Cover image: cover.png (1824 by 176; the left side sits under the icon, so it carries no text).
- Adding Your App: From Marketplace.
- Company name: Example Company
- Marketplace Category: Productivity (or Meetings and Rooms, if offered); Industry Category: [TO CONFIRM: your industry]
- Developer contact: a mailbox someone reads, for example it@example.com

## App Listing, Links and Support

- Support URL: https://www.example.com/support/ (https://www.example.com/contact redirects there)
- Privacy policy URL: https://www.example.com/croom/zoom/privacy.html (docs/privacy.html)
- Terms of use URL: https://www.example.com/croom/zoom/terms.html (docs/terms.html)
- Documentation URL: https://www.example.com/croom/zoom/ (docs/index.html)
- The three croom/zoom addresses are placeholders until the pages in docs/ are hosted
  there. Before resubmitting: host them (the privacy policy and terms after legal review), check
  that each opens without a login, and verify example.com on the Publish page. Zoom's first
  review rejected /privacy and /terms (they do not exist) and the GitHub documentation link (not
  a company-owned domain).
- Privacy Policy acknowledgment: tick it.
- Support contact email: the same mailbox as above

## Basic Information (Production)

- OAuth Redirect URL: https://www.example.com/ (never used by the rooms; it
  only has to be a page on a verified domain).
- Contact Information: the developer's name and the same monitored mailbox.

## App Listing, EU and Discoverability

- Discoverability: Set my app as "Unlisted".
- The nine EU fields (business name, address, email, telephone, last 4 digits
  of a bank account, trade register number or DUNS, bank name, identification
  document, compliance declaration) are the EU Digital Services Act "trader"
  details Zoom collects for apps offered to EU users. Croom Rooms is
  not offered to anyone, so take one of these two ways out, in this order:
  1. Email integration.testers@zoom.us: "Croom Rooms (General App,
     account level) is an internal, device-specific app used only by Example
     Company's own conference rooms. It is not offered or sold to anyone, so we are
     not a trader under the DSA. Please remove the EU trader fields from our
     build flow so we can submit." Zoom's docs offer exactly this.
  2. Or turn off "List my app in the EU" in that section (the opt-out). The
     app is then unavailable to EU Zoom accounts, which costs nothing for an
     app nobody installs; whether that also affects joining a meeting hosted
     by an EU account is not documented, so prefer the email.
- If Zoom insists on the fields anyway: business name Example Company, the office
  address, the monitored mailbox and the office telephone number; the bank,
  identification and compliance items are described by Zoom as applying to
  traders that charge for the app, which this app does not.

## Technical Design

### Overview tab

- Technology Stack:

  The room device is a Raspberry Pi 5 running Raspberry Pi OS (64-bit). The
  Croom agent is a Python 3.12 service (the open-source Croom project)
  using aiohttp for its local HTTP server and
  outbound HTTPS, Playwright with its bundled Chromium to display the meeting
  on the TV, PyYAML for configuration, and google-api-python-client to read the
  room's Google Calendar through a service account. Zoom pieces: the Zoom Web
  Meeting SDK 6.5.0 (Client View) loaded from source.zoom.us into a one-page
  site the agent serves on 127.0.0.1 only; a Meeting SDK signature (HS256 JWT,
  Python standard library hmac/hashlib) minted from the SDK app's client id and
  secret; the Server-to-Server OAuth token endpoint (https://zoom.us/oauth/token,
  account_credentials grant); and GET https://api.zoom.us/v2/users/{user}/token
  ?type=zak for the room's own Zoom user, scope user:read:zak:admin, used only
  for meetings hosted by other accounts. The companion dashboard (Node.js,
  Express, Postgres under Docker on a separate Raspberry Pi) tracks device
  status on the office network and never contacts Zoom. No cloud services,
  databases or third-party applications are involved on the Zoom path.

- Architecture Diagram: upload architecture.png (or architecture.pdf) from this folder.
- Application Development, answer honestly; "Yes" obliges you to upload evidence:
  1. Secure software development process (SSDLC): Yes only if Example Company has a
     written process it can attach; otherwise No. (Code is reviewed before merge
     and every change ships with automated tests, which you can say in the notes.)
  2. SAST and/or DAST: No, unless Example Company runs such scans on this code.
  3. Periodic third-party penetration testing: No.
  4. Additional documents: optional; attach your organization's security or privacy
     policy if one exists. Nothing is required.

### Security tab (three yes/no questions)

1. TLS 1.2 or above for all network traffic including Zoom user data: **Yes**.
   Every call to Zoom (token, ZAK, SDK scripts, the meeting itself) is HTTPS,
   and the agent sets a TLS 1.2 floor on its own Zoom calls; Chromium only
   speaks TLS 1.2+. The room page answers over plain HTTP on the office
   network, and over HTTPS for a screen that trusts the room's own certificate
   authority; the dashboard is plain HTTP. Neither carries Zoom user data.
2. Verification tokens / x-zm-signature for incoming webhook events: **No**.
   The app subscribes to no events and receives nothing from Zoom; say so in
   the reviewer notes ("no webhooks or event subscriptions").
3. Collect, store, log or retain Zoom user data including OAuth tokens: **No**.
   The Server-to-Server access token is held in memory until it expires and
   the ZAK for one join; neither is written to disk or logged. The device's
   browser gets the signature and ZAK from a loopback-only join page served
   with Cache-Control: no-store, so its profile keeps no copy. The device
   keeps only its own credentials, in a file readable only by the service
   user (mode 600).

## Publish page

- Audience: External Zoom users (that is the choice that goes through the
  review; the app stays unlisted).
- Verify domain: example.com (DNS record or file, done by whoever manages
  the site).
- Release notes for the reviewer: "Croom Rooms is a device-specific
  internal app: a Raspberry Pi behind a conference-room TV joins a meeting as
  an ordinary participant when a person presses Join on the room's screen. It
  has no sign-in flow, no user interface inside Zoom and no users outside
  Example Company. We can provide a screen recording of a join, or a live session
  with the review team; the device cannot be installed by reviewers."
- Test credentials: none (device-specific; see release notes).
- Activation: activate my app immediately after it is approved.
