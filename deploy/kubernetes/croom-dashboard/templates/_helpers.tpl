{{/* Names and labels. */}}
{{- define "croom-dashboard.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "croom-dashboard.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 41 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 41 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 41 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{- define "croom-dashboard.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
app.kubernetes.io/name: {{ include "croom-dashboard.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/* The labels a selector matches on; the component is added where it is used. */}}
{{- define "croom-dashboard.selectorLabels" -}}
app.kubernetes.io/name: {{ include "croom-dashboard.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/* The Secret with JWT_SECRET, ADMIN_PASSWORD and (unless database.existingSecret) DB_PASSWORD. */}}
{{- define "croom-dashboard.secretName" -}}
{{- .Values.secrets.existingSecret | default (include "croom-dashboard.fullname" .) }}
{{- end }}

{{- define "croom-dashboard.databaseSecretName" -}}
{{- .Values.database.existingSecret | default (include "croom-dashboard.secretName" .) }}
{{- end }}

{{- define "croom-dashboard.databaseSecretKey" -}}
{{- if .Values.database.existingSecret }}
{{- .Values.database.existingSecretKey | default "password" }}
{{- else -}}
DB_PASSWORD
{{- end }}
{{- end }}

{{- define "croom-dashboard.databaseHost" -}}
{{- if .Values.postgresql.enabled }}
{{- include "croom-dashboard.fullname" . }}-postgresql
{{- else }}
{{- .Values.database.host }}
{{- end }}
{{- end }}

{{/* The bundled PostgreSQL listens on 5432; database.port is an external database's. */}}
{{- define "croom-dashboard.databasePort" -}}
{{- if .Values.postgresql.enabled -}}
5432
{{- else }}
{{- .Values.database.port }}
{{- end }}
{{- end }}

{{/* TRUST_PROXY: what was set, or 1 for the chart's own Ingress, or nothing. */}}
{{- define "croom-dashboard.trustProxy" -}}
{{- $set := toString .Values.trustProxy | trim }}
{{- if $set }}
{{- $set }}
{{- else if .Values.ingress.enabled -}}
1
{{- end }}
{{- end }}

{{/* ws:// or wss:// for the publicUrl's http:// or https://. */}}
{{- define "croom-dashboard.websocketUrl" -}}
{{- regexReplaceAll "^http" .Values.publicUrl "ws" }}
{{- end }}

{{/*
Everything the chart refuses, in words that say what to do. Every template
includes it first, so whichever Helm renders first, the refusal is one of these.
*/}}
{{- define "croom-dashboard.validate" -}}
{{- $replicas := int .Values.replicaCount }}
{{- if or (gt $replicas 1) (lt $replicas 0) }}
{{- fail (printf "replicaCount is %d, and the Croom dashboard runs as one replica only: the backend keeps the rooms' connections and the commands that wait for a room's answer in its own memory, so with a second replica a room connected to one would be offline for the other. Set replicaCount to 1 (or to 0 to stop the dashboard)." $replicas) }}
{{- end }}
{{- if not .Values.image.repository }}
{{- fail "image.repository is not set. No Croom dashboard image is published: build one from deploy/dashboard/Dockerfile, push it to your registry (the chart's README.md has the commands), and set image.repository and image.tag." }}
{{- end }}
{{- if not (toString .Values.image.tag) }}
{{- fail "image.tag is not set. Name the tag you pushed: the chart has no default, so that an upgrade never changes the image by surprise." }}
{{- end }}
{{- if not (regexMatch "^https?://[^/\\s]+$" (toString .Values.publicUrl)) }}
{{- fail "publicUrl is not set, or is not an address like https://dashboard.example.com (http or https, a host, an optional port, no path and no trailing slash). It is the dashboard's address as browsers and rooms reach it." }}
{{- end }}
{{- if not .Values.admin.email }}
{{- fail "admin.email is not set. It is the first admin's sign-in: the account is created at the first start, with ADMIN_PASSWORD from the Secret." }}
{{- end }}
{{- $made := or .Values.secrets.jwtSecret .Values.secrets.dbPassword .Values.secrets.adminPassword }}
{{- if .Values.secrets.existingSecret }}
{{- if $made }}
{{- fail "secrets.existingSecret is set, and so is one of secrets.jwtSecret, secrets.dbPassword and secrets.adminPassword. Choose one: name your own Secret (recommended), or give the three values and let the chart make the Secret." }}
{{- end }}
{{- else }}
{{- if not .Values.secrets.jwtSecret }}
{{- fail "No secrets are set. Name a Secret you made with secrets.existingSecret (keys JWT_SECRET, DB_PASSWORD, ADMIN_PASSWORD; the chart's README.md shows the command), or set secrets.jwtSecret, secrets.dbPassword and secrets.adminPassword. The chart has no default secret and never makes one up." }}
{{- end }}
{{- $jwt := toString .Values.secrets.jwtSecret | trim }}
{{- if lt (len $jwt) 32 }}
{{- fail "secrets.jwtSecret is shorter than 32 characters. The backend does not start with it: every sign-in is signed with this secret. Use the output of: openssl rand -hex 32" }}
{{- end }}
{{- if regexMatch "(?i)^REPLACE_WITH_|change[-_ ]?(me|this|it|in[-_ ]production)" $jwt }}
{{- fail "secrets.jwtSecret is still a placeholder. The backend does not start with it. Use the output of: openssl rand -hex 32" }}
{{- end }}
{{- if not .Values.secrets.adminPassword }}
{{- fail "secrets.adminPassword is not set. It is the first admin's password, changed afterwards on the dashboard's Settings page. The chart has no default." }}
{{- end }}
{{- if and (not .Values.secrets.dbPassword) (not .Values.database.existingSecret) }}
{{- fail "secrets.dbPassword is not set (and database.existingSecret names no Secret to read it from). The chart has no default database password." }}
{{- end }}
{{- end }}
{{- $optional := or .Values.secrets.metricsToken .Values.secrets.alertWebhookUrl .Values.secrets.alertWebhookToken }}
{{- if and .Values.secrets.existingSecret $optional }}
{{- fail "secrets.existingSecret is set, and so is one of secrets.metricsToken, secrets.alertWebhookUrl and secrets.alertWebhookToken, which the chart would ignore: it makes no Secret then. Put them in your Secret as METRICS_TOKEN, ALERT_WEBHOOK_URL and ALERT_WEBHOOK_TOKEN." }}
{{- end }}
{{- with .Values.secrets.metricsToken }}
{{- if lt (len (toString . | trim)) 32 }}
{{- fail "secrets.metricsToken is shorter than 32 characters. The backend leaves /metrics off with it. Use the output of: openssl rand -hex 32" }}
{{- end }}
{{- end }}
{{- if and .Values.database.existingSecret .Values.secrets.dbPassword }}
{{- fail "database.existingSecret and secrets.dbPassword are both set. Choose one place for the database password." }}
{{- end }}
{{- if .Values.postgresql.enabled }}
{{- if .Values.database.host }}
{{- fail "postgresql.enabled is true and database.host is set. Choose one: the bundled PostgreSQL (leave database.host empty), or your own database (postgresql.enabled false)." }}
{{- end }}
{{- else if not .Values.database.host }}
{{- fail "No database is set. Give your PostgreSQL's address as database.host, or set postgresql.enabled to true for the small bundled one (not meant for production)." }}
{{- end }}
{{- $trust := toString .Values.trustProxy | trim | lower }}
{{- if or (eq $trust "true") (eq $trust "false") }}
{{- fail "trustProxy takes the number of reverse proxies in front of the dashboard (1 for one ingress controller) or their addresses, not true or false: the backend ignores both words, because \"true\" would let any client choose the address the rate limits count." }}
{{- end }}
{{- if and .Values.ingress.enabled (not .Values.ingress.host) }}
{{- fail "ingress.enabled is true and ingress.host is not set. Give the host name of publicUrl, e.g. dashboard.example.com." }}
{{- end }}
{{- end }}
