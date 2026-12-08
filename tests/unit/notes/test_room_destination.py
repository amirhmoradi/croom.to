"""The notes of a meeting sent to the organization's own tools (spec 2026-12-08 notes to your tools), through the room's notes, phase 1's
stand-in services, a fake pw-record and the stand-in destinations (destination_stand_in.py): only when a destination is chosen and
ticked, named on the card before anyone starts, sent once the room's own copy is saved and the recording folder emptied, text only,
never the link, never the organizer's address, never sound; the secret in no journal line and nothing the room keeps once it is over."""

import asyncio
import json
import socket
import ssl

import pytest

from croom.notes.destination import Sender
from croom.notes.mail import Mailer
from croom.notes.room import NotesRefused
from tests.unit.notes.destination_stand_in import ACCOUNT_FOLDER, APP_PASSWORD, FILE_DROP, HOOK, NAMES, SHARE_PASSWORD, USER, \
    WEBHOOK_SECRET, Destinations
from tests.unit.notes.fake_pw_record import ROOM_RECORDING
from tests.unit.notes.smtp_stand_in import PASSWORD, Relay, certificates
from tests.unit.notes.stand_in import KEY, SHORT_REPLY
from tests.unit.notes.test_room import Room, held, journal, journal_lines  # noqa: F401  (journal is a fixture)

ORGANIZER = "anna@example.org"


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("cloud"), NAMES + ("mail.example.org",))


@pytest.fixture
async def cloud(paths):
    stand_in = Destinations(paths)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


def a_room(tmp_path, services, cloud, paths, secret=APP_PASSWORD, addresses=("127.0.0.1",), path=ACCOUNT_FOLDER, user=USER,
           kind="webdav", **changes):
    host = "hooks.example.org" if kind == "webhook" else "cloud.example.org"
    values = dict(send_kind=kind, send_address=cloud.address(HOOK if kind == "webhook" else path, host), send_user=user,
                  send_name="the Sales team's folder")
    values.update(changes)
    room = Room(tmp_path, services, **values)
    room.waits = []

    async def sleep(seconds):
        room.waits.append(seconds)

    authority = str(paths["authority"])
    room.notes._sender = Sender(resolver=lambda host: addresses, context=lambda: ssl.create_default_context(cafile=authority),
                                sleep=sleep, timeout=2.0)
    found = {"speech": KEY, "text": KEY}
    if secret:
        found["send"] = secret
    room.notes._keys = lambda path: dict(found)
    room.notes._resolver = lambda host: addresses if "example.org" in host else ("203.0.113.9",)
    room.notes._room = "Salle 3"
    return room


async def take_notes(room, send=True, mail_to=None):
    await room.notes.start(mail_to=mail_to, send=send)
    link = room.link()
    room.clock.now += 120
    await room.notes.stop(True)
    await room.notes.written()
    await room.notes.sent()
    await room.notes.mailed()
    return link


class TestTheCard:
    async def test_nothing_of_it_while_no_destination_is_chosen(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths, kind="off")
        assert (await room.notes.card())["send"] is None
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(send=True)
        assert refused.value.code == "send_off" and room.fake.calls == []                 # nothing recorded

    async def test_named_in_the_administrators_words_and_by_its_host_in_the_rooms(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths)
        send = (await room.notes.card())["send"]
        assert send == {"offered": True, "name": "the Sales team's folder", "host": "cloud.example.org", "on_network": True,
                        "clear": False, "kind": "webdav", "refused": None}

    async def test_an_outside_destination_is_not_offered_while_that_is_not_allowed(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths, addresses=("203.0.113.5",))
        send = (await room.notes.card())["send"]
        assert send["offered"] is False and send["on_network"] is False and send["refused"]["code"] == "send_outside"
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(send=True)
        assert refused.value.code == "send_outside" and room.fake.calls == [] and cloud.requests == []

    async def test_no_secret_no_tick(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths, secret="")
        assert (await room.notes.card())["send"]["refused"]["code"] == "send_no_secret"
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start(send=True)
        assert refused.value.code == "send_no_secret" and room.fake.calls == []

    async def test_while_the_notes_are_taken_the_card_says_where_they_will_go(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths)
        await room.notes.start(send=True)
        assert room.notes.status() == {"on": True, "paused": False}               # the status says nothing of it
        send = (await room.notes.card())["send"]
        assert send["asked"] is True and send["name"] == "the Sales team's folder"
        await room.notes.stop(False)
        assert cloud.requests == []                                                # thrown away: nothing sent


