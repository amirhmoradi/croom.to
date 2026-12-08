"""
What the docs say of how a room proves itself to the dashboard (spec 2026-11-29 dashboard device authentication), held to the code:
the numbers from the backend's own constants, the codes and words from where they are written, the file the room keeps its key in.
Change one and its sentence in the reference, the operator's notes or SECURITY.md is to change with it.
"""

import re
from pathlib import Path

from croom.dashboard import client as room
from croom.dashboard.commands import ROOM_SETTINGS
from croom.settings.checks import NAMES
from croom.settings.schema import BY_PATH

REPO = Path(__file__).resolve().parents[3]
BACKEND = REPO / "src" / "croom-dashboard" / "backend" / "src"
FRONTEND = REPO / "src" / "croom-dashboard" / "frontend" / "src"


def flat(path: Path) -> str:
    """A document as one line: the operator's notes and parts of the reference are wrapped."""
    return " ".join(path.read_text(encoding="utf-8").split())


REFERENCE = flat(REPO / "docs" / "reference.md")
NOTES = flat(REPO / "deploy" / "dashboard" / "README.md")
SECURITY = flat(REPO / "SECURITY.md")
SPEC = flat(REPO / "docs" / "superpowers" / "specs" / "2026-11-29-dashboard-device-authentication-design.md")
SERVER = (BACKEND / "websocket" / "server.ts").read_text(encoding="utf-8")
PROVISIONING = (BACKEND / "routes" / "provisioning.ts").read_text(encoding="utf-8")
SECURITY_TS = (BACKEND / "security.ts").read_text(encoding="utf-8")


def constant(source: str, name: str) -> int:
    """A numeric constant of the backend, as its TypeScript writes it (10_000, 64 * 1024)."""
    expression = re.search(rf"export const {name} = ([0-9_ *]+);", source).group(1).replace("_", "")
    value = 1
    for factor in expression.split("*"):
        value *= int(factor)
    return value


def ts_string(source: str, name: str) -> str:
    """A string constant of the backend that is written as quoted pieces joined with +."""
    body = re.search(rf"export const {name} =\s*(.*?);\n", source, re.S).group(1)
    return "".join(piece[1:-1].replace("\\'", "'") for piece in re.findall(r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"", body))


