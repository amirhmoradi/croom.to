"""The room's own photographs for the door sign, on the screens (spec 2026-11-29 door sign photos): Settings › Door sign pictures from
adding to removing, the table screen's version of it without Add, the small pictures under Options › Door sign, and the sign itself
with a picture of the room's own: where it is loaded from, that it fits, and that every word reads over it even when it is white.

Driven with the Playwright Chromium against the control service with stand-ins for everything but the pictures: the folder is a real
one in the server's temporary directory, and the room's converter runs as a room runs it, in a process of its own. A desktop Chromium
is not a phone's browser, a wall panel or a Raspberry Pi: none of those is tried here."""

import json
import urllib.request
import uuid
from datetime import datetime

import pytest

from croom.calendar.providers.base import MeetingPlatform
from tests.unit.control.test_page import (  # noqa: F401  (browser is a fixture)
    HIDE_THE_WEEKS_WORDS,
    HIDE_TODAYS_WORDS,
    NAVY,
    OVERLAY_DOWN,
    SCORE_WORDS,
    SIGN_WORDS,
    WEEK_WORDS,
    PageServer,
    browser,
    choose,
    contrast_of_every_word,
    event_on,
    fits,
    open_door_sign_screen,
    open_page,
    open_sign,
    open_the_week,
    poll,
    scoreboard_has,
    screenshot_pixel,
    sign_on_a_stopped_clock,
    status_of,
    stop_between,
    wait_for_the_photograph_to_paint,
)
from tests.unit.control.test_service import event, skip_if_day_ends_within
from tests.unit.control.test_settings_page import enter, open_settings, pins_of, unlocked_page, wait_title
from tests.unit.scores.schedules import every_school

playwright = pytest.importorskip("playwright.sync_api")
cv2 = pytest.importorskip("cv2")
numpy = pytest.importorskip("numpy")

PIN = "2468"
PAGE = "#settings-page[data-page='pictures']"
OWN_OVERLAY_ACROSS = [(0, 0.94), (0.45, 0.84), (1, 0.62)]   # the overlay over a picture of the room's own: 62 % at the right edge, not 55 %


# --- Pictures, and a way to put them in the room as the Settings page does

def a_view(width=1280, height=800, hue=0):
    """A picture that looks like one: a sky over a ground, in a colour of its own, so that twelve of them can be told apart."""
    image = numpy.zeros((height, width, 3), numpy.uint8)
    image[..., 0] = (hue * 15) % 180
    image[..., 1] = 160 - 40 * (hue // 12)                                # the hues come round after twelve: a paler set then
    image[..., 2] = numpy.linspace(230, 60, height, dtype=numpy.uint8)[:, None]
    ok, data = cv2.imencode(".jpg", cv2.cvtColor(image, cv2.COLOR_HSV2BGR), [cv2.IMWRITE_JPEG_QUALITY, 85])
    assert ok
    return data.tobytes()


def a_white_picture(width=1280, height=800):
    ok, data = cv2.imencode(".png", numpy.full((height, width, 3), 255, numpy.uint8))
    assert ok
    return data.tobytes()


def unlock(server):
    """A Settings token from the room itself, for the PIN (chosen here when the room has none), as the PIN pad gets one."""
    pins = pins_of(server)
    if not pins.is_set():
        pins.set_pin(PIN)
    request = urllib.request.Request(f"http://127.0.0.1:{server.port}/api/settings/unlock", data=json.dumps({"pin": PIN}).encode(),
                                     method="POST", headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=5) as answer:
        return json.load(answer)["token"]


def add_picture(server, content, token=None):
    """One picture added through the route the Settings page uses, behind the PIN: its key."""
    boundary = uuid.uuid4().hex
    body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"picture\"\r\nContent-Type: application/octet-stream\r\n\r\n"
            ).encode() + content + f"\r\n--{boundary}--\r\n".encode()
    request = urllib.request.Request(f"http://127.0.0.1:{server.port}/api/settings/sign-pictures", data=body, method="POST",
                                     headers={"Content-Type": f"multipart/form-data; boundary={boundary}",
                                              "X-Croom-Unlock": token or unlock(server)})
    with urllib.request.urlopen(request, timeout=30) as answer:
        return json.load(answer)["picture"]["key"]


