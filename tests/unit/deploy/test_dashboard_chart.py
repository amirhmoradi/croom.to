"""
The Helm chart for the dashboard (deploy/kubernetes/croom-dashboard), held to the code it runs: the environment variables it sets are
ones the backend reads, the port and the health path are the backend's, one replica is the rule, and no secret has a default.
The first half needs no Helm. The second renders the chart and looks at what comes out; it is skipped when `helm` is not on the PATH.
The chart has never been installed on a real cluster, and its README says so.
"""

import json
import os
import re
import shutil
import socket
import subprocess
import threading
import time
from pathlib import Path

import pytest
import yaml

from croom.dashboard import client as room

REPO = Path(__file__).resolve().parents[3]
CHART = REPO / "deploy" / "kubernetes" / "croom-dashboard"
TEMPLATES = CHART / "templates"
COMPOSE = REPO / "deploy" / "dashboard"
BACKEND = REPO / "src" / "croom-dashboard" / "backend"
HELM = shutil.which("helm")
VALUE_SETS = ("external-database", "bundled-database", "ingress")
SECRET_KEYS = ("JWT_SECRET", "DB_PASSWORD", "ADMIN_PASSWORD")
# Keys the Secret may hold, each turning on something that is off without it: /metrics and the alerts
OPTIONAL_SECRET_KEYS = ("METRICS_TOKEN", "ALERT_WEBHOOK_URL", "ALERT_WEBHOOK_TOKEN")


def flat(path: Path) -> str:
    return " ".join(path.read_text(encoding="utf-8").split())


def values():
    return yaml.safe_load((CHART / "values.yaml").read_text(encoding="utf-8"))


def template(name: str) -> str:
    return (TEMPLATES / name).read_text(encoding="utf-8")


def backend_sources():
    return [path for path in (BACKEND / "src").rglob("*.ts") if "__tests__" not in path.parts]


def backend_env_names():
    """Every environment variable the backend reads, from its own source."""
    names = set()
    for path in backend_sources():
        names |= set(re.findall(r"\benv\.([A-Z][A-Z0-9_]*)", path.read_text(encoding="utf-8")))
    return names


README = flat(CHART / "README.md")
HELPERS = template("_helpers.tpl")
DEPLOYMENT = template("deployment.yaml")


# --- without Helm -----------------------------------------------------------------------------------------------------------------


def test_the_chart_is_named_and_versioned_after_the_backend():
    chart = yaml.safe_load((CHART / "Chart.yaml").read_text(encoding="utf-8"))
    assert chart["apiVersion"] == "v2" and chart["name"] == "croom-dashboard" and chart["type"] == "application"
    assert chart["appVersion"] == json.loads((BACKEND / "package.json").read_text(encoding="utf-8"))["version"]
    assert "never yet installed on a real cluster" in " ".join(chart["description"].split())
    assert "dependencies" not in chart                     # no third-party subchart


def test_every_variable_the_chart_sets_is_one_the_backend_reads():
    backend = backend_env_names()
    chart = set(re.findall(r"- name: ([A-Z][A-Z0-9_]*)", DEPLOYMENT))
    assert chart <= backend, chart - backend
    # all of them but LOG_DIR, which would make the backend write log files on a read-only filesystem
    assert backend - chart == {"LOG_DIR"}
    assert "`LOG_DIR`, which would make it write log files, is deliberately not set" in README


def test_the_chart_sets_what_docker_compose_sets():
    compose = yaml.safe_load((COMPOSE / "docker-compose.yml").read_text(encoding="utf-8"))["services"]["dashboard"]["environment"]
    env_file = {line.split("=", 1)[0] for line in (COMPOSE / ".env.example").read_text(encoding="utf-8").splitlines()
                if line and not line.startswith("#")}
    chart = set(re.findall(r"- name: ([A-Z][A-Z0-9_]*)", DEPLOYMENT))
    assert set(compose) | env_file <= chart, (set(compose) | env_file) - chart
    for name in ("NODE_ENV", "HOST", "PORT", "STATIC_DIR"):
        assert re.search(rf'- name: {name}\n\s+value: "?{re.escape(str(compose[name]))}"?\n', DEPLOYMENT), name


def test_the_port_and_the_health_path_are_the_backends():
    assert "EXPOSE 3001" in (COMPOSE / "Dockerfile").read_text(encoding="utf-8")
    assert "process.env.PORT || 3001" in (BACKEND / "src" / "index.ts").read_text(encoding="utf-8")
    assert "containerPort: 3001" in DEPLOYMENT and "targetPort: http" in template("service.yaml")
    app = (BACKEND / "src" / "app.ts").read_text(encoding="utf-8")
    assert "app.get('/health'" in app
    assert app.index("app.get('/health'") < app.index("generalLimiter()")      # outside the rate limits: the probes are never refused
    probes = re.findall(r"(startupProbe|readinessProbe|livenessProbe):\n\s+httpGet:\n\s+path: (\S+)\n\s+port: (\S+)\n", DEPLOYMENT)
    assert probes == [("startupProbe", "/health", "http"), ("readinessProbe", "/health", "http"), ("livenessProbe", "/health", "http")]
    assert "The probes ask `GET /health` on port 3001, which is outside the rate limits." in README
    # the backend listens only after the database is up to date, so a ready pod is an upgraded one
    index = (BACKEND / "src" / "index.ts").read_text(encoding="utf-8")
    assert index.index("await initDatabase()") < index.index("await ensureAdmin(") < index.index("server.listen(")


