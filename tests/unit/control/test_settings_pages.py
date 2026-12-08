"""Settings' other config pages (spec 2026-10-29, section 3): Calendar, Meetings, Devices, Laptop switch and AI & dashboard, each saving a
setting through the root helper; the key files (Upload, From USB stick, Zoom typed) shown as what they are and never their secrets; the
room's devices as the Devices page's choices; Test the switch; and Restart now that never sees the room go away. The helper is its real
jobs on a temporary folder (JobsAdmin); driven with the Playwright Chromium, as test_page.py is."""

import json
from datetime import datetime

import pytest
import yaml

from croom.meeting.providers.base import MeetingState
from tests.unit.control.test_laptop_api import StubLaptop
from tests.unit.control.test_page import PageServer, browser, fits  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_settings_credentials_api import CONFIG, JobsAdmin
from tests.unit.control.test_settings_page import unlocked_page
from tests.unit.settings.test_credentials import GOOGLE_KEY, ZOOM, ZOOM_S2S

playwright = pytest.importorskip("playwright.sync_api")


def helper(tmp_path):
    admin = JobsAdmin(tmp_path)
    admin.config.write_text(CONFIG)
    return admin


def open_settings_page(page, key):
    page.click(f"#settings-menu [data-page='{key}']")
    page.wait_for_selector(f"#settings-page [data-form='{key}'] .setting-row", timeout=5000)


def message(page):
    return page.locator(".settings-message").inner_text()


def wait_message(page, words):
    page.wait_for_function("(w) => document.querySelector('.settings-message').textContent === w", arg=words, timeout=8000)


def config_of(admin):
    return yaml.safe_load(admin.config.read_text())


def row(page, path):
    return page.locator(f".setting-row[data-path='{path}']")


def today_in_words():
    now = datetime.now()
    return f"{now:%B} {now.day}, {now.year}"


def test_the_calendar_page_uploads_the_google_key_and_saves_the_booking_hours(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "calendar")
        key = row(page, "calendar.google_credentials_path")
        assert key.locator(".credential-summary").inner_text() == "Not set"
        assert [b.inner_text() for b in key.locator(".credential-actions .button").all()] == ["Upload", "From USB stick"]
        assert fits(page)
        with page.expect_file_chooser() as chooser:
            key.locator(".credential-upload").click()
        chooser.value.set_files(files=[{"name": "room-key.json", "mimeType": "application/json", "buffer": json.dumps(GOOGLE_KEY).encode()}])
        page.wait_for_function("document.querySelector('.credential-summary').textContent.startsWith('Key for')", timeout=8000)
        assert key.locator(".credential-summary").inner_text() == f"Key for room@croom.iam.gserviceaccount.com, saved {today_in_words()}"
        assert message(page) == "Saved: applies after a restart" and page.locator(".settings-restart").is_visible()
        saved = admin.paths.config_dir / "google-service-account.json"
        assert config_of(admin)["calendar"]["google_credentials_path"] == str(saved)
        assert "MIIsecret" not in page.content()
        page.select_option("#setting-calendar-booking-end", "19:00")         # a live setting: Saved
        page.click(".settings-save")
        wait_message(page, "Saved")
        assert config_of(admin)["calendar"]["booking_end"] == "19:00"
        assert config_of(admin)["calendar"]["google_credentials_path"] == str(saved)
        assert fits(page) and errors == []
        page.close()


def test_a_file_that_is_not_the_key_is_refused_under_its_row(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "calendar")
        key = row(page, "calendar.google_credentials_path")
        key.locator(".credential-file").set_input_files(files=[{"name": "zoom.json", "mimeType": "application/json",
                                                               "buffer": json.dumps(ZOOM).encode()}])
        refusal = key.locator(".credential-message")
        refusal.wait_for(state="visible", timeout=8000)
        assert refusal.inner_text() == "This is a Zoom credentials file, not a Google service-account key"
        assert key.locator(".credential-summary").inner_text() == "Not set" and admin.config.read_text() == CONFIG
        page.close()


