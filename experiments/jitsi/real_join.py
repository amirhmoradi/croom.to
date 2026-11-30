"""
One real join: the room's Jitsi Meet provider against a throwaway self-hosted Jitsi Meet (spec 2026-11-29, section 8).

Not a test of the suite, and nothing the room runs. `up.sh up` starts Jitsi's own docker compose on the loopback address
(https://localhost:18443, a self-signed certificate); this script then drives the real provider, the real loopback site and the real
page in a headless Chromium with a made-up camera and microphone, and prints what happened, one line a step. A second browser is
"the other person": a page on the Jitsi server itself that uses Jitsi's IFrame API as its handbook shows, so that it can be the
meeting's moderator (a lobby, a password, muting and removing the room).

    sh experiments/jitsi/up.sh up            # or: up jwt   (a server that asks for a token)
    PYTHONPATH=src python experiments/jitsi/real_join.py            # or: real_join.py jwt
    sh experiments/jitsi/up.sh down images

What it cannot show: a real camera, a real microphone, a TV, sound between two rooms, a Raspberry Pi's browser, a server on the
internet behind a real certificate.
"""

import asyncio
import json
import secrets
import sys

from playwright.async_api import async_playwright

from croom.meeting.display import TvDisplay
from croom.meeting.jitsi_auth import JitsiCredentials
from croom.meeting.providers.base import MeetingControlError, MeetingState
from croom.meeting.providers.jitsi import JitsiProvider

SERVER = "localhost:18443"
EXTRA_ARGS = ["--ignore-certificate-errors", "--use-fake-device-for-media-stream"]   # the container's certificate is its own
KEY = JitsiCredentials(domain=SERVER, app_id="croom", app_secret="croom-experiment-secret-not-a-real-one")   # as up.sh sets it
ROOM_NAME = "Croom experiment room"
EVENTS = ["videoConferenceJoined", "videoConferenceLeft", "participantJoined", "participantLeft", "knockingParticipant",
          "incomingMessage", "participantRoleChanged", "errorOccurred", "passwordRequired", "raiseHandUpdated", "participantKickedOut"]
OTHER_HTML = """<!doctype html><html><head><meta charset="utf-8"><title>The other person</title></head><body>
<div id="m" style="width:640px;height:360px"></div><script src="/external_api.js"></script><script>
window.events = [];
window.start = (room, name, more) => {
  window.api = new JitsiMeetExternalAPI(location.host, Object.assign({ roomName: room, parentNode: document.getElementById("m"),
    userInfo: { displayName: name }, configOverwrite: { prejoinConfig: { enabled: false }, startWithVideoMuted: true } }, more || {}));
  for (const name of EVENTS) window.api.addListener(name, (data) => window.events.push([name, data || {}]));
};
</script></body></html>""".replace("EVENTS", json.dumps(EVENTS))

results = []


def say(step, ok, detail=""):
    results.append((step, bool(ok)))
    print(f"{'ok  ' if ok else 'FAIL'}  {step}{': ' + str(detail) if detail != '' else ''}", flush=True)


class ExperimentDisplay(TvDisplay):
    BASE_ARGS = TvDisplay.BASE_ARGS + EXTRA_ARGS


async def room_provider(credentials=None):
    display = ExperimentDisplay("about:blank", headless=True, kiosk=False)
    await display.start()
    provider = JitsiProvider([SERVER], credentials=credentials, room_name=ROOM_NAME, display=display)
    provider.CONNECT_TIMEOUT_S = 45
    await provider.initialize()
    provider.exp_display = display
    return provider


async def close(provider):
    await provider.shutdown()
    await provider.exp_display.stop()


