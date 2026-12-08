"""
Real joins: the room's La Suite Meet provider against a throwaway La Suite Meet 1.39.0 (spec 2026-12-08 La Suite Meet, section 8).

Not a test of the suite, and nothing the room runs. `up.sh up` starts La Suite Meet's published backend and frontend, LiveKit,
PostgreSQL, Redis and Keycloak behind nginx on the loopback address (https://meet.test:17443, a certificate authority made for the run).
This script signs a person who runs meetings (the host, Keycloak's one account) in through the identity provider in a browser of their
own, makes the meetings with La Suite Meet's own API as that person, and has them join, admit, refuse, remove and delete with the same
API, the one La Suite Meet's page uses. It drives the real provider, the real TV display and La Suite Meet's real page in Chromium with
a made-up camera and microphone, and prints what happened, one line a step, with what the room read on the page at each change and
what LiveKit itself says of the room's tracks.

    CROOM_LSM_DIR=<folder> sh experiments/lasuite-meet/up.sh up
    CROOM_LSM_DIR=<folder> PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/lasuite-meet/real_join.py
    CROOM_LSM_DIR=<folder> sh experiments/lasuite-meet/up.sh down

Chromium runs with a window, on the X display it is given (xvfb-run makes a virtual one): headless Chromium on the development machine
never answers a page that asks for the camera or the microphone (enumerateDevices, getUserMedia, made-up devices or not), and La Suite
Meet's page asks for them before it draws its join screen. The four names are not in any DNS: Chromium is told they are the loopback
address. It never prints the host's password or any key.

What it cannot show: a real camera, a real microphone, a TV, sound between two machines, a Raspberry Pi's browser, a server on the
internet behind a real certificate, ProConnect, a TURN server.
"""

import asyncio
import json
import os
import random
import string
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.async_api import async_playwright

from croom.meeting.display import TvDisplay
from croom.meeting.providers.base import MeetingState
from croom.meeting.providers.lasuite_meet import LaSuiteMeetProvider

SERVER = "meet.test:17443"
BASE = f"https://{SERVER}"
HERE = Path(__file__).resolve().parent
FOLDER = Path(os.environ.get("CROOM_LSM_DIR") or Path(tempfile.gettempdir()) / "croom-lasuite-meet-experiment")
NAMES = "MAP meet.test 127.0.0.1, MAP livekit.test 127.0.0.1, MAP elsewhere.test 127.0.0.1, MAP auth.test 127.0.0.1"
# The run's certificate authority is not one Chromium knows; the browser is told to take the run's certificate as it is
EXTRA_ARGS = [f"--host-resolver-rules={NAMES}", "--ignore-certificate-errors", "--use-fake-device-for-media-stream",
              "--use-fake-ui-for-media-stream"]
HEADLESS = os.environ.get("CROOM_LSM_HEADLESS") == "1"
ROOM_NAME = "Croom experiment room"
SHOWN = ("path", "lang", "joinScreen", "mic", "camera", "hand", "inCall", "feedback", "reason")
MICROPHONE, CAMERA = 2, 1   # LiveKit's TrackSource numbers

results = []


def code(tag):
    """A meeting code in La Suite Meet's form, new at each run: the three letters given, then random ones."""
    return f"{tag}-{''.join(random.choices(string.ascii_lowercase, k=4))}-{''.join(random.choices(string.ascii_lowercase, k=3))}"


def say(step, ok, detail=""):
    results.append((step, bool(ok)))
    print(f"{'ok  ' if ok else 'FAIL'}  {step}{': ' + str(detail) if detail != '' else ''}", flush=True)


class ExperimentDisplay(TvDisplay):
    BASE_ARGS = TvDisplay.BASE_ARGS + EXTRA_ARGS


class NoMediaDisplay(TvDisplay):
    """A TV whose browser cannot reach LiveKit (livekit.test is sent to 127.0.0.2, where nothing listens), while the server can."""
    BASE_ARGS = TvDisplay.BASE_ARGS + [arg.replace("MAP livekit.test 127.0.0.1", "MAP livekit.test 127.0.0.2") for arg in EXTRA_ARGS]


def up(*args, timeout=300):
    env = dict(os.environ, CROOM_LSM_DIR=str(FOLDER))
    return subprocess.run(["sh", str(HERE / "up.sh"), *args], capture_output=True, text=True, timeout=timeout, env=env)