def test_a_bad_path_in_the_config_is_said_and_a_key_from_the_usb_stick_puts_it_right(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    admin.config.write_text(CONFIG + "meeting:\n  zoom_credentials_path: zoom.json\n")
    admin.stick("conference-a-zoom.json", ZOOM_S2S)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "meetings")
        key = row(page, "meeting.zoom_credentials_path")
        page.wait_for_function("document.querySelector('.credential-summary').textContent.includes('upload the key again')", timeout=5000)
        assert key.locator(".credential-summary").inner_text() == "zoom.json is not a file's full path: upload the key again"
        key.locator(".credential-usb").click()
        pick = key.locator(".credential-pick")
        pick.wait_for(state="visible", timeout=5000)
        assert pick.inner_text() == "conference-a-zoom.json · KEYS"
        pick.click()
        page.wait_for_function("document.querySelector('.credential-summary').textContent.startsWith('Zoom')", timeout=8000)
        assert key.locator(".credential-summary").inner_text().startswith("Zoom Meeting SDK keys, joining as room@example.com, saved ")
        assert not key.locator(".credential-list").is_visible()
        assert config_of(admin)["meeting"]["zoom_credentials_path"] == str(admin.paths.config_dir / "zoom-credentials.json")
        page.close()


def test_no_key_on_a_usb_stick_is_said(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "calendar")
        page.click(".credential-usb")
        page.wait_for_function("document.querySelector('.credential-list').textContent.startsWith('No key files')", timeout=5000)
        page.close()


def test_the_meetings_page_takes_typed_zoom_keys_and_saves_a_switch(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "meetings")
        assert fits(page)                                                  # the long page scrolls in its own box
        assert page.locator(".settings-save").is_visible()                 # and Save stays in sight at its foot
        key = row(page, "meeting.zoom_credentials_path")
        key.locator(".credential-type").click()
        assert key.locator(".credential-secret").get_attribute("type") == "password"
        assert key.locator(".credential-key").get_attribute("data-keyboard") == "setting"
        key.locator(".credential-save-typed").click()                    # blank: refused in words
        page.wait_for_function("document.querySelector('.credential-message').textContent !== ''", timeout=5000)
        assert "can't be blank" in key.locator(".credential-message").inner_text()
        key.locator(".credential-key").fill("typedid")
        key.locator(".credential-secret").fill("typedsecret")
        key.locator(".credential-save-typed").click()
        page.wait_for_function("document.querySelector('.credential-summary').textContent.startsWith('Zoom')", timeout=8000)
        assert not key.locator(".credential-typed").is_visible() and key.locator(".credential-message").inner_text() == ""
        assert json.loads((admin.paths.config_dir / "zoom-credentials.json").read_text()) == {"sdk_client_id": "typedid",
                                                                                              "sdk_client_secret": "typedsecret"}
        assert message(page) == "Saved: applies after a restart"
        page.click("#setting-meeting-mic-default-on")
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        assert config_of(admin)["meeting"]["mic_default_on"] is False                 # on by default: turned off
        assert errors == []
        page.close()


def test_the_devices_page_offers_the_rooms_devices_and_saves_the_speaker(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    admin.config.write_text(CONFIG + "video:\n  device: /dev/video4\n")

    async def found():
        return {"audio.output_device": [("alsa_output.usb-meetup", "Logitech MeetUp Analog Stereo"), ("alsa_output.hdmi", "Built-in HDMI")],
                "audio.input_device": [("alsa_input.usb-meetup", "Logitech MeetUp Mic")],
                "video.device": [("/dev/video0", "Logitech MeetUp (/dev/video0)")]}

    with PageServer(admin=admin, config_file=admin.config, find_devices=found) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "devices")
        speaker = page.locator("#setting-audio-output-device option")
        assert [o.inner_text() for o in speaker.all()] == ["Automatic", "Logitech MeetUp Analog Stereo", "Built-in HDMI"]
        assert page.input_value("#setting-audio-output-device") == "auto"
        assert page.input_value("#setting-video-device") == "/dev/video4"           # unplugged now, and kept
        assert [o.inner_text() for o in page.locator("#setting-video-device option").all()] == [
            "Automatic", "Logitech MeetUp (/dev/video0)", "/dev/video4 (not connected now)"]
        assert fits(page)
        page.select_option("#setting-audio-output-device", "alsa_output.usb-meetup")
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        data = config_of(admin)
        assert data["audio"]["output_device"] == "alsa_output.usb-meetup" and data["video"]["device"] == "/dev/video4"
        page.close()


