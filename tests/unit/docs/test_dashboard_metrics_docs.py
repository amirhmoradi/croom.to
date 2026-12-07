"""
What the docs say of the dashboard's metrics for Prometheus and its alerts to a webhook (spec 2026-12-07 dashboard metrics and alerts),
held to the backend: the gauges from the exposition's own list, the numbers from its constants, the formats and the words from the alert
code. Change one and its sentence in the reference, the operator's notes, the README or the spec is to change with it.
"""

import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
BACKEND = REPO / "src" / "croom-dashboard" / "backend" / "src"


def flat(path: Path) -> str:
    return " ".join(path.read_text(encoding="utf-8").split())


REFERENCE = flat(REPO / "docs" / "reference.md")
NOTES = flat(REPO / "deploy" / "dashboard" / "README.md")
README = flat(REPO / "README.md")
SPEC = flat(REPO / "docs" / "superpowers" / "specs" / "2026-12-07-dashboard-metrics-and-alerts-design.md")
ENV_EXAMPLE = (REPO / "deploy" / "dashboard" / ".env.example").read_text(encoding="utf-8")
PROMETHEUS = (BACKEND / "services" / "prometheus.ts").read_text(encoding="utf-8")
ALERTS = (BACKEND / "services" / "alerts.ts").read_text(encoding="utf-8")
LIMITS = (BACKEND / "middleware" / "rateLimit.ts").read_text(encoding="utf-8")
SERVER = (BACKEND / "websocket" / "server.ts").read_text(encoding="utf-8")


def section(text: str, start: str, end: str) -> str:
    return text[text.index(start):text.index(end, text.index(start))]


def gauges() -> list[str]:
    """Every metric the exposition gives, from its own source."""
    room = re.findall(r"\{ name: '(croom_\w+)'|name: '(croom_\w+)',", PROMETHEUS)
    return ["croom_rooms", "croom_rooms_online"] + [a or b for a, b in room]


def test_the_reference_lists_every_gauge_and_no_other():
    assert "export const METRIC_NAMES = ['croom_rooms', 'croom_rooms_online', ...ROOM_GAUGES.map((g) => g.name)];" in PROMETHEUS
    listed = re.findall(r"\| `(croom_\w+)` \|", section(REFERENCE, "### Metrics and alerts from the dashboard", "### The dashboard on Kubernetes"))
    assert listed == gauges() and len(listed) == 7
    assert re.findall(r"\| `(croom_\w+)` \|", SPEC) == gauges()


def test_the_token_is_the_only_guard_and_is_held_to_the_signing_secrets_rule():
    assert "jwtSecretProblem(token)" in PROMETHEUS and "export const JWT_SECRET_MIN_LENGTH = 32;" in (BACKEND / "security.ts").read_text(encoding="utf-8")
    assert "timingSafeEqual(digest(given), digest(token))" in PROMETHEUS and "createHash('sha256')" in PROMETHEUS
    assert "`METRICS_TOKEN`, 32 characters or more, turns on `GET /metrics` in Prometheus's text format." in REFERENCE
    assert "so that token is the only guard of `/metrics`" in REFERENCE and "so that token is the only guard of `/metrics`" in NOTES
    assert "it is compared in constant time (both sides hashed with SHA-256 first), a request without it gets 401" in REFERENCE
    assert "without `METRICS_TOKEN` the route answers 404" in REFERENCE and "without `METRICS_TOKEN` the route answers 404" in NOTES
    # its own counter of the general limit
    assert "export const GENERAL_REQUESTS_PER_MINUTE = 600;" in LIMITS
    assert "with a rate limit of its own (600 requests a minute)" in REFERENCE and "It has a rate limit of its own, 600 requests a minute." in NOTES
    assert "export const MEETING_EVENTS_WINDOW_MS = 24 * 60 * 60 * 1000;" in PROMETHEUS
    assert "for 24 hours at most" in REFERENCE


