"""
Tests for croom.dashboard.client against an in-process fake dashboard.

The fake mirrors the Node backend's contract (src/croom-dashboard/backend):
POST /api/provisioning/enroll creates the device row and returns its id and its
device key, once; the WebSocket at /ws says "welcome", speaks
{"type": ..., "payload": {...}} messages, and answers "auth" with
"auth_success" for a device's own key or "auth_error", with a code and words,
otherwise (spec 2026-11-29 dashboard device authentication).
"""

import asyncio
import json
import logging
import os
import secrets
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from aiohttp import web
from aiohttp.test_utils import TestServer

from croom import __version__
from croom.core.config import Config
from croom.core.service import Service
from croom.meeting.providers.base import MeetingState
from croom.dashboard.client import (
    DEVICES_CHECK_SECONDS,
    DEVICES_REFRESH_SECONDS,
    ENROL_AGAIN_HELP,
    MAX_HEARTBEAT_INTERVAL,
    MIN_HEARTBEAT_INTERVAL,
    NO_KEY_GIVEN,
    NOT_ENROLLED,
    TOKEN_REFUSED,
    CommandError,
    ConnectionState,
    DashboardClient,
    load_state,
    save_state,
    token_fingerprint,
    websocket_url,
)

# The backend's own words (websocket/server.ts, ENROL_AGAIN and INVALID_CREDENTIALS)
ENROL_AGAIN = (
    "This dashboard gives each room its own key, and this room has none: it was enrolled before device keys. "
    "Update the room's software if it is older than the dashboard, then enrol the room again with a new token "
    "from the dashboard's Provisioning page."
)
INVALID_CREDENTIALS = (
    "The dashboard does not know this room, or this is not the room's key. If the room was removed from the dashboard "
    "or enrolled again somewhere else, enrol it again with a new token from the dashboard's Provisioning page."
)


class FakeDashboard:
    """Minimal stand-in for the dashboard backend."""

    def __init__(self, known_devices=None, enroll_status=200, auth_behaviour="normal", before_keys=False, accepts=("room_devices",)):
        self.keys = dict(known_devices or {})      # device id -> its key (the real backend keeps the key's hash)
        # What auth_success names as taken beyond the first protocol's messages; None: a dashboard from before it named any
        self.accepts = accepts
        self.keyless = set()                       # devices the dashboard has with no key: enrolled before device keys
        self.before_keys = before_keys             # True: a dashboard from before device keys, which takes a room by its id
        self.enroll_status = enroll_status
        # "normal": answer auth; "error_once": reply {type: error} to the first auth;
        # "silent": never answer auth (the backend's catch-all or a broken proxy).
        self.auth_behaviour = auth_behaviour
        self.auth_count = 0
        self.enroll_requests = []
        self.messages = []
        self.sockets = []
        self.device_counter = 0
        app = web.Application()
        app.router.add_post("/api/provisioning/enroll", self.enroll)
        app.router.add_get("/ws", self.websocket)
        self.server = TestServer(app)

    async def __aenter__(self):
        await self.server.start_server()
        return self

    async def __aexit__(self, *exc):
        await self.server.close()

    @property
    def url(self) -> str:
        return str(self.server.make_url("/")).rstrip("/")

    async def enroll(self, request):
        self.enroll_requests.append(await request.json())
        if self.enroll_status != 200:
            return web.json_response({"error": "Invalid enrollment token"}, status=self.enroll_status)
        self.device_counter += 1
        device_id = f"device-{self.device_counter}"
        self.keys[device_id] = secrets.token_hex(32)
        answer = {
            "deviceId": device_id,
            "config": {"roomName": "Lab"},
            "websocketUrl": "ws://localhost:3001/ws",
            "message": "Device enrolled successfully",
        }
        if not self.before_keys:
            answer["deviceKey"] = self.keys[device_id]
        return web.json_response(answer)

    async def websocket(self, request):
        ws = web.WebSocketResponse()
        await ws.prepare(request)
        self.sockets.append(ws)
        await ws.send_json({"type": "welcome", "payload": {"message": "Connected to Croom Dashboard", "authenticateWithinSeconds": 10}})
        async for msg in ws:
            data = json.loads(msg.data)
            self.messages.append(data)
            if data["type"] == "auth":
                self.auth_count += 1
                if self.auth_behaviour == "silent":
                    continue
                if self.auth_behaviour == "error_once" and self.auth_count == 1:
                    await ws.send_json({"type": "error", "payload": {"message": "Invalid message"}})
                    continue
                device_id = data["payload"].get("deviceId")
                device_key = data["payload"].get("deviceKey")
                if self.before_keys:      # the id alone is enough for it, and "Unknown device" is all it says of one it lacks
                    if device_id in self.keys:
                        await ws.send_json({"type": "auth_success", "payload": {"deviceId": device_id, "config": {}}})
                    else:
                        await ws.send_json({"type": "auth_error", "payload": {"message": "Unknown device"}})
                elif not device_key or device_id in self.keyless:
                    await ws.send_json({"type": "auth_error", "payload": {"code": "enrol_again", "message": ENROL_AGAIN}})
                    await ws.close(code=1008)
                elif self.keys.get(device_id) != device_key:
                    await ws.send_json({"type": "auth_error", "payload": {"code": "invalid_credentials", "message": INVALID_CREDENTIALS}})
                    await ws.close(code=1008)
                else:
                    payload = {"deviceId": device_id, "config": {"roomName": "Lab"}}
                    if self.accepts is not None:
                        payload["accepts"] = list(self.accepts)
                    await ws.send_json({"type": "auth_success", "payload": payload})
        return ws

    def auths(self):
        """Every auth the room sent, as (id, key)."""
        return [(m["payload"].get("deviceId"), m["payload"].get("deviceKey")) for m in self.messages if m["type"] == "auth"]

    async def wait_until(self, condition, timeout: float = 5.0) -> None:
        loop = asyncio.get_running_loop()
        deadline = loop.time() + timeout
        while loop.time() < deadline:
            if condition():
                return
            await asyncio.sleep(0.02)
        raise AssertionError(f"timed out; received {self.messages}")

    def count(self, msg_type: str) -> int:
        return sum(1 for m in self.messages if m["type"] == msg_type)

    def payloads(self, msg_type: str) -> list:
        return [m["payload"] for m in self.messages if m["type"] == msg_type]

    async def wait_for(self, msg_type: str, count: int = 1, timeout: float = 5.0) -> None:
        loop = asyncio.get_running_loop()
        deadline = loop.time() + timeout
        while loop.time() < deadline:
            if self.count(msg_type) >= count:
                return
            await asyncio.sleep(0.02)
        raise AssertionError(f"timed out waiting for {count} x {msg_type!r}; received {self.messages}")