def test_the_ten_seconds_and_the_minute_are_the_backends():
    auth, command, silent = (constant(SERVER, name) // 1000 for name in ("AUTH_TIMEOUT_MS", "COMMAND_TIMEOUT_MS", "HEARTBEAT_TIMEOUT_MS"))
    assert (auth, command, silent) == (10, 10, 60)
    assert f"Within {auth} seconds of connecting the room must send `auth` with `deviceId` and `deviceKey`, or the connection is closed" in REFERENCE
    assert f'a 504 "The room did not acknowledge within {command} seconds"' in REFERENCE
    assert f"A room silent for {silent} seconds is dropped." in REFERENCE
    assert f"a room has {auth} seconds to prove itself with that key or the connection is closed" in NOTES
    assert f"both wait up to {command} seconds for the room's own answer" in NOTES
    assert constant(SERVER, "POLICY_VIOLATION") == 1008 and "(close code 1008)" in REFERENCE
    # the room waits longer for the answer to its auth than the dashboard gives it to send one
    assert room.AUTH_TIMEOUT_SECONDS > auth and room.MAX_HEARTBEAT_INTERVAL < silent


def test_a_tokens_life_is_the_backends():
    default, longest = constant(PROVISIONING, "DEFAULT_TOKEN_HOURS"), constant(PROVISIONING, "MAX_TOKEN_HOURS")
    assert (default, longest) == (24, 168)
    assert f"it works once, and for {default} hours ({longest} at most, `expiresInHours`); the database keeps only its SHA-256" in REFERENCE
    assert f"works once, and for {default} hours; the database keeps only its SHA-256" in NOTES
    assert "createHash('sha256')" in (BACKEND / "services" / "deviceCredentials.ts").read_text(encoding="utf-8")
    assert "timingSafeEqual" in (BACKEND / "services" / "deviceCredentials.ts").read_text(encoding="utf-8")
    assert "the key is compared in constant time with the stored hash" in REFERENCE
    assert "kept by the dashboard only as a hash (SHA-256)" in SECURITY
    assert "Devices are identified to the dashboard by their id alone" not in SECURITY


def test_the_refusal_codes_and_the_words_for_a_room_from_before_keys_are_the_backends():
    codes = set(re.findall(r"refuse\(ws, '(\w+)'", SERVER))
    assert codes == {"enrol_again", "invalid_credentials", "auth_required", "auth_timeout"}
    assert "`auth_error` with a `code` (`enrol_again`, `invalid_credentials`, `auth_required`, `auth_timeout`)" in REFERENCE
    assert set(room.REFUSED_CODES) == {"enrol_again", "invalid_credentials"}
    words = ts_string(SERVER, "ENROL_AGAIN")
    assert "enrol the room again with a new token from the dashboard's Provisioning page" in words
    assert words in SPEC                                   # the spec quotes the refusal whole
    assert "refuses it with `enrol_again`, whose words the room logs and shows under **Settings**, then **Check**, then **Dashboard**" in REFERENCE
    assert "there is no fallback to the old handshake" in REFERENCE


def test_rooms_and_dashboard_update_in_either_order_because_a_room_without_a_key_speaks_as_it_did():
    keyed, keyless = room.DashboardClient(config={}), room.DashboardClient(config={})
    keyed._device_id, keyed._device_key = "d1", "k" * 64
    keyless._device_id = "d1"
    assert keyed._named({"status": "online"}) == {"status": "online"}                        # with a key: only auth names the device
    assert keyless._named({"status": "online"}) == {"deviceId": "d1", "status": "online"}    # without: as before device keys
    assert "the dashboard and the rooms can be updated in either order" in REFERENCE
    assert "still speaks as rooms did then, its id in `auth` and in every message" in REFERENCE
    assert "the dashboard and the rooms can be updated in either order" in NOTES
    assert "its software must be updated before it can" in NOTES
    assert "this room needs a new token from its Provisioning page" in room.NO_KEY_GIVEN


def test_the_rooms_key_is_where_the_docs_say():
    state_file = re.search(r'"state_file": str\(config\.resolve_data_dir\(\) / "([\w.-]+)"\)', (REPO / "src/croom/dashboard/client.py").read_text()).group(1)
    assert state_file == "dashboard-state.json"
    assert "os.chmod(tmp_name, 0o600)" in (REPO / "src/croom/dashboard/client.py").read_text()
    assert f"keeps with its id in `{state_file}` under the data directory, mode 600, never in the config and never in the log" in REFERENCE
    assert f"the room keeps in `{state_file}` in its data directory (mode 600)" in NOTES
    # the room's own words send people to the pages that exist
    assert "the dashboard's Provisioning page" in room.ENROL_AGAIN_HELP and "Settings, then AI & dashboard" in room.ENROL_AGAIN_HELP
    assert BY_PATH["dashboard.enrollment_token"].label == "Enrollment token" and "as the Enrollment token" in room.ENROL_AGAIN_HELP
    assert "Rooms that must enrol again" in (FRONTEND / "pages" / "Provisioning.tsx").read_text(encoding="utf-8")
    assert "**Rooms that must enrol again**" in REFERENCE and "**Rooms that must enrol again**" in NOTES
    assert "Create token" in (FRONTEND / "pages" / "Provisioning.tsx").read_text(encoding="utf-8") and "**Create token**" in NOTES


def test_the_two_commands_and_nothing_else():
    devices = (BACKEND / "routes" / "devices.ts").read_text(encoding="utf-8")
    assert re.search(r"export const COMMANDS = \['get_status'\] as const;", devices) and "'configure_room'" in devices
    assert sorted(ROOM_SETTINGS) == ["location", "name"]             # no time zone: nothing in the room reads it
    assert '`POST /api/devices/{id}/command` with `{"command": "get_status"}` reads the room\'s status' in REFERENCE
    assert "`PUT /api/devices/{id}` with `roomName`, `location` or both sends `configure_room`" in REFERENCE
    assert "The room's time zone is not sent" in REFERENCE
    assert "There is no shell, no reboot and no software update from the dashboard." in REFERENCE
    assert "The dashboard cannot reboot or update a room, or run a command on it." in NOTES
    # a name and a location wait for a restart on the room, as the reference says of them
    assert BY_PATH["room.name"].live is False and BY_PATH["room.location"].live is False
    assert "apply on the room after its software restarts" in REFERENCE


def test_the_signing_secret_and_the_database_upgrade():
    assert constant(SECURITY_TS, "JWT_SECRET_MIN_LENGTH") == 32
    assert "needs `JWT_SECRET`, 32 characters or more" in REFERENCE
    assert "a real secret, 32 characters or more and not the placeholder from `.env.example`" in NOTES
    for problem in ("is not set", "is still a placeholder", "is shorter than ${JWT_SECRET_MIN_LENGTH} characters"):
        assert problem in SECURITY_TS
    assert "`JWT_SECRET is not set` (or `is still a placeholder`, or `is shorter than 32 characters`)" in NOTES
    assert (BACKEND / "migrations.ts").is_file()
    for text in (REFERENCE, NOTES):
        assert "src/croom-dashboard/backend/src/migrations.ts" in text
        assert "no database migrations" not in text and "never alters existing ones" not in text
    assert "deletes no row" in NOTES and "which delete no row" in REFERENCE


def test_the_dashboard_check_is_one_of_the_rooms_checks():
    assert NAMES[-4:-2] == ("dashboard", "https")                          # (HTTPS came after it: spec 2026-11-29; building systems and Report a problem after that)
    assert '{ key: "dashboard", label: "Dashboard", icon: "layout" }' in (REPO / "src/croom/control/static/settings-tools.js").read_text(encoding="utf-8")
    assert "**Calendar**, **TV**, **Laptop switch**, **Google sign-in**, **Zoom keys**, **Dashboard**, **HTTPS**, **Building systems** and **Report a problem**: one button each" in REFERENCE
