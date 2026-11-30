"""A Jitsi Meet meeting on the room page (spec 2026-11-29): the table draws what the Jitsi provider's model offers and nothing it
hides, names the platform, asks for a password as it asks for a Zoom passcode, and still fits 1280 by 800. The meeting is the
control service's stub, given the model the real provider makes of a Jitsi meeting (jitsi_controls); no Jitsi server is asked
anything here."""

import pytest

from croom.meeting.magnify import Magnifier
from croom.meeting.providers.jitsi import PASSWORD_ASKED, PASSWORD_WRONG, jitsi_controls
from tests.unit.control.test_page import (PageServer, browser, card_buttons, fits, open_page,  # noqa: F401  (browser is a fixture)
                                          submit_and_wait_for_the_card, texts)

pytest.importorskip("playwright.sync_api")

SERVER = "meet.example.org"
LINK = f"https://{SERVER}/WeeklyReview"
EVERY_COMMAND = ["toggleAudio", "toggleVideo", "toggleRaiseHand", "setTileView", "sendChatMessage", "password", "hangup",
                 "muteEveryone", "muteRemoteParticipant", "kickParticipant"]
PEOPLE = [{"id": "local1", "name": "Lab", "me": True, "muted": False, "video": True},
          {"id": "ana1", "name": "Ana", "muted": False, "video": True},
          {"id": "bo2", "name": "Bo", "muted": True, "video": False, "hand": True}]


def a_jitsi_room(server, role="participant"):
    """Make the stub meeting a room that joins Jitsi Meet on SERVER, whose meetings have the model the Jitsi provider gives."""
    meeting = server.meeting
    meeting._platforms.append("jitsi")
    meeting.jitsi_domains = [SERVER]
    people = [dict(person, host=True) if person.get("me") and role == "host" else dict(person) for person in PEOPLE]
    meeting.controls = jitsi_controls({"me": {"hand": False}, "role": role, "tile": False, "commands": EVERY_COMMAND},
                                      muted=False, camera_on=True, magnify=Magnifier().state())
    meeting.people = {"count": len(people), "list": people}
    join = meeting.join_meeting

    async def join_as_jitsi(url, **how):
        try:
            return await join(url, **how)
        finally:
            if meeting.current_meeting is not None:
                meeting.current_meeting.platform = "jitsi"     # (the stub knows Zoom's and Meet's links by their shape only)

    meeting.join_meeting = join_as_jitsi
    return meeting


def join_by_link(page, link=LINK):
    page.fill("#link-input", link)
    page.click("#link-form button[type=submit]")
    page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000)


