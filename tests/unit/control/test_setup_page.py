"""A room's first run in the venv's Chromium (docs/quick-start.md): the TV says where the room page is, in large type, in place of its
status; the room page shows Get started, with where each thing stands read from the room and each row opening the screen that does it;
and both go, for good, when the list is hidden or the room has joined its first call. A room that is not on its first run shows
neither, and asks the room nothing more than it did. Driven as test_page.py and test_tv_page.py are."""

import json

import numpy
import pytest
import yaml

from croom.meeting.providers.base import MeetingState
from tests.unit.control.test_page import PageServer, browser, event, fits, join_by_id, open_kiosk_page, open_page  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_service import StubTv, skip_if_day_ends_within
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin
from tests.unit.control.test_settings_page import enter, pins_of, view, wait_title
from tests.unit.settings.test_credentials import ZOOM

playwright = pytest.importorskip("playwright.sync_api")
cv2 = pytest.importorskip("cv2")

HOME = {"url": "http://192.168.1.20:8080/", "name_url": "http://raspberrypi.local:8080/"}
ROWS = [("google", "Sign in to Google", "Needed to join Google Meet", "Not signed in"),
        ("zoom", "Add Zoom keys", "Needed to join Zoom", "Not added"),
        ("pin", "Choose a Settings PIN", "Settings asks you to choose it the first time", "Not chosen"),
        ("calendar", "Connect a calendar", "Optional: today's bookings and Join now", "Not connected"),
        ("tv", "Pair the TV", "Optional: turn the TV on and change its input from here", "Not paired")]


def first_run(**kwargs):
    """A room on its first run: no calendar, as the installer's own config leaves it, and at an address of its own."""
    kwargs.setdefault("calendar_connected", False)
    kwargs.setdefault("addresses", dict(HOME))
    kwargs.setdefault("room_name", "Board room")
    kwargs.setdefault("room_location", "")
    return PageServer(first_run=True, **kwargs)


def open_tv(browser, server, width=1280, height=720):  # noqa: F811
    page = browser.new_page(viewport={"width": width, "height": height})
    page.goto(f"http://127.0.0.1:{server.port}/tv", wait_until="networkidle")
    page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
    return page


def open_room(browser, server, width=1280, height=800):  # noqa: F811
    page = browser.new_page(viewport={"width": width, "height": height})
    page.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
    page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
    return page


def rows(page):
    """Each row of Get started that is shown: (its key, its words, what it is for, where it stands, whether it is done)."""
    return page.eval_on_selector_all(".setup-row:not([hidden]) .setup-item", """items => items.map(b => [b.dataset.item,
        b.querySelector('.setup-title').innerText, b.querySelector('.setup-why').innerText, b.querySelector('.setup-state').innerText, b.dataset.done])""")


def scanned(page):
    """What a phone's camera reads from the code on the TV: OpenCV's reader, on a picture of the code as the page drew it."""
    shot = page.locator("#first-run-qr").screenshot()
    picture = cv2.imdecode(numpy.frombuffer(shot, numpy.uint8), cv2.IMREAD_GRAYSCALE)
    text, _, _ = cv2.QRCodeDetector().detectAndDecode(picture)
    return text


def inside_the_screen(page, selector):
    """Whether every element the selector finds that is shown lies inside the window, with nothing of the page scrolling sideways."""
    return page.evaluate("""(selector) => document.documentElement.scrollWidth <= innerWidth
        && [...document.querySelectorAll(selector)].filter(e => e.offsetParent !== null).every(e => { const r = e.getBoundingClientRect();
            return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })""", selector)


# --- The TV


