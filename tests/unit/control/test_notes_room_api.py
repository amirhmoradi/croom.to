"""Meeting notes of a meeting in the room, at the room's routes (spec 2026-11-30 AI in the room, section 9, phase 2), against the running
listeners (plain HTTP and HTTPS, with real handshakes), phase 1's stand-in services and a fake pw-record:

- /api/status says that notes are on, and paused, and nothing else; a room that offers no notes has no key for them;
- the code (the link and its QR code) goes to the room's allowed table screen over HTTPS only, and notes start only there;
- the notes page is served on the HTTPS port only; a wrong link, and any notes path on the plain HTTP port, are the 404 of any unknown
  path; Delete now deletes;
- the access log and the journal never hold a notes link; a join stops the notes first; the dashboard learns nothing.
"""

import json
import logging
import ssl
from pathlib import Path

import aiohttp
import pytest

from croom.control.https import RoomHttps
from croom.control.service import ControlService
from croom.core.config import NotesConfig
from croom.core.logs import NOTES_LOGGER
from croom.notes.room import RoomNotes
from croom.notes.store import NotesStore, new_link
from croom.settings.checkin import Registry
from tests.unit.control.test_devices_api import HEADER, TOUCH, checkin_body
from tests.unit.control.test_service import StubKeyboard, StubMeeting, no_room_devices
from tests.unit.notes.fake_pw_record import FakePwRecord
from tests.unit.notes.stand_in import KEY, SHORT_REPLY, Services


@pytest.fixture
async def services():
    """Phase 1's stand-in services, on this machine only."""
    from aiohttp.test_utils import TestServer
    stand_in = Services()
    server = TestServer(stand_in.app, host="127.0.0.1")
    await server.start_server()
    stand_in.base = str(server.make_url("")).rstrip("/")
    yield stand_in
    await server.close()


class Clock:
    def __init__(self):
        self.now = 1_764_500_000.0

    def __call__(self):
        return self.now

    async def sleep(self, seconds):
        self.now += seconds


class Room:
    """A running room with HTTPS, a table screen at 127.0.0.1 (allowed, or not), and Meeting notes on the stand-in services."""

    def __init__(self, tmp_path, services, enabled=True, allowed=True, **settings):
        self.tmp_path, self.allowed = tmp_path, allowed
        self.config = NotesConfig(enabled=enabled, speech_address=services.openai_address, speech_model="whisper-large-v3",
                                  text_address=services.openai_address, text_model="llama3.3")
        self.folder = tmp_path / "run" / "croom-notes"
        self.folder.mkdir(parents=True)
        self.clock = Clock()
        self.fake = FakePwRecord()
        self.notes = RoomNotes(lambda: self.config, NotesStore(tmp_path / "notes", clock=self.clock),
                               keys=lambda path: {"speech": KEY, "text": KEY}, spawn=self.fake, folder=lambda: self.folder,
                               clock=self.clock, sleep=self.clock.sleep, max_piece_s=10.0)
        self.registry = Registry(None)
        self.meeting = StubMeeting()
        self.service = ControlService(
            config={"host": "127.0.0.1", "port": 0, "room_name": "Lab", "settings_file": str(tmp_path / "control-settings.json"),
                    "https_port": 0, "https_dir": str(tmp_path / "https"), **settings},
            meeting=self.meeting, find_devices=no_room_devices, keyboard=StubKeyboard(), registry=self.registry, notes=self.notes,
            https=RoomHttps(tmp_path / "https", names=lambda: ["127.0.0.1", "localhost"], hostname="croom-room"),
            addresses=lambda port, host: {"url": None, "name_url": None})
        self.context = None

    async def __aenter__(self):
        await self.service.start()
        self.context = ssl.create_default_context(cafile=str(self.tmp_path / "https" / "authority.pem"))
        status, _ = await self.post("/api/devices/checkin", checkin_body(), headers=HEADER, secure=False)
        assert status == 200
        if self.allowed:
            self.registry.allow(TOUCH)
        return self

    async def __aexit__(self, *exc):
        await self.service.stop()

    def url(self, path, secure=True):
        port = self.service.https_bound_port if secure else self.service.bound_port
        return f"{'https' if secure else 'http'}://127.0.0.1:{port}{path}"

    async def get(self, path, secure=True, raw=False):
        async with aiohttp.ClientSession() as session:
            async with session.get(self.url(path, secure), ssl=self.context if secure else None) as response:
                body = await response.read()
                return (response.status, body, response.headers) if raw else (response.status, json.loads(body))

    async def post(self, path, body=None, secure=True, headers=None):
        async with aiohttp.ClientSession() as session:
            async with session.post(self.url(path, secure), json=body if body is not None else {}, ssl=self.context if secure else None,
                                    headers=headers) as response:
                text = await response.read()
                try:
                    return response.status, json.loads(text)
                except ValueError:
                    return response.status, text


