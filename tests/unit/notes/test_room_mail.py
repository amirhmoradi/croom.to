"""The notes of a meeting mailed to the booking's organizer (spec 2026-11-30 AI in the room, phase 4), through the room's notes, phase 1's
stand-in services, a fake pw-record and the stand-in relay (smtp_stand_in.py): only when it is switched on and ticked, to the organizer
alone, with the room's own copy kept as before, never the link, and the address in no journal line, no status and nothing the room keeps
once the mail is over."""

import email
import email.policy
import socket
import ssl

import pytest

from croom.notes.mail import Mailer
from croom.notes.room import NotesRefused
from tests.unit.notes.smtp_stand_in import PASSWORD, USER, Relay, certificates
from tests.unit.notes.stand_in import KEY, SHORT_REPLY
from tests.unit.notes.test_room import Room, held, journal, journal_lines  # noqa: F401  (journal is a fixture)

ORGANIZER = "anna@example.org"


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("relay"))


async def a_room(tmp_path, services, relay, paths, addresses=("192.168.1.25",), **changes):
    values = dict(mail_enabled=True, mail_host="mail.example.org", mail_port=relay.port, mail_user=USER, mail_from="rooms@example.org")
    values.update(changes)
    room = Room(tmp_path, services, **values)
    authority = str(paths["authority"])
    room.waits = []

    async def sleep(seconds):
        room.waits.append(seconds)

    room.notes._mailer = Mailer(resolver=lambda host: addresses, context=lambda: ssl.create_default_context(cafile=authority),
                                dialer=lambda a, p, t: socket.create_connection(("127.0.0.1", relay.port), t), sleep=sleep)
    room.notes._keys = lambda path: {"speech": KEY, "text": KEY, "mail": PASSWORD}
    room.notes._resolver = lambda host: addresses if "example.org" in host else ("203.0.113.9",)
    return room


async def take_notes(room, mail_to=ORGANIZER):
    await room.notes.start(mail_to=mail_to)
    link = room.link()
    room.clock.now += 120
    await room.notes.stop(True)
    await room.notes.written()
    await room.notes.mailed()
    return link


@pytest.fixture
async def relay(paths):
    stand_in = Relay(paths)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


class TestTheCard:
    async def test_nothing_of_mail_while_it_is_off(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths, mail_enabled=False)
        assert (await room.notes.card(organizer=ORGANIZER))["mail"] is None

    async def test_the_tick_is_offered_only_for_a_booking_with_an_organizer(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths)
        mail = (await room.notes.card(organizer=ORGANIZER))["mail"]
        assert mail == {"offered": True, "organizer": ORGANIZER, "relay": "mail.example.org, on this network",
                        "host": "mail.example.org", "clear": False, "refused": None, "why": None}
        mail = (await room.notes.card(organizer=None))["mail"]
        assert mail["offered"] is False and mail["why"] == "no_organizer" and mail["organizer"] == ""

    async def test_a_relay_outside_this_network_is_not_offered_while_that_is_not_allowed(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths, addresses=("203.0.113.5",))
        mail = (await room.notes.card(organizer=ORGANIZER))["mail"]
        assert mail["offered"] is False and mail["refused"]["code"] == "relay_outside" and mail["relay"] == "mail.example.org, outside this network"
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(mail_to=ORGANIZER)
        assert refused.value.code == "mail_relay_outside" and room.fake.calls == []      # nothing recorded


class TestTheMail:
    async def test_the_notes_go_to_the_organizer_alone_and_the_rooms_copy_is_kept(self, tmp_path, services, relay, paths, journal):  # noqa: F811
        room = await a_room(tmp_path, services, relay, paths)
        link_id, key = await take_notes(room)
        [got] = relay.received
        assert got["rcpt_to"] == [ORGANIZER] and got["tls"] is True and got["user"] == USER
        mailed = email.message_from_bytes(got["data"], policy=email.policy.default)
        body = mailed.get_content()
        assert mailed["To"] == ORGANIZER and mailed["Cc"] is None and SHORT_REPLY in body
        assert link_id not in got["data"].decode() and key not in got["data"].decode() and "/notes/" not in body   # never the link
        assert "What was said" in body                                       # Keep the words with the notes is on
        kind, content = room.notes.page(link_id, key)                         # the room's own copy, as before
        assert kind == "notes" and content["notes"] == SHORT_REPLY
        assert content["mail"] == {"state": "sent", "code": "", "host": "mail.example.org"}
        lines = journal_lines(journal)
        assert any(line.endswith("the notes will also be mailed to the booking's organizer through mail.example.org") for line in lines)
        assert "The notes were mailed to the booking's organizer through mail.example.org" in lines
        assert not any(ORGANIZER in line or PASSWORD in line for line in lines)
        assert not held(room.notes, ORGANIZER) and not held(room.notes, PASSWORD)   # nothing of it is kept once it is over

    async def test_the_words_only_when_they_are_kept(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths, keep_words=False)
        await take_notes(room)
        body = email.message_from_bytes(relay.received[0]["data"], policy=email.policy.default).get_content()
        assert SHORT_REPLY in body and "What was said" not in body

    async def test_no_tick_no_mail(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths)
        link_id, key = await take_notes(room, mail_to=None)
        assert relay.connections == 0 and "mail" not in room.notes.page(link_id, key)[1]

    async def test_status_says_nothing_of_the_mail(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths)
        await room.notes.start(mail_to=ORGANIZER)
        assert room.notes.status() == {"on": True, "paused": False}
        card = await room.notes.card()
        assert card["mail"]["asked"] is True and card["mail"]["organizer"] == ORGANIZER    # the caller keeps it for the table screen
        await room.notes.stop(False)

    async def test_mail_switched_off_refuses_the_tick(self, tmp_path, services, relay, paths):
        room = await a_room(tmp_path, services, relay, paths, mail_enabled=False)
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(mail_to=ORGANIZER)
        assert refused.value.code == "mail_off" and room.fake.calls == []

    async def test_a_mail_that_cannot_be_sent_is_said_on_the_notes_page_and_nothing_else_changes(self, tmp_path, services, paths, journal):  # noqa: F811
        relay = Relay(paths, misbehave={"refuse_recipient"})
        await relay.start()
        try:
            room = await a_room(tmp_path, services, relay, paths)
            link_id, key = await take_notes(room)
            kind, content = room.notes.page(link_id, key)
            assert kind == "notes" and content["notes"] == SHORT_REPLY
            assert content["mail"] == {"state": "failed", "code": "recipient_refused", "host": "mail.example.org"}
            assert room.notes._outcome["mail"]["state"] == "failed"
            lines = journal_lines(journal)
            assert any(line.startswith("The notes could not be mailed to the booking's organizer through mail.example.org "
                                       "(recipient_refused)") for line in lines)
            assert not any(ORGANIZER in line for line in lines)
        finally:
            await relay.close()

    async def test_a_stop_of_the_room_software_gives_the_mail_up(self, tmp_path, services, paths, journal):  # noqa: F811
        relay = Relay(paths, misbehave={"drop"})
        await relay.start()
        try:
            room = await a_room(tmp_path, services, relay, paths)
            import asyncio

            async def forever(seconds):
                await asyncio.sleep(3600)

            room.notes._mailer.sleep = forever
            await room.notes.start(mail_to=ORGANIZER)
            await room.notes.stop(True)
            await room.notes.written()
            await asyncio.sleep(0.2)
            await room.notes.end()
            assert any("the room software stopped while the mail was being tried" in line for line in journal_lines(journal))
        finally:
            await relay.close()
