"""A Nextcloud Talk call on the room page (spec 2026-12-08 Nextcloud Talk): the table draws what the Talk provider's model offers (the
microphone and the camera) and nothing it hides, names the platform, asks for a conversation's password as it asks for a Zoom passcode,
says what the room waits for, and still fits 1280 by 800. The meeting is the control service's stub, given the model the real provider
makes (talk_controls); no Nextcloud server is asked anything here."""

import pytest

from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.providers.nextcloud_talk import PASSWORD_ASKED, PASSWORD_WRONG, talk_controls
from tests.unit.control.test_page import (PageServer, browser, card_buttons, fits, open_page,  # noqa: F401  (browser is a fixture)
                                          submit_and_wait_for_the_card, texts)

pytest.importorskip("playwright.sync_api")

SERVER = "cloud.example.org"
LINK = f"https://{SERVER}/call/abcd1234"
READING = {"mic": {"off": False, "disabled": False}, "camera": {"off": False, "disabled": False}, "leave": True}


def a_talk_room(server, reading=READING):
    """Make the stub meeting a room that joins Nextcloud Talk on SERVER, whose calls have the model the provider gives."""
    meeting = server.meeting
    meeting._platforms.append("nextcloud_talk")
    meeting.nextcloud_talk_domains = [SERVER]
    meeting.controls = talk_controls(reading, muted=False, camera_on=True, magnify=Magnifier().state())
    meeting.people = {"count": 0, "list": []}
    join = meeting.join_meeting

    async def join_as_talk(url, **how):
        try:
            return await join(url, **how)
        finally:
            if meeting.current_meeting is not None:
                meeting.current_meeting.platform = "nextcloud_talk"

    meeting.join_meeting = join_as_talk
    return meeting


def join_by_link(page, link=LINK):
    page.fill("#link-input", link)
    page.click("#link-form button[type=submit]")
    page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)


def test_a_typed_link_joins_and_the_table_draws_the_microphone_and_the_camera_only(browser):
    with PageServer() as server:
        meeting = a_talk_room(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.fill("#link-input", LINK)
        assert page.locator("#passcode-input").is_hidden()            # no password to ask for before Talk asks
        join_by_link(page)
        assert meeting.joins == [(LINK, "Lab", None)]
        assert page.locator("#meeting-detail").inner_text() == "Nextcloud Talk meeting"
        assert texts(page, "#meeting-actions") == ["Mute", "Turn camera off"]
        assert texts(page, "#meeting-secondary") == []                 # no view, Participants, Chat, Captions or Host
        assert page.locator("#open-magnify").is_visible()
        assert fits(page)
        assert errors == []
        page.close()


def test_a_join_talk_refuses_over_the_password_offers_to_join_again_with_the_link_kept(browser):
    with PageServer() as server:
        meeting = a_talk_room(server)
        meeting.fail_before_joining = RuntimeError(PASSWORD_ASKED)
        page = open_page(browser, server)
        page.fill("#link-input", LINK)
        submit_and_wait_for_the_card(page)
        assert page.locator("#detail").inner_text() == "Nextcloud Talk needs the conversation's password"
        assert card_buttons(page) == ["Dismiss", "Join again"]
        assert page.input_value("#link-input") == LINK
        assert page.locator("#passcode-input").is_visible()
        assert fits(page)
        meeting.fail_before_joining = RuntimeError(PASSWORD_WRONG)
        page.fill("#passcode-input", "nope")
        page.click("#actions button:has-text('Join again')")
        page.wait_for_function("document.getElementById('detail').innerText.includes('is not it')", timeout=5000, polling=100)
        assert page.locator("#passcode-input").is_visible() and page.input_value("#link-input") == LINK
        meeting.fail_before_joining = None
        page.fill("#passcode-input", "s3cret pass")
        page.click("#actions button:has-text('Join again')")
        page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)
        assert meeting.joins == [(LINK, "Lab", None), (LINK, "Lab", "nope"), (LINK, "Lab", "s3cret pass")]
        page.close()


@pytest.mark.parametrize("waiting, words", [("start", "Waiting for the meeting to start."),
                                            ("host", "Waiting for the host to let the room in.")])
def test_the_waiting_room_says_what_the_room_waits_for(browser, waiting, words):
    with PageServer() as server:
        meeting = a_talk_room(server)
        page = open_page(browser, server)
        meeting.current_meeting = MeetingInfo(platform="nextcloud_talk", meeting_id="abcd1234", meeting_url=LINK, waiting=waiting)
        meeting.set_state(MeetingState.IN_LOBBY)
        page.wait_for_function("document.body.dataset.state === 'joining'", timeout=5000, polling=100)
        assert page.locator("#detail").inner_text() == words
        assert fits(page)
        page.close()
