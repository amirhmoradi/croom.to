"""Report a problem at the table, in the browser (spec 2026-12-08 report a problem, sections 3.8 and 7): the item of Options and the
button under a failed join's error only while it is on; the three steps and each answer; every step fits 1280 by 800 without scrolling,
the keyboard open included, and so do Options with its seventh item and the error card with its second button, in English and in the
ten languages, with no English left on the translated steps; right to left in Arabic and Persian. The helpdesk is a stand-in sender."""

import pytest

from croom.core.config import HelpdeskConfig
from croom.report.room import Reporter
from croom.report.send import Outcome, failed
from tests.unit.control.room_words import LANGUAGES, RTL
from tests.unit.control.test_page import PageServer, browser, fits  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_page_languages import english_left, room_page

playwright = pytest.importorskip("playwright.sync_api")


class Sender:
    def __init__(self, *outcomes):
        self.outcomes = list(outcomes)
        self.sent = []

    async def send(self, report, config, keys):
        self.sent.append(report)
        return self.outcomes.pop(0) if len(self.outcomes) > 1 else self.outcomes[0]


def reporting(sender, enabled=True):
    config = HelpdeskConfig(enabled=enabled, kind="glpi", url="http://glpi.lan/apirest.php")
    return lambda _config, gather: Reporter(lambda: config, gather, sender=sender, keys=lambda path: {"token": "t"})


def open_report(page):
    page.click("#open-options")
    page.wait_for_selector("#open-report:visible")
    page.click("#open-report")
    page.wait_for_selector("#report-grid .report-category")


def categories(page):
    return [b.inner_text().strip() for b in page.locator("#report-grid .report-category").all()]


def test_off_there_is_no_item_and_no_second_button(browser):  # noqa: F811
    with PageServer(report=reporting(Sender(Outcome(True)), enabled=False)) as server:
        page = room_page(browser, server)
        page.click("#open-options")
        page.wait_for_function("document.body.dataset.view === 'options'")
        assert page.locator("#open-report").is_hidden() and page.locator(".view[data-view='options'] .menu-item:visible").count() == 6
        page.click("#back-from-options")
        server.meeting.fail_next_join = True
        page.fill("#link-input", "98765432100")
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000)
        assert page.locator("#actions button:has-text('Report a problem')").count() == 0
        page.close()


def test_the_three_steps_send_and_the_answer_names_the_ticket(browser):  # noqa: F811
    sender = Sender(Outcome(True, ticket="1234"))
    with PageServer(report=reporting(sender)) as server:
        page = room_page(browser, server)
        page.click("#open-options")
        page.wait_for_selector("#open-report:visible")
        assert page.locator(".view[data-view='options'] .menu-item:visible").count() == 7 and fits(page)
        assert len({round(b["y"]) for b in (i.bounding_box() for i in page.locator(".view[data-view='options'] .menu-item:visible").all())}) == 2
        page.click("#open-report")
        page.wait_for_selector("#report-grid .report-category")
        assert categories(page) == ["Sound", "Camera", "TV", "Joining or in a call", "Bookings", "Door sign", "Table screen", "Something else"]
        assert page.locator("#report-headline").inner_text() == "What is wrong?" and fits(page)
        page.click("#report-grid [data-category='tv']")
        page.wait_for_selector("#report-note:visible")
        page.click("#report-note")
        page.evaluate("window.croomKeyboard.open()")
        page.wait_for_selector("#keyboard:not([hidden])")
        assert fits(page)
        page.fill("#report-note", "The TV stays black")
        page.evaluate("window.croomKeyboard.hide()")
        page.click("#report-actions button:has-text('Next')")
        page.wait_for_selector("#report-words:visible")
        assert "Never a picture or a sound" in page.locator("#report-words").inner_text() and fits(page)
        page.click("#report-actions button:has-text('Send')")
        page.wait_for_function("document.querySelector('#report-message').innerText === 'Sent. Ticket 1234.'", timeout=5000)
        assert fits(page)
        assert sender.sent[0]["category"] == "tv" and sender.sent[0]["note"] == "The TV stays black"
        page.click("#report-message")
        page.wait_for_function("document.body.dataset.view === 'options'", timeout=5000)
        page.close()


def test_the_note_is_skipped_the_keyboards_done_moves_on_and_back_goes_a_step_back(browser):  # noqa: F811
    sender = Sender(Outcome(True))
    with PageServer(report=reporting(sender)) as server:
        page = room_page(browser, server)
        open_report(page)
        page.click("#report-grid [data-category='sound']")
        page.fill("#report-note", "crackles")
        page.press("#report-note", "Enter")                 # the keyboard's Done and Enter send the note's form: the next step
        page.wait_for_selector("#report-words:visible")
        page.click("#back-from-report")
        page.wait_for_selector("#report-note:visible")
        page.click("#report-actions button:has-text('Skip')")
        page.wait_for_selector("#report-words:visible")
        page.click("#report-actions button:has-text('Send')")
        page.wait_for_function("document.querySelector('#report-message').innerText === 'Sent.'", timeout=5000)
        assert sender.sent[0]["note"] == ""
        page.close()