@pytest.fixture(autouse=True)
def fast_heartbeats(monkeypatch):
    """Protocol tests heartbeat every 50 ms; production floors the interval at 5 s."""
    monkeypatch.setattr("croom.dashboard.client.MIN_HEARTBEAT_INTERVAL", 0.0)


class FakeMeeting:
    """The meeting service as the client hears it: state callbacks, and the meeting's platform."""

    def __init__(self, platform="google_meet"):
        self.callbacks = []
        self.current_meeting = SimpleNamespace(platform=platform)

    def add_state_callback(self, callback):
        self.callbacks.append(callback)

    def set(self, state):
        for callback in self.callbacks:
            callback(state)


def make_client(fake: FakeDashboard, tmp_path, meeting=None, **overrides) -> DashboardClient:
    config = {
        "url": fake.url,
        "enrollment_token": "tok-1",
        "room_name": "Lab",
        "heartbeat_interval": 0.05,
        "initial_backoff": 0.05,
        "max_backoff": 0.1,
        "state_file": str(tmp_path / "dashboard-state.json"),
        "device_info": {"name": "Lab", "platform": "pc", "softwareVersion": "2.0.0-dev", "capabilities": {}},
    }
    config.update(overrides)
    return DashboardClient(config=config, meeting=meeting)


class TestWebsocketUrl:
    @pytest.mark.parametrize(
        "dashboard_url, expected",
        [
            ("http://localhost:3001", "ws://localhost:3001/ws"),
            ("https://croom.example.com", "wss://croom.example.com/ws"),
            ("http://10.0.0.5:3001/", "ws://10.0.0.5:3001/ws"),
            ("https://croom.example.com/dashboard/", "wss://croom.example.com/dashboard/ws"),
        ],
    )
    def test_derives_websocket_endpoint(self, dashboard_url, expected):
        assert websocket_url(dashboard_url) == expected


class TestStateFile:
    def test_round_trip_creates_parents_and_restricts_permissions(self, tmp_path):
        path = tmp_path / "nested" / "state.json"
        state = {"device_id": "d1", "device_key": "k" * 64, "dashboard_url": "http://x", "enrolled_at": "now"}
        save_state(path, state)
        assert load_state(path) == state
        assert oct(path.stat().st_mode & 0o777) == "0o600"

    def test_a_file_that_came_back_readable_by_others_is_closed_again(self, tmp_path, caplog):
        path = tmp_path / "state.json"
        save_state(path, {"device_id": "d1", "device_key": "k" * 64, "dashboard_url": "http://x"})
        os.chmod(path, 0o644)    # as a copy from a backup leaves it
        assert load_state(path)["device_key"] == "k" * 64
        assert oct(path.stat().st_mode & 0o777) == "0o600"
        assert "readable by other users (mode 644): set to 600" in caplog.text
        assert "k" * 64 not in caplog.text

    def test_missing_file_is_none(self, tmp_path):
        assert load_state(tmp_path / "missing.json") is None

    def test_corrupt_file_is_ignored(self, tmp_path):
        path = tmp_path / "state.json"
        path.write_text("{not json")
        assert load_state(path) is None

    def test_non_object_file_is_ignored(self, tmp_path):
        path = tmp_path / "state.json"
        path.write_text("[1, 2, 3]")
        assert load_state(path) is None


