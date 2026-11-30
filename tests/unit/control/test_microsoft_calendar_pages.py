"""A room that reads a Microsoft 365 calendar, in the browser (spec 2026-11-29): the room page and the door sign show its bookings, offer
no booking and say where to book; a Teams booking is shown and not offered to join; while Microsoft is out of reach the last bookings stay
with the time they are from; and Settings' Calendar page moves a room to Microsoft 365 and takes the client secret without showing it
again. Driven with the Playwright Chromium, as test_page.py is; Microsoft itself is never asked anything here."""

import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from croom.calendar.providers.base import CalendarEvent, MeetingPlatform
from tests.unit.control.test_page import PageServer, browser, event, fits, open_page, open_sign, skip_if_day_ends_within  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_service import StubCalendar
from tests.unit.control.test_settings_pages import config_of, helper, message, open_settings_page, row, today_in_words, wait_message
from tests.unit.control.test_settings_page import unlocked_page

playwright = pytest.importorskip("playwright.sync_api")

NOTE = "Book this room in Outlook: booking here is not set up."
SECRET = "abc8Q~s3cr3t.Value_of-the-client-secret"
TENANT = "0a1b2c3d-aaaa-bbbb-cccc-444455556666"
CLIENT = "9f8e7d6c-aaaa-bbbb-cccc-ddddeeeeffff"


def teams_booking(event_id, title, starts_in_minutes):
    """As the Microsoft provider gives a Teams meeting: the platform's name and no link."""
    start = datetime.now(timezone.utc) + timedelta(minutes=starts_in_minutes)
    return CalendarEvent(id=event_id, title=title, start_time=start, end_time=start + timedelta(minutes=30),
                         meeting_url=None, meeting_platform=MeetingPlatform.MICROSOFT_TEAMS)


@pytest.fixture
def microsoft_room(monkeypatch):
    """The page server's calendar is one the room reads and does not book in, as the calendar service of a Microsoft 365 room is."""
    monkeypatch.setattr(StubCalendar, "read_only", True, raising=False)
    monkeypatch.setattr(StubCalendar, "offline_since", None, raising=False)
    return monkeypatch


def test_the_room_page_shows_the_bookings_offers_no_booking_and_says_where_to_book(browser, microsoft_room):  # noqa: F811
    skip_if_day_ends_within(2)
    bookings = [event("z1", "Design review", 30), teams_booking("t1", "Board call", 70),
                event("p1", "Offsite lunch", 100, url=None, platform=MeetingPlatform.UNKNOWN)]
    with PageServer(calendar_events=bookings) as server:
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.wait_for_function("document.querySelectorAll('#events .event').length === 3", timeout=5000)
        assert page.locator("#calendar-note").inner_text() == NOTE
        for gone in ("#use-now", "#book-room", "#end-booking"):
            assert page.locator(gone).count() == 0, gone                          # nothing to tap that would only fail
        rows = page.locator("#events .event")
        assert [rows.nth(n).locator(".title").inner_text() for n in range(3)] == ["Design review", "Board call", "Offsite lunch"]
        assert rows.nth(0).locator(".platform").inner_text() == "Zoom"
        assert rows.nth(1).locator(".platform").count() == 0 and rows.nth(1).locator("button").count() == 0   # Teams: a booking, not one to join
        assert fits(page) and errors == []
        page.close()


def test_the_room_page_with_nothing_booked_says_both(browser, microsoft_room):  # noqa: F811
    with PageServer() as server:
        page = open_page(browser, server)
        page.wait_for_function("document.getElementById('calendar-note').textContent !== ''", timeout=5000)
        assert page.locator("#calendar-note").inner_text() == "Nothing scheduled today. " + NOTE
        assert fits(page)
        page.close()


