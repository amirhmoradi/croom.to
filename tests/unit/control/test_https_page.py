"""HTTPS on the room's pages, in a browser (spec 2026-11-29): Settings › Security's HTTPS part, the PIN pad of a room whose Settings is
kept to HTTPS, the trust page, the fingerprint on the TV's first-run screen, and Chromium itself opening the room over HTTPS: with the
room's authority in its certificate database (where the table screen's installer puts it) and without."""

import os
import shutil
import subprocess
from datetime import datetime, timezone

import playwright.sync_api as playwright
import pytest

from croom.control import authority
from croom.control.service import ControlService
from tests.unit.control.test_authority import NAMES, TlsServer, outside_certificate
from tests.unit.control.test_page import PageServer, browser, fits, open_page  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_settings_page import enter, open_settings, pins_of, unlocked_page, wait_title
from tests.unit.control.test_setup_page import first_run, inside_the_screen, open_tv, scanned

HOME = {"url": "http://192.168.1.20:8080/", "name_url": "http://croom-room.local:8080/"}


def room(**kwargs):
    kwargs.setdefault("addresses", dict(HOME))
    return PageServer(https=True, **kwargs)


def fingerprint_of(server):
    return authority.fingerprint(server.authority_file.read_bytes())


def security(page):
    page.click("#settings-menu .menu-item:has-text('Security')")
    page.wait_for_function("document.querySelector('.https-state') && document.querySelector('.https-state').textContent !== ''", timeout=5000)
    return page.locator("#settings-page")


# --- Settings › Security


def test_security_says_where_https_is_whether_this_screen_is_on_it_and_the_fingerprint(browser):  # noqa: F811
    with room() as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        box = security(page)
        assert box.locator(".pin-title").inner_text() == "Enter the current PIN"            # the PIN's pad is where it was
        assert box.locator(".https-title").inner_text() == "HTTPS"
        assert box.locator(".https-state").inner_text() == (
            f"On at https://192.168.1.20:{server.https_port}/ and https://croom-room.local:{server.https_port}/. "
            "This screen is on plain HTTP: what it sends is not encrypted.")
        assert box.locator(".https-print").inner_text() == "Authority's fingerprint: " + fingerprint_of(server)
        detail = box.locator(".https-detail").inner_text()
        assert detail.startswith("The certificate names 192.168.1.20, croom-room.local until ")
        assert "is renewed by the room itself" in detail and "the authority lasts until" in detail
        assert "For a phone or a laptop to trust this room, open http://192.168.1.20:8080/trust on it." in detail
        assert [b.inner_text() for b in box.locator(".https-actions .button").all()] == ["Make a new authority", "Settings over HTTPS only: Off"]
        assert fits(page), "the Security page scrolls with its HTTPS part"
        assert errors == []
        page.close()


def test_a_room_without_https_says_so_and_offers_nothing_to_press(browser):  # noqa: F811
    with PageServer() as server:                                            # as a room whose config turns it off
        page = unlocked_page(browser, server)
        box = security(page)
        assert box.locator(".https-state").inner_text() == "Off. HTTPS is turned off in this room's config (control.https_port)"
        assert box.locator(".https-actions .button:visible").count() == 0
        assert fits(page)
        page.close()


def test_a_new_authority_asks_for_a_second_tap_and_says_what_it_costs(browser):  # noqa: F811
    with room() as server:
        page = unlocked_page(browser, server)
        box = security(page)
        before = fingerprint_of(server)
        renew = box.locator("[data-action='new-authority']")
        renew.click()
        assert renew.inner_text() == "Tap again: every screen must trust the room again"
        assert fingerprint_of(server) == before                             # one tap makes nothing
        assert fits(page)
        renew.click()
        page.wait_for_function("document.querySelector('.https-message').textContent !== ''", timeout=5000)
        assert box.locator(".https-message").inner_text() == "A new authority was made. Screens that trusted the room must trust it again."
        after = fingerprint_of(server)
        assert after != before and box.locator(".https-print").inner_text() == "Authority's fingerprint: " + after
        assert renew.inner_text() == "Make a new authority"
        page.close()


def test_settings_over_https_only_cannot_be_turned_on_from_a_plain_http_screen(browser):  # noqa: F811
    with room() as server:
        page = unlocked_page(browser, server)
        box = security(page)
        box.locator("[data-action='https-only']").click()
        page.wait_for_function("document.querySelector('.https-message').textContent !== ''", timeout=5000)
        assert box.locator(".https-message").inner_text() == "Turn this on from the room's HTTPS address, so that you know this screen can open it"
        assert box.locator("[data-action='https-only']").inner_text() == "Settings over HTTPS only: Off"
        assert fits(page)
        page.close()


