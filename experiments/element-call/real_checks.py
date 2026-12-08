"""
The room's Element Call provider against a throwaway self-hosted Element Call stack (spec 2026-12-08, sections 8 and 11).

Not a test of the suite, and nothing the room runs. `up.sh up` starts Element Call, Synapse, lk-jwt-service and LiveKit on the
loopback address; this script then checks the homeserver's answers the provider reads, the media server's authorization service,
and the provider's own steps on the call server's page in a headless Chromium: reading Element Call's config.json, refusing an
account on another homeserver and a homeserver off the list, ending a session after a meeting and after a crash, clearing the
storage, and refusing a request off the list; then, after a crash, Synapse stopped and then the front stopped (docker stop and start
of the stack's own containers) at the start: the session kept (mode 600) and signed out at the next start (task T-014). With
`guest` (spec section 12, task T-012), the guest's way in instead: Synapse's registration refused as `up` leaves it,
the licence agreement the provider asks a person to accept, read from the real config.json; then, with `up.sh guest on`, the
registration Element Call's page makes (an empty request, its flows, m.login.dummy), the guest's display name, and the guest's
session ended after a meeting and after a crash (the start reading the homeserver from config.json); then `up.sh guest off`. It prints
one line a check, PASS or FAIL, and never a password, a token or an answer (the provider's own warnings, which hold neither, go to
the standard error).

    sh experiments/element-call/up.sh up
    PYTHONPATH=src python experiments/element-call/real_checks.py
    PYTHONPATH=src python experiments/element-call/real_checks.py guest
    sh experiments/element-call/up.sh down images

What it cannot show: Element Call's page drawing itself (in a headless Chromium on a machine with no camera, the page's
navigator.mediaDevices.enumerateDevices() may never answer, and Element Call waits on it as it starts: real_join.py runs the page
under a virtual X display), a real camera or microphone, a TV, sound between two rooms, a Raspberry Pi's browser, a server on the
internet behind a real certificate.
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

from playwright.async_api import async_playwright

from croom.meeting.providers.element_call import (GUEST_REFUSED, HOMESERVER_OFF_LIST, OTHER_HOMESERVER, AgreementNeeded,
                                                  ElementCallProvider, steps_needed)

D = os.environ.get("CROOM_EC_DIR") or os.path.join(os.environ.get("TMPDIR", "/tmp"), "croom-element-call-experiment")
P = os.environ.get("CROOM_EC_NAME") or "croomec"      # the containers' prefix, as up.sh names them
CALL, HOMESERVER, RTC = "call.localhost:18443", "matrix.localhost:18443", "rtc.localhost:18443"
SERVERS = [CALL, HOMESERVER, RTC]
ROOM = "@room-1:matrix.localhost"
LINK = f"https://{CALL}/room/#/croom?roomId=!unknown:matrix.localhost"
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
        other = os.path.join(folder, "other-credentials.json")
        with open(other, "w", encoding="utf-8") as f:
            json.dump({"homeserver": "other.localhost:18443", "user": "@room-1:other.localhost", "password": "unused"}, f)
        os.chmod(other, 0o600)
        elsewhere = ElementCallProvider(SERVERS + ["other.localhost:18443"], credentials_path=other, display=display)
        try:
            await elsewhere.join_meeting(LINK)
            check("an account on another homeserver is refused", False)
        except RuntimeError as e:
            check("an account on another homeserver is refused with OTHER_HOMESERVER, before any sign-in",
                  str(e) == OTHER_HOMESERVER.format(server=CALL, homeserver=HOMESERVER, account="other.localhost:18443"))
        await elsewhere.shutdown()
        os.remove(other)
        provider._page = await display.claim()
        provider._server, provider._homeserver, provider._homeserver_url = CALL, "", ""
        provider._left_for, provider._logins, provider._noted = "", [], set()
        await provider._guard_on()
        homeserver, _ = await provider._read_config()
        provider._homeserver, provider._homeserver_url = homeserver, f"https://{homeserver}"
        check("the provider reads Element Call's config.json and takes its homeserver", provider._homeserver == HOMESERVER)
        unlisted = ElementCallProvider([CALL], credentials_path=path, display=display)
        unlisted._page, unlisted._server, unlisted._left_for, unlisted._logins, unlisted._noted = provider._page, CALL, "", [], set()
        try:
            await unlisted._read_config()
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
        docker("stop", f"{P}-synapse")
        await start_again()
        check("with Synapse stopped the session is kept in the room's data folder (one session, mode 600)",
              kept_count() == 1 and os.stat(kept_path).st_mode & 0o777 == 0o600)
        check("and the call server's storage is empty", await storage_empty(display.page))
        docker("start", f"{P}-synapse")
        synapse_up()
        check("Synapse back: the token still works, nothing ended it", alive(left))
        await display.show_idle()
        await start_again()
        check("the next start signs it out from the homeserver's own page (401 after) and forgets it",
              not alive(left) and not os.path.exists(kept_path))

        # 6b. the front stopped: neither the call server nor the homeserver can be reached
        left = await stored_session(display.page, secret)
        await display.show_idle()
        docker("stop", f"{P}-front")
        await start_again()
        check("with no server reachable the session is read from the storage all the same and kept", kept_count() == 1)
        docker("start", f"{P}-front")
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
    return summary()


async def stored_guest(page, token, user, password):
    """A guest's session as Element Call keeps it (passwordlessUser, and its random password beside the token)."""
    session = {"user_id": user, "device_id": "GUEST", "access_token": token, "passwordlessUser": True, "tempPassword": password}
    await page.goto(f"https://{CALL}/config.json")
    await page.evaluate("(s) => localStorage.setItem('matrix-auth-store', s)", json.dumps(session))


