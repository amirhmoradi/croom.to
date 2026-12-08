"""
The Element Call provider end to end in the venv's headless Chromium, against a stand-in for an organization's Element Call stack (spec
2026-12-08 Element Call, section 7): the real provider and the real TV display, with every request for the made-up call server and
homeserver answered by tests/unit/meeting/element_call_stub.py. Nothing here reaches Element Call, a homeserver or a media server.
"""

import asyncio
import json
import logging

import pytest

playwright = pytest.importorskip("playwright.async_api")

from croom.core.config import Config  # noqa: E402
from croom.meeting.providers import build_provider  # noqa: E402
from croom.meeting.providers.base import MeetingControlError, MeetingState  # noqa: E402
from croom.meeting.providers.element_call import (DEFAULT_SSLA, NO_ACCOUNT, NOT_AN_EC_LINK, AgreementNeeded,  # noqa: E402
                                                  ElementCallProvider, first_line)
from tests.unit.meeting.element_call_stub import EcStub  # noqa: E402

SERVER, HOMESERVER = "call.example.test", "matrix.example.test"
KEY = "Xy7secretCallKey"
LINK = f"https://{SERVER}/room/#/standup?roomId=!abc123:example.test&password={KEY}"


def account_file(tmp_path, stub=None, **changes):
    stub = stub or EcStub()
    data = {"homeserver": HOMESERVER, "user": stub.user, "password": stub.password}
    data.update(changes)
    path = tmp_path / "element-call-credentials.json"
    path.write_text(json.dumps(data))
    return str(path)


def kept_file(tmp_path):
    return str(tmp_path / "element-call-sign-out.json")


async def provider_for(tmp_path, stub=None, servers=(SERVER, HOMESERVER), fast=True, credentials=None, language="en", guest=False):
    from croom.meeting.display import TvDisplay
    stub = stub or EcStub(pollMs=100)
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    await stub.serve(display.context, "elsewhere.example.test", "posthog.example.test", "matrix.other.test")
    path = account_file(tmp_path, stub) if credentials is None else credentials
    provider = ElementCallProvider(servers, credentials_path=path, display=display, language=language, kept_path=kept_file(tmp_path),
                                   guest=guest)
    if fast:
        provider.CONFIRM_S, provider.WATCH_S, provider.LOST_READS, provider.RECONNECT_S = 1.5, 0.2, 5, 1
    await provider.initialize()
    if provider._sweep_task is not None:
        await provider._sweep_task         # the startup sweep, done before the test uses the TV
        stub.requests.clear()
    provider._test_display, provider._test_stub = display, stub
    return provider


async def join(provider, link=LINK, **how):
    return await provider.join_meeting(link, **how)


async def shutdown(provider):
    await provider.shutdown()
    await provider._test_display.stop()


async def hand(provider, script):
    """The test's hand on the stand-in's call."""
    await provider._page.evaluate(f"() => {{ window.__ec.{script}; }}")


async def until(check, seconds=5.0):
    deadline = asyncio.get_running_loop().time() + seconds
    while asyncio.get_running_loop().time() < deadline:
        if check():
            return
        await asyncio.sleep(0.05)
    assert check()


def room_loads(stub):
    return [load for load in stub.loads if load["path"].startswith("/room")]