def test_while_microsoft_is_out_of_reach_the_room_page_keeps_the_bookings_and_says_since_when(browser, microsoft_room):  # noqa: F811
    skip_if_day_ends_within(1)
    since = datetime.now().astimezone().replace(hour=9, minute=41, second=0, microsecond=0)
    microsoft_room.setattr(StubCalendar, "offline_since", since, raising=False)
    with PageServer(calendar_events=[event("z1", "Design review", 30)], calendar_connected=False) as server:
        page = open_page(browser, server)
        page.wait_for_function("document.querySelectorAll('#events .event').length === 1", timeout=5000)
        assert words(page, "#calendar-note") == "Calendar offline since 9:41 AM. " + NOTE    # no "Bookings made here will sync"
        assert page.locator("#events .title").inner_text() == "Design review"
        assert fits(page)
        page.close()


def test_a_microsoft_room_never_read_says_not_connected_and_where_to_book(browser, microsoft_room):  # noqa: F811
    with PageServer(calendar_connected=False) as server:
        page = open_page(browser, server)
        page.wait_for_function("document.getElementById('calendar-note').textContent !== ''", timeout=5000)
        assert page.locator("#calendar-note").inner_text() == "Calendar not connected. " + NOTE
        page.close()


def test_a_google_room_says_nothing_of_outlook(browser):  # noqa: F811
    with PageServer() as server:
        page = open_page(browser, server)
        page.wait_for_function("document.getElementById('calendar-note').textContent !== ''", timeout=5000)
        assert page.locator("#calendar-note").inner_text() == "Nothing scheduled today."
        page.close()


def test_the_door_sign_shows_the_bookings_has_no_book_button_and_says_where_to_book(browser, microsoft_room):  # noqa: F811
    skip_if_day_ends_within(2)
    bookings = [event("z1", "Design review", 30), teams_booking("t1", "Board call", 70),
                event("p1", "Offsite lunch", 100, url=None, platform=MeetingPlatform.UNKNOWN)]
    with PageServer(calendar_events=bookings, room_name="Conference Room Twelve") as server:
        for width, height in ((1280, 800), (800, 1280), (800, 480)):
            page = open_sign(browser, server, width, height)
            page.wait_for_function("document.querySelectorAll('#events .event').length > 0", timeout=5000)
            assert page.locator("#calendar-note").inner_text() == NOTE, (width, height)
            assert not page.locator("#sign-actions").is_visible() and page.locator("#book").count() == 0 and page.locator("#use-now").count() == 0
            assert fits_the_sign(page), (width, height)
            page.close()
        page = open_sign(browser, server)
        rows = page.locator("#events .event")
        assert [rows.nth(n).locator(".title").inner_text() for n in range(3)] == ["Design review", "Board call", "Offsite lunch"]
        assert rows.nth(1).locator(".who").inner_text() == "Teams"                 # named for what it is; the sign joins nothing
        page.close()


def test_while_microsoft_is_out_of_reach_the_door_sign_keeps_the_day_and_says_since_when(browser, microsoft_room):  # noqa: F811
    skip_if_day_ends_within(1)
    since = datetime.now().astimezone().replace(hour=9, minute=41, second=0, microsecond=0)
    microsoft_room.setattr(StubCalendar, "offline_since", since, raising=False)
    with PageServer(calendar_events=[event("z1", "Design review", 30)], calendar_connected=False) as server:
        page = open_sign(browser, server)
        page.wait_for_function("document.querySelectorAll('#events .event').length === 1", timeout=5000)
        assert words(page, "#calendar-note") == "Calendar offline since 9:41 AM. " + NOTE
        assert fits_the_sign(page)
        page.close()


# --- a Microsoft 365 room whose application may write: booked as a Google room is, and its calendar is called Outlook


def as_outlook(server):
    """The page server's booking calendar as a Microsoft 365 room's is once it has proven it may write (spec 2026-11-29 booking): the
    provider's name, and the calendar's name in the words the bookings say."""
    server.calendar.provider = SimpleNamespace(name="microsoft")
    server.calendar.read_only = False
    server.rooms.calendar_name = "Outlook"
    return server.google                # the fake calendar behind the real bookings: Outlook, here


