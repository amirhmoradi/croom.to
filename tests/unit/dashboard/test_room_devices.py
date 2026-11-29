"""
What the room tells the dashboard of its own devices (spec 2026-11-29 room devices on the dashboard): croom.dashboard.devices, on the real
registry (croom.settings.checkin.Registry) with stand-in devices checking in as the table screen's agent and the door sign do. A fake
clock; the registry's file is in a temporary folder. Nothing here has been run with a real table screen or door sign.
"""

import json

import pytest

from croom.dashboard.devices import MAX_BYTES, MAX_DEVICES, MESSAGE, room_devices, unchanging
from croom.settings.checkin import NOT_BACK, ONLINE_S, UPDATE_WATCH_S, Registry, hash_token

TOUCH = "touch-" + "t" * 26
SIGN = "sign-" + "s" * 27
TOUCH_TOKEN = "k" * 43
SIGN_TOKEN = "j" * 43
COMMIT, NEWER = "a" * 40, "b" * 40
WIFI_PASSWORD = "correct horse battery"
NOT_OWNER = "The door sign is not the panel's device owner: see its setup guide"
CAMERA_OFF = "Camera off: the camera did not start: rtsp://camera:s3cret-camera@10.0.0.20:8554 refused"


class Clock:
    def __init__(self, now=1_800_000_000.0):
        self.now = now

    def __call__(self):
        return self.now


class Ids:
    def __init__(self):
        self.n = 0

    def __call__(self):
        self.n += 1
        return f"{self.n:016x}"


@pytest.fixture
def clock():
    return Clock()


@pytest.fixture
def registry(tmp_path, clock):
    return Registry(tmp_path / "devices.json", clock=clock, new_id=Ids())


def touch(registry, job=None, version=COMMIT, device=TOUCH, name="room7-table"):
    """One check-in of the table screen's agent, as tools/kiosk_agent sends it."""
    return registry.checkin({"id": device, "kind": "touch", "version": version, "name": name,
                             "network": {"ssid": "Office", "address": "10.0.0.9", "mac": "dc:a6:32:00:00:01"}, "job": job},
                            TOUCH_TOKEN, "10.0.0.9")


def sign(registry, job=None, version="7", cannot=None, device=SIGN, name="Room 7 door"):
    """One check-in of the door sign app, as android/door-sign sends it."""
    return registry.checkin({"id": device, "kind": "sign", "version": version, "version_name": "3.0", "name": name,
                             "network": {"ssid": "Office", "address": "10.0.0.20"}, "job": job, "cannot": cannot or {}},
                            SIGN_TOKEN, "10.0.0.20")


def test_the_list_is_the_registrys_as_settings_shows_it_and_holds_these_fields_and_no_other(registry, clock):
    touch(registry)
    registry.allow(TOUCH)
    clock.now += 2
    sign(registry, cannot={"update": NOT_OWNER, "reboot": NOT_OWNER, "camera": CAMERA_OFF})
    registry.allow(SIGN)
    clock.now += 3
    touch(registry)                                        # the table screen goes on checking in; the door sign has just done so

    payload = room_devices(registry, clock)

    assert payload == {
        "devices": [
            {"id": TOUCH, "kind": "touch", "name": "room7-table", "state": "joined", "online": True, "seenSecondsAgo": 0,
             "version": COMMIT, "versionName": "", "cannot": [], "update": None},
            {"id": SIGN, "kind": "sign", "name": "Room 7 door", "state": "joined", "online": True, "seenSecondsAgo": 3,
             "version": "7", "versionName": "3.0", "cannot": ["camera", "reboot", "update"], "update": None},
        ],
        "refused": 0,
        "more": 0,
    }
    # the same devices, in the same order, as the cards of Settings › Software (GET /api/settings/devices)
    assert [d["id"] for d in payload["devices"]] == [d["id"] for d in registry.devices() + registry.waiting()]
    assert MESSAGE == "room_devices"


def test_nothing_secret_is_in_it(registry, clock):
    touch(registry)
    registry.allow(TOUCH)
    sign(registry, cannot={"camera": CAMERA_OFF, "update": NOT_OWNER})
    registry.allow(SIGN)
    # a Wi-Fi change under way on the table screen (its password is the job's argument), and a scan's result with the neighbours' names
    registry.queue(SIGN, "wifi_scan")
    job = sign(registry, cannot={"camera": CAMERA_OFF, "update": NOT_OWNER})["job"]
    sign(registry, job={"id": job["id"], "type": "wifi_scan", "state": "done", "words": "Found 1 network",
                        "result": {"networks": [{"ssid": "Neighbour's Wi-Fi", "signal": 40}]}}, cannot={"camera": CAMERA_OFF})
    registry.queue(TOUCH, "wifi_connect", {"ssid": "New Net", "password": WIFI_PASSWORD})
    touch(registry)

    sent = json.dumps(room_devices(registry, clock))

    kept = json.dumps(registry._devices) + json.dumps(registry.devices())      # what the room itself holds: all of it is there
    for secret in (hash_token(TOUCH_TOKEN), "10.0.0.9", "Office", "dc:a6:32:00:00:01", "Neighbour's Wi-Fi", "New Net", "s3cret-camera"):
        assert secret in kept
        assert secret not in sent
    for never in (TOUCH_TOKEN, SIGN_TOKEN, hash_token(SIGN_TOKEN), WIFI_PASSWORD, "10.0.0.20", "rtsp://", "device owner", "token", "network",
                  "address", "password", "ssid", "words", "Found 1 network"):
        assert never not in sent
    # what a device can't do is named, without its words for why
    assert '"cannot": ["camera"]' in sent


