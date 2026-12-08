# Croom room devices

One device per conference room, one config per device, one shared dashboard,
one Google service account shared with all three room calendars.

These files are for several rooms that report to a dashboard. One room, to try
Croom, needs none of them: the [quick start](../../docs/quick-start.md)
installs with no config to edit. Every key of the config is explained in the
reference, under [Configure a room](../../docs/reference.md#configure-a-room).

Each `room-N.yaml` is a complete agent config with three values to replace
before installing it on that room's device (`dashboard.url`,
`dashboard.enrollment_token` and `calendar.google_calendar_id`), an optional
location, and optional `tv:` defaults. Select the room's TV on the table to set it up:

- `room.name` and `room.location`: what people call the room and where it is. The
  location is optional: leave the placeholder or delete the line and the pages
  show the room's name alone.
- `dashboard.url`: the dashboard's address on port 3001, which is the dashboard
  Pi's reserved address, for example `http://10.0.0.50:3001`. The guide "Set up
  the Croom dashboard" installs it and reserves the address.
- `dashboard.enrollment_token`: create it on the dashboard's Provisioning page
  for that room and paste it in. A token works once, and for 24 hours: the room
  exchanges it for a key of its own, which it keeps in `dashboard-state.json`
  under its data directory. If you reinstall, create a new one.
- `calendar.google_calendar_id`: the room's Google Calendar address, which looks
  like `c_1885...@resource.calendar.google.com` (the resource email in the
  Admin console). The guide "Connect Croom rooms to Google Calendar"
  covers creating the rooms, the service account key and sharing. A room whose
  bookings are in Microsoft 365 reads a room mailbox instead, and books in it
  when its application may write to it: the reference's "Read a Microsoft 365
  room calendar" has the steps and the `calendar.microsoft_*` keys.
- `meeting.google_profile_dir`: where the room keeps its signed-in Google Meet
  session, `/var/lib/croom/meet-profile`. Leave it; the guide "Let Croom
  rooms join Google Meet" covers the room's Workspace user and the one-time
  sign-in: **Settings**, then **Meetings**, then **Sign in to Google** on the
  room page, or `croom --sign-in-meet` on the device.
- `tv`: optional defaults for the room's TV (LG, Samsung, Sony, Roku TV, Fire TV
  or Google TV). To set one up, open
  **Options > TV > Find TVs** on the table, select it, and accept the request on
  the TV, or type the code the TV shows. The Pi saves the brand, address and discovered MAC in `tv-settings.json`
  under its data directory and restores them on restart; no YAML edit is needed.
  If discovery cannot obtain the MAC, enter it in the table's connection settings
  to enable waking the TV. Set the Pi's HDMI socket there too if it is not HDMI 1.
  Existing manual configurations work as before; `brand` defaults to `lg`, or
  can be `samsung`, `sony`, `roku`, `firetv` or `androidtv` (the reference's TV
  brands section says what each needs). A table selection overrides the YAML connection defaults.
  `croom --check-tv` uses the saved selection too.

Zoom needs one more file per room, `zoom-credentials.json`, made from
`zoom-credentials.example.json`: the Meeting SDK app's client id and secret
(the same for every room), and, to join meetings hosted by other Zoom accounts,
the Server-to-Server app's account id, client id and secret plus that room's own
Zoom user (`room_user`, for example `room1@example.com`). The guide "Connect
Croom rooms to Zoom" covers creating all of it. Joining meetings hosted by
other Zoom accounts is not yet verified against a live meeting; see the guide's step 5.

A room joins Jitsi Meet on a server of your organization's own when its config names the server (`jitsi` among
`meeting.platforms`, and the server under `meeting.jitsi_domains`), or when **Settings**, then **Meetings** does. Only a server
that asks for a token needs a file, `jitsi-credentials.json`, made from `jitsi-credentials.example.json` and uploaded in
**Settings**, then **Meetings** (the installer has no option for it). The reference's "Join Jitsi Meet on a server of your own"
has the rest; it is tested against a stand-in and a self-hosted server in containers, and not yet in a real room.

A room joins Element Call on your organization's own servers when its config names them (`element_call` among
`meeting.platforms`, and the call server, the homeserver and the media server's host under `meeting.element_call_domains`) and
it has its own Matrix account, `element-call-credentials.json`, made from `element-call-credentials.example.json` and uploaded
in **Settings**, then **Meetings** (the installer has no option for it). The reference's "Join Element Call on a server of your
own" has the rest; it is tested against a stand-in, and its servers' answers in containers, never in a real call or room.

A room joins Microsoft Teams when its config names `teams` among `meeting.platforms` and it has the organization's Azure
Communication Services key, `teams-credentials.json`, made from `teams-credentials.example.json` and uploaded in **Settings**,
then **Meetings**, where Microsoft's calling library is downloaded too (the installer has no option for either). The reference's
"Join Microsoft Teams through Azure Communication Services" has the rest; it is tested against a stand-in, never in a real
Teams meeting.

Meeting notes, off until switched on, are set up in **Settings**, then **AI & dashboard**: the speech service and the language
model, and notes of a meeting held in the room, started at the table screen. A service that asks for a key, a mail relay that asks for a password, and the folder or webhook the notes
may be sent to, take it from `notes-credentials.json`, made from `notes-credentials.example.json` (a line you do not need can be removed) or typed in
Settings. The reference's "Meeting notes" has the rest; it is tested against stand-ins, never against a real provider or in a
real room.

Install on the device with the room config and both credential files:

    sudo bash installer/install.sh --config /path/to/room-N.yaml --credentials /path/to/google-service-account.json --zoom-credentials /path/to/zoom-credentials.json

The files are copied to `/etc/croom/google-service-account.json` and
`/etc/croom/zoom-credentials.json`, readable only by the service user. Without
`--credentials` the room works with pasted links only and logs one line saying
the calendar is not configured; without `--zoom-credentials` Zoom joins fall
back to the public web client, which Zoom blocks for automated guests.

The room page is then at `http://<device>:8080/` for anyone on the network,
and the door sign at `http://<device>:8080/sign` (on an SMT1019 wall panel, the app in
`android/door-sign` shows it and colours the panel's light bar from it). Check the calendar with
`/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml`, Zoom
with `/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml` and the TV
(once it is set up) with
`/opt/croom/venv/bin/croom --check-tv -c /etc/croom/config.yaml`, each run as the
desktop user the service runs as (the TV's key is private to that user).
Never commit a real token, key or secret to this folder.
