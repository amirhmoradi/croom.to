# A room's table screens and door signs on the dashboard

**Date:** 2026-11-29. **Status:** approved by the owner ("table Pis and door signs reporting to the dashboard"); built on the branch
`feat/room-devices-on-dashboard`.
**Builds on:** `2026-11-29-dashboard-device-authentication-design.md` (the room's key, the WebSocket and its messages, the database
upgrade steps) and `2026-10-29-room-settings-design.md`, section 7 (the devices that check in with a room).

## 1. The gap

The dashboard shows rooms, and nothing of what is in them. A room has a table screen and one or more door signs, and only the room
knows them: they check in with it every 5 seconds, and their cards are on the room's own table screen, under **Settings**, then
**Software**. Someone who looks after twenty rooms cannot see from the dashboard that room 7's door sign has been off since Tuesday,
or which version a table screen runs.

## 2. Goals, non-goals

- **The room reports its own devices, over the connection it already has.** No table screen or door sign gets a dashboard
  credential, an enrolment or an agent of its own. The room sends the list it has; the dashboard keeps and shows it.
- **Nothing secret leaves the room** (section 3): the list is built field by field.
- **The newest list replaces the one before**, whole, and goes when the room is removed.
- **Read-only.** The dashboard asks nothing of a device and nothing new of a room: a device is allowed, refused, updated, restarted
  or forgotten on the room's table screen, as before.
- **Either order.** A room that does not send the list, and a dashboard that does not know it, both go on working.
- Non-goals: commands to devices from the dashboard; a history of a device (when it was last offline, its past versions); an alert
  by mail; whether a newer version exists (section 9); the reasons in a device's own words (section 3); changes to the table
  screen's agent or to the door sign app, which are as they were.

## 3. The message

Room to dashboard, on the authenticated connection, `{"type": "room_devices", "payload": {...}}`:

```json
{
  "devices": [
    {"id": "Jq3…", "kind": "touch", "name": "room7-table", "state": "joined", "online": true, "seenSecondsAgo": 2,
     "version": "4d4dd79…", "versionName": "", "cannot": [], "update": {"state": "pending", "to": "c891ca3…"}},
    {"id": "p0K…", "kind": "sign", "name": "Room 7 door", "state": "joined", "online": false, "seenSecondsAgo": 412,
     "version": "7", "versionName": "3.0", "cannot": ["camera", "update"], "update": {"state": "failed", "secondsAgo": 380}},
    {"id": "x9V…", "kind": "sign", "name": "", "state": "waiting", "online": true, "seenSecondsAgo": 1,
     "version": "8", "versionName": "3.1", "cannot": [], "update": null}
  ],
  "refused": 1,
  "more": 0
}
```

It is built by `croom.dashboard.devices.room_devices` from `Registry.devices()` and `Registry.waiting()`, the two lists the cards of
**Settings**, then **Software** are drawn from. The devices that have joined come first, oldest first, then those waiting to join.

| Field | What it is | Why it may be sent |
|---|---|---|
| `id` | The id the device made for itself, 16 to 64 letters, digits, `-` and `_` | A name, not a secret: the room lets a device in for its token, never for its id, and a check-in with the right id and a wrong token is refused |
| `kind` | `touch` (a table screen) or `sign` (a door sign) | What the device is |
| `name` | What the device calls itself: a table screen's hostname, a panel's name; 64 characters at most | Shown on the room's own page; it names a device, not a person |
| `state` | `joined` (allowed at the room) or `waiting` (asks to join) | The room's own decision |
| `online` | Whether the room counts it as checking in: seen within the last 20 seconds | The room's own word, as on its page ("Checked in") |
| `seenSecondsAgo` | Seconds since its last check-in | An age, not a time: the dashboard turns it into a time by its own clock, so a room whose clock is wrong does not move a device's last check-in |
| `version`, `versionName` | A table screen's commit of `main`; a door sign's version code and its name ("3.0") | A commit of the public repository; a release of the public app |
| `cannot` | The things it says it cannot do, by name: `update`, `reboot`, `wifi_scan`, `wifi_connect`, `wifi_forget`, `camera`, `sound`, `people` | A closed list of names. The device's words for why are not sent |
| `update` | `{"state": "pending", "to": …}` while an update is asked for, handed out or running; `{"state": "failed", "secondsAgo": …}` when the last job was an update that failed; else `null` | `to` is a commit of the public repository or a release's version code. The device's words on the failure are not sent |
| `refused` | How many devices the room has refused | A number: the room keeps nothing of a refused device but its id, and does not send that |
| `more` | How many devices were left out to keep the message within its bounds | A number |

