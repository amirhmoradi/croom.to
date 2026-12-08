"""
Real joins: the room's Element Call provider through Element Call's own page, against the stack `up.sh up` starts (spec 2026-12-08
Element Call, sections 8, 11 and 12).

Not a test of the suite, and nothing the room runs. In a headless Chromium on a machine with no camera, Element Call's page waits
forever on navigator.mediaDevices.enumerateDevices(); in a headed Chromium under a virtual X display (xvfb-run) with Chromium's
made-up camera and microphone it answers, and the page draws. So this script drives the real provider and the real TV display
(headed, kiosk off, with the made-up devices, and taking this run's certificate by ignoring certificate errors: this run's browser
only, never the room's) through Element Call's real page:

  (a) the room's own account: a call whose Matrix room the second account made as Element Call makes one; joined, the homeserver
      shows the room's account in the call and the media server a participant, mute and the camera by the page's own buttons,
      Leave, the session ended on the homeserver and the call server's storage empty;
  (b) a guest, with `up.sh guest on` (which it runs, and `up.sh guest off` after): the first join stops on the licence agreement
      the real config.json names, the second, with that address, registers through Element Call's own page under the room's name,
      is in the call, leaves, and the guest's account is deactivated on the homeserver (spec section 13), erase false, its session
      ended with it;
  (c) a guest again, the homeserver stopped when the room leaves: the guest is kept, with its password, in the room's file; the
      homeserver started again, the room's next start deactivates the account and empties the file.

Nobody else is in the call: the room is alone in it, with a made-up camera and microphone, so nobody hears or sees anything. It
prints one line a check, PASS or FAIL, and never a password, a token or an answer.

    sh experiments/element-call/up.sh up
    PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/element-call/real_join.py
    sh experiments/element-call/up.sh down images

What it cannot show: a real camera or microphone, a TV, sound and picture between two rooms, a Raspberry Pi's browser, a server on
the internet behind a real certificate.
"""
import asyncio
import json
import os
import ssl
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

from croom.meeting.display import TvDisplay
from croom.meeting.providers.base import MeetingState
from croom.meeting.providers.element_call import AgreementNeeded, ElementCallProvider

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.environ.get("CROOM_EC_DIR") or os.path.join(os.environ.get("TMPDIR", "/tmp"), "croom-element-call-experiment")
P = os.environ.get("CROOM_EC_NAME") or "croomec"      # the containers' prefix, as up.sh names them
CALL, HOMESERVER, RTC = "call.localhost:18443", "matrix.localhost:18443", "rtc.localhost:18443"
# The room's list: the call server, the homeserver, the media server's host, and the server name config.json names
# (matrix.localhost), whose /.well-known/matrix/client Element Call's page asks; without it the room ends the join there.
# Nothing answers on that name's port 443 in this stack, and the page goes on with config.json's homeserver.
SERVERS = [CALL, HOMESERVER, RTC, "matrix.localhost"]
ROOM = "@room-1:matrix.localhost"
NAME = "Croom experiment room"
CALL_MEMBER = "org.matrix.msc3401.call.member"
failed = []


def check(what, ok):
    """One line a check, and nothing taken from an answer, a password or a token."""
    print(("PASS " if ok else "FAIL ") + what, flush=True)
    if not ok:
        failed.append(what)


def summary():
    """The count, last; the exit status."""
    print(f"{len(failed)} check(s) failed" if failed else "All checks passed", flush=True)
    return 1 if failed else 0


def _context():
    ctx = ssl.create_default_context(cafile=os.path.join(D, "certs", "ca.crt"))
    ctx.check_hostname = False   # the requests go to 127.0.0.1 with the server's name in Host
    return ctx


def api(method, path, bearer=None, body=None):
    """(status, answer) of one request to the homeserver; the answer stays in this script."""
    request = urllib.request.Request(f"https://127.0.0.1:18443{path}", method=method,
                                     data=json.dumps(body).encode() if body is not None else None)
    request.add_header("Host", HOMESERVER)
    request.add_header("Content-Type", "application/json")
    if bearer:
        request.add_header("Authorization", f"Bearer {bearer}")
    try:
        with urllib.request.urlopen(request, context=_context(), timeout=30) as answer:
            return answer.status, _json(answer.read())
    except urllib.error.HTTPError as e:
        return e.code, _json(e.read())
    except (urllib.error.URLError, OSError):
        return 0, {}