@pytest.mark.parametrize("width, height, large", [(1280, 720, 60), (1920, 1080, 90)])
def test_on_a_rooms_first_run_the_tv_says_where_the_room_page_is_in_large_type(browser, width, height, large):  # noqa: F811
    with first_run() as server:
        page = open_tv(browser, server, width, height)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.wait_for_selector("#first-run:not([hidden])", timeout=5000)
        page.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=5000)
        assert page.locator("#first-run-room").inner_text() == "Board room"
        assert page.locator("#first-run .kicker").inner_text().upper() == "SET UP THIS ROOM"
        assert page.locator("#first-run-lead").inner_text() == "On a phone or laptop on this network, open"
        assert page.locator("#first-run-url").inner_text() == "http://192.168.1.20:8080"            # as a person types it: no slash at its end
        assert page.locator("#first-run-name").inner_text() == "or http://raspberrypi.local:8080"
        assert "This screen stays until the room's first call" in page.locator("#first-run-foot").inner_text()
        # In place of the status and the hint; the clock stays
        for gone in ("#headline", "#kicker", "#room-name", "#hint", "#brand-logo", "#bounce-logo"):
            assert page.locator(gone).is_hidden(), gone
        assert page.locator("#clock").is_visible()
        size = page.locator("#first-run-url").evaluate("e => parseFloat(getComputedStyle(e).fontSize)")
        assert size >= large, size                                                                    # read from across the room
        assert page.locator("#first-run-url").evaluate("e => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)") < 1.5   # on one line
        assert inside_the_screen(page, "#first-run, #first-run *, .top *")
        # The same address as a QR code beside it, which a reader that had no part in making it reads back
        assert page.locator("#first-run-scan").is_visible() and "scan it with a phone's camera" in page.locator("#first-run-scan figcaption").inner_text()
        assert scanned(page) == "http://192.168.1.20:8080/"
        side = page.locator("#first-run-qr").bounding_box()
        assert abs(side["width"] - side["height"]) < 1 and side["width"] >= 0.2 * width, side          # square, and large enough to scan from the table
        assert page.locator("button, a, input").count() == 0                                          # the TV has nothing to press
        assert errors == []
        page.close()


@pytest.mark.parametrize("width, height", [(1280, 720), (1920, 1080), (1024, 600)])
def test_a_long_address_steps_down_and_stays_on_the_tv(browser, width, height):  # noqa: F811
    long = {"url": "http://conference-room-twelve.office.internal:18080/",
            "name_url": "http://conference-room-twelve-east-wing-second-floor.local:18080/"}
    with first_run(addresses=long, room_name="Conference Room Twelve, East Wing, Second Floor") as server:
        page = open_tv(browser, server, width, height)
        page.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=5000)
        assert page.locator("#first-run-url").inner_text() == long["url"].rstrip("/")
        shape = page.locator("#first-run-url").evaluate("""e => [e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight),
            parseFloat(getComputedStyle(e).fontSize), e.scrollWidth <= e.clientWidth]""")
        assert shape[0] < 1.5 and shape[2], shape                                                     # still one line, and none of it cut off
        assert 0.024 * width <= shape[1] < 0.056 * width, shape                                       # in smaller type than a short address, and still read from the table
        assert inside_the_screen(page, "#first-run, #first-run *, .top *"), (width, height)
        assert scanned(page) == long["url"]
        page.close()


def test_an_everyday_address_at_its_longest_keeps_to_one_line_beside_the_code(browser):  # noqa: F811
    """Fifteen digits and a port: the type steps down a little rather than break the address in two."""
    with first_run(addresses={"url": "http://192.168.100.200:8080/", "name_url": None}) as server:
        page = open_tv(browser, server)
        page.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=5000)
        shape = page.locator("#first-run-url").evaluate("""e => [e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight),
            parseFloat(getComputedStyle(e).fontSize), e.scrollWidth <= e.clientWidth]""")
        assert shape[0] < 1.5 and shape[2] and shape[1] >= 40, shape
        assert inside_the_screen(page, "#first-run, #first-run *")
        assert scanned(page) == "http://192.168.100.200:8080/"
        page.set_viewport_size({"width": 1920, "height": 1080})                                       # a larger screen: the type is fitted again
        page.wait_for_function("parseFloat(getComputedStyle(document.getElementById('first-run-url')).fontSize) >= 60", timeout=5000)
        assert inside_the_screen(page, "#first-run, #first-run *")
        page.close()