class SwitchLaptop(StubLaptop):
    def __init__(self):
        super().__init__()
        self.tests = 0

    async def test_switch(self):
        self.tests += 1
        return {"ok": True, "lines": ["Pin: GPIO17 (header pin 11), active high, held 200 ms", "GPIO chip: /dev/gpiochip4",
                                      "Pressed: the MeetUp is now on the laptop side (2.1 s).",
                                      "Pressed again: the MeetUp is back on the Pi (2.0 s)."]}


def test_the_laptop_page_saves_the_pin_and_tests_the_switch(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    laptop = SwitchLaptop()
    with PageServer(admin=admin, config_file=admin.config, laptop=laptop) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "laptop")
        page.fill("#setting-laptop-gpio-pin", "22")
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        assert config_of(admin)["laptop"]["gpio_pin"] == 22
        page.click(".laptop-test")
        page.wait_for_function("document.querySelector('.laptop-test-verdict') !== null", timeout=8000)
        assert page.locator(".laptop-test-verdict").inner_text() == "The switch works"
        assert page.locator(".laptop-test-line").nth(3).inner_text() == "Pressed again: the MeetUp is back on the Pi (2.0 s)."
        assert laptop.tests == 1 and fits(page)
        page.close()


def test_test_the_switch_in_a_meeting_or_a_room_without_it_says_why(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:          # no Laptop service: the switch is off in this room
        page = unlocked_page(browser, server, stopped=True)
        open_settings_page(page, "laptop")
        page.click(".laptop-test")
        page.wait_for_function("document.querySelector('.laptop-test-verdict') !== null", timeout=8000)
        assert page.locator(".laptop-test-verdict").inner_text() == (
            "The Laptop switch is off: turn it on, save, and restart the room software to test it")
        server._loop.call_soon_threadsafe(server.meeting.set_state, MeetingState.CONNECTED)
        page.click(".laptop-test")
        page.wait_for_function("(document.querySelector('.laptop-test-verdict') || {}).textContent === 'Leave the meeting first'",
                               timeout=8000)
        page.close()


def test_the_ai_page_saves_a_switch(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        open_settings_page(page, "ai")
        assert [o.get_attribute("value") for o in page.locator("#setting-control-camera-auto-framing option").all()] == [
            "off", "call_start", "dynamic", "track"]
        assert page.locator("[id^='setting-ai-']").count() == 0          # the earlier AI service's switches are gone
        page.click("#setting-dashboard-enabled")
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        assert config_of(admin)["dashboard"]["enabled"] is False
        assert fits(page)
        page.close()


def test_restart_now_that_never_sees_the_room_go_away_says_it_did_not_restart(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)                                                   # its restart does nothing: the room never goes away
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server, stopped=True)
        open_settings_page(page, "ai")
        page.click("#setting-dashboard-enabled")
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        page.click(".settings-restart")
        wait_message(page, "Restarting the room software…")
        for _ in range(152):                                               # 5 minutes of looks, two seconds apart, the room up at each
            with page.expect_response(lambda r: r.url.endswith("/api/settings/restart") and r.request.method == "GET", timeout=5000):
                page.clock.run_for(2000)
        wait_message(page, "The room software did not restart")
        assert page.locator(".settings-restart").is_visible()                # for another go
        assert page.evaluate("document.body.dataset.view") == "settings"     # the looks kept Settings unlocked meanwhile
        assert [job for job, _ in admin.calls].count("restart") == 1
        page.close()


def test_the_tv_page_opens_options_tv(browser):  # noqa: F811
    with PageServer() as server:
        page = unlocked_page(browser, server)
        page.click("#settings-menu [data-page='tv']")
        page.wait_for_function("document.body.dataset.view === 'tv'", timeout=5000)
        page.close()


def test_a_key_files_row_fits_a_phone_with_no_sideways_scroll(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    admin.stick("a-very-long-name-for-the-conference-room-zoom-credentials-file.json", ZOOM)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        page.set_viewport_size({"width": 390, "height": 844})
        open_settings_page(page, "meetings")
        key = row(page, "meeting.zoom_credentials_path")
        key.locator(".credential-usb").click()
        key.locator(".credential-pick").wait_for(state="visible", timeout=5000)
        key.locator(".credential-type").click()
        assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
        page.close()


def test_on_a_pc_the_laptop_page_says_why_there_is_no_switch_and_offers_no_test(browser, tmp_path):  # noqa: F811
    """A PC has no GPIO header for the switch's relay (docs/reference.md, A PC as the room computer): the page says so, with no field
    to fill in and no Test the switch, and still fits the table screen."""
    words = ("This room computer is not a Raspberry Pi, so it has no GPIO header for the laptop switch's relay: Laptop mode needs a "
             "Raspberry Pi 4 or 5 behind the TV.")
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config, laptop_unavailable=words) as server:
        page = unlocked_page(browser, server, stopped=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.click("#settings-menu [data-page='laptop']")
        page.wait_for_selector("#settings-page .settings-absent", timeout=5000)
        assert page.locator(".settings-absent").inner_text() == words
        assert page.locator("#settings-page .setting-row").count() == 0
        assert page.locator(".laptop-test").count() == 0 and page.locator(".settings-save").count() == 0
        assert fits(page) and errors == []
        page.click("#back-from-settings")
        open_settings_page(page, "calendar")                                   # the other pages are as they are on a Pi
        assert page.locator(".settings-absent").count() == 0
        page.close()


def test_on_a_pc_a_switch_the_config_has_on_can_be_turned_off_on_the_page(browser, tmp_path):  # noqa: F811
    admin = helper(tmp_path)
    admin.config.write_text(CONFIG + "laptop:\n  enabled: true\n")
    with PageServer(admin=admin, config_file=admin.config, laptop_unavailable="This room computer is not a Raspberry Pi") as server:
        page = unlocked_page(browser, server, stopped=True)
        open_settings_page(page, "laptop")
        assert page.locator(".settings-absent").inner_text() == "This room computer is not a Raspberry Pi"
        assert [r.get_attribute("data-path") for r in page.locator("#settings-page .setting-row").all()] == ["laptop.enabled"]
        assert page.locator(".laptop-test").count() == 0
        page.click("#setting-laptop-enabled")
        page.click(".settings-save")
        wait_message(page, "Saved: applies after a restart")
        assert config_of(admin)["laptop"]["enabled"] is False and fits(page)
        page.close()


def test_the_ai_page_has_meeting_notes_which_says_what_take_notes_does_and_refuses_an_outside_address(browser, tmp_path):  # noqa: F811
    """Meeting notes (spec 2026-11-30 AI in the room, phases 1 and 2): the group's heading and the words that say what Take notes does at
    the table and that it is verified against stand-ins only; an address outside this network refused under its field while the switch
    is off."""
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "ai")
        group = page.locator(".setting-group[data-group='notes']")
        assert group.locator(".setting-group-title").inner_text() == "Meeting notes"
        assert group.locator(".setting-group-words").inner_text().startswith(
            "A person at the room's table screen can take notes of one meeting: one held in the room with no call, or a call on a "
            "Jitsi Meet server your organization runs and names below.")
        assert "Verified against stand-in services only." in group.locator(".setting-group-words").inner_text()
        assert page.locator("#setting-notes-enabled").get_attribute("aria-checked") == "false"       # off until switched on
        assert page.locator("#setting-notes-allow-outside").get_attribute("aria-checked") == "false"
        assert page.input_value("#setting-notes-keep-hours") == "24" and page.input_value("#setting-notes-language") == "any"
        assert page.locator("#setting-notes-keep-words").get_attribute("aria-checked") == "true"
        assert [o.get_attribute("value") for o in page.locator("#setting-notes-text-kind option").all()] == ["openai_compatible", "anthropic"]
        assert page.input_value("#setting-notes-speech-address") == "" and page.input_value("#setting-notes-text-model") == ""   # none shipped
        assert fits(page)                                                     # the long page scrolls in its own box
        page.fill("#setting-notes-speech-address", "https://203.0.113.5/v1")
        page.click(".settings-save")
        refusal = row(page, "notes.speech_address").locator(".setting-error")
        refusal.wait_for(state="visible", timeout=8000)
        assert refusal.inner_text() == "203.0.113.5 is outside this network: switch on Allow services outside this network to use it"
        assert "notes" not in config_of(admin)
        page.click("#setting-notes-allow-outside")
        page.click(".settings-save")
        wait_message(page, "Saved")                                     # Meeting notes' settings apply at once (phase 2)
        assert config_of(admin)["notes"] == {"speech_address": "https://203.0.113.5/v1", "allow_outside": True}
        assert errors == [] and fits(page)
        page.close()


def test_the_cut_and_the_mail_are_in_meeting_notes_off_where_they_should_be_and_an_outside_relay_needs_tls(browser, tmp_path):  # noqa: F811
    """Phase 4 (spec 2026-11-30 AI in the room): Cut the silence out before sending, on; the mail settings, off, STARTTLS and 587; a
    relay outside this network refused with no encryption; the relay's password typed with the services' keys, never shown again."""
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "ai")
        assert page.locator("#setting-notes-cut-silence").get_attribute("aria-checked") == "true"
        assert "with half a second kept on each side" in row(page, "notes.cut_silence").inner_text()
        assert "may be taken for silence" in row(page, "notes.cut_silence").inner_text()
        assert page.locator("#setting-notes-mail-enabled").get_attribute("aria-checked") == "false"
        assert "A mail is a copy the room cannot delete" in row(page, "notes.mail_enabled").inner_text()
        assert page.input_value("#setting-notes-mail-port") == "587" and page.input_value("#setting-notes-mail-security") == "starttls"
        assert page.input_value("#setting-notes-mail-host") == "" and page.input_value("#setting-notes-mail-from") == ""
        assert "the notes then cross your network in the clear" in row(page, "notes.mail_security").inner_text()
        page.fill("#setting-notes-mail-host", "203.0.113.5")
        page.select_option("#setting-notes-mail-security", "none")
        page.click(".settings-save")
        refusal = row(page, "notes.mail_host").locator(".setting-error")
        refusal.wait_for(state="visible", timeout=8000)
        assert refusal.inner_text().startswith("203.0.113.5 is outside this network, so it must be reached with TLS")
        assert "notes" not in config_of(admin)
        key = row(page, "notes.credentials_path")
        key.locator(".credential-type").click()
        assert key.locator(".credential-mail-password").get_attribute("type") == "password"
        key.locator(".credential-mail-password").fill("correct horse battery staple")
        key.locator(".credential-save-typed").click()
        page.wait_for_function("document.querySelector(\".setting-row[data-path='notes.credentials_path'] .credential-summary\")"
                               ".textContent.startsWith('Password of the mail relay')", timeout=8000)
        assert "correct horse" not in page.content() and "correct horse" not in admin.config.read_text()
        assert errors == [] and fits(page)
        page.close()


