"""
Real joins: the room's Nextcloud Talk provider against a throwaway Nextcloud with Talk (spec 2026-12-08 Nextcloud Talk, section 8).

Not a test of the suite, and nothing the room runs. `up.sh up` starts Nextcloud's own image with Talk from the app store behind nginx on
the loopback address (https://localhost:18444, a self-signed certificate); this script makes conversations as the administrator with
Talk's documented API, then drives the real provider, the real TV display and Talk's real page in Chromium with a made-up camera and
microphone, and prints what happened, one line a step, with what the room read on the page at each change.

    CROOM_TALK_DIR=<folder> sh experiments/nextcloud-talk/up.sh up
    CROOM_TALK_DIR=<folder> PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/nextcloud-talk/real_join.py
    CROOM_TALK_DIR=<folder> sh experiments/nextcloud-talk/up.sh down

Chromium runs with a window, on the X display it is given (xvfb-run makes a virtual one): headless Chromium on the development machine
never answers a page that asks for the camera or the microphone (enumerateDevices, getUserMedia, made-up devices or not), and Talk's
page asks for them in the lobby and at Start call. CROOM_TALK_HEADLESS=1 runs it headless all the same.

What it cannot show: a real camera, a real microphone, a TV, sound between two machines, a Raspberry Pi's browser, a server on the
internet behind a real certificate, the high-performance backend.
"""

import asyncio
import json
import os
import ssl
import subprocess
import sys
import tempfile
from pathlib import Path

import aiohttp

from croom.meeting.display import TvDisplay
from croom.meeting.providers.base import MeetingState
from croom.meeting.providers.nextcloud_talk import NextcloudTalkProvider

