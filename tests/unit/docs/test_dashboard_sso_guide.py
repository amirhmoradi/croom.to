"""
The guide to single sign-on in front of the dashboard (deploy/dashboard/single-sign-on.md) and its two worked examples, held to the
code. The guide turns on one list: the requests that must skip a proxy's sign-in, because only rooms make them. That list is derived
here from the backend's own routes and from the room's client, so a new route that needs no dashboard sign-in fails this test until the
guide says on which side of the gate it belongs.
"""

import re
import shutil
import subprocess
import tomllib
from pathlib import Path

import pytest
import yaml

from croom.dashboard import client as room
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
DASHBOARD = REPO / "deploy" / "dashboard"
SSO = DASHBOARD / "sso"
BACKEND = REPO / "src" / "croom-dashboard" / "backend" / "src"
FRONTEND = REPO / "src" / "croom-dashboard" / "frontend" / "src"

GUIDE_TEXT = (DASHBOARD / "single-sign-on.md").read_text(encoding="utf-8")


def flat(text: str) -> str:
    return " ".join(text.split())


GUIDE = flat(GUIDE_TEXT)
REFERENCE = flat((REPO / "docs" / "reference.md").read_text(encoding="utf-8"))
NOTES = flat((DASHBOARD / "README.md").read_text(encoding="utf-8"))
APP = (BACKEND / "app.ts").read_text(encoding="utf-8")
ROUTERS = {"authRouter": "auth.ts", "createProvisioningRouter": "provisioning.ts", "createDeviceRouter": "devices.ts", "metricsRouter": "metrics.ts"}

# What a room sends, and nothing else of the dashboard's: the list the guide exempts
ROOM_REQUESTS = {("POST", room.ENROLL_PATH), ("GET", room.WEBSOCKET_PATH)}


def routes():
    """Every HTTP route of the backend as (method, path, needs the dashboard's sign-in), read from app.ts and the routers it mounts."""
    found = [("GET", path, False) for path in re.findall(r"app\.get\('([^']+)'", APP)]
    mounts = re.findall(r"app\.use\('(/api/[\w/-]+)',\s*(authMiddleware,\s*)?(\w+)", APP)
    assert {name for _, _, name in mounts} == set(ROUTERS), mounts        # a new router is to be read here too
    for prefix, guarded, name in mounts:
        source = (BACKEND / "routes" / ROUTERS[name]).read_text(encoding="utf-8")
        handlers = re.findall(r"\w*Router\.(get|post|put|patch|delete)\(\s*'([^']+)'(.*?)async \(", source, re.S)
        assert handlers, name
        for method, path, middleware in handlers:
            found.append((method.upper(), (prefix + path).rstrip("/"), bool(guarded) or "authMiddleware" in middleware))
    return found


def open_routes():
    return {(method, path) for method, path, signed_in in routes() if not signed_in}


def exempted_in_the_guide():
    """The rows of the guide's table: `METHOD /path` in the first cell."""
    section = GUIDE_TEXT[GUIDE_TEXT.index("## The two requests that skip the sign-in"):GUIDE_TEXT.index("## 1. Prepare the dashboard")]
    return set(re.findall(r"^\| `(GET|POST|PUT|PATCH|DELETE) (/[^` ]*)`", section, re.M))


def test_the_requests_that_skip_the_sign_in_are_the_rooms_and_no_others():
    assert exempted_in_the_guide() == ROOM_REQUESTS == {("POST", "/api/provisioning/enroll"), ("GET", "/ws")}
    # the room's client makes those two requests of the dashboard, and no third
    client = (REPO / "src" / "croom" / "dashboard" / "client.py").read_text(encoding="utf-8")
    assert re.findall(r"self\._session\.(\w+)\(", client) == ["close", "post", "ws_connect"]
    assert 'url = f"{self._url}{ENROLL_PATH}"' in client and "ws_url = websocket_url(self._url)" in client
    # the WebSocket is where the backend listens for it, and the enrolment route is the one that asks for no dashboard sign-in
    assert "path: '/ws'," in (BACKEND / "websocket" / "server.ts").read_text(encoding="utf-8")
    assert ("POST", room.ENROLL_PATH) in open_routes()