def test_the_notes_destination_is_off_its_fields_show_once_chosen_and_an_outside_http_address_is_refused(browser, tmp_path):  # noqa: F811
    """2026-12-08 (spec notes to your tools): Send the notes to, Nowhere else by default; its address, user name and name shown once a
    kind is chosen; an http:// address outside this network refused; the secret typed with the services' keys, never shown again."""
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "ai")
        assert page.input_value("#setting-notes-send-kind") == "off"
        assert row(page, "notes.send_address").is_hidden() and row(page, "notes.send_name").is_hidden()
        assert "the room cannot delete it" in row(page, "notes.send_kind").inner_text()
        page.select_option("#setting-notes-send-kind", "webdav")
        assert row(page, "notes.send_address").is_visible() and row(page, "notes.send_user").is_visible()
        assert "File drop" in row(page, "notes.send_address").inner_text()
        page.select_option("#setting-notes-send-kind", "webhook")
        assert row(page, "notes.send_user").is_hidden() and row(page, "notes.send_name").is_visible()
        page.fill("#setting-notes-send-address", "http://203.0.113.5/hooks/notes")
        page.click(".settings-save")
        refusal = row(page, "notes.send_address").locator(".setting-error")
        refusal.wait_for(state="visible", timeout=8000)
        assert refusal.inner_text().startswith("203.0.113.5 is outside this network, so its address must start with https://")
        assert "notes" not in config_of(admin)
        key = row(page, "notes.credentials_path")
        key.locator(".credential-type").click()
        assert key.locator(".credential-send-secret").get_attribute("type") == "password"
        key.locator(".credential-send-secret").fill("whsec_AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8=")
        key.locator(".credential-save-typed").click()
        page.wait_for_function("document.querySelector(\".setting-row[data-path='notes.credentials_path'] .credential-summary\")"
                               ".textContent.startsWith('Password or secret of the notes destination')", timeout=8000)
        assert "whsec_" not in page.content() and "whsec_" not in admin.config.read_text()
        assert errors == [] and fits(page)
        page.close()