def test_a_plain_http_screen_is_told_where_settings_is_before_a_digit_is_typed(browser, monkeypatch):  # noqa: F811
    """Settings is kept to HTTPS, and this screen is another machine's on plain HTTP: the pad says where to go and takes no digit."""
    monkeypatch.setattr(ControlService, "_from_this_machine", staticmethod(lambda request: False))
    with room() as server:
        pins_of(server).set_pin("2468")
        server.service._settings_https_only = True
        page = open_page(browser, server)
        open_settings(page)
        page.wait_for_function("document.getElementById('pin-message').textContent !== ''", timeout=5000)
        assert page.locator("#pin-message").inner_text() == f"Settings is open over HTTPS only in this room: open https://127.0.0.1:{server.https_port}/"
        assert all(b.is_disabled() for b in page.locator("#pin-pad .button").all())
        page.keyboard.type("2468")                                          # a laptop's own keys are not taken either
        assert page.locator("#pin-dots .dot.on").count() == 0
        assert fits(page)
        page.close()


# --- /trust


@pytest.mark.parametrize("width, height", [(390, 844), (1280, 800)])
def test_the_trust_page_shows_the_fingerprint_the_certificate_and_the_https_address(browser, width, height):  # noqa: F811
    with room() as server:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.port}/trust", wait_until="networkidle")
        page.wait_for_selector("#steps:not([hidden])", timeout=5000)
        assert page.locator("h1").inner_text() == "Trust this room"
        assert page.locator("#state").inner_text() == "This page came to you over plain HTTP: it is not encrypted."
        assert page.locator("#fingerprint").inner_text() == fingerprint_of(server)
        assert page.locator("#plain-warning").is_visible()                  # it came unencrypted, and says what that means
        link = page.locator("a.button")
        assert link.inner_text() == "Download the certificate" and link.get_attribute("href") == "/api/https/authority.crt"
        with page.expect_download() as download:
            link.click()
        assert open(download.value.path(), "rb").read() == authority.der(server.authority_file.read_bytes())
        assert [a.inner_text() for a in page.locator("#urls a").all()][0] == f"https://192.168.1.20:{server.https_port}/"
        assert [s.inner_text() for s in page.locator("details summary").all()] == [
            "Android", "iPhone and iPad", "Windows", "macOS", "Firefox, on any computer", "Chrome or Chromium on Linux"]
        assert "has not yet tried them on real devices" in page.locator(".plain").inner_text()   # the page says what was not verified
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "the trust page scrolls sideways"
        assert errors == []
        page.close()


def test_the_trust_page_of_a_room_without_https_says_so(browser):  # noqa: F811
    with PageServer() as server:
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(f"http://127.0.0.1:{server.port}/trust", wait_until="networkidle")
        page.wait_for_function("document.getElementById('state').dataset.kind === 'off'", timeout=5000)
        assert page.locator("#state").inner_text() == "This room has no HTTPS now. HTTPS is turned off in this room's config (control.https_port)"
        assert page.locator("#steps").is_hidden()
        page.close()


# --- The TV's first-run screen


@pytest.mark.parametrize("width, height", [(1280, 720), (1920, 1080), (1024, 600)])
def test_the_tv_keeps_the_http_address_and_shows_the_authoritys_fingerprint_under_it(browser, width, height):  # noqa: F811
    with first_run(https=True) as server:
        page = open_tv(browser, server, width, height)
        page.wait_for_selector("#first-run-https:not([hidden])", timeout=5000)
        assert page.locator("#first-run-url").inner_text() == "http://192.168.1.20:8080"          # a new phone trusts no authority yet
        assert scanned(page) == "http://192.168.1.20:8080/"
        line = page.locator("#first-run-https")
        assert line.inner_text().startswith("For HTTPS, add /trust to that address. The fingerprint of this room's authority:")
        assert line.locator(".print").inner_text() == fingerprint_of(server)
        assert inside_the_screen(page, "#first-run, #first-run *, .top *")
        assert page.locator("button, a, input").count() == 0
        page.close()


def test_a_first_run_without_https_has_no_such_line(browser):  # noqa: F811
    with first_run() as server:
        page = open_tv(browser, server)
        page.wait_for_function("document.getElementById('first-run-url').innerText !== ''", timeout=5000)
        assert page.locator("#first-run-https").is_hidden()
        page.close()


# --- Chromium itself, over HTTPS


certutil = pytest.mark.skipif(shutil.which("certutil") is None, reason="certutil (libnss3-tools) is not on this machine")