SERVER = "localhost:18444"
BASE = f"https://{SERVER}"
FOLDER = Path(os.environ.get("CROOM_TALK_DIR") or Path(tempfile.gettempdir()) / "croom-talk-experiment")
EXTRA_ARGS = ["--ignore-certificate-errors", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
SHOWN = ("path", "lang", "passwordPage", "wrongPassword", "nameDialog", "device", "call", "mic", "camera", "leave")

results = []


def say(step, ok, detail=""):
    results.append((step, bool(ok)))
    print(f"{'ok  ' if ok else 'FAIL'}  {step}{': ' + str(detail) if detail != '' else ''}", flush=True)


class ExperimentDisplay(TvDisplay):
    BASE_ARGS = TvDisplay.BASE_ARGS + EXTRA_ARGS


class Admin:
    """The conversations' moderator, through Talk's documented OCS API with the administrator's password."""

    def __init__(self, session):
        self.session = session
        self.auth = aiohttp.BasicAuth("admin", (FOLDER / "admin-password").read_text().strip())
        self.tls = ssl.create_default_context(cafile=str(FOLDER / "cert.pem"))   # the container's own certificate, made by up.sh

    async def call(self, method, path, **data):
        async with self.session.request(method, f"{BASE}/ocs/v2.php/apps/spreed/api/{path}", json=data or None, auth=self.auth, ssl=self.tls,
                                        headers={"OCS-APIRequest": "true", "Accept": "application/json"}) as r:
            body = await r.json(content_type=None)
            return r.status, (body or {}).get("ocs", {}).get("data")

    async def conversation(self, name, room_type=3, **how):
        status, data = await self.call("POST", "v4/room", roomType=room_type, roomName=name)
        token = data["token"]
        if how.get("password"):
            await self.call("PUT", f"v4/room/{token}/password", password=how["password"])
        if how.get("lobby"):
            await self.call("PUT", f"v4/room/{token}/webinar/lobby", state=1)
        return token

    async def guests(self, token):
        status, data = await self.call("GET", f"v4/room/{token}/participants")
        return [(p.get("displayName"), p.get("inCall")) for p in data or [] if p.get("actorType") == "guests"]

    async def remove_guests(self, token):
        """Each guest of the conversation removed, as its moderator removes one: how many there were."""
        status, data = await self.call("GET", f"v4/room/{token}/participants")
        guests = [p for p in data or [] if p.get("actorType") == "guests"]
        for guest in guests:
            await self.call("DELETE", f"v4/room/{token}/attendees", attendeeId=guest["attendeeId"])
        return len(guests)


def occ(*args):
    return subprocess.run(["docker", "exec", "-u", "www-data", "croomtalk-nc", "php", "occ", *args], capture_output=True, text=True,
                          timeout=120).stdout.strip()


async def room_provider():
    display = ExperimentDisplay("about:blank", headless=os.environ.get("CROOM_TALK_HEADLESS") == "1", kiosk=False)
    await display.start()
    provider = NextcloudTalkProvider([SERVER], room_name="Croom experiment room", display=display)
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


async def attempt(provider, token, timeout=150, **how):
    try:
        await asyncio.wait_for(provider.join_meeting(f"{BASE}/call/{token}", display_name="Croom experiment room", **how), timeout)
        return None
    except Exception as e:  # noqa: BLE001
        return f"{type(e).__name__}: {e}"


async def main():
    async with aiohttp.ClientSession() as session:
        admin = Admin(session)
        occ("config:system:set", "force_language", "--value=de")      # a server that forces German on everyone
        closed = await admin.conversation("Closed", room_type=2)
        with_password = await admin.conversation("Password", password="s3cret pass 42")
        lobby = await admin.conversation("Lobby", lobby=True)
        removal = await admin.conversation("Removal", lobby=True)
        public = await admin.conversation("Public")
        provider, display = await room_provider()
        try:
            error = await attempt(provider, closed)
            say("a conversation not open to guests ends at the login page, in words", error and "does not let guests in" in error, error)
            error = await attempt(provider, with_password)
            say("a password page without a password asks for it", error and "needs the conversation's password" in error, error)
            error = await attempt(provider, with_password, passcode="wrong")
            say("a wrong password is said", error and "is not it" in error, error)
            task = asyncio.create_task(attempt(provider, lobby, timeout=200))
            for _ in range(120):
                if provider.state == MeetingState.IN_LOBBY:
                    break
                await asyncio.sleep(0.5)
            waiting = provider.current_meeting.waiting if provider.current_meeting else ""
            say("a lobby is the waiting room, for a host to let the room in", provider.state == MeetingState.IN_LOBBY and waiting == "host",
                waiting)
            await admin.call("PUT", f"v4/room/{lobby}/webinar/lobby", state=0)
            error = await task
            say("the lobby lifted, the room presses its way in", error is None, error or provider.state)
            print("      guests in the lobby conversation:", await admin.guests(lobby), flush=True)
            if provider.state == MeetingState.CONNECTED:
                await provider.leave_meeting()
            task = asyncio.create_task(attempt(provider, removal, timeout=200))
            for _ in range(120):
                if provider.state == MeetingState.IN_LOBBY:
                    break
                await asyncio.sleep(0.5)
            print("      guests removed from the lobby:", await admin.remove_guests(removal), flush=True)
            error = await task
            say("removed by the moderator while waiting in the lobby, said", error and "was removed from the Talk conversation" in error, error)
            error = await attempt(provider, with_password, passcode="s3cret pass 42", mic_on=False)
            say("the right password, posted in the page's form, and the call", error is None, error or provider.state)
            print("      guests in the password conversation:", await admin.guests(with_password), flush=True)
            if provider.state == MeetingState.CONNECTED:
                info = provider.current_meeting
                say("muted at join, as asked", info.is_muted, info.controls.get("mute"))
                await provider.control("mute")
                say("unmuted by the page's own button", not provider.current_meeting.is_muted)
                await provider.control("camera")
                say("the camera off by the page's own button", not provider.current_meeting.is_camera_on)
                await provider.leave_meeting()
                print("      guests after Leave:", await admin.guests(with_password), flush=True)
            error = await attempt(provider, public)
            say("a public conversation: the name, Start call and the device check", error is None, error or provider.state)
            print("      guests in the public conversation:", await admin.guests(public), flush=True)
            if provider.state == MeetingState.CONNECTED:
                await provider.leave_meeting()
        finally:
            occ("config:system:delete", "force_language")
            await provider.shutdown()
            await display.stop()
    failed = [step for step, ok in results if not ok]
    print(f"{len(results) - len(failed)} of {len(results)} steps as expected", flush=True)
    sys.exit(1 if failed else 0)


asyncio.run(main())
