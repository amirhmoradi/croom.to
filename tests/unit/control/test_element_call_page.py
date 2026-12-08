"""An Element Call call on the room page (spec 2026-12-08 Element Call): the table draws what the Element Call provider's model offers
(the microphone and the camera) and nothing it hides, names the platform, asks for no passcode, says the room waits to be let in, and
still fits 1280 by 800. The meeting is the control service's stub, given the model the real provider makes (ec_controls); no Element
Call server is asked anything here."""

import pytest

from croom.meeting.magnify import Magnifier
from croom.meeting.providers.base import MeetingInfo, MeetingState
from croom.meeting.providers.element_call import DEFAULT_SSLA, AgreementNeeded, ec_controls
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


SSLA = DEFAULT_SSLA                                                       # Element Call's own, the longest a card is likely to show
PAGE = f"https://{SERVER}/room/#/standup?roomId=!abc123:example.org"     # the call's page as the status names it: never its key


def a_room_that_joins_element_call_as_a_guest(server):
    """The stub meeting refuses a join until the licence agreement comes with it, as the Element Call provider does for a guest join
    (spec 2026-12-08 Element Call, section 12)."""
    meeting = an_element_call_room(server)
    meeting.agreements = []
    join = meeting.join_meeting

    async def join_or_ask(url, agreement=None, **how):
        meeting.agreements.append(agreement)
        if agreement != SSLA:
            meeting.joins.append((url, how.get("display_name"), how.get("passcode")))
            failure = AgreementNeeded(SERVER, SSLA)
            meeting.current_meeting = MeetingInfo(platform="element_call", meeting_id="standup", meeting_url=PAGE,
                                                  error_message=str(failure), agreement=SSLA)
            meeting.set_state(MeetingState.ERROR)
            raise failure
        return await join(url, **how)

    meeting.join_meeting = join_or_ask
    return meeting


def test_a_guest_join_shows_the_agreement_and_accept_and_join_sends_the_link_again_with_it(browser):
    with PageServer() as server:
        meeting = a_room_that_joins_element_call_as_a_guest(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.fill("#link-input", LINK)
        page.evaluate("document.querySelector('#link-form button[type=submit]').click()")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000, polling=100)
        # the sentence a person accepts is the table's, in its language, with the address the server names
        assert page.locator("#detail").inner_text() == f"Joining as a guest accepts this server's Software and Services License Agreement: {SSLA}"
        assert texts(page, "#actions") == ["Dismiss", "Accept and join"]
        assert fits(page)
        page.evaluate("Array.from(document.querySelectorAll('#actions button')).find((b) => b.innerText.includes('Accept')).click()")
        page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000, polling=100)
        # the link the person typed, with its key, and the agreement shown: never the status's page without the key
        assert meeting.agreements == [None, SSLA]
        assert [joined[0] for joined in meeting.joins] == [LINK, LINK]
        assert errors == []
        page.close()


def test_the_agreement_is_said_in_the_room_s_language(browser):
    """A person cannot be said to accept what the table shows in a language they may not read: the card's sentence is the page's own,
    in French here, and only the address is the server's."""
    with PageServer(language="fr") as server:
        meeting = a_room_that_joins_element_call_as_a_guest(server)
        page = open_page(browser, server)
        page.fill("#link-input", LINK)
        page.evaluate("document.querySelector('#link-form button[type=submit]').click()")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000, polling=100)
        assert page.locator("#detail").inner_text() == (
            f"Rejoindre en invité accepte le contrat de licence des logiciels et services de ce serveur : {SSLA}")
        assert texts(page, "#actions") == ["Fermer", "Accepter et rejoindre"]
        assert fits(page)
        assert meeting.agreements == [None]
        page.close()


def test_a_card_on_a_page_that_did_not_start_the_join_offers_only_dismiss(browser):
    with PageServer() as server:
        meeting = an_element_call_room(server)
        page = open_page(browser, server)
        meeting.current_meeting = MeetingInfo(platform="element_call", meeting_id="standup", meeting_url=PAGE,
                                              error_message=str(AgreementNeeded(SERVER, SSLA)), agreement=SSLA)
        meeting.set_state(MeetingState.ERROR)
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000, polling=100)
        assert texts(page, "#actions") == ["Dismiss"]
        assert SSLA in page.locator("#detail").inner_text()
        page.close()
