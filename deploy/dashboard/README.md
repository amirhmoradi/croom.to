# Croom dashboard under Docker Compose

These are the operator's notes. The step-by-step install on a Raspberry Pi is
the guide [Set up the Croom dashboard](../../docs/guides/croom-dashboard.pdf),
and how rooms and the dashboard speak is in the reference, under
[Rooms and the dashboard](../../docs/reference.md#rooms-and-the-dashboard).

What runs on the dashboard host (a Raspberry Pi of its own, or any 64-bit Docker
host): `docker-compose.yml` starts Postgres 16 and the dashboard image built
from this repo by `Dockerfile`. The dashboard serves the web app, the API and
the devices' WebSocket on port 3001; port 80 is published to the same port so
people can open it without a port number.

`installer/install-dashboard.sh` does the install and every later update:

    sudo bash installer/install-dashboard.sh --admin-email you@example.com

It writes `.env` next to the compose file on the first run (mode 600; the keys
are listed in `.env.example`), never changes it afterwards (so `--admin-email`
and `--address` count on the first run only; `--address HOST` names the machine
as the rooms will see it, when its first IPv4 address is not the one), builds and starts
the stack, and installs a nightly backup timer. The first admin comes from
`ADMIN_EMAIL` and `ADMIN_PASSWORD`; the account is created only when it does
not exist, so a password changed on the Settings page sticks.

Day to day, from `/opt/croom-dashboard/deploy/dashboard`. The settings file is
readable by root only, so every compose command below starts with `sudo`:

    sudo docker compose ps                    # both services should be Up (healthy)
    sudo docker compose logs -f dashboard     # the backend's log
    sudo bash ../../installer/install-dashboard.sh   # update: pull, rebuild, restart

Backups: `croom-dashboard-backup.timer` runs `backup.sh` nightly at 02:30 and
keeps 14 days of `croom-dashboard-YYYY-MM-DD.sql.gz` in
`/var/backups/croom-dashboard`, readable by root only. Take one right now with
`sudo systemctl start croom-dashboard-backup.service`. To copy a file off the
Pi, first make a copy you own, then `scp` that from your computer:

    sudo cp /var/backups/croom-dashboard/croom-dashboard-2026-10-05.sql.gz ~ && sudo chown "$USER" ~/croom-dashboard-2026-10-05.sql.gz

Restore one onto a running stack (it drops and recreates the tables and stops
at the first error):

    sudo docker compose stop dashboard
    sudo gunzip -c /var/backups/croom-dashboard/croom-dashboard-2026-10-05.sql.gz | sudo docker compose exec -T db psql -v ON_ERROR_STOP=1 -U croom -d croom
    sudo docker compose start dashboard

Forgotten admin password: delete the user, and the next start recreates it from
`.env`:

    sudo docker compose exec db psql -U croom -d croom -c "DELETE FROM users WHERE email = 'you@example.com';"
    sudo docker compose restart dashboard

Signing secret: the backend does not start unless `JWT_SECRET` in `.env` is a
real secret, 32 characters or more and not the placeholder from
`.env.example`: every sign-in is signed with it, so whoever knows it is an
admin. The installer writes 64 random hex digits on the first run, so an
installed dashboard needs nothing done. If you wrote `.env` by hand and
`sudo docker compose logs dashboard` shows `JWT_SECRET is not set` (or
`is still a placeholder`, or `is shorter than 32 characters`), put the output
of `openssl rand -hex 32` there and apply it with `sudo docker compose up -d`;
everyone then signs in again.

Rate limits: the backend counts requests per client address, in memory. One
address gets 600 requests a minute to the API and 600 to the web app, ten
refused sign-ins (and ten refused changes of password) in 15 minutes, and a
hundred refused enrolment tokens in 15 minutes; past that it answers 429 until
the time is up. Sign-ins and enrolments that succeed are not counted, and the
devices' WebSocket and `/health` are outside the limits. The address is the
one the connection comes from as the backend sees it, and clients that arrive
under one address share its counts, which is why the limits sit far above
normal use. If you put a reverse proxy in front, add `TRUST_PROXY=1` (the
number of proxies, or their addresses as Express's "trust proxy" takes them)
to `.env` and apply it with `sudo docker compose up -d`; without it every
client counts as the proxy's one address.

Single sign-on: to put your organisation's sign-in in front of the dashboard
with a reverse proxy, read `single-sign-on.md` in this directory first. Two
requests, which only rooms make, must skip that sign-in
(`POST /api/provisioning/enroll` and `GET /ws`), and the dashboard keeps its
own sign-in behind it. `sso/` has two worked examples.

Kubernetes: `deploy/kubernetes/croom-dashboard` is a Helm chart for the same
image, for an organisation that already runs a cluster. It has been rendered
and checked against the Kubernetes schemas, and never installed on a real
cluster. This directory, under Docker Compose, stays the default.

Metrics and alerts: both are off until you set them in `.env` and apply it
with `sudo docker compose up -d`. `METRICS_TOKEN` (32 characters or more:
`openssl rand -hex 32`) turns on `GET /metrics` for a Prometheus of yours: rooms
known and online, and for each room whether it is online, the seconds since its
last check-in, whether it is in a meeting, and its table screens and door signs
that are not seen or whose update failed, by the room's name and id. The
dashboard has one port, so that token is the only guard of `/metrics`: a
request without it gets 401, and without `METRICS_TOKEN` the route answers 404.
It has a rate limit of its own, 600 requests a minute. `prometheus/scrape-croom.yml`
is the scrape job, with the token read from a file, and `grafana/croom-rooms.json`
a board to import in Grafana (**Dashboards**, **New**, **Import**), which asks
for your Prometheus data source. `ALERT_WEBHOOK_URL` turns on a message when a
room has been offline for `ALERT_OFFLINE_MINUTES` (5 unless set) and another
when it has been back for a minute; a room away for less sends nothing.
`ALERT_WEBHOOK_FORMAT` is `json` (the default), `ntfy`, `matrix` or
`slack-compatible` (the `{"text": ...}` body of Slack-style incoming webhooks),
and `ALERT_WEBHOOK_TOKEN`, when set, is sent as a bearer token (an ntfy access
token; a Matrix access token, which `matrix` requires, with the URL of the
room's `/_matrix/client/v3/rooms/<room id>/send/m.room.message`). A message is
tried four times over about six minutes when the webhook cannot be reached or
answers 429 or 5xx. The webhook is sent a room's name and whether it went
offline or came back, and when, nothing else. A setting that cannot work (a
format the dashboard does not know, minutes outside 1 to 1440) stops the
dashboard at start with a line in `sudo docker compose logs dashboard` that
says which. Which rooms were reported offline is kept in memory: after a
restart of the dashboard a room that was away is announced when it comes
back, even if its going was reported before the restart.

Other websites: a page from another origin cannot read the API from a browser.
The web app comes from the backend's own origin and needs nothing set. Only if
a page of yours on another origin must call the API, list its origin in `.env`
as `CORS_ORIGIN=https://admin.example.com` (several separated by commas; `*`
is not accepted) and apply it the same way.

Rooms and their keys: a token from the Provisioning page is shown once, works
once, and for 24 hours; the database keeps only its SHA-256. The room that
sends it gets its own device key in return, which the room keeps in
`dashboard-state.json` in its data directory (mode 600) and the database keeps
as a SHA-256. On the WebSocket a room has 10 seconds to prove itself with that
key or the connection is closed, and everything it then sends is recorded for
that room only, whatever device a message names. From a room's page on the
dashboard an admin or an operator can read the room's status and set its name
and location: both wait up to 10 seconds for the room's own answer, and say so
when none comes. The dashboard cannot reboot or update a room, or run a
command on it.

Table screens and door signs: they do not connect to the dashboard, and need
nothing set up here. Each room tells the dashboard of its own, and a room's
page lists them under **Devices**: kind, name, whether it is checking in or
when it was last seen, its version, an update under way or failed, and what it
says it cannot do. The overview counts them for each room and marks a device
that is not seen (it has joined and has not checked in with its room for 5
minutes), an update that failed and a device waiting to join. The list is as
the room last reported it: a room sends it when it connects, when it changes
and every 5 minutes, and for a room that is offline the page says when that
was. It holds no token, address, network name or password. It is read-only:
allow, update, restart or forget a device on the room's table screen, under
**Settings**, then **Software**. "This room does not report its devices yet"
means the room's software is from before it did (update it, **Settings**, then
**Software**), or its room page is off. Nothing of this has been run with a
real table Pi or door sign yet.

Upgrading a dashboard from before device keys: the dashboard and the rooms can
be updated in either order, because an updated room that has no key yet goes
on reporting to a dashboard from before keys as it always did. Once the
dashboard is updated, users, rooms and their history are kept, and a token
that was still waiting keeps working until 24 hours after it was made. Every
room that was already enrolled must enrol again, once, and its software must
be updated before it can (**Settings**, then **Software**): until it has, the
dashboard shows it offline, and the room's log (and **Settings**, then
**Check**, then **Dashboard** on its table screen) says what the dashboard
answered it, which is to enrol again. On the dashboard's Provisioning page,
under **Rooms that must enrol again**, press **Create token** for the room; on
the room's table screen enter it under **Settings**, then **AI & dashboard**,
as the **Enrollment token**, save, and restart the room software. The room
keeps its place on the dashboard, with its history.

Database upgrades: at every start the backend first brings the tables of an
older dashboard up to date, then creates the tables that are missing. The
steps are in `src/croom-dashboard/backend/src/migrations.ts`; each looks at
the tables as they are, changes only what is missing, and deletes no row, so a
database restored from an older backup is upgraded the same way at the next
start. Nothing here holds a real secret; `.env` is gitignored.
