"""An Element Call call on the room page (spec 2026-12-08 Element Call): the table draws what the Element Call provider's model offers
(the microphone and the camera) and nothing it hides, names the platform, asks for no passcode, says the room waits to be let in, and
still fits 1280 by 800. The meeting is the control service's stub, given the model the real provider makes (ec_controls); no Element
Call server is asked anything here."""

import pytest

from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.providers.element_call import ec_controls
from tests.unit.control.test_page import PageServer, browser, fits, open_page, texts  # noqa: F401  (browser is a fixture)

pytest.importorskip("playwright.sync_api")

SERVER = "call.example.org"
LINK = f"https://{SERVER}/room/#/standup?roomId=!abc123:example.org&password=Xy7secret"
READING = {"mic": {"on": True, "disabled": False}, "camera": {"on": True, "disabled": False}}


def an_element_call_room(server, reading=READING):
    """Make the stub meeting a room that joins Element Call on SERVER, whose calls have the model the provider gives."""
    meeting = server.meeting
    meeting._platforms.append("element_call")
    meeting.element_call_domains = [SERVER, "matrix.example.org"]
    meeting.controls = ec_controls(reading, muted=False, camera_on=True, magnify=Magnifier().state())
    meeting.people = {"count": 0, "list": []}
    join = meeting.join_meeting

    async def join_as_element_call(url, **how):
        try:
            return await join(url, **how)
        finally:
            if meeting.current_meeting is not None:
                meeting.current_meeting.platform = "element_call"

    meeting.join_meeting = join_as_element_call
    return meeting


def test_a_typed_link_joins_and_the_table_draws_the_microphone_and_the_camera_only(browser):
    with PageServer() as server:
        meeting = an_element_call_room(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.fill("#link-input", LINK)
        assert page.locator("#passcode-input").is_hidden()            # the call's key is in its link
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)
        assert meeting.joins == [(LINK, "Lab", None)]
        assert page.locator("#meeting-detail").inner_text() == "Element Call meeting"
        assert texts(page, "#meeting-actions") == ["Mute", "Turn camera off"]
        assert texts(page, "#meeting-secondary") == []                 # no view, Participants, Chat, Captions or Host
        assert page.locator("#open-magnify").is_visible()
        assert fits(page)
        assert errors == []
        page.close()


def test_a_knock_says_the_room_waits_to_be_let_in(browser):
    with PageServer() as server:
        meeting = an_element_call_room(server)
        page = open_page(browser, server)
        meeting.current_meeting = MeetingInfo(platform="element_call", meeting_id="standup", meeting_url=LINK, waiting="host")
        meeting.set_state(MeetingState.IN_LOBBY)
        page.wait_for_function("document.body.dataset.state === 'joining'", timeout=5000, polling=100)
        assert page.locator("#detail").inner_text() == "Waiting for the host to let the room in."
        assert fits(page)
        page.close()