def test_every_route_without_a_dashboard_sign_in_has_its_side_of_the_gate_in_the_guide():
    # Four routes ask for no dashboard sign-in. A fifth appearing here means the guide must place it: exempt (a room's) or behind.
    assert open_routes() == {("GET", "/health"), ("GET", "/metrics"), ("POST", "/api/auth/login"), ("POST", "/api/provisioning/enroll")}
    assert len(routes()) >= 15                                              # the parser still sees the routers
    behind = open_routes() - ROOM_REQUESTS
    assert behind == {("GET", "/health"), ("GET", "/metrics"), ("POST", "/api/auth/login")}
    assert ("Everything else goes behind the sign-in: the web app, `/api/auth`, `/api/devices`, `/api/metrics`, the rest of `/api/provisioning`, "
            "`/health` and `/metrics`.") in GUIDE
    # /metrics has a token of its own; a Prometheus on the dashboard's machine goes around the proxy, as Docker's check does
    assert "`GET /metrics` answers only when `METRICS_TOKEN` is set, and only to a request that carries that token" in GUIDE
    assert "app.get('/metrics', generalLimiter(), prometheus)" in APP
    assert "sameToken(given, token)" in (BACKEND / "services" / "prometheus.ts").read_text(encoding="utf-8")
    for prefix in re.findall(r"app\.use\('(/api/[\w/-]+)'", APP):                # each mounted prefix is named in that sentence
        assert f"`{prefix}`" in GUIDE, prefix
    assert "Nothing of Croom asks `/health` through the proxy" in GUIDE
    # true of the two things that do ask it: Docker's check inside the container, and the installer on the machine itself
    compose = yaml.safe_load((DASHBOARD / "docker-compose.yml").read_text(encoding="utf-8"))
    assert "http://127.0.0.1:3001/health" in compose["services"]["dashboard"]["healthcheck"]["test"][-1]
    assert "curl -fs http://127.0.0.1:3001/health" in (REPO / "installer" / "install-dashboard.sh").read_text(encoding="utf-8")
    assert "Match the method and the whole path, not a prefix." in GUIDE
    # "the rest of /api/provisioning" is behind the dashboard's own sign-in as well
    provisioning = {(method, path) for method, path, signed_in in routes() if path.startswith("/api/provisioning") and signed_in}
    assert provisioning == {("POST", "/api/provisioning/token"), ("GET", "/api/provisioning/pending"), ("DELETE", "/api/provisioning/token/:deviceId")}


def test_what_protects_the_two_requests_is_the_backends_own_numbers():
    provisioning = (BACKEND / "routes" / "provisioning.ts").read_text(encoding="utf-8")
    limits = (BACKEND / "middleware" / "rateLimit.ts").read_text(encoding="utf-8")
    server = (BACKEND / "websocket" / "server.ts").read_text(encoding="utf-8")
    assert "export const DEFAULT_TOKEN_HOURS = 24;" in provisioning and "provisioningRouter.post('/enroll', enrollLimiter," in provisioning
    assert "export const ENROLMENT_ATTEMPTS = 100;" in limits and "export const ATTEMPT_WINDOW_MINUTES = 15;" in limits
    assert "export const PASSWORD_ATTEMPTS = 10;" in limits
    assert "export const AUTH_TIMEOUT_MS = 10_000;" in server
    assert "works once and for 24 hours. A hundred refused tokens in 15 minutes from one address and the dashboard answers 429." in GUIDE
    assert "the room must send it within 10 seconds of connecting, or the dashboard closes the connection" in GUIDE
    assert "ten mistyped passwords by anyone lock the sign-in for everyone for 15 minutes" in GUIDE
    # the pings and heartbeats that keep the WebSocket in use are the room client's
    client = (REPO / "src" / "croom" / "dashboard" / "client.py").read_text(encoding="utf-8")
    assert "ws_connect(ws_url, heartbeat=20)" in client
    assert "heartbeat_interval_seconds: int = 30" in (REPO / "src" / "croom" / "core" / "config.py").read_text(encoding="utf-8")
    assert "A room sends a ping every 20 seconds and a heartbeat every 30" in GUIDE