def test_the_services_keys_are_typed_and_check_says_what_each_service_answered_and_where(browser, tmp_path):  # noqa: F811
    from tests.unit.notes.stand_in import KEY, SENTENCE, ServicesThread

    admin = helper(tmp_path)
    with ServicesThread() as services, PageServer(admin=admin, config_file=admin.config) as server:
        admin.config.write_text(CONFIG + f"notes:\n  speech_address: {services.openai_address}\n  speech_model: whisper-1\n"
                                         f"  text_kind: anthropic\n  text_address: {services.anthropic_address}\n"
                                         "  text_model: claude-haiku-5-5\n")
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "ai")
        key = row(page, "notes.credentials_path")
        assert key.locator(".credential-summary").inner_text() == "Not set"
        assert [b.inner_text() for b in key.locator(".credential-actions .button").all()] == ["Upload", "From USB stick", "Type the keys"]
        key.locator(".credential-type").click()
        assert key.locator(".credential-key").get_attribute("type") == "password"
        assert key.locator(".credential-secret").get_attribute("type") == "password"
        key.locator(".credential-key").fill(KEY)
        key.locator(".credential-secret").fill(KEY)
        key.locator(".credential-save-typed").click()
        page.wait_for_function("document.querySelector(\".setting-row[data-path='notes.credentials_path'] .credential-summary\")"
                               ".textContent.startsWith('Keys for')", timeout=8000)
        assert key.locator(".credential-summary").inner_text() == (
            f"Keys for the speech service and the language model, saved {today_in_words()}")
        page.click(".notes-check")
        page.wait_for_function("document.querySelector('.notes-check-verdict') !== null", timeout=15000)
        assert page.locator(".notes-check-verdict").inner_text() == "Both services answered"
        speech = page.locator(".notes-service[data-service='speech']")
        assert speech.locator(".notes-service-title").inner_text() == "Speech service: answered"
        assert speech.locator(".notes-service-where").inner_text() == "127.0.0.1, on this network"
        assert SENTENCE in speech.locator(".notes-service-line").first.inner_text()
        text = page.locator(".notes-service[data-service='text']")
        assert text.locator(".notes-service-title").inner_text() == "Language model: answered"
        assert text.locator(".notes-service-line").nth(1).inner_text().startswith("Read a text as long as an hour's meeting whole")
        assert page.locator(".notes-check-result .notes-service-line").nth(0).inner_text() == (
            "Meeting notes is off: the services were checked all the same")
        assert services.paths() == ["/v1/audio/transcriptions", "/v1/messages", "/v1/messages"]
        assert KEY not in page.content() and KEY not in admin.config.read_text()
        assert errors == [] and fits(page)
        page.close()