def test_the_web_app_is_where_the_image_puts_it():
    dockerfile = (COMPOSE / "Dockerfile").read_text(encoding="utf-8")
    assert "WORKDIR /app" in dockerfile and "COPY --from=frontend-build /src/frontend/dist ./public" in dockerfile
    assert "- name: STATIC_DIR\n              value: /app/public\n" in DEPLOYMENT


def test_one_replica_is_the_rule_and_more_is_refused():
    assert values()["replicaCount"] == 1
    assert "replicas: {{ int .Values.replicaCount }}" in DEPLOYMENT
    assert re.search(r"strategy:\n\s+type: Recreate\n", DEPLOYMENT)
    assert "{{- if or (gt $replicas 1) (lt $replicas 0) }}" in HELPERS
    assert "the Croom dashboard runs as one replica only" in HELPERS
    for name in ("deployment", "service", "secret", "ingress", "postgresql", "backup"):
        assert template(f"{name}.yaml").startswith('{{- include "croom-dashboard.validate" . }}'), name
    # the reason: the rooms' connections and the waiting commands are in the backend's memory
    server = (BACKEND / "src" / "websocket" / "server.ts").read_text(encoding="utf-8")
    assert "private devices: Map<string, DeviceConnection> = new Map();" in server
    assert "private pending: Map<string, PendingCommand> = new Map();" in server
    assert "So the chart runs exactly one replica: `replicaCount` is 1 (or 0, to stop the dashboard), anything more is refused" in README
    assert "HorizontalPodAutoscaler" not in "".join(path.read_text(encoding="utf-8") for path in TEMPLATES.iterdir())
    # what the README says of a room after the short stop is the room client's own numbers
    assert (room.INITIAL_BACKOFF_SECONDS, room.MAX_BACKOFF_SECONDS) == (5.0, 60.0)
    assert "try again by themselves (after 5 seconds at first, 60 at most)" in README


def test_no_secret_has_a_default():
    secrets = values()["secrets"]
    assert secrets == {"existingSecret": "", "jwtSecret": "", "dbPassword": "", "adminPassword": "",
                       "metricsToken": "", "alertWebhookUrl": "", "alertWebhookToken": ""}
    assert values()["database"]["existingSecret"] == ""
    everything = "".join(path.read_text(encoding="utf-8") for path in TEMPLATES.iterdir())
    for maker in ("randAlpha", "randAscii", "randNumeric", "randBytes", "genPrivateKey", "derivePassword", "uuidv4", "htpasswd", "lookup"):
        assert maker not in everything, maker                # nothing is made up, at install or at upgrade
    assert not re.search(r"\.Values\.secrets\.(jwtSecret|dbPassword|adminPassword)[^}]*\|\s*default", everything)
    # the three reach the backend from a Secret, never as a plain value
    for key in ("JWT_SECRET", "ADMIN_PASSWORD"):
        assert re.search(rf"- name: {key}\n\s+valueFrom:\n\s+secretKeyRef:\n\s+name: {{{{ include \"croom-dashboard.secretName\" \. }}}}\n\s+key: {key}\n",
                         DEPLOYMENT), key
    assert re.search(r"- name: DB_PASSWORD\n\s+valueFrom:\n\s+secretKeyRef:\n", DEPLOYMENT)
    assert not re.search(r"- name: (JWT_SECRET|DB_PASSWORD|ADMIN_PASSWORD|POSTGRES_PASSWORD|PGPASSWORD)\n\s+value:", everything)
    secret = template("secret.yaml")
    assert "{{- if not .Values.secrets.existingSecret }}" in secret
    assert sorted(re.findall(r"^  ([A-Z_]+): ", secret, re.M)) == sorted(SECRET_KEYS + OPTIONAL_SECRET_KEYS)
    for refusal in ("No secrets are set.", "secrets.adminPassword is not set.", "secrets.dbPassword is not set",
                    "The chart has no default secret and never makes one up."):
        assert refusal in HELPERS, refusal
    assert "Three secrets, none with a default. The chart never makes one up" in README
    assert "Recommended: make the Secret yourself" in README