def register_as_element_call(name):
    """The registration Element Call's page makes for a guest (src/auth/useInteractiveRegistration.ts): an empty request for the
    flows, then a random user and password, the dummy step, and the display name. (status, flows, token, user, password)."""
    status, data = api("POST", "/_matrix/client/v3/register", body={})
    if status != 401:
        return status, None, None, None, None
    flows = data.get("flows")
    user, password = "croomguest" + os.urandom(4).hex(), os.urandom(12).hex()
    _, data = api("POST", "/_matrix/client/v3/register", body={"username": user, "password": password})
    status, data = api("POST", "/_matrix/client/v3/register",
                       body={"username": user, "password": password, "auth": {"type": "m.login.dummy", "session": data.get("session")}})
    token = data.get("access_token")
    if status == 200:
        api("PUT", f"/_matrix/client/v3/profile/{data.get('user_id')}/displayname", token, {"displayname": name})
    return status, flows, token, data.get("user_id"), password


def deactivated(user):
    """Whether the guest's account is deactivated (spec section 13), from Synapse's admin API (the second account is the homeserver's
    administrator). Synapse answers a deactivated account's own password with 403 M_FORBIDDEN, as a wrong one: not a proof."""
    with open(os.path.join(D, "accounts.json"), encoding="utf-8") as f:
        accounts = json.load(f)
    admin = sign_in(accounts["member"]["user"], accounts["member"]["password"])[1].get("access_token")
    status, data = api("GET", f"/_synapse/admin/v2/users/{urllib.parse.quote(user)}", admin)
    return status == 200 and data.get("deactivated") is True and data.get("erased") is False


async def guest_main():
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "config.json"), encoding="utf-8") as f:
        ssla = json.load(f)["ssla"]
    folder = tempfile.mkdtemp(prefix="croom-ec-guest-")
    none = os.path.join(folder, "none.json")
    display = Display()
    await display.start()
    try:
        # 1. Synapse as `up` leaves it (enable_registration: false): Element Call's first request is refused, which the room says
        status, data = api("POST", "/_matrix/client/v3/register", body={})
        check("with registration off, the homeserver refuses a guest's registration with 403 (the provider's GUEST_REFUSED)",
              status == 403 and GUEST_REFUSED.format(homeserver=HOMESERVER).startswith("The homeserver"))

        # 2. the licence agreement, read from the real config.json: the first guest join stops on it, nothing registered
        provider = ElementCallProvider(SERVERS, credentials_path=none, display=display, guest=True)
        await provider.initialize()
        if provider._sweep_task is not None:
            await provider._sweep_task
        try:
            await provider.join_meeting(LINK, display_name="Croom guest check")
            check("a guest join stops on the licence agreement", False)
        except AgreementNeeded as e:
            check("a guest join stops on the licence agreement config.json names, with its address", e.address == ssla)
        check("and the TV is given back", display.parked)
        await provider.shutdown()

        # 3. registration opened as Element Call's guest join needs it
        subprocess.run(["sh", os.path.join(here, "up.sh"), "guest", "on"], check=True, stdout=subprocess.DEVNULL)
        synapse_up()
        status, flows, token, user, password = register_as_element_call("Croom guest check")
        check("with registration open, a flow asks nothing Element Call's page cannot pass alone (steps_needed is empty)",
              flows is not None and steps_needed(flows) == "")
        check("the registration Element Call's page makes gives a guest a session (200)", status == 200 and alive(token))
        status, data = api("GET", f"/_matrix/client/v3/profile/{user}/displayname", token)
        check("the guest's display name is the room's name", data.get("displayname") == "Croom guest check")

        # 4. after a meeting: the guest's session ended from the call server's page, the storage cleared
        provider = ElementCallProvider(SERVERS, credentials_path=none, display=display, guest=True)
        provider._page = await display.claim()
        provider._server, provider._homeserver, provider._homeserver_url = CALL, HOMESERVER, f"https://{HOMESERVER}"
        provider._left_for, provider._logins, provider._noted = "", [], set()
        await stored_guest(provider._page, token, user, password)
        await provider._guard_on()
        await provider._end_session()
        check("after a meeting the guest's session is ended on the homeserver (401 after)", not alive(token))
        check("and its account deactivated, not erased (Synapse's admin API)", deactivated(user))
        check("and the call server's storage, with the guest's random password, is empty", await storage_empty(provider._page))
        await provider.shutdown()

        # 5. a crash: a guest's session left in the storage, ended at the start at the homeserver config.json names (no account)
        status, _, token, user, password = register_as_element_call("Croom guest check")
        await stored_guest(display.page, token, user, password)
        await display.show_idle()
        again = ElementCallProvider(SERVERS, credentials_path=none, display=display, guest=True)
        await again.initialize()
        if again._sweep_task is not None:
            await again._sweep_task
        check("a guest's session a crash left is ended at the start, at the homeserver config.json names (401 after)",
              status == 200 and not alive(token))
        check("and its account deactivated at the start, not erased", deactivated(user))
        check("and the call server's storage is empty after the start", await storage_empty(display.page))
        await again.shutdown()
    finally:
        subprocess.run(["sh", os.path.join(os.path.dirname(os.path.abspath(__file__)), "up.sh"), "guest", "off"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        await display.stop()
        os.rmdir(folder)
    return summary()


if __name__ == "__main__":
    sys.exit(asyncio.run(guest_main() if sys.argv[1:] == ["guest"] else main()))