async def test_a_room_that_offers_no_notes_says_nothing_of_them(tmp_path, services):
    async with Room(tmp_path, services, enabled=False) as room:
        status, answer = await room.get("/api/status", secure=False)
        assert "notes" not in answer
        assert (await room.get("/api/notes"))[1] == {"offered": False, "state": "off"}
        status, answer = await room.post("/api/notes/start")
        assert status == 409 and answer["code"] == "off" and room.fake.calls == []


async def test_status_says_that_notes_are_on_and_paused_and_nothing_else(tmp_path, services):
    async with Room(tmp_path, services) as room:
        assert (await room.get("/api/status", secure=False))[1]["notes"] == {"on": False, "paused": False}
        status, card = await room.post("/api/notes/start")
        assert status == 200 and card["state"] == "listening"
        link = card["code"]["link"]
        for secure in (False, True):
            status, raw, _ = await room.get("/api/status", secure=secure, raw=True)
            answer = json.loads(raw)
            assert answer["notes"] == {"on": True, "paused": False}
            assert "/notes/" not in raw.decode() and link.rsplit("/", 2)[1] not in raw.decode()
        await room.post("/api/notes/pause", {"paused": True}, secure=False)        # anyone at the table, with no PIN
        assert (await room.get("/api/status", secure=False))[1]["notes"] == {"on": True, "paused": True}
        await room.post("/api/notes/stop", {"write": False}, secure=False)
        assert (await room.get("/api/status", secure=False))[1]["notes"] == {"on": False, "paused": False}


async def test_the_code_goes_to_the_allowed_table_screen_over_https_only(tmp_path, services):
    async with Room(tmp_path, services) as room:
        status, card = await room.get("/api/notes", secure=False)
        assert card["can_start"] is False and card["screen"] == {"table": True, "secure": False}
        status, answer = await room.post("/api/notes/start", secure=False)
        assert status == 403 and answer["code"] == "table" and room.fake.calls == []
        status, card = await room.get("/api/notes")
        assert card["can_start"] is True and card["code"] is None
        assert card["where"] == {"speech": "127.0.0.1, on this network", "text": "127.0.0.1, on this network"}
        await room.post("/api/notes/start")
        status, card = await room.get("/api/notes")
        code = card["code"]
        assert code["link"].startswith(f"https://127.0.0.1:{room.service.https_bound_port}/notes/") and len(code["link"].split("/")) == 6
        assert code["qr"] and all(set(row) <= {"0", "1"} for row in code["qr"])
        assert (await room.get("/api/notes", secure=False))[1]["code"] is None         # never in the clear
        room.registry.refuse(TOUCH)                                                      # refused in Settings: no longer the table
        status, card = await room.get("/api/notes")
        assert card["code"] is None and card["screen"]["table"] is False and card["state"] == "listening"
        status, answer = await room.post("/api/notes/stop", {"write": False})              # anyone may stop
        assert status == 200 and answer["state"] == "ready"


async def test_a_screen_that_is_not_the_table_starts_nothing(tmp_path, services):
    async with Room(tmp_path, services, allowed=False) as room:
        status, answer = await room.post("/api/notes/start")
        assert status == 403 and answer["code"] == "table" and room.fake.calls == []


async def test_a_room_in_a_call_offers_no_notes_and_a_join_stops_them_first(tmp_path, services):
    async with Room(tmp_path, services) as room:
        await room.post("/api/notes/start")
        status, answer = await room.post("/api/meeting/join", {"url": "https://zoom.us/j/5550000555?pwd=abc"}, secure=False)
        assert status == 202 and answer["notes_stopped"] is True
        assert room.notes.state in ("writing", "written") and room.notes._outcome["why"] == "call"
        await room.notes.written()
        from croom.meeting.providers.base import MeetingState
        room.meeting.state = MeetingState.CONNECTED
        status, answer = await room.post("/api/notes/start")
        assert status == 409 and answer["code"] == "call"