def _json(raw):
    """An answer's JSON; {} for none, or for the front's own error page while Synapse starts again."""
    try:
        return json.loads(raw or b"{}")
    except ValueError:
        return {}


def sign_in(user, secret):
    return api("POST", "/_matrix/client/v3/login",
               body={"type": "m.login.password", "identifier": {"type": "m.id.user", "user": user}, "password": secret})[1].get("access_token")


def devices(admin, user):
    """The user's sessions on the homeserver, from Synapse's admin API (the second account is the homeserver's administrator)."""
    return api("GET", f"/_synapse/admin/v2/users/{urllib.parse.quote(user)}/devices", admin)[1].get("devices", [])


def in_call(member, room_id):
    """The users the call's Matrix room shows in the call: a call.member state event with content."""
    status, events = api("GET", f"/_matrix/client/v3/rooms/{urllib.parse.quote(room_id)}/state", member)
    return {e.get("sender") for e in events if e.get("type") == CALL_MEMBER and e.get("content")} if status == 200 else set()


async def shown_in_call(member, room_id, user, seconds=20):
    """Whether the call's Matrix room shows the user in the call within some seconds (the page sends its state after it joins)."""
    for _ in range(seconds):
        if user in in_call(member, room_id):
            return True
        await asyncio.sleep(1)
    return False


def livekit_log():
    return subprocess.run(["docker", "logs", f"{P}-livekit"], capture_output=True, text=True).stderr


def account(admin, user):
    """(status, whether deactivated, whether erased) of the user's account, from Synapse's admin API; nothing else is kept."""
    status, answer = api("GET", f"/_synapse/admin/v2/users/{urllib.parse.quote(user)}", admin)
    return status, answer.get("deactivated") is True, answer.get("erased") is True


async def deactivated(admin, user, seconds=20):
    for _ in range(seconds):
        if account(admin, user)[1]:
            return True
        await asyncio.sleep(1)
    return False


def membership(admin, room_id, user):
    status, event = api("GET", f"/_matrix/client/v3/rooms/{urllib.parse.quote(room_id)}/state/m.room.member/{urllib.parse.quote(user)}",
                        admin)
    return event.get("membership", "") if status == 200 else ""


async def left_room(admin, room_id, user, seconds=30):
    """Whether the user's membership of the room is leave within some seconds (Synapse parts a deactivated account in the background)."""
    for _ in range(seconds):
        if membership(admin, room_id, user) == "leave":
            return True
        await asyncio.sleep(1)
    return False


def kept_sessions(path):
    """The sessions in the room's file, as (homeserver, user, whether a password is beside the token); nothing secret leaves here."""
    try:
        with open(path, encoding="utf-8") as f:
            sessions = json.load(f).get("sessions", [])
    except (OSError, ValueError):
        return []
    return [(one.get("homeserver"), one.get("user_id"), bool(one.get("password"))) for one in sessions]