def test_metrics_and_alerts_are_off_unless_set_and_their_secrets_come_from_the_secret():
    assert values()["alerts"] == {"webhookFormat": "json", "offlineMinutes": 5}
    alerts = (BACKEND / "src" / "services" / "alerts.ts").read_text(encoding="utf-8")
    assert "export const ALERT_FORMATS = ['json', 'ntfy', 'matrix', 'slack-compatible'] as const;" in alerts
    assert "export const DEFAULT_OFFLINE_MINUTES = 5;" in alerts and "export const MAX_OFFLINE_MINUTES = 24 * 60;" in alerts
    schema = json.loads((CHART / "values.schema.json").read_text(encoding="utf-8"))["properties"]["alerts"]["properties"]
    assert schema["webhookFormat"]["enum"] == ["json", "ntfy", "matrix", "slack-compatible"]
    assert (schema["offlineMinutes"]["minimum"], schema["offlineMinutes"]["maximum"]) == (1, 1440)
    # each optional key reaches the pod from the Secret, and a Secret without it is no error
    for key in OPTIONAL_SECRET_KEYS:
        assert re.search(rf"- name: {key}\n\s+valueFrom:\n\s+secretKeyRef:\n\s+name: {{{{ include \"croom-dashboard.secretName\" \. }}}}\n"
                         rf"\s+key: {key}\n\s+optional: true\n", DEPLOYMENT), key
    assert "secrets.metricsToken is shorter than 32 characters" in HELPERS
    assert "export const JWT_SECRET_MIN_LENGTH = 32;" in (BACKEND / "src" / "security.ts").read_text(encoding="utf-8")
    assert "jwtSecretProblem(token)" in (BACKEND / "src" / "services" / "prometheus.ts").read_text(encoding="utf-8")
    assert "Optional: `METRICS_TOKEN`, `ALERT_WEBHOOK_URL` and `ALERT_WEBHOOK_TOKEN`" in README


def test_the_chart_refuses_a_signing_secret_the_backend_would_refuse():
    security = (BACKEND / "src" / "security.ts").read_text(encoding="utf-8")
    assert "export const JWT_SECRET_MIN_LENGTH = 32;" in security and "{{- if lt (len $jwt) 32 }}" in HELPERS
    # the backend's own pattern for a placeholder, case-insensitive there too
    assert r"/^REPLACE_WITH_/i.test(secret)" in security and r"/change[-_ ]?(me|this|it|in[-_ ]production)/i.test(secret)" in security
    assert r'regexMatch "(?i)^REPLACE_WITH_|change[-_ ]?(me|this|it|in[-_ ]production)" $jwt' in HELPERS
    assert "32 characters or more: the backend does not start with less, or with a placeholder" in README


def test_trust_proxy_is_what_the_backend_takes():
    security = (BACKEND / "src" / "security.ts").read_text(encoding="utf-8")
    assert "if (!value || value === 'true' || value === 'false') return false;" in security
    assert '{{- if or (eq $trust "true") (eq $trust "false") }}' in HELPERS
    assert values()["trustProxy"] == "" and values()["corsOrigin"] == ""
    assert "{{- else if .Values.ingress.enabled -}}\n1\n" in HELPERS            # one ingress controller in front
    assert "The chart sets `TRUST_PROXY=1` when it makes the Ingress (one ingress controller in front) and leaves it unset otherwise." in README
    assert "they share one counter" in README and "can write any address it likes into `X-Forwarded-For`" in README
    assert "`true` is refused, by the chart and by the backend" in README
    # the limits the README counts are the backend's
    limits = (BACKEND / "src" / "middleware" / "rateLimit.ts").read_text(encoding="utf-8")
    for constant, number in (("GENERAL_REQUESTS_PER_MINUTE", 600), ("ATTEMPT_WINDOW_MINUTES", 15), ("PASSWORD_ATTEMPTS", 10), ("ENROLMENT_ATTEMPTS", 100)):
        assert f"export const {constant} = {number};" in limits
    assert "600 a minute to the API, ten refused sign-ins and a hundred refused enrolment tokens in 15 minutes" in README
    # `logLevel: http` shows the address a request was counted under: the access log is written at that level
    assert "logger.http(msg.trim())" in (BACKEND / "src" / "app.ts").read_text(encoding="utf-8")
    assert "set `logLevel: http` for a moment" in README


def test_the_image_is_required_because_none_is_published():
    image = values()["image"]
    assert image["repository"] == "" and image["tag"] == ""
    assert "image.repository is not set. No Croom dashboard image is published" in HELPERS and "image.tag is not set." in HELPERS
    assert "docker build -f deploy/dashboard/Dockerfile -t registry.example.com/croom/dashboard:2.0.0 ." in README
    assert "docker push registry.example.com/croom/dashboard:2.0.0" in README
    workflows = "".join(path.read_text(encoding="utf-8") for path in (REPO / ".github" / "workflows").glob("*.yml"))
    assert "docker/build-push-action" not in workflows and "docker push" not in workflows    # still true: nothing publishes one


