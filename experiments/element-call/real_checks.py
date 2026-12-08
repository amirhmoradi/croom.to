"""
The room's Element Call provider against a throwaway self-hosted Element Call stack (spec 2026-12-08, sections 8 and 11).

Not a test of the suite, and nothing the room runs. `up.sh up` starts Element Call, Synapse, lk-jwt-service and LiveKit on the
loopback address; this script then checks the homeserver's answers the provider reads, the media server's authorization service,
and the provider's own steps on the call server's page in a headless Chromium: reading Element Call's config.json, refusing an
account on another homeserver and a homeserver off the list, ending a session after a meeting and after a crash, clearing the
storage, and refusing a request off the list; then, after a crash, Synapse stopped and then the front stopped (docker stop and start
of the stack's own containers) at the start: the session kept (mode 600) and signed out at the next start (task T-014). It prints
one line a check, PASS or FAIL, and never a password, a token or an answer (the provider's own warnings, which hold neither, go to
the standard error).

    sh experiments/element-call/up.sh up
    PYTHONPATH=src python experiments/element-call/real_checks.py
    sh experiments/element-call/up.sh down images

What it cannot show: Element Call's page drawing itself (in a headless Chromium on a machine with no camera, the page's
navigator.mediaDevices.enumerateDevices() may never answer, and Element Call waits on it as it starts), a real camera or
microphone, a TV, sound between two rooms, a Raspberry Pi's browser, a server on the internet behind a real certificate.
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
import urllib.request

from playwright.async_api import async_playwright

from croom.meeting.element_call_auth import read_account
from croom.meeting.providers.element_call import HOMESERVER_OFF_LIST, OTHER_HOMESERVER, ElementCallProvider

D = os.environ.get("CROOM_EC_DIR") or os.path.join(os.environ.get("TMPDIR", "/tmp"), "croom-element-call-experiment")
CALL, HOMESERVER, RTC = "call.localhost:18443", "matrix.localhost:18443", "rtc.localhost:18443"
SERVERS = [CALL, HOMESERVER, RTC]
ROOM = "@room-1:matrix.localhost"
failed = []


def check(what, ok):
    """One line a check, and nothing taken from an answer, a password or a token."""
    print(("PASS " if ok else "FAIL ") + what, flush=True)
    if not ok:
        failed.append(what)


def _context():
    ctx = ssl.create_default_context(cafile=os.path.join(D, "certs", "ca.crt"))
    ctx.check_hostname = False   # the requests go to 127.0.0.1 with the server's name in Host
    return ctx


def call(method, host, path, bearer=None, body=None):
    """(status, answer) of one request to a server of the stack; the answer stays in this script."""
    request = urllib.request.Request(f"https://127.0.0.1:18443{path}", method=method,
                                     data=json.dumps(body).encode() if body is not None else None)
    request.add_header("Host", host)
    request.add_header("Content-Type", "application/json")
    if bearer:
        request.add_header("Authorization", f"Bearer {bearer}")
    try:
        with urllib.request.urlopen(request, context=_context(), timeout=30) as answer:
            return answer.status, json.loads(answer.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def api(method, path, bearer=None, body=None):
    return call(method, HOMESERVER, path, bearer, body)


def sign_in(user, secret):
    return api("POST", "/_matrix/client/v3/login",
               body={"type": "m.login.password", "identifier": {"type": "m.id.user", "user": user}, "password": secret})


def alive(session):
    return api("GET", "/_matrix/client/v3/account/whoami", session)[0] == 200


def docker(*args):
    """Stop or start one of the stack's own containers (section 6), and nothing else."""
    subprocess.run(["docker", *args], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def _wait_until(ready, seconds=60):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        try:
            if ready():
                return
        except (OSError, urllib.error.URLError, ValueError):
            pass
        time.sleep(1)
    raise RuntimeError("the stack did not come back within a minute")


def synapse_up():
    _wait_until(lambda: api("GET", "/_matrix/client/versions")[0] == 200)


def front_up():
    _wait_until(lambda: call("GET", CALL, "/config.json")[0] == 200)


class Display:
    """What the provider needs of the TV display, in a browser that takes this run's certificate by ignoring certificate errors
    (this run's browser only, never the room's)."""

    parked = True

    async def start(self):
        self._pw = await async_playwright().start()
        self.context = await self._pw.chromium.launch_persistent_context(
            tempfile.mkdtemp(prefix="croom-ec-"), headless=True, ignore_https_errors=True,
            args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
        self.page = self.context.pages[0] if self.context.pages else await self.context.new_page()

    async def claim(self):
        self.parked = False
        return self.page

    async def show_idle(self):
        self.parked = True
        await self.page.goto("about:blank")

    async def stop(self):
        await self.context.close()
        await self._pw.stop()


async def stored_session(page, secret):
    """A session as Element Call keeps it, from a real sign-in, put in the call server's storage; its token is returned."""
    status, data = sign_in(ROOM, secret)
    session = {"user_id": ROOM, "device_id": data.get("device_id"), "access_token": data.get("access_token"),
               "passwordlessUser": False}
    await page.goto(f"https://{CALL}/config.json")
    await page.evaluate("(s) => localStorage.setItem('matrix-auth-store', s)", json.dumps(session))
    return data.get("access_token")


async def storage_empty(page):
    await page.goto(f"https://{CALL}/config.json")
    return await page.evaluate("() => localStorage.length") == 0


async def main():
    with open(os.path.join(D, "accounts.json"), encoding="utf-8") as f:
        accounts = json.load(f)
    secret = accounts["room"]["password"]
    status, data = sign_in(accounts["member"]["user"], accounts["member"]["password"])
    member = data.get("access_token")

    # 1. the sign-in Element Call's page makes (m.login.password, the user by its full ID), right and wrong
    status, data = sign_in(ROOM, secret)
    check("the room's account signs in with its full Matrix ID and its password (200)", status == 200)
    session = data.get("access_token")
    status, data = sign_in(ROOM, "not it")
    check("a wrong password is refused with 403 M_FORBIDDEN (the provider's SIGN_IN_REFUSED)",
          status == 403 and data.get("errcode") == "M_FORBIDDEN")

    # 2. rooms, and what the homeserver lets the room's account do in them
    rooms = {}
    for name, extra in (("public", {"preset": "public_chat"}),
                        ("knock", {"preset": "private_chat", "initial_state": [{"type": "m.room.join_rules", "state_key": "",
                                                                                "content": {"join_rule": "knock"}}]}),
                        ("private", {"preset": "private_chat"})):
        status, data = api("POST", "/_matrix/client/v3/createRoom", member, dict(extra, name=f"Croom {name}", room_version="11"))
        rooms[name] = data.get("room_id", "")
    status, data = api("GET", f"/_matrix/client/v1/room_summary/{rooms['private']}", session)
    check("a private room is hidden from the room's account (404 M_NOT_FOUND)", status == 404)
    status, _ = api("POST", f"/_matrix/client/v3/knock/{rooms['knock']}", session, {})
    check("the room's account knocks on a room that asks to knock (200)", status == 200)
    invited, _ = api("POST", f"/_matrix/client/v3/rooms/{rooms['knock']}/invite", member, {"user_id": ROOM})
    joined, _ = api("POST", f"/_matrix/client/v3/join/{rooms['knock']}", session, {})
    check("a member's invite lets the knocking account in (200, 200)", invited == 200 and joined == 200)
    status, _ = api("POST", f"/_matrix/client/v3/join/{rooms['private']}", session, {})
    check("a private room refuses the account until invited (403)", status == 403)

    # 3. the media server's authorization service the call's page asks, with an OpenID token from the homeserver
    api("POST", f"/_matrix/client/v3/join/{rooms['public']}", session, {})
    status, openid = api("POST", f"/_matrix/client/v3/user/{ROOM}/openid/request_token", session, {})
    status, data = call("POST", RTC, "/livekit/jwt/sfu/get", body={"room": rooms["public"], "openid_token": openid, "device_id": "CROOM"})
    check("lk-jwt-service gives the room's account a token for the media server (/livekit/jwt/sfu/get)",
          status == 200 and bool(data.get("jwt")))
    api("POST", "/_matrix/client/v3/logout", session, {})

    # 4. the provider's own steps on the call server's page
    display = Display()
    await display.start()
    folder = tempfile.mkdtemp(prefix="croom-ec-key-")
    path = os.path.join(folder, "element-call-credentials.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"homeserver": HOMESERVER, "user": ROOM, "password": secret}, f)
    os.chmod(path, 0o600)
    provider = ElementCallProvider(SERVERS, credentials_path=path, display=display)
    try:
        await provider.initialize()
        if provider._sweep_task is not None:
            await provider._sweep_task
        provider._page = await display.claim()
        provider._server, provider._homeserver, provider._homeserver_url = CALL, "", ""
        provider._left_for, provider._logins, provider._noted = "", [], set()
        await provider._guard_on()
        await provider._read_config(read_account(path))
        check("the provider reads Element Call's config.json and takes its homeserver", provider._homeserver == HOMESERVER)
        try:
            await provider._read_config(dict(read_account(path), homeserver="other.localhost:18443"))
            check("an account on another homeserver is refused", False)
        except RuntimeError as e:
            check("an account on another homeserver is refused with OTHER_HOMESERVER",
                  str(e) == OTHER_HOMESERVER.format(server=CALL, homeserver=HOMESERVER, account="other.localhost:18443"))
        unlisted = ElementCallProvider([CALL], credentials_path=path, display=display)
        unlisted._page, unlisted._server, unlisted._left_for, unlisted._logins, unlisted._noted = provider._page, CALL, "", [], set()
        try:
            await unlisted._read_config(read_account(path))
            check("a homeserver off the list is refused", False)
        except RuntimeError as e:
            check("a homeserver off the list is refused with HOMESERVER_OFF_LIST",
                  str(e) == HOMESERVER_OFF_LIST.format(server=CALL, homeserver=HOMESERVER))

        # after a meeting: the session ended on the homeserver from the call server's page, and the storage cleared
        left = await stored_session(provider._page, secret)
        check("a stored session's token works before the sign-out", alive(left))
        await provider._end_session()
        check("after the provider's sign-out the homeserver refuses that token (401)", not alive(left))
        check("and the call server's storage is empty", await storage_empty(provider._page))

        # the guard: a request off the list from a listed page is refused
        result = await provider._page.evaluate("async () => { try { await fetch('https://example.org/x'); return 'reached'; } "
                                               "catch (e) { return 'refused'; } }")
        check("a request to a host off the list is refused", result == "refused")
        await provider._guard_off()
    finally:
        await provider.shutdown()

    # 5. a crash: the session left in the storage is ended when the provider starts again
    try:
        left = await stored_session(display.page, secret)
        await display.show_idle()
        again = ElementCallProvider(SERVERS, credentials_path=path, display=display)
        await again.initialize()
        if again._sweep_task is not None:
            await again._sweep_task
        check("a session a crash left is ended on the homeserver when the provider starts (401 after)", not alive(left))
        check("and the call server's storage is empty after the start", await storage_empty(display.page))
        await again.shutdown()

        # 6. a crash, then servers that cannot be reached at the start (task T-014): the session kept (mode 600) until the
        # homeserver ends it, tried again at the next start, from a page of the homeserver itself
        data_dir = tempfile.mkdtemp(prefix="croom-ec-data-")
        kept_path = os.path.join(data_dir, "element-call-sign-out.json")

        async def start_again():
            provider = ElementCallProvider(SERVERS, credentials_path=path, display=display, kept_path=kept_path)
            await provider.initialize()
            if provider._sweep_task is not None:
                await provider._sweep_task
            await provider.shutdown()

        def kept_count():
            if not os.path.exists(kept_path):
                return 0
            with open(kept_path, encoding="utf-8") as f:
                return len(json.load(f)["sessions"])

        # 6a. Synapse stopped: the front answers 502 for the homeserver
        left = await stored_session(display.page, secret)
        await display.show_idle()
        docker("stop", "croomec-synapse")
        await start_again()
        check("with Synapse stopped the session is kept in the room's data folder (one session, mode 600)",
              kept_count() == 1 and os.stat(kept_path).st_mode & 0o777 == 0o600)
        check("and the call server's storage is empty", await storage_empty(display.page))
        docker("start", "croomec-synapse")
        synapse_up()
        check("Synapse back: the token still works, nothing ended it", alive(left))
        await display.show_idle()
        await start_again()
        check("the next start signs it out from the homeserver's own page (401 after) and forgets it",
              not alive(left) and not os.path.exists(kept_path))

        # 6b. the front stopped: neither the call server nor the homeserver can be reached
        left = await stored_session(display.page, secret)
        await display.show_idle()
        docker("stop", "croomec-front")
        await start_again()
        check("with no server reachable the session is read from the storage all the same and kept", kept_count() == 1)
        docker("start", "croomec-front")
        front_up()
        check("and the call server's storage is empty", await storage_empty(display.page))
        check("the front back: the token still works", alive(left))
        await display.show_idle()
        await start_again()
        check("the next start signs it out (401 after) and forgets it", not alive(left) and not os.path.exists(kept_path))
        os.rmdir(data_dir)
    finally:
        await display.stop()
        os.remove(path)
        os.rmdir(folder)
    print(f"{len(failed)} check(s) failed" if failed else "All checks passed", flush=True)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