class TestTheSending:
    async def test_the_notes_go_to_the_folder_and_the_rooms_copy_is_kept(self, tmp_path, services, cloud, paths, journal):  # noqa: F811
        room = a_room(tmp_path, services, cloud, paths)
        link_id, key = await take_notes(room)
        [(name, body)] = cloud.files[ACCOUNT_FOLDER].items()
        text = body.decode("utf-8")
        assert name.endswith(" Salle 3.md") and SHORT_REPLY in text and "What was said" in text
        assert link_id not in text and key not in text and "/notes/" not in text                  # never the link
        kind, content = room.notes.page(link_id, key)
        assert kind == "notes" and content["notes"] == SHORT_REPLY
        assert content["send"] == {"state": "sent", "code": "", "host": "cloud.example.org"}
        lines = journal_lines(journal)
        assert any(line.endswith("; the notes will also be sent to cloud.example.org") for line in lines)
        assert "The notes were sent to cloud.example.org" in lines
        assert not any(APP_PASSWORD in line or "/remote.php/" in line for line in lines)        # never the secret, nor the path
        assert not held(room.notes, APP_PASSWORD)                                              # nothing kept once it is over

    async def test_no_tick_nothing_sent(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths)
        link_id, key = await take_notes(room, send=False)
        assert cloud.requests == [] and "send" not in room.notes.page(link_id, key)[1]

    async def test_the_words_only_when_they_are_kept(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths, kind="webhook", secret=WEBHOOK_SECRET, keep_words=False)
        await take_notes(room)
        data = json.loads(cloud.hooks[0]["body"])["data"]
        assert data["notes"] == SHORT_REPLY and "words" not in data and data["room"] == "Salle 3"

    async def test_a_file_drop(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths, secret=SHARE_PASSWORD, path=FILE_DROP, user="")
        await take_notes(room)
        assert len(cloud.files[FILE_DROP]) == 1 and [r["method"] for r in cloud.requests] == ["PUT"]

    async def test_a_failure_is_said_on_the_notes_page_and_nothing_else_changes(self, tmp_path, services, cloud, paths, journal):  # noqa: F811
        room = a_room(tmp_path, services, cloud, paths, path=f"/remote.php/dav/files/{USER}/Missing/")
        link_id, key = await take_notes(room)
        kind, content = room.notes.page(link_id, key)
        assert kind == "notes" and content["notes"] == SHORT_REPLY
        assert content["send"] == {"state": "failed", "code": "no_folder", "host": "cloud.example.org"}
        assert room.notes._outcome["send"]["state"] == "failed"
        assert ("The notes could not be sent to cloud.example.org (no_folder): The folder does not exist on cloud.example.org: make "
                "it, or check the address") in journal_lines(journal)

    async def test_a_stop_of_the_room_software_gives_the_tries_up(self, tmp_path, services, cloud, paths, journal):  # noqa: F811
        room = a_room(tmp_path, services, cloud, paths)
        cloud.misbehave = ["503"] * 4

        async def forever(seconds):
            await asyncio.sleep(3600)

        room.notes._sender.sleep = forever
        await room.notes.start(send=True)
        await room.notes.stop(True)
        await room.notes.written()
        await asyncio.sleep(0.3)
        await room.notes.end()
        assert any("the room software stopped while they were being tried" in line for line in journal_lines(journal))


class TestNoSoundLeavesTheRoom:
    async def test_no_body_holds_the_recording_and_the_folder_is_empty_when_the_request_arrives(self, tmp_path, services, cloud, paths):
        room = a_room(tmp_path, services, cloud, paths)
        at_arrival = []
        cloud.on_request = lambda: at_arrival.append(sorted(p.name for p in room.folder.iterdir()))
        await take_notes(room)
        recording = ROOM_RECORDING.read_bytes()
        assert at_arrival == [[]]                                                  # the folder was emptied before anything left
        for request in cloud.requests:
            assert not request["body"].startswith(b"RIFF") and recording[44:4000] not in request["body"]

    async def test_the_mail_and_the_destination_both_leave_after_the_folder_is_emptied(self, tmp_path, services, cloud, paths):
        relay = Relay(paths)
        await relay.start()
        try:
            room = a_room(tmp_path, services, cloud, paths)
            room.config.mail_enabled, room.config.mail_host, room.config.mail_port = True, "mail.example.org", relay.port
            room.config.mail_from = "rooms@example.org"
            authority = str(paths["authority"])
            seen = []
            room.notes._mailer = Mailer(resolver=lambda host: ("192.168.1.25",),
                                        context=lambda: ssl.create_default_context(cafile=authority),
                                        dialer=lambda a, p, t: (seen.append(sorted(x.name for x in room.folder.iterdir())),
                                                                socket.create_connection(("127.0.0.1", relay.port), t))[1])
            keys = room.notes._keys
            room.notes._keys = lambda path: {**keys(path), "mail": PASSWORD}
            cloud.on_request = lambda: seen.append(sorted(p.name for p in room.folder.iterdir()))
            await take_notes(room, mail_to=ORGANIZER)
            assert len(relay.received) == 1 and len(cloud.files[ACCOUNT_FOLDER]) == 1 and seen == [[], []]
            text = next(iter(cloud.files[ACCOUNT_FOLDER].values())).decode("utf-8")
            assert ORGANIZER not in text                                            # the organizer's address is the mail's alone
        finally:
            await relay.close()


