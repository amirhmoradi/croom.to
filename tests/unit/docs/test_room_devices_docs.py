"""
What the docs say of a room's table screens and door signs on the dashboard (spec 2026-11-29 room devices on the dashboard), held to the
code: the numbers from the room's and the backend's own constants, the message's fields from what the room builds, the words from the web
app. Change one and its sentence in the reference, the operator's notes or the spec is to change with it.
"""

import re
from pathlib import Path

from croom.dashboard import client as room
from croom.dashboard import devices as report
from croom.settings import checkin
from croom.settings.checkin import Registry

REPO = Path(__file__).resolve().parents[3]
BACKEND = REPO / "src" / "croom-dashboard" / "backend" / "src"
FRONTEND = REPO / "src" / "croom-dashboard" / "frontend" / "src"


def flat(path: Path) -> str:
    """A document as one line: the operator's notes and parts of the reference are wrapped."""
    return " ".join(path.read_text(encoding="utf-8").split())


REFERENCE = flat(REPO / "docs" / "reference.md")
NOTES = flat(REPO / "deploy" / "dashboard" / "README.md")
SPEC = flat(REPO / "docs" / "superpowers" / "specs" / "2026-11-29-room-devices-on-dashboard-design.md")
SERVER = (BACKEND / "websocket" / "server.ts").read_text(encoding="utf-8")
LIST = (BACKEND / "services" / "roomDevices.ts").read_text(encoding="utf-8")
MIGRATIONS = (BACKEND / "migrations.ts").read_text(encoding="utf-8")
WEB = (FRONTEND / "components" / "RoomDevices.tsx").read_text(encoding="utf-8")


def constant(source: str, name: str) -> int:
    """A numeric constant of the backend, as its TypeScript writes it (5_000, 5 * 60 * 1000)."""
    expression = re.search(rf"export const {name} = ([0-9_ *]+);", source).group(1).replace("_", "")
    value = 1
    for factor in expression.split("*"):
        value *= int(factor)
    return value


def test_the_message_has_one_name_and_the_dashboard_says_it_takes_it():
    assert report.MESSAGE == room.MessageType.ROOM_DEVICES.value == "room_devices"
    assert "export const ACCEPTS = ['room_devices'] as const;" in SERVER and "case 'room_devices':" in SERVER
    assert "accepts: ACCEPTS" in SERVER                                         # in auth_success, and nowhere before it
    assert '`auth_success` now carries `"accepts": ["room_devices"]`' in SPEC
    assert "`auth_success` names the message in `accepts`, and a room sends it only to a dashboard that does" in REFERENCE
    assert "the dashboard and the rooms can be updated in either order: an older dashboard is sent nothing it does not know" in REFERENCE


def test_the_fields_the_docs_list_are_the_fields_the_room_sends():
    registry = Registry(None)
    registry.checkin({"id": "t" * 32, "kind": "touch", "version": "a" * 40, "name": "table"}, "k" * 43, "10.0.0.9")
    payload = report.room_devices(registry)
    assert sorted(payload) == ["devices", "more", "refused"]
    fields = sorted(payload["devices"][0])
    assert fields == ["cannot", "id", "kind", "name", "online", "seenSecondsAgo", "state", "update", "version", "versionName"]
    for field in fields + ["refused", "more"]:
        assert f"`{field}`" in SPEC, field
    for field in ("id", "kind", "name", "state", "online", "seenSecondsAgo", "version", "cannot", "update"):
        assert f"`{field}`" in REFERENCE, field
    assert sorted(report.STATES.values()) == ["joined", "waiting"] and "`state` (`joined` or `waiting`)" in REFERENCE
    assert sorted(checkin.KINDS) == ["sign", "touch"] and "`kind` (`touch` or `sign`)" in REFERENCE
    # what a device may say it cannot do, by name, as the spec lists them
    names = sorted(list(checkin.JOBS) + list(checkin.CANNOT_EXTRA))
    assert names == sorted(["update", "reboot", "wifi_scan", "wifi_connect", "wifi_forget", "camera", "sound", "people"])
    assert "`update`, `reboot`, `wifi_scan`, `wifi_connect`, `wifi_forget`, `camera`, `sound`, `people`" in SPEC
    word = re.compile(re.search(r"const WORD = /(.+?)/;", LIST).group(1))        # each is a word the dashboard takes
    assert all(word.fullmatch(name) for name in names + list(checkin.KINDS))
    assert "No token or its hash, no address, no network name, no password and none of a device's own words is in it." in REFERENCE
    assert "It holds no token, address, network name or password." in NOTES


def test_how_often_the_room_sends_it_and_how_often_the_dashboard_takes_it():
    look, refresh = int(room.DEVICES_CHECK_SECONDS), int(room.DEVICES_REFRESH_SECONDS)
    least = constant(SERVER, "ROOM_DEVICES_MIN_INTERVAL_MS") // 1000
    assert (look, refresh, least) == (15, 300, 5) and least < look
    assert f"The room sends the list again when it changes (it looks every {look} seconds) and every {refresh // 60} minutes as a refresh." in REFERENCE
    assert f"one list in {least} seconds from a connection" in REFERENCE
    assert f"a room sends it when it connects, when it changes and every {refresh // 60} minutes" in NOTES
    assert f"the room looks every {look} seconds" in SPEC and f"**every {refresh // 60} minutes** when it has not changed" in SPEC
    assert f"**Once in {least} seconds from a connection**" in SPEC
    assert f"within {checkin.ONLINE_S + look} seconds" in SPEC                   # a device that stops: 20 seconds, then the next look
    assert f"for up to {look} seconds, until the room's next look" in SPEC