def test_a_typed_jitsi_link_joins_and_the_table_draws_what_jitsi_offers_and_nothing_it_hides(browser):
    with PageServer() as server:
        meeting = a_jitsi_room(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.fill("#link-input", LINK)
        assert page.locator("#passcode-input").is_hidden()            # a Jitsi link has no passcode to ask for before Jitsi asks
        join_by_link(page)
        assert meeting.joins == [(LINK, "Lab", None)]
        assert page.locator("#meeting-detail").inner_text() == "Jitsi Meet meeting"
        assert texts(page, "#meeting-actions") == ["Mute", "Turn camera off", "Raise hand"]           # no Reactions: Jitsi gives no way
        assert texts(page, "#meeting-secondary") == ["Gallery view", "Participants (3)", "Chat"]     # no Captions, no Hide self view, no Host
        assert page.locator("#open-magnify").is_visible()
        assert fits(page)
        assert errors == []
        page.close()


def test_the_room_as_moderator_has_the_host_s_three_controls(browser):
    with PageServer() as server:
        meeting = a_jitsi_room(server, role="host")
        page = open_page(browser, server)
        join_by_link(page)
        assert texts(page, "#meeting-secondary") == ["Gallery view", "Participants (3)", "Chat", "Host"]
        page.click("#meeting-secondary button:has-text('Host')")
        page.wait_for_function("document.body.dataset.view === 'host' && !document.body.classList.contains('settling')", timeout=5000)
        assert texts(page, "#host-actions") == ["Mute all"]                  # no recording, lock, Ask all to unmute or End: Jitsi gives no way
        assert fits(page)
        with page.expect_response(lambda response: "/api/meeting/control" in response.url):
            page.click("#host-actions button:has-text('Mute all')")
        assert ("host.mute_all", None) in meeting.controls_called
        page.close()


def test_a_moderator_s_participants_have_mute_and_remove_and_no_pin(browser):
    with PageServer() as server:
        a_jitsi_room(server, role="host")
        page = open_page(browser, server)
        join_by_link(page)
        page.click("#meeting-secondary button:has-text('Participants')")
        page.wait_for_function("document.body.dataset.view === 'participants' && !document.body.classList.contains('settling')", timeout=5000)
        rows = page.locator("#participant-list .participant")
        assert rows.count() == 3
        assert [b.inner_text().strip() for b in rows.nth(0).locator(".button").all()] == []                    # the room's own row
        assert [b.inner_text().strip() for b in rows.nth(1).locator(".button").all()] == ["Mute", "Remove"]
        assert [b.inner_text().strip() for b in rows.nth(2).locator(".button").all()] == ["Remove"]            # muted already
        assert "Hand raised" in rows.nth(2).inner_text() and "Video off" in rows.nth(2).inner_text()
        assert fits(page)
        page.close()


def test_the_chat_screen_lets_the_room_write(browser):
    with PageServer() as server:
        meeting = a_jitsi_room(server)
        page = open_page(browser, server)
        join_by_link(page)
        page.click("#meeting-secondary button:has-text('Chat')")
        page.wait_for_function("document.body.dataset.view === 'chat' && !document.body.classList.contains('settling')", timeout=5000)
        assert page.locator("#chat-form").is_visible()
        page.fill("#chat-input", "Yes, we hear you")
        page.click("#chat-send")
        page.wait_for_function("document.getElementById('chat-input').value === ''", timeout=5000)
        assert ("chat.send", "Yes, we hear you") in meeting.controls_called
        assert fits(page)
        page.close()


def test_a_join_jitsi_refuses_over_the_password_offers_to_join_again_with_the_link_kept(browser):
    with PageServer() as server:
        meeting = a_jitsi_room(server)
        meeting.fail_before_joining = RuntimeError(PASSWORD_ASKED)
        page = open_page(browser, server)
        page.fill("#link-input", LINK)
        submit_and_wait_for_the_card(page)
        assert page.locator("#kicker").inner_text().upper() == "COULDN'T JOIN"
        assert page.locator("#detail").inner_text() == "Jitsi needs the meeting password"
        assert card_buttons(page) == ["Dismiss", "Join again"]
        assert page.input_value("#link-input") == LINK                    # the link that failed is back in the box
        assert page.locator("#passcode-input").is_visible()                  # and the field is there for it, though the link is not Zoom's
        assert fits(page)
        meeting.fail_before_joining = RuntimeError(PASSWORD_WRONG)           # a wrong one: the same card, saying so
        page.fill("#passcode-input", "our word")
        page.click("#actions button:has-text('Join again')")
        page.wait_for_function("document.getElementById('detail').innerText.includes('is not it')", timeout=5000)
        assert page.locator("#detail").inner_text() == "Jitsi needs the meeting password: the one that was typed is not it"
        assert page.locator("#passcode-input").is_visible() and page.input_value("#link-input") == LINK
        meeting.fail_before_joining = None                                   # the right one
        page.fill("#passcode-input", "the room's word 4821")
        page.click("#actions button:has-text('Join again')")
        page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000)
        assert meeting.joins == [(LINK, "Lab", None), (LINK, "Lab", "our word"), (LINK, "Lab", "the room's word 4821")]
        assert page.input_value("#link-input") == "" and page.locator("#passcode-input").is_hidden()
        page.close()


def test_a_link_to_a_server_the_room_does_not_name_is_refused_on_the_page(browser):
    with PageServer() as server:
        meeting = a_jitsi_room(server)
        page = open_page(browser, server)
        page.fill("#link-input", "https://jitsi.partner.example/WeeklyReview")
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.innerText.includes('Unsupported meeting link')", timeout=5000)
        assert meeting.joins == [] and page.evaluate("document.body.dataset.state") == "free"
        page.close()