def test_an_address_too_long_for_any_type_breaks_instead_and_has_no_code(browser):  # noqa: F811
    endless = {"url": "http://" + "a-very-long-name-for-one-room." * 4 + "example.com:8080/", "name_url": None}
    with first_run(addresses=endless) as server:
        page = open_tv(browser, server)
        page.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=5000)
        shape = page.locator("#first-run-url").evaluate("""e => [e.classList.contains('wrap'), e.scrollWidth <= e.clientWidth,
            parseFloat(getComputedStyle(e).fontSize), e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)]""")
        assert shape[0] and shape[1] and 30 <= shape[2] <= 34 and shape[3] > 1.5, shape               # in the smallest type, on several lines, none of it cut off
        assert page.locator("#first-run-url").inner_text() == endless["url"].rstrip("/")
        assert page.locator("#first-run-scan").is_hidden()                                           # longer than a code here holds: the words alone
        assert inside_the_screen(page, "#first-run, #first-run-words *")
        page.close()


def test_a_device_with_no_address_yet_says_so_and_shows_the_address_when_it_has_one(browser):  # noqa: F811
    with first_run(addresses={"url": None, "name_url": None}) as server:
        page = open_tv(browser, server)
        page.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=5000)
        assert page.locator("#first-run-url").inner_text() == "This device has no network address yet. Connect it to your network: the address will show here."
        assert page.locator("#first-run-lead").is_hidden() and page.locator("#first-run-name").is_hidden()
        assert page.locator("#first-run-scan").is_hidden()                                           # no address, no code
        assert inside_the_screen(page, "#first-run, #first-run *")
        server.addresses = {"url": "http://192.168.1.20:8080/", "name_url": None}                  # the cable is plugged in
        page.wait_for_function("document.getElementById('first-run-url').innerText === 'http://192.168.1.20:8080'", timeout=15000)   # asked again every ten seconds
        assert page.locator("#first-run-lead").is_visible() and page.locator("#first-run-name").is_hidden()   # no .local name on this system: none is shown
        assert scanned(page) == "http://192.168.1.20:8080/"
        page.close()


def test_the_first_run_screen_is_the_same_whatever_the_idle_style(browser):  # noqa: F811
    with first_run() as server:
        page = open_tv(browser, server)
        page.wait_for_selector("#first-run:not([hidden])", timeout=5000)
        for style in ("quiet", "brand", "bounce"):
            page.request.post(f"http://127.0.0.1:{server.port}/api/screensaver", data={"style": style}, headers={"Content-Type": "application/json"})
            page.wait_for_function("document.body.dataset.firstRun === 'on'", timeout=5000)
            page.wait_for_timeout(2300)                                                             # a status poll with the new style
            assert page.locator("#first-run-url").is_visible() and page.locator("#clock").is_visible(), style
            assert page.locator("#brand-logo").is_hidden() and page.locator("#bounce-logo").is_hidden(), style
            assert page.evaluate("getComputedStyle(document.body).backgroundImage").startswith("linear-gradient"), style   # not the bounce's black
        page.close()


def test_hiding_get_started_gives_the_tv_back_to_the_screensaver(browser):  # noqa: F811
    with first_run() as server:
        page = open_tv(browser, server)
        page.wait_for_selector("#first-run:not([hidden])", timeout=5000)
        page.request.post(f"http://127.0.0.1:{server.port}/api/setup/dismiss", data={}, headers={"Content-Type": "application/json"})
        page.wait_for_selector("#first-run", state="hidden", timeout=5000)
        assert page.locator("#headline").inner_text() == "Free" and page.locator("#room-name").inner_text() == "Board room"
        assert "Press Join on the controller" in page.locator("#hint").inner_text()
        assert page.evaluate("document.body.dataset.firstRun") is None
        page.reload(wait_until="networkidle")                                                         # and it stays gone
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert page.locator("#first-run").is_hidden()
        page.close()