class Other:
    """The other person: Jitsi's own IFrame API on a page of the Jitsi server, in a browser of its own."""

    def __init__(self, playwright):
        self._playwright = playwright

    async def open(self, room, name="Ana", more=None):
        self.browser = await self._playwright.chromium.launch(headless=True, args=EXTRA_ARGS + ["--use-fake-ui-for-media-stream"])
        context = await self.browser.new_context(ignore_https_errors=True, permissions=["camera", "microphone"])

        async def helper(route):
            await route.fulfill(status=200, content_type="text/html", body=OTHER_HTML)

        await context.route(f"https://{SERVER}/__croom_other.html", helper)
        self.page = await context.new_page()
        await self.page.goto(f"https://{SERVER}/__croom_other.html")
        await self.page.evaluate("([room, name, more]) => window.start(room, name, more)", [room, name, more])
        return self

    async def events(self, name=None):
        events = await self.page.evaluate("window.events")
        return [data for event, data in events if name is None or event == name]

    async def saw(self, name, seconds=30, matches=None):
        for _ in range(int(seconds * 5)):
            found = [data for data in await self.events(name) if matches is None or matches(data)]
            if found:
                return found[-1]
            await asyncio.sleep(0.2)
        return None

    async def command(self, name, *args):
        await self.page.evaluate("([name, args]) => window.api.executeCommand(name, ...args)", [name, list(args)])

    async def close(self):
        await self.browser.close()


async def until(check, seconds=30):
    for _ in range(int(seconds * 10)):
        if check():
            return True
        await asyncio.sleep(0.1)
    return check()


def meeting():
    return "croomexp" + secrets.token_hex(4)


async def alone():
    """The room alone in a meeting it starts: the join, what Jitsi says of it, every control."""
    provider = await room_provider()
    try:
        link = f"https://{SERVER}/{meeting()}"
        info = await provider.join_meeting(link, display_name=ROOM_NAME, camera_on=True, mic_on=False)
        say("join: the room is in the meeting", provider.state == MeetingState.CONNECTED, info.meeting_url)
        reading = await provider.diagnostics()
        say("read: Jitsi's script lists the room's commands", len(reading["commands"]) == 10, reading["commands"])
        say("start state: microphone off at join, camera on", info.is_muted is True and info.is_camera_on is True,
            f"muted={info.is_muted} camera_on={info.is_camera_on}")
        say("roster: the room, by its name, marked as itself", [(p["name"], p.get("me")) for p in info.people["list"]] == [(ROOM_NAME, True)],
            info.people)
        say("role: the first in a meeting on this server is its moderator", info.controls["host"]["role"] == "host", reading["role"])
        say("view: Jitsi said which view it shows at the join", info.controls["layout"]["available"], info.controls["layout"])
        frame = provider._page.frames[-1].url
        say("frame: the meeting is in a frame of the named server", frame.startswith(f"https://{SERVER}/"), frame.split("#")[0])
        try:
            say("unmute", await provider.set_mute(False) is False and info.is_muted is False)
            say("mute", await provider.set_mute(True) is True and info.is_muted is True)
            say("camera off", await provider.set_camera(False) is False and info.is_camera_on is False)
            say("camera on", await provider.set_camera(True) is True and info.is_camera_on is True)
            say("raise hand", (await provider.control("raise_hand"))["raise_hand"]["on"] is True)
            say("lower hand", (await provider.control("raise_hand"))["raise_hand"]["on"] is False)
        except MeetingControlError as e:
            say("a control", False, e)
        for view in ("gallery", "speaker"):
            try:
                say(f"view: {view}", (await provider.control("layout", view))["layout"]["value"] == view)
            except MeetingControlError as e:
                say(f"view: {view}", False, e)
        try:
            await provider.control("chat.send", "Hello from the room")
            say("chat: the room's message was sent", True)
        except MeetingControlError as e:
            say("chat: the room's message was sent", False, e)
        await provider.leave_meeting()
        say("leave: the room is idle and the TV has its page back", provider.state == MeetingState.IDLE and provider._page.url == "about:blank")
    finally:
        await close(provider)