def test_the_room_page_of_a_microsoft_room_that_books_offers_booking_and_names_outlook(browser):  # noqa: F811
    with PageServer(room_name="Room 1", bookings=True) as server:
        outlook = as_outlook(server)
        page = open_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.wait_for_selector("#actions button:has-text('Use now')", timeout=8000)
        assert page.locator("#actions button:has-text('Book room')").count() == 1
        assert "Outlook" not in page.locator("#calendar-note").inner_text()        # nothing to say: this room books here
        outlook.up = False                                                         # Microsoft out of reach: the room books all the same
        page.click("#actions button:has-text('Use now')")
        page.fill(".bk-name", "Ben")
        page.click(".bk-submit")
        page.wait_for_selector(".bk-done:not([hidden])", timeout=8000)
        said = " ".join(page.locator(".bk-done").inner_text().split())
        assert said.startswith("The room is yours until") and said.endswith(
            "Outlook can't be reached right now; the room will send it when it can.")
        assert fits(page)
        page.click(".bk-back")
        page.wait_for_function("document.getElementById('detail').textContent === 'Booked here; not in Outlook yet.'", timeout=8000)
        assert page.locator("#events .event .platform").inner_text() == "Not in Outlook yet"
        assert "Google" not in page.locator("body").inner_text()
        assert fits(page) and errors == []
        page.close()


def test_the_door_sign_of_a_microsoft_room_that_books_offers_booking_and_names_outlook(browser):  # noqa: F811
    with PageServer(room_name="Room 1", bookings=True) as server:
        outlook = as_outlook(server)
        outlook.up = False
        page = open_sign(browser, server)
        page.wait_for_selector("#use-now", timeout=8000)
        assert page.locator("#book").is_visible()
        page.click("#use-now")
        page.fill(".bk-name", "Ben")
        page.click(".bk-submit")
        page.wait_for_selector(".bk-done:not([hidden])", timeout=8000)
        assert " ".join(page.locator(".bk-done").inner_text().split()).endswith(
            "Outlook can't be reached right now; the room will send it when it can.")
        assert fits_the_sign(page)
        page.click(".bk-back")
        page.wait_for_function("document.querySelectorAll('#events .event').length === 1", timeout=8000)
        assert page.locator("#events .event .who").inner_text() == "Not in Outlook yet"
        assert fits_the_sign(page)
        page.close()


def words(page, selector):
    """An element's text with every kind of space as a plain one (the pages write a time with a narrow no-break space before AM)."""
    return " ".join(page.locator(selector).inner_text().split())


def fits_the_sign(page):
    """True when the sign's page needs no scrolling, either way."""
    return page.evaluate("""() => { const d = document.documentElement;
        return d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth; }""")


# --- Settings, then Calendar