**Never sent:** a device's token or the hash the room keeps of it; its address; its network (the Wi-Fi's name, its addresses, its
MAC address); a job's arguments (a Wi-Fi password is one) and any job but an update; the networks a Wi-Fi scan found; the door
signs' camera login (it is not in the registry at all); the device's own words (why an update failed, why the camera is off).
The words are free text a device wrote for the room's page, and the room cannot vouch for what a camera's error or an installer's
output holds, so they stay on the room's page, behind its PIN. `tests/unit/dashboard/test_room_devices.py` puts each of these into a
real registry and looks for it in the message.

**Bounds.** 32 devices at most (`more` counts the rest) and 32 KiB of JSON at most (devices are dropped from the end until it fits):
half of the 64 KiB the dashboard reads in one message. A room has one table screen and a door sign or two; the registry itself
lets no more than 10 wait to join.

## 4. When the room sends it

`DashboardClient` is given the list's source by the agent (`report_devices`), and while it is connected to a dashboard that takes the
message (section 7):

- **once authenticated**, on every new connection, after its `status`;
- **when the list changes**: the room looks every 15 seconds, and compares the list without its ages (`seenSecondsAgo`, an update's
  `secondsAgo`), so a room where nothing happened sends nothing. A device that stops checking in changes `online` after 20
  seconds, which is a change: the dashboard hears of it within 35 seconds;
- **every 5 minutes** when it has not changed, as a refresh.

So a room sends the list once in 15 seconds at most, and once in 5 minutes when nothing happens. A list the room cannot read is
said once in the log and tried at the next look; the connection is not affected. A room whose room page is off has no devices
checking in and no list to send.

## 5. What the dashboard keeps

`devices."roomDevices"` (JSONB, null for a room that has never reported): the newest list, with its ages turned into times by the
dashboard's clock (`lastSeen`, an update's `at`) and the time it came (`reportedAt`). One column and not a table: the list is
small, always read and written whole, replaced by one `UPDATE` of the room's row, and gone with the row when the room is removed,
with nothing to cascade or to clean.

- **Bound to the connection's room**, like every other message: a `deviceId` in the payload is not read.
- **Checked before it is kept** (`services/roomDevices.ts`): 32 devices at most; an id as the room takes them, once in the list; a
  kind and each name in `cannot` a lower-case word of 24 characters at most (16 names at most); `state` one of the two; `online` a
  boolean; ages whole numbers of seconds; every text 64 characters at most. A list that fails is refused in whole with `error`
  "Invalid room_devices message", and the list the dashboard had stays. Fields the dashboard does not know are left out.
- **Once in 5 seconds from a connection**: a list that comes sooner is not kept, and the room is told. A room never sends that
  fast (section 4).
- **The upgrade.** Step `002-room-devices` of `migrations.ts` adds the column to a database that lacks it, empty, and touches no
  row. Like step 001 it looks at the table as it is, so it runs at every start and again after a restore from an older backup.

`GET /api/devices` gives each room `roomDevices`: `null`, or `{reportedAt, current, total, waiting, notSeen, updateFailed,
refused}` (`current`: the room is connected and has sent its list on this connection, so the list is as things are now). `GET /api/devices/{id}` adds `devices` (each with `notSeen`) and `more`. Any
signed-in user may read them, as they may read the rooms. Nothing writes them but the room.