def test_the_alerts_numbers_are_the_codes():
    assert "export const DEFAULT_OFFLINE_MINUTES = 5;" in ALERTS and "export const MAX_OFFLINE_MINUTES = 24 * 60;" in ALERTS
    assert "export const BACK_AFTER_MS = 60_000;" in ALERTS
    assert "export const RETRY_DELAYS_MS = [10_000, 60_000, 300_000] as const;" in ALERTS
    assert "export const SEND_TIMEOUT_MS = 10_000;" in ALERTS and "export const MAX_QUEUED = 100;" in ALERTS
    assert "export const HEARTBEAT_TIMEOUT_MS = 60_000;" in SERVER
    assert "`ALERT_OFFLINE_MINUTES` (5 unless set, 1 to 1440)" in REFERENCE
    assert "Offline means its WebSocket is gone: closed, or silent for 60 seconds." in REFERENCE
    assert "the back message comes once the room has stayed connected for a minute, and only after an offline message" in REFERENCE
    assert ("A message is sent within 10 seconds or tried again after 10 seconds, 1 minute and 5 minutes when the webhook cannot be "
            "reached or answers 429 or 5xx") in REFERENCE
    assert "Messages go one at a time, and at most 100 wait." in REFERENCE
    assert "A message is tried four times over about six minutes" in NOTES and "minutes outside 1 to 1440" in NOTES


def test_the_formats_and_the_words_are_the_codes():
    assert "export const ALERT_FORMATS = ['json', 'ntfy', 'matrix', 'slack-compatible'] as const;" in ALERTS
    assert "`ALERT_WEBHOOK_FORMAT` is `json` (the default" in REFERENCE and "`ALERT_WEBHOOK_FORMAT` is `json` (the default), `ntfy`, `matrix` or `slack-compatible`" in NOTES
    assert "? `Croom: ${alert.room} has been offline for ${away}.`" in ALERTS
    assert ": `Croom: ${alert.room} is back online after ${away}.`" in ALERTS
    assert '"Croom: Room 7 has been offline for 5 minutes." and "Croom: Room 7 is back online after 12 minutes."' in REFERENCE
    assert "/_matrix/client/v3/rooms/{room id}/send/m.room.message" in REFERENCE
    assert "event: alert.event, room: alert.room, offlineSince: alert.offlineSince.toISOString(), at: alert.at.toISOString(), text," in " ".join(ALERTS.split())
    assert "(the default: `event`, `room`, `offlineSince`, `at` and `text`)" in REFERENCE


def test_what_leaves_is_said_where_people_look_and_the_settings_are_in_the_example():
    assert ("With a webhook set, the dashboard sends it a room's name and whether the room went offline or came back, nothing else.") in README
    assert "The webhook is sent a room's name, whether it went offline or came back, and when; nothing else." in REFERENCE
    assert "The webhook is sent a room's name and whether it went offline or came back, and when, nothing else." in NOTES
    assert "The log never holds the webhook's URL or token." in REFERENCE
    for name in ("METRICS_TOKEN", "ALERT_WEBHOOK_URL", "ALERT_WEBHOOK_FORMAT", "ALERT_WEBHOOK_TOKEN", "ALERT_OFFLINE_MINUTES"):
        assert re.search(rf"^# {name}=", ENV_EXAMPLE, re.M), name            # commented out: off unless set
        assert f"env.{name}" in PROMETHEUS + ALERTS, name


def test_what_was_tried_is_said_and_no_more():
    row = next(line for line in (REPO / "docs" / "reference.md").read_text(encoding="utf-8").splitlines()
               if line.startswith("| The dashboard's metrics for Prometheus"))
    assert ("Tried once in containers, with a scripted room: scraped by Prometheus, the alerts received by ntfy, and the board imported into "
            "Grafana with each of its queries answered; its panels were not looked at.") in row
    assert "The Matrix and Slack-style formats only against the stand-in; never with a fleet of real rooms." in row
    assert ("Tried once in containers: scraped by Prometheus, the alerts received by ntfy, and the board imported into Grafana with each "
            "of its queries answered (its panels were not looked at); the Matrix and Slack-style formats only against a stand-in.") in REFERENCE
    assert "A redirect from the webhook is not followed, and not tried again." in REFERENCE
    assert "redirect: 'manual'" in ALERTS and "the dashboard does not follow redirects" in ALERTS
    assert "const RESERVED = ['/api', '/ws', '/health', '/metrics'];" in (BACKEND / "webapp.ts").read_text(encoding="utf-8")