def test_the_containers_run_as_the_images_users_and_write_nothing():
    assert "USER node" in (COMPOSE / "Dockerfile").read_text(encoding="utf-8")            # uid and gid 1000 in the node images
    assert values()["podSecurityContext"] == {"runAsNonRoot": True, "runAsUser": 1000, "runAsGroup": 1000, "seccompProfile": {"type": "RuntimeDefault"}}
    assert values()["securityContext"] == {"allowPrivilegeEscalation": False, "readOnlyRootFilesystem": True, "capabilities": {"drop": ["ALL"]}}
    assert "automountServiceAccountToken: false" in DEPLOYMENT
    # a read-only root filesystem holds only while the backend writes no file: its one writer is the log, behind LOG_DIR
    writers = {path.name for path in backend_sources()
               if re.search(r"writeFile|appendFile|createWriteStream|mkdir|transports\.File", path.read_text(encoding="utf-8"))}
    assert writers == {"logger.ts"}
    logger = (BACKEND / "src" / "services" / "logger.ts").read_text(encoding="utf-8")
    assert logger.index("if (logDir) {") < logger.index("transports.File")
    for name in ("postgresql.yaml", "backup.yaml"):
        text = template(name)
        assert "runAsUser: 70" in text and "fsGroup: 70" in text and "runAsNonRoot: true" in text, name
        assert "readOnlyRootFilesystem: true" in text and "allowPrivilegeEscalation: false" in text and "- ALL" in text, name
    resources = values()["resources"]
    assert resources["requests"] == {"cpu": "50m", "memory": "128Mi"} and resources["limits"] == {"memory": "512Mi"}


def test_the_bundled_database_is_off_and_is_the_one_compose_runs():
    compose = yaml.safe_load((COMPOSE / "docker-compose.yml").read_text(encoding="utf-8"))
    bundled = values()["postgresql"]
    assert bundled["enabled"] is False
    assert f"{bundled['image']['repository']}:{bundled['image']['tag']}" == compose["services"]["db"]["image"] == "postgres:16-alpine"
    backup = values()["backup"]["image"]
    assert f"{backup['repository']}:{backup['tag']}" == "postgres:16-alpine"
    assert (values()["database"]["name"], values()["database"]["user"]) == ("croom", "croom")
    assert "It has no replication, no failover and no upgrade between major versions, and it is not meant for production." in README
    text = template("postgresql.yaml")
    assert "kind: StatefulSet" in text and "volumeClaimTemplates:" in text and "kind: NetworkPolicy" in text
    # the NetworkPolicy lets in the components the pods are labelled with
    assert "app.kubernetes.io/component: dashboard" in text and "app.kubernetes.io/component: backup" in text
    assert "app.kubernetes.io/component: dashboard" in DEPLOYMENT and "app.kubernetes.io/component: backup" in template("backup.yaml")


def test_the_values_file_fits_its_schema():
    schema = json.loads((CHART / "values.schema.json").read_text(encoding="utf-8"))

    def check(value, node, where):
        if node.get("type") == "object" and node.get("additionalProperties") is False:
            assert isinstance(value, dict), where
            assert set(value) <= set(node["properties"]), (where, set(value) - set(node["properties"]))
            for key, inner in value.items():
                check(inner, node["properties"][key], f"{where}.{key}")

    check(values(), schema, "values")
    for name in VALUE_SETS:
        check(yaml.safe_load((CHART / "ci" / f"{name}-values.yaml").read_text(encoding="utf-8")), schema, name)
    assert schema["additionalProperties"] is False and "global" in schema["properties"]


BACKUP = CHART / "files" / "backup.sh"


def fake_pg_dump(tmp_path, body):
    """A pg_dump stand-in on PATH; body is the shell that runs with the dump's file name in $FILE."""
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir(exist_ok=True)
    (bin_dir / "pg_dump").write_text(
        '#!/bin/sh\necho "$@" > ' + str(tmp_path / "pg_dump-args") + '\nfor arg in "$@"; do case "$arg" in --file=*) FILE="${arg#--file=}";; esac; done\n'
        + body + "\n")
    (bin_dir / "pg_dump").chmod(0o755)
    return bin_dir


def run_backup(tmp_path, bin_dir):
    env = dict(os.environ, PATH=f"{bin_dir}:{os.environ['PATH']}", BACKUP_DIR=str(tmp_path / "backups"), KEEP_DAYS="14")
    return subprocess.run(["sh", "-c", BACKUP.read_text(encoding="utf-8")], capture_output=True, text=True, env=env)