class TestDashboardClientService:
    def test_is_a_service_named_dashboard(self):
        client = DashboardClient(config={"url": "http://localhost:3001"})
        assert isinstance(client, Service)
        assert client.name == "dashboard"
        assert client.connection_state == ConnectionState.DISCONNECTED
        assert client.device_id is None

    def test_heartbeat_interval_is_clamped_to_backend_timeout(self):
        client = DashboardClient(config={"url": "http://localhost:3001", "heartbeat_interval": 120})
        assert client._heartbeat_interval == MAX_HEARTBEAT_INTERVAL

    def test_heartbeat_interval_has_a_floor(self, monkeypatch, caplog):
        monkeypatch.setattr("croom.dashboard.client.MIN_HEARTBEAT_INTERVAL", 5.0)
        client = DashboardClient(config={"url": "http://localhost:3001", "heartbeat_interval": 0})
        assert client._heartbeat_interval == 5.0
        assert MIN_HEARTBEAT_INTERVAL == 5.0
        assert "heartbeat_interval" in caplog.text
        negative = DashboardClient(config={"url": "http://localhost:3001", "heartbeat_interval": -3})
        assert negative._heartbeat_interval == 5.0

    def test_short_heartbeat_interval_is_kept(self):
        client = DashboardClient(config={"url": "http://localhost:3001", "heartbeat_interval": 10})
        assert client._heartbeat_interval == 10

    async def test_send_while_disconnected_returns_false(self):
        client = DashboardClient(config={"url": "http://localhost:3001"})
        assert await client.send_status("online") is False
        assert await client.send_metrics("system", {"cpu": 1}) is False
        assert await client.send_meeting_event("joined", "abc-defg-hij", "google_meet") is False

    def test_from_config_builds_client_settings(self, tmp_path):
        config = Config()
        config.data_dir = str(tmp_path)
        config.room.name = "Board Room"
        config.dashboard.url = "http://dash.local:3001/"
        config.dashboard.enrollment_token = "tok-9"
        config.dashboard.heartbeat_interval_seconds = 15
        platform_info = SimpleNamespace(device=SimpleNamespace(value="rpi5"))
        capabilities = MagicMock()
        capabilities.to_dict.return_value = {"has_ai": False}

        client = DashboardClient.from_config(config, platform_info, capabilities)

        assert client.config == {
            "url": "http://dash.local:3001/",
            "enrollment_token": "tok-9",
            "room_name": "Board Room",
            "heartbeat_interval": 15,
            "state_file": str(tmp_path / "dashboard-state.json"),
            "device_info": {
                "name": "Board Room",
                "platform": "rpi5",
                "softwareVersion": __version__,
                "capabilities": {"has_ai": False},
            },
        }
        assert client._url == "http://dash.local:3001"


