"""The notes sent to the organization's own tools on the room's screens (spec 2026-12-08 notes to your tools), in the venv's Playwright
Chromium at 1280 by 800, against phase 1's stand-in services, a fake pw-record, a stand-in calendar, the stand-in relay and the stand-in
destinations:

- the ready card has a second tick under the mail's, off each time it opens, that names the destination in the administrator's words and
  by its host in the room's, and says a copy there is one the room cannot delete;
- ticked, the card says the notes will also be sent there, and once they are written, that they were;
- the notes page says the copy was sent, and to which host;
- the ready card with both ticks fits in every language of the room's screens (German and French run a third longer than English).
"""

import socket
import ssl
from datetime import datetime, timedelta, timezone

import pytest

from croom.calendar.providers.base import CalendarEvent
from croom.core.config import NotesConfig
from croom.notes.destination import Sender
from croom.notes.mail import Mailer
from croom.notes.room import RoomNotes
from croom.notes.store import NotesStore
from tests.unit.control.room_words import LANGUAGES, catalog
from tests.unit.control.test_notes_mail_page import ORGANIZER, RelayThread
from tests.unit.control.test_notes_room_page import NotesRoom, lines
from tests.unit.control.test_page import PageServer, browser, fits  # noqa: F401  (browser is a fixture)
from tests.unit.notes.destination_stand_in import ACCOUNT_FOLDER, APP_PASSWORD, NAMES, USER, Destinations
from tests.unit.notes.fake_pw_record import FakePwRecord
from tests.unit.notes.smtp_stand_in import PASSWORD, USER as MAIL_USER, certificates
from tests.unit.notes.stand_in import KEY, ServicesThread


class SendRoom(NotesRoom):
    """NotesRoom, with a booking under way, mail switched on with the stand-in relay, and a WebDAV folder on the stand-in destinations."""

    def __init__(self, tmp_path, services, relay, cloud, paths, language=None):
        from croom.settings.checkin import Registry

        self.registry = Registry(None)
        self.fake = FakePwRecord()
        folder = tmp_path / "run" / "croom-notes"
        folder.mkdir(parents=True)
        config = NotesConfig(enabled=True, speech_address=services.openai_address, speech_model="whisper-large-v3",
                             text_address=services.openai_address, text_model="llama3.3", mail_enabled=True,
                             mail_host="mail.example.org", mail_port=relay.port, mail_user=MAIL_USER, mail_from="rooms@example.org",
                             send_kind="webdav", send_address=cloud.address(), send_user=USER,
                             send_name="the Sales team's Nextcloud folder")
        authority = str(paths["authority"])
        mailer = Mailer(resolver=lambda host: ("192.168.1.25",), context=lambda: ssl.create_default_context(cafile=authority),
                        dialer=lambda a, p, t: socket.create_connection(("127.0.0.1", relay.port), t))
        sender = Sender(resolver=lambda host: ("127.0.0.1",), context=lambda: ssl.create_default_context(cafile=authority), timeout=5.0)
        self.notes = RoomNotes(lambda: config, NotesStore(tmp_path / "notes"),
                               keys=lambda path: {"speech": KEY, "text": KEY, "mail": PASSWORD, "send": APP_PASSWORD}, spawn=self.fake,
                               folder=lambda: folder, max_piece_s=10.0,
                               resolver=lambda host: ("192.168.1.25",) if "example.org" in host else ("127.0.0.1",),
                               mailer=mailer, sender=sender, room="Lab")
        now = datetime.now(timezone.utc)
        event = CalendarEvent(id="budget", title="Budget", start_time=now - timedelta(minutes=10), end_time=now + timedelta(minutes=50),
                              organizer=ORGANIZER, attendees=[ORGANIZER, "bob@example.org"])
        self.server = PageServer(https=True, registry=self.registry, notes=self.notes, calendar_events=[event], language=language)
        self.allowed = True


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("cloud"), NAMES + ("mail.example.org",))


class CloudThread(RelayThread):
    """The stand-in destinations on a loop of their own, for the browser tests' threads."""

    def __init__(self, paths):
        super().__init__(paths)
        self.relay = Destinations(paths)


def open_card(page, lang="en"):
    take_notes = "Take notes" if lang == "en" else catalog(lang)["words"]["notes.take_notes"]
    page.wait_for_function("['free', 'soon'].includes(document.body.dataset.state)", timeout=5000)
    page.locator("#actions button", has_text=take_notes).click()
    page.wait_for_function("document.body.dataset.view === 'notes'", timeout=5000)
    page.wait_for_function("!document.querySelector('#notes-send').hidden && !document.querySelector('#notes-mail').hidden", timeout=5000)


def test_the_second_tick_names_the_destination_and_the_notes_go_there(browser, tmp_path, paths):  # noqa: F811
    with ServicesThread() as services, RelayThread(paths) as relay, CloudThread(paths) as cloud, \
            SendRoom(tmp_path, services, relay, cloud, paths) as room:
        page = room.page(browser)
        try:
            open_card(page)
            assert page.locator("#notes-send-words").inner_text().splitlines() == [
                "Also send the notes to the Sales team's Nextcloud folder (cloud.example.org, on this network)",
                "A copy there is kept by cloud.example.org, and the room cannot delete it."]
            assert page.locator("#notes-send-tick").is_checked() is False and fits(page)       # off each time
            page.locator("#notes-send-tick").check()
            page.locator("#notes-actions button", has_text="Cancel").click()
            page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
            open_card(page)
            assert page.locator("#notes-send-tick").is_checked() is False                     # off again when the card opens again
            page.locator("#notes-send-tick").check()
            page.locator("#notes-actions button", has_text="Start taking notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Taking notes'", timeout=5000)
            assert "The notes will also be sent to the Sales team's Nextcloud folder." in lines(page) and fits(page)
            link = page.locator("#notes-link").inner_text()
            page.locator("#notes-actions button", has_text="Stop and write the notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Notes written'", timeout=15000)
            page.wait_for_function("[...document.querySelectorAll('#notes-lines li')].some((li) => li.textContent === "
                                   "'The notes were sent to the Sales team\\'s Nextcloud folder (cloud.example.org).')", timeout=15000)
            assert fits(page) and len(cloud.files[ACCOUNT_FOLDER]) == 1 and relay.received == []   # the mail was not ticked
            notes = room.page(browser, path="/notes/" + link.split("/notes/")[1])
            assert notes.locator("#send").inner_text() == "A copy was sent to cloud.example.org. The room cannot delete that copy."
            assert fits(notes)
            notes.context.close()
        finally:
            page.context.close()


@pytest.mark.parametrize("lang", ("en",) + LANGUAGES)
def test_the_ready_card_with_both_ticks_fits_in_every_language(browser, tmp_path, paths, lang):  # noqa: F811
    with ServicesThread() as services, RelayThread(paths) as relay, CloudThread(paths) as cloud, \
            SendRoom(tmp_path, services, relay, cloud, paths, language=None if lang == "en" else lang) as room:
        page = room.page(browser)
        try:
            open_card(page, lang)
            assert page.locator("#notes-mail-words").inner_text() and page.locator("#notes-send-words").inner_text()
            assert fits(page), f"the ready card with both ticks does not fit 1280 by 800 in {lang}"
        finally:
            page.context.close()
