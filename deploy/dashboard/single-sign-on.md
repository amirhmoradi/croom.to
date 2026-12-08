# Single sign-on in front of the Croom dashboard

How to put the dashboard behind your organisation's sign-in, with a reverse
proxy that does the authentication (Authelia, oauth2-proxy, Authentik, or a
cloud access proxy), without cutting the rooms off.

The short version: the proxy asks everyone to sign in **except on two
requests, which only rooms make**. Get those two wrong and every room goes
offline, or the gate has a hole.

## What this gives, and what it does not

It gives:

- **A second gate in front.** Nobody sees the dashboard's pages, its API or
  its own sign-in form without first signing in to your identity provider,
  with its second factor, its rules and its sign-in log. The dashboard's own
  sign-in is then no longer something a stranger on the network can try
  passwords against.
- **Offboarding.** An account closed at the identity provider no longer gets
  through the gate, even though the person's dashboard account still exists.
  A session the proxy already gave lasts until the proxy ends it.
- **TLS.** The proxy holds the certificate. The dashboard itself speaks plain
  HTTP; behind the proxy, sign-ins, enrolment tokens and the rooms' device
  keys no longer cross the network in clear.

It does not give:

- **One sign-in instead of two.** The dashboard does not read the identity a
  proxy passes on (`Remote-User`, `X-Forwarded-User`, `X-Forwarded-Email` and
  the like): it ignores those headers. People sign in to the proxy, then to
  the dashboard with their dashboard email and password. Accounts and roles
  (admin, operator, viewer) are still made and removed in the dashboard.
- **A gate around the rooms' two requests.** They stay open to the network, as
  they are today, and are protected by what protects them today: the
  enrolment token and the room's device key.
- **A gate around anything that does not pass through the proxy.** The
  dashboard's own ports must be closed to the network (below), or anyone can
  walk around the gate.
- **Anything for the room devices' own pages.** The table screen, the door
  sign and the TV page are served by each room device on port 8080, open on
  the local network over plain HTTP. They are a separate thing, and this does
  not protect them. (A room also serves them over HTTPS on port 8443, with a
  certificate from its own authority: that is the room's, and no proxy has a
  part in it. See "HTTPS on the room's pages" in `docs/reference.md`.)

## The two requests that skip the sign-in

A room is a machine. It cannot follow a redirect to a sign-in page, and it has
no person to type a password. These two requests, and no others, must reach
the dashboard without the proxy's sign-in:

| Request | Who sends it | What protects it instead |
|---|---|---|
| `POST /api/provisioning/enroll` | A room, once, to exchange its enrolment token for its device key | The token: 64 hex digits, made by an admin, works once and for 24 hours. A hundred refused tokens in 15 minutes from one address and the dashboard answers 429. |
| `GET /ws` (a WebSocket upgrade) | A room, for as long as it is on | The device key: the room must send it within 10 seconds of connecting, or the dashboard closes the connection. |

Match the method and the whole path, not a prefix. `/api/provisioning` also
holds the routes that make and cancel tokens, and `/api` is everything: both
must stay behind the sign-in. If your proxy can only match paths, exempt these
two exact paths: other methods on them lead nowhere in the dashboard.

Everything else goes behind the sign-in: the web app, `/api/auth`,
`/api/devices`, `/api/metrics`, the rest of `/api/provisioning`, `/health` and `/metrics`.
Nothing of Croom asks `/health` through the proxy: Docker's health
check and the installer ask it on the dashboard's own machine. Exempt
`GET /health` only if a monitor of yours must reach it from outside; it
answers a status, a version and the time.

`GET /metrics` answers only when `METRICS_TOKEN` is set, and only to a request that carries that token
(`deploy/dashboard/README.md`, "Metrics and alerts"). A Prometheus on the
dashboard's own machine scrapes `127.0.0.1:3001`, around the proxy. Exempt
`GET /metrics` only for a Prometheus elsewhere: the token then protects it
alone, as the device key protects `/ws`.

`tests/unit/docs/test_dashboard_sso_guide.py` holds this list to the
backend's routes: a new route that needs no dashboard sign-in fails the test
until this guide says on which side of the gate it belongs.

## 1. Prepare the dashboard