## 6. "Not seen"

A device is **not seen** when it has joined, the room does not count it as checking in, and its last check-in is 5 minutes old.

Devices check in every 5 seconds (`INTERVAL_S`), and the room's own page calls one quiet after 20 (`ONLINE_S`). That is too quick
for a mark on a fleet overview: a restart, a change of Wi-Fi (90 seconds at most before it is undone) and an update take a device
away for a while, and the room itself gives a door sign 5 minutes to come back from an update before it calls the update failed
(`UPDATE_WATCH_S`). So the mark waits as long as the room does: 5 minutes, sixty check-ins missed. Before that the room's page on
the dashboard says "Last seen" with the time, without a mark.

The 5 minutes run to now while the room is connected and has sent its list on this connection: the room reports within 15 seconds
when a device checks in again, so no news is the same news. For any other room (one that is away, or one that came back with
software that does not send the list) they run to its last report: its being away is not its door sign being lost, and a device
that was already not seen stays marked. A device waiting to join is not marked: it is not the room's yet, and the
room forgets one that has gone quiet for 10 minutes.

## 7. Old and new together

`auth_success` now carries `"accepts": ["room_devices"]`: the messages this dashboard takes beyond the first protocol's. A room
sends `room_devices` only to a dashboard that names it there.

- **A newer room, an older dashboard.** No `accepts`: the room sends no list, and says so once in its log. (An older dashboard
  would not have disconnected it: it logs "Unknown message type" and goes on. The room still does not send what it was not asked
  for, so nothing is written to that log every few minutes.)
- **An older room, a newer dashboard.** The room ignores `accepts` and never sends the list; its `roomDevices` stays null, and
  the web app says "This room does not report its devices yet".
- A room without a device key (enrolled before keys) is not connected to a dashboard that has `accepts` at all.

## 8. The web app

- **A room's page**, **Devices**: each device with its kind and name, its state ("Checking in", "Last seen 10:42", "Not seen
  since 26 Nov, 10:42", "Waiting to join"), its version, and notes: an update under way or failed, and what it cannot do. Under
  the list: when the room last reported, how many devices it refused, and that devices are looked after on the room's table
  screen.
- **The overview and the room cards**: how many devices a room has, with a mark for each of: not seen, an update failed, waiting
  to join. "Not reported" for a room that sends no list.
- Nothing can be clicked: there is no command to a device.

## 9. Limits, and what is not verified

- **Nothing here has been run with a real table screen or door sign.** The tests and the end-to-end run use stand-ins that check
  in over HTTP as the agent and the app do.
- Verified by running: the backend's tests (the message's check and bounds, the room it is kept for, replacement, removal, the
  upgrade step on a stand-in and on a real PostgreSQL, a room that never sends the list); the room's tests (the list from a real
  registry, what is not in it, when it is sent); one end-to-end run on a development machine with a real PostgreSQL in Docker, the
  real backend and the real `DashboardClient` and room page with stand-in devices (appear, join, stop, fail an update, be
  forgotten, come back), the same room against the backend built from the commit before this one, the database that backend made
  upgraded in place, and room software from the commit before this one against the new backend.
- **Whether a newer version exists is not shown.** The room's Software page asks GitHub, without a sign-in, at most every 10
  minutes while someone looks at it. Asking for the dashboard's sake, from every room, all day, would spend the 60 requests an hour
  GitHub gives one address, which rooms behind one router share. The dashboard shows the version each device runs.
- **A failure the room has forgotten is not shown.** The room keeps one last result per device: a restart after a failed update
  replaces it. A room that restarts forgets a job it had not handed out.
- **Just after a room's software starts** its first list is what its file says: a device shows as last seen before the restart,
  and as not seen when that was 5 minutes ago or more, for up to 15 seconds, until the room's next look.
- The dashboard still speaks plain HTTP: the list crosses the network unencrypted, as everything else between a room and the
  dashboard does.