def home_that_trusts(folder, authority_file=None):
    """A home folder whose certificate database (~/.pki/nssdb, where Chromium on Linux reads the authorities a user trusts) holds
    this authority, put there as installer/install-kiosk.sh puts it; with no authority, a home that trusts nobody new."""
    database = folder / ".pki" / "nssdb"
    database.mkdir(parents=True)
    subprocess.run(["certutil", "-d", f"sql:{database}", "-N", "--empty-password"], check=True, capture_output=True)
    if authority_file is not None:
        subprocess.run(["certutil", "-d", f"sql:{database}", "-A", "-t", "C,,", "-n", "Croom room authority", "-i", str(authority_file)],
                       check=True, capture_output=True)
    return {**os.environ, "HOME": str(folder)}


@pytest.fixture
def chromium(browser):  # noqa: F811
    """Launches a Chromium of its own, with an environment of its own: the shared browser runs with this machine's home, and a
    browser reads its certificate database once, when it starts."""
    opened = []

    def launch(env):
        instance = browser.browser_type.launch(env=env)
        opened.append(instance)
        return instance

    yield launch
    for instance in opened:
        instance.close()


@certutil
def test_chromium_that_trusts_the_authority_opens_the_room_over_https_and_settings_works_there(chromium, tmp_path):
    with room() as server:
        pins_of(server).set_pin("2468")
        page = chromium(home_that_trusts(tmp_path, server.authority_file)).new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(f"https://127.0.0.1:{server.https_port}/", wait_until="networkidle")      # no warning: the page itself
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert page.evaluate("window.isSecureContext") is True
        open_settings(page)
        wait_title(page, "Enter the PIN")
        enter(page, "2468")                                                 # the PIN and its token travel over TLS
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        box = security(page)
        assert box.locator(".https-state").inner_text().endswith("This screen is on it.")
        only = box.locator("[data-action='https-only']")
        only.click()                                                        # and from here Settings can be kept to HTTPS
        page.wait_for_function("document.querySelector('.https-actions [aria-pressed]').getAttribute('aria-pressed') === 'true'", timeout=5000)
        assert only.inner_text() == "Settings over HTTPS only: On" and server.service._settings_https_only is True
        assert fits(page)
        # The page's sockets open as wss on an HTTPS page, and the room takes them as its own page's: no mixed content
        opened = page.evaluate("""() => new Promise((done) => { const ws = new WebSocket('wss://' + location.host + '/ws/pointer');
            ws.onopen = () => { ws.close(); done('open'); }; ws.onerror = () => done('refused'); })""")
        assert opened == "open"
        page.goto(f"https://127.0.0.1:{server.https_port}/trust", wait_until="networkidle")
        assert page.locator("#state").inner_text() == "This page came to you over HTTPS." and page.locator("#plain-warning").is_hidden()
        assert errors == []
        page.close()


@certutil
def test_chromium_that_does_not_trust_the_authority_refuses_the_page(chromium, tmp_path):
    with room() as server:
        page = chromium(home_that_trusts(tmp_path)).new_page()
        with pytest.raises(playwright.Error, match="ERR_CERT_AUTHORITY_INVALID"):
            page.goto(f"https://127.0.0.1:{server.https_port}/", wait_until="networkidle")
        page.close()


@certutil
def test_chromium_refuses_an_outside_name_from_the_rooms_own_key(chromium, tmp_path):
    """The authority's name constraints, as Chromium reads them on an authority a user installed: a certificate for a website,
    signed with the room's own key, is refused although Chromium trusts the room. (It also names 127.0.0.1, the address asked.)"""
    key, cert = authority.make_authority("croom-room", datetime.now(timezone.utc))
    (tmp_path / "authority.pem").write_bytes(cert)
    (tmp_path / "served").mkdir()
    (tmp_path / "ours").mkdir()
    (tmp_path / "home").mkdir()
    ours = TlsServer(tmp_path / "ours", *authority.issue(key, cert, NAMES, datetime.now(timezone.utc)))
    outside = TlsServer(tmp_path / "served", *outside_certificate(key, cert, "bank.example"))
    try:
        page = chromium(home_that_trusts(tmp_path / "home", tmp_path / "authority.pem")).new_page()
        answer = page.goto(f"https://127.0.0.1:{ours.port}/")               # this Chromium does trust the authority, for a local name
        assert answer.status == 200 and page.inner_text("body") == "ok"
        with pytest.raises(playwright.Error, match="ERR_CERT"):
            page.goto(f"https://127.0.0.1:{outside.port}/")
        page.close()
    finally:
        ours.close()
        outside.close()