def test_the_backup_script_parses_and_is_what_the_cronjob_runs():
    assert subprocess.run(["sh", "-n", str(BACKUP)]).returncode == 0
    job = template("backup.yaml")
    assert '{{- .Files.Get "files/backup.sh" | nindent 18 }}' in job and 'command: ["sh", "-c"]' in job
    assert values()["backup"]["enabled"] is False
    # the same hour, the same number of days and the same file names as the timer under Docker Compose
    assert values()["backup"]["schedule"] == "30 2 * * *" and values()["backup"]["keepDays"] == 14
    assert "OnCalendar=*-*-* 02:30:00" in (COMPOSE / "croom-dashboard-backup.timer").read_text(encoding="utf-8")
    compose_script = (COMPOSE / "backup.sh").read_text(encoding="utf-8")
    assert 'KEEP_DAYS="${3:-14}"' in compose_script and "croom-dashboard-$(date +%F).sql.gz" in compose_script
    assert "croom-dashboard-$(date +%F).sql.gz" in BACKUP.read_text(encoding="utf-8")
    assert "pg_dump --clean --if-exists" in compose_script and "pg_dump --clean --if-exists" in BACKUP.read_text(encoding="utf-8")
    assert "helm.sh/resource-policy: keep" in job
    assert "Without `backup.enabled`, **nothing backs the database up**" in README


def test_the_backup_writes_a_dated_private_file_and_prunes_old_ones(tmp_path):
    bin_dir = fake_pg_dump(tmp_path, 'echo "-- PostgreSQL database dump" | gzip > "$FILE"')
    backups = tmp_path / "backups"
    backups.mkdir()
    old = backups / "croom-dashboard-2000-01-01.sql.gz"
    old.write_bytes(b"old")
    os.utime(old, (time.time() - 20 * 86400, time.time() - 20 * 86400))
    recent = backups / "croom-dashboard-2026-10-04.sql.gz"
    recent.write_bytes(b"recent")
    result = run_backup(tmp_path, bin_dir)
    assert result.returncode == 0, result.stderr
    out = backups / f"croom-dashboard-{time.strftime('%Y-%m-%d')}.sql.gz"
    assert out.is_file() and oct(out.stat().st_mode & 0o777) == "0o600"
    assert subprocess.run(["gunzip", "-c", str(out)], capture_output=True, text=True).stdout.startswith("-- PostgreSQL")
    assert not old.exists() and recent.exists()
    assert (tmp_path / "pg_dump-args").read_text().startswith("--clean --if-exists --compress=6 --file=")


def test_the_backup_leaves_no_file_when_the_dump_fails(tmp_path):
    bin_dir = fake_pg_dump(tmp_path, 'echo "half a dump" > "$FILE"; exit 1')
    (tmp_path / "backups").mkdir()
    result = run_backup(tmp_path, bin_dir)
    assert result.returncode != 0
    assert list((tmp_path / "backups").iterdir()) == []


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")
def test_the_init_container_waits_for_the_database_and_goes_on_when_it_answers():
    script = (CHART / "files" / "wait-for-database.js").read_text(encoding="utf-8")
    assert '{{- .Files.Get "files/wait-for-database.js" | nindent 14 }}' in DEPLOYMENT
    with socket.socket() as probe:                         # a free port, with nothing listening on it yet
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    server = socket.socket()
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)

    def listen_later():
        time.sleep(3)
        server.bind(("127.0.0.1", port))
        server.listen()

    started = time.monotonic()
    threading.Thread(target=listen_later, daemon=True).start()
    try:
        result = subprocess.run(["node", "-e", script], capture_output=True, text=True, timeout=60,
                                env=dict(os.environ, DB_HOST="127.0.0.1", DB_PORT=str(port)))
    finally:
        server.close()
    assert result.returncode == 0, result.stderr
    assert f"The database at 127.0.0.1:{port} answers" in result.stdout
    assert time.monotonic() - started >= 3                 # it waited: nothing listened before


def test_the_readme_says_what_was_verified_and_what_was_not():
    assert "**This chart has been rendered and checked against the Kubernetes schemas. It has never been installed on a real cluster.**" in README
    assert "Not verified, because it takes a cluster: `helm install`, `upgrade`, `rollback` and `uninstall` themselves" in README
    assert "It has never been installed on a real cluster by the Croom project" in flat(TEMPLATES / "NOTES.txt")
    assert "**The backend upgrades its own database when it starts.**" in README and "**`helm rollback` does not roll the database back.**" in README
    assert "src/croom-dashboard/backend/src/migrations.ts" in README
    assert "Docker Compose on one machine (`deploy/dashboard`, installed by `installer/install-dashboard.sh`) stays the default" in README
    # the restore example names what the chart makes for a release called croom-dashboard
    job = yaml.safe_load(re.search(r"```yaml\n(apiVersion: batch/v1\nkind: Job\n.*?)```", (CHART / "README.md").read_text(encoding="utf-8"), re.S).group(1))
    pod = job["spec"]["template"]
    assert pod["metadata"]["labels"]["app.kubernetes.io/component"] == "backup"
    assert pod["spec"]["securityContext"]["runAsUser"] == 70
    container = pod["spec"]["containers"][0]
    assert container["image"] == "postgres:16-alpine" and "psql -v ON_ERROR_STOP=1" in container["command"][-1]
    env = {item["name"]: item for item in container["env"]}
    assert env["PGPASSWORD"]["valueFrom"]["secretKeyRef"]["key"] == "DB_PASSWORD"
    assert env["PGHOST"]["value"] == "croom-dashboard-postgresql"
    assert pod["spec"]["volumes"][0]["persistentVolumeClaim"]["claimName"] == "croom-dashboard-backup"