def test_a_room_that_is_not_on_its_first_run_shows_its_status_and_asks_for_no_setup(browser):  # noqa: F811
    with PageServer(room_name="Room 3") as server:
        asked = []
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.on("request", lambda r: asked.append(r.url) if "/api/setup" in r.url else None)
        page.goto(f"http://127.0.0.1:{server.port}/tv", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        page.wait_for_timeout(2500)
        assert page.locator("#first-run").is_hidden() and page.locator("#headline").is_visible()
        assert "Press Join on the controller" in page.locator("#hint").inner_text()
        assert asked == []
        page.close()


# --- The room page


def test_get_started_lists_what_a_single_room_may_want_and_where_each_stands(browser):  # noqa: F811
    with first_run() as server:
        page = open_room(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        assert page.locator("#setup .kicker").inner_text().upper() == "GET STARTED"
        assert rows(page) == [[key, title, why, state, "false"] for key, title, why, state in ROWS]
        assert page.locator("#setup-lead").inner_text() == "This room cannot join a call yet: sign in to Google or add Zoom keys first."
        assert page.locator("#setup-hide").inner_text().strip() == "Hide this list"
        assert page.locator(".setup-item svg.icon use").evaluate_all("uses => uses.map(u => u.getAttribute('href'))") == [
            "#icon-video", "#icon-video", "#icon-lock", "#icon-calendar", "#icon-tv"]
        # With no calendar the list has the column: the empty Today list and its "Calendar not connected." are not drawn under it
        assert page.locator(".schedule > .kicker").is_hidden() and page.locator("#calendar-note").is_hidden()
        assert page.locator("#link-form").is_visible() and page.locator("#headline").inner_text() == "Free"
        assert fits(page), "the idle screen scrolls with Get started"                               # 1280 by 800, no scrolling
        assert inside_the_screen(page, "#setup, #setup *")
        assert errors == []
        page.close()


def test_get_started_fits_a_phone_with_each_rows_state_under_its_words(browser):  # noqa: F811
    with first_run() as server:
        page = open_room(browser, server, 390, 844)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        assert len(rows(page)) == 5
        assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")   # nothing runs off the side
        shapes = page.eval_on_selector_all(".setup-item", """items => items.map(b => { const r = b.getBoundingClientRect(),
            w = b.querySelector('.setup-words').getBoundingClientRect(), s = b.querySelector('.setup-state').getBoundingClientRect();
            return [r.left >= 0 && r.right <= innerWidth, s.top >= w.bottom, Math.abs(s.left - w.left) < 1, r.height >= 64]; })""")
        assert shapes == [[True, True, True, True]] * 5, shapes                                     # in the width, the state under the words, a finger's height
        page.locator("#setup-hide").scroll_into_view_if_needed()
        box = page.locator("#setup-hide").bounding_box()
        assert box["x"] >= 0 and box["x"] + box["width"] <= 390 and box["height"] >= 44
        page.close()


def test_the_rows_follow_the_room_as_each_thing_is_done_and_are_never_replaced(browser, tmp_path):  # noqa: F811
    tv = StubTv(configured=False, paired=False)
    config = tmp_path / "config.yaml"
    with first_run(tv=tv, config_file=config) as server:
        page = open_room(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        page.evaluate("window.__rows = [...document.querySelectorAll('.setup-item')]")
        # Signed in to Google: the room can join Meet
        server.meeting._sign_ins()
        server.meeting.google = {"signed_in": True, "address": "room@example.com"}
        page.wait_for_function("document.querySelector('[data-item=google]').dataset.done === 'true'", timeout=8000)
        assert page.locator("#setup-lead").inner_text() == "This room can join Google Meet calls."
        assert "room@example.com" not in page.locator("#setup").inner_text()                         # where it stands, never as whom
        # The rest: a PIN, the Zoom keys, a calendar, the TV paired
        pins_of(server).set_pin("2468")
        keys = tmp_path / "zoom-credentials.json"
        keys.write_text(json.dumps(ZOOM))
        config.write_text(yaml.safe_dump({"version": 2, "meeting": {"zoom_credentials_path": str(keys)}}))
        server.calendar.connected = True
        tv.configured = tv.paired = True
        page.wait_for_function("[...document.querySelectorAll('.setup-item')].every(b => b.dataset.done === 'true')", timeout=8000)
        assert [r[3] for r in rows(page)] == ["Signed in", "Added", "Chosen", "Connected", "Paired"]
        assert page.locator("#setup-lead").inner_text() == "This room can join Google Meet and Zoom calls."
        green = page.locator("[data-item=google] .setup-state").evaluate("e => getComputedStyle(e).color")
        assert green == "rgb(31, 169, 113)"
        assert page.evaluate("window.__rows.every((b, i) => b === document.querySelectorAll('.setup-item')[i])")   # the same buttons: nothing under a finger was replaced
        # A calendar is connected: Today is back under the list, and the screen still fits
        assert page.locator(".schedule > .kicker").is_visible()
        assert fits(page)
        page.close()


def test_each_row_opens_the_screen_that_does_it_behind_the_pin_the_person_chooses(browser, tmp_path):  # noqa: F811
    admin = JobsAdmin(tmp_path)
    admin.config.write_text(CONFIG)
    with first_run(admin=admin, config_file=admin.config) as server:
        page = open_room(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        # Sign in to Google: no PIN yet, so the pad asks to choose one; then the Meetings page itself, not the menu
        page.click("[data-item=google]")
        wait_title(page, "Choose a PIN")
        enter(page, "2468")
        wait_title(page, "Enter the same PIN again")
        enter(page, "2468")
        page.wait_for_selector("#settings-page[data-page='meetings'] .setting-row", timeout=5000)
        assert view(page) == "settings" and page.locator("#settings-title").inner_text() == "Meetings"
        assert page.locator("#settings-menu").is_hidden()
        assert page.locator(".setting-signin .signin-start").is_visible()                            # Sign in to Google is on this page
        # Back goes to the Settings menu, and from there to Options and the idle screen
        page.click("#back-from-settings")
        assert page.locator("#settings-menu").is_visible() and page.locator("#settings-title").inner_text() == "Settings"
        page.click("#back-from-settings")
        page.click("#back-from-options")
        page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
        # Back on the idle screen the PIN's row says it is chosen, at once
        page.wait_for_function("document.querySelector('[data-item=pin]').dataset.done === 'true'", timeout=3000)
        # Add Zoom keys: the PIN now, then Meetings
        page.click("[data-item=zoom]")
        wait_title(page, "Enter the PIN")
        enter(page, "2468")
        page.wait_for_selector("#settings-page[data-page='meetings'] .setting-row", timeout=5000)
        page.evaluate("window.croomPage.setView('idle')")
        # Connect a calendar: the Calendar page
        page.click("[data-item=calendar]")
        wait_title(page, "Enter the PIN")
        enter(page, "2468")
        page.wait_for_selector("#settings-page[data-page='calendar'] .setting-row", timeout=5000)
        assert page.locator("#settings-title").inner_text() == "Calendar"
        page.evaluate("window.croomPage.setView('idle')")
        # Choose a Settings PIN: Settings itself (its menu), behind the PIN that is chosen now
        page.click("[data-item=pin]")
        wait_title(page, "Enter the PIN")
        enter(page, "2468")
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        assert page.locator("#settings-menu").is_visible() and page.locator("#settings-page").is_hidden()
        page.evaluate("window.croomPage.setView('idle')")
        # Pair the TV: the TV screen, which needs no PIN, and its Back comes back here
        page.click("[data-item=tv]")
        page.wait_for_function("document.body.dataset.view === 'tv'", timeout=5000)
        page.click("#back-from-tv")
        page.wait_for_function("document.body.dataset.view === 'idle'", timeout=5000)
        assert page.locator("#setup").is_visible()
        assert errors == []
        page.close()


def test_options_then_settings_still_opens_the_menu_after_a_row_opened_a_page(browser, tmp_path):  # noqa: F811
    """A row's page is for that opening alone: Settings from Options is the menu, as it always was."""
    admin = JobsAdmin(tmp_path)
    admin.config.write_text(CONFIG)
    with first_run(admin=admin, config_file=admin.config) as server:
        pins_of(server).set_pin("2468")
        page = open_room(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        page.click("[data-item=calendar]")
        wait_title(page, "Enter the PIN")
        page.click("#back-from-settings-pin")                                                        # the person changes their mind at the pad
        page.wait_for_function("document.body.dataset.view === 'options'", timeout=5000)
        page.click("#open-settings")
        wait_title(page, "Enter the PIN")
        enter(page, "2468")
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        assert page.locator("#settings-menu").is_visible() and page.locator("#settings-page").is_hidden()
        page.close()


def test_hide_this_list_asks_twice_and_then_the_list_is_gone_for_good(browser):  # noqa: F811
    with first_run() as server:
        page = open_room(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        page.click("#setup-hide")
        assert page.locator("#setup-hide").inner_text().strip() == "Tap again to hide it for good"
        assert page.locator("#setup").is_visible() and server.first_run_file.exists()                # one tap hides nothing
        page.wait_for_function("document.getElementById('setup-hide').innerText.trim() === 'Hide this list'", timeout=8000)   # left alone, it asks no more
        assert server.first_run_file.exists()
        page.click("#setup-hide")
        page.click("#setup-hide")
        page.wait_for_selector("#setup", state="hidden", timeout=5000)
        assert not server.first_run_file.exists()                                                    # the installer's mark is removed: it does not come back
        # The idle screen is as it is on any room with no calendar
        assert page.locator(".schedule > .kicker").is_visible() and page.locator("#calendar-note").inner_text() == "Calendar not connected."
        assert fits(page)
        page.reload(wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        page.wait_for_timeout(600)
        assert page.locator("#setup").is_hidden()
        page.close()


def test_the_list_goes_for_good_when_the_room_has_joined_its_first_call(browser):  # noqa: F811
    with first_run() as server:
        page = open_room(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        join_by_id(page)
        assert not server.first_run_file.exists()
        page.click("#meeting-leave button:has-text('Leave')")
        page.wait_for_timeout(600)
        page.click("#meeting-leave button:has-text('Tap again to leave')")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        page.wait_for_timeout(600)
        assert page.locator("#setup").is_hidden() and page.locator(".schedule > .kicker").is_visible()
        page.close()


def test_a_join_that_fails_before_the_room_is_set_up_says_what_to_do_first_and_the_card_fits(browser):  # noqa: F811
    with first_run() as server:
        server.meeting.fail_with = RuntimeError('Could not find Meet\'s join button; Meet shows: "You can\'t join this video call Return to home screen" '
                                                "(screenshot: /tmp/croom-meet-failure.png)")
        page = open_room(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        page.fill("#link-input", "abc-defg-hij")
        page.click("#link-form button[type=submit]")
        page.wait_for_function("document.body.dataset.state === 'error'", timeout=5000)
        detail = page.locator("#detail").inner_text()
        assert detail.startswith("The room is not signed in to Google, which Google Meet needs: open Options, Settings, Meetings, then Sign in to Google.")
        assert "You can't join this video call" in detail                                              # and then what Meet showed
        assert page.locator("#setup").is_visible() and server.first_run_file.exists()                # a join that failed is not the room's first call
        assert fits(page), "the idle screen scrolls with the refusal and Get started"
        page.close()


def test_with_a_calendar_and_a_full_day_get_started_and_today_share_the_column_and_the_screen_fits(browser):  # noqa: F811
    skip_if_day_ends_within(1.5)                                                                     # the service lists today's bookings only
    bookings = [event(f"e{i}", f"Booking {i}", 20 + 5 * i) for i in range(8)]
    with first_run(calendar_connected=True, calendar_events=bookings) as server:
        page = open_room(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        page.wait_for_function("document.querySelectorAll('#events .event').length === 8", timeout=5000)
        assert [r[3] for r in rows(page)][3] == "Connected"
        assert page.locator(".schedule > .kicker").is_visible()
        assert fits(page), "the idle screen scrolls with Get started over eight bookings"
        box = page.evaluate("(() => { const b = document.querySelector('#events'); return [b.scrollHeight > b.clientHeight, b.clientHeight]; })()")
        assert box[0] and box[1] >= 140, box                                                         # the bookings scroll in their box under the list, two of them in sight
        # Over a Today list each row keeps to its first line; what the rows are for is still said over them
        assert page.locator(".setup-why").first.is_hidden() and page.locator(".setup-title").first.is_visible()
        assert page.locator("#setup-lead").inner_text().startswith("This room cannot join a call yet")
        heights = page.eval_on_selector_all(".setup-item", "items => items.map(b => b.getBoundingClientRect().height)")
        assert all(48 <= h <= 56 for h in heights), heights
        assert inside_the_screen(page, "#setup, #setup *")
        page.close()


def test_the_kiosks_keyboard_takes_the_lists_place_while_it_is_up(browser):  # noqa: F811
    with first_run() as server:
        page = open_kiosk_page(browser, server)
        page.wait_for_selector("#setup:not([hidden])", timeout=5000)
        page.click("#link-input")
        page.wait_for_function("document.body.classList.contains('keyboard-open')", timeout=5000)
        assert page.locator("#setup").is_hidden() and page.locator("#link-form").is_visible()
        assert fits(page)
        page.evaluate("window.croomKeyboard.hide()")
        assert page.locator("#setup").is_visible()
        page.close()


def test_a_room_that_is_not_on_its_first_run_has_no_list_and_asks_for_no_setup(browser):  # noqa: F811
    with PageServer(calendar_connected=False) as server:
        asked = []
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.on("request", lambda r: asked.append(r.url) if "/api/setup" in r.url else None)
        page.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        page.wait_for_timeout(2500)
        assert page.locator("#setup").is_hidden()
        assert page.locator(".schedule > .kicker").is_visible() and page.locator("#calendar-note").inner_text() == "Calendar not connected."
        assert asked == []
        page.close()


def test_a_status_that_says_nothing_of_setup_is_a_room_past_its_first_run(browser):  # noqa: F811
    """An open page meets a room one version older for a moment (an update under way): no `setup` in the status is no list, and no error."""
    with first_run() as server:
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))

        def without_setup(route):
            answer = route.fetch()
            body = answer.json()
            body.pop("setup", None)
            route.fulfill(response=answer, json=body)

        page.route("**/api/status", without_setup)
        page.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        page.wait_for_timeout(600)
        assert page.locator("#setup").is_hidden() and errors == []
        tv = browser.new_page(viewport={"width": 1280, "height": 720})
        tv.route("**/api/status", without_setup)
        tv.goto(f"http://127.0.0.1:{server.port}/tv", wait_until="networkidle")
        tv.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert tv.locator("#first-run").is_hidden() and tv.locator("#headline").is_visible()
        tv.close()
        page.close()


def test_the_first_call_gives_the_tv_back_to_the_screensaver(browser):  # noqa: F811
    with first_run() as server:
        page = open_tv(browser, server)
        page.wait_for_selector("#first-run:not([hidden])", timeout=5000)
        server._loop.call_soon_threadsafe(server.meeting.set_state, MeetingState.CONNECTED)           # the room is in its first call
        page.wait_for_function("document.body.dataset.state === 'occupied'", timeout=5000)
        assert page.locator("#first-run").is_hidden() and page.locator("#headline").inner_text() == "In use"
        server._loop.call_soon_threadsafe(server.meeting.set_state, MeetingState.IDLE)                # and has left it
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert page.locator("#first-run").is_hidden() and page.locator("#headline").inner_text() == "Free"
        assert not server.first_run_file.exists()
        page.close()