def a_room_with(server, count):
    token = unlock(server)
    return [add_picture(server, a_view(hue=n), token) for n in range(count)]


def remove_picture(server, key):
    request = urllib.request.Request(f"http://127.0.0.1:{server.port}/api/settings/sign-pictures/{key}/remove", data=b"{}", method="POST",
                                     headers={"Content-Type": "application/json", "X-Croom-Unlock": unlock(server)})
    with urllib.request.urlopen(request, timeout=10) as answer:
        return json.load(answer)


def background(server):
    return status_of(server)["settings"]["sign_background"]


def open_pictures(page):
    page.click("#settings-menu .menu-item[data-page='pictures']")
    page.wait_for_selector(f"{PAGE} .pictures-grid", timeout=5000)
    page.wait_for_function("(p) => document.querySelector(p + ' .pictures-count').textContent !== ''", arg=PAGE, timeout=5000)


def message(page):
    return page.locator(f"{PAGE} .pictures-message").inner_text()


def wait_message(page, words):
    page.wait_for_function("([p, w]) => document.querySelector(p + ' .pictures-message').textContent === w", arg=[PAGE, words], timeout=20000)


def pictures_drawn(page, scope):
    """How many pictures inside `scope` the browser has decoded: a tile whose picture did not load is an empty frame."""
    page.wait_for_function("(s) => [...document.querySelectorAll(s + ' img')].every((i) => i.complete)", arg=scope, timeout=10000)
    return page.evaluate("(s) => [...document.querySelectorAll(s + ' img')].filter((i) => i.naturalWidth > 0).length", scope)


def rows_of(page, selector):
    return page.evaluate("(s) => new Set([...document.querySelectorAll(s)].map((e) => Math.round(e.getBoundingClientRect().top))).size", selector)


def as_files(*contents, names=None):
    names = names or [f"IMG_{2040 + n}.jpg" for n in range(len(contents))]
    return [{"name": name, "mimeType": "image/jpeg", "buffer": content} for name, content in zip(names, contents)]


# --- Settings › Door sign pictures

def test_settings_has_a_door_sign_pictures_page_and_the_menu_still_fits(browser):  # noqa: F811
    with PageServer() as server:
        page = unlocked_page(browser, server)
        item = page.locator("#settings-menu .menu-item[data-page='pictures']")
        assert item.inner_text().strip() == "Door sign pictures"
        assert item.locator("svg.icon use").get_attribute("href") == "#icon-image"
        assert page.evaluate("document.getElementById('icon-image') !== null")          # the symbol is in the page's icon sheet
        assert page.locator("#settings-menu .menu-item").count() == 13 and rows_of(page, "#settings-menu .menu-item") == 4
        assert fits(page)
        item.click()
        assert page.locator("#settings-title").inner_text() == "Door sign pictures"
        page.close()