In `/opt/croom-dashboard/deploy/dashboard/.env` (the installer wrote it; it is
root's), with your own host name:

    BASE_URL=https://dashboard.example.com
    WS_URL=wss://dashboard.example.com
    TRUST_PROXY=1
    DASHBOARD_PORT=127.0.0.1:3001
    DASHBOARD_HTTP_PORT=127.0.0.1:8081

Apply it with `sudo docker compose up -d` in that directory.

- **`BASE_URL` and `WS_URL`** are the dashboard's address as people and rooms
  now reach it: the Provisioning page and the answer to an enrolment show
  them.
- **`TRUST_PROXY=1`** tells the backend that one proxy is in front and that
  the client's address is the one that proxy passes on. The rate limits count
  per client address. Without it, every browser and every room counts as the
  proxy's one address: they share one counter, and ten mistyped passwords by
  anyone lock the sign-in for everyone for 15 minutes. With a number that is
  too high, a client can pick the address it is counted under, behind any
  proxy that adds to the header a client sent instead of replacing it. Count the
  proxies between the clients and the dashboard that each add to
  `X-Forwarded-For`: one in both examples below, two if you put another proxy
  or a load balancer before them. Their addresses work too, as Express's
  "trust proxy" takes them; `true` is not accepted.
- **`DASHBOARD_PORT` and `DASHBOARD_HTTP_PORT`** move the dashboard's own
  two ports to this machine only (`127.0.0.1`), and off port 80. Until you do,
  `http://<address>:3001` goes on answering everyone, around the gate. The
  proxy does not use these ports: it reaches the backend on Docker's network.
- **`CORS_ORIGIN` stays unset.** The web app still comes from the same origin
  as the API, now the proxy's.

To see the address the backend counts a request under, set `LOG_LEVEL=http`
for a moment and read `sudo docker compose logs dashboard`: each request's
line starts with it. It must be the address of your browser or of the room,
not the proxy's.

## 2. Move the rooms to the new address

Each room's `dashboard.url` becomes `https://dashboard.example.com` (on its
table screen: **Settings**, then **AI & dashboard**, **Dashboard address**).
The room works out the WebSocket's address from it, `wss://…/ws`.

**A room keeps its id and key for one dashboard address.** When the address
changes, the room is no longer enrolled as far as it knows, and it needs a new
token, entered on the same page as the **Enrollment token**. On the
dashboard's Provisioning page a new token makes a new entry for the room; the
entry it had stays, offline, with its history, until you delete it. (The API
can make a token for the entry a room already has, `POST /api/provisioning/token`
with its `deviceId`, but the page offers that only for rooms from before
device keys.) So plan the move as one visit to each room: the new address and
a new token together, then restart the room software.

The room must trust the proxy's certificate. One from a public authority works
as it is. With a private authority, add its certificate to the room device's
own trust store first, or the room cannot connect.

## 3. What any proxy must do

Whatever you put in front, check it against this list.

1. **Terminate TLS**, and send plain HTTP to the backend on port 3001.
2. **Leave the two requests alone**: no sign-in, no redirect, no challenge
   page in front of them.
