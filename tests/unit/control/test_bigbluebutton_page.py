"""A BigBlueButton meeting on the room page (spec 2026-12-07): the table draws what the BigBlueButton provider's model offers (the
microphone, the camera, the hand) and nothing it hides, names the platform, asks for a Greenlight room's access code as it asks for a
Zoom passcode, says what a waiting room waits for, and still fits 1280 by 800. The meeting is the control service's stub, given the
model the real provider makes (bbb_controls); no BigBlueButton server is asked anything here."""

from pathlib import Path

import pytest

from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.providers.bigbluebutton import CODE_ASKED, CODE_WRONG, GREENLIGHT_RECORDING, bbb_controls
from tests.unit.control.test_page import (PageServer, browser, card_buttons, fits, open_page,  # noqa: F401  (browser is a fixture)
                                          submit_and_wait_for_the_card, texts)

pytest.importorskip("playwright.sync_api")

SERVER = "bbb.example.org"
LINK = f"https://{SERVER}/rooms/abc-def-ghi/join"


def a_bigbluebutton_room(server):
    """Make the stub meeting a room that joins BigBlueButton on SERVER, whose meetings have the model the provider gives."""
    meeting = server.meeting
    meeting._platforms.append("bigbluebutton")
    meeting.bigbluebutton_domains = [SERVER]
    meeting.controls = bbb_controls({"muted": False, "camera": True, "hand": False}, muted=False, camera_on=True,
                                    magnify=Magnifier().state())
    meeting.people = {"count": 0, "list": []}
    join = meeting.join_meeting

    async def join_as_bigbluebutton(url, **how):
        try:
            return await join(url, **how)
        finally:
            if meeting.current_meeting is not None:
                meeting.current_meeting.platform = "bigbluebutton"

    meeting.join_meeting = join_as_bigbluebutton
    return meeting


def join_by_link(page, link=LINK):
    page.fill("#link-input", link)
    page.click("#link-form button[type=submit]")
    page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)


def test_a_typed_link_joins_and_the_table_draws_the_microphone_the_camera_and_the_hand_only(browser):
    with PageServer() as server:
        meeting = a_bigbluebutton_room(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.fill("#link-input", LINK)
        assert page.locator("#passcode-input").is_hidden()            # no access code to ask for before Greenlight asks
        join_by_link(page)
        assert meeting.joins == [(LINK, "Lab", None)]
        assert page.locator("#meeting-detail").inner_text() == "BigBlueButton meeting"
        assert texts(page, "#meeting-actions") == ["Mute", "Turn camera off", "Raise hand"]
        assert texts(page, "#meeting-secondary") == []                 # no view, Participants, Chat, Captions or Host
        assert page.locator("#open-magnify").is_visible()
        assert fits(page)
        assert errors == []
        page.close()


def test_a_join_greenlight_refuses_over_the_access_code_offers_to_join_again_with_the_link_kept(browser):
    with PageServer() as server:
        meeting = a_bigbluebutton_room(server)
        meeting.fail_before_joining = RuntimeError(CODE_ASKED)
        page = open_page(browser, server)
        page.fill("#link-input", LINK)
        submit_and_wait_for_the_card(page)
        assert page.locator("#detail").inner_text() == "BigBlueButton needs the room's access code"
        assert card_buttons(page) == ["Dismiss", "Join again"]
        assert page.input_value("#link-input") == LINK
        assert page.locator("#passcode-input").is_visible()
        assert fits(page)
        meeting.fail_before_joining = RuntimeError(CODE_WRONG)
        page.fill("#passcode-input", "nope")
        page.click("#actions button:has-text('Join again')")
        page.wait_for_function("document.getElementById('detail').innerText.includes('is not it')", timeout=5000, polling=100)
        assert page.locator("#passcode-input").is_visible() and page.input_value("#link-input") == LINK
        meeting.fail_before_joining = None
        page.fill("#passcode-input", "k3x9qa")
        page.click("#actions button:has-text('Join again')")
        page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)
        assert meeting.joins == [(LINK, "Lab", None), (LINK, "Lab", "nope"), (LINK, "Lab", "k3x9qa")]
        page.close()


@pytest.mark.parametrize("language, words", [
    (None, GREENLIGHT_RECORDING),
    ("fr", "Cette salle Greenlight peut être enregistrée, et sa page demande à chaque personne d’y consentir : la salle ne consent pas "
           "à la place des personnes présentes. Son propriétaire peut désactiver « Allow room to be recorded » dans les paramètres de "
           "la salle"),
])
def test_a_greenlight_room_that_allows_recording_is_said_in_the_table_s_language(browser, language, words):
    """Greenlight's own default for a new room (T-016): the room refuses it, and the person at the table is told what its owner turns
    off, in the room's language (the providers' other words are English)."""
    with PageServer(language=language) as server:
        meeting = a_bigbluebutton_room(server)
        meeting.fail_before_joining = RuntimeError(GREENLIGHT_RECORDING)
        page = open_page(browser, server)
        page.fill("#link-input", LINK)
        submit_and_wait_for_the_card(page)
        assert page.locator("#detail").inner_text() == words
        assert "Join again" not in card_buttons(page)
        assert fits(page)
        page.close()


def test_the_page_s_english_for_greenlight_s_recording_is_the_provider_s():
    app = (Path(__file__).resolve().parents[3] / "src/croom/control/static/app.js").read_text(encoding="utf-8")
    assert f'T("meeting.greenlight_recording", "{GREENLIGHT_RECORDING}")' in app
    assert GREENLIGHT_RECORDING.startswith("This Greenlight room may be recorded") and 'GREENLIGHT_RECORDING = "This Greenlight room may be recorded"' in app


@pytest.mark.parametrize("waiting, words", [("start", "Waiting for the meeting to start."),
                                            ("host", "Waiting for the host to let the room in."),
                                            ("", "Waiting for the host to let the room in.")])
def test_a_waiting_room_says_what_it_waits_for(browser, waiting, words):
    with PageServer() as server:
        meeting = a_bigbluebutton_room(server)
        page = open_page(browser, server)
        meeting.current_meeting = MeetingInfo(platform="bigbluebutton", meeting_id="abc-def-ghi", meeting_url=LINK, waiting=waiting)
        meeting.set_state(MeetingState.IN_LOBBY)
        page.wait_for_function("document.body.dataset.state === 'joining'", timeout=5000, polling=100)
        assert page.locator("#detail").inner_text() == words
        assert fits(page)
        page.close()