def test_pictures_are_added_put_on_the_sign_and_removed(browser):  # noqa: F811
    with PageServer() as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_pictures(page)
        assert page.locator(f"{PAGE} .pictures-count").inner_text() == "0 of 12"
        assert page.locator(f"{PAGE} .pictures-none").inner_text() == "No pictures of your own yet"
        help_line = page.locator(f"{PAGE} .pictures-help").inner_text()
        for said in ("JPEG, PNG or WebP", "up to 20 MB each", "keeps up to 12", "Everyone who passes the door sees them"):
            assert said in help_line
        assert page.locator(f"{PAGE} .pictures-file").get_attribute("accept") == "image/jpeg,image/png,image/webp"
        assert not page.locator(f"{PAGE} .pictures-elsewhere").is_visible()             # a laptop: nothing about going elsewhere

        # Three files chosen at once: two photographs and a text file that calls itself one
        page.set_input_files(f"{PAGE} .pictures-file", as_files(a_view(hue=1), b"<script>alert(1)</script>", a_view(hue=7),
                                                                names=["lobby.jpg", "holiday.jpg", "terrace.jpg"]))
        wait_message(page, "Added 2 pictures. Tap a picture to put it on the door sign")
        assert page.locator(f"{PAGE} .pictures-refusals").inner_text() == "holiday.jpg: This file is not a picture the room can take: add a JPEG, a PNG or a WebP"
        assert page.locator(f"{PAGE} .picture-tile").count() == 2 and pictures_drawn(page, f"{PAGE} .pictures-grid") == 2
        assert page.locator(f"{PAGE} .pictures-count").inner_text() == "2 of 12"
        keys = status_of(server)["sign_pictures"]
        assert page.locator(f"{PAGE} .picture-tile").evaluate_all("tiles => tiles.map(t => t.dataset.key)") == keys
        assert "lobby" not in json.dumps(status_of(server))                              # the files' names stayed in the browser
        assert background(server) == "skyline" and page.locator(f"{PAGE} .picture-mark").count() == 0   # adding puts nothing on the sign

        # A tap puts one on the sign; the same file again is the picture the room has
        first = f"{PAGE} .picture-tile[data-key='{keys[0]}']"
        page.click(f"{first} .picture-use")
        page.wait_for_function("(s) => document.querySelector(s).getAttribute('aria-pressed') === 'true'", arg=f"{first} .picture-use", timeout=5000)
        assert background(server) == keys[0]
        assert page.locator(f"{first} .picture-mark").inner_text() == "On the sign" and page.locator(f"{PAGE} .picture-mark").count() == 1
        assert message(page) == "On the door sign within a few seconds"
        page.set_input_files(f"{PAGE} .pictures-file", as_files(a_view(hue=1)))
        wait_message(page, "1 picture the room had already. Tap a picture to put it on the door sign")
        assert page.locator(f"{PAGE} .picture-tile").count() == 2

        # Remove asks for a second tap, and removing the one on the sign puts the sign back to the default
        remove = page.locator(f"{first} .picture-remove")
        assert remove.inner_text() == "Remove"
        remove.click()
        assert page.locator(f"{first} .picture-remove").inner_text() == "Tap again to remove"
        assert status_of(server)["sign_pictures"] == keys                                # one tap removes nothing
        page.locator(f"{first} .picture-remove").click()
        wait_message(page, "Removed. The door sign is back on Austin skyline")
        assert status_of(server)["sign_pictures"] == [keys[1]] and background(server) == "skyline"
        assert page.locator(f"{PAGE} .picture-tile").count() == 1 and page.locator(f"{PAGE} .pictures-count").inner_text() == "1 of 12"
        assert fits(page) and errors == []
        page.close()


def test_a_file_too_large_is_said_at_once_and_never_sent(browser):  # noqa: F811
    with PageServer() as server:
        page = unlocked_page(browser, server)
        open_pictures(page)
        sent = []
        page.on("request", lambda r: sent.append(r.url) if r.method == "POST" and "sign-pictures" in r.url else None)
        page.evaluate("""(p) => {
            const input = document.querySelector(p + ' .pictures-file');
            const big = new File([new Uint8Array(20 * 1024 * 1024 + 1)], 'panorama.jpg', { type: 'image/jpeg' });
            const files = new DataTransfer();
            files.items.add(big);
            input.files = files.files;
            input.dispatchEvent(new Event('change'));
        }""", PAGE)
        page.wait_for_function("(p) => document.querySelector(p + ' .pictures-refusals').textContent !== ''", arg=PAGE, timeout=5000)
        assert page.locator(f"{PAGE} .pictures-refusals").inner_text() == "panorama.jpg: This file is too large: a picture is 20 MB at most"
        assert sent == [] and status_of(server)["sign_pictures"] == []
        page.close()