# --- with Helm --------------------------------------------------------------------------------------------------------------------

needs_helm = pytest.mark.skipif(HELM is None, reason="helm is not installed")


def helm(*args):
    return subprocess.run([HELM, *args], capture_output=True, text=True, cwd=REPO)


def render(name, *extra, release="croom-dashboard"):
    result = helm("template", release, str(CHART), "--namespace", "croom", "-f", str(CHART / "ci" / f"{name}-values.yaml"), *extra)
    assert result.returncode == 0, result.stderr
    return [item for item in yaml.safe_load_all(result.stdout) if item]


def one(objects, kind, name=None):
    found = [item for item in objects if item["kind"] == kind and name in (None, item["metadata"]["name"])]
    assert len(found) == 1, (kind, name, [item["metadata"]["name"] for item in found])
    return found[0]


def environment(container):
    return {item["name"]: item.get("value", item.get("valueFrom")) for item in container["env"]}


def refused(*args):
    result = helm("template", "croom-dashboard", str(CHART), *args)
    assert result.returncode != 0, "rendered, and should have been refused"
    return " ".join(result.stderr.split())


@needs_helm
@pytest.mark.parametrize("name", VALUE_SETS)
def test_each_value_set_lints(name):
    result = helm("lint", "--strict", str(CHART), "-f", str(CHART / "ci" / f"{name}-values.yaml"))
    assert result.returncode == 0, result.stdout + result.stderr


@needs_helm
def test_the_defaults_are_refused_for_what_is_missing():
    assert "image.repository is not set. No Croom dashboard image is published" in refused()
    image = ("--set", "image.repository=registry.example.com/croom/dashboard", "--set-string", "image.tag=2.0.0")
    assert "publicUrl is not set" in refused(*image)
    address = (*image, "--set", "publicUrl=https://dashboard.example.com")
    assert "publicUrl is not set, or is not an address" in refused(*image, "--set", "publicUrl=https://dashboard.example.com/")
    assert "admin.email is not set" in refused(*address)
    admin = (*address, "--set", "admin.email=admin@example.com")
    assert "No secrets are set." in refused(*admin)
    assert "No database is set." in refused(*admin, "--set", "secrets.existingSecret=croom-dashboard-secrets")


@needs_helm
def test_more_than_one_replica_is_refused_in_words():
    values_file = ("-f", str(CHART / "ci" / "external-database-values.yaml"))
    for count in ("2", "3", "-1"):
        assert "the Croom dashboard runs as one replica only" in refused(*values_file, "--set", f"replicaCount={count}")
    assert one(render("external-database", "--set", "replicaCount=0"), "Deployment")["spec"]["replicas"] == 0


@needs_helm
def test_what_cannot_work_is_refused():
    external = ("-f", str(CHART / "ci" / "external-database-values.yaml"))
    bundled = ("-f", str(CHART / "ci" / "bundled-database-values.yaml"))
    assert "trustProxy takes the number of reverse proxies" in refused(*external, "--set-string", "trustProxy=true")
    assert "secrets.jwtSecret is shorter than 32 characters" in refused(*bundled, "--set", "secrets.jwtSecret=short")
    assert "secrets.jwtSecret is still a placeholder" in refused(*bundled, "--set", "secrets.jwtSecret=REPLACE_WITH_ANOTHER_LONG_RANDOM_STRING")
    assert "secrets.adminPassword is not set" in refused(*bundled, "--set", "secrets.adminPassword=")
    assert "secrets.dbPassword is not set" in refused(*bundled, "--set", "secrets.dbPassword=")
    assert "Choose one: name your own Secret" in refused(*external, "--set", "secrets.adminPassword=x")
    assert "postgresql.enabled is true and database.host is set" in refused(*external, "--set", "postgresql.enabled=true")
    assert "ingress.enabled is true and ingress.host is not set" in refused(*external, "--set", "ingress.enabled=true")
    assert "additional properties 'existingsecret' not allowed" in refused(*external, "--set", "secrets.existingsecret=x")     # a mistyped key


