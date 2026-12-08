"""The notes by mail to the booking's organizer (spec 2026-11-30 AI in the room, phase 4), against a stand-in relay written for the
tests (smtp_stand_in.py: STARTTLS and implicit TLS under a certificate the test makes, and misbehaving on request). No real relay and
no real mailbox.

What is held: the relay is placed by phase 1's rule, refused outside this network until that is allowed, and never reached outside it
without verified TLS; STARTTLS is required when chosen and never replaced by an unencrypted session; the organizer is the one recipient;
what is mailed has the notes, the words only when they are kept, the line that a model wrote them, the hour the room's copy goes, and
never the link; failures that may pass are tried again and those that will not are not; the address and the password never reach
the log."""

import email
import email.policy
import logging
import socket
import ssl

import pytest

from croom.core.config import NotesConfig
from croom.notes import keys, mail
from croom.notes.mail import Mailer, compose
from tests.unit.notes.smtp_stand_in import PASSWORD, USER, Relay, certificates

ORGANIZER = "anna@example.org"
SENDER = "rooms@example.org"
ON_NETWORK, OUTSIDE = ("192.168.1.25",), ("203.0.113.5",)
NOTES = "Summary\nThe budget for the new office was agreed.\n\nAction items\n- Marie sends the numbers by Friday."
WORDS = [{"at": "00:00:01", "where": "In the room", "text": "Let us start with the budget for the new office."},
         {"at": "00:00:15", "where": "On the call", "text": "Next, the move."}]


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("relay"))


@pytest.fixture
async def relay(paths):
    stand_in = Relay(paths)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


@pytest.fixture
async def implicit(paths):
    stand_in = Relay(paths, implicit=True)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


class Room:
    """What the room's mailer is given: the relay's name resolves to `addresses`; every connection goes to the stand-in, whatever
    address the room judged (and `dialed` keeps those addresses); the waits are counted, not waited."""

    def __init__(self, relay, paths, addresses=ON_NETWORK, trusted=True):
        self.relay, self.dialed, self.waits = relay, [], []
        authority = str(paths["authority"])
        self.mailer = Mailer(resolver=lambda host: addresses,
                             context=(lambda: ssl.create_default_context(cafile=authority)) if trusted else mail.trusted,
                             dialer=self.dial, sleep=self.sleep)

    def dial(self, address, port, timeout):
        self.dialed.append(address)
        return socket.create_connection(("127.0.0.1", self.relay.port), timeout)

    async def sleep(self, seconds):
        self.waits.append(seconds)


def config(relay, **changes):
    values = dict(mail_enabled=True, mail_host="mail.example.org", mail_port=relay.port, mail_security="starttls", mail_user=USER,
                  mail_from=SENDER)
    values.update(changes)
    return NotesConfig(**values)


def message(words=WORDS, silent=()):
    return compose(room="Room 1", sender=SENDER, organizer=ORGANIZER, notes=NOTES, words=list(words), silent=list(silent),
                   delete_at=1_764_590_400.0, written_at=1_764_504_000.0)


def parsed(received):
    return email.message_from_bytes(received["data"], policy=email.policy.default)


class TestSending:
    async def test_starttls_is_required_and_verified_and_the_organizer_is_the_one_recipient(self, relay, paths):
        room = Room(relay, paths)
        sent = await room.mailer.deliver(message(), config(relay), PASSWORD)
        assert sent == (True, "sent", "mail.example.org") and room.dialed == ["192.168.1.25"]   # the very address judged
        [got] = relay.received
        assert got["tls"] is True and got["user"] == USER
        assert got["mail_from"] == SENDER and got["rcpt_to"] == [ORGANIZER]
        mailed = parsed(got)
        assert mailed["To"] == ORGANIZER and mailed["Cc"] is None and mailed["Bcc"] is None
        assert mailed["Subject"] == "Notes of the meeting in Room 1, " + __import__("datetime").datetime.fromtimestamp(
            1_764_504_000.0).astimezone().strftime("%Y-%m-%d")
        assert mailed.get_content_type() == "text/plain"

    async def test_tls_from_the_first_byte(self, implicit, paths):
        room = Room(implicit, paths)
        assert (await room.mailer.deliver(message(), config(implicit, mail_security="tls"), PASSWORD))[0] is True
        assert implicit.received[0]["tls"] is True and implicit.received[0]["rcpt_to"] == [ORGANIZER]

    async def test_a_relay_on_this_network_may_be_reached_with_no_encryption(self, paths):
        relay = Relay(paths, misbehave={"no_starttls"})
        await relay.start()
        try:
            room = Room(relay, paths)
            assert (await room.mailer.deliver(message(), config(relay, mail_security="none"), PASSWORD))[0] is True
            assert relay.received[0]["tls"] is False
        finally:
            await relay.close()

    async def test_a_relay_that_offers_no_starttls_gets_nothing_rather_than_an_unencrypted_session(self, paths):
        relay = Relay(paths, misbehave={"no_starttls"})
        await relay.start()
        try:
            room = Room(relay, paths)
            assert await room.mailer.deliver(message(), config(relay), PASSWORD) == (False, "no_starttls", "mail.example.org")
            assert relay.received == [] and relay.connections == 1 and room.waits == []      # not tried again
        finally:
            await relay.close()

    async def test_no_sign_in_without_the_password_and_none_when_no_user_is_named(self, relay, paths):
        room = Room(relay, paths)
        assert (await room.mailer.deliver(message(), config(relay), ""))[1] == "no_password" and relay.received == []
        assert (await room.mailer.deliver(message(), config(relay, mail_user=""), ""))[0] is True
        assert relay.received[0]["user"] is None