def manage(code):
    """Python in the backend's Django shell (up.sh manage): its last line of output, read as JSON."""
    done = up("manage", code, timeout=120)
    lines = [line for line in done.stdout.splitlines() if line.strip()]
    try:
        return json.loads(lines[-1])
    except (IndexError, ValueError):
        return {"error": (done.stderr.strip().splitlines() or ["no output"])[-1][:200]}


def in_livekit(code):
    """Who LiveKit has in the meeting's room, and the state of each one's tracks, as LiveKit's own API says."""
    return manage(f"""
import asyncio, json
from core import utils
from core.models import Room
from livekit.api import ListParticipantsRequest
room = Room.objects.filter(slug={code!r}).first()
async def go():
    lk = utils.create_livekit_client()
    try:
        res = await lk.room.list_participants(ListParticipantsRequest(room=str(room.id)))
        return [{{"identity": p.identity, "name": p.name, "tracks": [[t.source, t.muted] for t in p.tracks]}} for p in res.participants]
    except Exception as e:
        return [{{"error": type(e).__name__}}]
    finally:
        await lk.aclose()
print(json.dumps(asyncio.run(go()) if room else []))
""")


def tracks_of(people, name):
    """{source: muted} of the person named, or None when LiveKit does not have them."""
    for person in people if isinstance(people, list) else []:
        if person.get("name") == name:
            return {source: muted for source, muted in person.get("tracks", [])}
    return None


class Host:
    """A person who runs meetings: signed in through Keycloak in a browser of their own, using La Suite Meet's API as its page does."""

    API = """async ([method, path, body]) => {
      const m = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/);
      const headers = {"Content-Type": "application/json"};
      if (m) headers["X-CSRFToken"] = decodeURIComponent(m[1]);
      const r = await fetch("/api/v1.0/" + path, {method, credentials: "include", headers, body: body ? JSON.stringify(body) : undefined});
      let data = null;
      try { data = await r.json(); } catch (e) {}
      return [r.status, data];
    }"""

    def __init__(self, pw):
        self.pw = pw
        self.browser = self.context = self.api_page = self.call_page = None

    async def start(self):
        self.browser = await self.pw.chromium.launch(headless=HEADLESS, args=EXTRA_ARGS)
        self.context = await self.browser.new_context(ignore_https_errors=True, permissions=["camera", "microphone"],
                                                      viewport={"width": 1280, "height": 800})
        await self.context.add_init_script("try { localStorage.setItem('i18nextLng', 'en'); } catch (e) {}")
        self.api_page = await self.context.new_page()
        account = json.loads((FOLDER / "host.json").read_text())
        page = self.api_page
        await page.goto(f"{BASE}/api/v1.0/authenticate/", timeout=60000)
        await page.wait_for_selector("#username", timeout=60000)
        await page.fill("#username", account["username"])
        await page.fill("#password", account["password"])
        await page.click("#kc-login")
        await page.wait_for_url(f"{BASE}/**", timeout=60000)
        await page.goto(f"{BASE}/api/v1.0/config/")
        status, me = await self.api("GET", "users/me/")
        return status, (me or {}).get("email")

    async def api(self, method, path, body=None):
        return await self.api_page.evaluate(self.API, [method, path, body])

    async def meeting(self, code, access_level):
        status, room = await self.api("POST", "rooms/", {"name": code, "access_level": access_level})
        if status != 201:
            raise RuntimeError(f"the host could not make {code}: {status} {room}")
        return room

    async def join(self, code):
        if self.call_page is None:
            self.call_page = await self.context.new_page()
        page = self.call_page
        await page.goto(f"{BASE}/{code}?silentLogin=false", timeout=60000)
        await page.wait_for_selector("#input-name", timeout=60000)
        await page.fill("#input-name", "Hana at her desk")
        await page.evaluate("document.querySelector('form button[type=submit]').click()")
        await page.wait_for_selector('[data-attr="controls-leave"]', timeout=60000)

    async def leave(self):
        if self.call_page is not None:
            await self.call_page.goto("about:blank")

    async def sees(self, name):
        """What the host's own page shows of the room: whether its name is on the page, and how many videos of other participants are
        playing (a tile LiveKit's components mark data-lk-local-participant="false"; the host's own camera view is not counted)."""
        return await self.call_page.evaluate("""(name) => ({
          named: document.body.innerText.includes(name),
          videos: Array.from(document.querySelectorAll('video')).filter((v) => {
            const tile = v.closest('[data-lk-local-participant]');
            return tile && tile.getAttribute('data-lk-local-participant') === 'false' && v.videoWidth > 0 && !v.paused;
          }).length,
        })""", name)

    async def waiting(self, room_id):
        status, data = await self.api("GET", f"rooms/{room_id}/waiting-participants/")
        return (data or {}).get("participants", []) if status == 200 else []

    async def stop(self):
        if self.browser is not None:
            await self.browser.close()


