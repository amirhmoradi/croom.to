"""The notes by mail to the booking's organizer at the room's routes (spec 2026-11-30 AI in the room, phase 4), against the running
listeners (plain HTTP and HTTPS, with real handshakes), a stand-in calendar, phase 1's stand-in services, a fake pw-record and the
stand-in relay:

- the organizer is the calendar's, of the one booking under way, and nobody else: never an address sent by a screen, never an attendee;
- the organizer's address goes to the room's allowed table screen over HTTPS only; /api/status never carries it, nor that mail was asked;
- no organizer (no booking, two at once, a booking the room made itself, the room's own address): no tick, and the start refuses it.
"""

import email
import email.policy
import json
import socket
import ssl
from datetime import datetime, timedelta, timezone

import pytest

from croom.calendar.providers.base import CalendarEvent
from croom.core.config import NotesConfig
from croom.notes.mail import Mailer
from tests.unit.control.test_notes_room_api import Room, services  # noqa: F401  (services is a fixture)
from tests.unit.control.test_service import StubCalendar
from tests.unit.notes.smtp_stand_in import PASSWORD, USER, Relay, certificates
from tests.unit.notes.stand_in import KEY

ORGANIZER = "anna@example.org"
ATTENDEE = "bob@example.org"
OTHER = "eve@example.net"


def booking(organizer=ORGANIZER, booking_id=None, minutes_ago=10, title="Budget"):
    now = datetime.now(timezone.utc)
    return CalendarEvent(id=f"e-{title}", title=title, start_time=now - timedelta(minutes=minutes_ago),
                         end_time=now + timedelta(minutes=50), organizer=organizer, attendees=[ORGANIZER, ATTENDEE],
                         booking_id=booking_id)


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("relay"))


@pytest.fixture
async def relay(paths):
    stand_in = Relay(paths)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


def with_mail(room, relay, paths, events):
    room.config = NotesConfig(**{**room.config.__dict__, "mail_enabled": True, "mail_host": "mail.example.org", "mail_port": relay.port,
                                 "mail_user": USER, "mail_from": "rooms@example.org"})
    room.service._calendar = StubCalendar(events)
    authority = str(paths["authority"])
    room.notes._mailer = Mailer(resolver=lambda host: ("192.168.1.25",), context=lambda: ssl.create_default_context(cafile=authority),
                                dialer=lambda a, p, t: socket.create_connection(("127.0.0.1", relay.port), t))
    room.notes._resolver = lambda host: ("192.168.1.25",)
    room.notes._keys = lambda path: {"speech": KEY, "text": KEY, "mail": PASSWORD}
    return room


async def test_the_organizers_address_goes_to_the_allowed_table_screen_over_https_only(tmp_path, services, relay, paths):  # noqa: F811
    async with Room(tmp_path, services) as room:
        with_mail(room, relay, paths, [booking()])
        status, card = await room.get("/api/notes")
        assert card["mail"]["offered"] is True and card["mail"]["organizer"] == ORGANIZER
        assert card["mail"]["relay"] == "mail.example.org, on this network"
        status, raw, _ = await room.get("/api/notes", secure=False, raw=True)
        card = json.loads(raw)
        assert card["mail"]["offered"] is True and "organizer" not in card["mail"] and ORGANIZER not in raw.decode()
        for secure in (False, True):
            status, raw, _ = await room.get("/api/status", secure=secure, raw=True)
            assert ORGANIZER not in raw.decode() and ATTENDEE not in raw.decode() and "mail" not in json.loads(raw)["notes"]


async def test_only_the_calendars_organizer_receives_it_whatever_a_screen_sends(tmp_path, services, relay, paths):  # noqa: F811
    async with Room(tmp_path, services) as room:
        with_mail(room, relay, paths, [booking()])
        status, card = await room.post("/api/notes/start", {"mail": True, "to": OTHER, "organizer": OTHER})
        assert status == 200 and card["mail"]["asked"] is True and card["mail"]["organizer"] == ORGANIZER
        status, raw, _ = await room.get("/api/notes", secure=False, raw=True)
        assert json.loads(raw)["mail"]["asked"] is True and ORGANIZER not in raw.decode()     # asked, and not to whom
        for secure in (False, True):
            status, raw, _ = await room.get("/api/status", secure=secure, raw=True)
            assert ORGANIZER not in raw.decode() and json.loads(raw)["notes"] == {"on": True, "paused": False}
        await room.post("/api/notes/stop", {"write": True})
        await room.notes.written()
        await room.notes.mailed()
        [got] = relay.received
        assert got["rcpt_to"] == [ORGANIZER]
        mailed = email.message_from_bytes(got["data"], policy=email.policy.default)
        assert mailed["To"] == ORGANIZER and OTHER not in got["data"].decode() and ATTENDEE not in got["data"].decode()


@pytest.mark.parametrize("events", [
    [],                                                                       # no booking under way
    [booking(), booking(organizer="carl@example.org", title="Other")],       # two at once: no one organizer
    [booking(booking_id="croom-1")],                                          # made at the door sign or the room page
    [booking(organizer="room-1@resource.calendar.google.com")],               # the room's own calendar
    [booking(organizer="not an address")],
], ids=["none", "two", "room-made", "room-itself", "not-an-address"])
async def test_no_organizer_no_tick_and_the_start_refuses_mail(tmp_path, services, relay, paths, events):  # noqa: F811
    async with Room(tmp_path, services) as room:
        with_mail(room, relay, paths, events)
        status, card = await room.get("/api/notes")
        assert card["mail"]["offered"] is False and card["mail"]["why"] == "no_organizer"
        status, answer = await room.post("/api/notes/start", {"mail": True})
        assert status == 409 and answer["code"] == "mail_no_organizer" and room.fake.calls == []
        status, card = await room.post("/api/notes/start", {})                  # without the tick, notes start as before
        assert status == 200 and card["state"] == "listening" and card["mail"] is None
        await room.post("/api/notes/stop", {"write": False})
