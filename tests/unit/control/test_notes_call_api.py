"""Meeting notes of a call, at the room's routes (spec 2026-11-30 AI in the room, section 3, decisions 1 and 6, phase 3), against the
running listeners, phase 1's stand-in services, a fake pw-record and a stand-in for the Jitsi provider's telling:

- in a Jitsi Meet call on a server the organization runs, the table's card offers notes and names the room's name in the call; the
  start tells the call first, and a call that could not be told has nothing recorded;
- a Zoom, Google Meet or Teams call, and a Jitsi call on any other server, can never be recorded, by the start route or any other;
- the table's Leave stops the notes and tells the call before the room hangs up; the call ending stops and writes them;
- /api/status still says only on and paused.
"""

import json

import pytest

from croom.meeting.providers.base import MeetingControlError, MeetingInfo, MeetingState
from croom.meeting.providers.jitsi import CHAT_NOT_CONFIRMED
from croom.notes.writing import ON_THE_CALL
from tests.unit.control.test_notes_room_api import Room, services  # noqa: F401  (services is a fixture)

SERVER = "meet.example.org"
NAME = "Lab (taking notes)"
STOPPED = "Lab has stopped taking notes of this meeting."


class FakeJitsi:
    """The Jitsi provider as the routes reach it through the meeting service: its name, the server its call is on, the telling."""

    name = "jitsi"

    def __init__(self, room, server=SERVER):
        self.room = room
        self.server = server
        self.refuse = None
        self.told = []      # (on, name, message, pw-record processes started by then, leaves by then)

    async def notes_server(self):
        return self.server

    async def tell_notes(self, on, name, message, back, stopped=""):
        self.told.append((on, name, message, len(self.room.fake.calls), self.room.meeting.leaves))
        if on and self.refuse:
            raise MeetingControlError(self.refuse)


class CallRoom(Room):
    def __init__(self, tmp_path, services, platform="jitsi", server=SERVER, listed=(SERVER,), **kwargs):  # noqa: F811
        super().__init__(tmp_path, services, **kwargs)
        self.services = services
        self.config.jitsi_servers = list(listed)
        self.jitsi = FakeJitsi(self, server)
        self.meeting.jitsi_domains = [SERVER, "meet.jit.si"]
        self.meeting.active_provider = self.jitsi if platform == "jitsi" else type("Other", (), {"name": platform})()
        self.meeting.current_meeting = MeetingInfo(platform=platform, meeting_id="Weekly", meeting_url=f"https://{server}/Weekly")
        self.meeting.state = MeetingState.CONNECTED


