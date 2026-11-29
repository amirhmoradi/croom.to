# Rooms prove themselves to the dashboard

**Date:** 2026-11-29. **Status:** approved by the owner; built on the branch `feat/dashboard-device-auth`.
**Builds on:** `2026-09-24-agent-startup-and-dashboard-enrollment-design.md` (section 4.4, the client) and
`2026-10-05-dashboard-on-a-pi-design.md` (the backend in production).
**Credit:** the design is Matt Hanley's, from the fork
[Inflection-Space-Systems/croom.to](https://github.com/Inflection-Space-Systems/croom.to) ("an authenticated management trial").
That fork is built on the first prototype, so nothing of it merges as a patch: it is re-implemented here on today's code. Section 8
lists where this differs from it and why.

## 1. The gap

A room proved itself to the dashboard with its device id alone: `auth` carried `{"deviceId": ...}` and nothing else, and every later
message named the device it claimed to be in its own payload. A device id is not a secret (the dashboard shows it, the room logs
it). So anyone on the network who knew an id could be that room: mark it online or in error, write its meeting history and its
occupancy, and, with an id of another room in a message, write that room's. The backend also signed every sign-in with a secret from
the source code whenever `JWT_SECRET` was unset.

## 2. Goals, non-goals

- **Each room has its own secret**, the device key, handed out once at enrolment. The dashboard keeps a hash; the room keeps the key
  in a private file.
- **A token works once**, for a limited time, and is kept as a hash.
- **A connection is nobody until it proves the key**, within 10 seconds. After that it is that room and no other, whatever its
  messages say.
- **No start without a real `JWT_SECRET`.**
- **Commands are answered by the room.** The dashboard reads a room's status and sets its name and location, and says "done" only
  when the room has said so.
- **No fallback.** A room enrolled before this enrols again, once. The old handshake is refused in words that say so.
- **An existing dashboard upgrades in place**, keeping its users, its rooms and their history.
- Non-goals: TLS (the dashboard still speaks plain HTTP: the token and the key cross the office network unencrypted, as the
  sign-in does); a shell, a reboot or a software update from the dashboard; the room's time zone (section 5); key rotation on a
  timer; more than one backend process (connections and pending commands live in its memory).

## 3. The secrets

| Secret | Made | Where it lives | Kept as |
|---|---|---|---|
| Enrolment token | By the backend, when an admin asks (`POST /api/provisioning/token`): 32 random bytes, 64 hex digits | Shown once on the Provisioning page; typed into the room (`dashboard.enrollment_token`) | `devices."enrollmentTokenHash"`, SHA-256, with `"enrollmentExpiresAt"` (24 hours unless asked otherwise, 168 at most) |
| Device key | By the backend, in the answer to `POST /api/provisioning/enroll`: 32 random bytes, 64 hex digits | The room's `dashboard-state.json` in its data directory, mode 600, beside its id. Never in `config.yaml`, never in a log, never in a message but `auth` | `devices."deviceKeyHash"`, SHA-256 |
| `JWT_SECRET` | By the installer, `openssl rand -hex 32` | `deploy/dashboard/.env`, mode 600 | As it is: the backend must sign with it |

**Why SHA-256 and not bcrypt or scrypt.** A slow hash exists to make guessing a short secret that a person chose expensive. These
secrets are 256 random bits: there is nothing to guess, with any hash. A fast hash keeps the WebSocket handshake cheap, so a stranger
cannot make the dashboard spend a quarter of a second of CPU per connection. (The users' passwords stay bcrypt, the room's Settings
PIN stays scrypt: those are chosen by people.) The comparison is `crypto.timingSafeEqual` on the two digests. All of it is Node's
`crypto`: no new dependency.

**The token is used up in the statement that stores the key's hash:** `UPDATE devices SET "deviceKeyHash" = ..., "enrollmentTokenHash"
= NULL WHERE id = ... AND "enrollmentTokenHash" = ...`. Of two rooms that send one token at the same moment, PostgreSQL lets one
statement change the row; the other changes nothing and is answered 401. No transaction is needed, and the test against a real
PostgreSQL sends eight at once.

## 4. The wire

**Enrol.** `POST /api/provisioning/enroll`, open to whoever holds a token, behind the attempt limit that was already there:

```json
{"token": "<64 hex>", "deviceInfo": {"name": "Room 1", "platform": "rpi5", "softwareVersion": "2.0.0", "capabilities": {}}}
```

200: `{"deviceId": "<uuid>", "deviceKey": "<64 hex>", "config": {}, "websocketUrl": "ws://…/ws", "message": "Device enrolled
successfully"}`, with `Cache-Control: no-store`. 401 `{"error": "Invalid or expired enrollment token"}` for a token that is unknown,
used or past its end; 400 for a body that is not an enrolment.

**The WebSocket**, `/ws`. Every message is `{"type": ..., "payload": {...}}`; a message is 64 KiB at most.

| Direction | Type | Payload |
|---|---|---|
| dashboard → room | `welcome` | `{"message": ..., "authenticateWithinSeconds": 10}` |
| room → dashboard | `auth` | `{"deviceId": "<uuid>", "deviceKey": "<64 hex>"}`: the first message, within 10 seconds |
| dashboard → room | `auth_success` | `{"deviceId": ..., "config": {...}}` |
| dashboard → room | `auth_error` | `{"code": ..., "message": "<words>"}`, then close code 1008. Codes: `enrol_again` (no key was sent, or the dashboard has none for this room), `invalid_credentials` (unknown id or wrong key: the same answer for both), `auth_required` (something else came first), `auth_timeout` |
| room → dashboard | `heartbeat` | `{}` |
| room → dashboard | `status` | `{"status": "online" \| "offline" \| "error", "message"?: ...}` |
| room → dashboard | `metrics` | `{"type": "<50 characters at most>", "data": {...}}` |
| room → dashboard | `meeting_event` | `{"event": "joined" \| "left", "meetingId": ..., "platform": ...}` |
| dashboard → room | `command` | `{"requestId": "<uuid>", "command": "get_status" \| "configure_room", "params": {...}}` |
| room → dashboard | `command_result` | `{"requestId": ..., "success": true, "data": {...}}` or `{"requestId": ..., "success": false, "error": "<words>"}` |
| dashboard → room | `error` | `{"message": ...}`: a message that is not one of the protocol's |

After `auth_success` the connection is that device. What it sends is recorded for the connection's device; a `deviceId` inside a
payload is not read (a different one is logged). The newest connection of a device holds it, and the one it replaced is closed
without taking the room offline. A room silent for 60 seconds is dropped. When the backend starts, every room is offline until it
authenticates: no connection outlives a restart.

## 5. Commands

Two, and no others. Each waits for the room's `command_result`, 10 seconds at most, and the answer counts only from the connection
the command went out on.

- `POST /api/devices/{id}/command` `{"command": "get_status"}` (admin, operator): 200 with the room's `data` (version, platform, its
  name and location as `config.yaml` has them, whether a meeting is on, whether a restart is pending, uptime). Any other command is
  a 400 that says the dashboard does not reboot or update a room.
- `PUT /api/devices/{id}` `{"roomName"?, "location"?}` (admin, operator), nothing else in the body: sent as `configure_room` with
  `{"name"?, "location"?}`. The dashboard's own record changes only after the room has answered `success`.
- No answer in time: 504 "The room did not acknowledge within 10 seconds". Offline, or hung up before answering: 409. Refused by
  the room: 409 with the room's words.

**On the room** `configure_room` goes through `croom.settings.config_edit.ConfigEditor.save("room", ...)`, the Settings pages' own
editor: the same check of each value (a name is 1 to 80 characters on one line), the same write of `/etc/croom/config.yaml` by the
root helper, the same "applies after the room software restarts". So the table screen's Settings shows what the dashboard set, a
value Settings would refuse is refused in the same words, and there is one writer of the file. The agent hands the client the
control service's editor; a room whose room page is off has none and says so.

**The time zone is left out.** `room.timezone` is in the config and on the Settings page, but nothing in the room reads it: the
room's clocks follow the Pi's own time zone. Sending it would answer "saved" for a change that changes nothing. It can join when
the room has a tested way to change its time zone.

The room carries out what it has a handler for and answers a refusal for anything else. There is no handler that runs a program,
restarts or reboots the room, or updates it.

## 6. Upgrading

**The database.** The models create the tables a fresh database lacks (`sequelize.sync()`) and never change one that exists; until
now a new column was a manual `psql` step. `src/croom-dashboard/backend/src/migrations.ts` holds steps that `initDatabase` runs before
the models, each in a transaction. A step looks at the tables as they are and acts only on what is missing, so it runs at every
start, does nothing on a fresh database, and upgrades a database restored from an older backup just the same (a ledger of "steps
already run" would be wrong after such a restore). Step `001-device-keys`:

1. adds `"deviceKeyHash"`, `"enrollmentTokenHash"` and `"enrollmentExpiresAt"` to `devices`;
2. hashes a token that was still waiting, where it stood, with PostgreSQL's `sha256` (the same digest Node computes), and gives it
   24 hours from its creation: what the Provisioning page promised and the old code never enforced;
3. drops the readable `"enrollmentToken"` column.

No row is deleted: users, rooms and metrics are as they were.

**The rooms.** A room that was already enrolled has a row and no key. It enrols again, once:

- The dashboard lists it under **Rooms that must enrol again** on the Provisioning page; **Create token** makes a token for the row
  it has (`POST /api/provisioning/token` with `deviceId`), so the room keeps its id, its name and its history.
- A room without a key sends what rooms always sent: its id alone in `auth`. The dashboard answers `enrol_again`: "This dashboard
  gives each room its own key, and this room has none: it was enrolled before device keys. Update the room's software if it is
  older than the dashboard, then enrol the room again with a new token from the dashboard's Provisioning page." That is a refusal,
  not a fallback: nothing such a connection sends is read.
- The updated room software reads a state file with an id and no key as an enrolment from before device keys and, having no key,
  speaks as rooms did then: the id in `auth` and in every message. It keeps the dashboard's refusal as its `problem`, logs it once,
  and shows it under **Settings**, then **Check**, then **Dashboard**, followed by what to do. With a token it has not used it then
  enrols, has a key, and from then on names the device in `auth` only. A room with a key never sends less than the key.
- Room software that was not updated gets the same answer and logs it at each retry. It cannot keep a key: it is updated first.
- **Either order.** Because a keyless room still speaks the old protocol, a room updated before its dashboard goes on reporting to
  it as before, and a new room enrolled by a dashboard from before keys is that dashboard's room, without a key, and says in its
  log that it will need a new token once the dashboard is updated. The room offering its id proves nothing and risks nothing: the
  id is not a secret, and it is the dashboard that decides what an id alone is worth, which is now nothing.

**A refused key** (`enrol_again` or `invalid_credentials` for a room that has a key) no longer deletes the state file: a dashboard's
say-so over plain HTTP is not a reason to throw a key away. The room keeps the key and tries it at each retry, and enrols again when
its config holds a token it has not used (it keeps a short digest of the token it enrolled with to tell).

**`JWT_SECRET`.** The backend stops at start, before touching the database, unless it is 32 characters or more and not a placeholder
(none, the `.env.example` value, the old built-in default, a few characters repeated). The installer has always written 64 hex
digits, so an installed dashboard starts as before.

## 7. Tests

- Backend (`npm test`): the secrets and their comparison; `JWT_SECRET` (each refusal, the installer's shape, `index.ts` stopping
  before the database); tokens shown once, hashed, single-use, expiring, the race for one token; the WebSocket on a real HTTP server
  with real sockets and a faked clock (wrong key, no key within 10 seconds, the old handshake, a message before `auth`, a message
  naming another device, a replaced connection, silence for a minute); commands acknowledged, refused, unanswered, answered by the
  wrong room; the routes; the upgrade steps on a stand-in database.
- `database.pg.test.ts`, against a real PostgreSQL when `CROOM_TEST_DB_HOST` is set (CI gives it one): the upgrade of an old
  schema with its rows, a fresh database, eight enrolments racing for one token.
- Room (`tests/unit/dashboard`): the client against an in-process dashboard that speaks the new protocol; the two commands on a
  real `ConfigEditor` with the helper's stand-in; `tests/unit/settings/test_checks.py` for the Dashboard check.
- `tests/unit/docs/test_dashboard_auth_docs.py` holds the sentences in the reference, the operator's notes and SECURITY.md to the
  code's numbers and words.

## 8. Where this differs from the fork

| The fork | Here | Why |
|---|---|---|
| A separate management-only agent (`trial_management.py`) | The room's own `DashboardClient` | One client; the room's meetings and occupancy already report through it |
| `configure_room` writes the agent's own identity file | Through Settings' `ConfigEditor` | The owner's rule: the room page and `config.yaml` stay consistent |
| Name, location and time zone | Name and location | Nothing in the room reads the time zone (section 5) |
| Schema only by a bootstrap command; "future schema changes require reviewed migrations" | Upgrade steps at start, and tokens that were waiting keep working | Existing installs must upgrade without a manual step |
| The hash of a token is kept in the old `enrollmentToken` column | A new `enrollmentTokenHash` column, the old one dropped | A column of that name should not hold something else, and no readable token should stay behind |
| Enrolment in a transaction with a row lock | One conditional `UPDATE` | The same guarantee in one statement, and testable without a database |
| A new row for every token | A listed room can be given a token and keeps its row | Rooms enrolled before keys keep their history |
| The room refuses to start when the state file is readable by others | It closes the file again (mode 600) and warns | A room that stops reporting over a file mode is worse than one that fixes it |
| `ack` after every heartbeat and metrics record | No `ack` | Nothing reads them; a command's answer is the one acknowledgement that matters |
| Connections dropped after 90 seconds of silence | 60, as before | The rooms' heartbeat (30 seconds, 55 at most) is built on it |
| Rate limits, CORS and proxy trust added | Left as they were | They exist here already (`middleware/rateLimit.ts`, `security.ts`) |
| HTTPS required by the agent | Plain HTTP still accepted | The dashboard has no TLS yet; said plainly in SECURITY.md |
| Every request looks the user up again | Unchanged (the token is trusted for its 24 hours) | Outside this change |

## 9. Not verified

Verified by running: the tests above, and one end-to-end run on a development machine (the real backend, a real PostgreSQL in Docker,
the real `DashboardClient` with the real commands and editor), including the upgrade of a database made by the backend from before
this change, and a room updated before its dashboard. Not yet done: a dashboard Pi and a room's Pis on a network; the room's root
helper writing `/etc/croom/config.yaml` for a change that came from the dashboard (the run used a stand-in that runs the helper's
check and writes the file without privilege); room software from before this change against the new dashboard (the handshake it
sends is the one the updated software sends for a room without a key, which was run).