def test_not_sent_yet_and_too_soon_are_said(browser):  # noqa: F811
    with PageServer(report=reporting(Sender(failed("unreachable", "glpi.lan")))) as server:
        page = room_page(browser, server)
        open_report(page)
        page.click("#report-grid [data-category='camera']")
        page.click("#report-actions button:has-text('Skip')")
        page.click("#report-actions button:has-text('Send')")
        page.wait_for_function("document.querySelector('#report-message').innerText.startsWith('Not sent yet')", timeout=5000)
        assert page.locator("#report-message").inner_text() == "Not sent yet: the room tries again for an hour."
        page.click("#report-actions button:has-text('Done')")
        page.wait_for_function("document.body.dataset.view === 'options'", timeout=5000)
        page.click("#open-report")
        page.click("#report-grid [data-category='camera']")
        page.click("#report-actions button:has-text('Skip')")
        page.click("#report-actions button:has-text('Send')")
        page.wait_for_function("document.querySelector('#report-message').innerText.startsWith('Reported')", timeout=5000)
        assert page.locator("#report-message").inner_text() == "Reported 1 minute ago."
        page.close()


def test_a_refusal_is_said_and_a_room_with_laptop_mode_has_nine(browser):  # noqa: F811
    from tests.unit.control.test_laptop_page import TimedLaptop
    with PageServer(report=reporting(Sender(failed("login", "glpi.lan"))), laptop=TimedLaptop()) as server:
        page = room_page(browser, server)
        open_report(page)
        assert categories(page)[-2:] == ["Laptop mode", "Something else"] and len(categories(page)) == 9 and fits(page)
        page.click("#report-grid [data-category='laptop']")
        page.click("#report-actions button:has-text('Skip')")
        page.click("#report-actions button:has-text('Send')")
        page.wait_for_function("document.querySelector('#report-message').innerText.startsWith('Not sent')", timeout=5000)
        assert page.locator("#report-message").inner_text() == "Not sent: the helpdesk refused it. Tell IT."
        page.close()


def test_a_failed_join_has_report_a_problem_under_its_error_and_still_fits(browser):  # noqa: F811
    with PageServer(report=reporting(Sender(Outcome(True, ticket="9")))) as server:
        page = room_page(browser, server)
        server.meeting.fail_next_join = True
        page.fill("#link-input", "98765432100")
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000)
        page.wait_for_selector("#actions button:has-text('Report a problem')")
        assert [b.inner_text().strip() for b in page.locator("#actions button").all()] == ["Dismiss", "Report a problem"] and fits(page)
        page.click("#actions button:has-text('Report a problem')")
        page.wait_for_selector("#report-grid .report-category")
        page.click("#report-grid [data-category='call']")
        page.click("#report-actions button:has-text('Skip')")
        page.click("#report-actions button:has-text('Send')")
        page.wait_for_function("document.querySelector('#report-message').innerText === 'Sent. Ticket 9.'", timeout=5000)
        page.click("#report-actions button:has-text('Done')")
        page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
        page.close()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_every_step_fits_and_is_in_the_language(browser, lang):  # noqa: F811
    from tests.unit.control.test_laptop_page import TimedLaptop
    with PageServer(report=reporting(Sender(Outcome(True, ticket="1234"))), laptop=TimedLaptop(), language=lang) as server:
        page = room_page(browser, server)
        page.click("#open-options")
        page.wait_for_selector("#open-report:visible")
        assert fits(page), lang
        page.click("#open-report")
        page.wait_for_selector("#report-grid .report-category")
        assert len(categories(page)) == 9 and fits(page) and english_left(page, lang) == [], lang
        if lang in RTL:
            assert page.evaluate("getComputedStyle(document.querySelector('.report-box')).direction") == "rtl"
            first = page.locator("#report-grid .report-category").first.bounding_box()
            assert first["x"] > 640, lang                                  # Sound, the first, at the top right
        page.click("#report-grid [data-category='door_sign']")
        page.wait_for_selector("#report-note:visible")
        page.click("#report-note")
        page.evaluate("window.croomKeyboard.open()")
        page.wait_for_selector("#keyboard:not([hidden])")
        assert fits(page) and english_left(page, lang) == [], lang
        page.evaluate("window.croomKeyboard.hide()")
        page.click("#report-actions .button.primary")                       # Next
        page.wait_for_selector("#report-words:visible")
        assert fits(page) and english_left(page, lang) == [], lang
        page.click("#report-actions .button.primary")                       # Send
        page.wait_for_function("document.querySelector('#report-message').dataset.kind === 'ok'", timeout=5000)
        assert fits(page) and english_left(page, lang) == [], lang
        assert "1234" in page.locator("#report-message").inner_text()
        page.close()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_failed_join_card_with_its_second_button_fits_in_the_language(browser, lang):  # noqa: F811
    with PageServer(report=reporting(Sender(Outcome(True))), language=lang) as server:
        page = room_page(browser, server)
        server.meeting.fail_next_join = True
        page.fill("#link-input", "98765432100")
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000)
        page.wait_for_function("document.querySelectorAll('#actions button').length === 2", timeout=5000)
        assert fits(page), lang
        page.close()
