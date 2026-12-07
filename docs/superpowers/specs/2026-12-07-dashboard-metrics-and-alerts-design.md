# The dashboard's rooms for Prometheus, a Grafana board, and a message when a room goes offline

**Date:** 2026-12-07. **Status:** roadmap item `fleet-alerts`; built on the branch `feat/dashboard-prometheus-alerts`.
**Builds on:** `2026-11-29-dashboard-device-authentication-design.md` (the room's connection, its heartbeat, who is online),
`2026-11-29-room-devices-on-dashboard-design.md` (a room's table screens and door signs, "not seen", a failed update) and
`2026-11-29-dashboard-kubernetes-and-single-sign-on-design.md` (the chart, the sign-in proxy).

## 1. The gap

Someone who looks after twenty rooms learns that one is offline when a meeting fails in it. The dashboard knows sooner: a room
keeps a WebSocket open and sends a heartbeat every 30 seconds, and the dashboard drops it after 60 seconds of silence. Nothing
tells anyone. An organisation that already watches its machines with Prometheus and Grafana has no way to add the rooms to them.

## 2. Goals, non-goals

- **`GET /metrics`** in Prometheus's text format, for a Prometheus the organisation runs, behind a token of its own.
- **A Grafana board** to import, and a scrape example, in `deploy/dashboard/`.
- **A message to a webhook** when a room has been offline for some minutes, and another when it is back: plain JSON, ntfy,
  Matrix, or the `{"text": …}` body of Slack-style incoming webhooks.
- **Only what is needed.** The room's name and whether it is online; no meeting title, no person's name, no address.
- **Off by default.** Without the settings, nothing is served and nothing is sent.
- Non-goals: alerts by mail; a Prometheus server, Alertmanager or Grafana in the stack; any change to the room's software; a
  history of who was offline when (Prometheus keeps that, when there is one).

## 3. `GET /metrics`

The dashboard has one port, 3001 (Compose also publishes it on 80): the web app, `/api`, `/ws` and `/metrics` all answer there, and
nothing in front of it tells a scraper from a browser. So the token is the only guard.

- **`METRICS_TOKEN` turns it on.** Unset or empty: `/metrics` answers 404, as an unknown path does. A token shorter than 32
  characters, or a `REPLACE_WITH_` placeholder, is refused at start in the log and the route stays off (the same rule as
  `JWT_SECRET`, from `jwtSecretProblem`; a short token is not a reason to stop the dashboard).
- **`Authorization: Bearer <token>`**, compared in constant time: both sides are hashed with SHA-256 and the digests compared with
  `timingSafeEqual`, so neither the content nor the length leaks. A request without it, or with another token, gets 401 and
  `WWW-Authenticate: Bearer`.
- **Outside `/api`, with its own rate limit** (the general one, 600 a minute, its own counter): a scrape every 15 seconds is 4 a
  minute.
- **Not behind the dashboard's sign-in**, and so not behind a sign-in proxy either unless the operator says so: the single sign-on
  guide places it (section 8).
- **Hand-written exposition**, about 60 lines (`services/prometheus.ts`): seven gauges do not justify `prom-client`, and no new
  dependency is added. Content type `text/plain; version=0.0.4; charset=utf-8`; label values escaped (`\\`, `\"`, `\n`).

| Metric | Labels | What it is |
|---|---|---|
| `croom_rooms` | | Rooms on the dashboard, not counting tokens no room has used yet (`status` `provisioning`) |
| `croom_rooms_online` | | Of those, the rooms connected now |
| `croom_room_online` | `room_id`, `room` | 1 when the room is connected now, else 0 |
| `croom_room_last_checkin_age_seconds` | `room_id`, `room` | Seconds since the room's last heartbeat, status or list (its `lastSeen`) |
| `croom_room_in_meeting` | `room_id`, `room` | 1 when the room is connected and its last meeting event of the past 24 hours was a join |
| `croom_room_devices_not_seen` | `room_id`, `room` | The room's table screens and door signs that are "not seen"; only for a room that reports its devices |
| `croom_room_devices_update_failed` | `room_id`, `room` | Its devices whose last update failed; only for a room that reports its devices |

"Connected" is the WebSocket's own word (`isConnected`), not the database's `status`: it is what the alerts use, too. `room` is the
room's name as the dashboard shows it (`roomName`); `room_id` keeps a series when a room is renamed. In a meeting comes from the
`meeting_joined` and `meeting_left` events the room already sends: a room that loses the dashboard during a call drops its
`meeting_left` (the room does not queue it), so it can show in a meeting until its next call ends or for 24 hours, whichever comes
first. The title, the link and the people of a meeting are never in it; the room does not send them.

## 4. Alerts

`ALERT_WEBHOOK_URL` turns them on. With it:

| Setting | Default | What it does |
|---|---|---|
| `ALERT_WEBHOOK_URL` | (off) | Where the messages go: `http://` or `https://` |
| `ALERT_WEBHOOK_FORMAT` | `json` | `json`, `ntfy`, `matrix` or `slack-compatible` |
| `ALERT_WEBHOOK_TOKEN` | (none) | Sent as `Authorization: Bearer`: an ntfy access token, a Matrix access token (required for `matrix`) |
| `ALERT_OFFLINE_MINUTES` | 5 | How long a room is offline before the message, 1 to 1440 |

A wrong format, a URL that is not http or https, minutes outside 1 to 1440, or `matrix` without a token stop the backend at start
with a message that says which: an alert that silently never comes is worse than a dashboard that says why it does not start.

**When.** The WebSocket server tells the alerts when a room connects (after `auth_success`) and when it is gone (the same moment it
records `offline`: a close, or 60 seconds without a heartbeat). Then, per room:

- **Offline**: once the room has been away for `ALERT_OFFLINE_MINUTES`, counted from the first time it went away. A room that
  comes back for less than a minute does not restart the count, so a room that drops every few minutes is still reported.
- **Back**: once the room has stayed connected for a minute, and only after an offline message. A room that was away for less than
  the minutes sends nothing at all.
- **A room removed** from the dashboard sends nothing: its name is looked up when the message is sent, and it is gone.
- **At start** no room is connected yet. A room whose last check-in is within `ALERT_OFFLINE_MINUTES` of the start was connected
  to the dashboard before it stopped: it has those minutes to come back, counted from its last check-in. A room seen longer ago
  counts as already reported offline, so its return is announced. What was announced is kept in memory only: a restart forgets it,
  which is why a room's return after a restart is announced even when its going was not.

**Retries.** A message is sent within 10 seconds, or tried again after 10 seconds, 1 minute and 5 minutes: four tries. A network
error, a timeout, a 429 or a 5xx is tried again; any other 4xx is not (the URL or the token is wrong, and trying again will not
mend it), and neither is a redirect, which is not followed: it could carry the message and its token elsewhere. Messages go one at a time, in the order they came; at most 100 wait, and the oldest is dropped beyond that, with a line in
the log. The log never holds the URL or the token: a Slack-style URL is a secret.

**Formats.** The words are the same in all four: "Croom: Room 7 has been offline for 5 minutes." and "Croom: Room 7 is back online
after 12 minutes."

| Format | Request |
|---|---|
| `json` | `POST`, `{"event": "room_offline" or "room_online", "room": …, "offlineSince": ISO time, "at": ISO time, "text": …}` |
| `ntfy` | `POST` to the topic's URL, the words as the body, `Title` (`Croom: room offline`, `Croom: room back online`), `Tags` (`warning`, `white_check_mark`) and `Priority` (`high`, `default`). The room's name is only in the body, so a name that is not ASCII needs no header encoding |
| `matrix` | `PUT {url}/{transaction id}` with `{"msgtype": "m.text", "body": …}`: the URL is the client-server API's `…/_matrix/client/v3/rooms/{room id}/send/m.room.message`, and the token a Matrix access token of a user in that room. The transaction id is the message's own, so a retry that reached the server once is not posted twice |
| `slack-compatible` | `POST`, `{"text": …}` |

## 5. Grafana and Prometheus

- `deploy/dashboard/grafana/croom-rooms.json`: rooms known, online, offline and in a meeting; rooms online over time; one row per
  room (online, last check-in, in a meeting, devices not seen, updates failed); a timeline of each room's online state. It asks
  for a Prometheus data source when imported (a `datasource` variable), and uses no plugin beyond Grafana's own panels.
- `deploy/dashboard/prometheus/scrape-croom.yml`: one scrape job with the token read from a file (`credentials_file`), every 30
  seconds.
- A Jest test holds the board and the example to the exposition: every metric they name is one `/metrics` gives.

## 6. Settings, Compose and the chart

- Compose reads the dashboard's settings from `.env` as it is (`env_file`): `.env.example` gains the five lines, commented out.
- The chart: `secrets.metricsToken`, `secrets.alertWebhookUrl` and `secrets.alertWebhookToken` (a Slack-style URL is a secret, so
  the URL goes in the Secret too), or the keys `METRICS_TOKEN`, `ALERT_WEBHOOK_URL` and `ALERT_WEBHOOK_TOKEN` in the Secret you
  name; `alerts.webhookFormat` and `alerts.offlineMinutes` as values. The three reach the pod through `secretKeyRef` with
  `optional: true`, so a Secret without them leaves both off. The chart refuses a `metricsToken` under 32 characters, and the three
  values beside `secrets.existingSecret` (they would be ignored).

## 7. Privacy

The webhook is a new destination, set by the operator: the dashboard sends it a room's name, whether it went offline or came back,
and when. Nothing else. The metrics leave only when a scraper with the token asks. README "Privacy and security, plainly" says so.

## 8. The sign-in proxy

`GET /metrics` is a fourth route without the dashboard's sign-in (beside `/health`, sign-in and enrolment). It goes behind a
sign-in proxy like everything else, and a Prometheus on the dashboard's machine scrapes `127.0.0.1:3001` around it; exempt it only
for a Prometheus elsewhere, since its token protects it. `test_dashboard_sso_guide.py` holds the guide to that.

## 9. What is verified, and how

- Jest: the exposition (names, labels, escaping, the rooms counted), the token (404 off, also beside the web app, 401 wrong or
  missing, constant-time compare, a header read in linear time, a short token refused), a redirect from the webhook not followed, the alert timing on a faked clock (debounce both ways, flapping, start, a removed room), the
  retries, and each format against a stand-in webhook (a local HTTP server).
- Once, by hand, recorded in the reference: the real backend scraped by a real Prometheus in Docker, the board imported into a real
  Grafana in Docker and each of its queries answered through Grafana's query API (its panels were not looked at: a
  headless browser could not capture them), and the alerts sent to a real ntfy server in Docker. Matrix and Slack-style webhooks are tested against the
  stand-in only. Never with a fleet of real rooms.
