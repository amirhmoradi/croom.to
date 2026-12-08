"""
Real joins: the room's BigBlueButton provider against a throwaway BigBlueButton 4.0 with Greenlight 3 (spec 2026-12-07 BigBlueButton,
section 8).

Not a test of the suite, and nothing the room runs. `up.sh up` starts the BigBlueButton community's Docker setup at https://bbb-t016.test
(10.7.7.60 on the containers' network, a certificate of the run's own authority). This script makes Greenlight rooms in Greenlight's own
models (rooms.rb) and meetings with BigBlueButton's documented API (signed with the server's shared secret, read from the run's .env and
never printed), then drives the real provider, the real TV display and BigBlueButton's real pages in Chromium with a made-up camera and
microphone, and prints what happened, one line a step. A second Chromium is a moderator in the same meetings, pressing BigBlueButton's
own buttons (by the data-test names its own browser tests use) to let the room in, turn it away and remove it; the API's getMeetingInfo
says what the server saw of the room.

    CROOM_BBB_DIR=<folder> sh experiments/bigbluebutton/up.sh up
    CROOM_BBB_DIR=<folder> PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/bigbluebutton/real_join.py
    CROOM_BBB_DIR=<folder> sh experiments/bigbluebutton/up.sh down images

Chromium runs with a window, on the X display xvfb-run makes: headless Chromium on the development machine never answers a page that
asks for the camera or the microphone, and BigBlueButton's client asks for both.

What it cannot show: a real camera, a real microphone, a TV, sound and picture between two machines, a Raspberry Pi's browser, a server
on the internet behind a real certificate, Scalelite, BigBlueButton 2.7 or 3.0.
"""

import asyncio
import hashlib
import os
import socket
import ssl
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlencode

import aiohttp
from aiohttp.abc import AbstractResolver
from playwright.async_api import async_playwright

from croom.meeting.display import TvDisplay
from croom.meeting.providers.base import MeetingState
from croom.meeting.providers.bigbluebutton import (CODE_ASKED, CODE_WRONG, NOT_LET_IN, RECORDING_ASKED, REMOVED,
                                                   BigBlueButtonProvider)

HERE = Path(__file__).resolve().parent
NAME = "bbb-t016.test"
FRONT = "10.7.7.60"
OFF_HOST = "elsewhere.test"            # a host not on the room's list; Chromium sends it to the front too, so its page loads
FOLDER = Path(os.environ.get("CROOM_BBB_DIR") or Path(tempfile.gettempdir()) / "croom-bbb-experiment")
ROOM = "Croom experiment room"
EXTRA_ARGS = ["--ignore-certificate-errors", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
              f"--host-resolver-rules=MAP {NAME} {FRONT}, MAP {OFF_HOST} {FRONT}"]
SHOWN = ("url", "client", "guest", "audioDialog", "microphone", "listenOnly", "echoYes", "joinEcho", "joinAudio", "listening", "muted",
         "camera", "startSharing", "hand", "details", "recordingAsks", "ended", "endedWords", "xmlKey")

results = []


def say(step, ok, detail=""):
    results.append((step, bool(ok)))
    print(f"{'ok  ' if ok else 'FAIL'}  {step}{': ' + str(detail) if detail != '' else ''}", flush=True)


class ExperimentDisplay(TvDisplay):
    BASE_ARGS = TvDisplay.BASE_ARGS + EXTRA_ARGS


class FrontResolver(AbstractResolver):
    """The server's name to the front's address, for the script's own API calls; the certificate is still checked for the name."""

    async def resolve(self, host, port=0, family=socket.AF_INET):
        return [{"hostname": host, "host": FRONT, "port": port, "family": socket.AF_INET, "proto": 0, "flags": 0}]

    async def close(self):
        pass