def test_a_check_that_outlasts_the_unlocked_minutes_is_shown_when_the_page_is_opened_again(browser, tmp_path):  # noqa: F811
    # 2026-12-08: the long text is given the language model's time limit (20 minutes by default), longer than Settings stays unlocked
    from tests.unit.control.test_settings_page import enter, wait_title
    from tests.unit.notes.stand_in import ServicesThread

    admin = helper(tmp_path)
    with ServicesThread() as services, PageServer(admin=admin, config_file=admin.config) as server:
        services.key = None                                   # servers on the room's network that ask for no key
        services.misbehave["completions"] = "slow_long"
        services.delay = 2.0
        admin.config.write_text(CONFIG + f"notes:\n  speech_address: {services.openai_address}\n  speech_model: whisper-1\n"
                                         f"  text_address: {services.openai_address}\n  text_model: llama3.3\n")
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_settings_page(page, "ai")
        assert "if Settings locks meanwhile, the answer is shown here when you open this page again" in page.locator(
            ".settings-after").inner_text()
        page.click(".notes-check")
        page.wait_for_function("document.querySelector('.notes-check-result').textContent.startsWith('Checking')", timeout=5000)
        page.click("#settings-lock")                          # as the 5 minutes running out does, with the Check still going
        wait_title(page, "Enter the PIN")
        for _ in range(100):                                  # the long text sent
            if len(services.requests) == 3:
                break
            page.wait_for_timeout(100)
        page.wait_for_timeout(int(services.delay * 1000) + 1500)   # the long text answered after its delay, and back at the page
        enter(page, "2468")
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        open_settings_page(page, "ai")
        page.wait_for_function("document.querySelector('.notes-check-verdict') !== null", timeout=5000)
        assert page.locator(".notes-check-verdict").inner_text() == "Both services answered"
        assert page.locator(".notes-check-when").inner_text().startswith("This check finished at ")
        assert page.locator(".notes-check-when").inner_text().endswith(", while this page was closed")
        text = page.locator(".notes-service[data-service='text']")
        assert text.locator(".notes-service-line").nth(1).inner_text().startswith("Read a text as long as an hour's meeting whole")
        assert not page.locator(".notes-check").is_disabled() and fits(page)
        page.click("#back-from-settings")                     # shown once: the page opened again starts empty
        open_settings_page(page, "ai")
        assert page.locator(".notes-check-result").inner_text() == ""
        assert errors == []
        page.close()