def test_the_guide_says_what_the_gate_is_not():
    # The dashboard does not read a proxy's identity headers: nothing in the backend names one. If that changes, so must the guide.
    backend = "".join(path.read_text(encoding="utf-8") for path in BACKEND.rglob("*.ts") if "__tests__" not in path.parts).lower()
    for header in ("remote-user", "remote-email", "remote-groups", "x-forwarded-user", "x-forwarded-email", "x-forwarded-preferred-username", "x-auth-request"):
        assert header not in backend, header
    assert "The dashboard does not read the identity a proxy passes on (`Remote-User`, `X-Forwarded-User`, `X-Forwarded-Email` and the like): it ignores those headers." in GUIDE
    assert "People sign in to the proxy, then to the dashboard with their dashboard email and password." in GUIDE
    assert "role: 'admin' | 'operator' | 'viewer';" in (BACKEND / "models" / "index.ts").read_text(encoding="utf-8")
    assert "Accounts and roles (admin, operator, viewer) are still made and removed in the dashboard." in GUIDE
    # its own sign-in travels in the Authorization header, which is why a proxy must leave that header alone
    assert "config.headers.Authorization = `Bearer ${state.token}`;" in (FRONTEND / "services" / "api.ts").read_text(encoding="utf-8")
    assert "const header = req.headers.authorization ?? '';" in (BACKEND / "middleware" / "auth.ts").read_text(encoding="utf-8")
    assert "**Pass the `Authorization` header through, unchanged.**" in GUIDE
    # the room devices' own pages are another thing, and the security notes say the same of them
    assert "served by each room device on port 8080, open on the local network over plain HTTP" in GUIDE and "this does not protect them" in GUIDE
    assert "Anyone who can reach the room device on port 8080" in flat((REPO / "SECURITY.md").read_text(encoding="utf-8"))


def test_the_dashboards_settings_in_the_guide_are_ones_it_has():
    block = re.search(r"    BASE_URL=.*?\n\n", GUIDE_TEXT, re.S).group(0)
    settings = dict(line.strip().split("=", 1) for line in block.strip().splitlines())
    assert settings == {"BASE_URL": "https://dashboard.example.com", "WS_URL": "wss://dashboard.example.com", "TRUST_PROXY": "1",
                        "DASHBOARD_PORT": "127.0.0.1:3001", "DASHBOARD_HTTP_PORT": "127.0.0.1:8081"}
    backend = "".join(path.read_text(encoding="utf-8") for path in BACKEND.rglob("*.ts") if "__tests__" not in path.parts)
    for name in ("BASE_URL", "WS_URL", "TRUST_PROXY", "CORS_ORIGIN", "LOG_LEVEL"):
        assert f"env.{name}" in backend, name
    compose = (DASHBOARD / "docker-compose.yml").read_text(encoding="utf-8")
    assert '"${DASHBOARD_PORT:-3001}:3001"' in compose and '"${DASHBOARD_HTTP_PORT:-80}:3001"' in compose
    assert "if (!value || value === 'true' || value === 'false') return false;" in (BACKEND / "security.ts").read_text(encoding="utf-8")
    assert "`true` is not accepted" in GUIDE and "**`CORS_ORIGIN` stays unset.**" in GUIDE
    assert "they share one counter" in GUIDE and "a client can pick the address it is counted under" in GUIDE
    # LOG_LEVEL=http shows the address a request is counted under: the access log is written at that level, with the address first
    assert "morgan('combined', { stream: { write: (msg) => logger.http(msg.trim()) } })" in APP
    assert "set `LOG_LEVEL=http` for a moment" in GUIDE


@pytest.mark.skipif(shutil.which("docker") is None, reason="docker not installed")
def test_the_two_port_settings_close_the_dashboards_ports_to_the_network(tmp_path):
    if subprocess.run(["docker", "compose", "version"], capture_output=True).returncode != 0:
        pytest.skip("docker compose plugin not installed")
    # A copy in tmp_path with the guide's settings beside it: the real .env never exists in the repo, and nothing is started.
    shutil.copy(DASHBOARD / "docker-compose.yml", tmp_path / "docker-compose.yml")
    (tmp_path / ".env").write_text("DB_NAME=croom\nDB_USER=croom\nDB_PASSWORD=x\nJWT_SECRET=y\nADMIN_EMAIL=a@b.c\nADMIN_PASSWORD=z\nLOG_LEVEL=info\n"
                                   "BASE_URL=https://dashboard.example.com\nWS_URL=wss://dashboard.example.com\nTRUST_PROXY=1\n"
                                   "DASHBOARD_PORT=127.0.0.1:3001\nDASHBOARD_HTTP_PORT=127.0.0.1:8081\n")
    result = subprocess.run(["docker", "compose", "-f", str(tmp_path / "docker-compose.yml"), "config"], capture_output=True, text=True, cwd=tmp_path)
    assert result.returncode == 0, result.stderr
    resolved = yaml.safe_load(result.stdout)
    ports = resolved["services"]["dashboard"]["ports"]
    assert [(port["host_ip"], str(port["published"]), port["target"]) for port in ports] == [("127.0.0.1", "3001", 3001), ("127.0.0.1", "8081", 3001)]
    assert resolved["services"]["dashboard"]["environment"]["TRUST_PROXY"] == "1"
    assert resolved["networks"]["default"]["name"] == "croom-dashboard_default"      # the network the examples join