class TestJoining:
    async def test_signs_in_with_the_room_s_account_then_joins_the_call_in_english(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            states = []
            provider.add_state_callback(states.append)
            info = await join(provider, camera_on=True, mic_on=True)
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED and states == [MeetingState.JOINING, MeetingState.CONNECTED]
            assert (info.platform, info.meeting_id) == ("element_call", "standup")
            # the key stays out of what the room keeps and shows
            assert info.meeting_url == f"https://{SERVER}/room/#/standup?roomId=!abc123:example.test" and KEY not in info.meeting_url
            # config.json first, then Element Call's own sign-in page, then the call, in English and confined to it
            assert stub.requests[0] == f"https://{SERVER}/config.json"
            assert stub.logins == [{"user": "@room-1:example.test", "right": True}]
            assert stub.pressed() == ["login", "join"]                 # both switches were on already
            assert await provider._page.evaluate("document.documentElement.lang") == "en"
            assert await provider._page.evaluate("location.hash") == (f"#/standup?roomId=!abc123:example.test&password={KEY}"
                                                                       "&lang=en&confineToRoom=true")
            assert info.is_muted is False and info.is_camera_on is True
            controls = info.controls
            assert controls["mute"] == {"available": True, "on": True}
            assert controls["camera"] == {"available": True, "on": True}
            for name in ("raise_hand", "reactions", "captions", "layout", "pin", "hide_self", "chat", "chat_send"):
                assert controls[name]["available"] is False, name
            assert controls["host"]["role"] == "participant" and controls["leave"]["available"] is True
        finally:
            await shutdown(provider)

    async def test_microphone_and_camera_off_at_join_are_turned_off_in_the_lobby(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            info = await join(provider, camera_on=False, mic_on=False)
            assert provider._test_stub.pressed() == ["login", "mic", "camera", "join"]
            assert info.is_muted is True and info.is_camera_on is False
            assert info.controls["mute"] == {"available": True, "on": False}
        finally:
            await shutdown(provider)

    async def test_analytics_are_off_before_any_page_of_element_call_runs(self, tmp_path):
        provider = await provider_for(tmp_path, EcStub(pollMs=100, analytics="posthog.example.test"))
        try:
            await join(provider)
            stub = provider._test_stub
            assert stub.loads and all(load["analytics"] == "false" for load in stub.loads)
            assert not any("posthog" in url for url in stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_page_in_another_language_whose_file_the_room_never_saw_ends_the_join_in_words(self, tmp_path):
        provider = await provider_for(tmp_path, EcStub(lang="fr", noLocale=True))
        try:
            with pytest.raises(RuntimeError, match=r"did not open in English \(fr\)"):
                await join(provider)
            assert "join" not in provider._test_stub.pressed()
        finally:
            await shutdown(provider)


class TestTheRoomsLanguage:
    """Element Call's page in the room's language (spec, decision 6): its end views are read by the keys of the language file the page
    fetches from the call server."""

    async def test_a_french_room_signs_in_and_joins_in_french(self, tmp_path):
        provider = await provider_for(tmp_path, language="fr")
        try:
            await join(provider)
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED
            assert stub.language_files[:2] == ["fr", "en"]            # already on the sign-in page, which opens with lang=fr
            assert await provider._page.evaluate("document.documentElement.lang") == "fr"
            assert (await provider._page.evaluate("location.hash")).endswith("&lang=fr&confineToRoom=true")
        finally:
            await shutdown(provider)

    async def test_a_refusal_in_french_is_read_by_its_key(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.room = "knock"
        provider = await provider_for(tmp_path, stub, language="fr")
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY)
            stub.deny()
            with pytest.raises(RuntimeError, match="^The meeting's members did not let the room in$"):
                await task
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("script, words", [
        ("remove()", "A member removed the room from the call"),
        ("reconnecting(true)", "The TV lost its connection to the Element Call call on call.example.test"),
    ])
    async def test_an_end_in_french_is_said(self, tmp_path, script, words):
        provider = await provider_for(tmp_path, language="fr")
        try:
            await join(provider)
            await hand(provider, script)
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == words
        finally:
            await shutdown(provider)

    async def test_the_call_ended_page_in_french_returns_the_room_to_idle(self, tmp_path):
        provider = await provider_for(tmp_path, language="fr")
        try:
            await join(provider)
            await hand(provider, "ended()")
            await until(lambda: provider.state == MeetingState.IDLE)
        finally:
            await shutdown(provider)

    async def test_a_language_element_call_does_not_have_is_english(self, tmp_path):
        provider = await provider_for(tmp_path, language="pt")
        try:
            await join(provider)
            assert (await provider._page.evaluate("location.hash")).endswith("&lang=en&confineToRoom=true")
            assert provider._test_stub.language_files == ["en"] * len(provider._test_stub.language_files)
        finally:
            await shutdown(provider)

    async def test_no_language_file_seen_opens_the_call_in_english(self, tmp_path):
        provider = await provider_for(tmp_path, EcStub(pollMs=100, noLocale=True), language="fr")
        try:
            await join(provider)
            assert provider.state == MeetingState.CONNECTED
            assert (await provider._page.evaluate("location.hash")).endswith("&lang=en&confineToRoom=true")
        finally:
            await shutdown(provider)

    def test_the_room_s_languages_are_element_call_s(self):
        from croom.core.config import LANGUAGES
        from croom.meeting.providers.element_call import EC_LANGUAGES
        assert set(EC_LANGUAGES) <= set(dict(LANGUAGES)) and EC_LANGUAGES["zh"] == "zh-Hans"
        assert "pt" not in EC_LANGUAGES and "ar" not in EC_LANGUAGES
        config = Config.from_dict({"room": {"language": "de"}, "meeting": {"element_call_domains": [SERVER]}})
        assert build_provider("element_call", config)._language == "de"


class TestTheRoomsAccount:
    async def test_no_account_is_said_before_the_tv_is_touched(self, tmp_path):
        provider = await provider_for(tmp_path, credentials=str(tmp_path / "none.json"))
        try:
            with pytest.raises(RuntimeError, match=f"^{NO_ACCOUNT}$"):
                await join(provider)
            assert provider._test_stub.requests == []
        finally:
            await shutdown(provider)

    async def test_a_wrong_password_is_said_and_never_repeated(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        stub = EcStub(pollMs=100)
        provider = await provider_for(tmp_path, stub, credentials=account_file(tmp_path, stub, password="not the password"))
        try:
            with pytest.raises(RuntimeError, match="^The homeserver matrix.example.test refused the room's Matrix account"):
                await join(provider)
            assert stub.logins == [{"user": "@room-1:example.test", "right": False}]
            assert provider.state == MeetingState.ERROR and not provider._page.url.startswith(f"https://{SERVER}/")
            assert "not the password" not in caplog.text and "not the password" not in provider.current_meeting.error_message
        finally:
            await shutdown(provider)

    async def test_the_password_goes_into_the_field_and_never_into_an_address_or_the_journal(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await provider.leave_meeting()
            stub = provider._test_stub
            assert not any(stub.password in url for url in stub.requests)
            assert [body for body in stub.bodies if stub.password in body] == [next(b for b in stub.bodies if '"m.login.password"' in b)]
            assert stub.password not in caplog.text and KEY not in caplog.text
            assert "standup on call.example.test" in caplog.text
        finally:
            await shutdown(provider)

    async def test_a_call_server_whose_homeserver_is_not_the_account_s_is_never_signed_in_to(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.config_homeserver = "matrix.other.test"
        provider = await provider_for(tmp_path, stub, servers=(SERVER, HOMESERVER, "matrix.other.test"))
        try:
            with pytest.raises(RuntimeError, match="signs in to matrix.other.test, and the room's account is on matrix.example.test"):
                await join(provider)
            assert stub.logins == [] and not any("/login" in url for url in stub.requests)
        finally:
            await shutdown(provider)

    async def test_a_homeserver_off_the_list_is_named(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.config_homeserver = "matrix.other.test"
        provider = await provider_for(tmp_path, stub)
        try:
            with pytest.raises(RuntimeError, match="signs in to matrix.other.test, which is not one of the room's Element Call servers: add"):
                await join(provider)
        finally:
            await shutdown(provider)


class TestTheSession:
    async def test_the_room_signs_out_and_the_storage_is_cleared_when_it_leaves(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            stub = provider._test_stub
            assert len(stub.tokens) == 1
            await provider.leave_meeting()
            assert stub.tokens == set() and stub.logouts == ["syt_stub_1"]
            assert stub.deactivated == [] and DEACTIVATE not in stub.requests      # the room's own account is never deactivated
            assert "leave" in stub.pressed()
            await provider._page.goto(f"https://{SERVER}/config.json")
            assert await provider._page.evaluate("Object.keys(localStorage).length") == 0
        finally:
            await shutdown(provider)

    async def test_the_room_signs_out_when_the_join_fails_after_signing_in(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.room = "missing"
        provider = await provider_for(tmp_path, stub)
        try:
            with pytest.raises(RuntimeError):
                await join(provider)
            assert stub.logins and stub.tokens == set() and stub.logouts == ["syt_stub_1"]
        finally:
            await shutdown(provider)

    async def test_a_session_an_earlier_meeting_left_is_ended_before_the_next_join(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            stub = provider._test_stub
            # a session as a power cut in a call leaves it: in the storage, alive on the homeserver
            stub.tokens.add("syt_left")
            page = await provider._test_display.claim()
            await provider._guard_off()
            await page.goto(f"https://{SERVER}/config.json")
            await page.evaluate("""() => localStorage.setItem("matrix-auth-store", JSON.stringify({user_id: "@room-1:example.test",
                                   device_id: "OLD", access_token: "syt_left", passwordlessUser: false}))""")
            await join(provider)
            assert "syt_left" in stub.logouts and "syt_left" not in stub.tokens
            first = room_loads(stub)[0]
            assert first["storage"] == ["matrix-auth-store", "matrix-setting-opt-in-analytics"]   # the new session only
        finally:
            await shutdown(provider)

    async def test_the_storage_is_cleared_when_the_provider_starts(self, tmp_path):
        from croom.meeting.display import TvDisplay
        stub = EcStub()
        display = TvDisplay("about:blank", headless=True)
        await display.start()
        try:
            await stub.serve(display.context)
            page = await display.claim()
            await page.goto(f"https://{SERVER}/config.json")
            await page.evaluate("() => localStorage.setItem('matrix-auth-store', '{}')")
            await page.goto("about:blank")
            provider = ElementCallProvider((SERVER, HOMESERVER), credentials_path=account_file(tmp_path, stub), display=display)
            await provider.initialize()
            await provider._sweep_task
            await page.goto(f"https://{SERVER}/config.json")
            assert await page.evaluate("Object.keys(localStorage).length") == 0
        finally:
            await display.stop()

    async def test_a_session_a_crash_left_is_signed_out_on_the_homeserver_when_the_provider_starts(self, tmp_path):
        """A power cut in a call leaves the session in the profile and alive on the homeserver: the next start ends it at the account's
        homeserver with its own token, from the call server's config.json, then clears the storage."""
        from croom.meeting.display import TvDisplay
        stub = EcStub()
        display = TvDisplay("about:blank", headless=True)
        await display.start()
        try:
            await stub.serve(display.context)
            stub.tokens.add("syt_crash")
            page = await display.claim()
            await page.goto(f"https://{SERVER}/config.json")
            await page.evaluate("""() => localStorage.setItem("matrix-auth-store", JSON.stringify({user_id: "@room-1:example.test",
                                   device_id: "OLD", access_token: "syt_crash", passwordlessUser: false}))""")
            await display.show_idle()                              # the room software starts again, its TV on the screensaver
            stub.requests.clear()
            provider = ElementCallProvider((SERVER, HOMESERVER), credentials_path=account_file(tmp_path, stub), display=display)
            await provider.initialize()
            await provider._sweep_task
            assert stub.logouts == ["syt_crash"] and "syt_crash" not in stub.tokens
            # read from the call server's config.json, as after a meeting: nothing of Element Call's page ran
            assert [url for url in stub.requests if url.startswith(f"https://{SERVER}/")] == [f"https://{SERVER}/config.json"]
            assert page.url == "about:blank"                       # the screensaver is back
            await page.goto(f"https://{SERVER}/config.json")
            assert await page.evaluate("Object.keys(localStorage).length") == 0
        finally:
            await display.stop()


LEFT = """(token) => localStorage.setItem("matrix-auth-store", JSON.stringify({user_id: "@room-1:example.test", device_id: "OLD",
                                                                              access_token: token, passwordlessUser: false}))"""
# a guest's session, as Element Call keeps one its page registered (src/auth/useInteractiveRegistration.ts): its random password beside it
LEFT_GUEST = """([user, token, password]) => localStorage.setItem("matrix-auth-store", JSON.stringify({user_id: user,
                 device_id: "GUESTOLD", access_token: token, passwordlessUser: true, tempPassword: password}))"""
GUEST, GUEST_PASSWORD = "@guestleft:example.test", "pw-leftbehind"
DEACTIVATE = "https://matrix.example.test/_matrix/client/v3/account/deactivate"
LOGOUT = "https://matrix.example.test/_matrix/client/v3/logout"


async def crashed(tmp_path, stub, token="syt_crash", guest=""):
    """A TV browser as a power cut in a call leaves it: the session in the call server's storage, alive on the homeserver, and the
    screensaver back when the room software starts again. With `guest`, the session is that guest's, as Element Call keeps it."""
    from croom.meeting.display import TvDisplay
    display = TvDisplay("about:blank", headless=True)
    await display.start()
    await stub.serve(display.context)
    page = await display.claim()
    await page.goto(f"https://{SERVER}/config.json")
    if guest:
        stub.add_guest(guest, token, GUEST_PASSWORD)
        await page.evaluate(LEFT_GUEST, [guest, token, GUEST_PASSWORD])
    else:
        stub.tokens.add(token)
        stub.owners[token] = stub.user
        await page.evaluate(LEFT, token)
    await display.show_idle()
    stub.requests.clear()
    return display, page


async def started(tmp_path, stub, display):
    provider = ElementCallProvider((SERVER, HOMESERVER), credentials_path=account_file(tmp_path, stub), display=display,
                                   kept_path=kept_file(tmp_path))
    await provider.initialize()
    await provider._sweep_task
    return provider


def kept(tmp_path):
    path = tmp_path / "element-call-sign-out.json"
    return json.loads(path.read_text())["sessions"] if path.exists() else []


async def storage_of(page, server=SERVER):
    await page.goto(f"https://{server}/config.json")
    keys = await page.evaluate("Object.keys(localStorage)")
    await page.goto("about:blank")
    return keys


class TestASessionNotSignedOut:
    """A session the room could not sign out, because a server could not be reached (task T-014): taken out of the browser's storage
    and kept in the room's data folder (mode 600) until the homeserver ends it, tried again at each start and before each join, said
    in the journal (never its token) and on the Check page."""

    async def test_the_homeserver_down_at_start_keeps_the_session_and_the_next_start_signs_it_out(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        stub = EcStub()
        display, page = await crashed(tmp_path, stub)
        try:
            stub.down = {HOMESERVER}
            await started(tmp_path, stub, display)
            assert stub.logouts == [] and "syt_crash" in stub.tokens
            sessions = kept(tmp_path)
            assert [(s["homeserver"], s["user_id"], s["device_id"], s["access_token"]) for s in sessions] == [
                (HOMESERVER, "@room-1:example.test", "OLD", "syt_crash")]
            assert sessions[0]["reason"] == "the homeserver could not be reached" and sessions[0]["since"]
            assert (tmp_path / "element-call-sign-out.json").stat().st_mode & 0o777 == 0o600
            assert await storage_of(page) == []                    # nothing left in the browser: the token is in the file
            warnings = [r.getMessage() for r in caplog.records if r.levelno == logging.WARNING]
            assert any(f"Could not sign out the Matrix session of @room-1:example.test on {HOMESERVER}" in w for w in warnings)
            assert "syt_crash" not in caplog.text
            assert page.url == "about:blank"
            # the homeserver back, the room software starts again: signed out, from the homeserver's own page, and forgotten
            stub.down = set()
            caplog.clear()
            await started(tmp_path, stub, display)
            assert stub.logouts == ["syt_crash"] and "syt_crash" not in stub.tokens
            assert f"https://{HOMESERVER}/_matrix/client/versions" in stub.requests
            assert not (tmp_path / "element-call-sign-out.json").exists()
            assert f"Signed out the Matrix session of @room-1:example.test on {HOMESERVER}" in caplog.text
            assert "syt_crash" not in caplog.text and page.url == "about:blank"
        finally:
            await display.stop()

    async def test_the_call_server_down_at_start_the_session_is_read_without_it_and_signed_out(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub)
        try:
            stub.down = {SERVER}
            await started(tmp_path, stub, display)
            assert stub.logouts == ["syt_crash"] and kept(tmp_path) == []
            assert not any(url.startswith(f"https://{SERVER}/") for url in stub.requests if url != f"https://{SERVER}/config.json")
            stub.down = set()
            assert await storage_of(page) == []
        finally:
            await display.stop()

    @pytest.mark.parametrize("down", [{SERVER}, {SERVER, HOMESERVER}])
    async def test_with_guest_join_on_the_account_s_session_is_kept_as_with_it_off_when_the_call_server_is_down(self, tmp_path, down):
        """Guest join on reads each homeserver from its config.json; with the call server down there is none, and a session of the
        room's own account is kept under the account's homeserver all the same (signed out at once when that homeserver answers)."""
        stub = EcStub()
        display, page = await crashed(tmp_path, stub)
        try:
            stub.down = down
            provider = ElementCallProvider((SERVER, HOMESERVER), credentials_path=account_file(tmp_path, stub), display=display,
                                           kept_path=kept_file(tmp_path), guest=True)
            await provider.initialize()
            await provider._sweep_task
            if HOMESERVER in down:
                assert stub.logouts == [] and [(s["homeserver"], s["user_id"]) for s in kept(tmp_path)] == [
                    (HOMESERVER, "@room-1:example.test")]
            else:
                assert stub.logouts == ["syt_crash"] and kept(tmp_path) == []
            stub.down = set()
            assert await storage_of(page) == []                    # cleared: the token is ended or in the file
        finally:
            await display.stop()

    async def test_both_down_at_start_the_session_is_signed_out_before_the_next_join(self, tmp_path):
        stub = EcStub(pollMs=100)
        display, page = await crashed(tmp_path, stub)
        provider = None
        try:
            stub.down = {SERVER, HOMESERVER}
            provider = await started(tmp_path, stub, display)
            assert stub.logouts == [] and [s["access_token"] for s in kept(tmp_path)] == ["syt_crash"]
            assert kept(tmp_path)[0]["reason"] == "the homeserver could not be reached"   # the latest try's reason
            stub.down = set()
            stub.requests.clear()
            await join(provider)
            assert stub.logouts == ["syt_crash"] and kept(tmp_path) == []
            logout = stub.requests.index(f"https://{HOMESERVER}/_matrix/client/v3/logout")
            assert logout < stub.requests.index(f"https://{HOMESERVER}/_matrix/client/v3/login")
        finally:
            if provider is not None:
                await provider.shutdown()
            await display.stop()

    async def test_a_homeserver_that_refuses_the_sign_out_keeps_the_session(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub)
        try:
            stub.logout_status = 502
            await started(tmp_path, stub, display)
            assert [(s["access_token"], s["reason"]) for s in kept(tmp_path)] == [("syt_crash", "the homeserver answered 502")]
            # tried again at the next start, still refused: kept once, not twice
            await started(tmp_path, stub, display)
            assert [s["access_token"] for s in kept(tmp_path)] == ["syt_crash"]
        finally:
            await display.stop()

    async def test_the_homeserver_down_when_the_room_leaves_keeps_the_session_for_the_next_join(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        provider = await provider_for(tmp_path)
        try:
            stub = provider._test_stub
            await join(provider)
            stub.down = {HOMESERVER}
            await provider.leave_meeting()
            assert stub.logouts == [] and [s["access_token"] for s in kept(tmp_path)] == ["syt_stub_1"]
            assert await storage_of(provider._page) == []
            assert "syt_stub_1" not in caplog.text
            stub.down = set()
            await join(provider)
            assert stub.logouts == ["syt_stub_1"] and kept(tmp_path) == [] and stub.tokens == {"syt_stub_2"}
        finally:
            await shutdown(provider)

    async def test_a_homeserver_that_never_answers_holds_the_join_one_wait_and_every_session_stays_kept(self, tmp_path, monkeypatch):
        monkeypatch.setattr(ElementCallProvider, "PAGE_CALL_TIMEOUT_S", 2)
        from croom.meeting import element_call_kept
        element_call_kept.write(kept_file(tmp_path), [
            element_call_kept.entry(HOMESERVER, {"user_id": "@room-1:example.test", "device_id": f"D{n}", "access_token": f"syt_k{n}"},
                                    "the homeserver could not be reached") for n in range(5)])
        stub = EcStub(pollMs=100)
        stub.logout_hangs = True
        provider = await provider_for(tmp_path, stub)     # its start sweep waits once too
        try:
            stub.requests.clear()
            loop = asyncio.get_running_loop()
            began = loop.time()
            await join(provider)
            took = loop.time() - began
            assert provider.state == MeetingState.CONNECTED
            # one sign-out asked, one wait, then the join went on (without the bound: five waits of 2 s before the sign-in)
            assert stub.requests.count(f"https://{HOMESERVER}/_matrix/client/v3/logout") == 1
            assert took < 2 * provider.PAGE_CALL_TIMEOUT_S + 3
            sessions = kept(tmp_path)
            assert sorted(s["access_token"] for s in sessions) == [f"syt_k{n}" for n in range(5)]
            # the first was asked (at the start, and again at the join) and did not answer; the others were not asked
            assert [s["reason"] for s in sessions] == ["the homeserver did not answer"] + ["the homeserver could not be reached"] * 4
        finally:
            stub.logout_hangs = False
            await shutdown(provider)

    async def test_the_storage_is_cleared_at_start_even_when_the_screensaver_cannot_be_given_back(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        stub = EcStub()
        display, page = await crashed(tmp_path, stub)
        try:
            async def broken():
                raise RuntimeError("the screensaver's page did not load")
            display.show_idle = broken
            await started(tmp_path, stub, display)
            assert stub.logouts == ["syt_crash"] and kept(tmp_path) == []
            assert ("Could not give the TV its screensaver back after the Element Call sign-out: the screensaver's page did not load"
                    in caplog.text)
            assert await storage_of(page) == []
        finally:
            await display.stop()

    async def test_a_session_kept_for_a_homeserver_no_longer_listed_is_left_alone(self, tmp_path):
        from croom.meeting import element_call_kept
        element_call_kept.write(kept_file(tmp_path), [element_call_kept.entry("matrix.gone.test", {"user_id": "@room:gone.test",
                                                                                                   "access_token": "syt_gone"}, "x")])
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            assert provider.state == MeetingState.CONNECTED
            assert not any("matrix.gone.test" in url for url in provider._test_stub.requests)
            assert [s["access_token"] for s in kept(tmp_path)] == ["syt_gone"]
        finally:
            await shutdown(provider)


class TestOnlyTheListedServers:
    async def test_a_link_to_another_host_is_never_opened(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            with pytest.raises(ValueError, match=NOT_AN_EC_LINK):
                await join(provider, "https://elsewhere.example.test/room/#/standup")
            assert provider._test_stub.requests == []
        finally:
            await shutdown(provider)

    async def test_the_call_sent_off_the_list_ends_and_the_page_is_never_loaded(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await hand(provider, "goTo('https://elsewhere.example.test/phish')")
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == ("Element Call went on to elsewhere.example.test, which is not one of the "
                                                              "room's Element Call servers: add it in Settings, Meetings")
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
            assert provider._test_stub.tokens == set()
        finally:
            await shutdown(provider)

    async def test_a_websocket_to_a_media_server_off_the_list_ends_the_call(self, tmp_path):
        # the page opens it as it comes into the call: the join ends on it, naming the host
        provider = await provider_for(tmp_path, EcStub(pollMs=100, socketTo="wss://rtc.other.test/livekit/sfu/rtc"))
        try:
            with pytest.raises(RuntimeError, match="^Element Call went on to rtc.other.test, which is not one of the room's Element Call"):
                await join(provider)
            assert provider.state == MeetingState.ERROR and provider._test_stub.tokens == set()
        finally:
            await shutdown(provider)

    async def test_a_matrix_request_off_the_list_ends_the_call(self, tmp_path):
        provider = await provider_for(tmp_path, EcStub(pollMs=100, fetchTo="https://elsewhere.example.test/livekit/jwt/sfu/get"))
        try:
            with pytest.raises(RuntimeError, match="^Element Call went on to elsewhere.example.test, which is not one of the room's"):
                await join(provider)
            assert not any("elsewhere" in url for url in provider._test_stub.requests)
        finally:
            await shutdown(provider)

    async def test_an_analytics_request_off_the_list_is_refused_and_the_call_goes_on(self, tmp_path, caplog):
        caplog.set_level(logging.INFO)
        provider = await provider_for(tmp_path, EcStub(pollMs=100, fetchTo="https://posthog.example.test/capture"))
        try:
            await join(provider)
            await asyncio.sleep(0.6)
            assert provider.state == MeetingState.CONNECTED
            assert not any("posthog" in url for url in provider._test_stub.requests)
            assert "Refused Element Call's requests to posthog.example.test" in caplog.text
        finally:
            await shutdown(provider)

    async def test_the_guard_and_the_listener_come_off_when_the_call_is_over(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider._guarded is None and provider._listening is None
        finally:
            await shutdown(provider)


class TestWaiting:
    async def test_a_room_that_asks_to_knock_is_the_lobby_until_a_member_lets_the_room_in(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.room = "knock"
        provider = await provider_for(tmp_path, stub)
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            assert provider.current_meeting.waiting == "host"
            stub.admit()
            await task
            assert provider.state == MeetingState.CONNECTED and provider.current_meeting.waiting == ""
            assert stub.pressed() == ["login", "join", "join"]          # Request to join call, then Join call
        finally:
            await shutdown(provider)

    async def test_a_refusal_is_said_and_the_tv_goes_back_to_its_screensaver(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.room = "knock"
        provider = await provider_for(tmp_path, stub)
        try:
            task = asyncio.create_task(join(provider))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 10)
            stub.deny()
            with pytest.raises(RuntimeError, match="^The meeting's members did not let the room in$"):
                await task
            assert provider.state == MeetingState.ERROR and provider.current_meeting.waiting == ""
            assert not provider._page.url.startswith(f"https://{SERVER}/") and stub.tokens == set()
        finally:
            await shutdown(provider)

    async def test_nobody_letting_the_room_in_ends_the_wait(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.room = "knock"
        provider = await provider_for(tmp_path, stub)
        provider.LOBBY_TIMEOUT_S = 1
        try:
            with pytest.raises(RuntimeError, match="^Nobody let the room in within 0 minutes$"):
                await join(provider)
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("room, words", [
        ("private", "The call's Matrix room is private: invite the room's account to it"),
        ("missing", "There is no such call on call.example.test: check the link"),
        ("banned", "The room's account is banned from the call's Matrix room"),
        ("refused", "Element Call on call.example.test could not open the call (Something went wrong): check the link, and that the "
                    "call's Matrix room lets the room's account in (invited, and not banned)"),
    ])
    async def test_a_call_the_room_cannot_get_into_is_said(self, tmp_path, room, words):
        stub = EcStub(pollMs=100)
        stub.room = room
        provider = await provider_for(tmp_path, stub)
        try:
            with pytest.raises(RuntimeError) as raised:
                await join(provider)
            assert str(raised.value) == words
        finally:
            await shutdown(provider)


class TestTheControls:
    async def test_mute_and_unmute_press_the_page_s_switch_and_answer_what_it_shows(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            controls = await provider.control("mute")
            assert controls["mute"]["on"] is False and provider.current_meeting.is_muted is True
            controls = await provider.control("mute")
            assert controls["mute"]["on"] is True
            assert provider._test_stub.pressed().count("mic") == 2
        finally:
            await shutdown(provider)

    async def test_the_camera_goes_off_and_on(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            assert (await provider.control("camera"))["camera"]["on"] is False
            assert (await provider.control("camera"))["camera"]["on"] is True
        finally:
            await shutdown(provider)

    async def test_a_press_the_page_ignores_is_a_refusal_in_words(self, tmp_path):
        provider = await provider_for(tmp_path, EcStub(pollMs=100, ignore=["mic"]))
        try:
            await join(provider)
            with pytest.raises(MeetingControlError, match="^Element Call did not mute the microphone$"):
                await provider.control("mute")
            assert provider.current_meeting.is_muted is False
        finally:
            await shutdown(provider)

    async def test_a_busy_microphone_reaches_the_table(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await hand(provider, "lockMic()")
            await until(lambda: provider.current_meeting.controls["mute"]["available"] is False)
            assert provider.current_meeting.is_muted is True
        finally:
            await shutdown(provider)

    async def test_what_the_page_cannot_do_is_refused(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            for name in ("raise_hand", "host.mute_all", "chat.send"):
                with pytest.raises(MeetingControlError, match="Not available in an Element Call call"):
                    await provider.control(name)
        finally:
            await shutdown(provider)


class TestTheEnd:
    async def test_leave_presses_end_call_and_gives_the_tv_back(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await provider.leave_meeting()
            assert provider.state == MeetingState.IDLE and provider.current_meeting is None
            assert "leave" in provider._test_stub.pressed()
            assert not provider._page.url.startswith(f"https://{SERVER}/")
        finally:
            await shutdown(provider)

    async def test_the_call_ended_page_returns_the_room_to_idle(self, tmp_path):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await hand(provider, "ended()")
            await until(lambda: provider.state == MeetingState.IDLE)
            assert provider._test_stub.tokens == set()
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("script, words", [
        ("remove()", "A member removed the room from the call"),
        ("ban()", "The room's account is banned from the call's Matrix room"),
        ("lose()", "The TV lost its connection to the Element Call call on call.example.test"),
        ("reconnecting(true)", "The TV lost its connection to the Element Call call on call.example.test"),
    ])
    async def test_an_end_the_room_did_not_choose_is_said(self, tmp_path, script, words):
        provider = await provider_for(tmp_path)
        try:
            await join(provider)
            await hand(provider, script)
            await until(lambda: provider.state == MeetingState.ERROR)
            assert provider.current_meeting.error_message == words
            assert provider._test_stub.tokens == set()
        finally:
            await shutdown(provider)

    async def test_a_short_reconnection_is_not_an_end(self, tmp_path):
        provider = await provider_for(tmp_path)
        provider.RECONNECT_S = 30
        try:
            await join(provider)
            await hand(provider, "reconnecting(true)")
            await asyncio.sleep(0.6)
            await hand(provider, "reconnecting(false)")
            await asyncio.sleep(0.4)
            assert provider.state == MeetingState.CONNECTED
        finally:
            await shutdown(provider)


SSLA = "https://legal.example.test/ssla.pdf"


def no_account(tmp_path):
    return str(tmp_path / "none.json")


class TestAsAGuest:
    """Way (a) (spec 2026-12-08 Element Call, section 12): with Element Call guest join on, a call server whose homeserver is not the
    room account's (or a room with no account) is joined as a guest the page registers, under the room's name, once a person accepted
    the server's licence agreement at the table."""

    async def test_the_first_join_stops_at_the_licence_agreement_and_registers_nothing(self, tmp_path):
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True)
        try:
            stub = provider._test_stub
            with pytest.raises(AgreementNeeded) as raised:
                await join(provider, display_name="Room 1")
            assert raised.value.address == SSLA
            assert str(raised.value) == (f"Element Call on {SERVER} lets a guest in under its Software and Services License Agreement, "
                                         f"{SSLA}: joining as a guest accepts it")
            assert provider.state == MeetingState.ERROR and provider.current_meeting.agreement == SSLA
            assert stub.registered == [] and stub.logins == []
            # only its config.json, read and sent back to the screensaver: no page of Element Call ran
            assert {url for url in stub.requests if url.startswith(f"https://{SERVER}/")} == {f"https://{SERVER}/config.json"}
            assert not provider._page.url.startswith(f"https://{SERVER}/")      # the screensaver is back
        finally:
            await shutdown(provider)

    async def test_accepted_the_page_registers_the_room_under_its_name_and_joins(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True)
        try:
            stub = provider._test_stub
            info = await join(provider, display_name="Room 1", agreement=SSLA)
            assert provider.state == MeetingState.CONNECTED and info.agreement == ""
            assert len(stub.registered) == 1 and stub.display_names == ["Room 1"] and stub.logins == []
            assert stub.pressed() == ["join"]                           # no sign-in page, no Join as guest form
            assert not any("/login" in url for url in stub.requests)
            assert await provider._page.evaluate("location.hash") == (f"#/standup?roomId=!abc123:example.test&password={KEY}"
                                                                       "&lang=en&confineToRoom=true&displayName=Room%201")
            assert "Joined Element Call on call.example.test as a guest" in caplog.text
            # the guest's session ends with the meeting, as the room account's does, and nothing of it stays in the browser
            await provider.leave_meeting()
            assert stub.deactivated == [{"user": stub.registered[0], "erase": False}] and stub.tokens == set()
            assert await storage_of(provider._page) == []
            assert "syt_guest_1" not in caplog.text and "pw-" not in caplog.text and KEY not in caplog.text
        finally:
            await shutdown(provider)

    async def test_an_agreement_changed_since_it_was_shown_is_asked_again(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.ssla = None                                                 # none named: Element Call's own
        provider = await provider_for(tmp_path, stub, credentials=no_account(tmp_path), guest=True)
        try:
            with pytest.raises(AgreementNeeded) as raised:
                await join(provider, agreement=SSLA)
            assert raised.value.address == DEFAULT_SSLA
            assert DEFAULT_SSLA == "https://static.element.io/legal/element-software-and-services-license-agreement-uk-1.pdf"
            assert stub.registered == []
        finally:
            await shutdown(provider)

    async def test_an_account_on_the_call_server_s_homeserver_wins_over_the_guest(self, tmp_path):
        provider = await provider_for(tmp_path, guest=True)
        try:
            await join(provider)                                         # no agreement: the room is its own account here
            stub = provider._test_stub
            assert provider.state == MeetingState.CONNECTED
            assert stub.logins == [{"user": "@room-1:example.test", "right": True}] and stub.registered == []
        finally:
            await shutdown(provider)

    async def test_an_account_on_another_homeserver_joins_as_a_guest(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.homeserver = stub.config_homeserver = "matrix.other.test"          # the account file names matrix.example.test
        provider = await provider_for(tmp_path, stub, servers=(SERVER, HOMESERVER, "matrix.other.test"), guest=True)
        try:
            await join(provider, agreement=SSLA)
            assert provider.state == MeetingState.CONNECTED and stub.logins == [] and len(stub.registered) == 1
        finally:
            await shutdown(provider)

    async def test_a_refused_account_never_turns_into_a_guest_join(self, tmp_path):
        stub = EcStub(pollMs=100)
        provider = await provider_for(tmp_path, stub, credentials=account_file(tmp_path, stub, password="not the password"), guest=True)
        try:
            with pytest.raises(RuntimeError, match="^The homeserver matrix.example.test refused the room's Matrix account"):
                await join(provider, agreement=SSLA)
            assert stub.registered == []
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("registration, words", [
        ("off", "The homeserver matrix.example.test does not let guests register: turn on its registration, or give the room its own "
                "Matrix account in Settings, Meetings"),
        ("captcha", "The homeserver matrix.example.test asks a guest for a captcha, which the room cannot give: open its registration "
                    "to guests without one, or give the room its own Matrix account in Settings, Meetings"),
        ("token", "The homeserver matrix.example.test asks a guest for a registration token, which the room cannot give: open its "
                  "registration to guests without one, or give the room its own Matrix account in Settings, Meetings"),
        ("email", "The homeserver matrix.example.test asks a guest for an email address, which the room cannot give: open its "
                  "registration to guests without one, or give the room its own Matrix account in Settings, Meetings"),
    ])
    async def test_a_homeserver_that_does_not_register_the_guest_is_said(self, tmp_path, registration, words):
        stub = EcStub(pollMs=100)
        stub.registration = registration
        provider = await provider_for(tmp_path, stub, credentials=no_account(tmp_path), guest=True)
        try:
            with pytest.raises(RuntimeError) as raised:
                await join(provider, agreement=SSLA)
            assert str(raised.value) == words
            assert provider.state == MeetingState.ERROR and not provider._page.url.startswith(f"https://{SERVER}/")
            assert "joincall" not in " ".join(stub.pressed())          # the Join as guest form is never filled
        finally:
            await shutdown(provider)

    async def test_a_registration_that_never_ends_is_said_after_its_wait(self, tmp_path):
        stub = EcStub(pollMs=100)
        stub.registration = "hangs"
        provider = await provider_for(tmp_path, stub, credentials=no_account(tmp_path), guest=True)
        provider.SIGN_IN_TIMEOUT_S = 1
        try:
            with pytest.raises(RuntimeError, match=f"^Element Call on {SERVER} did not register the room as a guest within 1 seconds$"):
                await join(provider, agreement=SSLA)
        finally:
            await shutdown(provider)

    @pytest.mark.parametrize("room, words", [
        ("private", "The call's Matrix room is private: Element Call lets only invited people in"),
        ("refused", "Element Call on call.example.test could not open the call (Something went wrong): check the link, and that the "
                    "call's Matrix room lets guests in (public, or asking to knock)"),
    ])
    async def test_a_call_a_guest_cannot_get_into_is_said_as_a_guest_s(self, tmp_path, room, words):
        stub = EcStub(pollMs=100)
        stub.room = room
        provider = await provider_for(tmp_path, stub, credentials=no_account(tmp_path), guest=True)
        try:
            with pytest.raises(RuntimeError) as raised:
                await join(provider, agreement=SSLA)
            assert str(raised.value) == words
            assert stub.tokens == set()                                  # the guest signed out all the same
            assert stub.deactivated == [{"user": stub.registered[0], "erase": False}]     # and its account deactivated
        finally:
            await shutdown(provider)

    async def test_a_french_room_s_guest_joins_in_french(self, tmp_path):
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True, language="fr")
        try:
            await join(provider, agreement=SSLA)
            assert provider.state == MeetingState.CONNECTED
            assert await provider._page.evaluate("document.documentElement.lang") == "fr"
            assert "fr" in provider._test_stub.language_files
        finally:
            await shutdown(provider)

    async def test_a_guest_session_the_homeserver_did_not_end_is_kept_and_signed_out_at_the_next_join(self, tmp_path):
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True)
        try:
            stub = provider._test_stub
            await join(provider, agreement=SSLA)
            stub.down = {HOMESERVER}
            await provider.leave_meeting()
            assert [(s["homeserver"], s["access_token"]) for s in kept(tmp_path)] == [(HOMESERVER, "syt_guest_1")]
            stub.down = set()
            await join(provider, agreement=SSLA)
            assert [one["user"] for one in stub.deactivated] == [stub.registered[0]]
            assert kept(tmp_path) == [] and stub.tokens == {"syt_guest_2"}
        finally:
            await shutdown(provider)

    async def test_a_guest_session_a_crash_left_is_ended_at_the_homeserver_config_json_names(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub, token="syt_guest_left", guest=GUEST)
        try:
            provider = ElementCallProvider((SERVER, HOMESERVER), credentials_path=no_account(tmp_path), display=display,
                                           kept_path=kept_file(tmp_path), guest=True)
            await provider.initialize()
            await provider._sweep_task
            assert stub.deactivated == [{"user": GUEST, "erase": False}] and "syt_guest_left" not in stub.tokens
            assert await storage_of(page) == []
        finally:
            await display.stop()

    async def test_with_guest_join_off_a_room_without_an_account_is_told_so_before_the_tv_is_touched(self, tmp_path):
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path))
        try:
            with pytest.raises(RuntimeError, match=f"^{NO_ACCOUNT}$"):
                await join(provider, agreement=SSLA)
            assert provider._test_stub.requests == []
        finally:
            await shutdown(provider)


def deactivations(stub):
    """The bodies of the deactivations the homeserver received."""
    return [json.loads(body) for body in stub.bodies if '"erase"' in body]


class TestTheGuestAccountDeactivated:
    """A guest's account does not stay on the homeserver (spec 2026-12-08 Element Call, section 13): deactivated with the guest's own
    session and its random password, `erase` false, before the sign-out and the storage's clearing, each time the room ends a guest's
    session; kept with its password when the homeserver cannot be reached, and deactivated at the next start or join."""

    async def test_after_the_meeting_the_account_is_deactivated_then_signed_out_then_the_storage_cleared(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True)
        try:
            stub = provider._test_stub
            await join(provider, display_name="Room 1", agreement=SSLA)
            user = stub.registered[0]
            stub.requests.clear()
            await provider.leave_meeting()
            assert stub.deactivated == [{"user": user, "erase": False}] and stub.tokens == set()
            # as Element Call's own page authenticates as its guest: m.login.password, an m.id.user identifier, the random password
            body = deactivations(stub)[0]
            assert body["auth"]["type"] == "m.login.password" and body["auth"]["identifier"] == {"type": "m.id.user", "user": user}
            assert body["auth"]["password"] == stub.passwords[user] and body["erase"] is False
            assert stub.requests.index(DEACTIVATE) < stub.requests.index(LOGOUT)    # the sign-out still sent, after
            assert await storage_of(provider._page) == [] and kept(tmp_path) == []
            assert f"Deactivated the guest account {user} on {HOMESERVER}" in caplog.text
            assert stub.passwords[user] not in caplog.text and "syt_guest_1" not in caplog.text
        finally:
            await shutdown(provider)

    async def test_a_session_of_the_room_s_own_account_is_never_deactivated_whatever_the_storage_says(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub, token="syt_own", guest=stub.user)   # marked as a guest's, but the account's user
        try:
            await started(tmp_path, stub, display)
            assert stub.deactivated == [] and DEACTIVATE not in stub.requests and stub.logouts == ["syt_own"]
            assert await storage_of(page) == []
        finally:
            await display.stop()

    async def test_the_room_s_own_account_is_known_whatever_case_its_key_file_writes_it_in(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub, token="syt_own", guest=stub.user)   # marked as a guest's, the account's user
        try:
            provider = ElementCallProvider((SERVER, HOMESERVER), credentials_path=account_file(tmp_path, stub, user="@Room-1:Example.test"),
                                           display=display, kept_path=kept_file(tmp_path))
            await provider.initialize()
            await provider._sweep_task
            assert stub.deactivated == [] and DEACTIVATE not in stub.requests
            # and kept without the password when its homeserver cannot be reached
            provider._keep(HOMESERVER, {"user_id": stub.user, "access_token": "syt_own2", "password": "pw-x"}, "x")
            assert [s["password"] for s in kept(tmp_path)] == [""]
        finally:
            await display.stop()

    async def test_a_guest_session_a_crash_left_is_deactivated_at_start_with_guest_join_off_too(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub, token="syt_guest_left", guest=GUEST)
        try:
            await started(tmp_path, stub, display)                       # guest join off, the room's account on the same homeserver
            assert stub.deactivated == [{"user": GUEST, "erase": False}] and kept(tmp_path) == []
            assert await storage_of(page) == []
        finally:
            await display.stop()

    async def test_the_homeserver_down_when_the_guest_leaves_keeps_it_with_its_password_and_the_next_join_deactivates_it(
            self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True)
        try:
            stub = provider._test_stub
            await join(provider, agreement=SSLA)
            user = stub.registered[0]
            stub.down = {HOMESERVER}
            await provider.leave_meeting()
            sessions = kept(tmp_path)
            assert [(s["homeserver"], s["user_id"], s["access_token"], s["password"]) for s in sessions] == [
                (HOMESERVER, user, "syt_guest_1", stub.passwords[user])]
            assert (tmp_path / "element-call-sign-out.json").stat().st_mode & 0o777 == 0o600
            assert stub.passwords[user] not in caplog.text and await storage_of(provider._page) == []
            stub.down = set()
            stub.requests.clear()
            await join(provider, agreement=SSLA)
            assert stub.deactivated == [{"user": user, "erase": False}] and kept(tmp_path) == []
            assert stub.requests.index(DEACTIVATE) < next(i for i, url in enumerate(stub.requests) if url.endswith("/register"))
            assert stub.tokens == {"syt_guest_2"} and provider.state == MeetingState.CONNECTED
            assert stub.passwords[user] not in caplog.text
        finally:
            await shutdown(provider)

    async def test_a_homeserver_that_answers_502_keeps_it_unsigned_out_and_the_next_start_deactivates_it(self, tmp_path):
        stub = EcStub()
        display, page = await crashed(tmp_path, stub, token="syt_guest_left", guest=GUEST)
        try:
            stub.deactivate_status = 502
            await started(tmp_path, stub, display)
            assert [(s["access_token"], s["password"], s["reason"]) for s in kept(tmp_path)] == [
                ("syt_guest_left", GUEST_PASSWORD, "the homeserver answered 502")]
            assert LOGOUT not in stub.requests and "syt_guest_left" in stub.tokens      # nothing signed out: the token deactivates it
            assert await storage_of(page) == []
            stub.deactivate_status = None
            await started(tmp_path, stub, display)
            assert stub.deactivated == [{"user": GUEST, "erase": False}] and kept(tmp_path) == []
        finally:
            await display.stop()

    async def test_a_homeserver_that_refuses_to_deactivate_signs_the_guest_out_and_keeps_nothing(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        provider = await provider_for(tmp_path, credentials=no_account(tmp_path), guest=True)
        try:
            stub = provider._test_stub
            await join(provider, agreement=SSLA)
            user = stub.registered[0]
            stub.deactivate_status = 403
            await provider.leave_meeting()
            assert stub.deactivated == [] and stub.logouts == ["syt_guest_1"] and kept(tmp_path) == []
            assert (f"The homeserver {HOMESERVER} refused to deactivate the guest account {user} (it answered 403): it stays on the "
                    "homeserver, signed out, and its administrator can deactivate it") in caplog.text
        finally:
            await shutdown(provider)

    async def test_a_session_already_ended_cannot_deactivate_its_account_and_says_so(self, tmp_path, caplog):
        caplog.set_level(logging.DEBUG)
        stub = EcStub()
        display, page = await crashed(tmp_path, stub, token="syt_guest_left", guest=GUEST)
        try:
            stub.tokens.discard("syt_guest_left")                        # signed out by the homeserver's administrator
            await started(tmp_path, stub, display)
            assert stub.deactivated == [] and kept(tmp_path) == [] and await storage_of(page) == []
            assert (f"The session of the guest account {GUEST} on {HOMESERVER} had already ended, so the room could not deactivate "
                    "the account: it may stay on the homeserver, and its administrator can deactivate it") in caplog.text
        finally:
            await display.stop()

    async def test_a_guest_session_kept_before_passwords_were_kept_is_only_signed_out(self, tmp_path):
        from croom.meeting import element_call_kept
        stub = EcStub()
        stub.add_guest(GUEST, "syt_old_guest", GUEST_PASSWORD)
        element_call_kept.write(kept_file(tmp_path), [element_call_kept.entry(HOMESERVER, {"user_id": GUEST, "access_token": "syt_old_guest"},
                                                                              "the homeserver could not be reached")])
        display, page = await crashed(tmp_path, stub)
        try:
            await started(tmp_path, stub, display)
            assert "syt_old_guest" in stub.logouts and stub.deactivated == [] and kept(tmp_path) == []
        finally:
            await display.stop()

    async def test_a_deactivation_that_never_answers_holds_the_join_one_wait_and_every_guest_stays_kept(self, tmp_path, monkeypatch):
        monkeypatch.setattr(ElementCallProvider, "PAGE_CALL_TIMEOUT_S", 2)
        from croom.meeting import element_call_kept
        stub = EcStub(pollMs=100)
        for n in range(3):
            stub.add_guest(f"@g{n}:example.test", f"syt_g{n}", f"pw-{n}")
        element_call_kept.write(kept_file(tmp_path), [
            element_call_kept.entry(HOMESERVER, {"user_id": f"@g{n}:example.test", "access_token": f"syt_g{n}", "password": f"pw-{n}"},
                                    "the homeserver could not be reached") for n in range(3)])
        stub.deactivate_hangs = True
        provider = await provider_for(tmp_path, stub)
        try:
            stub.requests.clear()
            loop = asyncio.get_running_loop()
            began = loop.time()
            await join(provider)
            assert provider.state == MeetingState.CONNECTED
            assert stub.requests.count(DEACTIVATE) == 1 and LOGOUT not in stub.requests
            assert loop.time() - began < 2 * provider.PAGE_CALL_TIMEOUT_S + 3
            sessions = kept(tmp_path)
            assert [(s["access_token"], s["password"]) for s in sessions] == [(f"syt_g{n}", f"pw-{n}") for n in range(3)]
            assert [s["reason"] for s in sessions] == ["the homeserver did not answer"] + ["the homeserver could not be reached"] * 2
        finally:
            stub.deactivate_hangs = False
            await shutdown(provider)


class TestBuiltFromTheConfig:
    def test_the_provider_takes_the_room_s_list_and_key_file(self):
        config = Config.from_dict({"meeting": {"platforms": ["element_call"], "element_call_domains": ["CALL.example.test", HOMESERVER],
                                               "element_call_credentials_path": "/etc/croom/element-call-credentials.json"}})
        provider = build_provider("element_call", config)
        assert isinstance(provider, ElementCallProvider)
        assert provider.servers == [SERVER, HOMESERVER] and provider.display_name == "Element Call"
        assert provider._credentials_path == "/etc/croom/element-call-credentials.json"
        assert provider.can_handle_url(LINK) and provider.extract_meeting_id(LINK) == "standup"
        assert not provider.can_handle_url("https://call.example.org/room/#/standup")
        assert provider._guest is False

    def test_guest_join_is_the_room_s_setting(self):
        config = Config.from_dict({"meeting": {"element_call_domains": [SERVER], "element_call_guest": True}})
        assert build_provider("element_call", config)._guest is True

    def test_no_server_named_is_said_once(self, caplog):
        config = Config.from_dict({"meeting": {"platforms": ["element_call"]}})
        build_provider("element_call", config)
        assert "names no server" in caplog.text


def test_an_error_without_words_is_said_by_its_kind():
    """A timeout has no message: the journal line names its kind rather than failing the join (found against the real stack)."""
    assert first_line(asyncio.TimeoutError()) == "TimeoutError"
    assert first_line(RuntimeError("one\ntwo")) == "one" and len(first_line(RuntimeError("x" * 300))) == 120