def test_a_kept_check_that_failed_is_shown_with_the_time_it_finished_too(browser, tmp_path):  # noqa: F811
    # A failure kept while the page was closed (here a 409 from another screen's Check) must not read as current
    from tests.unit.control.test_settings_page import enter, wait_title

    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        held = []
        page.route("**/api/settings/notes/check", lambda route: held.append(route))
        open_settings_page(page, "ai")
        page.click(".notes-check")
        page.wait_for_function("document.querySelector('.notes-check-result').textContent.startsWith('Checking')", timeout=5000)
        page.click("#settings-lock")
        wait_title(page, "Enter the PIN")
        assert len(held) == 1
        held[0].fulfill(status=409, content_type="application/json",
                        body=json.dumps({"error": "A check of the meeting notes services is running: wait for its answer"}))
        page.wait_for_timeout(500)
        enter(page, "2468")
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        open_settings_page(page, "ai")
        page.wait_for_function("document.querySelector('.notes-check-verdict') !== null", timeout=5000)
        assert page.locator(".notes-check-verdict").inner_text() == (
            "A check of the meeting notes services is running: wait for its answer")
        assert page.locator(".notes-check-when").inner_text().startswith("This check finished at ")
        assert page.locator(".notes-check-result").get_attribute("class") == "notes-check-result failed"
        assert errors == []
        page.close()


def slow_check(services, admin):
    services.key = None
    services.misbehave["completions"] = "slow_long"
    services.delay = 2.0
    admin.config.write_text(CONFIG + f"notes:\n  speech_address: {services.openai_address}\n  speech_model: whisper-1\n"
                                     f"  text_address: {services.openai_address}\n  text_model: llama3.3\n")