def test_a_room_enrols_again_when_the_dashboards_address_changes():
    client = (REPO / "src" / "croom" / "dashboard" / "client.py").read_text(encoding="utf-8")
    assert 'state.get("dashboard_url") != self._url' in client             # the id and key are kept for one address
    assert "**A room keeps its id and key for one dashboard address.**" in GUIDE
    assert BY_PATH["dashboard.url"].label == "Dashboard address" and BY_PATH["dashboard.enrollment_token"].label == "Enrollment token"
    assert "**Settings**, then **AI & dashboard**, **Dashboard address**" in GUIDE and "as the **Enrollment token**" in GUIDE
    assert room.websocket_url("https://dashboard.example.com") == "wss://dashboard.example.com/ws"
    checks = (REPO / "src" / "croom" / "settings" / "checks.py").read_text(encoding="utf-8")
    assert """print(f"Connected{when}, as device {status['device_id']}, with this room's own key.", file=out)""" in checks
    assert """must answer "Connected", as which device, "with this room's own key".""" in GUIDE
    # the page offers a token for a room's own entry only to rooms from before device keys; the API takes any deviceId
    page = (FRONTEND / "pages" / "Provisioning.tsx").read_text(encoding="utf-8")
    assert page.count("createTokenFor.mutate(") == 1 and "needEnrolment.map(" in page
    assert "`POST /api/provisioning/token` with its `deviceId`, but the page offers that only for rooms from before device keys" in GUIDE


# --- the two worked examples --------------------------------------------------------------------------------------------------


def compose_of_the_dashboard():
    return yaml.safe_load((DASHBOARD / "docker-compose.yml").read_text(encoding="utf-8"))


@pytest.mark.parametrize("example", ["traefik-authelia", "oauth2-proxy"])
def test_each_example_joins_the_dashboards_network_and_holds_no_secret(example):
    compose = yaml.safe_load((SSO / example / "compose.yml").read_text(encoding="utf-8"))
    assert compose["networks"] == {"dashboard": {"name": f"{compose_of_the_dashboard()['name']}_default", "external": True}}
    for name, service in compose["services"].items():
        assert service["networks"] == ["dashboard"] and service["restart"] == "unless-stopped", name
        assert re.fullmatch(r"[\w./-]+:v?\d+\.\d+\.\d+", service["image"]), service["image"]      # a pinned version, the one that was run
        assert f"{service['image'].rsplit(':', 1)[1].lstrip('v')}" in GUIDE, service["image"]
        for value in (service.get("environment") or {}).values():
            assert str(value).startswith("/secrets/"), value                                       # a file's name, never a secret
    for path in (SSO / example).iterdir():
        assert path.is_file(), path                                                                # no certs/, secrets/ or data/ in the repository
    for ignored in ("certs/dashboard.key", "secrets/x", "data/users.yml"):
        assert subprocess.run(["git", "check-ignore", "-q", f"deploy/dashboard/sso/{example}/{ignored}"], cwd=REPO).returncode == 0, ignored