def test_the_calendar_page_shows_each_calendars_own_settings_and_moves_a_room_to_microsoft_365(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "calendar")
        google = ("calendar.google_calendar_id", "calendar.google_credentials_path")
        microsoft = ("calendar.microsoft_tenant_id", "calendar.microsoft_client_id", "calendar.microsoft_room_mailbox",
                     "calendar.microsoft_credentials_path")
        hours = ("calendar.booking_start", "calendar.booking_end")           # for either calendar: the room's screens book in both
        assert page.input_value("#setting-calendar-providers") == "google"
        assert all(row(page, path).is_visible() for path in google + hours) and not any(row(page, path).is_visible() for path in microsoft)
        assert "A Microsoft 365 room books once its application may write to the room mailbox" in row(
            page, "calendar.providers").locator(".setting-help").inner_text()

        page.select_option("#setting-calendar-providers", "")                 # no calendar: nothing to book in, so no hours
        assert not any(row(page, path).is_visible() for path in google + microsoft + hours)
        page.select_option("#setting-calendar-providers", "microsoft")       # the other calendar's settings take their place at once
        assert all(row(page, path).is_visible() for path in microsoft + hours) and not any(row(page, path).is_visible() for path in google)
        assert fits(page)

        key = row(page, "calendar.microsoft_credentials_path")
        assert key.locator(".credential-summary").inner_text() == "Not set"
        assert [b.inner_text() for b in key.locator(".credential-actions .button").all()] == ["Upload", "From USB stick", "Type the secret"]
        key.locator(".credential-type").click()
        secret = key.locator(".credential-secret")
        assert secret.get_attribute("type") == "password" and secret.get_attribute("data-keyboard") == "setting"
        key.locator(".credential-save-typed").click()                         # blank: refused in words
        page.wait_for_function("document.querySelector(\"[data-kind='microsoft'] .credential-message\").textContent !== ''", timeout=5000)
        assert key.locator(".credential-message").inner_text() == "The client secret can't be blank"
        secret.fill(SECRET)
        key.locator(".credential-save-typed").click()
        page.wait_for_function("document.querySelector(\"[data-kind='microsoft'] .credential-summary\").textContent.startsWith('Client secret')",
                               timeout=8000)
        assert key.locator(".credential-summary").inner_text() == f"Client secret, saved {today_in_words()}"
        assert not key.locator(".credential-typed").is_visible() and secret.input_value() == ""
        assert message(page) == "Saved: applies after a restart"
        saved = admin.paths.config_dir / "microsoft-credentials.json"
        assert json.loads(saved.read_text()) == {"client_secret": SECRET} and (saved.stat().st_mode & 0o777) == 0o600
        assert SECRET not in page.content() and SECRET not in admin.config.read_text()

        page.fill("#setting-calendar-microsoft-tenant-id", "common")          # not a tenant of one's own: refused beside its field
        page.fill("#setting-calendar-microsoft-client-id", CLIENT)
        page.fill("#setting-calendar-microsoft-room-mailbox", "room1@example.com")
        page.click(".settings-save")
        wait_message(page, "Not saved: see the settings marked")
        assert "or its domain" in row(page, "calendar.microsoft_tenant_id").locator(".setting-error").inner_text()
        page.fill("#setting-calendar-microsoft-tenant-id", TENANT)
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        calendar = config_of(admin)["calendar"]
        assert calendar["providers"] == ["microsoft"] and calendar["microsoft_tenant_id"] == TENANT
        assert calendar["microsoft_client_id"] == CLIENT and calendar["microsoft_room_mailbox"] == "room1@example.com"
        assert calendar["microsoft_credentials_path"] == str(saved)
        assert calendar["google_calendar_id"] == "c_1@resource.calendar.google.com"     # kept, for a way back
        assert page.locator(".settings-restart").is_visible() and fits(page) and errors == []
        page.close()

        again = unlocked_page(browser, server)                                 # opened again: the page is the Microsoft 365 one
        open_settings_page(again, "calendar")
        assert again.input_value("#setting-calendar-providers") == "microsoft"
        assert row(again, "calendar.microsoft_room_mailbox").is_visible() and not row(again, "calendar.google_calendar_id").is_visible()
        assert again.input_value("#setting-calendar-microsoft-room-mailbox") == "room1@example.com"
        again.close()


def test_the_secrets_id_pasted_for_the_secret_is_refused_under_its_row(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "calendar")
        page.select_option("#setting-calendar-providers", "microsoft")
        key = row(page, "calendar.microsoft_credentials_path")
        key.locator(".credential-type").click()
        key.locator(".credential-secret").fill("0a1b2c3d-1111-2222-3333-444455556666")
        key.locator(".credential-save-typed").click()
        refusal = key.locator(".credential-message")
        page.wait_for_function("document.querySelector(\"[data-kind='microsoft'] .credential-message\").textContent !== ''", timeout=5000)
        assert refusal.inner_text() == "This is the secret's ID, not the secret: copy the Value shown beside it when the secret was made"
        assert key.locator(".credential-summary").inner_text() == "Not set" and "save_credential" not in admin.jobs_asked()
        page.close()
