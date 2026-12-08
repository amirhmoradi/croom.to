"""Meeting notes of a call on the table (spec 2026-11-30 AI in the room, section 9, phase 3), in the venv's Playwright Chromium at 1280
by 800, against phase 1's stand-in services, a fake pw-record and a stand-in for the Jitsi provider's telling:

- in a Jitsi Meet call on a server the organization runs, Take notes is in the meeting screen's top bar beside Magnify, on one row, and
  opens the card, which says the room listens to the people on the call too and tells them first; it turns red while notes are taken;
- a Zoom call has no Take notes; a call that could not be told says so in words, and nothing is recorded;
- the card's Back returns to the meeting screen; every screen fits without scrolling.
"""

import time

import pytest

from croom.meeting.providers.base import MeetingControlError
from croom.notes.store import new_link
from croom.meeting.providers.jitsi import CHAT_NOT_CONFIRMED
from tests.unit.control.test_notes_room_page import NotesRoom, lines
from tests.unit.control.test_page import browser, event, fits, join_by_id, skip_if_day_ends_within  # noqa: F401  (browser is a fixture)
from tests.unit.notes.stand_in import ServicesThread

SERVER = "meet.example.org"


class FakeJitsi:
    """The Jitsi provider as the room reaches it: its name, the server its call is on, and the telling (as the page confirms it, or
    as it fails when Jitsi swallows the chat message)."""

    name = "jitsi"

    def __init__(self):
        self.refuse = None
        self.told = []

    async def notes_server(self):
        return SERVER

    async def tell_notes(self, on, name, message, back, stopped=""):
        self.told.append((on, name))
        if on and self.refuse:
            raise MeetingControlError(self.refuse)


def a_jitsi_call(room, page):
    """Join (the page server's stub joins as a Zoom call), then make it a Jitsi Meet call on SERVER, as its provider would say."""
    join_by_id(page)
    meeting = room.server.meeting
    meeting.jitsi_domains = [SERVER]
    meeting.active_provider = jitsi = FakeJitsi()
    meeting.current_meeting.platform = "jitsi"
    return jitsi


def call_room(tmp_path, services, servers=(SERVER,), **kwargs):
    room = NotesRoom(tmp_path, services, **kwargs)
    room.notes._config().jitsi_servers = list(servers)
    return room


def top_row(page, *selectors):
    boxes = [page.locator(s).bounding_box() for s in selectors]
    return len({round(b["y"] + b["height"] / 2) for b in boxes}) == 1, boxes