async def test_in_a_call_on_a_listed_server_the_card_offers_notes_and_the_start_tells_the_call_first(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        status, card = await room.get("/api/notes")
        assert card["state"] == "ready" and card["can_start"] is True and card["refused"] is None
        assert card["call"] == {"allowed": True, "server": SERVER, "name": NAME, "way": "recording"}
        status, card = await room.post("/api/notes/start")
        assert status == 200 and card["state"] == "listening" and card["call"]["name"] == NAME and card["code"]["link"]
        assert room.jitsi.told[0][:4] == (True, NAME, "Lab is taking notes of this meeting with an AI model. Tell the room if you "
                                                      "object: anyone there can stop it.", 0)
        assert len(room.fake.calls) == 2 and room.fake.of_call(room.fake.calls[1])
        status, raw, _ = await room.get("/api/status", secure=False, raw=True)
        assert json.loads(raw)["notes"] == {"on": True, "paused": False}
        assert SERVER not in json.loads(raw)["notes"].__repr__() and "taking notes" not in raw.decode()


async def test_a_room_with_a_name_in_meetings_is_told_and_put_back_under_that_name_not_the_room_s(tmp_path, services):  # noqa: F811
    # The room "Lab" joined the call as "Boardroom" (Settings, Meetings, Name in meetings): the call never saw the name "Lab"
    async with CallRoom(tmp_path, services, meeting_name="Boardroom") as room:
        status, card = await room.get("/api/notes")
        assert card["call"]["name"] == "Boardroom (taking notes)"
        await room.post("/api/notes/start")
        assert room.jitsi.told[0][:3] == (True, "Boardroom (taking notes)", "Boardroom is taking notes of this meeting with an AI model. "
                                                                             "Tell the room if you object: anyone there can stop it.")
        await room.post("/api/meeting/leave", secure=False)
        assert room.jitsi.told[-1][:3] == (False, "Boardroom", "Boardroom has stopped taking notes of this meeting.")


@pytest.mark.parametrize("platform", ["zoom", "google_meet", "teams"])
async def test_a_zoom_google_meet_or_teams_call_is_never_recorded(tmp_path, services, platform):  # noqa: F811
    async with CallRoom(tmp_path, services, platform=platform) as room:
        status, card = await room.get("/api/notes")
        assert card["can_start"] is False and card["refused"]["code"] == "call"
        status, answer = await room.post("/api/notes/start")
        assert status == 409 and answer["code"] == "call" and room.fake.calls == [] and room.jitsi.told == []


async def test_a_jitsi_call_on_a_server_not_listed_is_never_recorded(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services, server="meet.jit.si") as room:
        status, answer = await room.post("/api/notes/start")
        assert status == 409 and answer["code"] == "call_server" and answer["host"] == "meet.jit.si"
        assert room.fake.calls == [] and room.jitsi.told == []
        # nor by going on: pause and go on start nothing that was never started
        await room.post("/api/notes/pause", {"paused": False}, secure=False)
        assert room.fake.calls == []


async def test_a_call_that_could_not_be_told_has_nothing_recorded(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        room.jitsi.refuse = CHAT_NOT_CONFIRMED
        status, answer = await room.post("/api/notes/start")
        assert status == 409 and answer["code"] == "not_told_chat"
        assert answer["error"] == "The call could not be told, so nothing was recorded: Jitsi did not confirm the chat message"
        assert room.fake.calls == [] and (await room.get("/api/status", secure=False))[1]["notes"] == {"on": False, "paused": False}


async def test_notes_of_a_call_start_only_at_the_table_screen_over_https(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        status, answer = await room.post("/api/notes/start", secure=False)
        assert status == 403 and answer["code"] == "table" and room.jitsi.told == [] and room.fake.calls == []


async def test_leave_stops_the_notes_and_tells_the_call_before_the_room_hangs_up(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        await room.post("/api/notes/start")
        status, _ = await room.post("/api/meeting/leave", secure=False)
        assert status == 202
        on, name, message, _, leaves = room.jitsi.told[-1]
        assert (on, name, message, leaves) == (False, "Lab", STOPPED, 0)      # told while the room was still in the call
        assert room.notes._outcome["why"] == "left"
        await room.notes.written()
        assert room.notes.state == "written"
        transcript = room.services.requests[-1][2]["messages"][1]["content"]
        assert f" {ON_THE_CALL}: " in transcript and " In the room: " in transcript      # both streams, marked


async def test_the_call_ending_stops_and_writes_the_notes(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        await room.post("/api/notes/start")
        room.meeting.set_state(MeetingState.IDLE)          # the meeting ended, or the room was removed from it
        await room.service._notes_ending
        await room.notes.written()
        assert room.notes._outcome["why"] == "ended" and room.notes.state == "written"
        assert room.jitsi.told[-1][:3] == (False, "Lab", STOPPED)


async def test_notes_of_the_room_stop_when_the_room_goes_into_a_call_by_any_way(tmp_path, services):  # noqa: F811
    async with Room(tmp_path, services) as room:
        await room.post("/api/notes/start")
        assert room.notes.taking and not room.notes.of_call
        room.meeting.set_state(MeetingState.JOINING)       # a join the join route did not make
        await room.service._notes_ending
        assert room.notes._outcome["why"] == "call" and not room.notes.taking
        await room.notes.written()


class TranscribedJitsi(FakeJitsi):
    """Spec 2026-12-08 (notes from Jitsi's transcription): a call whose Jitsi server transcribes it, and its lines."""

    def __init__(self, room, server=SERVER):
        super().__init__(room, server)
        self.sink = None

    def notes_transcribed(self):
        return True

    def notes_person(self, endpoint):
        return {"local1": (True, NAME), "abc123": (False, "Anna Schmidt")}.get(endpoint)

    async def notes_lines(self, sink):
        self.sink = sink
        return True


async def test_in_a_transcribed_call_the_card_says_the_words_come_from_the_server_and_nothing_is_recorded(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        room.config.jitsi_transcripts = True
        room.jitsi = room.meeting.active_provider = TranscribedJitsi(room)
        status, card = await room.get("/api/notes")
        assert card["call"] == {"allowed": True, "server": SERVER, "name": NAME, "way": "lines"} and card["can_start"] is True
        status, card = await room.post("/api/notes/start")
        assert status == 200 and card["state"] == "listening" and card["call"]["way"] == "lines"
        assert room.fake.calls == [] and room.jitsi.told[0][:2] == (True, NAME)
        room.jitsi.sink({"messageID": "m1", "id": "abc123", "language": "en", "final": "We ship on Friday."})
        status, card = await room.post("/api/notes/stop", {"write": True})
        assert card["state"] == "writing" and card["outcome"]["from"] == SERVER
        await room.notes.written()
        assert room.notes.state == "written" and room.fake.calls == []
        assert not any(isinstance(r, tuple) and r[0].endswith("/audio/transcriptions") for r in room.services.requests)
        transcript = room.services.requests[-1][2]["messages"][1]["content"]
        assert transcript == "00:00:00 On the call, Anna Schmidt: We ship on Friday."


async def test_the_start_holds_the_way_the_card_showed(tmp_path, services):  # noqa: F811
    async with CallRoom(tmp_path, services) as room:
        room.config.jitsi_transcripts = True
        room.jitsi = room.meeting.active_provider = TranscribedJitsi(room)
        status, card = await room.get("/api/notes")
        assert card["call"]["way"] == "lines"
        room.jitsi.notes_transcribed = lambda: False      # the server stopped transcribing before the tap
        status, answer = await room.post("/api/notes/start", {"way": "lines"})
        assert status == 409 and answer["code"] == "way_changed" and room.fake.calls == [] and room.jitsi.told == []
        status, card = await room.get("/api/notes")
        assert card["state"] == "ready" and card["call"]["way"] == "recording"