class TestDashboardClientProtocol:
    async def test_enrolls_authenticates_reports_status_and_heartbeats(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        async with FakeDashboard() as fake:
            client = make_client(fake, tmp_path)
            configs = []
            client.on_config_update(configs.append)
            await client.start()
            await fake.wait_for("heartbeat")
            key = fake.keys["device-1"]

            assert fake.enroll_requests == [{
                "token": "tok-1",
                "deviceInfo": {"name": "Lab", "platform": "pc", "softwareVersion": "2.0.0-dev", "capabilities": {}},
            }]
            assert [m["type"] for m in fake.messages[:3]] == ["auth", "status", "heartbeat"]
            # auth carries the id and the key; nothing after it names the device, which the dashboard takes from the connection
            assert fake.messages[0]["payload"] == {"deviceId": "device-1", "deviceKey": key}
            assert fake.messages[1]["payload"] == {"status": "online", "message": f"croom {__version__} on pc"}
            assert fake.messages[2]["payload"] == {}
            assert client.is_connected
            assert client.connection_state == ConnectionState.CONNECTED
            assert client.device_id == "device-1"
            assert client.problem is None
            assert configs == [{"roomName": "Lab"}]
            # The key is in the state file, which only the room's user can read, and nowhere else
            state_file = tmp_path / "dashboard-state.json"
            state = json.loads(state_file.read_text())
            assert state["device_id"] == "device-1"
            assert state["device_key"] == key
            assert state["dashboard_url"] == fake.url
            assert state["token_fingerprint"] == token_fingerprint("tok-1") and "tok-1" not in state_file.read_text()
            assert "enrolled_at" in state
            assert oct(state_file.stat().st_mode & 0o777) == "0o600"
            assert key not in caplog.text and key[:16] not in caplog.text
            assert key not in json.dumps(client.status())
            assert client.status() == {"url": fake.url, "state": "connected", "connected": True, "connected_since": client._connected_at,
                                       "device_id": "device-1", "enrolled": True, "has_key": True, "problem": None}

            await client.stop()
            await fake.wait_for("status", count=2)
            assert fake.messages[-1] == {"type": "status", "payload": {"status": "offline"}}
            assert not client.is_connected
            assert client.connection_state == ConnectionState.DISCONNECTED

    async def test_reuses_saved_enrollment(self, tmp_path):
        async with FakeDashboard(known_devices={"device-9": "key-9"}) as fake:
            save_state(tmp_path / "dashboard-state.json",
                       {"device_id": "device-9", "device_key": "key-9", "dashboard_url": fake.url, "enrolled_at": "earlier"})
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_for("status")
            assert fake.enroll_requests == []
            assert fake.messages[0] == {"type": "auth", "payload": {"deviceId": "device-9", "deviceKey": "key-9"}}
            await client.stop()

    async def test_ignores_state_from_another_dashboard(self, tmp_path):
        async with FakeDashboard(known_devices={"device-9": "key-9"}) as fake:
            save_state(tmp_path / "dashboard-state.json",
                       {"device_id": "device-9", "device_key": "key-9", "dashboard_url": "http://other-dashboard:3001",
                        "enrolled_at": "earlier"})
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_for("status")
            assert len(fake.enroll_requests) == 1
            assert fake.auths() == [("device-1", fake.keys["device-1"])]    # the other dashboard's key is sent to nobody
            await client.stop()

    async def test_no_token_and_not_enrolled_stays_idle(self, tmp_path, caplog):
        async with FakeDashboard() as fake:
            client = make_client(fake, tmp_path, enrollment_token="")
            await client.start()
            await asyncio.sleep(0.2)
            assert fake.enroll_requests == []
            assert fake.messages == []
            assert client.connection_state == ConnectionState.DISCONNECTED
            assert client.problem == NOT_ENROLLED and caplog.text.count(NOT_ENROLLED) == 1
            assert "has no enrollment token" in NOT_ENROLLED and NOT_ENROLLED.endswith(ENROL_AGAIN_HELP)
            await client.stop()

    async def test_enrollment_rejection_retries_until_it_succeeds(self, tmp_path):
        async with FakeDashboard(enroll_status=401) as fake:
            client = make_client(fake, tmp_path)
            await client.start()
            loop = asyncio.get_running_loop()
            deadline = loop.time() + 5
            while len(fake.enroll_requests) < 2 and loop.time() < deadline:
                await asyncio.sleep(0.02)
            assert len(fake.enroll_requests) >= 2
            assert fake.messages == []
            fake.enroll_status = 200
            await fake.wait_for("status")
            assert client.is_connected
            await client.stop()

    async def test_reconnects_after_server_closes_without_reenrolling(self, tmp_path):
        async with FakeDashboard() as fake:
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_for("status")
            await fake.sockets[0].close()
            await fake.wait_for("status", count=2)
            assert fake.auths() == [("device-1", fake.keys["device-1"])] * 2    # the stored key again
            assert len(fake.enroll_requests) == 1
            assert client.is_connected
            await client.stop()

    async def test_malformed_message_does_not_break_the_session(self, tmp_path):
        async with FakeDashboard() as fake:
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_for("status")
            before = fake.count("heartbeat")
            await fake.sockets[-1].send_str("this is not json")
            await fake.sockets[-1].send_json(["not", "an", "object"])
            await fake.sockets[-1].send_json({"type": "something_new", "payload": {}})
            await fake.wait_for("heartbeat", count=before + 2)
            assert client.is_connected
            await client.stop()


    async def test_each_call_reaches_the_dashboard_as_a_joined_and_a_left_with_one_id(self, tmp_path):
        async with FakeDashboard() as fake:
            meeting = FakeMeeting()
            client = make_client(fake, tmp_path, meeting=meeting)
            await client.start()
            await fake.wait_for("status")
            # the meeting service hands on each state once per join it has had, so a state can come twice
            for state in (MeetingState.JOINING, MeetingState.CONNECTED, MeetingState.CONNECTED, MeetingState.LEAVING,
                          MeetingState.IDLE, MeetingState.IDLE):
                meeting.set(state)
            meeting.current_meeting = SimpleNamespace(platform="zoom")
            meeting.set(MeetingState.CONNECTED)
            meeting.set(MeetingState.ERROR)
            await fake.wait_for("meeting_event", count=4)
            await asyncio.sleep(0.1)
            events = [m["payload"] for m in fake.messages if m["type"] == "meeting_event"]
            assert [(e["event"], e["platform"]) for e in events] == [
                ("joined", "google_meet"), ("left", "google_meet"), ("joined", "zoom"), ("left", "zoom"),
            ]
            assert all(sorted(e) == ["event", "meetingId", "platform"] for e in events)    # none names the device
            assert events[0]["meetingId"] == events[1]["meetingId"] != events[2]["meetingId"] == events[3]["meetingId"]
            await client.stop()

class TestDeviceKey:
    """A room and its key (spec 2026-11-29): rooms enrolled before device keys, a refused key, and the way back in."""

    def legacy_state(self, fake, tmp_path):
        """The state file as every room had it before device keys: an id, and nothing to prove it with."""
        save_state(tmp_path / "dashboard-state.json", {"device_id": "old-id", "dashboard_url": fake.url, "enrolled_at": "2026-10-01"})

    async def test_a_room_enrolled_before_keys_is_refused_in_the_dashboards_words_and_says_them(self, tmp_path, caplog):
        async with FakeDashboard() as fake:
            self.legacy_state(fake, tmp_path)
            client = make_client(fake, tmp_path, enrollment_token="")
            await client.start()
            await fake.wait_for("auth")
            await asyncio.sleep(0.3)
            # It speaks as it always did, once: the id alone. The dashboard's answer is what it then says, with what to do
            assert fake.auths() == [("old-id", None)] and fake.enroll_requests == []
            assert [m["type"] for m in fake.messages] == ["auth"]            # nothing is sent after the refusal
            assert client.problem == f"The dashboard refused this room. It said: {ENROL_AGAIN} {ENROL_AGAIN_HELP}"
            assert "it was enrolled before device keys" in client.problem
            assert "create a new token for this room on the dashboard's Provisioning page" in client.problem
            assert "Settings, then AI & dashboard" in client.problem and "restart the room software" in client.problem
            assert caplog.text.count(ENROL_AGAIN) == 1
            assert not client.is_connected and client.status()["has_key"] is False
            # Its enrollment is kept as it was: the dashboard's say-so deletes nothing
            assert load_state(tmp_path / "dashboard-state.json")["device_id"] == "old-id"
            await client.stop()

    async def test_a_room_enrolled_before_keys_enrols_again_with_a_new_token(self, tmp_path):
        async with FakeDashboard() as fake:
            self.legacy_state(fake, tmp_path)
            client = make_client(fake, tmp_path, enrollment_token="new-token")
            await client.start()
            await fake.wait_for("status")
            assert [r["token"] for r in fake.enroll_requests] == ["new-token"]
            assert fake.auths() == [("old-id", None), ("device-1", fake.keys["device-1"])]
            assert client.problem is None and client.is_connected and client.status()["has_key"] is True
            state = load_state(tmp_path / "dashboard-state.json")
            assert (state["device_id"], state["device_key"]) == ("device-1", fake.keys["device-1"])
            # With its key, nothing but auth names the device any more
            assert [m["payload"] for m in fake.messages if m["type"] == "status"][0].keys() == {"status", "message"}
            await client.stop()

    async def test_a_room_enrolled_before_keys_whose_token_was_used_goes_on_saying_what_the_dashboard_said(self, tmp_path, caplog):
        async with FakeDashboard(enroll_status=401) as fake:
            self.legacy_state(fake, tmp_path)
            client = make_client(fake, tmp_path)     # tok-1: the token it enrolled with long ago, still in its config
            await client.start()
            await fake.wait_until(lambda: len(fake.enroll_requests) >= 2)
            assert fake.auths() == [("old-id", None)]
            assert client.problem == f"The dashboard refused this room. It said: {ENROL_AGAIN} {ENROL_AGAIN_HELP}"
            assert caplog.text.count(client.problem) == 1       # said once, not at every retry
            assert TOKEN_REFUSED not in caplog.text and "Enrollment rejected by dashboard (401)" in caplog.text
            await client.stop()

    async def test_a_new_rooms_used_token_is_said_to_be_refused(self, tmp_path, caplog):
        async with FakeDashboard(enroll_status=401) as fake:
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_until(lambda: len(fake.enroll_requests) >= 2)
            assert fake.messages == []
            assert client.problem == TOKEN_REFUSED and TOKEN_REFUSED.endswith(ENROL_AGAIN_HELP)
            assert "a token works once" in TOKEN_REFUSED
            assert caplog.text.count(TOKEN_REFUSED) == 1
            await client.stop()

    async def test_a_dashboard_from_before_device_keys_still_takes_the_room_as_it_always_did(self, tmp_path):
        """Rooms and dashboard can be updated in either order: updated first, a room goes on reporting to the old dashboard."""
        async with FakeDashboard(known_devices={"old-id": ""}, before_keys=True) as fake:
            self.legacy_state(fake, tmp_path)
            meeting = FakeMeeting()
            client = make_client(fake, tmp_path, meeting=meeting)
            await client.start()
            await fake.wait_for("heartbeat")
            meeting.set(MeetingState.CONNECTED)
            await client.send_metrics("occupancy", {"count": 2})
            await fake.wait_for("meeting_event")
            assert fake.auths() == [("old-id", None)] and fake.enroll_requests == []
            assert client.is_connected and client.problem is None
            # Every message names the device, which is what that dashboard goes by
            assert [m["payload"]["deviceId"] for m in fake.messages] == ["old-id"] * len(fake.messages)
            assert {m["type"] for m in fake.messages} == {"auth", "status", "heartbeat", "metrics", "meeting_event"}
            assert client.status()["has_key"] is False and client.status()["enrolled"] is True
            await client.stop()

    async def test_a_new_room_enrolled_by_a_dashboard_from_before_device_keys_is_its_room_without_a_key(self, tmp_path, caplog):
        async with FakeDashboard(before_keys=True) as fake:
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_for("status")
            assert fake.auths() == [("device-1", None)]
            assert client.is_connected and client.problem is None
            assert caplog.text.count(NO_KEY_GIVEN) == 1 and "once the dashboard is updated, this room needs a new token" in NO_KEY_GIVEN
            state = load_state(tmp_path / "dashboard-state.json")
            assert state["device_id"] == "device-1" and "device_key" not in state
            await client.stop()

    @pytest.mark.parametrize("known", [
        {},                                  # the dashboard no longer has the room
        {"device-9": "another-key"},         # the room was enrolled again somewhere else
    ])
    async def test_a_refused_key_is_kept_said_plainly_and_tried_again(self, tmp_path, caplog, known):
        words = INVALID_CREDENTIALS
        async with FakeDashboard(known_devices=known) as fake:
            state = {"device_id": "device-9", "device_key": "key-9", "dashboard_url": fake.url, "enrolled_at": "earlier",
                     "token_fingerprint": token_fingerprint("tok-1")}
            save_state(tmp_path / "dashboard-state.json", state)
            client = make_client(fake, tmp_path)       # its token is the one it used: there is nothing new to enrol with
            await client.start()
            await fake.wait_for("auth", count=2)
            assert fake.auths()[:2] == [("device-9", "key-9")] * 2
            assert fake.enroll_requests == []
            assert not client.is_connected
            assert client.problem == f"The dashboard refused this room. It said: {words} {ENROL_AGAIN_HELP}"
            assert caplog.text.count(client.problem) == 1
            assert "key-9" not in caplog.text
            # The state file is not deleted on the dashboard's say-so
            assert load_state(tmp_path / "dashboard-state.json") == state
            # Put back (from a backup, say), the dashboard knows the key again and the room connects by itself
            fake.keys["device-9"] = "key-9"
            await fake.wait_for("status")
            assert client.is_connected and client.problem is None
            await client.stop()

    async def test_the_dashboards_enrol_again_is_said_in_its_own_words(self, tmp_path, caplog):
        async with FakeDashboard() as fake:
            fake.keyless.add("device-9")      # the dashboard has the room and no key for it: put back from before device keys
            save_state(tmp_path / "dashboard-state.json",
                       {"device_id": "device-9", "device_key": "key-9", "dashboard_url": fake.url,
                        "token_fingerprint": token_fingerprint("tok-1")})
            client = make_client(fake, tmp_path)
            await client.start()
            await fake.wait_for("auth", count=2)
            assert client.problem == f"The dashboard refused this room. It said: {ENROL_AGAIN} {ENROL_AGAIN_HELP}"
            assert "enrol the room again with a new token from the dashboard's Provisioning page" in client.problem
            assert caplog.text.count(ENROL_AGAIN) == 1
            assert fake.enroll_requests == [] and not client.is_connected
            await client.stop()

    async def test_a_refused_room_given_a_new_token_enrols_again(self, tmp_path):
        async with FakeDashboard() as fake:
            save_state(tmp_path / "dashboard-state.json",
                       {"device_id": "device-9", "device_key": "key-9", "dashboard_url": fake.url, "enrolled_at": "earlier",
                        "token_fingerprint": token_fingerprint("old-token")})
            client = make_client(fake, tmp_path, enrollment_token="new-token")
            await client.start()
            await fake.wait_for("status")
            # The key it had is tried first (a new token in the config does not throw a good enrollment away), then the token
            assert fake.auths() == [("device-9", "key-9"), ("device-1", fake.keys["device-1"])]
            assert [r["token"] for r in fake.enroll_requests] == ["new-token"]
            state = load_state(tmp_path / "dashboard-state.json")
            assert (state["device_id"], state["device_key"]) == ("device-1", fake.keys["device-1"])
            assert state["token_fingerprint"] == token_fingerprint("new-token")
            assert client.problem is None
            await client.stop()


class TestCommands:
    """The dashboard's commands are carried out by the handlers the room has, and each is acknowledged."""

    async def started(self, fake, tmp_path, **handlers):
        client = make_client(fake, tmp_path)
        for name, handler in handlers.items():
            client.register_command(name, handler)
        await client.start()
        await fake.wait_for("status")
        return client

    async def ask(self, fake, command, params=None, request_id="req-1"):
        payload = {"command": command, "params": params if params is not None else {}}
        if request_id is not None:
            payload["requestId"] = request_id
        before = fake.count("command_result")
        await fake.sockets[-1].send_json({"type": "command", "payload": payload})
        if request_id is None:
            return None
        await fake.wait_for("command_result", count=before + 1)
        return [m["payload"] for m in fake.messages if m["type"] == "command_result"][-1]

    async def test_a_command_is_acknowledged_with_what_its_handler_answers(self, tmp_path):
        async with FakeDashboard() as fake:
            seen = []

            async def configure(params):
                seen.append(params)
                return {"saved": ["room.name"], "restart": True}

            client = await self.started(fake, tmp_path, configure_room=configure, get_status=lambda params: {"meeting": "idle"})
            assert await self.ask(fake, "configure_room", {"name": "Board Room"}) == {
                "requestId": "req-1", "success": True, "data": {"saved": ["room.name"], "restart": True}}
            assert seen == [{"name": "Board Room"}]
            assert await self.ask(fake, "get_status", request_id="req-2") == {"requestId": "req-2", "success": True, "data": {"meeting": "idle"}}
            await client.stop()

    async def test_a_refusal_is_acknowledged_in_the_rooms_words(self, tmp_path):
        async with FakeDashboard() as fake:
            def refuse(params):
                raise CommandError("Name can't be blank")

            def broken(params):
                raise RuntimeError("/etc/croom/config.yaml: permission denied")

            client = await self.started(fake, tmp_path, configure_room=refuse, get_status=broken)
            assert await self.ask(fake, "configure_room", {"name": ""}) == {"requestId": "req-1", "success": False, "error": "Name can't be blank"}
            # A handler that breaks says so without handing the dashboard the room's paths
            assert await self.ask(fake, "get_status") == {
                "requestId": "req-1", "success": False, "error": "The room could not do it (RuntimeError): see the room's log"}
            await client.stop()

    @pytest.mark.parametrize("command", ["reboot", "restart", "update", "shell", "exec", ""])
    async def test_a_command_the_room_has_no_handler_for_is_refused(self, tmp_path, command):
        async with FakeDashboard() as fake:
            client = await self.started(fake, tmp_path, get_status=lambda params: {})
            answer = await self.ask(fake, command, {"cmd": "id"})
            assert answer == {"requestId": "req-1", "success": False, "error": f"This room does not know the command {command!r}"}
            assert client.is_connected
            await client.stop()

    async def test_a_command_without_a_request_id_is_carried_out_and_not_answered(self, tmp_path):
        async with FakeDashboard() as fake:
            seen = []
            client = await self.started(fake, tmp_path, get_status=lambda params: seen.append(params))
            await self.ask(fake, "get_status", {"a": 1}, request_id=None)
            await fake.wait_until(lambda: seen == [{"a": 1}])
            await asyncio.sleep(0.1)
            assert fake.count("command_result") == 0
            await client.stop()

    async def test_a_slow_command_does_not_hold_the_session(self, tmp_path):
        async with FakeDashboard() as fake:
            release = asyncio.Event()

            async def slow(params):
                await release.wait()
                return {"done": True}

            client = await self.started(fake, tmp_path, configure_room=slow, get_status=lambda params: {"ok": True})
            await fake.sockets[-1].send_json({"type": "command", "payload": {"requestId": "slow", "command": "configure_room", "params": {}}})
            assert (await self.ask(fake, "get_status", request_id="quick"))["requestId"] == "quick"    # answered while the other waits
            beats = fake.count("heartbeat")
            await fake.wait_for("heartbeat", count=beats + 2)
            release.set()
            await fake.wait_for("command_result", count=2)
            results = [m["payload"] for m in fake.messages if m["type"] == "command_result"]
            assert results[-1] == {"requestId": "slow", "success": True, "data": {"done": True}}
            await client.stop()


class Devices:
    """The room's own devices as the client is given them: the payload of a room_devices message, as things are now."""

    def __init__(self):
        self.devices = [{"id": "touch-0123456789abcdef", "kind": "touch", "name": "table", "state": "joined", "online": True,
                         "seenSecondsAgo": 0, "version": "a" * 40, "versionName": "", "cannot": [], "update": None}]
        self.asked = 0
        self.fail = None

    def __call__(self):
        self.asked += 1
        if self.fail is not None:
            raise self.fail
        for device in self.devices:
            device["seenSecondsAgo"] += 1          # time goes by between two looks, and nothing else does
        return {"devices": [dict(device) for device in self.devices], "refused": 0, "more": 0}


class TestRoomDevices:
    """The room tells the dashboard of its own devices: once authenticated, when the list changes, and now and then as a refresh;
    and only a dashboard that said it takes the list (spec 2026-11-29 room devices on the dashboard)."""

    async def started(self, fake, tmp_path, devices, **overrides):
        client = make_client(fake, tmp_path, **{"devices_check_interval": 0.02, "devices_refresh_interval": 60, **overrides})
        client.report_devices(devices)
        await client.start()
        await fake.wait_for("status")
        return client

    async def test_the_list_is_sent_once_authenticated_and_again_only_when_it_changes(self, tmp_path):
        async with FakeDashboard() as fake:
            devices = Devices()
            client = await self.started(fake, tmp_path, devices)
            await fake.wait_for("room_devices")
            assert [m["type"] for m in fake.messages[:3]] == ["auth", "status", "room_devices"]
            # the list as its source gave it, and nothing that names the room: the dashboard takes that from the connection
            assert fake.payloads("room_devices")[0] == {"devices": [dict(devices.devices[0], seenSecondsAgo=1)], "refused": 0, "more": 0}

            await fake.wait_until(lambda: devices.asked >= 6)       # looked at again and again, with only the ages moving
            assert fake.count("room_devices") == 1

            devices.devices[0]["online"] = False                    # the table screen stops checking in
            await fake.wait_for("room_devices", count=2)
            assert fake.payloads("room_devices")[1]["devices"][0]["online"] is False
            devices.devices.append(dict(devices.devices[0], id="sign-0123456789abcdef", kind="sign", state="waiting"))
            await fake.wait_for("room_devices", count=3)
            devices.devices.clear()                                 # both forgotten at the room
            await fake.wait_for("room_devices", count=4)
            assert fake.payloads("room_devices")[3] == {"devices": [], "refused": 0, "more": 0}
            asked = devices.asked
            await fake.wait_until(lambda: devices.asked >= asked + 5)
            assert fake.count("room_devices") == 4
            await client.stop()

    async def test_an_unchanged_list_is_sent_again_as_a_refresh(self, tmp_path):
        async with FakeDashboard() as fake:
            devices = Devices()
            client = await self.started(fake, tmp_path, devices, devices_refresh_interval=0.15)
            await fake.wait_for("room_devices", count=3)
            ages = [m["devices"][0]["seenSecondsAgo"] for m in fake.payloads("room_devices")[:3]]
            assert ages == sorted(ages) and len(set(ages)) == 3     # each refresh carries the ages as they are then
            assert devices.asked > 3 * 3                            # looked at far more often than sent
            await client.stop()

    async def test_it_is_never_sent_more_often_than_the_room_looks(self, tmp_path):
        assert (DEVICES_CHECK_SECONDS, DEVICES_REFRESH_SECONDS) == (15.0, 300.0)
        async with FakeDashboard() as fake:
            devices = Devices()
            client = await self.started(fake, tmp_path, devices, devices_check_interval=30)
            assert DashboardClient(config={})._devices_check == DEVICES_CHECK_SECONDS
            await fake.wait_for("room_devices")
            devices.devices[0]["version"] = "b" * 40                # a change, the moment after the list went out
            await fake.wait_for("heartbeat", count=fake.count("heartbeat") + 3)
            assert (fake.count("room_devices"), devices.asked) == (1, 1)
            await client.stop()

    @pytest.mark.parametrize("fake", [
        dict(accepts=None),                       # a dashboard with device keys, from before it took the list
        dict(accepts=[]),
        dict(accepts=["something_else", 7]),
        dict(accepts="room_devices"),             # not a list of names: not a dashboard that said so
        dict(before_keys=True),                   # a dashboard from before device keys
    ])
    async def test_a_dashboard_that_does_not_say_it_takes_the_list_is_not_sent_it(self, tmp_path, caplog, fake):
        caplog.set_level(logging.INFO)
        async with FakeDashboard(**fake) as fake:
            devices = Devices()
            client = await self.started(fake, tmp_path, devices)
            await fake.wait_for("heartbeat", count=3)
            assert fake.count("room_devices") == 0 and devices.asked == 0
            assert {m["type"] for m in fake.messages} == {"auth", "status", "heartbeat"}     # all an older dashboard ever heard
            assert caplog.text.count("This dashboard does not take the room's list of its own devices") == 1
            assert client.is_connected
            await client.stop()

    async def test_a_room_with_no_devices_to_tell_of_sends_nothing(self, tmp_path):
        async with FakeDashboard() as fake:
            client = make_client(fake, tmp_path)        # its room page is off: nothing checks in with it
            await client.start()
            await fake.wait_for("heartbeat", count=3)
            assert fake.count("room_devices") == 0
            await client.stop()

    async def test_the_list_is_sent_again_on_every_new_connection(self, tmp_path):
        async with FakeDashboard() as fake:
            devices = Devices()
            client = await self.started(fake, tmp_path, devices)
            await fake.wait_for("room_devices")
            await fake.sockets[-1].close()
            await fake.wait_for("auth", count=2)
            await fake.wait_for("room_devices", count=2)            # unchanged, and still the first thing the new connection says
            types = [m["type"] for m in fake.messages]
            second = len(types) - 1 - types[::-1].index("auth")
            assert types[second:second + 3] == ["auth", "status", "room_devices"]
            await client.stop()
            asked = devices.asked
            await asyncio.sleep(0.1)
            assert devices.asked == asked                           # stopped: the room is not asked for its devices any more

    async def test_a_list_that_cannot_be_read_is_said_once_and_the_room_stays_connected(self, tmp_path, caplog):
        async with FakeDashboard() as fake:
            devices = Devices()
            devices.fail = OSError("devices.json")
            client = await self.started(fake, tmp_path, devices)
            await fake.wait_until(lambda: devices.asked >= 4)
            assert fake.count("room_devices") == 0 and client.is_connected
            assert caplog.text.count("The room's own devices could not be listed for the dashboard: OSError: devices.json") == 1
            devices.fail = None
            await fake.wait_for("room_devices")
            await client.stop()

    async def test_the_dashboards_refusal_of_a_list_is_logged_and_the_session_goes_on(self, tmp_path, caplog):
        async with FakeDashboard() as fake:
            devices = Devices()
            client = await self.started(fake, tmp_path, devices)
            await fake.wait_for("room_devices")
            await fake.sockets[-1].send_json({"type": "error", "payload": {"message": "Invalid room_devices message"}})
            devices.devices[0]["version"] = "b" * 40
            await fake.wait_for("room_devices", count=2)
            assert "Dashboard error: Invalid room_devices message" in caplog.text
            assert client.is_connected
            await client.stop()


class TestAuthPhase:
    async def test_error_reply_before_auth_ends_the_session_and_retries(self, tmp_path):
        async with FakeDashboard(auth_behaviour="error_once") as fake:
            client = make_client(fake, tmp_path)
            await client.start()
            try:
                await fake.wait_for("status")
                assert fake.auth_count == 2
                assert len(fake.enroll_requests) == 1
                assert client.is_connected
            finally:
                await client.stop()

    async def test_silent_dashboard_times_out_the_auth_phase_and_retries(self, tmp_path):
        async with FakeDashboard(auth_behaviour="silent") as fake:
            client = make_client(fake, tmp_path, auth_timeout=0.1)
            await client.start()
            try:
                loop = asyncio.get_running_loop()
                deadline = loop.time() + 5
                while fake.auth_count < 2 and loop.time() < deadline:
                    await asyncio.sleep(0.02)
                assert fake.auth_count >= 2
                assert not client.is_connected
                assert client.connection_state != ConnectionState.CONNECTED
            finally:
                await client.stop()