async def with_a_moderator(playwright):
    """Another person is the moderator: the roster, chat both ways, the moderator's mute, being removed."""
    name = meeting()
    other = await Other(playwright).open(name, "Ana")
    provider = await room_provider()
    try:
        say("the other person is in first, as the moderator", await other.saw("participantRoleChanged", matches=lambda d: d.get("role") == "moderator"))
        info = await provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME, camera_on=True, mic_on=True)
        say("join beside another person", provider.state == MeetingState.CONNECTED)
        await until(lambda: info.people["count"] == 2)
        say("roster: two people, the room marked, the other named", sorted((p["name"], bool(p.get("me"))) for p in info.people["list"])
            == [("Ana", False), (ROOM_NAME, True)], info.people["list"])
        say("role: the room is a participant here, with no host's controls", info.controls["host"]["role"] == "participant")
        joined = await other.saw("participantJoined")
        say("the other person sees the room by its name", joined and joined.get("displayName") == ROOM_NAME, joined)
        await other.command("sendChatMessage", "Can the room hear us?", "")
        say("chat: the other person's message reaches the table", await until(lambda: info.chat["unread"] == 1), info.chat["messages"])
        await provider.control("chat.send", "Yes, we hear you")
        got = await other.saw("incomingMessage")
        say("chat: the room's message reaches the other person", got and got.get("message") == "Yes, we hear you", got)
        await provider.control("raise_hand")
        say("hand: the other person sees the room's hand", await other.saw("raiseHandUpdated", matches=lambda d: d.get("handRaised")))
        room_id = next(p["id"] for p in info.people["list"] if p.get("me"))
        await other.command("muteRemoteParticipant", room_id)
        say("the moderator's mute reaches the table", await until(lambda: info.is_muted is True, 15), f"muted={info.is_muted}")
        await other.command("kickParticipant", room_id)
        say("removed: the room says so and the TV has its page back", await until(lambda: provider.state == MeetingState.ERROR, 15)
            and provider._page.url == "about:blank", info.error_message)
    finally:
        await close(provider)
        await other.close()


async def lobby(playwright):
    """A lobby: the room knocks by itself, waits, is let in; then is refused."""
    for approve in (True, False):
        name = meeting()
        other = await Other(playwright).open(name, "Ana")
        provider = await room_provider()
        try:
            await other.saw("participantRoleChanged", matches=lambda d: d.get("role") == "moderator")
            await other.command("toggleLobby", True)
            await asyncio.sleep(2)
            join = asyncio.ensure_future(provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME))
            waiting = await until(lambda: provider.state == MeetingState.IN_LOBBY, 30)
            say("lobby: the table says the room is waiting", waiting, provider.state.value)
            knock = await other.saw("knockingParticipant", 30)
            who = (knock or {}).get("participant") or {}
            say("lobby: the room knocked by itself, by its name", who.get("name") == ROOM_NAME, who)
            if who.get("id"):
                await other.command("answerKnockingParticipant", who["id"], approve)
            try:
                await asyncio.wait_for(join, 40)
                say("lobby: let in", approve and provider.state == MeetingState.CONNECTED)
            except Exception as e:  # noqa: BLE001 - the words are the finding
                say("lobby: refused, in words, and the TV has its page back", not approve and provider._page.url == "about:blank", e)
        finally:
            await close(provider)
            await other.close()


async def password(playwright):
    """A password: asked of the table, a wrong one, the right one."""
    name = meeting()
    other = await Other(playwright).open(name, "Ana")
    try:
        await other.saw("participantRoleChanged", matches=lambda d: d.get("role") == "moderator")
        await other.command("password", "4821")
        await asyncio.sleep(2)
        for typed, step in ((None, "password: asked of the table"), ("0000", "password: a wrong one is said"), ("4821", "password: the right one lets the room in")):
            provider = await room_provider()
            try:
                await provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME, passcode=typed)
                say(step, typed == "4821" and provider.state == MeetingState.CONNECTED)
            except Exception as e:  # noqa: BLE001
                say(step, typed != "4821" and str(e).startswith("Jitsi needs the meeting password"), e)
            finally:
                await close(provider)
    finally:
        await other.close()