def test_traefik_sends_the_rooms_past_authelia_and_everything_else_through_it():
    dynamic = yaml.safe_load((SSO / "traefik-authelia" / "traefik-dynamic.yml").read_text(encoding="utf-8"))
    routers = dynamic["http"]["routers"]
    rooms, everything = routers["croom-rooms"], routers["croom-dashboard"]
    assert set(re.findall(r"Method\(`(\w+)`\) && Path\(`([^`]+)`\)", rooms["rule"])) == ROOM_REQUESTS
    assert rooms["rule"].startswith("Host(`dashboard.example.com`) && (") and "PathPrefix" not in rooms["rule"]
    assert "middlewares" not in rooms and rooms["service"] == "croom-dashboard"
    assert everything["rule"] == "Host(`dashboard.example.com`)" and everything["middlewares"] == ["authelia"]
    assert rooms["priority"] > everything["priority"]
    middleware = dynamic["http"]["middlewares"]["authelia"]["forwardAuth"]
    assert middleware == {"address": "http://authelia:9091/api/authz/forward-auth"}             # no identity header is passed on
    # the backend, by the name and the port Docker Compose gives it
    assert dynamic["http"]["services"]["croom-dashboard"]["loadBalancer"]["servers"] == [{"url": "http://dashboard:3001"}]
    assert "dashboard" in compose_of_the_dashboard()["services"] and compose_of_the_dashboard()["services"]["dashboard"]["environment"]["PORT"] == "3001"
    # the guide quotes the two routes as the file has them
    assert rooms["rule"] in GUIDE_TEXT and "`http://authelia:9091/api/authz/forward-auth`" in GUIDE
    compose = yaml.safe_load((SSO / "traefik-authelia" / "compose.yml").read_text(encoding="utf-8"))
    assert compose["services"]["traefik"]["ports"] == ["80:80", "443:443"]
    assert "/var/run/docker.sock" not in (SSO / "traefik-authelia" / "compose.yml").read_text(encoding="utf-8")


def test_authelia_reads_its_cookie_and_never_the_dashboards_header():
    config = yaml.safe_load((SSO / "traefik-authelia" / "authelia-configuration.yml").read_text(encoding="utf-8"))
    endpoint = config["server"]["endpoints"]["authz"]["forward-auth"]
    assert endpoint == {"implementation": "ForwardAuth", "authn_strategies": [{"name": "CookieSession"}]}
    assert config["access_control"]["default_policy"] == "deny"
    assert config["access_control"]["rules"] == [{"domain": "dashboard.example.com", "policy": "two_factor"}]      # the rooms are Traefik's to exempt
    assert config["session"]["cookies"] == [{"domain": "example.com", "authelia_url": "https://auth.example.com",
                                             "default_redirection_url": "https://dashboard.example.com"}]
    text = (SSO / "traefik-authelia" / "authelia-configuration.yml").read_text(encoding="utf-8")
    for secret in ("jwt_secret", "encryption_key", "secret:"):
        assert secret not in text, secret                                   # the three secrets come from files
    assert "the endpoint's `authn_strategies` is `CookieSession` alone" in GUIDE


def test_oauth2_proxy_lets_the_rooms_through_and_leaves_the_authorization_header_alone():
    config = tomllib.loads((SSO / "oauth2-proxy" / "oauth2-proxy.cfg").read_text(encoding="utf-8"))
    assert config["skip_auth_routes"] == ["POST=^/api/provisioning/enroll$", "GET=^/ws$"]
    exempt = {tuple(route.split("=", 1)) for route in config["skip_auth_routes"]}
    assert {(method, pattern.strip("^$")) for method, pattern in exempt} == ROOM_REQUESTS
    for method, pattern in exempt:                                         # each matches its path whole, and nothing near it
        path = dict(ROOM_REQUESTS)[method]
        assert re.search(pattern, path)
        for near in (path + "/", path + "x", "/x" + path, path.rsplit("/", 1)[0] or "/", "/api/provisioning/token", "/api/devices", "/health"):
            assert not re.search(pattern, near), (pattern, near)
    assert config["api_routes"] == ["^/api/"] and config["upstreams"] == ["http://dashboard:3001"]
    for switch in ("pass_basic_auth", "pass_user_headers", "pass_access_token", "pass_authorization_header", "reverse_proxy"):
        assert config[switch] is False, switch
    for never in ("basic_auth_password", "set_authorization_header", "skip_jwt_bearer_tokens", "skip_auth_regex", "trusted_ips",
                  "client_secret", "cookie_secret"):
        assert never not in config, never
    assert config["client_secret_file"] == "/secrets/client-secret" and config["cookie_secret_file"] == "/secrets/cookie-secret"
    assert config["cookie_secure"] is True and config["redirect_url"] == "https://dashboard.example.com/oauth2/callback"
    # the guide quotes the lines that matter as the file has them
    quoted = re.search(r"```toml\n(.*?)```", GUIDE_TEXT, re.S).group(1)
    assert tomllib.loads(quoted).items() <= config.items()
    for line in quoted.strip().splitlines():
        assert line in (SSO / "oauth2-proxy" / "oauth2-proxy.cfg").read_text(encoding="utf-8"), line
    assert "`pass_authorization_header`, or `pass_basic_auth` together with a `basic_auth_password`" in GUIDE
    compose = yaml.safe_load((SSO / "oauth2-proxy" / "compose.yml").read_text(encoding="utf-8"))
    assert compose["services"]["oauth2-proxy"]["ports"] == ["443:443"] and config["https_address"] == "0.0.0.0:443"


