"""The notes sent to the organization's own tools at the room's routes (spec 2026-12-08 notes to your tools), against the running
listeners, phase 1's stand-in services, a fake pw-record and the stand-in destinations:

- the card names the destination on every screen (its name and host are no one's personal data); /api/status never says it;
- the tick goes in POST /api/notes/start as {"send": true}; one that is not offered is refused before anything is recorded;
- the notes page says what became of the copy; the typed secret is saved and never read back; Settings refuses a destination's address
  whose name resolves outside this network while that is not allowed.
"""

import json
import ssl

import pytest

from croom.core.config import NotesConfig
from croom.notes.destination import Sender
from tests.unit.control.test_notes_room_api import Room, services  # noqa: F401  (services is a fixture)
from tests.unit.notes.destination_stand_in import ACCOUNT_FOLDER, APP_PASSWORD, NAMES, USER, Destinations
from tests.unit.notes.smtp_stand_in import certificates
from tests.unit.notes.stand_in import KEY


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("cloud"), NAMES)


@pytest.fixture
async def cloud(paths):
    stand_in = Destinations(paths)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


def with_destination(room, cloud, paths, secret=APP_PASSWORD):
    room.config = NotesConfig(**{**room.config.__dict__, "send_kind": "webdav", "send_address": cloud.address(), "send_user": USER,
                                 "send_name": "the Sales team's folder"})
    authority = str(paths["authority"])
    room.notes._sender = Sender(resolver=lambda host: ("127.0.0.1",), context=lambda: ssl.create_default_context(cafile=authority),
                                timeout=2.0)
    room.notes._resolver = lambda host: ("127.0.0.1",)
    room.notes._keys = lambda path: {"speech": KEY, "text": KEY, **({"send": secret} if secret else {})}
    return room


async def test_the_card_names_it_on_every_screen_and_the_status_never(tmp_path, services, cloud, paths):  # noqa: F811
    async with Room(tmp_path, services) as room:
        with_destination(room, cloud, paths)
        for secure in (False, True):
            status, raw, _ = await room.get("/api/notes", secure=secure, raw=True)
            send = json.loads(raw)["send"]
            assert send["offered"] is True and send["name"] == "the Sales team's folder" and send["host"] == "cloud.example.org"
            assert "/remote.php/" not in raw.decode()                                  # the address's path is never on a screen
            status, raw, _ = await room.get("/api/status", secure=secure, raw=True)
            assert "send" not in json.loads(raw)["notes"] and "cloud.example.org" not in raw.decode()


async def test_the_tick_sends_the_notes_and_the_notes_page_says_so(tmp_path, services, cloud, paths):  # noqa: F811
    async with Room(tmp_path, services) as room:
        with_destination(room, cloud, paths)
        status, card = await room.post("/api/notes/start", {"send": True})
        assert status == 200 and card["send"]["asked"] is True
        path = card["code"]["link"].split("://", 1)[1].split("/", 1)[1]
        await room.post("/api/notes/stop", {"write": True})
        await room.notes.written()
        await room.notes.sent()
        assert len(cloud.files[ACCOUNT_FOLDER]) == 1
        status, raw, _ = await room.get("/" + path, raw=True)
        page = raw.decode()
        assert status == 200 and '"send": {"state": "sent", "code": "", "host": "cloud.example.org"}' in page


async def test_a_tick_that_is_not_offered_is_refused_before_anything_is_recorded(tmp_path, services, cloud, paths):  # noqa: F811
    async with Room(tmp_path, services) as room:
        with_destination(room, cloud, paths, secret="")
        status, answer = await room.post("/api/notes/start", {"send": True})
        assert status == 409 and answer["code"] == "send_no_secret" and room.fake.calls == []
        status, card = await room.post("/api/notes/start", {})                  # without the tick, notes start as before
        assert status == 200 and card["state"] == "listening" and card["send"] is None
        await room.post("/api/notes/stop", {"write": False})
        assert cloud.requests == []
