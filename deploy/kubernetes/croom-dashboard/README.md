# Croom dashboard on Kubernetes, with Helm

A second way to run the dashboard, for an organisation that already runs
Kubernetes. Docker Compose on one machine (`deploy/dashboard`, installed by
`installer/install-dashboard.sh`) stays the default and is the one the
dashboard guide covers.

**This chart has been rendered and checked against the Kubernetes schemas. It
has never been installed on a real cluster.** [What was verified, and
how](#what-was-verified-and-how) says exactly what was run. Try it on a cluster
of your own before you rely on it, and tell us what you find.

The chart makes one Deployment (the dashboard: web app, API and the rooms'
WebSocket in one process on port 3001) and one Service. On request it adds an
Ingress, a small PostgreSQL (a StatefulSet with its volume, and a NetworkPolicy
around it), a Secret, and a nightly backup (a CronJob and its volume).

## 1. Build the image and push it to your registry

No Croom dashboard image is published, so the chart has no default image and
refuses to render without `image.repository` and `image.tag`. Build the image
from this repository with the same Dockerfile Docker Compose uses:

    git clone https://github.com/amirhmoradi/croom.to.git && cd croom.to
    docker build -f deploy/dashboard/Dockerfile -t registry.example.com/croom/dashboard:2.0.0 .
    docker push registry.example.com/croom/dashboard:2.0.0

Build for the processors your nodes have: add `--platform linux/arm64` (or
`linux/amd64`) to `docker build` when they differ from the machine you build
on. Give every build a tag of its own, a version or the commit
(`git rev-parse --short HEAD`), and never reuse one: `helm rollback` goes back
to a tag, and that only means something when a tag always names the same
image. A registry that asks for a sign-in needs `imagePullSecrets`.

## 2. Make the Secret

Three secrets, none with a default. The chart never makes one up, and stops
with a message that says which is missing.

| Key in the Secret | What it is |
|---|---|
| `JWT_SECRET` | Every sign-in is signed with it, so whoever knows it is an admin. 32 characters or more: the backend does not start with less, or with a placeholder. |
| `DB_PASSWORD` | The database user's password. |
| `ADMIN_PASSWORD` | The first admin's password. The account is created at start only when it does not exist yet, so a password changed on the dashboard's Settings page sticks. |

Recommended: make the Secret yourself, so the values are in no values file and
not in Helm's release history, and name it with `secrets.existingSecret`:

    kubectl create namespace croom
    kubectl --namespace croom create secret generic croom-dashboard-secrets \
      --from-literal=JWT_SECRET="$(openssl rand -hex 32)" \
      --from-literal=DB_PASSWORD="$(openssl rand -hex 16)" \
      --from-literal=ADMIN_PASSWORD="$(openssl rand -hex 8)"

For an external database, `DB_PASSWORD` is the password that database already
has. Read the admin's first password back with:

    kubectl --namespace croom get secret croom-dashboard-secrets -o jsonpath='{.data.ADMIN_PASSWORD}' | base64 -d

The other way is to set `secrets.jwtSecret`, `secrets.dbPassword` and
`secrets.adminPassword`, and the chart makes the Secret. The three then sit in
your values file and in the release that Helm keeps in the cluster: keep both
private. Setting `secrets.existingSecret` and one of the three together is
refused.

When the database password already lives in a Secret of its own (one a
database operator made, say), name it with `database.existingSecret` and its
key with `database.existingSecretKey` (`password` unless you say otherwise);
`DB_PASSWORD` is then not needed in the first Secret.

A Secret you made yourself can change without the chart knowing: after
changing it, restart the dashboard with
`kubectl --namespace croom rollout restart deployment/croom-dashboard`. A new
`JWT_SECRET` signs everyone out.

Optional: `METRICS_TOKEN`, `ALERT_WEBHOOK_URL` and `ALERT_WEBHOOK_TOKEN`, in
the same Secret, or as `secrets.metricsToken`, `secrets.alertWebhookUrl` and
`secrets.alertWebhookToken` for a Secret the chart makes. Each turns on
something that is off without it: `GET /metrics` for Prometheus (the token is
32 characters or more, and the only guard of that route), and a message to the
webhook when a room has been offline for `alerts.offlineMinutes` (5) and when
it is back, in the format `alerts.webhookFormat` names (`json`, `ntfy`,
`matrix` or `slack-compatible`). The pod reads the three with
`optional: true`, so a Secret without them is no error. The webhook is sent a
room's name and whether it went offline or came back, nothing else.
`deploy/dashboard/README.md` has the scrape example and the Grafana board.

    kubectl --namespace croom patch secret croom-dashboard-secrets --type merge \
      -p "{\"stringData\": {\"METRICS_TOKEN\": \"$(openssl rand -hex 32)\"}}"

## 3. Install

With your own PostgreSQL (the dashboard is tested against PostgreSQL 16),
where the database and its user already exist:

```yaml
# my-values.yaml
image:
  repository: registry.example.com/croom/dashboard
  tag: "2.0.0"
publicUrl: https://dashboard.example.com
admin:
  email: you@example.com
secrets:
  existingSecret: croom-dashboard-secrets
database:
  host: postgres.example.com
  name: croom
  user: croom
ingress:
  enabled: true
  className: nginx
  host: dashboard.example.com
  annotations:
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "3600"
  tls:
    secretName: dashboard-example-com-tls
```

    helm install croom-dashboard deploy/kubernetes/croom-dashboard --namespace croom -f my-values.yaml
    kubectl --namespace croom rollout status deployment/croom-dashboard

`publicUrl` is the address browsers and rooms use: it is what each room's
`dashboard.url` is set to, and what the Provisioning page shows. The backend
creates its tables at the first start.

For a trial or a small office, `postgresql.enabled: true` (and no
`database.host`) adds a PostgreSQL 16 beside the dashboard: one pod, one
PersistentVolumeClaim of 5 GiB, the image Docker Compose runs. It has no
replication, no failover and no upgrade between major versions, and it is not
meant for production. Its password is read once, when the volume is empty: a
later change of the Secret does not change the password of a database that
exists. A NetworkPolicy lets only the dashboard's and the backup's pods reach
it, on clusters whose network plugin enforces NetworkPolicy.

## 4. One replica

The backend keeps the rooms' connections, and the commands that wait for a
room's answer, in its own memory. Two replicas would each know only their own
rooms: a room connected to one would be offline for the other. So the chart
runs exactly one replica: `replicaCount` is 1 (or 0, to stop the dashboard),
anything more is refused with a message, and the Deployment's strategy is
`Recreate`, which stops the old pod before it starts the new one. Do not add a
HorizontalPodAutoscaler, and do not scale the Deployment by hand.

An upgrade, a changed value or a node drain is therefore a short stop. The
rooms notice, try again by themselves (after 5 seconds at first, 60 at most)
and are back online when they have authenticated again. The rate limits'
counters are in the same memory and start from zero.

## 5. The Ingress, TLS and the rooms' WebSocket

`ingress.enabled: true` makes one Ingress for `ingress.host` that sends every
path to the dashboard, with TLS unless `ingress.tls.enabled` is false.
`ingress.tls.secretName` names a certificate you have; leave it empty for the
controller's default certificate, or for one cert-manager makes from an
annotation you add. With `https` in `publicUrl`, rooms connect with `wss`:
their token and device key no longer cross the network in clear. A room must
trust the certificate: one from a public authority works as it is; a private
authority has to be added to the room device's own trust store.

Each room keeps one WebSocket open at `/ws`, for as long as it is on. Two
things must hold in whatever stands in front:

- **The upgrade.** The controller must pass the WebSocket upgrade through.
  ingress-nginx documents that it does without any setting, and Traefik did
  in the proxy test of `deploy/dashboard/single-sign-on.md`. (The Kubernetes
  project retired ingress-nginx in March 2026; it is named here because many
  clusters still run it.)
- **The idle timeout.** A room sends a WebSocket ping every 20 seconds and a
  heartbeat every 30, and the dashboard answers the pings, so a proxy that
  closes connections idle for 60 seconds (nginx's default) still holds them.
  Raising the timeout leaves room for a slow network. For ingress-nginx, the
  two annotations in the example above (in seconds); for another controller or
  a cloud load balancer, look for its idle or tunnel timeout and keep it above
  60 seconds.

The annotations are yours to set under `ingress.annotations`: the chart
assumes no controller. If your cluster routes with the Gateway API, leave
`ingress.enabled` false, write the HTTPRoute to the chart's Service yourself,
and set `trustProxy`.

## 6. Client addresses and TRUST_PROXY

The dashboard counts requests per client address: 600 a minute to the API,
ten refused sign-ins and a hundred refused enrolment tokens in 15 minutes.
Behind a proxy, the address of every connection is the proxy's. `TRUST_PROXY`
tells the backend how many proxies in front of it to believe when they pass
the client's address on in `X-Forwarded-For`. It must be exact:

- **Too low**, and every browser and every room counts as the proxy's one
  address: they share one counter, and ten mistyped passwords by anyone lock
  the sign-in for everyone for 15 minutes.
- **Too high**, and behind a proxy that adds to the header a client sent
  instead of replacing it, a client can write any address it likes into
  `X-Forwarded-For` and never reach a limit.

The chart sets `TRUST_PROXY=1` when it makes the Ingress (one ingress
controller in front) and leaves it unset otherwise. Set `trustProxy` yourself
when that is not your case:

| In front of the dashboard's pod | `trustProxy` |
|---|---|
| Nothing (`kubectl port-forward`, or a LoadBalancer Service that keeps client addresses) | leave empty |
| One ingress controller or gateway | `1` (the default with `ingress.enabled`) |
| A load balancer or CDN that adds to `X-Forwarded-For`, then a controller that appends to that header | `2` |
| Proxies whose addresses you know | their addresses or ranges, e.g. `10.42.0.0/16` |

`true` is refused, by the chart and by the backend: it would believe the
header from anyone. A controller that replaces `X-Forwarded-For` with the one
address it worked out (ingress-nginx does, by default and with
`use-forwarded-headers`) counts as one proxy whatever stands before it; what
stands before it is then the controller's to be told about. A Service of type
NodePort or LoadBalancer with no proxy at all hides the client behind a node's
address unless `service.externalTrafficPolicy` is `Local`.

To check, set `logLevel: http` for a moment: the backend then logs every
request, starting with the address it counted it under. That must be the
address of the browser or the room, not the controller's.

`corsOrigin` stays empty: the web app comes from the dashboard's own origin,
whatever proxy is in front. To put the organisation's sign-in in front of the
dashboard, read `deploy/dashboard/single-sign-on.md`: the rooms' two paths
must be left out of it.

## 7. What the pods may do

The dashboard's container runs as the image's `node` user (uid and gid 1000),
never as root, with a read-only root filesystem, no Linux capabilities, no
privilege escalation and the runtime's default seccomp profile. It needs no
writable directory: the backend writes no file (its log goes to standard
output; `LOG_DIR`, which would make it write log files, is deliberately not
set). It gets no Kubernetes API token. The bundled PostgreSQL and the backup
job run the same way as uid 70, the `postgres` user of their image, with the
volume and two small scratch directories as the only writable places.

The probes ask `GET /health` on port 3001, which is outside the rate limits.
It answers once the backend listens, and the backend listens only after it has
reached the database, upgraded its tables and made the first admin; it does
not look at the database again afterwards. Before the dashboard starts, an
init container waits up to five minutes for the database's port to answer.

Requests are 50 millicores and 128 MiB, with a 512 MiB memory limit (an idle
backend uses about 35 MiB). Change `resources` to suit your cluster.

## 8. Backups

Without `backup.enabled`, **nothing backs the database up**: that is then the
job of your database service or of the cluster's backup tool, and the chart's
notes say so after every install.

`backup.enabled: true` does what the nightly timer does under Docker Compose:
a CronJob runs `pg_dump` at 02:30 and writes
`croom-dashboard-YYYY-MM-DD.sql.gz` to a PersistentVolumeClaim, keeps 14 days
(`backup.keepDays`), and leaves no file behind when a dump fails. The schedule
is in the time zone of the cluster's controller manager, usually UTC, unless
`backup.timeZone` names one. `pg_dump` must be at least as new as the
database server: for an external database, set `backup.image.tag` to its major
version. The claim is kept when the release is uninstalled. It is still a
volume in the same cluster as the database: copy the files somewhere else.

Take a backup now, and list what is there:

    kubectl --namespace croom create job --from=cronjob/croom-dashboard-backup backup-now
    kubectl --namespace croom logs job/backup-now

Restore one onto the running database (it drops and recreates the tables and
stops at the first error), with the dashboard stopped. Save this as
`restore.yaml`, with the file's date, your Secret's name and, for an external
database, its address as `PGHOST`:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: croom-dashboard-restore
spec:
  backoffLimit: 0
  template:
    metadata:
      # The backup's labels: the bundled database's NetworkPolicy lets these in.
      labels:
        app.kubernetes.io/name: croom-dashboard
        app.kubernetes.io/instance: croom-dashboard
        app.kubernetes.io/component: backup
    spec:
      restartPolicy: Never
      securityContext:
        runAsNonRoot: true
        runAsUser: 70
        runAsGroup: 70
        fsGroup: 70
      containers:
        - name: restore
          image: postgres:16-alpine
          command: ["sh", "-c", "gunzip -c /backups/croom-dashboard-2026-10-05.sql.gz | psql -v ON_ERROR_STOP=1"]
          env:
            - name: PGHOST
              value: croom-dashboard-postgresql
            - name: PGUSER
              value: croom
            - name: PGDATABASE
              value: croom
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: croom-dashboard-secrets
                  key: DB_PASSWORD
          volumeMounts:
            - name: backups
              mountPath: /backups
              readOnly: true
      volumes:
        - name: backups
          persistentVolumeClaim:
            claimName: croom-dashboard-backup
```

    kubectl --namespace croom scale deployment/croom-dashboard --replicas=0
    kubectl --namespace croom apply -f restore.yaml
    kubectl --namespace croom logs --follow job/croom-dashboard-restore
    kubectl --namespace croom delete job croom-dashboard-restore
    kubectl --namespace croom scale deployment/croom-dashboard --replicas=1

The names and labels are those of a release called `croom-dashboard`. The dump
and the restore were run in this image against a real PostgreSQL; the Job and
the `kubectl` commands were not run on a cluster.

## 9. Upgrades and rollbacks

    helm upgrade croom-dashboard deploy/kubernetes/croom-dashboard --namespace croom -f my-values.yaml

**The backend upgrades its own database when it starts.** The steps are in
`src/croom-dashboard/backend/src/migrations.ts`: each looks at the tables as
they are, changes only what is missing, runs in one transaction and deletes no
row. There is no separate migration job and no Helm hook: the new pod runs
the steps, then starts listening, and only then is it ready. A step that fails
is rolled back by PostgreSQL, the pod does not become ready, and its log says
why.

**`helm rollback` does not roll the database back.** It puts the previous
image tag and values back, and the older backend then starts on tables a newer
one has changed. Whether that works depends on the step: after the device-key
upgrade, for one, a backend from before it finds a column gone. So:

1. Before an upgrade whose release notes name a database upgrade, take a
   backup (above) and check it is there.
2. To go back across such an upgrade, restore that backup, then
   `helm rollback`. What the rooms reported in between is lost.
3. `helm upgrade --atomic` (`--rollback-on-failure` in Helm 4) rolls back by
   itself when the new pod does not become ready, with the same limit: it
   restores the release, not the database.

Upgrading from a dashboard without device keys, and what the rooms must then
do once, is in `deploy/dashboard/README.md`: it is the same here.

`helm uninstall` removes the dashboard and keeps the volumes: the bundled
database's claim (`data-croom-dashboard-postgresql-0`) and the backups' claim.
Delete them yourself when you mean to delete the data.

## 10. Values

`values.yaml` documents each value where it is set. In short:

| Value | Default | What it is |
|---|---|---|
| `replicaCount` | `1` | 1, or 0 to stop. More is refused. |
| `image.repository`, `image.tag` | none, required | The image you built and pushed. |
| `publicUrl` | none, required | The dashboard's address, e.g. `https://dashboard.example.com`: `BASE_URL`, and `WS_URL` with `ws` or `wss`. |
| `admin.email` | none, required | The first admin: `ADMIN_EMAIL`. |
| `secrets.existingSecret` | none | Your Secret with `JWT_SECRET`, `DB_PASSWORD`, `ADMIN_PASSWORD`. Recommended. |
| `secrets.jwtSecret`, `secrets.dbPassword`, `secrets.adminPassword` | none | The same three, for a Secret the chart makes. |
| `secrets.metricsToken`, `secrets.alertWebhookUrl`, `secrets.alertWebhookToken` | none | Optional, for a Secret the chart makes: `/metrics` and the alerts (section 2). |
| `alerts.webhookFormat`, `alerts.offlineMinutes` | `json`, `5` | `ALERT_WEBHOOK_FORMAT` and `ALERT_OFFLINE_MINUTES`. |
| `database.host`, `database.port`, `database.name`, `database.user` | none, `5432`, `croom`, `croom` | An external PostgreSQL. |
| `database.existingSecret`, `database.existingSecretKey` | none, `password` | Another Secret to read the database password from. |
| `postgresql.enabled` | `false` | The small bundled PostgreSQL. Not for production. |
| `postgresql.persistence.size`, `.storageClass` | `5Gi`, the cluster's default | Its volume. |
| `postgresql.networkPolicy.enabled` | `true` | Only the dashboard and the backup reach it. |
| `trustProxy` | empty | `TRUST_PROXY`. Empty means 1 with `ingress.enabled`, unset otherwise. |
| `corsOrigin` | empty | `CORS_ORIGIN`. The web app needs none. |
| `logLevel` | `info` | `LOG_LEVEL`. `http` logs every request. |
| `service.type`, `service.port` | `ClusterIP`, `80` | The Service in front of port 3001. |
| `ingress.enabled`, `.className`, `.host`, `.annotations`, `.tls.enabled`, `.tls.secretName` | `false` | The optional Ingress. |
| `resources`, `podSecurityContext`, `securityContext` | see section 7 | Requests, limits and what the container may do. |
| `backup.enabled`, `.schedule`, `.timeZone`, `.keepDays`, `.persistence.*` | `false`, `30 2 * * *`, none, `14` | The optional nightly dump. |
| `imagePullSecrets`, `podAnnotations`, `podLabels`, `nodeSelector`, `tolerations`, `affinity` | empty | The usual. |

A mistyped key is refused (`values.schema.json`), not ignored.

## What was verified, and how

No cluster was available when this chart was written. What was run, on a
development machine, and what each run shows:

- **`helm lint --strict` and `helm template`**, with Helm 3.22.1 and Helm
  4.3.2, for the three value sets in `ci/` (an external database with your own
  Secret; the bundled database with a backup and a Secret made by the chart;
  an Ingress with TLS). This shows the templates are valid and what they
  render to. `helm template` with the defaults fails, as it must, on the
  missing image; two replicas, a short or placeholder `JWT_SECRET`, both kinds
  of secrets at once, no database, `trustProxy: true` and an Ingress without a
  host are each refused with their message. (`helm lint` with the defaults
  passes: Helm's lint turns a chart's refusals into notes.) The optional keys
  for `/metrics` and the alerts were added later, and rendered and linted with
  the same two versions of Helm, and checked with kubeconform against
  Kubernetes 1.31.
- **kubeconform 0.8.0, strict**, on what each value set rendered to, against
  the schemas of Kubernetes 1.27, 1.31, 1.34 and the current development
  branch. This shows every object has the fields and types the API expects.
  It does not show that a cluster would accept or run them.
- **The image, as the chart runs it.** Built from `deploy/dashboard/Dockerfile`
  on x86-64 and run under Docker as uid 1000 with a read-only root filesystem,
  every capability dropped and no new privileges, against `postgres:16-alpine`
  run as uid 70 with a read-only root filesystem and a volume owned by group
  70. The web app loaded, the admin signed in, a token was made and a room
  enrolled. The init container's script waited for the database and went on
  when it answered. The backup script ran in its image: a failed dump left no
  file, a good one was written with mode 600 and restored, and an old file was
  deleted.
- **`tests/unit/deploy/test_dashboard_chart.py`** holds the chart to the
  code without Helm: every environment variable the chart sets is one the
  backend reads, the port and the health path are the backend's, the
  one-replica rule is there, and no secret has a default. With `helm` on the
  `PATH` it also renders the value sets and checks what comes out; without, it
  skips those.

Not verified, because it takes a cluster: `helm install`, `upgrade`,
`rollback` and `uninstall` themselves; the probes as a kubelet runs them;
`fsGroup` on a real storage class; the NetworkPolicy; any ingress controller,
and a room's WebSocket through one; a run of the CronJob; and the `kubectl`
commands in this file.