def docker(*args):
    subprocess.run(["docker", *args], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def call_room(member):
    """A call's Matrix room as Element Call's own page makes one (createRoom with its power levels, release 0.30.1), public."""
    body = {"visibility": "private", "preset": "public_chat", "name": "Croom real join", "room_version": "11",
            "power_level_content_override": {
                "invite": 100, "kick": 100, "ban": 100, "redact": 50, "state_default": 0, "events_default": 0, "users_default": 0,
                "events": {"m.room.power_levels": 100, "m.room.history_visibility": 100, "m.room.tombstone": 100,
                           "m.room.encryption": 100, "m.room.name": 50, "m.room.message": 0, "m.room.encrypted": 50,
                           "m.sticker": 50, CALL_MEMBER: 0}}}
    return api("POST", "/_matrix/client/v3/createRoom", member, body)[1].get("room_id", "")


class ExperimentDisplay(TvDisplay):
    """The room's own TV display, with Chromium's made-up camera and microphone and this run's certificate taken."""

    BASE_ARGS = TvDisplay.BASE_ARGS + ["--ignore-certificate-errors", "--use-fake-device-for-media-stream",
                                       "--use-fake-ui-for-media-stream"]


async def storage_empty(display):
    page = await display.claim()
    await page.goto(f"https://{CALL}/config.json")
    empty = await page.evaluate("() => localStorage.length") == 0
    await display.show_idle()
    return empty


async def connected(provider, link, **how):
    """Join, within three minutes; True when the provider is in the call. A failure's words go to the standard error only."""
    try:
        await asyncio.wait_for(provider.join_meeting(link, display_name=NAME, **how), 180)
    except AgreementNeeded:
        raise
    except Exception as e:  # noqa: BLE001
        print(f"join: {type(e).__name__}: {e}", file=sys.stderr, flush=True)
    return provider.state == MeetingState.CONNECTED


def guest(on):
    subprocess.run(["sh", os.path.join(HERE, "up.sh"), "guest", "on" if on else "off"], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    deadline = time.monotonic() + 60
    while api("GET", "/_matrix/client/versions")[0] != 200 and time.monotonic() < deadline:
        time.sleep(1)


async def main():
    with open(os.path.join(D, "accounts.json"), encoding="utf-8") as f:
        accounts = json.load(f)
    with open(os.path.join(HERE, "config.json"), encoding="utf-8") as f:
        ssla = json.load(f)["ssla"]
    member = sign_in(accounts["member"]["user"], accounts["member"]["password"])
    room_id = call_room(member)
    check("the second account makes the call's Matrix room as Element Call's page makes one", room_id.startswith("!"))
    key = os.urandom(12).hex()
    link = f"https://{CALL}/room/#/croom-real-join?roomId={urllib.parse.quote(room_id)}&password={key}"
    folder = tempfile.mkdtemp(prefix="croom-ec-join-")
    path = os.path.join(folder, "element-call-credentials.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"homeserver": HOMESERVER, "user": ROOM, "password": accounts["room"]["password"]}, f)
    os.chmod(path, 0o600)
    kept = os.path.join(folder, "element-call-sign-out.json")
    display = ExperimentDisplay("about:blank", headless=False, kiosk=False)
    await display.start()
    try:
        # (a) the room's own account, through Element Call's own sign-in page, lobby and call
        provider = ElementCallProvider(SERVERS, credentials_path=path, display=display, kept_path=kept)
        await provider.initialize()
        if provider._sweep_task is not None:
            await provider._sweep_task
        before = len(devices(member, ROOM))
        participants = livekit_log().count("participant active")
        ok = await connected(provider, link)
        check("the room's account signs in on Element Call's own page and is in the call (connected)", ok)
        if ok:
            check("the homeserver shows the room's account in the call (its call.member state)",
                  await shown_in_call(member, room_id, ROOM))
            check("and the room has one session more on the homeserver while it is in the call", len(devices(member, ROOM)) == before + 1)
            await asyncio.sleep(5)
            check("the media server (LiveKit) has a participant active", livekit_log().count("participant active") > participants)
            muted = provider.current_meeting.is_muted
            await provider.control("mute")
            check("the microphone, by Element Call's own button, changes and the table's model follows",
                  provider.current_meeting.is_muted != muted)
            camera = provider.current_meeting.is_camera_on
            await provider.control("camera")
            check("the camera, by Element Call's own button, changes and the table's model follows",
                  provider.current_meeting.is_camera_on != camera)
            await provider.leave_meeting()
            check("Leave gives the TV back", display.parked)
            check("after Leave the homeserver no longer shows the room in the call", ROOM not in in_call(member, room_id))
            check("and the room's session is ended on the homeserver (one session fewer)", len(devices(member, ROOM)) == before)
            check("and the call server's storage is empty", await storage_empty(display))
        await provider.shutdown()

        # (b) a guest, with the homeserver's registration open: the agreement first, then Element Call's own registration
        guest(True)
        provider = ElementCallProvider(SERVERS, credentials_path=os.path.join(folder, "none.json"), display=display, kept_path=kept,
                                       guest=True)
        await provider.initialize()
        if provider._sweep_task is not None:
            await provider._sweep_task
        try:
            await connected(provider, link)
            check("a guest join stops on the licence agreement", False)
        except AgreementNeeded as e:
            check("a guest join stops on the licence agreement the real config.json names, with its address", e.address == ssla)
        participants = livekit_log().count("participant active")
        ok = await connected(provider, link, agreement=ssla)
        check("with that address, Element Call's own page registers the guest and the room is in the call (connected)", ok)
        if ok:
            guests = in_call(member, room_id) - {ROOM}
            check("the homeserver shows one guest in the call, a new account", len(guests) == 1)
            user = next(iter(guests), "")
            status, profile = api("GET", f"/_matrix/client/v3/profile/{urllib.parse.quote(user)}/displayname", member)
            check("the guest's display name is the room's name, from the call's address", profile.get("displayname") == NAME)
            check("the guest has one session on the homeserver", len(devices(member, user)) == 1)
            await asyncio.sleep(5)
            check("the media server (LiveKit) has the guest as a participant active",
                  livekit_log().count("participant active") > participants)
            await provider.leave_meeting()
            check("after Leave the homeserver no longer shows the guest in the call", user not in in_call(member, room_id))
            check("the guest's session is ended on the homeserver", devices(member, user) == [])
            check("and the guest's account is deactivated on the homeserver (Synapse's admin API)", await deactivated(member, user))
            check("not erased (erase false, as the spec decides)", account(member, user)[2] is False)
            check("and Synapse parts the deactivated guest from the call's Matrix room", await left_room(member, room_id, user))
            check("and the call server's storage, with the guest's random password, is empty", await storage_empty(display))
            check("and nothing is kept in the room's file", kept_sessions(kept) == [])
        await provider.shutdown()

        # (c) a guest again, the homeserver stopped when the room leaves: kept with its password, deactivated at the next start
        provider = ElementCallProvider(SERVERS, credentials_path=os.path.join(folder, "none.json"), display=display, kept_path=kept,
                                       guest=True)
        await provider.initialize()
        if provider._sweep_task is not None:
            await provider._sweep_task
        before = in_call(member, room_id) - {ROOM}
        ok = await connected(provider, link, agreement=ssla)
        check("a second guest join is in the call", ok)
        if ok:
            user = ""
            for _ in range(20):        # the page sends its call.member state after it joins
                user = next(iter(in_call(member, room_id) - {ROOM} - before), "")
                if user:
                    break
                await asyncio.sleep(1)
            check("the homeserver shows the second guest in the call", bool(user))
            docker("stop", f"{P}-synapse")
            try:
                await provider.leave_meeting()
                check("with the homeserver stopped, Leave keeps the guest in the room's file, its password beside its token",
                      kept_sessions(kept) == [(HOMESERVER, user, True)])
                check("and the call server's storage is empty all the same", await storage_empty(display))
            finally:
                docker("start", f"{P}-synapse")
                deadline = time.monotonic() + 60
                while api("GET", "/_matrix/client/versions")[0] != 200 and time.monotonic() < deadline:
                    time.sleep(1)
            check("until then the guest's account is not deactivated", account(member, user)[1] is False)
            await provider.shutdown()
            provider = ElementCallProvider(SERVERS, credentials_path=os.path.join(folder, "none.json"), display=display,
                                           kept_path=kept, guest=True)
            await provider.initialize()
            if provider._sweep_task is not None:
                await provider._sweep_task
            check("the homeserver back, the room's next start deactivates the kept guest's account", await deactivated(member, user))
            check("and empties the room's file", kept_sessions(kept) == [] and not os.path.exists(kept))
        await provider.shutdown()
    finally:
        guest(False)
        await display.stop()
        for name in ("element-call-credentials.json", "element-call-sign-out.json"):
            if os.path.exists(os.path.join(folder, name)):
                os.remove(os.path.join(folder, name))
        os.rmdir(folder)
    return summary()


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
