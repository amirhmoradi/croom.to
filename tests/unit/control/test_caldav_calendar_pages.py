"""A room whose calendar is on a CalDAV server, in the browser (spec 2026-12-07 CalDAV, section 3.10): the room page and the door sign
book as a Google room's do, and the three sentences that name the calendar have words of their own, since a CalDAV calendar has no
name people know; and Settings' Calendar page shows the CalDAV fields when CalDAV is chosen. Driven with the Playwright Chromium, as
test_page.py is; no server is asked anything here."""

from types import SimpleNamespace

import pytest

from tests.unit.control.test_microsoft_calendar_pages import fits_the_sign
from tests.unit.control.test_page import PageServer, browser, fits, open_page, open_sign  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_settings_pages import helper, open_settings_page, row  # noqa: F401
from tests.unit.control.test_settings_page import unlocked_page

playwright = pytest.importorskip("playwright.sync_api")

PENDING = "The calendar can't be reached right now; the room will send it when it can."


def as_caldav(server):
    """The page server's booking calendar as a CalDAV room's: the provider's name, and the calendar's name in the server's words."""
    server.calendar.provider = SimpleNamespace(name="caldav")
    server.calendar.read_only = False
    server.rooms.calendar_name = "the calendar"
    return server.google                # the fake calendar behind the real bookings: the CalDAV server, here


def test_the_room_page_of_a_caldav_room_books_and_says_the_calendar(browser, midday):  # noqa: F811
    with PageServer(room_name="Room 1", bookings=True) as server:
        calendar = as_caldav(server)
        calendar.up = False                                                        # the server out of reach: the room books all the same
        page = open_page(browser, server, timezone_id=midday)   # at midday, so that Use now is open whatever the hour
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.wait_for_selector("#actions button:has-text('Use now')", timeout=8000)
        page.click("#actions button:has-text('Use now')")
        page.fill(".bk-name", "Ben")
        page.click(".bk-submit")
        page.wait_for_selector(".bk-done:not([hidden])", timeout=8000)
        said = " ".join(page.locator(".bk-done").inner_text().split())
        assert said.startswith("The room is yours until") and said.endswith(PENDING)
        assert fits(page)
        page.click(".bk-back")
        page.wait_for_function("document.getElementById('detail').textContent === 'Booked here; not in the calendar yet.'", timeout=8000)
        assert page.locator("#events .event .platform").inner_text() == "Not in the calendar yet"
        body = page.locator("body").inner_text()
        assert "Google" not in body and "Outlook" not in body
        assert fits(page) and errors == []
        page.close()


def test_the_door_sign_of_a_caldav_room_books_and_says_the_calendar_in_french(browser, midday):  # noqa: F811
    with PageServer(room_name="Salle 1", bookings=True, language="fr") as server:
        as_caldav(server).up = False
        page = open_sign(browser, server, timezone_id=midday)
        page.wait_for_selector("#use-now", timeout=8000)
        page.click("#use-now")
        page.fill(".bk-name", "Ben")
        page.click(".bk-submit")
        page.wait_for_selector(".bk-done:not([hidden])", timeout=8000)
        assert " ".join(page.locator(".bk-done").inner_text().split()).endswith(
            "Le calendrier est injoignable pour le moment ; la salle l’enverra dès que possible.")
        assert fits_the_sign(page)
        page.click(".bk-back")
        page.wait_for_function("document.querySelectorAll('#events .event').length === 1", timeout=8000)
        assert page.locator("#events .event .who").inner_text() == "Pas encore dans le calendrier"
        assert fits_the_sign(page)
        page.close()


def test_the_calendar_page_shows_the_caldav_fields_when_caldav_is_chosen(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "calendar")
        page.select_option("#setting-calendar-providers", "caldav")
        for path in ("calendar.caldav_url", "calendar.caldav_username", "calendar.caldav_credentials_path"):
            assert row(page, path).is_visible(), path
        assert not row(page, "calendar.microsoft_tenant_id").is_visible()
        assert row(page, "calendar.booking_start").is_visible()
        assert row(page, "calendar.caldav_credentials_path").locator("button:has-text('Type the password')").count() == 1
        assert fits(page)
        page.close()