3. **Pass the WebSocket upgrade through** on `/ws`, and do not close it while
   it is in use. A room sends a ping every 20 seconds and a heartbeat every
   30, and the dashboard answers the pings, so an idle timeout of 60 seconds
   (nginx's default) holds; a limit on a connection's total life does not.
4. **Pass the `Authorization` header through, unchanged.** The web app sends
   the dashboard's own sign-in in it with every API call. Behind a proxy that
   replaces that header with its own (a Basic header, or the identity
   provider's token), the dashboard answers 401 to every one of them.
5. **Set `X-Forwarded-For`** to the client's address, and do not believe one a
   client sends: `TRUST_PROXY` above relies on it.

When the proxy's session ends while the dashboard is open in a browser, the
proxy answers the page's requests with 401 or a redirect, and the page stops
updating. Reload it to sign in again.

Once a browser has reached the dashboard over HTTPS, it remembers for 180 days
to use HTTPS for that host name and the names under it: the backend sends the
header that says so.

## 4. Example: Traefik with Authelia (forward auth)

Traefik holds the certificate and asks Authelia about every request before it
passes it on. The files are in `sso/traefik-authelia/`:

- `compose.yml` runs Traefik and Authelia on the dashboard's Docker network.
- `traefik-dynamic.yml` has the three routes.
- `authelia-configuration.yml` is the smallest Authelia that works: users in a
  file, a second factor for everyone.

The part that matters is the pair of routes for the dashboard's host name:

```yaml
croom-rooms:
  rule: "Host(`dashboard.example.com`) && ((Method(`POST`) && Path(`/api/provisioning/enroll`)) || (Method(`GET`) && Path(`/ws`)))"
  priority: 100
  service: croom-dashboard
croom-dashboard:
  rule: "Host(`dashboard.example.com`)"
  priority: 10
  middlewares:
    - authelia
  service: croom-dashboard
```

The rooms' route has no middleware and the higher priority; everything else
goes through `authelia`, a `forwardAuth` middleware whose `address` is
`http://authelia:9091/api/authz/forward-auth`. The rooms are exempted in
Traefik, not by a `bypass` rule in Authelia: their requests never depend on
Authelia being up. No `authResponseHeaders` are passed on, because the
dashboard reads none. In Authelia, the endpoint's `authn_strategies` is
`CookieSession` alone, so Authelia never reads the `Authorization` header,
which is the dashboard's.

To use it, in a copy of that directory on the dashboard's machine:

1. Replace `dashboard.example.com`, `auth.example.com` and `example.com` in
   the two configuration files with your names. The portal and the dashboard
   must share a parent domain: Authelia's session cookie is set for it.
2. Put the certificate for both names in `certs/dashboard.crt` and
   `certs/dashboard.key`. (Traefik can also get one from Let's Encrypt; see
   its documentation.)
3. Make the three secrets, each with `openssl rand -hex 32`, as
   `secrets/session-secret`, `secrets/storage-encryption-key` and
   `secrets/reset-password-jwt-secret`.
4. Make `data/users.yml` as Authelia's documentation describes (a password
   hash comes from `docker run --rm -it authelia/authelia:4.39.28 authelia crypto hash generate argon2`),
   or point `authentication_backend` at your LDAP directory.
5. `sudo docker compose up -d`, after step 1 of this guide: port 80 must be
   free.

`access_control` lets in everyone Authelia knows, with a second factor; add a
`subject` such as `group:it` to the rule to let in only some. With this
file's `notifier`, the code Authelia sends a person who registers a second
factor is written to `data/notification.txt` instead of being mailed: set up
`notifier.smtp` before real use.

## 5. Example: oauth2-proxy

oauth2-proxy is the only proxy here: it holds the certificate, signs people in
with any OpenID Connect provider (Microsoft Entra ID, Google, Okta, Keycloak
and others), and passes requests on. The files are in `sso/oauth2-proxy/`:
`compose.yml` and `oauth2-proxy.cfg`. The lines that matter:

```toml
upstreams = ["http://dashboard:3001"]
skip_auth_routes = ["POST=^/api/provisioning/enroll$", "GET=^/ws$"]
api_routes = ["^/api/"]
pass_basic_auth = false
pass_user_headers = false
pass_access_token = false
pass_authorization_header = false
```

`skip_auth_routes` is the rooms' two requests, each a method and a regular
expression anchored at both ends. `api_routes` makes an API call without a
session a plain 401 instead of a redirect. The four `pass_…` lines keep the
proxy's identity headers and tokens away from a dashboard that does not read
them, and two of them matter more than that: `pass_authorization_header`, or
`pass_basic_auth` together with a `basic_auth_password`, makes oauth2-proxy
replace the `Authorization` header with one of its own, and the dashboard then
answers 401 to every API call. Both were tried. Leave them off, and set no
`basic_auth_password`.

To use it, in a copy of that directory on the dashboard's machine:

1. Register a client with your provider, with the redirect address
   `https://dashboard.example.com/oauth2/callback`.
2. In `oauth2-proxy.cfg`, set `oidc_issuer_url`, `client_id`, `redirect_url`
   and `email_domains` (who may pass) to yours.
3. Put the certificate in `certs/dashboard.crt` and `certs/dashboard.key`, the
   client's secret in `secrets/client-secret` (no line break at the end), and
   32 random bytes in `secrets/cookie-secret`
   (`head -c 32 /dev/urandom > secrets/cookie-secret`). The image runs as uid
   65532: make the four files readable by it.
4. `sudo docker compose up -d`, after step 1 of this guide.

If you put oauth2-proxy behind another proxy that holds the certificate, give
oauth2-proxy `reverse_proxy = true` and a plain `http_address`, send the
rooms' two requests through the same chain, and set `TRUST_PROXY=2`. That
arrangement was not run.

## 6. Other proxies, and Kubernetes

Authentik's proxy provider, nginx with `auth_request`, Caddy with
`forward_auth`, and the cloud access proxies (Cloudflare Access, Google
Identity-Aware Proxy, Microsoft Entra application proxy) all do the same job.
None of them was tried with Croom. The list in section 3 and the two requests
are what to configure and what to check; with a cloud proxy, the two requests
need a rule that lets them through without any identity at all, and the
connection from the proxy to the dashboard must not leave another way in.

On Kubernetes (`deploy/kubernetes/croom-dashboard`), the chart makes one
Ingress for every path. Sign-in annotations on it would catch the rooms too.
Put them on the chart's Ingress and add a second Ingress of your own, without
them, for the two paths:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: croom-dashboard-rooms
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - dashboard.example.com
      secretName: dashboard-example-com-tls
  rules:
    - host: dashboard.example.com
      http:
        paths:
          - path: /api/provisioning/enroll
            pathType: Exact
            backend:
              service:
                name: croom-dashboard
                port:
                  name: http
          - path: /ws
            pathType: Exact
            backend:
              service:
                name: croom-dashboard
                port:
                  name: http
```

An Ingress matches paths, not methods; that is enough here. This manifest was
checked against the Kubernetes schemas and never applied to a cluster: how two
Ingresses for one host combine is your controller's to say.

## 7. Check it

From a computer that is not the dashboard's machine, with your host name:

    curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://dashboard.example.com/
    curl -s -w '\n%{http_code}\n' -X POST https://dashboard.example.com/api/provisioning/enroll -H 'Content-Type: application/json' -d '{"token":"x"}'
    curl -s -w '\n%{http_code}\n' https://dashboard.example.com/api/devices
    curl -s -o /dev/null -m 5 -w '%{http_code}\n' http://<the machine's address>:3001/health

1. A redirect to your sign-in (302 and its address).
2. `{"error":"Invalid or expired enrollment token"}` and 401: the dashboard
   itself answered, so a room's enrolment gets through.
3. 401 or a redirect, in the proxy's own words. If the answer is
   `{"error":"Authorization required"}`, those are the dashboard's: the
   request reached it without a sign-in, and the gate is open.
4. No answer (000): the dashboard's own port is closed to the network.

Then sign in through the proxy and to the dashboard, and look at a room: it
must be online, and **Settings**, then **Check**, then **Dashboard** on its
table screen must answer "Connected", as which device, "with this room's own
key".

## What was verified, and how

Both examples were run from the files in `sso/`, changed only as listed
further down, on one development machine in Docker: Traefik 3.8.0 with Authelia 4.39.28, and
oauth2-proxy 7.15.6, each in front of the real backend (the image built from
this repository) and a real PostgreSQL. A script played a browser and a room,
and a real Chromium then signed in through the proxy and to the dashboard.
In both set-ups:

- without a session, a page was redirected to the sign-in, and nothing but the
  two requests reached the backend: the API, the dashboard's own sign-in
  route, token making, `/health`, `GET` on the enrolment path, `POST` on
  `/ws`, and both paths with a trailing slash were stopped by the proxy (the
  backend's request log shows none of them);
- a room's enrolment and its WebSocket reached the backend with no sign-in,
  and the backend itself refused a wrong token and a wrong key;
- after the proxy's sign-in, the web app loaded, the dashboard's own sign-in
  worked, and the `Authorization` header arrived unchanged;
- a room enrolled, authenticated on the WebSocket and held it for 150 seconds
  with a room's pings and heartbeats; a command from the dashboard reached it
  and its answer came back;
- the backend, with `TRUST_PROXY=1`, logged the client's own address, also
  for a request that carried an `X-Forwarded-For` of its own invention;
- in Chromium, the proxy's sign-in led to the dashboard's own sign-in page,
  and after that the rooms' page listed the rooms and the Provisioning page
  loaded, with no API call refused.

Two things were tried to see them fail, and did: oauth2-proxy with
`pass_authorization_header = true`, and with a `basic_auth_password`. With
either, the dashboard answered 401 to every API call. Authelia, with its
default strategies or with `HeaderAuthorization` before `CookieSession`, still
let the dashboard's header pass; the example names `CookieSession` alone all
the same.

Authelia's own `validate-config` accepted `authelia-configuration.yml`
unchanged. `docker compose config` showed the two `DASHBOARD_…` settings
publishing the ports on `127.0.0.1` only, and the network's name.

What differed from a real installation, and is therefore not verified: the
room was a script that speaks the room's protocol, not a room device; the
certificate was self-signed and the clients did not check it; Authelia's rule
was `one_factor` instead of `two_factor`, so no second factor was used;
oauth2-proxy's provider was a stand-in (Dex 2.46.1), not a real identity
provider, whose address replaced `oidc_issuer_url`; the proxies' ports were
not published on the machine; the dashboard ran from the image directly, not
from its compose file, so the examples joined a test network instead of
`croom-dashboard_default`; nothing ran for longer than a few minutes. Section
6 was not run at all, and neither was the fourth check of section 7.

The configuration keys were also read in each project's documentation as it
stood on 29 November 2026: Authelia's Traefik integration, server
authorization endpoints, access control and proxy authorization pages (for
4.39), Traefik's ForwardAuth reference (3.8), and oauth2-proxy's configuration
overview and TLS pages (7.15.x).