def test_an_update_under_way_and_one_that_failed(registry, clock):
    touch(registry)
    registry.allow(TOUCH)
    sign(registry)
    registry.allow(SIGN)
    registry.queue(TOUCH, "update", {"commit": NEWER})
    registry.queue(SIGN, "update", {"version_code": 8, "sha256": "c" * 64, "size": 4_000_000})

    def updates():
        return {d["id"]: d["update"] for d in room_devices(registry, clock)["devices"]}

    assert updates() == {TOUCH: {"state": "pending", "to": NEWER}, SIGN: {"state": "pending", "to": "8"}}     # asked for, not taken yet

    job = touch(registry)["job"]
    touch(registry, job={"id": job["id"], "state": "running", "words": "Installing"})
    assert updates()[TOUCH] == {"state": "pending", "to": NEWER}
    clock.now += 40
    touch(registry, job={"id": job["id"], "state": "failed",
                         "words": f"The update to {NEWER[:7]} did not happen: git fetch failed. The touch Pi is still on {COMMIT[:7]}"})
    clock.now += 60
    touch(registry)
    assert updates()[TOUCH] == {"state": "failed", "secondsAgo": 60}
    assert "git fetch" not in json.dumps(room_devices(registry, clock))        # the device's words stay on the room's page

    # the door sign takes its update and never comes back: after 5 minutes the room calls it failed, and says so here too
    job = sign(registry)["job"]
    sign(registry, job={"id": job["id"], "state": "running", "words": "Installing"})
    clock.now += UPDATE_WATCH_S - 1
    assert updates()[SIGN] == {"state": "pending", "to": "8"}
    clock.now += 1
    door = next(d for d in room_devices(registry, clock)["devices"] if d["id"] == SIGN)
    assert (door["update"], door["online"], door["seenSecondsAgo"]) == ({"state": "failed", "secondsAgo": 0}, False, UPDATE_WATCH_S)
    assert registry.get(SIGN)["last"]["words"] == NOT_BACK

    # an update that worked, or a reboot since, is no failure
    touch(registry, version=NEWER)
    registry.queue(TOUCH, "reboot")
    job = touch(registry, version=NEWER)["job"]
    touch(registry, version=NEWER, job={"id": job["id"], "state": "done", "words": "Rebooted"})
    assert updates()[TOUCH] is None


def test_devices_waiting_to_join_come_after_those_that_have_and_the_refused_are_counted(registry, clock):
    sign(registry)                                         # asks first, and is left waiting
    clock.now += 1
    touch(registry)
    registry.allow(TOUCH)
    for n in range(3):
        device = f"stranger-{n:020d}"
        touch(registry, device=device, name="?")
        registry.refuse(device)

    payload = room_devices(registry, clock)

    assert [(d["id"], d["state"]) for d in payload["devices"]] == [(TOUCH, "joined"), (SIGN, "waiting")]
    assert payload["refused"] == registry.refused_count() == 3
    assert "stranger" not in json.dumps(payload)           # of a refused device the room keeps its id, and tells nothing


def test_only_the_ages_differ_between_two_looks_at_a_room_where_nothing_happened(registry, clock):
    touch(registry)
    registry.allow(TOUCH)
    sign(registry)
    registry.allow(SIGN)
    first = room_devices(registry, clock)
    clock.now += 5
    touch(registry)                                        # the table screen checks in; the door sign has gone quiet
    second = room_devices(registry, clock)
    assert first != second and unchanging(first) == unchanging(second)
    assert [d["seenSecondsAgo"] for d in second["devices"]] == [0, 5]

    clock.now += ONLINE_S                                  # 25 seconds without the door sign: the room no longer counts it as checking in
    touch(registry)
    third = room_devices(registry, clock)
    assert [d["online"] for d in third["devices"]] == [True, False]
    assert unchanging(third) != unchanging(second)

    clock.now += 3600
    touch(registry)
    assert unchanging(room_devices(registry, clock)) == unchanging(third)      # still gone: nothing new to say but how long

    sign(registry, version="8")                            # back, on another version
    back = room_devices(registry, clock)
    assert unchanging(back) != unchanging(third) and back["devices"][1]["version"] == "8"

    # a failed update's age is an age too
    assert unchanging({"devices": [{"id": "x", "update": {"state": "failed", "secondsAgo": 1}}]}) == \
        unchanging({"devices": [{"id": "x", "update": {"state": "failed", "secondsAgo": 900}}]})


def test_the_message_is_bounded_in_count_and_in_bytes(registry, clock):
    for n in range(MAX_DEVICES + 5):
        device = f"touch-{n:026d}"
        touch(registry, device=device, name=f"table-{n}")
        registry.allow(device)
        clock.now += 1
    payload = room_devices(registry, clock)
    assert (len(payload["devices"]), payload["more"]) == (MAX_DEVICES, 5) == (32, 5)
    assert payload["devices"][0]["id"] == f"touch-{0:026d}"                    # the oldest are kept

    # names and versions as long as the registry lets them be, in characters that take the most bytes
    for n in range(MAX_DEVICES + 5):
        touch(registry, device=f"touch-{n:026d}", name="\U0001F6AA" * 64, version="\U0001F6AA" * 64)
    wide = room_devices(registry, clock)
    assert len(json.dumps({"type": MESSAGE, "payload": wide})) <= MAX_BYTES + 100 < 64 * 1024
    assert 0 < len(wide["devices"]) < MAX_DEVICES and len(wide["devices"]) + wide["more"] == MAX_DEVICES + 5

    assert room_devices(Registry(None, clock=clock), clock) == {"devices": [], "refused": 0, "more": 0}