def test_twelve_pictures_fit_1280_by_800_and_the_thirteenth_is_not_offered(browser):  # noqa: F811
    with PageServer() as server:
        keys = a_room_with(server, 12)
        choose(server, sign_background=keys[4])
        page = unlocked_page(browser, server)
        open_pictures(page)
        page.wait_for_selector(f"{PAGE} .picture-tile >> nth=11", timeout=5000)
        assert pictures_drawn(page, f"{PAGE} .pictures-grid") == 12
        assert page.locator(f"{PAGE} .pictures-count").inner_text() == "12 of 12"
        assert page.locator(f"{PAGE} .pictures-add").is_disabled()
        assert rows_of(page, f"{PAGE} .picture-use") == 2                               # six to a row
        assert page.locator(f"{PAGE} .picture-use[aria-pressed='true']").count() == 1
        assert page.locator(f"{PAGE} .picture-tile[data-key='{keys[4]}'] .picture-mark").inner_text() == "On the sign"
        assert fits(page)                                                              # not the page ...
        assert page.evaluate("(p) => { const s = document.querySelector(p); return s.scrollHeight <= s.clientHeight; }", PAGE)   # ... nor the Settings page inside it
        last = page.locator(f"{PAGE} .picture-remove >> nth=11").bounding_box()
        assert last["y"] + last["height"] <= 800 and last["height"] >= 44              # the last Remove is on the screen, and a finger's size
        page.close()


