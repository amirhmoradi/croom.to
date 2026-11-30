"""The loopback site that hosts the room's page for a Jitsi Meet meeting (spec 2026-11-29, decision 9): the page is served for one
server of the room's list, with a policy that names that server alone; the join's parameters are handed out once and never
cached; and only the room's own browser is answered."""

from unittest import mock

from aiohttp.test_utils import TestClient, TestServer, make_mocked_request

from croom.meeting.providers.jitsi_site import DELEGATED, PAGE_DIR, WITHHELD, JitsiSite, page_policies

SERVERS = ["meet.example.org", "jitsi.example.com:8443"]


async def client_for(site):
    client = TestClient(TestServer(site.create_app()))
    await client.start_server()
    return client


def directives(policy):
    return {name: values for name, _, values in (part.strip().partition(" ") for part in policy.split(";"))}


async def test_the_page_is_served_for_a_server_of_the_room_s_list_with_a_policy_that_names_it_alone():
    client = await client_for(JitsiSite(SERVERS))
    try:
        page = await client.get("/meeting", params={"server": "meet.example.org"})
        assert page.status == 200 and page.headers["Content-Type"].startswith("text/html")
        body = await page.text()
        assert 'src="/static/meeting.js"' in body
        assert "https://" not in body                      # the page itself names no server: its script loads the join's, under the policy
        csp = directives(page.headers["Content-Security-Policy"])
        assert csp["default-src"] == "'none'"
        assert csp["script-src"] == "'self' https://meet.example.org"
        assert csp["frame-src"] == "https://meet.example.org"
        assert csp["connect-src"] == "'self'"
        assert csp["base-uri"] == "'none'" and csp["form-action"] == "'none'" and csp["frame-ancestors"] == "'none'"
        assert "jitsi.example.com" not in page.headers["Content-Security-Policy"]     # the room's other server is not this join's
        assert "*" not in page.headers["Content-Security-Policy"] and "unsafe-eval" not in page.headers["Content-Security-Policy"]
        assert page.headers["Referrer-Policy"] == "no-referrer" and page.headers["X-Content-Type-Options"] == "nosniff"
        script = await client.get("/static/meeting.js")
        assert script.status == 200 and "croomJitsi" in await script.text()
    finally:
        await client.close()


async def test_a_server_on_a_port_is_named_with_its_port():
    client = await client_for(JitsiSite(SERVERS))
    try:
        page = await client.get("/meeting", params={"server": "jitsi.example.com:8443"})
        assert directives(page.headers["Content-Security-Policy"])["frame-src"] == "https://jitsi.example.com:8443"
    finally:
        await client.close()


async def test_the_room_s_camera_and_microphone_are_handed_to_that_server_and_the_screen_to_nobody():
    permissions = dict(part.strip().split("=", 1) for part in page_policies("meet.example.org")["Permissions-Policy"].split(", "))
    for feature in ("camera", "microphone", "speaker-selection", "autoplay", "fullscreen"):
        assert feature in DELEGATED and permissions[feature] == '(self "https://meet.example.org")', feature
    for feature in ("display-capture", "geolocation", "usb"):
        assert feature in WITHHELD and permissions[feature] == "()", feature


async def test_the_page_is_not_served_for_a_server_the_room_does_not_name():
    client = await client_for(JitsiSite(SERVERS))
    try:
        for server in ("evil.example", "sub.meet.example.org", "meet.example.org.evil.example", "https://meet.example.org", "MEET.example.org",
                       "meet.example.org:8443", "meet.example.org evil.example", "meet.example.org; script-src *", "", "*"):
            page = await client.get("/meeting", params={"server": server})
            assert page.status == 404, server
            assert page.headers["Content-Security-Policy"] == "default-src 'none'", server
            assert server == "" or server not in page.headers["Content-Security-Policy"]
        assert (await client.get("/meeting")).status == 404
    finally:
        await client.close()


async def test_a_room_with_no_server_serves_no_page():
    client = await client_for(JitsiSite([]))
    try:
        assert (await client.get("/meeting", params={"server": "meet.example.org"})).status == 404
    finally:
        await client.close()


async def test_join_parameters_are_served_once_and_never_cached():
    # The answer may carry the server's token and the meeting's password, and the TV's browser keeps a persistent profile
    site = JitsiSite(SERVERS)
    token = site.register_join({"domain": "meet.example.org", "roomName": "WeeklyReview", "jwt": "a.b.c", "password": "4821"})
    client = await client_for(site)
    try:
        first = await client.get(f"/join/{token}")
        assert first.status == 200 and (await first.json())["jwt"] == "a.b.c"
        second = await client.get(f"/join/{token}")
        assert second.status == 404 and (await client.get("/join/never-issued")).status == 404
        for response in (first, second):
            assert response.headers["Cache-Control"] == "no-store" and response.headers["Pragma"] == "no-cache"
    finally:
        await client.close()


async def test_a_join_given_up_before_its_page_loaded_leaves_nothing_waiting():
    site = JitsiSite(SERVERS)
    token = site.register_join({"domain": "meet.example.org", "jwt": "a.b.c"})
    site.forget_joins()
    client = await client_for(site)
    try:
        assert (await client.get(f"/join/{token}")).status == 404
    finally:
        await client.close()


async def test_tokens_are_unguessable_and_the_page_s_address_keeps_them_from_every_server():
    site = JitsiSite(SERVERS)
    tokens = {site.register_join({"n": i}) for i in range(20)}
    assert len(tokens) == 20 and all(len(token) >= 24 for token in tokens)
    site.port = 4321
    address = site.meeting_url("meet.example.org", "the-token")
    assert address == "http://127.0.0.1:4321/meeting?server=meet.example.org#the-token"      # the fragment reaches no server and no log


async def test_other_peers_are_refused():
    site = JitsiSite(SERVERS)
    transport = mock.Mock()
    transport.get_extra_info = lambda name, default=None: ("10.0.0.5", 51000) if name == "peername" else default
    request = make_mocked_request("GET", "/meeting?server=meet.example.org", transport=transport)
    called = []

    async def handler(req):
        called.append(req)

    response = await site._loopback_only(request, handler)
    assert response.status == 403 and called == []


async def test_the_site_listens_on_the_loopback_address_only():
    site = JitsiSite(SERVERS)
    port = await site.start()
    try:
        assert site.url() == f"http://127.0.0.1:{port}/meeting"
        assert [address[0] for address in site._runner.addresses] == ["127.0.0.1"]
    finally:
        await site.stop()
    assert site.port is None


def test_the_page_s_files_are_the_room_s_own():
    assert sorted(path.name for path in PAGE_DIR.iterdir()) == ["meeting.html", "meeting.js"]
    script = (PAGE_DIR / "meeting.js").read_text(encoding="utf-8")
    assert '"https://" + params.domain + "/external_api.js"' in script       # the one thing loaded from elsewhere, and from where
    assert "eval(" not in script and "innerHTML" not in script