async def room_provider(display_class=None):
    display = (display_class or ExperimentDisplay)("about:blank", headless=HEADLESS, kiosk=False)
    await display.start()
    provider = LaSuiteMeetProvider([SERVER], room_name=ROOM_NAME, display=display)
    await provider.initialize()
    seen = []
    read = provider._read

    async def spied():
        reading = await read()
        if reading is not None:
            shown = {key: reading.get(key) for key in SHOWN}
            if not seen or seen[-1] != shown:
                seen.append(shown)
                print("      page:", json.dumps(shown), flush=True)
        return reading

    provider._read = spied
    return provider, display


async def attempt(provider, code, timeout=150, **how):
    try:
        await asyncio.wait_for(provider.join_meeting(f"{BASE}/{code}", display_name=ROOM_NAME, **how), timeout)
        return None
    except Exception as e:  # noqa: BLE001
        return f"{type(e).__name__}: {e}"


async def until(check, seconds=60):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        if check():
            return True
        await asyncio.sleep(0.5)
    return check()


async def waiting_then(provider, host, code, room_id, task):
    """The room in the waiting room, as the provider and the host's own list say: (in the lobby, the host's list of names)."""
    await until(lambda: provider.state == MeetingState.IN_LOBBY or task.done(), 90)
    names = []
    for _ in range(20):
        names = [p.get("username") for p in await host.waiting(room_id)]
        if names:
            break
        await asyncio.sleep(0.5)
    return provider.state == MeetingState.IN_LOBBY, names


async def answer_waiting(host, room_id, allow):
    for person in await host.waiting(room_id):
        status, _ = await host.api("POST", f"rooms/{room_id}/enter/", {"participant_id": person["id"], "allow_entry": allow})
        print(f"      host {'admits' if allow else 'refuses'} {person.get('username')!r}: {status}", flush=True)