async def test_the_notes_page_is_on_the_https_port_only_and_a_wrong_link_is_any_404(tmp_path, services):
    async with Room(tmp_path, services) as room:
        await room.post("/api/notes/start")
        link = (await room.get("/api/notes"))[1]["code"]["link"]
        path = "/notes/" + link.split("/notes/")[1]
        _, link_id, key = path.rsplit("/", 2)
        status, body, headers = await room.get(path, raw=True)
        assert status == 200 and b'"state": "waiting"' in body
        assert headers["Referrer-Policy"] == "no-referrer" and headers["Cache-Control"] == "no-store"
        assert "frame-ancestors 'none'" in headers["Content-Security-Policy"]
        unknown = await room.get("/no-such-page", raw=True)
        assert unknown[0] == 404
        other_key = key[:-2] + ("AA" if key[-2:] != "AA" else "AQ")
        for asked, secure in ((path, False), (f"/notes/{link_id}/{other_key}", True), (f"/notes/{link_id[::-1]}/{key}", True),
                              ("/notes/x/y", True), (f"/notes/{link_id}/{key}x", True)):
            status, body, headers = await room.get(asked, secure=secure, raw=True)
            assert (status, body, headers.get("Content-Type")) == (unknown[0], unknown[1], unknown[2].get("Content-Type")), asked
        status, _ = await room.post(path + "/delete", secure=False)
        assert status == 404                                                      # nor on the plain port, to delete


async def test_written_notes_open_with_their_link_and_delete_now_deletes_them(tmp_path, services):
    async with Room(tmp_path, services) as room:
        await room.post("/api/notes/start")
        path = "/notes/" + (await room.get("/api/notes"))[1]["code"]["link"].split("/notes/")[1]
        await room.post("/api/notes/stop", {"write": True})
        await room.notes.written()
        status, body, _ = await room.get(path, raw=True)
        page = body.decode()
        assert status == 200 and SHORT_REPLY in page and '"where": "In the room"' in page and '"state": "notes"' in page
        assert (await room.get("/api/notes"))[1]["code"] is None                  # written: the table shows no code any more
        status, answer = await room.post(path + "/delete")
        assert status == 200 and answer == {"deleted": True} and room.notes.store.count() == 0
        assert (await room.get(path, raw=True))[0] == 404


async def test_notes_with_markup_cannot_close_the_script_that_carries_them(tmp_path, services):
    async with Room(tmp_path, services) as room:
        link_id, key = new_link()
        room.notes.store.save(link_id, key, {"notes": "</script><script>alert(1)</script> & <b>", "words": []}, room.clock.now + 60)
        status, body, _ = await room.get(f"/notes/{link_id}/{key}", raw=True)
        assert status == 200 and b"</script><script>alert" not in body and b"\\u003c/script\\u003e" in body


async def test_the_access_log_and_the_journal_never_hold_a_notes_link(tmp_path, services, caplog):
    caplog.set_level(logging.INFO, logger="aiohttp.access")
    caplog.set_level(logging.INFO, logger=NOTES_LOGGER)
    async with Room(tmp_path, services) as room:
        await room.post("/api/notes/start")
        path = "/notes/" + (await room.get("/api/notes"))[1]["code"]["link"].split("/notes/")[1]
        _, link_id, key = path.rsplit("/", 2)
        async with aiohttp.ClientSession() as session:
            async with session.get(room.url("/static/style.css"), ssl=room.context, headers={"Referer": room.url(path)}) as response:
                assert response.status == 200
        await room.get(path, raw=True)
        await room.get(path, secure=False, raw=True)
        await room.post("/api/notes/stop", {"write": True})
        await room.notes.written()
        await room.get(path, raw=True)
        await room.post(path + "/delete")
    access = [r.getMessage() for r in caplog.records if r.name == "aiohttp.access"]
    journal = [r.getMessage() for r in caplog.records if r.name == NOTES_LOGGER]
    assert any('"GET /notes/… HTTP/1.1" 200' in line for line in access) and any("/static/style.css" in line for line in access)
    everything = "\n".join(r.getMessage() for r in caplog.records)
    assert link_id not in everything and key not in everything and path not in everything
    assert journal and SHORT_REPLY not in "\n".join(journal)


def test_the_dashboard_learns_nothing_of_the_notes():
    """No file of the dashboard client refers to the notes: what it sends the dashboard (its status, its metrics, a meeting's start and
    end, the room's devices) has nothing of them."""
    folder = Path(__file__).resolve().parents[3] / "src" / "croom" / "dashboard"
    for source in folder.rglob("*.py"):
        assert "notes" not in source.read_text(encoding="utf-8").lower(), source.name


@pytest.mark.parametrize("route", ["/api/notes/pause", "/api/notes/stop"])
async def test_pause_and_stop_say_what_they_need(tmp_path, services, route):
    async with Room(tmp_path, services) as room:
        status, answer = await room.post(route, {"x": 1}, secure=False)
        assert status == 400