def test_the_table_screen_shows_the_pictures_and_says_where_to_add_them_from(browser):  # noqa: F811
    """The table screen (the kiosk, ?keyboard=1) has no photographs on it and no way to choose a file: no Add pictures there."""
    with PageServer() as server:
        keys = a_room_with(server, 2)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.goto(f"http://127.0.0.1:{server.port}/?keyboard=1", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        open_settings(page)
        wait_title(page, "Enter the PIN")
        enter(page, PIN)
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        open_pictures(page)
        page.wait_for_selector(f"{PAGE} .picture-tile >> nth=1", timeout=5000)
        assert not page.locator(f"{PAGE} .pictures-add").is_visible()
        assert page.locator(f"{PAGE} .pictures-elsewhere").inner_text() == (
            "To add pictures, open the room page on a laptop or a phone on the office network, then Options, Settings, Door sign pictures.")
        page.click(f"{PAGE} .picture-tile[data-key='{keys[1]}'] .picture-use")           # choosing and removing work at the table
        page.wait_for_function("(s) => document.querySelector(s).getAttribute('aria-pressed') === 'true'",
                               arg=f"{PAGE} .picture-tile[data-key='{keys[1]}'] .picture-use", timeout=5000)
        assert background(server) == keys[1]
        page.click(f"{PAGE} .picture-tile[data-key='{keys[0]}'] .picture-remove")
        page.click(f"{PAGE} .picture-tile[data-key='{keys[0]}'] .picture-remove")
        wait_message(page, "Removed")
        assert status_of(server)["sign_pictures"] == [keys[1]] and background(server) == keys[1]
        assert fits(page)
        page.close()


def test_a_refusal_stays_on_the_screen_while_the_page_looks_at_the_room_again(browser):  # noqa: F811
    """A picture tapped here after it was removed at another screen, and a removal the room refuses: the room's words are what
    the page goes on showing, with the pictures as the room now has them."""
    with PageServer() as server:
        keys = a_room_with(server, 2)
        page = unlocked_page(browser, server)
        open_pictures(page)
        page.wait_for_selector(f"{PAGE} .picture-tile >> nth=1", timeout=5000)
        said = []
        page.expose_function("heard", lambda words: said.append(words))
        page.evaluate("""(p) => new MutationObserver(() => window.heard(document.querySelector(p + ' .pictures-message').textContent))
            .observe(document.querySelector(p + ' .pictures-message'), { childList: true, characterData: true, subtree: true })""", PAGE)
        remove_picture(server, keys[0])                                                # at another screen
        page.click(f"{PAGE} .picture-tile[data-key='{keys[0]}'] .picture-use")
        page.wait_for_function("(p) => document.querySelectorAll(p + ' .picture-tile').length === 1", arg=PAGE, timeout=5000)
        assert message(page) == "The room no longer has that picture: choose another"
        page.wait_for_timeout(300)
        assert said[-1] == "The room no longer has that picture: choose another" and "Looking at the room's pictures\u2026" not in said
        assert background(server) == "skyline"

        page.route("**/api/settings/sign-pictures/*/remove", lambda route: route.fulfill(
            status=500, content_type="application/json", body=json.dumps({"error": "The picture could not be removed: Input/output error"})))
        page.click(f"{PAGE} .picture-tile[data-key='{keys[1]}'] .picture-remove")
        page.click(f"{PAGE} .picture-tile[data-key='{keys[1]}'] .picture-remove")
        wait_message(page, "The picture could not be removed: Input/output error")
        page.wait_for_timeout(300)
        assert message(page) == "The picture could not be removed: Input/output error"
        assert page.locator(f"{PAGE} .picture-tile").count() == 1 and not page.locator(f"{PAGE} .picture-remove").is_disabled()
        page.close()


def test_at_a_phones_width_the_pictures_are_two_to_a_row_under_add_pictures(browser):  # noqa: F811
    """Pictures are added from a laptop or a phone. At a phone's width (390 by 844, in a desktop Chromium: no phone was used) Add
    pictures is on the screen, the tiles are two to a row and a finger's size, and nothing runs off the side."""
    with PageServer() as server:
        a_room_with(server, 5)
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        open_settings(page)
        wait_title(page, "Enter the PIN")
        enter(page, PIN)
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        open_pictures(page)
        page.wait_for_selector(f"{PAGE} .picture-tile >> nth=4", timeout=5000)
        assert page.locator(f"{PAGE} .pictures-add").is_visible() and page.locator(f"{PAGE} .pictures-add").is_enabled()
        assert rows_of(page, f"{PAGE} .picture-use") == 3                              # five tiles: two, two and one
        tile = page.locator(f"{PAGE} .picture-use >> nth=0").bounding_box()
        assert tile["width"] >= 150 and tile["height"] >= 90
        assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
        page.close()


def test_the_room_being_full_is_said_with_the_files_that_were_not_sent(browser):  # noqa: F811
    with PageServer() as server:
        a_room_with(server, 11)
        page = unlocked_page(browser, server)
        open_pictures(page)
        page.set_input_files(f"{PAGE} .pictures-file", as_files(a_view(hue=20), a_view(hue=21), a_view(hue=22), names=["a.jpg", "b.jpg", "c.jpg"]))
        wait_message(page, "Added 1 picture. Tap a picture to put it on the door sign")
        assert page.locator(f"{PAGE} .pictures-refusals p").all_inner_texts() == [
            "b.jpg: The room keeps 12 pictures of its own: remove one first", "1 more file not sent"]
        assert len(status_of(server)["sign_pictures"]) == 12
        page.close()


# --- Options › Door sign

def test_the_door_sign_screen_offers_the_rooms_own_pictures_under_the_built_in_ones(browser):  # noqa: F811
    with PageServer() as server:
        page = open_page(browser, server)
        open_door_sign_screen(page)
        assert not page.locator("#own-picker-label").is_visible() and not page.locator("#own-picker").is_visible()   # none yet: nothing about them
        assert page.locator("#sign-picker button").count() == 9
        keys = a_room_with(server, 3)
        page.wait_for_selector("#own-picker .own-picture >> nth=2", timeout=8000)        # the page's own poll brings them
        assert page.locator("#own-picker-label").is_visible() and page.locator("#own-picker-label").text_content() == "Your pictures"
        assert page.locator("#own-picker .own-picture").evaluate_all("buttons => buttons.map(b => b.dataset.key)") == keys
        assert page.locator("#own-picker .own-picture").evaluate_all("buttons => buttons.map(b => b.getAttribute('aria-label'))") == [
            "Your picture 1", "Your picture 2", "Your picture 3"]
        assert pictures_drawn(page, "#own-picker") == 3
        page.click(f"#own-picker .own-picture[data-key='{keys[1]}']")                    # no PIN: the look is an everyday control
        page.wait_for_function("(k) => document.querySelector(\"#own-picker .own-picture[aria-pressed='true']\")?.dataset.key === k", arg=keys[1], timeout=5000)
        assert background(server) == keys[1]
        assert page.locator("#sign-picker button[aria-pressed='true']").count() == 0     # one background at a time, of either kind
        page.click("#sign-picker button:has-text('Capitol')")
        page.wait_for_function("document.querySelector(\"#sign-picker button[aria-pressed='true']\")?.innerText === 'Capitol'", timeout=5000)
        assert background(server) == "capitol" and page.locator("#own-picker .own-picture[aria-pressed='true']").count() == 0
        page.close()


@pytest.mark.parametrize("width, height", [(1280, 800), (800, 1280)])
def test_twelve_pictures_fit_the_door_sign_screen(browser, width, height):  # noqa: F811
    with PageServer() as server:
        keys = a_room_with(server, 12)
        choose(server, sign_background=keys[11], sign_scores=["texas", "michigan", "texas_am", "missouri"])
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        open_door_sign_screen(page)
        page.wait_for_selector("#own-picker .own-picture >> nth=11", timeout=5000)
        assert pictures_drawn(page, "#own-picker") == 12
        if width == 1280:
            assert rows_of(page, "#own-picker .own-picture") == 2                        # eight to a row
        box = page.locator("#own-picker .own-picture >> nth=0").bounding_box()
        assert box["width"] >= 120 and box["height"] >= 72                               # a finger's size, and enough to tell pictures apart
        assert page.locator("#scores-picker button").count() == 4 and page.locator("#scores-picker button >> nth=3").is_visible()
        assert fits(page)
        page.close()


# --- The sign

@pytest.mark.parametrize("width, height", [(1280, 800), (800, 1280), (1024, 600), (800, 480)])
def test_the_sign_shows_a_picture_of_the_rooms_own_and_still_fits(browser, width, height):  # noqa: F811
    skip_if_day_ends_within(1)
    with PageServer(calendar_events=[event("e1", "Design review", 40)], room_name="Boardroom") as server:
        key = a_room_with(server, 1)[0]
        choose(server, sign_background=key)
        page = browser.new_page(viewport={"width": width, "height": height})
        asked = []
        page.on("response", lambda r: asked.append((r.request.method, r.status, r.headers.get("content-type"))) if "/api/sign/pictures/" in r.url else None)
        page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        page.wait_for_function(f"document.body.dataset.state === 'free' && document.body.dataset.photo === '{key}'", timeout=8000)
        page.wait_for_load_state("networkidle")
        assert page.evaluate("document.body.dataset.bg") == key and page.evaluate("'own' in document.body.dataset")
        assert f"/api/sign/pictures/{key}.jpg" in page.evaluate("getComputedStyle(document.body).getPropertyValue('--photo')")
        assert asked == [("GET", 200, "image/jpeg")]                                    # the picture, once, from the room's own folder
        layer = lambda q: page.evaluate(f"getComputedStyle(document.querySelector('.sign'), '{q}').backgroundImage")   # noqa: E731
        assert f"pictures/{key}.jpg" in layer("::before") and layer("::after").count("linear-gradient") == 2
        assert "rgba(0, 22, 54, 0.62) 100%" in layer("::after")                          # the heavier overlay of a picture nobody measured
        assert page.locator(".glow").evaluate("e => getComputedStyle(e).display") == "none"
        assert fits(page)
        page.close()


def test_a_built_in_photograph_keeps_the_overlay_it_had(browser):  # noqa: F811
    with PageServer() as server:
        key = a_room_with(server, 1)[0]
        choose(server, sign_background=key)
        page = open_sign(browser, server)
        page.wait_for_function(f"document.body.dataset.photo === '{key}'", timeout=8000)
        choose(server, sign_background="capitol")
        page.wait_for_function("document.body.dataset.photo === 'capitol'", timeout=10000)   # the sign's own poll
        overlay = page.evaluate("getComputedStyle(document.querySelector('.sign'), '::after').backgroundImage")
        assert "rgba(0, 22, 54, 0.55) 100%" in overlay and "0.62" not in overlay and page.evaluate("!('own' in document.body.dataset)")
        page.close()


def white_under_the_own_overlay(x, y, width, height):
    across, down = stop_between((x + 0.5) / width, OWN_OVERLAY_ACROSS), stop_between((y + 0.5) / height, OVERLAY_DOWN)
    alpha = 1 - (1 - across) * (1 - down)
    return tuple(255 * (1 - alpha) + navy * alpha for navy in NAVY)


@pytest.mark.parametrize("width, height", [(1280, 800), (800, 1280)])
def test_the_overlay_over_a_white_picture_of_the_rooms_own_reads_back_at_fixed_pixels(browser, width, height):  # noqa: F811
    """A white picture, uploaded as any other, under the overlay: what the screen shows at the edges and corners is the white and navy
    that the two gradients mix, with 62 % at the right edge."""
    with PageServer(room_name="Boardroom") as server:
        key = add_picture(server, a_white_picture())
        choose(server, sign_background=key)
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        page.wait_for_function(f"document.body.dataset.state === 'free' && document.body.dataset.photo === '{key}'", timeout=8000)
        wait_for_the_photograph_to_paint(page)
        for x, y in [(40, 20), (width // 2, 20), (width - 40, 20), (40, height - 20), (width // 2, height - 20), (width - 40, height - 20),
                     (width - 40, height - 60)]:
            got, want = screenshot_pixel(page, x, y), white_under_the_own_overlay(x, y, width, height)
            assert all(abs(g - w) <= 4 for g, w in zip(got, want)), ((x, y), got, tuple(round(v) for v in want))
        assert screenshot_pixel(page, 10, height // 2) == (31, 169, 113)                  # the rail keeps the status colour itself
        page.close()


@pytest.mark.parametrize("width, height", [(1280, 800), (800, 1280)])
def test_every_word_keeps_its_contrast_over_a_white_picture_of_the_rooms_own(browser, width, height):  # noqa: F811
    """Nobody measures a picture a room adds, so the sign is measured over the hardest one there is: white all over. Every word of the
    Today list with the scoreboard strip up, and of the week view, keeps WCAG AA against the brightest 1 % of what is behind it (4.5 to
    1, 3 to 1 for large text), at both sizes, on the short date and time the built-in photographs are measured at."""
    skip_if_day_ends_within(2)
    bookings = [event("e1", "Customer call with Lone Star Eye Care", 40), event("e2", "Design review", 70), event("e3", "Sales pipeline", 100)]
    bookings += [event_on(f"w{n}", f"Planning review {n}", 1, 8 + n, 0, url=None, platform=MeetingPlatform.UNKNOWN if n % 2 else MeetingPlatform.ZOOM) for n in range(8)]
    with PageServer(calendar_events=bookings, room_name="Boardroom", room_location="2nd floor, by the kitchen", schedules=every_school(),
                    room_company="Example Practice Management") as server:
        key = add_picture(server, a_white_picture())
        choose(server, sign_background=key, sign_scores=["texas"])
        scoreboard_has(server, ["texas"])
        page = browser.new_page(viewport={"width": width, "height": height})
        page.clock.install(time=datetime(2026, 5, 1, 1, 5))
        page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        page.wait_for_function(f"document.body.dataset.photo === '{key}'", timeout=8000)
        page.wait_for_selector("#events .event", timeout=5000)
        page.wait_for_selector("#score:not([hidden])", timeout=5000)
        wait_for_the_photograph_to_paint(page)
        for name, contrast, least in contrast_of_every_word(page, browser, {**SIGN_WORDS, **SCORE_WORDS}, HIDE_TODAYS_WORDS):
            assert contrast >= least * 1.1, (width, height, "Today", name, round(contrast, 2))   # a tenth to spare, not a hair
        open_the_week(page)
        wait_for_the_photograph_to_paint(page)
        for name, contrast, least in contrast_of_every_word(page, browser, WEEK_WORDS, HIDE_THE_WEEKS_WORDS):
            assert contrast >= least * 1.1, (width, height, "week", name, round(contrast, 2))
        page.close()


def test_a_sign_whose_picture_is_removed_goes_back_to_the_default_at_its_next_look(browser):  # noqa: F811
    with PageServer() as server:
        key = a_room_with(server, 1)[0]
        choose(server, sign_background=key)
        page = sign_on_a_stopped_clock(browser, server)
        page.wait_for_function(f"document.body.dataset.photo === '{key}'", timeout=8000)
        remove_picture(server, key)
        poll(page)
        page.wait_for_function("document.body.dataset.bg === 'skyline' && document.body.dataset.photo === 'skyline'", timeout=8000)
        assert page.evaluate("!('own' in document.body.dataset) && !('photoMissing' in document.body.dataset)")
        page.close()


def test_a_sign_that_loses_the_room_keeps_the_picture_it_shows(browser):  # noqa: F811
    """A sign that is offline asks the room for nothing and has nothing new to show: the picture it has decoded stays behind "Sign not
    connected", and no second request for it is made while the room is away or when it is back."""
    with PageServer() as server:
        key = a_room_with(server, 1)[0]
        choose(server, sign_background=key)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.clock.install()
        asked = []
        page.on("request", lambda r: asked.append(r.url) if "/api/sign/pictures/" in r.url else None)
        page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        page.wait_for_function(f"document.body.dataset.state === 'free' && document.body.dataset.photo === '{key}'", timeout=8000)
        assert len(asked) == 1
        page.route("**/api/status", lambda route: route.abort())                         # the room goes away
        with page.expect_event("requestfailed"):
            page.clock.run_for(5000)
        page.wait_for_function("document.body.dataset.state === 'offline'", timeout=5000)
        assert page.locator("#chip-text").inner_text() == "Sign not connected"
        assert page.evaluate("document.body.dataset.photo") == key and page.evaluate("'own' in document.body.dataset")
        assert f"pictures/{key}.jpg" in page.evaluate("getComputedStyle(document.querySelector('.sign'), '::before').backgroundImage")
        page.unroute("**/api/status")                                                   # and comes back
        with page.expect_response("**/api/status"):
            page.clock.run_for(5000)
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert page.evaluate("document.body.dataset.photo") == key and len(asked) == 1
        page.close()


def test_a_sign_told_of_a_picture_the_room_does_not_serve_shows_plain_navy(browser):  # noqa: F811
    """Should the sign ever be told a key whose file does not come (the folder emptied by hand under a running room), it shows the
    navy with the glow, as for a built-in photograph that is missing, and not a broken picture."""
    with PageServer() as server:
        key = a_room_with(server, 1)[0]
        choose(server, sign_background=key)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.route(f"**/api/sign/pictures/{key}.jpg", lambda route: route.fulfill(status=404, body="{}", content_type="application/json"))
        page.goto(f"http://127.0.0.1:{server.port}/sign", wait_until="networkidle")
        page.wait_for_function("document.body.dataset.state === 'free' && 'photoMissing' in document.body.dataset", timeout=8000)
        assert page.evaluate("document.body.dataset.photo === undefined && !('own' in document.body.dataset)")
        assert page.locator(".glow").evaluate("e => getComputedStyle(e).display") == "block" and fits(page)
        page.close()
