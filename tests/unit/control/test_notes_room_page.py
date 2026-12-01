"""Meeting notes on the room's screens (spec 2026-11-30 AI in the room, section 9, phase 2), in the venv's Playwright Chromium at 1280 by
800, against phase 1's stand-in services and a fake pw-record:

- the table: Take notes on the idle card, the card that names where the sound and the words go, Start taking notes at the room's table
  screen over HTTPS, the tile red with its badge, the code, Pause and Stop and write the notes; a table screen on plain HTTP starts
  nothing; a room whose Meeting notes is off shows nothing new; a join stops the notes and the meeting screen says so;
- the TV's badge, for as long as the room listens;
- the notes page: "The notes will be here when the meeting is over", then the notes and the words, Copy, Delete now.

Every screen must fit without scrolling."""

import asyncio
import json
import urllib.request

import pytest

from croom.core.config import NotesConfig
from croom.notes.room import RoomNotes
from croom.notes.store import NotesStore
from croom.settings.checkin import Registry
from tests.unit.control.test_devices_api import HEADER, TOUCH, checkin_body
from tests.unit.control.test_page import PageServer, browser, fits, join_by_id, open_page  # noqa: F401  (browser is a fixture)
from tests.unit.notes.fake_pw_record import FakePwRecord
from tests.unit.notes.stand_in import KEY, SHORT_REPLY, ServicesThread


class NotesRoom:
    """A page server with HTTPS, Meeting notes on the stand-in services, and the browser's own address as the room's table screen."""

    def __init__(self, tmp_path, services, https=True, allowed=True, keep_hours=24):
        self.registry = Registry(None)
        self.fake = FakePwRecord()
        folder = tmp_path / "run" / "croom-notes"
        folder.mkdir(parents=True)
        config = NotesConfig(enabled=True, speech_address=services.openai_address, speech_model="whisper-large-v3",
                             text_address=services.openai_address, text_model="llama3.3", keep_hours=keep_hours)
        self.notes = RoomNotes(lambda: config, NotesStore(tmp_path / "notes"), keys=lambda path: {"speech": KEY, "text": KEY},
                               spawn=self.fake, folder=lambda: folder, max_piece_s=10.0)
        self.server = PageServer(https=https, registry=self.registry, notes=self.notes)
        self.allowed = allowed

    def __enter__(self):
        self.server.__enter__()
        request = urllib.request.Request(f"http://127.0.0.1:{self.server.port}/api/devices/checkin",
                                         data=json.dumps(checkin_body()).encode(), headers=dict(HEADER, **{"Content-Type": "application/json"}))
        urllib.request.urlopen(request, timeout=5).read()
        if self.allowed:
            self.registry.allow(TOUCH)
        return self

    def __exit__(self, *exc):
        self.server.__exit__(*exc)

    def run(self, coroutine):
        """Run a coroutine on the room's own loop (as a tap at the table would)."""
        return asyncio.run_coroutine_threadsafe(coroutine, self.server._loop).result(10)

    def page(self, browser, path="/", secure=True, width=1280, height=800):  # noqa: F811
        context = browser.new_context(viewport={"width": width, "height": height}, ignore_https_errors=True)
        page = context.new_page()
        port = self.server.https_port if secure else self.server.port
        page.goto(f"{'https' if secure else 'http'}://127.0.0.1:{port}{path}", wait_until="networkidle")
        return page


def tile(page):
    return page.locator("#actions button", has_text="Notes").or_(page.locator("#actions button", has_text="Take notes")).first


def lines(page):
    return page.locator("#notes-lines li").all_inner_texts()