def check_answered(page, services):
    """Waits, in real time, until the stand-in has answered the long text and the page has had the answer."""
    for _ in range(100):
        if len(services.requests) == 3:
            break
        page.wait_for_timeout(100)
    page.wait_for_timeout(int(services.delay * 1000) + 1500)


def test_a_long_check_counts_the_unlocked_minutes_from_when_it_was_sent_as_the_agent_does(browser, tmp_path):  # noqa: F811
    from tests.unit.notes.stand_in import ServicesThread

    admin = helper(tmp_path)
    with ServicesThread() as services, PageServer(admin=admin, config_file=admin.config) as server:
        slow_check(services, admin)
        page = unlocked_page(browser, server, stopped=True)
        open_settings_page(page, "ai")
        page.click(".notes-check")
        page.clock.run_for(4 * 60_000)                        # the page's clock: 4 minutes of the Check, the agent's minutes too
        check_answered(page, services)
        page.wait_for_function("document.querySelector('.notes-check-verdict') !== null", timeout=5000)
        page.clock.run_for(1500)
        assert page.locator("#settings-time").inner_text() == "Locks in 1 min"   # not 5: the agent counts from the request
        page.close()


def test_an_answer_sent_with_an_old_token_does_not_count_the_new_tokens_minutes_again(browser, tmp_path):  # noqa: F811
    from tests.unit.control.test_settings_page import enter, wait_title
    from tests.unit.notes.stand_in import ServicesThread

    admin = helper(tmp_path)
    with ServicesThread() as services, PageServer(admin=admin, config_file=admin.config) as server:
        slow_check(services, admin)
        page = unlocked_page(browser, server, stopped=True)
        open_settings_page(page, "ai")
        page.click(".notes-check")
        page.click("#settings-lock")
        wait_title(page, "Enter the PIN")
        enter(page, "2468")                                   # a new token, counted from now
        page.wait_for_function("document.body.dataset.view === 'settings'", timeout=5000)
        page.clock.run_for(4 * 60_000)
        check_answered(page, services)                        # the old token's answer comes in
        page.clock.run_for(61_000)
        page.wait_for_function("document.body.dataset.view === 'settings-pin'", timeout=5000)
        page.close()


def test_the_ai_page_has_building_systems_off_and_the_brokers_password_is_typed_never_shown(browser, tmp_path):  # noqa: F811
    """Building systems over MQTT (spec 2026-12-07): the group on the AI & dashboard page, off; the broker's password offered as Upload,
    From USB stick or Type the password; Save the password posts it to its own route, clears the field and shows what was saved."""
    admin = helper(tmp_path)
    with PageServer(admin=admin, config_file=admin.config) as server:
        page = unlocked_page(browser, server)
        errors, posted = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: posted.append(r.url.split("/", 3)[3]) if r.method == "POST" else None)
        open_settings_page(page, "ai")
        group = page.locator(".setting-group[data-group='building']")
        assert group.locator(".setting-group-title").inner_text() == "Building systems (MQTT)"
        assert page.locator("#setting-building-enabled").get_attribute("aria-checked") == "false"
        key = row(page, "building.credentials_path")
        assert key.locator(".credential-summary").inner_text() == "Not set"
        assert [b.inner_text() for b in key.locator(".credential-actions .button").all()] == [
            "Upload", "From USB stick", "Type the password"]
        key.locator(".credential-type").click()
        field = key.locator(".credential-secret")
        assert field.get_attribute("type") == "password" and field.get_attribute("aria-label") == "MQTT broker password"
        field.fill("correct horse battery staple")
        key.locator(".credential-save-typed").click()
        page.wait_for_function("document.querySelector(\".setting-row[data-path='building.credentials_path'] .credential-summary\")"
                               ".textContent.startsWith('Password for the MQTT broker')", timeout=8000)
        assert key.locator(".credential-summary").inner_text() == f"Password for the MQTT broker, saved {today_in_words()}"
        assert "api/settings/credentials/mqtt/typed" in posted
        assert field.input_value() == ""
        assert "correct horse" not in page.content() and "correct horse" not in admin.config.read_text()
        assert errors == [] and fits(page)
        page.close()
