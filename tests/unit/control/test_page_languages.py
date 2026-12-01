"""
The room's screens in the room's language, in the browser (spec 2026-11-29 room screens languages): in every language the table's
busiest everyday screens fit 1280 by 800 without scrolling, the door sign fits its sizes and the TV its screen, no word on them is left in
English, Arabic and Persian run right to left, and the times, the days and a booking's refusal are the language's. The English screens
are the page tests' own (test_page.py and its neighbours), untouched.
"""

import json

import pytest

from tests.unit.control.room_words import LANGUAGES, RTL, catalog, english
from tests.unit.control.test_laptop_page import TimedLaptop
from tests.unit.control.test_page import PageServer, browser, fits, join_by_id  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_service import event, skip_if_day_ends_within

playwright = pytest.importorskip("playwright.sync_api")

ENGLISH = english()
SIGN_SIZES = ((1280, 800), (800, 1280), (800, 480), (1920, 1080))


def english_left(page, lang):
    """The words on the screen that are some key's English, where that language's catalog has its own: what was left untranslated. Each
    element whose own text is one whole English string counts; a word listed as the same in both languages does not."""
    data = catalog(lang)
    same = set(data.get("same", []))
    known = {}
    for key, text in ENGLISH.items():
        if key in same:
            continue
        own = data["words"][key]
        for form in (text if isinstance(text, tuple) else (text,)):
            if "{" not in form and form.strip() and form not in (own.values() if isinstance(own, dict) else (own,)):
                known[form] = key
    shown = page.evaluate("""() => [...document.querySelectorAll('body *')]
        .filter((e) => e.checkVisibility && e.checkVisibility() && !e.closest('#keyboard'))
        .map((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim())
        .filter(Boolean)""")
    return sorted({f"{text!r} ({known[text]})" for text in shown if text in known})


def room_page(browser, server, state="free", width=1280, height=800, **options):  # noqa: F811
    page = browser.new_page(viewport={"width": width, "height": height}, **options)
    page.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
    page.wait_for_function(f"document.body.dataset.state === '{state}'", timeout=5000)
    return page


