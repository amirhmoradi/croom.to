"""
A Microsoft 365 room that books (spec 2026-11-29 booking): Use now, Book room, Cancel and End now written to the room mailbox's
calendar through Microsoft Graph, by the real provider, the real RoomBookings and the real calendar service, against the stand-in
for Graph of test_microsoft_provider.py. The stand-in answers the three writes in the shapes Microsoft documents (201 with the
event, 200, 204; 403 ErrorAccessDenied for an application that may only read; 404 ErrorItemNotFound). No tenant, no network.

What is proven here is the room's side: what it sends, that it sends it once, what it does with a refusal, a busy Graph and a lost
answer, and that a room whose application may only read stays read-only and writes nothing. Whether Microsoft answers as the
stand-in does is not proven here: none of this has been run against a real tenant.
"""

import io
import json
import logging
from datetime import datetime, timedelta, timezone

import pytest

from croom.calendar.bookings import BookingRefused, SlotTaken
from croom.calendar.check import check_calendar
from croom.calendar.providers.base import CalendarWriteRefused
from croom.calendar.providers.microsoft import GraphError, GraphThrottled, booking_tag, graph_moment, tagged_booking
from croom.calendar.service import MICROSOFT_REFUSED, PROVE_EVERY_S, CalendarService
from tests.unit.calendar.test_microsoft_provider import (CLIENT, ROOM, SECRET, graph, graph_event, room_config,  # noqa: F401  (graph and secret_file are fixtures)
                                                         secret_file, signed_in, week)

EVENTS = f"/v1.0/users/{ROOM}/calendar/events"
START = datetime(2026, 11, 30, 14, 0, tzinfo=timezone(timedelta(hours=-6)))      # 2 PM in Austin: 20:00 UTC
END = START + timedelta(minutes=45)
GRANT = "give the application Application Calendars.ReadWrite on this mailbox in Exchange Online"


def now():
    return datetime.now(timezone.utc).replace(second=0, microsecond=0)


def bookings_made(stand_in):
    """The creates that reached Graph, the proof's own left out: (method, path, body)."""
    return [w for w in stand_in.writes if w[0] == "POST" and w[2]["subject"] != "Croom booking check"]


def proofs(stand_in):
    return [w for w in stand_in.writes if w[0] == "POST" and w[2]["subject"] == "Croom booking check"]


# --- the provider: what it sends