def test_take_notes_in_the_top_bar_of_a_jitsi_call_tells_the_call_and_turns_red(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, call_room(tmp_path, services) as room:
        page = room.page(browser)
        try:
            page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
            assert page.locator("#open-notes").is_hidden()                      # no call: Take notes is on the idle card
            jitsi = a_jitsi_call(room, page)
            page.wait_for_function("!document.getElementById('open-notes').hidden", timeout=10000)
            button = page.locator("#open-notes")
            assert button.inner_text().strip() == "Take notes"
            one_row, boxes = top_row(page, "#open-notes", "#open-magnify", "#open-touchpad", "#open-tv-remote")
            assert one_row and boxes[0]["x"] + boxes[0]["width"] <= boxes[1]["x"]   # beside Magnify, before it
            assert fits(page)
            button.click()
            page.wait_for_function("document.body.dataset.view === 'notes'", timeout=5000)
            page.wait_for_function("document.querySelector('#notes-headline').textContent === 'Take notes of this meeting'", timeout=5000)
            assert lines(page)[:2] == ["The room will listen to this meeting: to the people here and to the people on the call.",
                                       "First its name in the call becomes “Lab (taking notes)”, and it writes in the chat that it is "
                                       "taking notes."]
            assert lines(page)[-1] == "Tell everyone before you start." and fits(page)
            assert room.fake.calls == [] and jitsi.told == []                     # the card is not a recording, nor a telling
            page.locator("#notes-actions button", has_text="Start taking notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent === 'Taking notes'", timeout=5000)
            assert jitsi.told == [(True, "Lab (taking notes)")] and len(room.fake.calls) == 2
            assert "In the call the room is named “Lab (taking notes)”, and the chat was told." in lines(page)
            assert page.locator("#notes-code").is_visible() and fits(page)
            page.click("#back-from-notes")
            page.wait_for_function("document.body.dataset.view === 'meeting'", timeout=5000)
            page.wait_for_function("document.getElementById('open-notes').textContent.trim() === 'Taking notes'", timeout=5000)
            assert "notes-on" in button.get_attribute("class")
            assert page.evaluate("getComputedStyle(document.getElementById('open-notes')).backgroundColor") == "rgb(180, 35, 24)"
            assert top_row(page, "#open-notes", "#open-magnify", "#open-touchpad", "#open-tv-remote")[0] and fits(page)
            button.click()
            page.locator("#notes-actions button", has_text="Pause").click()
            page.wait_for_function("document.getElementById('open-notes').textContent.trim() === 'Notes paused'", timeout=5000)
            assert jitsi.told == [(True, "Lab (taking notes)")]                   # paused: the name stays, the chat is not told
            page.locator("#notes-actions button", has_text="Stop and write the notes").click()
            page.wait_for_function("document.querySelector('#notes-kicker').textContent !== 'Notes paused'", timeout=5000)
            assert jitsi.told[-1] == (False, "Lab")                               # the name back, the chat told
            page.locator("#notes-actions button", has_text="Done").click()
            page.wait_for_function("document.body.dataset.view === 'meeting'", timeout=5000)
        finally:
            page.close()


def test_a_zoom_call_has_no_take_notes(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, call_room(tmp_path, services) as room:
        page = room.page(browser)
        try:
            page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
            join_by_id(page)                                                      # the stub's call is Zoom's
            page.wait_for_function("!document.getElementById('open-touchpad').hidden", timeout=5000)
            page.wait_for_timeout(1500)
            assert page.locator("#open-notes").is_hidden()
            card = page.evaluate("fetch('/api/notes').then((r) => r.json())")
            assert card["refused"]["code"] == "call" and card["call"]["allowed"] is False
        finally:
            page.close()


def test_a_call_that_could_not_be_told_says_so_and_records_nothing(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, call_room(tmp_path, services) as room:
        page = room.page(browser)
        try:
            page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
            jitsi = a_jitsi_call(room, page)
            jitsi.refuse = CHAT_NOT_CONFIRMED
            page.wait_for_function("!document.getElementById('open-notes').hidden", timeout=10000)
            page.click("#open-notes")
            page.locator("#notes-actions button", has_text="Start taking notes").click()
            page.wait_for_function("document.getElementById('notes-message').textContent !== ''", timeout=5000)
            assert page.locator("#notes-message").inner_text() == ("The call could not be told, so nothing was recorded: Jitsi did not "
                                                                   "confirm the chat message.")
            assert room.fake.calls == [] and page.locator("#notes-code").is_hidden() and fits(page)
        finally:
            page.close()


def test_beside_the_next_bookings_warning_the_bar_keeps_one_row(browser, tmp_path):  # noqa: F811
    skip_if_day_ends_within(1)
    with ServicesThread() as services:
        room = call_room(tmp_path, services)
        room.server.events = [event("e1", "Quarterly planning review with the regional leadership teams", 8)]
        room.server.room_location = "2nd floor, by the kitchen"
        with room:
            page = room.page(browser)
            try:
                page.wait_for_function("document.body.dataset.state === 'soon'", timeout=5000)
                a_jitsi_call(room, page)
                page.wait_for_function("!document.getElementById('open-notes').hidden && !document.getElementById('next-warning').hidden",
                                       timeout=10000)
                bar = page.locator(".top").bounding_box()
                assert bar["height"] < 150
                assert top_row(page, "#open-notes", "#open-magnify", "#open-touchpad", "#open-tv-remote")[0] and fits(page)
                assert page.locator("#open-notes").get_attribute("aria-label") == "Take notes"
            finally:
                page.close()


@pytest.mark.parametrize("lang, words", [("fr", "Prendre des notes"), ("de", "Notizen machen"), ("pt", "Fazer anotações"), ("ar", "تدوين الملاحظات")])
def test_the_button_speaks_the_room_s_language(browser, tmp_path, lang, words):  # noqa: F811
    with ServicesThread() as services:
        room = call_room(tmp_path, services)
        room.server.language = lang
        with room:
            page = room.page(browser)
            try:
                page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
                a_jitsi_call(room, page)
                page.wait_for_function("!document.getElementById('open-notes').hidden", timeout=10000)
                assert page.locator("#open-notes").inner_text().strip() == words
                assert top_row(page, "#open-notes", "#open-magnify", "#open-touchpad", "#open-tv-remote")[0] and fits(page)
            finally:
                page.close()


def test_the_notes_page_marks_the_words_of_the_call(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, call_room(tmp_path, services) as room:
        link_id, key = new_link()
        words = [{"at": "00:00:00", "where": "In the room", "text": "Shall we ship on Friday?"},
                 {"at": "00:00:04", "where": "On the call", "text": "Yes, Friday works for us."}]
        room.notes.store.save(link_id, key, {"notes": "Ship on Friday.", "words": words, "written_at": "", "minutes": 1},
                              time.time() + 3600)
        page = room.page(browser, path=f"/notes/{link_id}/{key}")
        try:
            marks = page.locator("#words .at").all_inner_texts()
            assert marks == ["00:00:00 · In the room", "00:00:04 · On the call"] and fits(page)
        finally:
            page.close()


# Spec 2026-12-08 (notes from Jitsi's transcription): the words of a call from its Jitsi server's own transcription

class TranscribedJitsi(FakeJitsi):
    """A call whose Jitsi server says it transcribes it, and the lines of that transcription."""

    def __init__(self):
        super().__init__()
        self.sink = None

    def notes_transcribed(self):
        return True

    def notes_person(self, endpoint):
        return {"abc123": (False, "Anna Schmidt")}.get(endpoint)

    async def notes_lines(self, sink):
        self.sink = sink
        return True


@pytest.mark.parametrize("lang, first", [
    ("en", "The words come from meet.example.org's own transcription, which is running in this call: the room records nothing."),
    ("fr", "Les paroles viennent de la transcription propre à meet.example.org"),
    ("ar", "تأتي الكلمات من النسخ النصي الخاص بـ meet.example.org"),
])
def test_in_a_transcribed_call_the_card_says_the_words_come_from_the_server_and_nothing_is_recorded(browser, tmp_path, lang, first):  # noqa: F811
    with ServicesThread() as services:
        room = call_room(tmp_path, services)
        room.notes._config().jitsi_transcripts = True
        room.server.language = lang
        with room:
            page = room.page(browser)
            try:
                page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
                join_by_id(page)
                meeting = room.server.meeting
                meeting.jitsi_domains = [SERVER]
                meeting.active_provider = jitsi = TranscribedJitsi()
                meeting.current_meeting.platform = "jitsi"
                page.wait_for_function("!document.getElementById('open-notes').hidden", timeout=10000)
                page.click("#open-notes")
                page.wait_for_function("document.body.dataset.view === 'notes'", timeout=5000)
                page.wait_for_function("document.querySelectorAll('#notes-lines li').length > 3", timeout=5000)
                shown = lines(page)
                assert shown[0].startswith(first) and fits(page)
                if lang == "en":
                    assert shown[1] == "Where that server sends the sound is set on the server; the room cannot see it."
                    assert not any(line.startswith("The sound goes to") for line in shown)
                page.locator("#notes-actions button").first.click()                 # Start taking notes
                page.wait_for_function("!document.getElementById('notes-code').hidden", timeout=5000)
                assert room.fake.calls == [] and jitsi.told[0][0] is True and fits(page)
                if lang == "en":
                    page.wait_for_function("document.querySelector('#notes-headline').textContent === "
                                           "'The room is taking notes of this meeting'", timeout=5000)
                    assert "The words come from meet.example.org's own transcription." in lines(page)
            finally:
                page.close()


def test_a_card_that_said_nothing_is_recorded_shows_the_recording_before_anything_starts(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services:
        room = call_room(tmp_path, services)
        room.notes._config().jitsi_transcripts = True
        with room:
            page = room.page(browser)
            try:
                page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
                join_by_id(page)
                meeting = room.server.meeting
                meeting.jitsi_domains = [SERVER]
                meeting.active_provider = jitsi = TranscribedJitsi()
                meeting.current_meeting.platform = "jitsi"
                page.wait_for_function("!document.getElementById('open-notes').hidden", timeout=10000)
                page.click("#open-notes")
                page.wait_for_function("document.querySelectorAll('#notes-lines li').length > 3", timeout=5000)
                assert lines(page)[0].endswith("the room records nothing.")
                jitsi.notes_transcribed = lambda: False             # the server stopped transcribing before the tap
                page.locator("#notes-actions button", has_text="Start taking notes").click()
                page.wait_for_function("document.getElementById('notes-message').textContent !== ''", timeout=5000)
                assert page.locator("#notes-message").inner_text() == ("How the room would take these notes changed since the card "
                                                                       "opened, so nothing started: read the card again.")
                assert lines(page)[0] == "The room will listen to this meeting: to the people here and to the people on the call."
                assert room.fake.calls == [] and jitsi.told == [] and page.locator("#notes-code").is_hidden() and fits(page)
            finally:
                page.close()


def test_the_notes_page_names_the_server_and_the_people_of_the_call(browser, tmp_path):  # noqa: F811
    with ServicesThread() as services, call_room(tmp_path, services) as room:
        link_id, key = new_link()
        words = [{"at": "00:00:00", "where": "In the room", "text": "Shall we ship on Friday?"},
                 {"at": "00:00:04", "where": "On the call", "who": "Anna Schmidt", "text": "Yes, Friday works for us."}]
        room.notes.store.save(link_id, key, {"notes": "Ship on Friday.", "words": words, "written_at": "", "minutes": 1,
                                             "transcribed_by": SERVER}, time.time() + 3600)
        page = room.page(browser, path=f"/notes/{link_id}/{key}")
        try:
            assert page.locator("#notes .caution").inner_text() == (
                "Written by a language model from the transcription made by meet.example.org. Check it against what you remember.")
            marks = page.locator("#words .at").all_inner_texts()
            assert marks == ["00:00:00 · In the room", "00:00:04 · On the call, Anna Schmidt"] and fits(page)
        finally:
            page.close()
