"""
The loopback site of the Teams page (spec 2026-11-29 Teams, decision 9): the room's own browser only, the page's policies, the
library served from where the room keeps it and from nowhere else, and join parameters handed out once and never cached.
"""

import pytest
from aiohttp import ClientSession

from croom.meeting.providers.teams_site import MICROSOFT, TeamsSite, page_policies


@pytest.fixture
async def site(tmp_path):
    bundle = tmp_path / "sdk.bundle.js"
    holder = {"path": None}
    running = TeamsSite(lambda: holder["path"])
    await running.start()
    running.bundle, running.holder = bundle, holder
    yield running
    await running.stop()


async def get(site, path):
    async with ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{site.port}{path}") as response:
            return response.status, dict(response.headers), await response.text()


class TestThePage:
    async def test_the_page_is_addressed_as_localhost_with_the_key_in_the_fragment(self, site):
        assert site.meeting_url("abc") == f"http://localhost:{site.port}/meeting#abc"

    async def test_the_page_runs_its_own_scripts_only_and_reaches_microsoft_s_documented_domains(self, site):
        status, headers, html = await get(site, "/meeting")
        assert status == 200 and '<script src="/static/meeting.js"></script>' in html
        csp = headers["Content-Security-Policy"]
        assert "default-src 'none'" in csp and "script-src 'self';" in csp and "worker-src 'self' blob:" in csp
        assert "frame-src 'none'" in csp and "frame-ancestors 'none'" in csp and "'unsafe-eval'" not in csp
        for domain in MICROSOFT:
            assert f"https://{domain} wss://{domain}" in csp
        assert "cdn" not in csp and "unpkg" not in csp and "jsdelivr" not in csp
        permissions = headers["Permissions-Policy"]
        assert "camera=(self)" in permissions and "microphone=(self)" in permissions
        assert "display-capture=()" in permissions           # the room shares nothing in this version
        assert page_policies() == {key: headers[key] for key in page_policies()}

    async def test_the_library_is_served_from_the_room_s_download_or_not_at_all(self, site):
        status, _, text = await get(site, "/static/acs.js")
        assert status == 404 and "download it in Settings, Meetings" in text
        site.bundle.write_text("window.library = 1;")
        site.holder["path"] = site.bundle
        status, headers, text = await get(site, "/static/acs.js")
        assert status == 200 and text == "window.library = 1;" and headers["Content-Type"].startswith("text/javascript")

    async def test_only_the_page_s_own_scripts_are_served(self, site):
        assert (await get(site, "/static/azure-globals.js"))[0] == 200
        assert (await get(site, "/static/meeting.js"))[0] == 200
        assert (await get(site, "/static/meeting.html"))[0] == 404
        assert (await get(site, "/static/..%2Fteams.py"))[0] == 404


class TestJoins:
    async def test_join_parameters_are_handed_out_once_and_never_cached(self, site):
        key = site.register_join({"token": {"token": "secret", "expiresOn": 1}})
        status, headers, text = await get(site, f"/join/{key}")
        assert status == 200 and '"secret"' in text and headers["Cache-Control"] == "no-store"
        assert (await get(site, f"/join/{key}"))[0] == 404

    async def test_joins_never_fetched_are_forgotten(self, site):
        key = site.register_join({"token": {"token": "secret"}})
        site.forget_joins()
        assert (await get(site, f"/join/{key}"))[0] == 404


async def test_another_machine_is_refused():
    from unittest import mock

    from aiohttp.test_utils import make_mocked_request

    site = TeamsSite(lambda: None)
    transport = mock.Mock()
    transport.get_extra_info = lambda name, default=None: ("192.168.1.20", 51000) if name == "peername" else default
    request = make_mocked_request("GET", "/meeting", transport=transport)
    called = []

    async def handler(req):
        called.append(req)

    response = await site._loopback_only(request, handler)
    assert response.status == 403 and called == []


async def test_the_site_listens_on_the_loopback_address_only():
    site = TeamsSite(lambda: None)
    await site.start()
    try:
        assert [address[0] for address in site._runner.addresses] == ["127.0.0.1"]
    finally:
        await site.stop()