def busy_day():
    """A booking later today that is not yet open for joining (Join opens at), one in the past and one after it: the idle card's longest
    words, and a Today list with rows."""
    return [event("e1", "Quarterly planning review", 45), event("e2", "Design review", 120, url=None), event("e3", "Offsite", 200)]


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_idle_screen_with_its_busiest_card_fits_and_is_in_the_language(browser, lang):  # noqa: F811
    skip_if_day_ends_within(4)
    with PageServer(calendar_events=busy_day(), bookings=True, laptop=TimedLaptop(), language=lang) as server:
        page = room_page(browser, server)
        page.wait_for_function("document.querySelectorAll('#actions button').length === 4", timeout=5000)   # Join opens at, Use now, Book room, Laptop
        assert page.evaluate("document.documentElement.lang") == lang
        assert fits(page), lang
        assert english_left(page, lang) == [], lang
        page.close()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_booking_steps_fit_and_are_in_the_language(browser, lang, midday):  # noqa: F811
    with PageServer(bookings=True, language=lang) as server:   # at midday, so that today has open times: its booking hours end at 11:45 PM
        page = room_page(browser, server, timezone_id=midday)
        page.click("#actions button >> nth=0")          # Use now
        page.wait_for_selector("#booking-host .bk-form:not([hidden])")
        assert fits(page) and english_left(page, lang) == [], lang
        page.click("#booking-host .bk-back")
        page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
        page.click("#actions button >> nth=1")          # Book room
        page.wait_for_selector("#booking-host .bk-time")
        assert fits(page) and english_left(page, lang) == [], lang
        page.click("#booking-host .bk-time >> nth=0")
        page.wait_for_selector("#booking-host .bk-form:not([hidden])")
        assert fits(page) and english_left(page, lang) == [], lang
        page.close()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_a_hosts_meeting_screen_with_every_control_fits_and_is_in_the_language(browser, lang):  # noqa: F811
    with PageServer(role="host", language=lang) as server:
        page = room_page(browser, server)
        join_by_id(page)
        page.wait_for_function("document.body.dataset.view === 'meeting' && document.querySelectorAll('#meeting-secondary button').length > 3",
                               timeout=5000)
        assert fits(page), lang
        assert english_left(page, lang) == [], lang
        for screen in ("participants", "host"):
            page.click(f"#meeting-secondary button:has(use[href='#icon-{'users' if screen == 'participants' else 'lock'}'])")
            page.wait_for_function(f"document.body.dataset.view === '{screen}'", timeout=5000)
            assert fits(page) and english_left(page, lang) == [], (lang, screen)
            page.click(f"#back-from-{screen}")
            page.wait_for_function("document.body.dataset.view === 'meeting'", timeout=5000)
        page.close()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_door_sign_fits_its_sizes_and_is_in_the_language(browser, lang):  # noqa: F811
    skip_if_day_ends_within(4)
    with PageServer(calendar_events=busy_day(), room_name="Conference Room Twelve", room_location="2nd floor", bookings=True,
                    language=lang) as server:
        for width, height in SIGN_SIZES:
            page = browser.new_page(viewport={"width": width, "height": height})
            page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
            page.wait_for_function("document.body.dataset.state === 'free' && document.querySelectorAll('#events .event').length > 0", timeout=5000)
            assert fits(page), (lang, width, height)
            assert english_left(page, lang) == [], (lang, width, height)
            page.click("#this-week")
            page.wait_for_function("document.body.dataset.view === 'week' && document.querySelectorAll('#week .day').length === 7", timeout=5000)
            assert fits(page), (lang, width, height, "week")
            assert english_left(page, lang) == [], (lang, width, height, "week")
            page.close()


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_tv_page_is_in_the_language(browser, lang):  # noqa: F811
    skip_if_day_ends_within(1)
    with PageServer(calendar_events=[event("e1", "Design review", 5)], language=lang) as server:
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(f"http://127.0.0.1:{server.port}/tv", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'soon'", timeout=5000)
        assert page.evaluate("document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth")
        words = catalog(lang)["words"]
        assert page.locator("#kicker").text_content() == words["status.starting_soon"]   # (the style sheet sets it in capitals)
        assert english_left(page, lang) == [], lang
        page.close()


@pytest.mark.parametrize("lang", RTL)
def test_arabic_and_persian_run_right_to_left(browser, lang):  # noqa: F811
    skip_if_day_ends_within(4)
    with PageServer(calendar_events=busy_day(), language=lang) as server:
        sign = browser.new_page(viewport={"width": 1280, "height": 800})
        sign.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        sign.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert sign.evaluate("getComputedStyle(document.body).direction") == "rtl"
        rail = sign.locator(".rail").bounding_box()
        assert rail["x"] + rail["width"] == pytest.approx(1280, abs=1)          # the status rail down the right edge, where the words begin
        name = sign.locator("#room-name").bounding_box()
        clock = sign.locator("#clock").bounding_box()
        assert name["x"] + name["width"] > 640 > clock["x"] + clock["width"]  # the name on the right, the clock on the left
        sign.close()
        page = room_page(browser, server)
        assert page.evaluate("getComputedStyle(document.body).direction") == "rtl"
        title = page.locator("#room-name").bounding_box()
        assert title["x"] > 640                                                  # the room's name at the top right
        assert fits(page)
        join_by_id(page)
        page.wait_for_selector(".meeting-pad [data-pan='-1']:visible")
        left, right = (page.locator(f".meeting-pad [data-pan='{pan}']").bounding_box()["x"] for pan in ("-1", "1"))
        assert left < right                                                      # but the camera's arrows point where they point
        page.close()


def test_times_and_days_are_the_language_s(browser):  # noqa: F811
    """French: a 24-hour clock and the day's name in French, from the browser's own Intl; the week's days are named from their dates."""
    with PageServer(language="fr") as server:
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        clock = page.locator("#clock").inner_text()
        assert "AM" not in clock and "PM" not in clock
        assert page.evaluate("document.getElementById('date').textContent === new Intl.DateTimeFormat('fr', "
                             "{ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())")
        page.click("#this-week")
        page.wait_for_function("document.querySelectorAll('#week .day').length === 7", timeout=5000)
        first = page.locator("#week .day-name").first.inner_text()
        assert first == page.evaluate("new Intl.DateTimeFormat('fr', { weekday: 'long' }).format(new Date())")
        page.close()


def test_a_booking_refusal_is_worded_from_its_code_in_the_language(browser):  # noqa: F811
    with PageServer(bookings=True, language="de") as server:
        page = room_page(browser, server)
        page.route("**/api/bookings/now", lambda route: route.fulfill(
            status=409, content_type="application/json", body=json.dumps({"error": "The room is booked now or very soon", "code": "booked_now"})))
        page.click("#actions button >> nth=0")          # Use now
        page.wait_for_selector("#booking-host .bk-form:not([hidden])")
        page.fill("#booking-host .bk-name", "Anna")
        page.click("#booking-host .bk-submit")
        page.wait_for_function("document.querySelector('#booking-host .bk-error').textContent !== ''", timeout=5000)
        assert page.locator("#booking-host .bk-error").inner_text() == catalog("de")["words"]["booking.refused.booked_now"]
        page.close()


def test_a_refusal_with_no_code_the_page_knows_shows_the_room_s_words(browser):  # noqa: F811
    with PageServer(bookings=True, language="de") as server:
        page = room_page(browser, server)
        page.route("**/api/bookings/now", lambda route: route.fulfill(
            status=409, content_type="application/json", body=json.dumps({"error": "That time was just booked in Outlook: Board"})))
        page.click("#actions button >> nth=0")
        page.wait_for_selector("#booking-host .bk-form:not([hidden])")
        page.fill("#booking-host .bk-name", "Anna")
        page.click("#booking-host .bk-submit")
        page.wait_for_function("document.querySelector('#booking-host .bk-error').textContent !== ''", timeout=5000)
        assert page.locator("#booking-host .bk-error").inner_text() == "That time was just booked in Outlook: Board"
        page.close()


def test_a_count_takes_the_language_s_plural_form(browser):  # noqa: F811
    """Arabic has six forms: the page picks the one Intl.PluralRules names for the count."""
    with PageServer(language="ar") as server:
        page = room_page(browser, server)
        forms = catalog("ar")["words"]["sign.starts_in"]
        for n in (0, 1, 2, 3, 11, 100):
            shown = page.evaluate("(n) => window.croomI18n.TN('sign.starts_in', n, 'one', 'other')", n)
            category = page.evaluate("(n) => new Intl.PluralRules('ar').select(n)", n)
            number = page.evaluate("(n) => new Intl.NumberFormat('ar').format(n)", n)
            assert shown == forms[category].replace("{n}", number), (n, category)
        page.close()


# ----------------------------------------------------------------------------------------------------------------------
# A Jitsi Meet meeting (spec 2026-11-29 Jitsi Meet) in each language: the password card, the lobby's wait and a notice under the
# meeting's title. The words Jitsi's provider makes (the password asked for, a refusal, "This meeting is being recorded.") are the
# room software's own and stay English, as every agent's refusal does; everything the page says around them is the language's.


@pytest.mark.parametrize("lang", LANGUAGES)
def test_a_jitsi_meeting_s_password_card_lobby_and_notice_fit_and_are_in_the_language(browser, lang):  # noqa: F811
    from croom.meeting.providers.base import MeetingState
    from croom.meeting.providers.jitsi import PASSWORD_ASKED, RECORDED
    from tests.unit.control.test_jitsi_page import LINK, a_jitsi_room

    words = catalog(lang)["words"]
    label = words["meeting.platform_meeting"].replace("{platform}", "Jitsi Meet")
    with PageServer(language=lang) as server:
        meeting = a_jitsi_room(server, role="host")
        meeting.fail_before_joining = RuntimeError(PASSWORD_ASKED)
        page = room_page(browser, server)
        page.fill("#link-input", LINK)
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000)
        named = (label, words["meeting.the_meeting"])          # the platform is named once the room knows it, else "the meeting"
        assert page.locator("#headline").text_content() in [words["meeting.couldnt_join_label"].replace("{label}", n) for n in named]
        assert page.locator("#actions button").all_text_contents() == [words["meeting.dismiss"], words["meeting.join_again"]]
        assert page.locator("#passcode-input").is_visible()
        assert page.get_attribute("#passcode-input", "placeholder") == words["room.passcode_placeholder"]
        assert fits(page) and english_left(page, lang) == [], (lang, "password")
        meeting.fail_before_joining = None
        meeting.notice = RECORDED
        page.fill("#passcode-input", "4821")
        page.click("#actions button >> nth=1")         # Join again
        page.wait_for_function("document.body.dataset.state === 'meeting'", timeout=5000)
        page.wait_for_function("document.getElementById('meeting-notice').textContent !== ''", timeout=5000)
        assert page.locator("#meeting-detail").text_content() == label
        assert fits(page) and english_left(page, lang) == [], (lang, "meeting")
        meeting.set_state(MeetingState.IN_LOBBY)
        page.wait_for_function("(w) => document.getElementById('meeting-state').textContent === w", arg=words["meeting.state.in_lobby"], timeout=5000)
        assert page.locator("#meeting-detail").text_content() == words["meeting.in_lobby_detail"]
        assert fits(page) and english_left(page, lang) == [], (lang, "lobby")
        page.close()
