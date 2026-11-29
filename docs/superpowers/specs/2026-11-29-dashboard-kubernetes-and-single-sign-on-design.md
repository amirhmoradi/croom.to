# The dashboard on Kubernetes, and behind a sign-in proxy

**Date:** 2026-11-29. **Status:** approved by the owner; built on the branch `feat/dashboard-helm-sso`.
**Builds on:** `2026-10-05-dashboard-on-a-pi-design.md` (the image and Docker Compose) and
`2026-11-29-dashboard-device-authentication-design.md` (how a room proves itself).

Two additions, both packaging and documentation. Neither changes how the dashboard behaves: no line of the backend, the web app
or the room software is touched.

## 1. Goals, non-goals

- An organisation that runs Kubernetes installs the dashboard with Helm, as a second option. Docker Compose on one machine
  (`deploy/dashboard`, `installer/install-dashboard.sh`) stays the default and is not changed.
- An admin puts the dashboard behind the organisation's identity provider with a reverse proxy, without cutting the rooms off.
- Non-goals: more than one backend replica; a published image; reading a proxy's identity headers as a sign-in; a chart for the
  room software; an operator, a subchart, or anything else to maintain beyond the chart's own templates.

## 2. The chart: `deploy/kubernetes/croom-dashboard`

| Decision | Why |
|---|---|
| A Deployment with `replicas: 1` and `strategy: Recreate`; `replicaCount` above 1 fails the render with a message | The backend keeps the rooms' connections and the waiting commands in its memory (`websocket/server.ts`). Two replicas would each know only their own rooms. `Recreate` means there are never two, at the price of a short stop at each upgrade. Not a StatefulSet: the backend has no volume and no identity of its own to keep. |
| `image.repository` and `image.tag` required | No image is published, and a made-up registry would be a lie. The README shows the build from `deploy/dashboard/Dockerfile`. |
| No secret has a default; `JWT_SECRET`, `DB_PASSWORD`, `ADMIN_PASSWORD` come from `secrets.existingSecret` (recommended) or from three values that must be given | A default secret is a known secret. Generating one in a template was rejected too: it changes at every `helm upgrade`, which would sign everyone out and lock the dashboard out of its own database. The chart refuses a `JWT_SECRET` the backend would refuse (short, or a placeholder), so the mistake shows at `helm install` and not in a crash loop. |
| An external PostgreSQL, or a bundled StatefulSet (`postgresql.enabled`, off by default) with the image Docker Compose runs | A small install should not need a database service. A third-party subchart was ruled out: it is more to track than the thirty lines it replaces. |
| `TRUST_PROXY` is 1 with the chart's Ingress, unset without, and `trustProxy` overrides; `true` is refused | The rate limits count per client address. One ingress controller is one proxy. The backend ignores `true`, and the chart says so instead of rendering a value that silently does nothing. |
| Non-root, read-only root filesystem, no capabilities, no API token | The image already runs as `node`, and the backend writes no file unless `LOG_DIR` is set, which the chart does not set. Verified by running the image that way. |
| Probes on `/health` | It is outside the rate limits, and the backend listens only after the database is upgraded, so "ready" means "upgraded". |
| An init container waits for the database's port | The backend exits when the database is not there at start; without the wait, a first install with the bundled database restarts a few times. It uses the dashboard's own image (`node -e`), so no extra image is pulled. |
| An optional CronJob for `pg_dump`, off by default, said loudly when off | The same dump, hour, file names and 14 days as `deploy/dashboard/backup.sh`. Off by default because an organisation with a database service has its own backups; the chart's notes say after every install that nothing is backed up. |
| No migration job or hook | The backend runs its own upgrade steps at start (`migrations.ts`). The README says what that means for `helm rollback`: the release goes back, the database does not. |
| `values.schema.json` with closed objects | A mistyped key (`existingsecret`) is refused instead of silently falling back to "no secret named". |
| Checks in `_helpers.tpl`, included first by every template | Helm renders templates in an order of its own; whichever comes first, the refusal is one of ours, in words. |

## 3. Single sign-on: `deploy/dashboard/single-sign-on.md`

**The rule.** Two requests skip the proxy's sign-in, by method and whole path: `POST /api/provisioning/enroll` and `GET /ws`. Only
rooms make them, a room cannot sign in, and each is already protected by a secret of the room's (the token, the device key).
Everything else, `/health` included, goes behind the sign-in. `tests/unit/docs/test_dashboard_sso_guide.py` derives the list of
routes that need no dashboard sign-in from the backend's source and fails when it grows, so the guide cannot fall behind the code.

**What it is not.** The dashboard does not read `Remote-User`, `X-Forwarded-User` or any header a proxy sets, and the guide says so:
people sign in twice. Trusting such a header was left out on purpose. It is safe only when nothing can reach the backend except
through the proxy, and the rooms' two requests are exactly that kind of way in: the backend would have to strip the header on those
paths, know the proxy's address, and map a name from the identity provider to a dashboard account and role. That is a feature with
a design of its own, not a line of configuration.

**The examples** are real files in `deploy/dashboard/sso/`, so that they can be run as they are:

- Traefik with Authelia (forward auth). The rooms are exempted by a Traefik route of their own, not by a `bypass` rule in Authelia,
  so that a room's connection does not depend on Authelia being up.
- oauth2-proxy alone in front, holding the certificate, with `skip_auth_routes` for the two requests and `api_routes` so that an API
  call without a session is a 401.

Both leave the `Authorization` header alone, because the dashboard's own sign-in travels in it. Both were run in Docker in front of
the real backend; the guide lists what that showed and what a stand-in replaced.

**What the guide had to say that nobody asked for.** A room keeps its id and key for one dashboard address (`dashboard_url` in its
state file). Moving the dashboard behind an HTTPS name therefore makes every room enrol again, and the Provisioning page offers a
re-enrolment token only for rooms from before device keys, so the room comes back as a new entry. The guide says so. Fixing it (a
**Create token** on every room's page, which the API already supports) is a change to the web app and was left for its own piece of
work.

## 4. Verification

No cluster was available. The chart was linted and rendered with Helm 3.22.1 and 4.3.2 and checked with kubeconform 0.8.0 against
the schemas of Kubernetes 1.27, 1.31, 1.34 and the development branch; the image was run in Docker under the chart's restrictions,
and the backup script in its image, with a restore. **The chart has never been installed on a real cluster**, and its README, its
notes after an install and the reference say so. The two proxy examples were run on one machine with a scripted room, a real
Chromium, a self-signed certificate and a stand-in identity provider; never in front of a real installation.