def test_the_bounds_are_the_same_on_both_sides():
    most = constant(LIST, "MAX_ROOM_DEVICES")
    assert most == report.MAX_DEVICES == 32
    assert constant(LIST, "MAX_TEXT") == 64 and constant(LIST, "MAX_CANNOT") == 16
    assert len(checkin.JOBS) + len(checkin.CANNOT_EXTRA) <= 16
    assert report.MAX_BYTES * 2 == constant(SERVER, "MAX_MESSAGE_BYTES") == 64 * 1024
    assert f"({most} devices at most, 64 characters a text, one list in 5 seconds from a connection)" in REFERENCE
    assert f"{most} devices at most (`more` counts the rest) and 32 KiB of JSON at most" in SPEC
    assert checkin.MAX_PENDING == 10 and "lets no more than 10 wait to join" in SPEC
    # an id the room takes is an id the dashboard takes
    assert checkin.DEVICE_ID.pattern == "[A-Za-z0-9_-]{16,64}" and "const DEVICE_ID = /^[A-Za-z0-9_-]{16,64}$/;" in LIST


def test_not_seen_is_five_minutes_which_is_what_the_room_gives_a_door_sign_to_come_back_from_an_update():
    not_seen = constant(LIST, "NOT_SEEN_AFTER_MS") // 1000
    assert not_seen == checkin.UPDATE_WATCH_S == 300
    assert (checkin.INTERVAL_S, checkin.ONLINE_S) == (5, 20) and not_seen // checkin.INTERVAL_S == 60
    assert (f"a device that is not seen (it has joined and has not checked in with its room for {not_seen // 60} minutes; devices check in "
            f"every {checkin.INTERVAL_S} seconds, and the room gives a door sign {checkin.UPDATE_WATCH_S // 60} minutes to come back from "
            "an update)") in REFERENCE
    assert f"it has joined and has not checked in with its room for {not_seen // 60} minutes" in NOTES
    assert f"Devices check in every {checkin.INTERVAL_S} seconds (`INTERVAL_S`), and the room's own page calls one quiet after {checkin.ONLINE_S}" in SPEC
    assert f"{not_seen // 60} minutes, sixty check-ins missed" in SPEC
    assert checkin.PENDING_FORGET_S == 600 and "the room forgets one that has gone quiet for 10 minutes" in SPEC
    assert "5 minutes or more" in WEB                                            # the mark's own explanation on the page


def test_where_the_list_is_kept_and_the_step_that_makes_room_for_it():
    assert "id: '002-room-devices'" in MIGRATIONS and 'ALTER TABLE devices ADD COLUMN "roomDevices" JSONB' in MIGRATIONS
    assert "Step `002-room-devices` of `migrations.ts` adds the column to a database that lacks it, empty, and touches no row." in SPEC
    assert 'keeps the newest one of each room, whole, in `devices."roomDevices"`, and removes it with the room' in REFERENCE
    assert "Device.update({ roomDevices, lastSeen: new Date(now) }, { where: { id: connection.deviceId } })" in SERVER
    assert "'Invalid room_devices message'" not in SERVER and "Invalid ${oneLine(message.type)} message" in SERVER
    assert '"Invalid room_devices message"' in SPEC


def test_the_web_apps_words_are_the_ones_the_docs_quote():
    assert "export const NOT_REPORTED = 'This room does not report its devices yet';" in WEB
    for text in (REFERENCE, NOTES, SPEC):
        assert '"This room does not report its devices yet"' in text
    assert '<h2 className="text-lg font-medium mb-1">Devices</h2>' in WEB
    assert "A room's page lists them under **Devices**" in REFERENCE and "page lists them under **Devices**" in NOTES
    for words in ("Checking in", "Not seen since", "Last seen", "Waiting to join", "Not reported"):
        assert words in WEB and words in SPEC, words
    # read-only: the page sends nothing, and says where a device is looked after
    assert "onClick" not in WEB and "useMutation" not in WEB and "api." not in WEB
    assert "under Settings," in WEB and "then Software" in WEB
    assert "on the room's table screen, under **Settings**, then **Software**" in REFERENCE
    assert "on the room's table screen, under **Settings**, then **Software**" in NOTES


def test_the_docs_say_what_was_not_run():
    assert "None of this has been run with a real table Pi or door sign" in REFERENCE
    assert "Nothing of this has been run with a real table Pi or door sign yet." in NOTES
    assert "**Nothing here has been run with a real table screen or door sign.**" in SPEC
    assert "Whether a newer version exists is not shown" in REFERENCE and "**Whether a newer version exists is not shown.**" in SPEC
    from croom.settings import github
    assert github.CACHE_S == 600 and "at most every 10 minutes" in SPEC          # why: the room would spend GitHub's requests