@needs_helm
def test_metrics_and_alerts_from_the_secret_the_chart_makes_or_yours():
    token = "0123456789abcdef0123456789abcdef"
    objects = render("bundled-database", "--set", f"secrets.metricsToken={token}", "--set", "secrets.alertWebhookUrl=http://ntfy.example.com/rooms",
                     "--set", "alerts.webhookFormat=ntfy", "--set", "alerts.offlineMinutes=10")
    secret = one(objects, "Secret", "croom-dashboard")
    assert sorted(secret["stringData"]) == sorted(SECRET_KEYS + ("METRICS_TOKEN", "ALERT_WEBHOOK_URL"))   # no empty key for the token not given
    assert secret["stringData"]["METRICS_TOKEN"] == token
    env = environment(one(objects, "Deployment", "croom-dashboard")["spec"]["template"]["spec"]["containers"][0])
    for key in OPTIONAL_SECRET_KEYS:
        assert env[key] == {"secretKeyRef": {"name": "croom-dashboard", "key": key, "optional": True}}, key
    assert (env["ALERT_WEBHOOK_FORMAT"], env["ALERT_OFFLINE_MINUTES"]) == ("ntfy", "10")
    external = ("-f", str(CHART / "ci" / "external-database-values.yaml"))
    assert "Put them in your Secret as METRICS_TOKEN" in refused(*external, "--set", f"secrets.metricsToken={token}")
    bundled = ("-f", str(CHART / "ci" / "bundled-database-values.yaml"))
    assert "secrets.metricsToken is shorter than 32 characters" in refused(*bundled, "--set", "secrets.metricsToken=short")
    assert "webhookFormat" in refused(*bundled, "--set", "alerts.webhookFormat=teams")


@needs_helm
def test_an_external_database_with_your_own_secret():
    objects = render("external-database")
    assert sorted(item["kind"] for item in objects) == ["Deployment", "Service"]        # no Secret is made, and nothing else
    deployment = one(objects, "Deployment", "croom-dashboard")
    assert deployment["spec"]["replicas"] == 1 and deployment["spec"]["strategy"] == {"type": "Recreate"}
    pod = deployment["spec"]["template"]["spec"]
    container = pod["containers"][0]
    assert container["image"] == "registry.example.com/croom/dashboard:2.0.0"
    env = environment(container)
    assert set(env) <= backend_env_names()
    assert env["DB_HOST"] == "postgres.example.com" and env["DB_PORT"] == "5432" and env["NODE_ENV"] == "production"
    assert env["BASE_URL"] == "http://dashboard.example.com" and env["WS_URL"] == "ws://dashboard.example.com"
    for key in SECRET_KEYS:
        assert env[key] == {"secretKeyRef": {"name": "croom-dashboard-secrets", "key": key}}, key
    assert "TRUST_PROXY" not in env and "CORS_ORIGIN" not in env          # no proxy was said to be in front
    assert container["ports"] == [{"name": "http", "containerPort": 3001, "protocol": "TCP"}]
    for probe in ("startupProbe", "readinessProbe", "livenessProbe"):
        assert container[probe]["httpGet"] == {"path": "/health", "port": "http"}, probe
    assert pod["initContainers"][0]["name"] == "wait-for-database"
    assert (CHART / "files" / "wait-for-database.js").read_text(encoding="utf-8").strip() in pod["initContainers"][0]["args"][0]
    service = one(objects, "Service", "croom-dashboard")
    assert service["spec"]["type"] == "ClusterIP" and service["spec"]["ports"][0]["targetPort"] == "http"
    assert service["spec"]["selector"] == deployment["spec"]["selector"]["matchLabels"]
    assert "checksum/secret" not in deployment["spec"]["template"]["metadata"].get("annotations", {})


@needs_helm
def test_the_bundled_database_with_a_backup_and_a_secret_made_by_the_chart():
    objects = render("bundled-database")
    assert sorted(item["kind"] for item in objects) == ["CronJob", "Deployment", "NetworkPolicy", "PersistentVolumeClaim", "Secret",
                                                        "Service", "Service", "StatefulSet"]
    secret = one(objects, "Secret", "croom-dashboard")
    assert sorted(secret["stringData"]) == sorted(SECRET_KEYS)
    assert all(value.startswith("for-the-chart-tests-only-") for value in secret["stringData"].values())
    deployment = one(objects, "Deployment")
    env = environment(deployment["spec"]["template"]["spec"]["containers"][0])
    assert env["DB_HOST"] == "croom-dashboard-postgresql" and env["DB_PORT"] == "5432"
    assert env["JWT_SECRET"] == {"secretKeyRef": {"name": "croom-dashboard", "key": "JWT_SECRET"}}
    assert "checksum/secret" in deployment["spec"]["template"]["metadata"]["annotations"]      # a changed secret restarts the pod
    database = one(objects, "StatefulSet", "croom-dashboard-postgresql")
    assert database["spec"]["replicas"] == 1 and database["spec"]["serviceName"] == "croom-dashboard-postgresql"
    postgres = database["spec"]["template"]["spec"]["containers"][0]
    assert postgres["image"] == "postgres:16-alpine"
    assert environment(postgres)["POSTGRES_PASSWORD"] == {"secretKeyRef": {"name": "croom-dashboard", "key": "DB_PASSWORD"}}
    assert environment(postgres)["PGDATA"] == "/var/lib/postgresql/data/pgdata"
    assert database["spec"]["volumeClaimTemplates"][0]["spec"]["resources"]["requests"]["storage"] == "5Gi"
    assert one(objects, "Service", "croom-dashboard-postgresql")["spec"]["clusterIP"] == "None"
    # the policy's selectors are the labels the pods carry
    policy = one(objects, "NetworkPolicy")
    assert policy["spec"]["podSelector"]["matchLabels"].items() <= database["spec"]["template"]["metadata"]["labels"].items()
    cron = one(objects, "CronJob", "croom-dashboard-backup")
    allowed = [peer["podSelector"]["matchLabels"] for peer in policy["spec"]["ingress"][0]["from"]]
    backup_pod = cron["spec"]["jobTemplate"]["spec"]["template"]
    assert allowed[0].items() <= deployment["spec"]["template"]["metadata"]["labels"].items()
    assert allowed[1].items() <= backup_pod["metadata"]["labels"].items()
    assert cron["spec"]["schedule"] == "30 2 * * *" and cron["spec"]["timeZone"] == "Europe/Paris" and cron["spec"]["concurrencyPolicy"] == "Forbid"
    backup = backup_pod["spec"]["containers"][0]
    assert BACKUP.read_text(encoding="utf-8").strip() in backup["args"][0]
    assert environment(backup)["PGHOST"] == "croom-dashboard-postgresql" and environment(backup)["KEEP_DAYS"] == "14"
    assert backup_pod["spec"]["volumes"][0]["persistentVolumeClaim"]["claimName"] == "croom-dashboard-backup"
    claim = one(objects, "PersistentVolumeClaim", "croom-dashboard-backup")
    assert claim["metadata"]["annotations"]["helm.sh/resource-policy"] == "keep"


