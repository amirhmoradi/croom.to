"""
Render the two pictures of a room's first run that the website shows, from the real
Croom pages, into site/public/screens:

  tv-first-run.webp      the TV of a new room: Set up this room, the address of the
                         room page in large type and as a QR code (1200 by 675)
  room-get-started.webp  the room page on a phone: its Get started list, from the
                         heading to Hide this list (390 wide, drawn at twice that)

The control service runs with the stub services its own browser tests use
(tests/unit/control), as deploy/zoom-marketplace/render_gallery.py does for the other
four screenshots: no room device, no account and no privileged command is involved,
and evdev is kept out, so no virtual mouse is made on this machine. The address is
the one the quick start uses as its example.

A maintenance tool, NOT a build step: the pictures are committed. Run it again when
the first-run screens change, from the repository's Python environment (the one the
tests run in, with Playwright's Chromium installed):

  .venv/bin/python site/scripts/first_run_screens.py
"""

import base64
import os
import sys
import time
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = HERE.parent / "public" / "screens"
sys.path[:0] = [str(ROOT / "src"), str(ROOT)]  # this checkout's croom and tests, ahead of any installed copy
sys.modules["evdev"] = None  # as the tests' conftest does: no real mouse is ever made here

ZONE_NAME = "America/Chicago"
os.environ["TZ"] = ZONE_NAME
time.tzset()

from playwright.sync_api import sync_playwright  # noqa: E402

from tests.unit.control.test_page import PageServer  # noqa: E402

MOMENT = datetime(2026, 10, 13, 10, 24, tzinfo=ZoneInfo(ZONE_NAME))  # the gallery's morning
ADDRESSES = {"url": "http://192.168.1.20:8080/", "name_url": "http://raspberrypi.local:8080/"}
TV = {"width": 1920, "height": 1080}
TV_SCALE = 1200 / TV["width"]  # 0.625: 1920 by 1080 becomes 1200 by 675
PHONE = {"width": 390, "height": 844}
MARGIN = 14  # of the page's own background, around the list


def webp(browser, png: bytes, name: str) -> None:
    """Chromium turns the screenshot into WebP itself: no image library."""
    page = browser.new_page()
    data = page.evaluate(
        """async (src) => {
            const img = new Image();
            img.src = src;
            await img.decode();
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext("2d").drawImage(img, 0, 0);
            return [canvas.toDataURL("image/webp", 0.9), canvas.width, canvas.height];
        }""",
        "data:image/png;base64," + base64.b64encode(png).decode("ascii"),
    )
    page.close()
    raw = base64.b64decode(data[0].split(",", 1)[1])
    (OUT / name).write_bytes(raw)
    print(f"wrote public/screens/{name} ({data[1]} by {data[2]}, {round(len(raw) / 1024)} KB)")


def settle(page) -> None:
    page.evaluate("document.fonts.ready.then(() => true)")
    page.wait_for_timeout(400)


def main() -> None:
    server_args = dict(first_run=True, calendar_connected=False, addresses=dict(ADDRESSES), room_name="Board room", room_location="")
    with sync_playwright() as p, PageServer(**server_args) as server:
        browser = p.chromium.launch()

        def screen(viewport, scale):
            context = browser.new_context(
                viewport=viewport, device_scale_factor=scale, timezone_id=ZONE_NAME, locale="en-US", reduced_motion="reduce"
            )
            context.clock.set_fixed_time(MOMENT)
            return context.new_page()

        tv = screen(TV, TV_SCALE)
        tv.goto(f"http://127.0.0.1:{server.port}/tv", wait_until="networkidle")
        tv.wait_for_selector("#first-run:not([hidden])", timeout=8000)
        tv.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=8000)
        tv.wait_for_selector("#first-run-scan", state="visible", timeout=8000)
        settle(tv)
        webp(browser, tv.screenshot(), "tv-first-run.webp")

        phone = screen(PHONE, 2)
        phone.goto(f"http://127.0.0.1:{server.port}/", wait_until="networkidle")
        phone.wait_for_selector("#setup:not([hidden])", timeout=8000)
        phone.wait_for_function("document.querySelectorAll('.setup-row:not([hidden]) .setup-item').length === 5", timeout=8000)
        settle(phone)
        box = phone.locator("#setup").evaluate(
            "e => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.height, document.documentElement.scrollHeight]; }"
        )
        top = max(0, box[0] - MARGIN)
        clip = {"x": 0, "y": top, "width": PHONE["width"], "height": min(box[1] + 2 * MARGIN, box[2] - top)}
        webp(browser, phone.screenshot(full_page=True, clip=clip), "room-get-started.webp")
        browser.close()


if __name__ == "__main__":
    main()