def test_take_notes_at_the_table_screen_over_https_from_the_card_to_the_notes(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, NotesRoom(tmp_path, services) as room:
        page = room.page(browser)
        try:
            page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
            page.locator("#actions button", has_text="Take notes").click()
            page.wait_for_function("document.body.dataset.view === 'notes'", timeout=5000)
            page.wait_for_function("document.querySelector('#notes-headline').textContent === 'Take notes of this meeting'", timeout=5000)
            assert lines(page) == ["The room will listen to this meeting: to the people here.",
                                   "The sound goes to 127.0.0.1, on this network.", "The words go to 127.0.0.1, on this network.",
                                   "The notes are kept 24 hours for whoever scans the code.", "Tell everyone before you start."]
            start = page.locator("#notes-actions button", has_text="Start taking notes")
            assert start.is_enabled() and page.locator("#notes-code").is_hidden() and fits(page)
            assert room.fake.calls == []                                   # the card is not a recording
            start.click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Taking notes'", timeout=5000)
            page.wait_for_function("!document.querySelector('#notes-code').hidden", timeout=5000)
            link = page.locator("#notes-link").inner_text()
            assert link.startswith(f"https://127.0.0.1:{room.server.https_port}/notes/") and page.locator("#notes-qr").is_visible()
            assert len(room.fake.calls) == 1 and fits(page)
            page.click("#back-from-notes")
            page.wait_for_function("document.querySelector('#actions .button.off') !== null", timeout=5000)
            assert page.locator("#actions .button.off").get_attribute("data-badge") == "Taking notes" and fits(page)

            waiting = room.page(browser, path="/notes/" + link.split("/notes/")[1])
            assert waiting.locator("#waiting").inner_text().startswith("The notes will be here when the meeting is over.") and fits(waiting)
            waiting.context.close()

            page.locator("#actions .button.off").click()
            page.locator("#notes-actions button", has_text="Pause").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Notes paused'", timeout=5000)
            assert room.notes.status() == {"on": True, "paused": True} and fits(page)
            page.locator("#notes-actions button", has_text="Go on").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Taking notes'", timeout=5000)
            page.locator("#notes-actions button", has_text="Stop and write the notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Notes written'", timeout=15000)
            assert page.locator("#notes-code").is_hidden() and fits(page)
            assert lines(page)[-1].startswith("Whoever scanned the code can read them until ")
            page.click("#notes-actions button")                            # Done
            page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
            assert page.locator("#actions button", has_text="Take notes").is_visible()

            notes = room.page(browser, path="/notes/" + link.split("/notes/")[1])
            assert notes.locator(".caution").inner_text() == ("Written by a language model from this room's recording. Check it against "
                                                              "what you remember.")
            assert SHORT_REPLY in notes.locator("#notes-text").inner_text()
            assert notes.locator("#words-section h2").inner_text() == "What was said"
            assert notes.locator("#words li .at").first.inner_text() == "00:00:00 · In the room"
            assert notes.locator("#delete-at").inner_text().startswith("They are deleted from the room computer on ")
            notes.locator("#delete").click()
            assert notes.locator("#delete").inner_text() == "Tap again to delete"
            notes.locator("#delete").click()
            notes.locator("#deleted").wait_for(state="visible", timeout=5000)   # (the page's CSP refuses a polled expression)
            assert room.notes.store.count() == 0
            response = notes.goto(notes.url)
            assert response.status == 404
            notes.context.close()
        finally:
            page.context.close()


@pytest.mark.parametrize("width,height", [(1280, 800), (390, 844)])
def test_the_notes_page_fits_a_laptop_and_a_phone(browser, tmp_path, width, height):  # noqa: F811
    with ServicesThread() as services, NotesRoom(tmp_path, services) as room:
        room.run(room.notes.start())
        path = room.notes.link_path()
        room.run(room.notes.stop(True))
        room.run(room.notes.written())
        page = room.page(browser, path=path, width=width, height=height)
        try:
            assert page.locator("#notes").is_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")   # no sideways scroll
            if width == 1280:
                assert page.evaluate("document.documentElement.scrollHeight <= document.documentElement.clientHeight")
        finally:
            page.context.close()


def test_a_table_screen_on_plain_http_starts_nothing_and_says_why(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, NotesRoom(tmp_path, services) as room:
        page = room.page(browser, secure=False)
        try:
            page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
            page.locator("#actions button", has_text="Take notes").click()
            page.wait_for_function("document.querySelector('#notes-message').textContent !== ''", timeout=5000)
            assert page.locator("#notes-message").inner_text().startswith("Notes are started at a table screen that opens the room page over HTTPS")
            assert page.locator("#notes-actions button", has_text="Start taking notes").is_disabled() and fits(page)
            assert room.fake.calls == []
        finally:
            page.context.close()


def test_a_room_whose_meeting_notes_is_off_shows_nothing_new(browser):  # noqa: F811
    with PageServer() as server:
        page = open_page(browser, server)
        try:
            assert page.locator("#actions button", has_text="Take notes").count() == 0
            assert page.locator("#actions button", has_text="Notes").count() == 0
        finally:
            page.close()
        tv = browser.new_page(viewport={"width": 1920, "height": 1080})
        try:
            tv.goto(f"http://127.0.0.1:{server.port}/tv", wait_until="networkidle")
            assert tv.locator("#notes-badge").is_hidden()
        finally:
            tv.close()


def test_a_join_stops_the_notes_and_the_meeting_screen_says_so(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, NotesRoom(tmp_path, services, https=False) as room:
        room.run(room.notes.start())
        page = open_page(browser, room.server)
        try:
            page.wait_for_function("document.querySelector('#actions .button.off') !== null", timeout=5000)
            join_by_id(page)
            page.wait_for_function("document.querySelector('#meeting-message').textContent.startsWith('Notes stopped when the room joined a call.')",
                                   timeout=5000)
            assert room.notes.status() == {"on": False, "paused": False}
        finally:
            page.close()


@pytest.mark.parametrize("width,height", [(1920, 1080), (1280, 720)])
def test_the_tv_says_so_for_as_long_as_the_room_listens(browser, tmp_path, width, height):  # noqa: F811
    with ServicesThread() as services, NotesRoom(tmp_path, services, https=False) as room:
        tv = browser.new_page(viewport={"width": width, "height": height})
        try:
            tv.goto(f"http://127.0.0.1:{room.server.port}/tv", wait_until="networkidle")
            assert tv.locator("#notes-badge").is_hidden()
            room.run(room.notes.start())
            tv.wait_for_function("!document.querySelector('#notes-badge').hidden", timeout=5000)
            assert tv.locator("#notes-badge").inner_text() == "This room is taking notes"
            box = tv.locator("#notes-badge").bounding_box()
            assert box["x"] >= 0 and box["y"] + box["height"] <= height and box["x"] + box["width"] <= width
            room.run(room.notes.pause(True))
            tv.wait_for_function("document.querySelector('#notes-badge-words').textContent === 'Notes paused'", timeout=5000)
            room.run(room.notes.stop(False))
            tv.wait_for_function("document.querySelector('#notes-badge').hidden", timeout=5000)
        finally:
            tv.close()