@needs_helm
def test_an_ingress_with_tls_and_one_proxy_trusted():
    objects = render("ingress")
    assert sorted(item["kind"] for item in objects) == ["Deployment", "Ingress", "Service"]
    ingress = one(objects, "Ingress", "croom-dashboard")
    assert ingress["spec"]["ingressClassName"] == "nginx"
    assert ingress["spec"]["tls"] == [{"hosts": ["dashboard.example.com"], "secretName": "dashboard-example-com-tls"}]
    rule = ingress["spec"]["rules"][0]
    assert rule["host"] == "dashboard.example.com"
    assert rule["http"]["paths"] == [{"path": "/", "pathType": "Prefix",                 # /ws and /api with everything else
                                      "backend": {"service": {"name": "croom-dashboard", "port": {"name": "http"}}}}]
    assert ingress["metadata"]["annotations"] == {"nginx.ingress.kubernetes.io/proxy-read-timeout": "3600",
                                                  "nginx.ingress.kubernetes.io/proxy-send-timeout": "3600"}
    env = environment(one(objects, "Deployment")["spec"]["template"]["spec"]["containers"][0])
    assert env["TRUST_PROXY"] == "1"                                                    # exactly the ingress controller
    assert env["BASE_URL"] == "https://dashboard.example.com" and env["WS_URL"] == "wss://dashboard.example.com"
    assert env["DB_PASSWORD"] == {"secretKeyRef": {"name": "croom-db-app", "key": "password"}} and env["DB_PORT"] == "6432"
    assert env["JWT_SECRET"] == {"secretKeyRef": {"name": "croom-dashboard-secrets", "key": "JWT_SECRET"}}
    two = environment(one(render("ingress", "--set", "trustProxy=2"), "Deployment")["spec"]["template"]["spec"]["containers"][0])
    assert two["TRUST_PROXY"] == "2"
    ranges = environment(one(render("ingress", "--set-string", "trustProxy=10.42.0.0/16"), "Deployment")["spec"]["template"]["spec"]["containers"][0])
    assert ranges["TRUST_PROXY"] == "10.42.0.0/16"


@needs_helm
@pytest.mark.parametrize("name", VALUE_SETS)
def test_every_container_is_unprivileged_with_requests(name):
    seen = 0
    for item in render(name):
        if item["kind"] in ("Deployment", "StatefulSet"):
            pod = item["spec"]["template"]["spec"]
        elif item["kind"] == "CronJob":
            pod = item["spec"]["jobTemplate"]["spec"]["template"]["spec"]
        else:
            continue
        assert pod["securityContext"]["runAsNonRoot"] is True and pod["securityContext"]["runAsUser"] in (70, 1000)
        assert pod["securityContext"]["seccompProfile"] == {"type": "RuntimeDefault"}
        assert pod["automountServiceAccountToken"] is False
        for container in pod.get("initContainers", []) + pod["containers"]:
            seen += 1
            context = container["securityContext"]
            assert context["readOnlyRootFilesystem"] is True and context["allowPrivilegeEscalation"] is False, container["name"]
            assert context["capabilities"] == {"drop": ["ALL"]}, container["name"]
            assert container["resources"]["requests"]["memory"] and container["resources"]["requests"]["cpu"], container["name"]
    assert seen >= 2