async def as_moderator(playwright):
    """The room is in first and is the moderator: Mute all, Mute and Remove on the other person."""
    name = meeting()
    provider = await room_provider()
    other = None
    try:
        info = await provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME)
        other = await Other(playwright).open(name, "Ana")
        await until(lambda: info.people["count"] == 2)

        def ana_now():
            return next((p for p in info.people["list"] if not p.get("me")), None)

        # (a person who comes second to a meeting on this server starts muted: she unmutes, as a person would)
        if await other.page.evaluate("window.api.isAudioMuted()"):
            await other.command("toggleAudio")
        await until(lambda: bool(ana_now()) and ana_now().get("muted") is False, 15)
        ana = ana_now()
        say("moderator: the other person is listed, unmuted", bool(ana) and ana.get("muted") is False, ana)
        if not ana:
            return
        for control, value in (("host.mute_one", ana["id"]),):
            try:
                await provider.control(control, value)
                say("moderator: Mute on a person", next(p for p in info.people["list"] if p["id"] == ana["id"]).get("muted") is True)
            except MeetingControlError as e:
                say("moderator: Mute on a person", False, e)
        try:
            await provider.control("host.mute_all")
            say("moderator: Mute all", True)
        except MeetingControlError as e:
            say("moderator: Mute all", False, e)
        try:
            await provider.control("host.remove", ana["id"])
            say("moderator: Remove", [p["name"] for p in info.people["list"]] == [ROOM_NAME], info.people["list"])
        except MeetingControlError as e:
            say("moderator: Remove", False, e)
        say("the other person was removed", await other.saw("participantKickedOut", 10) is not None or await other.saw("videoConferenceLeft", 5) is not None)
    finally:
        await close(provider)
        if other is not None:
            await other.close()


async def secured():
    """A server that asks for a token (up.sh up jwt): a guest is refused in words; the room's key lets it in."""
    name = meeting()
    provider = await room_provider()
    try:
        await provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME)
        say("secured: a guest is refused", False, "the room was let in without a key")
    except Exception as e:  # noqa: BLE001
        say("secured: a guest is refused, in words", "asks for a sign-in" in str(e), e)
    finally:
        await close(provider)
    provider = await room_provider(credentials=KEY)
    try:
        info = await provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME)
        say("secured: the room's key lets it in", provider.state == MeetingState.CONNECTED, info.people["list"])
        await provider.leave_meeting()
    except Exception as e:  # noqa: BLE001
        say("secured: the room's key lets it in", False, e)
    finally:
        await close(provider)
    wrong = JitsiCredentials(domain=SERVER, app_id="croom", app_secret="not-the-servers-secret")
    provider = await room_provider(credentials=wrong)
    try:
        await provider.join_meeting(f"https://{SERVER}/{name}", display_name=ROOM_NAME)
        say("secured: a wrong key is refused", False, "the room was let in with a wrong key")
    except Exception as e:  # noqa: BLE001
        say("secured: a wrong key is refused, in words", "did not accept the room's key" in str(e), e)
    finally:
        await close(provider)


async def main(mode):
    async with async_playwright() as playwright:
        if mode == "jwt":
            await secured()
        else:
            for scenario in (alone, ):
                await scenario()
            for scenario in (with_a_moderator, lobby, password, as_moderator):
                try:
                    await scenario(playwright)
                except Exception as e:  # noqa: BLE001 - one scenario's fault is a finding, and the rest still run
                    say(f"{scenario.__name__} ran to its end", False, repr(e))
    failed = [step for step, ok in results if not ok]
    print(f"\n{len(results) - len(failed)} of {len(results)} steps as expected" + (f"; not: {'; '.join(failed)}" if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "guest")))