class TestWhereTheRelayIs:
    async def test_a_relay_outside_this_network_is_refused_until_that_is_allowed(self, relay, paths):
        room = Room(relay, paths, addresses=OUTSIDE)
        sent = await room.mailer.deliver(message(), config(relay, mail_host="smtp.example.com"), PASSWORD)
        assert sent == (False, "relay_outside", "smtp.example.com") and room.dialed == [] and relay.connections == 0
        sent = await room.mailer.deliver(message(), config(relay, mail_host="smtp.example.com", allow_outside=True), PASSWORD)
        assert sent[0] is True and room.dialed == ["203.0.113.5"]

    async def test_a_relay_outside_this_network_is_never_reached_without_tls(self, relay, paths):
        room = Room(relay, paths, addresses=OUTSIDE)
        sent = await room.mailer.deliver(message(), config(relay, mail_host="smtp.example.com", mail_security="none",
                                                           allow_outside=True), PASSWORD)
        assert sent == (False, "relay_clear", "smtp.example.com") and room.dialed == [] and relay.connections == 0

    async def test_a_certificate_the_room_does_not_trust_ends_it_and_nothing_is_sent(self, relay, implicit, paths):
        for stand_in, security in ((relay, "starttls"), (implicit, "tls")):
            room = Room(stand_in, paths, addresses=OUTSIDE, trusted=False)         # the system's authorities: not the test's
            sent = await room.mailer.deliver(message(), config(stand_in, mail_host="smtp.example.com", mail_security=security,
                                                               allow_outside=True), PASSWORD)
            assert sent == (False, "certificate", "smtp.example.com") and stand_in.received == [] and room.waits == []

    async def test_a_name_that_is_not_the_certificates_is_refused(self, relay, paths):
        room = Room(relay, paths)
        sent = await room.mailer.deliver(message(), config(relay, mail_host="other.example.net"), PASSWORD)
        assert sent[1] == "certificate" and relay.received == []

    def test_settings_refuse_by_the_text(self):
        assert mail.text_problem("203.0.113.5", "starttls", False) == mail.WHY["relay_outside"][0].format(host="203.0.113.5")
        assert mail.text_problem("203.0.113.5", "none", True).startswith("203.0.113.5 is outside this network, so it must be reached with TLS")
        assert mail.text_problem("203.0.113.5", "tls", True) is None
        assert mail.text_problem("192.168.1.25", "none", False) is None
        assert mail.text_problem("mail.example.org", "none", False) is None         # a name: placed by what it resolves to

    def test_a_name_is_placed_by_every_address_it_resolves_to(self):
        assert mail.place("mail.lan", "none", lambda h: ("10.0.0.5", "fd00::5")).on_network is True
        assert mail.place("mail.lan", "none", lambda h: ("10.0.0.5", "198.51.100.1")).on_network is False
        assert mail.place("mail.lan", "none", lambda h: ()).on_network is None


class TestTries:
    async def test_a_relay_that_drops_the_connection_is_tried_four_times_over_about_five_minutes(self, paths):
        relay = Relay(paths, misbehave={"drop"})
        await relay.start()
        try:
            room = Room(relay, paths)
            assert await room.mailer.deliver(message(), config(relay), PASSWORD) == (False, "dropped", "mail.example.org")
            assert room.waits == [30.0, 90.0, 180.0] and relay.connections == 4 and relay.received == []
        finally:
            await relay.close()

    async def test_a_refusal_that_may_pass_is_tried_again_and_the_mail_goes(self, paths):
        relay = Relay(paths, misbehave={"later_recipient"})
        await relay.start()
        try:
            room = Room(relay, paths)
            waited = room.sleep

            async def mended(seconds):
                await waited(seconds)
                if len(room.waits) == 2:
                    relay.misbehave.clear()

            room.mailer.sleep = mended
            assert (await room.mailer.deliver(message(), config(relay), PASSWORD))[0] is True
            assert room.waits == [30.0, 90.0] and len(relay.received) == 1
        finally:
            await relay.close()

    @pytest.mark.parametrize("misbehaving, code", [("refuse_login", "login_refused"), ("refuse_recipient", "recipient_refused")])
    async def test_a_refusal_that_will_not_pass_is_not_tried_again_and_the_log_names_no_address(self, paths, caplog, misbehaving,
                                                                                                 code):
        caplog.set_level(logging.DEBUG)
        relay = Relay(paths, misbehave={misbehaving})
        await relay.start()
        try:
            room = Room(relay, paths)
            sent = await room.mailer.deliver(message(), config(relay), PASSWORD)
            assert sent == (False, code, "mail.example.org") and room.waits == [] and relay.received == []
            assert ORGANIZER not in mail.words_of(code, "mail.example.org")
            logged = caplog.text
            assert ORGANIZER not in logged and PASSWORD not in logged and USER not in logged and "mail.example.org" in logged
        finally:
            await relay.close()

    async def test_a_name_that_cannot_be_found_is_tried_again(self, relay, paths):
        room = Room(relay, paths, addresses=())
        assert await room.mailer.deliver(message(), config(relay), PASSWORD) == (False, "relay_not_found", "mail.example.org")
        assert room.waits == [30.0, 90.0, 180.0] and room.dialed == []