def test_the_second_ingress_for_kubernetes_is_the_two_paths_on_the_charts_service():
    manifest = yaml.safe_load(re.search(r"```yaml\n(apiVersion: networking\.k8s\.io/v1\nkind: Ingress\n.*?)```", GUIDE_TEXT, re.S).group(1))
    paths = manifest["spec"]["rules"][0]["http"]["paths"]
    assert {item["path"] for item in paths} == {path for _, path in ROOM_REQUESTS}
    for item in paths:
        assert item["pathType"] == "Exact"
        assert item["backend"] == {"service": {"name": "croom-dashboard", "port": {"name": "http"}}}
    service = (REPO / "deploy" / "kubernetes" / "croom-dashboard" / "templates" / "service.yaml").read_text(encoding="utf-8")
    assert "- name: http" in service
    assert "never applied to a cluster" in GUIDE


def test_the_guide_says_what_was_run_and_what_was_not():
    assert "Both examples were run from the files in `sso/`, changed only as listed further down, on one development machine in Docker" in GUIDE
    for stand_in in ("the room was a script that speaks the room's protocol, not a room device", "the certificate was self-signed",
                     "Authelia's rule was `one_factor` instead of `two_factor`", "oauth2-proxy's provider was a stand-in",
                     "joined a test network instead of `croom-dashboard_default`", "Section 6 was not run at all"):
        assert stand_in in GUIDE, stand_in
    assert "None of them was tried with Croom." in GUIDE
    assert "That arrangement was not run." in GUIDE


def test_the_reference_and_the_operators_notes_lead_to_the_guide():
    assert "### Single sign-on in front of the dashboard" in (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
    assert "[deploy/dashboard/single-sign-on.md](../deploy/dashboard/single-sign-on.md)" in REFERENCE
    assert "**Two requests skip the sign-in, and nothing else does:** `POST /api/provisioning/enroll` and `GET /ws`." in REFERENCE
    assert "The dashboard does not read the identity a proxy passes on: people sign in to the proxy, then to the dashboard itself." in REFERENCE
    assert "**The room devices' own pages on port 8080 are a separate thing**, and this does not protect them." in REFERENCE
    assert "Two requests, which only rooms make, must skip that sign-in (`POST /api/provisioning/enroll` and `GET /ws`)" in NOTES
    assert "read `single-sign-on.md` in this directory first" in NOTES
    assert "docs/superpowers/specs/2026-11-29-dashboard-kubernetes-and-single-sign-on-design.md" in REFERENCE
    spec = flat((REPO / "docs" / "superpowers" / "specs" / "2026-11-29-dashboard-kubernetes-and-single-sign-on-design.md").read_text(encoding="utf-8"))
    assert "`POST /api/provisioning/enroll` and `GET /ws`" in spec and "people sign in twice" in spec
    assert "](deploy/dashboard/single-sign-on.md)" in (REPO / "README.md").read_text(encoding="utf-8")


def test_the_reference_and_the_notes_say_the_chart_was_never_installed():
    assert "### The dashboard on Kubernetes" in (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
    assert "**The chart has been rendered and checked against the Kubernetes schemas; it has never been installed on a real cluster.**" in REFERENCE
    assert "[README](../deploy/kubernetes/croom-dashboard/README.md)" in REFERENCE
    assert "`replicaCount` above 1 is refused with a message, and the Deployment's strategy is `Recreate`" in REFERENCE
    assert "the chart never makes one up" in REFERENCE and "`helm rollback` does not roll the database back" in REFERENCE
    assert "It has been rendered and checked against the Kubernetes schemas, and never installed on a real cluster." in NOTES
    assert "never yet installed on a real cluster" in (REPO / "README.md").read_text(encoding="utf-8")
    assert "it has never been installed on a real cluster." in REFERENCE.split("## Implementation notes")[1]      # among the known limits too
    assert (REPO / "deploy" / "kubernetes" / "croom-dashboard" / "README.md").is_file()