async def main():
    async with async_playwright() as pw:
        host = Host(pw)
        status, email = await host.start()
        say("the host signs in through the identity provider (Keycloak)", status == 200 and email == "host@meet.test", status)
        open_room = await host.meeting(code("ope"), "public")
        lobby = await host.meeting(code("wai"), "restricted")
        refused = await host.meeting(code("say"), "restricted")
        trusted = await host.meeting(code("tru"), "trusted")
        removal = await host.meeting(code("rem"), "public")
        no_mic = await host.meeting(code("mic"), "public")
        status, _ = await host.api("PATCH", f"rooms/{no_mic['id']}/", {"configuration": {"can_publish_sources": ["camera", "screen_share"]}})
        print(f"      host keeps participants' microphones off in {no_mic['slug']}: {status}", flush=True)
        lost = await host.meeting(code("los"), "public")
        provider, display = await room_provider()
        visits = []
        display._context.on("request", lambda r: visits.append(r.url))
        try:
            error = await attempt(provider, "red-irec-tme")
            say("a meeting address the server redirects off the list ends the join, naming the host",
                error and "elsewhere.test:17445, which is not one of the room's La Suite Meet servers" in error, error)

            # An open meeting the host is in: muted at join, the controls, Leave
            await host.join(open_room["slug"])
            error = await attempt(provider, open_room["slug"], mic_on=False, camera_on=True)
            say("an open meeting: the name, the toggles and Join, as a guest", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                info = provider.current_meeting
                lang = await provider._page.evaluate("document.documentElement.lang")
                say("the page is in English", lang.startswith("en"), lang)
                controls = {key: info.controls[key] for key in ("mute", "camera", "raise_hand")}
                say("the table's controls: microphone, camera and hand offered", all(c["available"] for c in controls.values()), controls)
                await asyncio.sleep(3)
                people = in_livekit(open_room["slug"])
                tracks = tracks_of(people, ROOM_NAME)
                say("muted at join, as asked: the page and LiveKit agree", info.is_muted and tracks is not None
                    and tracks.get(MICROPHONE, True), {"page muted": info.is_muted, "LiveKit tracks {source: muted}": tracks})
                sees = await host.sees(ROOM_NAME)
                say("the host's page shows the room by its name, and its camera's picture", sees["named"] and sees["videos"] >= 1, sees)
                await provider.control("mute")
                await asyncio.sleep(2)
                tracks = tracks_of(in_livekit(open_room["slug"]), ROOM_NAME)
                say("unmuted by the page's own button: LiveKit has the room's microphone, not muted",
                    not provider.current_meeting.is_muted and tracks is not None and tracks.get(MICROPHONE) is False, tracks)
                await provider.control("camera")
                await asyncio.sleep(2)
                tracks = tracks_of(in_livekit(open_room["slug"]), ROOM_NAME)
                say("the camera off by the page's own button: LiveKit's camera track muted or gone",
                    not provider.current_meeting.is_camera_on and tracks is not None and tracks.get(CAMERA, True), tracks)
                await provider.control("camera")
                say("the camera on again", provider.current_meeting.is_camera_on)
                controls = await provider.control("raise_hand", True)
                say("the hand raised by the page's own button", controls["raise_hand"]["on"])
                controls = await provider.control("raise_hand", False)
                say("and lowered", not controls["raise_hand"]["on"])
                await provider.leave_meeting()
                await asyncio.sleep(3)
                people = in_livekit(open_room["slug"])
                cookies = await display._context.cookies(BASE)
                say("Leave: the room is out of LiveKit's room, and the origin's cookies are gone",
                    tracks_of(people, ROOM_NAME) is None and provider.state == MeetingState.IDLE and not cookies,
                    {"in LiveKit": [p.get("name") for p in people], "state": provider.state.value, "cookies": len(cookies)})
                say("the host is still in the call after the room left (Leave ends nobody else's call)",
                    any(p.get("name") == "Hana at her desk" for p in people), [p.get("name") for p in people])
            await host.leave()

            # Removed by a host
            task = asyncio.create_task(attempt(provider, removal["slug"]))
            error = await task
            say("a second open meeting, joined", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                people = in_livekit(removal["slug"])
                identity = next((p["identity"] for p in people if p.get("name") == ROOM_NAME), None)
                status, _ = await host.api("POST", f"rooms/{removal['id']}/remove-participant/", {"participant_identity": identity})
                print(f"      host removes the room: {status}", flush=True)
                await until(lambda: provider.state != MeetingState.CONNECTED, 30)
                info = provider.current_meeting
                say("removed by a host, said", provider.state == MeetingState.ERROR and info is not None
                    and info.error_message == "A host removed the room from the call", info.error_message if info else provider.state)

            # A restricted meeting: the waiting room, then the host admits
            task = asyncio.create_task(attempt(provider, lobby["slug"], timeout=200))
            in_lobby, names = await waiting_then(provider, host, lobby["slug"], lobby["id"], task)
            say("a restricted meeting is the waiting room, and the host's list names the room", in_lobby and ROOM_NAME in names,
                {"state": provider.state.value, "waiting": names})
            await answer_waiting(host, lobby["id"], True)
            error = await task
            say("let in by the host, the room is in the call", error is None and provider.state == MeetingState.CONNECTED,
                error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                await provider.leave_meeting()

            # A restricted meeting: the host refuses
            task = asyncio.create_task(attempt(provider, refused["slug"], timeout=200))
            in_lobby, names = await waiting_then(provider, host, refused["slug"], refused["id"], task)
            await answer_waiting(host, refused["id"], False)
            error = await task
            say("refused by the host, said", in_lobby and error and "The meeting's host did not let the room in" in error, error)

            # A meeting for signed-in people: the guest waits, is let in, and the meeting is deleted under it
            task = asyncio.create_task(attempt(provider, trusted["slug"], timeout=200))
            in_lobby, names = await waiting_then(provider, host, trusted["slug"], trusted["id"], task)
            say("a meeting for signed-in people: the room, a guest, waits", in_lobby and ROOM_NAME in names,
                {"state": provider.state.value, "waiting": names})
            await answer_waiting(host, trusted["id"], True)
            error = await task
            say("let in by the host", error is None and provider.state == MeetingState.CONNECTED, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                status, _ = await host.api("DELETE", f"rooms/{trusted['id']}/")
                print(f"      host deletes the meeting: {status}", flush=True)
                await until(lambda: provider.state != MeetingState.CONNECTED, 30)
                info = provider.current_meeting
                say("the meeting deleted while the room is in it: the call ends, said", provider.state == MeetingState.ERROR
                    and info is not None and info.error_message == "The meeting was deleted", info.error_message if info else provider.state)
            error = await attempt(provider, trusted["slug"])
            say("the deleted meeting's link, joined again", error and "was deleted" in error, error)

            # A host who keeps participants' microphones off
            error = await attempt(provider, no_mic["slug"])
            say("a meeting whose host keeps microphones off is joined all the same", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                mute = provider.current_meeting.controls["mute"]
                say("the microphone is not offered at the table", not mute["available"], mute)
                try:
                    await provider.control("mute")
                    refusal = None
                except Exception as e:  # noqa: BLE001
                    refusal = str(e)
                say("a tap on Mute is refused in words", refusal and "microphone button is disabled" in refusal, refusal)
                tracks = tracks_of(in_livekit(no_mic["slug"]), ROOM_NAME)
                say("LiveKit has no microphone of the room", tracks is not None and MICROPHONE not in tracks, tracks)
                await provider.leave_meeting()

            # A connection lost: LiveKit stops under the call. La Suite Meet's page keeps the call drawn while it tries again, and gives
            # up after the server's LIVEKIT_RECONNECT_GIVE_UP_AFTER_MS (three minutes by default)
            error = await attempt(provider, lost["slug"])
            say("a meeting joined, then LiveKit stops", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                up("stop", "livekit")
                stopped = time.monotonic()
                await until(lambda: provider.state != MeetingState.CONNECTED, 300)
                info = provider.current_meeting
                say("the connection lost, said once La Suite Meet's page gives up", provider.state == MeetingState.ERROR
                    and info is not None and info.error_message.startswith("The TV lost its connection"),
                    f"{info.error_message if info else provider.state}, {round(time.monotonic() - stopped)} s after LiveKit stopped")
            # While LiveKit is stopped the server still answers the join, and the page draws the call while it tries to connect
            states = []
            provider.add_state_callback(states.append)
            error = await attempt(provider, lost["slug"])
            provider._state_callbacks.remove(states.append)
            say("joining while LiveKit is stopped: never in the call, and said", error and "could not reach the call's media server" in error
                and MeetingState.CONNECTED not in states, error)
            up("start", "livekit")
            await asyncio.sleep(5)

            signed_in = [url for url in visits if "auth.test" in url or "/authenticate" in url]
            say("the TV's page never asked the identity provider or the server's sign-in", not signed_in, signed_in[:3])
        finally:
            await provider.shutdown()
            await display.stop()

        # A TV that cannot reach LiveKit, while the server can
        provider, display = await room_provider(NoMediaDisplay)
        try:
            error = await attempt(provider, open_room["slug"])
            say("the TV cannot reach LiveKit: said", error and "could not reach the call's media server" in error, error)
        finally:
            await provider.shutdown()
            await display.stop()

        # The server as La Suite Meet's production settings ship it, and the idle warning on
        print("      " + up("strict", "on").stdout.strip(), flush=True)
        provider, display = await room_provider()
        try:
            unknown = code("new")
            error = await attempt(provider, unknown)
            say("a code nobody has opened, on a server that lets only signed-in people open one, said",
                error and f"There is no meeting {unknown} on meet.test:17443" in error, error)
            idle = await host.meeting(code("idl"), "public")
            started = time.monotonic()
            error = await attempt(provider, idle["slug"])
            say("alone in a meeting, joined", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                await until(lambda: provider.state != MeetingState.CONNECTED, 240)
                info = provider.current_meeting
                say("let go by the server after its idle warning: the screensaver, no error", provider.state == MeetingState.IDLE,
                    f"{provider.state.value} after {round(time.monotonic() - started)} s"
                    + (f", {info.error_message}" if info and info.error_message else ""))
        finally:
            await provider.shutdown()
            await display.stop()
            await host.stop()
            print("      " + up("strict", "off").stdout.strip(), flush=True)
    failed = [step for step, ok in results if not ok]
    print(f"{len(results) - len(failed)} of {len(results)} steps as expected", flush=True)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    asyncio.run(main())