def _shared_secret():
    for line in (FOLDER / "bbb-docker" / ".env").read_text().splitlines():
        if line.startswith("SHARED_SECRET="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("No SHARED_SECRET in the run's .env: was up.sh up run with this CROOM_BBB_DIR?")


class Api:
    """BigBlueButton's documented API, each call signed with the shared secret (SHA-256)."""

    def __init__(self, session):
        self.session = session
        self._key = _shared_secret()

    def url(self, call, **params):
        query = urlencode(params)
        checksum = hashlib.sha256((call + query + self._key).encode()).hexdigest()
        return f"https://{NAME}/bigbluebutton/api/{call}?{query}&checksum={checksum}"

    async def call(self, call, **params):
        async with self.session.get(self.url(call, **params), allow_redirects=False) as r:
            return ET.fromstring(await r.text())

    async def create(self, meeting, **how):
        answer = await self.call("create", meetingID=meeting, name=meeting, **how)
        assert answer.findtext("returncode") == "SUCCESS", answer.findtext("messageKey")

    def join(self, meeting, name=ROOM, role="VIEWER", **how):
        return self.url("join", fullName=name, meetingID=meeting, role=role, **how)

    async def attendee(self, meeting, name=ROOM):
        """What the server says of the attendee of that name: its role, sound and camera; None when it is not in the meeting."""
        answer = await self.call("getMeetingInfo", meetingID=meeting)
        for person in answer.iter("attendee"):
            if person.findtext("fullName") == name:
                return {key: person.findtext(key) for key in ("role", "isListeningOnly", "hasJoinedVoice", "hasVideo")}
        return None

    async def end(self, meeting):
        await self.call("end", meetingID=meeting)


def greenlight_rooms(*lines):
    """Rooms made in Greenlight's own models: {name: (friendly_id, meeting_id)}."""
    container = "bbb-t016-greenlight-1"
    subprocess.run(["docker", "cp", str(HERE / "rooms.rb"), f"{container}:/tmp/rooms.rb"], check=True, capture_output=True)
    out = subprocess.run(["docker", "exec", "-e", "ROOMS=" + ";".join(lines), container, "bundle", "exec", "rails", "runner", "/tmp/rooms.rb"],
                         check=True, capture_output=True, text=True, timeout=180).stdout
    rooms = {}
    for line in out.splitlines():
        parts = line.split()
        if len(parts) == 3:
            rooms[parts[0]] = (parts[1], parts[2])
    return rooms


class Moderator:
    """A person in the meeting, in a Chromium of their own, pressing BigBlueButton's own buttons."""

    def __init__(self, browser):
        self.browser = browser
        self.page = None

    async def join(self, url):
        context = await self.browser.new_context(viewport={"width": 1280, "height": 800}, ignore_https_errors=True)
        self.page = await context.new_page()
        await self.page.goto(url)
        await self.page.wait_for_selector('[data-test="optionsButton"]', timeout=60000)
        # the sound dialog closed: the moderator only listens to nothing
        try:
            await self.page.wait_for_selector('[data-testid="audioModal"]', timeout=15000)
            await self.press('[data-testid="audioModal"] [data-test="closeModal"]')
        except Exception:  # noqa: BLE001
            pass

    async def press(self, selector, timeout=20):
        """A click on the first element of the selector, as soon as there is one."""
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            done = await self.page.evaluate("(s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }", selector)
            if done:
                return
            await asyncio.sleep(0.3)
        raise RuntimeError(f"the moderator's page has no {selector}")

    async def users_open(self):
        if not await self.page.evaluate("() => !!document.querySelector('[data-test=\"userListPanel\"],[data-test=\"userListContent\"]')"):
            await self.press('[data-test="usersListSidebarButton"]')

    async def let_in(self, accept=True, timeout=30):
        """Accept (or deny) the person waiting: the user list, its waiting people, then the button on their line."""
        button = '[data-test="acceptGuest"]' if accept else '[data-test="denyGuest"]'
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            step = await self.page.evaluate("""(button) => {
              const q = (s) => document.querySelector(s);
              if (q(button)) { q(button).click(); return 'pressed'; }
              const waiting = q('[data-test="authenticatedWaitingUsers"], [data-test="guestWaitingUsers"]');
              if (waiting) { waiting.click(); return 'waiting list'; }
              const users = q('[data-test="usersListSidebarButton"]');
              if (users && !q('[data-test="userListPanel"], [data-test="userListContent"]')) { users.click(); return 'user list'; }
              return 'nothing';
            }""", button)
            if step == "pressed":
                return
            await asyncio.sleep(1.5)
        raise RuntimeError(f"the moderator's page has no {button}")

    async def remove(self, name=ROOM):
        await self.users_open()
        # the room's line in the user list, then its menu, Remove user and the confirmation
        await self.page.evaluate("""(name) => {
          const items = Array.from(document.querySelectorAll('[data-test="userListItem"]'));
          const item = items.find((e) => (e.innerText || '').includes(name));
          const menu = item && (item.closest('[data-test="moreOptionsUserItemButton"]') || item.querySelector('[data-test="moreOptionsUserItemButton"]') || item);
          if (menu) menu.click();
        }""", name)
        await self.press('[data-test="removeUser"]')
        await self.press('[data-test="removeUserConfirmation"]')

    async def start_recording(self):
        await self.press('[data-test="recordingIndicator"] button')
        await self.press('[data-test="confirmRecordingButton"]')

    async def close(self):
        if self.page is not None:
            await self.page.context.close()
            self.page = None


async def room_provider():
    display = ExperimentDisplay("about:blank", headless=os.environ.get("CROOM_BBB_HEADLESS") == "1", kiosk=False)
    await display.start()
    provider = BigBlueButtonProvider([NAME], room_name=ROOM, display=display)
    await provider.initialize()
    seen = []
    read = provider._read

    async def spied():
        reading = await read()
        if reading is not None:
            shown = {key: reading.get(key) for key in SHOWN if reading.get(key) not in (None, False, "")}
            shown["url"] = str(shown.get("url", "")).split("?")[0]
            if not seen or seen[-1] != shown:
                seen.append(shown)
                print("      page:", shown, flush=True)
        return reading

    provider._read = spied
    return provider, display


async def attempt(provider, url, timeout=200, **how):
    try:
        await asyncio.wait_for(provider.join_meeting(url, display_name=ROOM, **how), timeout)
        return None
    except Exception as e:  # noqa: BLE001
        return f"{type(e).__name__}: {e}"


async def gone(api, meeting, seconds=30):
    """How many seconds until the server no longer has the room in the meeting; None when it still has it after that long."""
    started = time.monotonic()
    while time.monotonic() - started < seconds:
        if await api.attendee(meeting) is None:
            return round(time.monotonic() - started)
        await asyncio.sleep(1)
    return None


async def until(check, seconds=60):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        if await check() if asyncio.iscoroutinefunction(check) else check():
            return True
        await asyncio.sleep(0.5)
    return False


async def main():
    tls = ssl.create_default_context(cafile=str(FOLDER / "certs" / "ca.crt"))
    stamp = str(int(time.time()))
    # Greenlight 3 makes each new room with recording allowed (its rooms configuration's record is default_enabled since 2023), and its
    # join page then asks each person to tick that the session may be recorded: these rooms have it turned off, as their owner would,
    # but "Default", which is left as Greenlight makes it.
    rooms = greenlight_rooms("Open,glAnyoneCanStart=true,record=false", "Coded,glAnyoneCanStart=true,glViewerAccessCode=k3x9qa,record=false",
                             "Later,glAnyoneCanStart=false,record=false", "Default,glAnyoneCanStart=true")
    async with aiohttp.ClientSession(connector=aiohttp.TCPConnector(resolver=FrontResolver(), ssl=tls)) as session, async_playwright() as p:
        api = Api(session)
        people = await p.chromium.launch(headless=os.environ.get("CROOM_BBB_HEADLESS") == "1", args=EXTRA_ARGS)
        provider, display = await room_provider()
        try:
            # 1. A Greenlight room anyone may start: the room's name, the sound, muted at join, the camera, the controls, Leave
            friendly, meeting = rooms["Open"]
            error = await attempt(provider, f"https://{NAME}/rooms/{friendly}/join", mic_on=False, camera_on=True)
            say("a Greenlight room: Greenlight's status call starts the meeting and the room is in it", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                info = provider.current_meeting
                server = await api.attendee(meeting)
                say("the server has the room under its name in meetings, with its sound joined", server and server["hasJoinedVoice"] == "true"
                    and server["isListeningOnly"] == "false", server)
                say("muted at join, as asked", info.is_muted, info.controls.get("mute"))
                say("the camera on at join, through its dialog", info.is_camera_on and server and server["hasVideo"] == "true",
                    info.controls.get("camera"))
                await provider.control("mute")
                say("unmuted by the page's own button", not provider.current_meeting.is_muted, provider.current_meeting.controls.get("mute"))
                await provider.control("mute")
                say("muted again", provider.current_meeting.is_muted)
                await provider.control("camera")
                server = await api.attendee(meeting)
                say("the camera off by the page's own button", not provider.current_meeting.is_camera_on and server
                    and server["hasVideo"] == "false", server)
                await provider.control("raise_hand")
                up = provider.current_meeting.controls["raise_hand"]["on"]
                await provider.control("raise_hand")
                say("the hand up and down", up and not provider.current_meeting.controls["raise_hand"]["on"])
                await provider.leave_meeting()
                after = await gone(api, meeting)
                say("Leave: the server no longer has the room in the meeting", after is not None and provider.state == MeetingState.IDLE,
                    f"after {after} s" if after is not None else "still there after 30 s")
                await api.end(meeting)

            # 2. An access code
            friendly, meeting = rooms["Coded"]
            link = f"https://{NAME}/rooms/{friendly}/join"
            error = await attempt(provider, link)
            say("a room with an access code asks the table for it", error and CODE_ASKED in error and CODE_WRONG not in error, error)
            error = await attempt(provider, link, passcode="wrong")
            say("a wrong access code is said", error and CODE_WRONG in error, error)
            error = await attempt(provider, link, passcode="k3x9qa", camera_on=False)
            say("the right access code, and the room is in", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                await provider.leave_meeting()
            await api.end(meeting)

            # 3. A meeting not started yet: waiting, then a moderator starts it; then the meeting is ended for everyone
            friendly, meeting = rooms["Later"]
            task = asyncio.create_task(attempt(provider, f"https://{NAME}/rooms/{friendly}/join", camera_on=False, timeout=320))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 60)
            waiting = provider.current_meeting.waiting if provider.current_meeting else ""
            say("a meeting not started is the waiting room, for the meeting to start", provider.state == MeetingState.IN_LOBBY
                and waiting == "start", waiting or provider.state)
            await api.create(meeting)
            moderator = Moderator(people)
            await moderator.join(api.join(meeting, name="Ana (moderator)", role="MODERATOR"))
            error = await task
            say("the meeting started by its moderator, the room goes in", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                await api.end(meeting)
                await until(lambda: provider.state != MeetingState.CONNECTED, 60)
                say("the meeting ended for everyone: the room is idle, no error", provider.state == MeetingState.IDLE,
                    provider.state if provider.state != MeetingState.ERROR else provider.current_meeting.error_message)
            await moderator.close()

            # 4. A signed link to a meeting where a moderator lets each person in: waiting, let in, then removed
            meeting = f"croom-ask-{stamp}"
            await api.create(meeting, guestPolicy="ASK_MODERATOR")
            moderator = Moderator(people)
            await moderator.join(api.join(meeting, name="Ana (moderator)", role="MODERATOR"))
            task = asyncio.create_task(attempt(provider, api.join(meeting), camera_on=False))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 60)
            waiting = provider.current_meeting.waiting if provider.current_meeting else ""
            say("a signed link where the moderator lets people in: waiting for the host", provider.state == MeetingState.IN_LOBBY
                and waiting == "host", waiting or provider.state)
            await moderator.let_in(True)
            error = await task
            say("let in by the moderator, the room is in", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                await moderator.remove()
                await until(lambda: provider.state != MeetingState.CONNECTED, 60)
                words = provider.current_meeting.error_message if provider.current_meeting else ""
                say("removed by the moderator: said", provider.state == MeetingState.ERROR and words == REMOVED, words or provider.state)
            # turned away
            task = asyncio.create_task(attempt(provider, api.join(meeting, name=ROOM + " 2"), camera_on=False))
            await until(lambda: provider.state == MeetingState.IN_LOBBY, 60)
            await moderator.let_in(False)
            error = await task
            say("turned away by the moderator: said", error and NOT_LET_IN in error, error)
            await moderator.close()
            await api.end(meeting)

            # 5. A signed moderator link
            meeting = f"croom-mod-{stamp}"
            await api.create(meeting)
            error = await attempt(provider, api.join(meeting, role="MODERATOR"), camera_on=False)
            server = await api.attendee(meeting)
            say("a signed moderator link: the room is in, as a moderator", error is None and server and server["role"] == "MODERATOR",
                error or server)
            if provider.state == MeetingState.CONNECTED:
                await provider.leave_meeting()
            await api.end(meeting)

            # 6. Recording each person must agree to: BigBlueButton's question, and Greenlight's
            meeting = f"croom-rec-{stamp}"
            # the client asks only once the recording runs: started with the meeting here, as autoStartRecording does
            await api.create(meeting, record="true", autoStartRecording="true", notifyRecordingIsOn="true")
            error = await attempt(provider, api.join(meeting), camera_on=False)
            say("BigBlueButton asks each person to agree to the recording: the room does not", error and RECORDING_ASKED in error, error)
            await api.end(meeting)
            meeting = f"croom-rec2-{stamp}"
            await api.create(meeting, record="true", notifyRecordingIsOn="true")
            moderator = Moderator(people)
            await moderator.join(api.join(meeting, name="Ana (moderator)", role="MODERATOR"))
            error = await attempt(provider, api.join(meeting), camera_on=False)
            say("a meeting that may be recorded, not recording yet: the room is in", error is None, error or provider.state)
            if provider.state == MeetingState.CONNECTED:
                await moderator.start_recording()
                await until(lambda: provider.state != MeetingState.CONNECTED, 60)
                words = provider.current_meeting.error_message if provider.current_meeting else ""
                after = await gone(api, meeting)
                say("the moderator starts the recording and BigBlueButton asks each person: the room leaves, and says why",
                    provider.state == MeetingState.ERROR and words == RECORDING_ASKED and after is not None,
                    f"{words or provider.state}; out of the meeting after {after} s" if after is not None else "still in it after 30 s")
            await moderator.close()
            await api.end(meeting)
            friendly, meeting = rooms["Default"]
            error = await attempt(provider, f"https://{NAME}/rooms/{friendly}/join", camera_on=False)
            say("a Greenlight room as Greenlight makes it (its join page asks to agree to a recording): the room does not agree",
                error and RECORDING_ASKED in error, error)

            # 7. Refusals and pages off the list
            error = await attempt(provider, api.join(f"croom-none-{stamp}"))
            say("a meeting not running is said", error and "is not running" in error, error)
            bad = api.join(f"croom-none-{stamp}").replace("checksum=", "checksum=0")
            error = await attempt(provider, bad)
            say("a link whose signature is wrong is said", error and "signature" in error, error)
            error = await attempt(provider, api.join(f"croom-none-{stamp}", errorRedirectUrl=f"https://{OFF_HOST}/sorry"))
            say("a refused join bbb-web sends off the list (errorRedirectUrl) is said from its key, without the link",
                error and "is not running" in error and "checksum" not in error, error)
            error = await attempt(provider, api.join(f"croom-none-{stamp}", errorRedirectUrl=f"https://{OFF_HOST}/page"))
            say("the same, to a page off the list that loads: the join ends, said from its key", error and "is not running" in error
                and provider.state == MeetingState.ERROR, error)
            print("      the TV's page after it:", display._page.url if display._page else None, flush=True)
        finally:
            await provider.shutdown()
            await display.stop()
            await people.close()
    failed = [step for step, ok in results if not ok]
    print(f"{len(results) - len(failed)} of {len(results)} steps as expected", flush=True)
    sys.exit(1 if failed else 0)


asyncio.run(main())
