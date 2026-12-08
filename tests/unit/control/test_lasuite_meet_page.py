"""A La Suite Meet call on the room page (spec 2026-12-08): the table draws what the La Suite Meet provider's model offers (the
microphone, the camera, the hand) and nothing it hides, names the platform, asks for no passcode, says the room waits for the host,
and still fits 1280 by 800. The meeting is the control service's stub, given the model the real provider makes (lsm_controls); no La
Suite Meet server is asked anything here."""

import pytest

from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.providers.lasuite_meet import lsm_controls
from tests.unit.control.test_page import PageServer, browser, fits, open_page, texts  # noqa: F401  (browser is a fixture)

pytest.importorskip("playwright.sync_api")

SERVER = "visio.example.org"
LINK = f"https://{SERVER}/abc-defg-hij"
READING = {"mic": {"off": False, "disabled": False}, "camera": {"off": False, "disabled": False}, "hand": False}


def a_la_suite_meet_room(server, reading=READING):
    """Make the stub meeting a room that joins La Suite Meet on SERVER, whose calls have the model the provider gives."""
    meeting = server.meeting
    meeting._platforms.append("lasuite_meet")
    meeting.lasuite_meet_domains = [SERVER]
    meeting.controls = lsm_controls(reading, muted=False, camera_on=True, magnify=Magnifier().state())
    meeting.people = {"count": 0, "list": []}
    join = meeting.join_meeting

    async def join_as_la_suite_meet(url, **how):
        try:
            return await join(url, **how)
        finally:
            if meeting.current_meeting is not None:
                meeting.current_meeting.platform = "lasuite_meet"

    meeting.join_meeting = join_as_la_suite_meet
    return meeting


def join_by_link(page, link=LINK):
    page.fill("#link-input", link)
    page.click("#link-form button[type=submit]")
    page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)


def test_a_typed_link_joins_and_the_table_draws_the_microphone_the_camera_and_the_hand_only(browser):
    with PageServer() as server:
        meeting = a_la_suite_meet_room(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.fill("#link-input", LINK)
        assert page.locator("#passcode-input").is_hidden()            # La Suite Meet has no passcode
        join_by_link(page)
        assert meeting.joins == [(LINK, "Lab", None)]
        assert page.locator("#meeting-detail").inner_text() == "La Suite Meet meeting"
        assert texts(page, "#meeting-actions") == ["Mute", "Turn camera off", "Raise hand"]
        assert texts(page, "#meeting-secondary") == []                 # no view, Participants, Chat, Captions or Host
        assert page.locator("#open-magnify").is_visible()
        assert fits(page)
        assert errors == []
        page.close()


def test_the_waiting_room_says_the_room_waits_for_the_host(browser):
    with PageServer() as server:
        meeting = a_la_suite_meet_room(server)
        page = open_page(browser, server)
        meeting.current_meeting = MeetingInfo(platform="lasuite_meet", meeting_id="abc-defg-hij", meeting_url=LINK, waiting="host")
        meeting.set_state(MeetingState.IN_LOBBY)
        page.wait_for_function("document.body.dataset.state === 'joining'", timeout=5000, polling=100)
        assert page.locator("#detail").inner_text() == "Waiting for the host to let the room in."
        assert fits(page)
        page.close()