class TestWhatIsMailed:
    async def test_the_notes_the_words_the_caution_and_the_hour_the_rooms_copy_goes(self, relay, paths):
        await Room(relay, paths).mailer.deliver(message(silent=[{"at": "00:00:20", "until": "00:00:30", "where": "In the room"}]),
                                                config(relay), PASSWORD)
        body = parsed(relay.received[0]).get_content().replace("\r\n", "\n")
        assert NOTES in body
        assert "Written by a language model from this room's recording. Check it against what you remember." in body
        assert "What was said" in body and "00:00:01 In the room: Let us start with the budget for the new office." in body
        assert "00:00:15 On the call: Next, the move." in body
        assert "From 00:00:20 to 00:00:30 no speech was heard in the room, so nothing of it was sent." in body
        assert "The room deletes its own copy of these notes on " in body and "This mail is a copy the room cannot delete." in body
        assert "/notes/" not in body and "8443" not in body and "https://" not in body

    def test_the_words_only_when_they_are_kept(self):
        body = message(words=[]).get_content()
        assert NOTES in body and "What was said" not in body

    def test_the_mail_is_in_the_rooms_language(self):
        body = compose(room="Salle 1", sender=SENDER, organizer=ORGANIZER, notes=NOTES, words=WORDS, silent=[], delete_at=1_764_590_400.0,
                       written_at=1_764_504_000.0, language="fr")
        assert "Dans la salle" in body.get_content() and body["Subject"].startswith("Notes de la réunion")

    def test_notes_from_the_jitsi_server_s_transcription_say_so_and_carry_the_names(self):
        """Spec 2026-12-08: the words came from the Jitsi server's own transcription, not from this room's recording."""
        words = [{"at": "00:00:10", "where": "On the call", "who": "Anna Schmidt", "text": "I send the notes."}]
        body = compose(room="Room 1", sender=SENDER, organizer=ORGANIZER, notes=NOTES, words=words, silent=[], delete_at=1_764_590_400.0,
                       written_at=1_764_504_000.0, transcribed_by="meet.example.org").get_content()
        assert ("Written by a language model from the transcription made by meet.example.org. Check it against what you remember."
                in body)
        assert "this room's recording" not in body and "00:00:10 On the call, Anna Schmidt: I send the notes." in body

    @pytest.mark.parametrize("bad", ["anna@example.org\r\nBcc: eve@example.net", "Anna <anna@example.org>", "anna@example",
                                     "anna@example.org, eve@example.net", "", None, "anna @example.org", "a" * 250 + "@example.org"])
    def test_only_one_plain_address_is_ever_written_into_a_mail(self, bad):
        assert mail.address(bad) is None
        with pytest.raises(ValueError):
            compose(room="Room 1", sender=SENDER, organizer=bad, notes=NOTES, words=[], silent=[], delete_at=0.0, written_at=0.0)


class TestThePassword:
    def test_the_relays_password_is_a_third_field_of_the_key_file_and_may_hold_spaces(self, tmp_path):
        content = keys.typed("", "", {"speech_key": "sk-1"}, PASSWORD)
        path = tmp_path / "notes-credentials.json"
        path.write_text(content)
        assert keys.read(str(path)) == {"speech": "sk-1", "mail": PASSWORD}
        assert keys.summary(__import__("json").loads(content)) == "Key for the speech service, and the mail relay's password"
        assert keys.summary({"mail_password": PASSWORD}) == "Password of the mail relay"
        assert keys.problem_with({"mail_password": PASSWORD}) is None
        assert keys.problem_with({"mail_password": "two\nlines"}) == "its mail_password is not one line of at most 512 characters"

    def test_a_password_left_blank_keeps_the_one_the_room_has(self):
        kept = __import__("json").loads(keys.typed("sk-new", "", {"speech_key": "sk-1", "mail_password": PASSWORD}, "  "))
        assert kept == {"speech_key": "sk-new", "mail_password": PASSWORD}
        with pytest.raises(keys.KeyProblem) as refused:
            keys.typed("", "", None, "bad\x07")
        assert refused.value.field == "mail_password" and "bad" not in str(refused.value)
