"""The notes by mail on the room's screens (spec 2026-11-30 AI in the room, phase 4), in the venv's Playwright Chromium at 1280 by 800,
against phase 1's stand-in services, a fake pw-record, a stand-in calendar and the stand-in relay:

- the ready card has a tick, off each time it opens, that names the organizer at the room's table screen over HTTPS, and says a mail is a
  copy the room cannot delete; a screen on plain HTTP reads "the booking's organizer";
- ticked, the card says the notes will also be mailed, and once they are written, that they were;
- the notes page says the copy was mailed, and not to whom.

Every screen must fit without scrolling."""

import socket
import ssl
from datetime import datetime, timedelta, timezone

import pytest

from croom.calendar.providers.base import CalendarEvent
from croom.core.config import NotesConfig
from croom.notes.mail import Mailer
from croom.notes.room import RoomNotes
from croom.notes.store import NotesStore
from tests.unit.control.test_notes_room_page import NotesRoom, lines
from tests.unit.control.test_page import PageServer, browser, fits  # noqa: F401  (browser is a fixture)
from tests.unit.notes.fake_pw_record import FakePwRecord
from tests.unit.notes.smtp_stand_in import PASSWORD, USER, Relay, certificates
from tests.unit.notes.stand_in import KEY, ServicesThread

ORGANIZER = "anna@example.org"


class MailRoom(NotesRoom):
    """NotesRoom, with a booking under way whose organizer is ORGANIZER, mail switched on, and the stand-in relay."""

    def __init__(self, tmp_path, services, relay, paths, https=True, clear=False):
        from croom.settings.checkin import Registry

        self.registry = Registry(None)
        self.fake = FakePwRecord()
        folder = tmp_path / "run" / "croom-notes"
        folder.mkdir(parents=True)
        config = NotesConfig(enabled=True, speech_address=services.openai_address, speech_model="whisper-large-v3",
                             text_address=services.openai_address, text_model="llama3.3", mail_enabled=True,
                             mail_host="mail.example.org", mail_port=relay.port, mail_user=USER, mail_from="rooms@example.org",
                             mail_security="none" if clear else "starttls")
        authority = str(paths["authority"])
        mailer = Mailer(resolver=lambda host: ("192.168.1.25",), context=lambda: ssl.create_default_context(cafile=authority),
                        dialer=lambda a, p, t: socket.create_connection(("127.0.0.1", relay.port), t))
        self.notes = RoomNotes(lambda: config, NotesStore(tmp_path / "notes"),
                               keys=lambda path: {"speech": KEY, "text": KEY, "mail": PASSWORD}, spawn=self.fake, folder=lambda: folder,
                               max_piece_s=10.0, resolver=lambda host: ("192.168.1.25",) if "example.org" in host else ("127.0.0.1",),
                               mailer=mailer, room="Lab")
        now = datetime.now(timezone.utc)
        event = CalendarEvent(id="budget", title="Budget", start_time=now - timedelta(minutes=10), end_time=now + timedelta(minutes=50),
                              organizer=ORGANIZER, attendees=[ORGANIZER, "bob@example.org"])
        self.server = PageServer(https=https, registry=self.registry, notes=self.notes, calendar_events=[event])
        self.allowed = True


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("relay"))


class RelayThread:
    """The stand-in relay on a loop of its own, for the browser tests' threads."""

    def __init__(self, paths, **kwargs):
        import asyncio
        import threading

        self.loop = asyncio.new_event_loop()
        self.relay = Relay(paths, **kwargs)
        self.thread = threading.Thread(target=self.loop.run_forever, daemon=True)

    def __enter__(self):
        import asyncio

        self.thread.start()
        asyncio.run_coroutine_threadsafe(self.relay.start(), self.loop).result(5)
        return self.relay

    def __exit__(self, *exc):
        import asyncio

        asyncio.run_coroutine_threadsafe(self.relay.close(), self.loop).result(5)
        self.loop.call_soon_threadsafe(self.loop.stop)
        self.thread.join(5)


def open_card(page):
    page.wait_for_function("['free', 'soon'].includes(document.body.dataset.state)", timeout=5000)
    page.locator("#actions button", has_text="Take notes").click()
    page.wait_for_function("document.body.dataset.view === 'notes'", timeout=5000)
    page.wait_for_function("!document.querySelector('#notes-mail').hidden", timeout=5000)


def test_the_tick_names_the_organizer_at_the_table_screen_and_the_mail_goes(browser, tmp_path, paths):  # noqa: F811
    with ServicesThread() as services, RelayThread(paths) as relay, MailRoom(tmp_path, services, relay, paths) as room:
        page = room.page(browser)
        try:
            open_card(page)
            words = page.locator("#notes-mail-words")
            assert words.inner_text().splitlines() == [
                "Also mail the notes to the organizer (anna@example.org) through mail.example.org, on this network",
                "A mail is a copy the room cannot delete."]
            assert page.locator("#notes-mail-tick").is_checked() is False and fits(page)       # off each time
            page.locator("#notes-mail-tick").check()
            page.locator("#notes-actions button", has_text="Cancel").click()
            page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
            open_card(page)
            assert page.locator("#notes-mail-tick").is_checked() is False                     # off again when the card opens again
            page.locator("#notes-mail-tick").check()
            page.locator("#notes-actions button", has_text="Start taking notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Taking notes'", timeout=5000)
            assert ("The notes will also be mailed to the organizer (anna@example.org) through mail.example.org, on this network."
                    in lines(page)) and fits(page)
            link = page.locator("#notes-link").inner_text()
            page.locator("#notes-actions button", has_text="Stop and write the notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Notes written'", timeout=15000)
            page.wait_for_function("[...document.querySelectorAll('#notes-lines li')].some((li) => "
                                   "li.textContent === 'The notes were mailed to the booking\\'s organizer through mail.example.org.')",
                                   timeout=15000)
            assert fits(page) and relay.received[0]["rcpt_to"] == [ORGANIZER]
            notes = room.page(browser, path="/notes/" + link.split("/notes/")[1])
            assert notes.locator("#mail").inner_text() == ("A copy was mailed to the booking's organizer through mail.example.org. "
                                                           "The room cannot delete that copy.")
            assert ORGANIZER not in notes.content() and fits(notes)
            notes.context.close()
        finally:
            page.context.close()


def test_a_screen_on_plain_http_reads_the_bookings_organizer_and_a_relay_in_the_clear_is_said(browser, tmp_path, paths):  # noqa: F811
    with ServicesThread() as services, RelayThread(paths) as relay, MailRoom(tmp_path, services, relay, paths, clear=True) as room:
        page = room.page(browser, secure=False)
        try:
            open_card(page)
            assert page.locator("#notes-mail-words").inner_text().splitlines() == [
                "Also mail the notes to the booking's organizer through mail.example.org, on this network",
                "A mail is a copy the room cannot delete. The notes then cross this network in the clear on their way to the relay."]
            assert ORGANIZER not in page.content() and fits(page)
        finally:
            page.context.close()
