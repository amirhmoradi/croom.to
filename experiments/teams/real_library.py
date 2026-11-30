"""
The room's Teams page and provider against Microsoft's REAL calling library, with nothing off this machine reachable (spec 2026-11-29
Teams, section 3). Not run by CI: it downloads @azure/communication-calling from npm, and by doing so accepts Microsoft's licence
terms for whoever runs it.

What it does:

1. Downloads the version Croom names (croom.meeting.teams_library) into a temporary folder, checked against its SHA-512.
2. Starts the venv's Chromium with every host name but localhost and 127.0.0.1 unresolvable (--host-resolver-rules), a made-up camera
   and microphone, and nothing else changed.
3. Loads probe.js beside the library on a page with the room's own content security policy (enforced), and reports what the library
   exports, which link forms it accepts or throws on, how a join ends with nothing reachable, which hosts it tried and any policy
   violation.
4. Runs the room's own provider, site and page with that library and a made-up token, and reports what the provider said when the
   join ended.

No account is used and no request leaves the machine; the made-up token names no real resource. What this cannot show: a token
Microsoft accepts, a lobby, an admission, sound or pictures, any control in a real call.

    PYTHONPATH=src .venv/bin/python experiments/teams/real_library.py [out.json]
"""

import asyncio
import json
import sys
import tempfile
import time
from pathlib import Path

from aiohttp import web
from playwright.async_api import async_playwright

from croom.meeting import teams_library
from croom.meeting.providers.teams import TeamsProvider
from croom.meeting.providers.teams_site import PAGE_DIR, page_policies
from croom.meeting.teams_auth import TeamsCredentials

HERE = Path(__file__).parent
ARGS = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
        "--force-webrtc-ip-handling-policy=disable_non_proxied_udp"]
CONTEXT = "%7b%22Tid%22%3a%2272f988bf-0000-0000-0000-000000000000%22%2c%22Oid%22%3a%2211111111-2222-3333-4444-555555555555%22%7d"
LINK = f"https://teams.microsoft.com/l/meetup-join/19%3ameeting_TWVldGluZw%40thread.v2/0?context={CONTEXT}"


def made_up_token() -> dict:
    """A token shaped as the library reads one, naming no real resource; Microsoft would refuse it if it were ever sent."""
    import base64

    now = int(time.time())

    def b64(o):
        return base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()

    claims = {"skypeid": "acs:00000000-0000-0000-0000-000000000000_00000000-0000-0000-0000-000000000001", "scp": 1792, "csi": str(now),
              "exp": now + 3600, "rgn": "emea", "acsScope": "voip", "resourceId": "00000000-0000-0000-0000-000000000000", "iat": now}
    return {"token": f"{b64({'alg': 'RS256', 'kid': 'probe', 'typ': 'JWT'})}.{b64(claims)}.cHJvYmU", "expiresOn": (now + 3600) * 1000}


class MadeUpIdentity:
    async def create(self, minutes=60):
        return "8:acs:00000000-0000-0000-0000-000000000000_00000000-0000-0000-0000-000000000001", made_up_token()

    async def issue(self, identity, minutes=60):
        return made_up_token()

    async def delete(self, identity):
        return None


class Display:
    """What the provider borrows of the TV display: one page, given back as about:blank."""

    def __init__(self, page):
        self._page = page

    async def page(self):
        return self._page

    async def claim(self):
        return self._page

    async def show_idle(self):
        await self._page.goto("about:blank")


async def probe(context, bundle: Path) -> dict:
    html = ('<!doctype html><meta charset="utf-8"><title>probe</title><script src="/azure-globals.js"></script>'
            '<script src="/acs.js"></script><script src="/probe.js"></script>')

    async def page(_):
        return web.Response(text=html, content_type="text/html", headers=page_policies())

    app = web.Application()
    app.router.add_get("/", page)
    app.router.add_get("/acs.js", lambda _: web.FileResponse(bundle))
    app.router.add_get("/azure-globals.js", lambda _: web.FileResponse(PAGE_DIR / "azure-globals.js"))
    app.router.add_get("/probe.js", lambda _: web.FileResponse(HERE / "probe.js"))
    runner = web.AppRunner(app)
    await runner.setup()
    await web.TCPSite(runner, "127.0.0.1", 0).start()
    port = runner.addresses[0][1]
    requests = []
    tab = await context.new_page()
    tab.on("request", lambda r: requests.append(r.url))
    tab.on("websocket", lambda w: requests.append(w.url))
    await tab.goto(f"http://localhost:{port}/")
    for _ in range(1200):
        if await tab.evaluate("() => !!(window.__probe && window.__probe.done)"):
            break
        await asyncio.sleep(0.5)
    result = await tab.evaluate("() => window.__probe")
    await tab.close()
    await runner.cleanup()
    result["hosts"] = sorted({u.split("/")[2] for u in requests if "://" in u and "localhost" not in u and "127.0.0.1" not in u})
    return result


async def provider_join(context, bundle: Path) -> dict:
    page = await context.new_page()
    provider = TeamsProvider(TeamsCredentials("https://example.communication.azure.com", "a2V5"), library=lambda: bundle,
                             room_name="Croom experiment", display=Display(page), identity=MadeUpIdentity())
    await provider.initialize()
    said = {}
    try:
        await provider.join_meeting(LINK, display_name="Croom experiment", camera_on=True, mic_on=False)
        said["joined"] = True
    except Exception as e:  # noqa: BLE001 - what the provider said is the result
        said["refused"] = f"{type(e).__name__}: {e}"
    said["state"] = provider.state.value
    said["page"] = page.url
    await provider.shutdown()
    return said


async def main(out: Path) -> None:
    with tempfile.TemporaryDirectory() as folder:
        state = await teams_library.download(Path(folder))
        bundle = teams_library.bundle_path(Path(folder))
        async with async_playwright() as p:
            browser = await p.chromium.launch(args=ARGS)
            context = await browser.new_context(permissions=["camera", "microphone"])
            result = {"library": state, "probe": await probe(context, bundle), "provider": await provider_join(context, bundle)}
            await browser.close()
    out.write_text(json.dumps(result, indent=1))
    print(json.dumps({"provider": result["provider"], "violations": result["probe"]["violations"], "hosts": result["probe"]["hosts"],
                      "joins": [s for s in result["probe"]["steps"] if s["name"].startswith("join")]}, indent=1))


if __name__ == "__main__":
    asyncio.run(main(Path(sys.argv[1] if len(sys.argv) > 1 else "teams-real-library.json")))
