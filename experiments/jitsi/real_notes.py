"""
Telling a real Jitsi Meet call that the room takes notes (spec 2026-11-30 AI in the room, section 3, phase 3), against the throwaway
self-hosted Jitsi Meet of up.sh. Not a test of the suite, and nothing the room runs: it drives the room's real provider, loopback site
and page (as real_join.py does) and a second browser, "the other person", and prints what each step showed. It records nothing: the
notes' recording is not part of it, only the server the call is on, the name and the chat message, and what the other person sees.

    sh experiments/jitsi/up.sh up
    PYTHONPATH=src python experiments/jitsi/real_notes.py
    sh experiments/jitsi/up.sh down images
"""

import asyncio
import sys

from playwright.async_api import async_playwright

from croom.notes.call import Call, NotTold
from real_join import ROOM_NAME, SERVER, Other, close, meeting, results, room_provider, say


async def notes(playwright):
    provider = await room_provider()
    other = None
    try:
        room = meeting()
        await provider.join_meeting(f"https://{SERVER}/{room}", display_name=ROOM_NAME, camera_on=False, mic_on=False)
        other = await Other(playwright).open(room, "Ana")
        # (real_join's other person does not listen for names: this one does)
        await other.page.evaluate("window.api.addListener('displayNameChange', (d) => window.events.push(['displayNameChange', d || {}]))")
        joined = await other.saw("participantJoined", matches=lambda e: e.get("displayName") == ROOM_NAME)
        say("the other person sees the room by its name", joined is not None, joined)
        server = await provider.notes_server()
        say("the server the call is on, by the meeting frame's own address", server == SERVER, server)

        call = Call("jitsi", True, provider, [SERVER], ROOM_NAME, "en")
        await call.tell()
        say("the room's new name and its chat message, each confirmed by Jitsi", True, call.words["name"])
        renamed = await other.saw("displayNameChange", matches=lambda e: e.get("displayname") == call.words["name"])
        say("the other person sees the room's new name", renamed is not None, renamed)
        message = await other.saw("incomingMessage", matches=lambda e: e.get("message") == call.words["started"])
        say("the other person reads the chat message, from the room under its new name",
            message is not None and message.get("nick") == call.words["name"] and not message.get("privateMessage"), message)
        reading = await provider.diagnostics()
        me = next((p for p in reading.get("participants") or [] if p.get("me")), {})
        say("the room's own roster has the new name", me.get("name") == call.words["name"], me)

        await call.untell()
        back = await other.saw("displayNameChange", matches=lambda e: e.get("displayname") == ROOM_NAME)
        say("stopped: the other person sees the room's name back", back is not None, back)
        stopped = await other.saw("incomingMessage", matches=lambda e: e.get("message") == call.words["stopped"])
        say("stopped: the other person reads that the room stopped", stopped is not None, stopped)

        french = Call("jitsi", True, provider, [SERVER], ROOM_NAME, "fr")
        await french.tell()
        said = await other.saw("incomingMessage", matches=lambda e: e.get("message") == french.words["started"])
        say("in a room set to French, the chat message is in French", said is not None, said and said.get("message"))
        await french.untell()

        long_name = Call("jitsi", True, provider, [SERVER], "The big conference room on the third floor, east wing", "en")
        try:
            await long_name.tell()
            seen = await other.saw("displayNameChange", matches=lambda e: e.get("displayname") == long_name.words["name"])
            say("a long room name: the name Jitsi keeps is the one asked for, its words whole", seen is not None, long_name.words["name"])
        except NotTold as e:
            say("a long room name is told", False, e)
        await long_name.untell()

        # A room that left without putting its name back (its software cut off): Jitsi keeps its settings in the browser, so does the
        # next join, which names the room by the join's userInfo, come back as the room's own name?
        await call.tell()
        await provider.leave_meeting()
        await provider.join_meeting(f"https://{SERVER}/{room}", display_name=ROOM_NAME, camera_on=False, mic_on=False)
        rejoined = await other.saw("participantJoined", matches=lambda e: e.get("id") != joined.get("id"))
        say("a room that left as '(taking notes)' joins again under its own name", rejoined is not None
            and rejoined.get("displayName") == ROOM_NAME, rejoined)
    finally:
        if other is not None:
            await other.close()
        await close(provider)


async def main():
    async with async_playwright() as playwright:
        try:
            await notes(playwright)
        except Exception as e:  # noqa: BLE001 - a fault is a finding
            say("the scenario ran to its end", False, repr(e))
    failed = [step for step, ok in results if not ok]
    print(f"\n{len(results) - len(failed)} of {len(results)} steps as expected" + (f"; not: {'; '.join(failed)}" if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