class TestNotesFromTheJitsiServersOwnLines:
    """Spec 2026-12-08 notes from Jitsi's transcription, with T-205's one sending place: notes written from the Jitsi server's lines say
    so in the file, the webhook and the mail, with each line's name (escaped in the Markdown), and the organizer gets one mail."""

    @staticmethod
    def in_a_transcribed_call(tmp_path, services, cloud, paths, **changes):
        from tests.unit.notes.test_room_lines import ANNA, SERVER, FakeJitsi, NoRecording
        room = a_room(tmp_path, services, cloud, paths, jitsi_transcripts=True, jitsi_servers=[SERVER], **changes)
        room.notes._spawn = NoRecording()
        jitsi = FakeJitsi()
        jitsi.roster[ANNA] = (False, "Anna [boss](https://evil.example) <b>*")
        return room, jitsi

    @staticmethod
    async def take_lines(room, jitsi, mail_to=None):
        from tests.unit.notes.test_room_lines import ANNA, a_call
        await room.notes.start(a_call(jitsi), mail_to, True)
        jitsi.say(ANNA, "We ship on Friday.", "m1")
        room.clock.now += 120
        await room.notes.stop(True)
        await room.notes.written()
        await room.notes.sent()
        await room.notes.mailed()

    async def test_the_file_says_the_words_came_from_the_server_and_escapes_the_names(self, tmp_path, services, cloud, paths):
        room, jitsi = self.in_a_transcribed_call(tmp_path, services, cloud, paths)
        await self.take_lines(room, jitsi)
        [(name, body)] = cloud.files[ACCOUNT_FOLDER].items()
        text = body.decode("utf-8")
        assert ("Written by a language model from the transcription made by meet.example.org. Check it against what you remember."
                in text and "this room's recording" not in text)
        assert "On the call, Anna \\[boss\\]\\(https://evil.example\\) \\<b\\>\\*: We ship on Friday." in text
        assert "[boss](" not in text and "<b>" not in text

    async def test_the_webhook_carries_the_server_and_each_line_s_name(self, tmp_path, services, cloud, paths):
        room, jitsi = self.in_a_transcribed_call(tmp_path, services, cloud, paths, kind="webhook")
        room.notes._keys = lambda path: {"speech": KEY, "text": KEY, "send": WEBHOOK_SECRET}
        await self.take_lines(room, jitsi)
        data = json.loads(cloud.hooks[0]["body"])["data"]
        assert data["transcribed_by"] == "meet.example.org" and "meet.example.org" in data["caution"]
        assert data["words"] == [{"at": "00:00:00", "where": "On the call", "who": "Anna [boss](https://evil.example) <b>*",
                                  "text": "We ship on Friday."}]

    async def test_the_organizer_gets_exactly_one_mail_naming_the_server(self, tmp_path, services, cloud, paths):
        import email
        import email.policy
        relay = Relay(paths)
        await relay.start()
        try:
            room, jitsi = self.in_a_transcribed_call(tmp_path, services, cloud, paths)
            room.config.mail_enabled, room.config.mail_host, room.config.mail_port = True, "mail.example.org", relay.port
            room.config.mail_from = "rooms@example.org"
            authority = str(paths["authority"])
            room.notes._mailer = Mailer(resolver=lambda host: ("192.168.1.25",),
                                        context=lambda: ssl.create_default_context(cafile=authority),
                                        dialer=lambda a, p, t: socket.create_connection(("127.0.0.1", relay.port), t))
            keys = room.notes._keys
            room.notes._keys = lambda path: {**keys(path), "mail": PASSWORD}
            await self.take_lines(room, jitsi, mail_to=ORGANIZER)
            await asyncio.sleep(0.2)                                                # a second mail, if any, would have come by now
            assert len(relay.received) == 1 and relay.received[0]["rcpt_to"] == [ORGANIZER]
            body = email.message_from_bytes(relay.received[0]["data"], policy=email.policy.default).get_content()
            assert "the transcription made by meet.example.org" in body and "this room's recording" not in body
            assert len(cloud.files[ACCOUNT_FOLDER]) == 1
        finally:
            await relay.close()