class TestWrites:
    async def provider(self, graph, secret_file):  # noqa: F811
        graph.may_write = True
        return await signed_in(graph, secret_file)

    async def test_a_booking_is_an_event_in_the_room_mailbox_with_the_rooms_tag_and_no_guests(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        event_id = await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Private review", START, END, "Booked on the Room 1 door sign")
        assert graph.writes == [("POST", EVENTS, {
            "subject": "Private review",
            "body": {"contentType": "text", "content": "Booked on the Room 1 door sign"},
            "start": {"dateTime": "2026-11-30T20:00:00", "timeZone": "UTC"},
            "end": {"dateTime": "2026-11-30T20:45:00", "timeZone": "UTC"},
            "transactionId": "croom-9f2c1a7b3d4e",
        })]
        assert event_id == graph.events[0]["id"] == "AAMkAGNew1="
        assert graph.events[0]["attendees"] == []       # nobody is invited, so nobody is mailed

    def test_the_time_written_is_the_instant_in_utc_whatever_the_devices_zone(self):
        assert graph_moment(START) == {"dateTime": "2026-11-30T20:00:00", "timeZone": "UTC"}
        assert graph_moment(START.astimezone(timezone(timedelta(hours=9)))) == graph_moment(START)
        summer = datetime(2026, 7, 1, 9, 30, tzinfo=timezone(timedelta(hours=2)))       # Paris in summer
        assert graph_moment(summer) == {"dateTime": "2026-07-01T07:30:00", "timeZone": "UTC"}

    async def test_the_room_knows_its_own_booking_when_it_reads_the_week(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        graph.events = [graph_event("outlook-1", "Standup", start=START + timedelta(hours=2)),
                        graph_event("other-app", "Sync", start=START + timedelta(hours=3), transactionId="7E163156-7762-4BEB-A1C6-729EA81755A7")]
        event_id = await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "Started on the Room 1 room page")
        events = {e.id: e for e in await week(provider)}
        assert events[event_id].booking_id == "9f2c1a7b3d4e" and events[event_id].title == "Ben"
        assert events[event_id].start_time == START and events[event_id].end_time == END
        assert events["outlook-1"].booking_id is None           # booked in Outlook: not the room's to cancel
        assert events["other-app"].booking_id is None           # another application's transactionId is not the room's tag
        assert "transactionId" in graph.views()[-1][1]["$select"].split(",")

    def test_the_tag_is_the_rooms_word_and_its_id(self):
        assert booking_tag("9f2c1a7b3d4e") == "croom-9f2c1a7b3d4e" and tagged_booking("croom-9f2c1a7b3d4e") == "9f2c1a7b3d4e"
        for other in (None, "", 5, "croom-", "croom-a b", "Croom-9f2c1a7b3d4e", "x-croom-9f2c1a7b3d4e", "7E163156-7762-4BEB-A1C6-729EA81755A7"):
            assert tagged_booking(other) is None

    async def test_a_booking_is_found_by_its_tag_and_not_when_there_is_none(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        graph.page_size = 2
        graph.events = [graph_event(f"o{n}", f"Meeting {n}", start=now() + timedelta(hours=n)) for n in range(1, 5)]
        assert await provider.find_booking(ROOM, "9f2c1a7b3d4e") is None
        event_id = await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", now() + timedelta(hours=30), now() + timedelta(hours=31), "")
        graph.requests.clear()
        assert await provider.find_booking(ROOM, "9f2c1a7b3d4e") == event_id
        assert len(graph.views()) == 3                      # every page, to the one that holds it
        query = graph.views()[0][1]
        first, last = (datetime.fromisoformat(query[key]).replace(tzinfo=timezone.utc) for key in ("startDateTime", "endDateTime"))
        assert timedelta(days=8) - timedelta(minutes=2) < now() - first < timedelta(days=8) + timedelta(minutes=2)
        assert timedelta(days=8) - timedelta(minutes=2) < last - now() < timedelta(days=8) + timedelta(minutes=2)
        assert query["$select"] == "id,transactionId"

    async def test_an_end_or_a_new_name_is_a_patch_of_the_event(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        event_id = await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        await provider.update_booking(ROOM, event_id, "Ben", START, START + timedelta(minutes=20))
        assert graph.writes[-1] == ("PATCH", f"{EVENTS}/{event_id}", {
            "subject": "Ben", "start": {"dateTime": "2026-11-30T20:00:00", "timeZone": "UTC"},
            "end": {"dateTime": "2026-11-30T20:20:00", "timeZone": "UTC"}})
        assert graph.events[0]["end"]["dateTime"] == "2026-11-30T20:20:00.0000000"
        assert graph.events[0]["transactionId"] == "croom-9f2c1a7b3d4e"     # the tag is never sent again, and stays

    async def test_a_cancel_deletes_the_event(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        event_id = await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        await provider.delete_booking(ROOM, event_id)
        assert graph.writes[-1] == ("DELETE", f"{EVENTS}/{event_id}", None) and graph.events == []

    async def test_a_booking_already_gone_from_outlook_needs_no_change(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        await provider.delete_booking(ROOM, "deleted-in-outlook")
        await provider.update_booking(ROOM, "deleted-in-outlook", "Ben", START, END)
        await provider.end_meeting_early(ROOM, "deleted-in-outlook", START)
        assert [w[0] for w in graph.writes] == ["DELETE", "PATCH", "PATCH"] and graph.events == []

    async def test_end_now_on_a_meeting_booked_in_outlook_marks_the_room_free_and_changes_nothing_else(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        meeting = graph_event("outlook-1", "Standup", start=START, minutes=60)
        before = json.loads(json.dumps(meeting))
        graph.events = [meeting]
        await provider.end_meeting_early(ROOM, "outlook-1", START + timedelta(minutes=30))
        assert graph.writes == [("PATCH", f"{EVENTS}/outlook-1", {"showAs": "free"})]       # not a decline, not a delete, no new time
        assert graph.events == [dict(before, showAs="free")]                                 # the guests, the times and the meeting as they were

    async def test_the_proof_writes_a_quarter_hour_in_the_year_2000_and_leaves_nothing(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        graph.events = [graph_event("outlook-1", "Standup")]
        await provider.check_booking(ROOM)
        made, removed = graph.writes
        assert made[:2] == ("POST", EVENTS) and made[2]["subject"] == "Croom booking check"
        assert made[2]["start"] == {"dateTime": "2000-01-01T00:00:00", "timeZone": "UTC"}
        assert made[2]["end"] == {"dateTime": "2000-01-01T00:15:00", "timeZone": "UTC"}
        assert "transactionId" not in made[2]                   # not a booking of the room's
        assert removed == ("DELETE", f"{EVENTS}/AAMkAGNew1=", None)
        assert [e["id"] for e in graph.events] == ["outlook-1"]

    async def test_an_id_goes_into_the_path_whole(self, graph, secret_file):  # noqa: F811
        provider = await self.provider(graph, secret_file)
        graph.events = [graph_event("AAMkAGI2_x-Y=", "Standup")]
        await provider.end_meeting_early(ROOM, "AAMkAGI2_x-Y=", START)
        assert graph.events[0]["showAs"] == "free"

    async def test_nothing_is_written_before_the_sign_in(self, graph):  # noqa: F811
        with pytest.raises(GraphError, match="not signed in"):
            await graph.provider().create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        assert graph.writes == [] and graph.token_requests == []


class TestRefusedAndBusy:
    async def test_an_application_that_may_only_read_is_refused_and_nothing_is_written(self, graph, secret_file):  # noqa: F811
        provider = await signed_in(graph, secret_file)          # Application Calendars.Read alone
        graph.events = [graph_event("outlook-1", "Standup")]
        with pytest.raises(CalendarWriteRefused) as refused:
            await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        assert str(refused.value) == "Microsoft Graph answered HTTP 403 (ErrorAccessDenied)"     # its status and code, never its message
        for write in (provider.check_booking(ROOM), provider.delete_booking(ROOM, "outlook-1"),
                      provider.update_booking(ROOM, "outlook-1", "Mine", START, END), provider.end_meeting_early(ROOM, "outlook-1", START)):
            with pytest.raises(CalendarWriteRefused):
                await write
        assert [e["subject"] for e in graph.events] == ["Standup"] and "showAs" not in graph.events[0]
        assert [e.title for e in await week(provider)] == ["Standup"]       # and it reads as before

    async def test_a_read_that_is_refused_is_not_a_refused_write(self, graph, secret_file):  # noqa: F811
        provider = await signed_in(graph, secret_file)
        graph.script = [(403, {}, {"error": {"code": "ErrorAccessDenied"}})]
        with pytest.raises(GraphError) as refused:
            await provider.find_booking(ROOM, "9f2c1a7b3d4e")
        assert refused.value.status == 403 and not isinstance(refused.value, CalendarWriteRefused)

    async def test_a_create_is_sent_again_after_a_short_429(self, graph, secret_file):  # noqa: F811
        graph.may_write = True
        provider = await signed_in(graph, secret_file)
        waits = []

        async def sleep(seconds):
            waits.append(seconds)
        provider._sleep = sleep
        graph.script = [(429, {"Retry-After": "2"}, {"error": {"code": "TooManyRequests"}})]
        await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        assert waits == [2.0] and [w[0] for w in graph.writes] == ["POST", "POST"] and len(graph.events) == 1

    async def test_a_create_is_not_sent_again_after_a_503_which_may_have_made_it(self, graph, secret_file):  # noqa: F811
        graph.may_write = True
        provider = await signed_in(graph, secret_file)
        waits = []

        async def sleep(seconds):
            waits.append(seconds)
        provider._sleep = sleep
        graph.script = [(503, {"Retry-After": "1"}, {})]
        with pytest.raises(GraphThrottled):
            await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        assert waits == [] and [w[0] for w in graph.writes] == ["POST"]
        # a change of an event that is there can be sent twice without harm, so it is
        provider._wait_until = 0.0
        graph.events = [graph_event("outlook-1", "Standup")]
        graph.script = [(503, {"Retry-After": "1"}, {})]
        await provider.end_meeting_early(ROOM, "outlook-1", START)
        assert waits == [1.0] and graph.events[0]["showAs"] == "free"

    async def test_a_long_wait_fails_the_write_and_graph_is_left_alone_until_then(self, graph, secret_file):  # noqa: F811
        graph.may_write = True
        provider = await signed_in(graph, secret_file)
        graph.script = [(429, {"Retry-After": "120"}, {})]
        with pytest.raises(GraphThrottled, match="asked the room to wait 120 s"):
            await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        with pytest.raises(GraphThrottled, match="asked again in"):
            await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        assert len(graph.writes) == 1 and graph.events == []

    async def test_a_write_with_a_token_graph_no_longer_takes_gets_a_fresh_one(self, graph, secret_file):  # noqa: F811
        graph.may_write = True
        provider = await signed_in(graph, secret_file)
        graph.valid.clear()
        await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Ben", START, END, "")
        assert graph.tokens == ["token-1", "token-2"] and len(graph.events) == 1

    async def test_a_failed_write_is_said_by_its_status_and_code_never_its_message(self, graph, secret_file):  # noqa: F811
        graph.may_write = True
        provider = await signed_in(graph, secret_file)
        graph.script = [(400, {}, {"error": {"code": "ErrorInvalidRequest", "message": "The subject 'Layoffs' cannot be saved."}})]
        with pytest.raises(GraphError) as failed:
            await provider.create_booking(ROOM, "9f2c1a7b3d4e", "Layoffs", START, END, "")
        assert str(failed.value) == "Microsoft Graph answered HTTP 400 (ErrorInvalidRequest)"


# --- the room: read-only until it has proven that it may write


def room(tmp_path, secret_file, stand_in):  # noqa: F811
    """The calendar service of a Microsoft 365 room, as the agent builds it, with the real provider pointed at the stand-in."""
    config = room_config(secret_file, booking_start="00:00", booking_end="23:45")
    config.data_dir = str(tmp_path / "data")
    config.room.name = "Room 1"
    service = CalendarService.from_config(config)
    service.PROVIDERS = {"microsoft": stand_in.provider}
    return service


async def started(tmp_path, secret_file, stand_in):  # noqa: F811
    service = room(tmp_path, secret_file, stand_in)
    assert await service.initialize()
    await service.refresh()
    return service


def proof_file(tmp_path):
    return tmp_path / "data" / "microsoft" / "can-book.json"


class TestReadOnlyUntilProven:
    async def test_a_room_whose_application_may_only_read_stays_read_only_and_writes_nothing(self, graph, secret_file, tmp_path, caplog):  # noqa: F811
        graph.events = [graph_event("outlook-1", "Standup", start=now() + timedelta(hours=1))]
        with caplog.at_level(logging.INFO):
            service = await started(tmp_path, secret_file, graph)
            for _ in range(3):
                await service.refresh()
        assert service.read_only is True and service.bookings is None
        assert service.connected and [e.title for e in service.events] == ["Standup"]       # it reads as it always did
        assert len(graph.writes) == 1 and len(proofs(graph)) == 1                            # asked once, refused, nothing written
        assert [e["subject"] for e in graph.events] == ["Standup"] and not proof_file(tmp_path).exists()
        said = [r.getMessage() for r in caplog.records if "does not book in it" in r.getMessage()]
        assert len(said) == 1 and GRANT in said[0] and "People book the room in Outlook" in said[0]
        assert "tries again every 10 minutes" in said[0] and PROVE_EVERY_S == 600

    async def test_the_room_books_from_the_first_proof_that_goes_through_without_a_restart(self, graph, secret_file, tmp_path, caplog):  # noqa: F811
        service = await started(tmp_path, secret_file, graph)
        graph.may_write = True                              # the administrator grants Application Calendars.ReadWrite
        await service.refresh()
        assert service.read_only is True and len(proofs(graph)) == 1         # not asked again before ten minutes have gone by
        service._proof_tried -= PROVE_EVERY_S + 1
        with caplog.at_level(logging.INFO):
            await service.refresh()
        assert service.read_only is False and service.bookings is not None
        assert "The room can book in its Microsoft 365 calendar" in caplog.text
        assert graph.events == []                           # the proof's own event is gone
        kept = json.loads(proof_file(tmp_path).read_text())
        assert kept["mailbox"] == ROOM and kept["client_id"] == CLIENT and SECRET not in proof_file(tmp_path).read_text()
        await service.refresh()
        assert len(proofs(graph)) == 2                      # proven: never tried again

    async def test_a_room_that_restarts_keeps_its_proof_and_writes_none_again(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        first = await started(tmp_path, secret_file, graph)
        booking = await first.bookings.start_now(15, "Ben", "door sign")
        graph.writes.clear()
        again = room(tmp_path, secret_file, graph)
        assert again.read_only is False and again.bookings is not None       # before Microsoft is asked anything
        assert [e.title for e in again.bookings.merge()] == ["Ben"]           # the day as the device kept it
        assert await again.initialize()
        await again.refresh()
        assert graph.writes == [] and again.get_event_by_id(booking.google_id).booking_id == booking.id

    async def test_a_proof_for_another_mailbox_or_application_is_no_proof(self, graph, secret_file, tmp_path):  # noqa: F811
        proof_file(tmp_path).parent.mkdir(parents=True)
        for kept in ({"mailbox": "room2@example.com", "client_id": CLIENT}, {"mailbox": ROOM, "client_id": "another-application"}, "not a proof"):
            proof_file(tmp_path).write_text(json.dumps(kept))
            assert room(tmp_path, secret_file, graph).read_only is True

    async def test_its_bookings_are_kept_apart_from_a_google_rooms(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        (tmp_path / "data").mkdir()
        (tmp_path / "data" / "bookings.json").write_text(json.dumps([{
            "id": "aaaaaaaaaaaa", "title": "From the Google days", "start": now().isoformat(), "end": (now() + timedelta(hours=1)).isoformat(),
            "source": "door sign", "created": now().isoformat(), "google_id": "google-event-id", "cancelled": False, "pending": True}]))
        service = await started(tmp_path, secret_file, graph)
        await service.refresh()
        assert service.bookings.store_path == tmp_path / "data" / "microsoft" / "bookings.json"
        assert bookings_made(graph) == [] and [w[0] for w in graph.writes] == ["POST", "DELETE"]    # the proof alone: nothing of Google's was sent
        assert [e.title for e in service.events] == []


# --- the room: the four actions


class TestBooking:
    async def room(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        service = await started(tmp_path, secret_file, graph)
        graph.writes.clear()
        return service

    async def test_use_now_blocks_the_time_in_the_room_mailbox(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        booking = await service.bookings.start_now(30, "Ben", "room page")
        (method, path, body), = graph.writes
        assert (method, path) == ("POST", EVENTS)
        assert body["subject"] == "Ben" and body["body"] == {"contentType": "text", "content": "Started on the Room 1 room page"}
        assert body["transactionId"] == f"croom-{booking.id}" and body["start"] == graph_moment(booking.start)
        assert booking.pending is False and booking.google_id == graph.events[0]["id"]
        await service.refresh()
        assert [(e.title, e.booking_id, e.pending) for e in service.events] == [("Ben", booking.id, False)]     # once, as the room's own
        assert service.bookings.state()["online"] is True and service.bookings.state()["problem"] is None

    async def test_book_room_writes_the_slot_chosen_and_says_where_it_was_booked(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        tomorrow = service.bookings.days()[1]
        slot = service.bookings.slots(tomorrow)["starts"][4]
        start = datetime.fromisoformat(slot["start"])
        booking = await service.bookings.book(start, 45, "Design review", "door sign")
        body = graph.writes[0][2]
        assert body["subject"] == "Design review" and body["body"]["content"] == "Booked on the Room 1 door sign"
        assert body["start"] == graph_moment(start) and body["end"] == graph_moment(start + timedelta(minutes=45))
        await service.refresh()
        assert service.get_event_by_id(booking.google_id).start_time == start
        taken = [s["start"] for s in service.bookings.slots(tomorrow)["starts"]]
        assert slot["start"] not in taken                   # the time is the booking's now

    async def test_cancel_deletes_the_rooms_own_booking(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        tomorrow = service.bookings.days()[1]
        start = datetime.fromisoformat(service.bookings.slots(tomorrow)["starts"][4]["start"])
        booking = await service.bookings.book(start, 30, "Ben", "door sign")
        await service.bookings.cancel(booking.id)
        assert graph.writes[-1] == ("DELETE", f"{EVENTS}/{booking.google_id}", None) and graph.events == []
        await service.refresh()
        assert service.events == []

    async def test_end_now_moves_the_end_of_the_rooms_own_booking(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        booking = await service.bookings.start_now(60, "Ben", "room page")
        service.bookings.clock = lambda: datetime.now().astimezone() + timedelta(minutes=20)
        await service.bookings.end(booking.id)
        method, path, body = graph.writes[-1]
        assert (method, path) == ("PATCH", f"{EVENTS}/{booking.google_id}")
        assert body["end"] == graph_moment(booking.end) and booking.end < booking.start + timedelta(minutes=25)
        assert set(body) == {"subject", "start", "end"}

    async def test_end_now_on_a_meeting_booked_in_outlook_frees_the_room_and_the_rest_of_the_hour_can_be_used(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        graph.events = [graph_event("outlook-1", "Standup", start=now() - timedelta(minutes=10), minutes=120)]
        await service.refresh()
        assert service.bookings.in_progress().title == "Standup"
        await service.bookings.end("outlook-1")
        assert graph.writes == [("PATCH", f"{EVENTS}/outlook-1", {"showAs": "free"})]
        assert len(graph.events) == 1 and len(graph.events[0]["attendees"]) == 2     # still in Outlook, its guests as they were
        await service.refresh()
        assert service.bookings.in_progress() is None                                   # the room shows itself free
        assert service.get_event_by_id("outlook-1").end_time <= datetime.now(timezone.utc) + timedelta(minutes=1)
        booking = await service.bookings.start_now(15, "Ben", "room page")              # though Outlook still holds the meeting's two hours
        assert booking.pending is False and len(bookings_made(graph)) == 1

    async def test_a_time_just_booked_in_outlook_is_refused_while_the_person_is_at_the_screen(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        graph.events = [graph_event("outlook-1", "Board meeting", start=now(), minutes=60)]     # since the room last read
        with pytest.raises(SlotTaken, match="^That time was just booked in Outlook: Board meeting$") as taken:
            await service.bookings.start_now(15, "Ben", "door sign")
        assert taken.value.status == 409
        assert graph.writes == [] and [e.title for e in service.bookings.merge()] == []

    async def test_a_booking_made_while_microsoft_is_out_of_reach_is_kept_and_sent_at_the_next_poll(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        graph.script = [(429, {"Retry-After": "120"}, {"error": {"code": "TooManyRequests"}})]      # Graph asks for two minutes of quiet
        booking = await service.bookings.start_now(15, "Ben", "door sign")
        assert booking.pending is True and graph.writes == []
        assert service.bookings.state()["online"] is False and service.bookings.state()["pending"] == 1
        assert [(e.title, e.pending) for e in service.events] == [("Ben", True)]            # the room has it all the same
        await service.refresh()                                                              # nothing is asked while Graph wants quiet
        assert graph.writes == [] and booking.pending is True
        service.provider._wait_until = 0.0                                                   # the two minutes are over
        await service.refresh()
        assert booking.pending is False and len(bookings_made(graph)) == 1 and len(graph.events) == 1
        assert [(e.title, e.pending) for e in service.events] == [("Ben", False)]

    async def test_a_create_whose_answer_was_lost_is_found_and_not_made_twice(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        graph.lose_answer = True
        booking = await service.bookings.start_now(15, "Ben", "door sign")
        assert booking.pending is True and booking.google_id is None and len(graph.events) == 1    # made in Outlook; the room does not know
        await service.refresh()
        assert len(bookings_made(graph)) == 1 and len(graph.events) == 1
        assert booking.pending is False and booking.google_id == graph.events[0]["id"]
        assert [e.title for e in service.events] == ["Ben"]

    async def test_a_room_that_lost_its_card_still_knows_and_cancels_its_own_booking(self, graph, secret_file, tmp_path):  # noqa: F811
        service = await self.room(graph, secret_file, tmp_path)
        tomorrow = service.bookings.days()[1]
        start = datetime.fromisoformat(service.bookings.slots(tomorrow)["starts"][4]["start"])
        booking = await service.bookings.book(start, 30, "Ben", "door sign")
        (tmp_path / "data" / "microsoft" / "bookings.json").unlink()
        fresh = await started(tmp_path, secret_file, graph)             # the proof is kept; the list of bookings is not
        assert [(e.title, e.booking_id) for e in fresh.events] == [("Ben", booking.id)]
        await fresh.bookings.cancel(booking.id)
        assert graph.events == []


# --- the room: a permission that is withdrawn


class TestRefusedLater:
    async def test_a_refused_booking_is_said_plainly_and_the_room_is_read_only_again(self, graph, secret_file, tmp_path, caplog):  # noqa: F811
        graph.may_write = True
        service = await started(tmp_path, secret_file, graph)
        store = service.bookings
        graph.may_write = False                             # the administrator takes the write permission back
        with caplog.at_level(logging.WARNING), pytest.raises(BookingRefused) as refused:
            await store.start_now(15, "Ben", "door sign")
        assert str(refused.value) == MICROSOFT_REFUSED == ("The room may no longer change its Microsoft 365 calendar: book, end and cancel "
                                                           "in Outlook")
        assert refused.value.status == 503
        assert service.read_only is True and service.bookings is None and not proof_file(tmp_path).exists()
        assert store.merge() == [] and service.events == [] and graph.events == []      # nothing pretends to be booked
        assert "refused a change" in caplog.text and GRANT in caplog.text
        # asked again ten minutes later, and booking again when the permission is back
        graph.may_write = True
        await service.refresh()
        assert service.read_only is True
        service._proof_tried -= PROVE_EVERY_S + 1
        await service.refresh()
        assert service.read_only is False and (await service.bookings.start_now(15, "Ben", "door sign")).pending is False

    async def test_a_refused_end_or_cancel_leaves_what_outlook_has(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        service = await started(tmp_path, secret_file, graph)
        store = service.bookings
        booking = await store.start_now(60, "Ben", "room page")
        graph.may_write = False
        store.clock = lambda: datetime.now().astimezone() + timedelta(minutes=20)
        with pytest.raises(BookingRefused):
            await store.end(booking.id)
        assert service.read_only is True
        await service.refresh()
        assert [(e.title, e.booking_id) for e in service.events] == [("Ben", booking.id)]      # as Outlook has it: its full hour
        assert service.events[0].end_time == booking.start + (service.events[0].end_time - service.events[0].start_time)

    async def test_what_had_not_been_sent_is_dropped_and_said(self, graph, secret_file, tmp_path, caplog):  # noqa: F811
        graph.may_write = True
        service = await started(tmp_path, secret_file, graph)
        store = service.bookings
        graph.script = [(500, {}, {})]                      # Graph fails once: the booking waits
        booking = await store.start_now(15, "Ben", "door sign")
        assert booking.pending is True
        graph.may_write = False                             # and when Graph answers again the permission is gone
        with caplog.at_level(logging.WARNING):
            await service.refresh()
        assert service.read_only is True and service.events == [] and graph.events == []
        assert "1 change made at the room's screens had not reached Outlook and will not be sent" in caplog.text
        assert json.loads(store.store_path.read_text()) == []


# --- croom --check-calendar, and Settings › Check › Calendar


class TestCheck:
    async def run(self, stand_in, config):
        out = io.StringIO()
        code = await check_calendar(config, out=out, provider_factory=stand_in.provider)
        return code, out.getvalue()

    async def test_says_that_the_rooms_screens_can_book_and_leaves_the_calendar_as_it_was(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        graph.events = [graph_event("outlook-1", "Design review", start=now() + timedelta(hours=1))]
        config = room_config(secret_file)
        config.data_dir = str(tmp_path / "data")
        code, text = await self.run(graph, config)
        assert code == 0, text
        assert text.rstrip().endswith("Bookings: the door sign and the room page can book this calendar.")
        assert [e["subject"] for e in graph.events] == ["Design review"] and [w[0] for w in graph.writes] == ["POST", "DELETE"]

    async def test_a_room_that_reads_only_is_told_what_to_grant_and_that_is_no_failure(self, graph, secret_file, tmp_path):  # noqa: F811
        config = room_config(secret_file)
        config.data_dir = str(tmp_path / "data")
        code, text = await self.run(graph, config)
        assert code == 0, text
        assert "Bookings: the application may only read this room mailbox, so the door sign and the room page do not book it" in text
        assert "people book the room in Outlook" in text and GRANT in text and "(a new grant can take up to two hours)" in text

    async def test_a_graph_that_fails_at_the_proof_is_said_and_is_a_failure(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        config = room_config(secret_file)
        config.data_dir = str(tmp_path / "data")
        graph.script = [(200, {}, {"id": "x", "name": "Calendar", "owner": {"name": "Room 1"}}), (200, {}, {"value": []}),
                        (500, {}, {"error": {"code": "InternalServerError"}})]
        code, text = await self.run(graph, config)
        assert code == 1
        assert "Bookings: whether the room can book could not be tried: Microsoft Graph answered HTTP 500 (InternalServerError)." in text

    async def test_says_what_waits_to_be_sent_to_outlook(self, graph, secret_file, tmp_path):  # noqa: F811
        graph.may_write = True
        service = await started(tmp_path, secret_file, graph)
        graph.script = [(500, {}, {})]
        await service.bookings.start_now(15, "Ben", "door sign")
        config = room_config(secret_file)
        config.data_dir = str(tmp_path / "data")
        code, text = await self.run(graph, config)
        assert code == 0 and "Waiting to be sent to Outlook: 1 booking made at the room's screens." in text
