"""
The room's key to its Azure Communication Services resource and the Identity API (spec 2026-11-29 Teams, decision 2): the file's two
shapes, what is said of a file that is not a key, the request signature by Microsoft's documented algorithm, and the three calls,
against a stand-in for the resource on the loopback address that checks every signature. Nothing here reaches Microsoft.
"""

import base64
import hashlib
import hmac
import json
from datetime import datetime, timezone

import pytest
from aiohttp import web

from croom.meeting.teams_auth import (
    KEY_REFUSED,
    TeamsAuthError,
    TeamsCredentials,
    TeamsIdentity,
    credentials_from,
    load_teams_credentials,
    parse_connection_string,
    problem_with,
    signed_headers,
    summary,
    teams_not_configured_reason,
)

KEY = base64.b64encode(b"a resource's access key, 32 byt").decode()
ENDPOINT = "https://croom-rooms.communication.azure.com/"


def write(tmp_path, data, name="teams-credentials.json"):
    path = tmp_path / name
    path.write_text(json.dumps(data) if not isinstance(data, str) else data)
    return str(path)


class TestTheFile:
    def test_a_connection_string_as_the_keys_page_shows_it_is_a_key(self, tmp_path):
        path = write(tmp_path, {"connection_string": f"endpoint={ENDPOINT};accesskey={KEY}"})
        assert teams_not_configured_reason(path) is None
        credentials = load_teams_credentials(path)
        assert credentials == TeamsCredentials("https://croom-rooms.communication.azure.com", KEY)
        assert credentials.resource == "croom-rooms"

    def test_the_endpoint_and_the_key_on_their_own_are_a_key(self, tmp_path):
        path = write(tmp_path, {"endpoint": ENDPOINT, "access_key": KEY})
        assert load_teams_credentials(path).endpoint == "https://croom-rooms.communication.azure.com"

    def test_a_connection_string_s_parts_in_any_order_and_case(self):
        assert parse_connection_string(f"AccessKey={KEY}; Endpoint={ENDPOINT}") == (ENDPOINT, KEY)
        assert parse_connection_string("nothing here") == ("", "")

    @pytest.mark.parametrize("data, words", [
        ({}, "it holds no connection string"),
        ({"connection_string": "REPLACE"}, "it holds no connection string"),
        ({"connection_string": f"endpoint=http://croom.communication.azure.com/;accesskey={KEY}"}, "its endpoint is not the resource's https address"),
        ({"connection_string": f"endpoint=https://croom.communication.azure.com/identities;accesskey={KEY}"}, "its endpoint is not"),
        ({"connection_string": f"endpoint=https://user:pw@croom.communication.azure.com/;accesskey={KEY}"}, "its endpoint is not"),
        ({"connection_string": f"endpoint={ENDPOINT}"}, "its access key is missing"),
        ({"endpoint": ENDPOINT, "access_key": "not base64!"}, "its access key is missing or is not the key the Keys page shows"),
    ])
    def test_what_is_wrong_is_said_without_repeating_the_key(self, data, words):
        problem = problem_with(data)
        assert problem and problem.startswith(words)
        assert KEY not in problem

    def test_a_missing_or_unreadable_file_is_said(self, tmp_path):
        assert teams_not_configured_reason("") == "no teams_credentials_path in the config"
        assert "not found or unreadable" in teams_not_configured_reason(str(tmp_path / "nothing.json"))
        assert "not a JSON object" in teams_not_configured_reason(write(tmp_path, "[1, 2]"))
        with pytest.raises(TeamsAuthError, match="not found"):
            load_teams_credentials(str(tmp_path / "nothing.json"))

    def test_settings_is_told_which_resource_the_key_is_for_and_nothing_of_the_key(self):
        said = summary({"connection_string": f"endpoint={ENDPOINT};accesskey={KEY}"})
        assert said == "Key for croom-rooms" and KEY not in said

    def test_port_443_is_the_host_itself(self):
        assert credentials_from({"endpoint": "https://croom.communication.azure.com:443/", "access_key": KEY}).host == "croom.communication.azure.com"


class TestTheSignature:
    def test_it_is_microsoft_s_documented_hmac_over_the_verb_path_date_host_and_content_hash(self):
        body = b'{"createTokenWithScopes":["voip"],"expiresInMinutes":60}'
        now = datetime(2026, 11, 30, 9, 5, 7, tzinfo=timezone.utc)
        headers = signed_headers("POST", "https://croom.communication.azure.com/identities?api-version=2023-10-01", body, KEY, now)
        assert headers["x-ms-date"] == "Mon, 30 Nov 2026 09:05:07 GMT"
        digest = base64.b64encode(hashlib.sha256(body).digest()).decode()
        assert headers["x-ms-content-sha256"] == digest
        to_sign = f"POST\n/identities?api-version=2023-10-01\nMon, 30 Nov 2026 09:05:07 GMT;croom.communication.azure.com;{digest}"
        signature = base64.b64encode(hmac.new(base64.b64decode(KEY), to_sign.encode(), hashlib.sha256).digest()).decode()
        assert headers["Authorization"] == f"HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature={signature}"

    def test_a_request_without_a_body_hashes_the_empty_body(self):
        headers = signed_headers("DELETE", "https://croom.communication.azure.com/identities/x?api-version=2023-10-01", b"", KEY)
        assert headers["x-ms-content-sha256"] == base64.b64encode(hashlib.sha256(b"").digest()).decode()


class Resource:
    """A stand-in for the Identity API of an Azure Communication Services resource: it recomputes each request's signature by the
    documented algorithm and refuses one that does not match, as the real service says it does."""

    def __init__(self, key=KEY, status=None):
        self.key = key
        self.status = status
        self.requests = []
        self.identities = set()
        self.runner = None
        self.port = None

    def check(self, request, body):
        date = request.headers.get("x-ms-date", "")
        digest = base64.b64encode(hashlib.sha256(body).digest()).decode()
        if request.headers.get("x-ms-content-sha256") != digest:
            return False
        to_sign = f"{request.method}\n{request.raw_path}\n{date};{request.host};{digest}"
        signature = base64.b64encode(hmac.new(base64.b64decode(self.key), to_sign.encode(), hashlib.sha256).digest()).decode()
        return request.headers.get("Authorization") == f"HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature={signature}"

    async def handle(self, request):
        body = await request.read()
        self.requests.append((request.method, request.raw_path, json.loads(body) if body else None))
        if self.status:
            return web.json_response({"error": {"code": "Nope", "message": "The stand-in says no"}}, status=self.status)
        if not self.check(request, body):
            return web.json_response({"error": {"code": "Denied", "message": "Denied by the stand-in"}}, status=401)
        if request.query.get("api-version") != "2023-10-01":
            return web.json_response({"error": {"code": "BadVersion", "message": "api-version"}}, status=400)
        token = {"token": f"token-{len(self.requests)}", "expiresOn": "2026-11-30T10:05:07.3244584+00:00"}
        if request.method == "POST" and request.path == "/identities":
            identity = f"8:acs:resource_{len(self.identities) + 1:04d}"
            self.identities.add(identity)
            return web.json_response({"identity": {"id": identity}, "accessToken": token}, status=201)
        if request.method == "POST" and request.path.endswith("/:issueAccessToken"):
            identity = request.match_info["identity"]
            if identity not in self.identities:
                return web.json_response({"error": {"code": "NotFound", "message": "No such identity"}}, status=404)
            return web.json_response(token)
        if request.method == "DELETE":
            self.identities.discard(request.match_info["identity"])
            return web.Response(status=204)
        return web.Response(status=404)

    async def start(self):
        app = web.Application()
        app.router.add_post("/identities", self.handle)
        app.router.add_post("/identities/{identity}/:issueAccessToken", self.handle)
        app.router.add_delete("/identities/{identity}", self.handle)
        self.runner = web.AppRunner(app)
        await self.runner.setup()
        site = web.TCPSite(self.runner, "127.0.0.1", 0)
        await site.start()
        self.port = self.runner.addresses[0][1]
        return TeamsCredentials(f"http://127.0.0.1:{self.port}", KEY)

    async def stop(self):
        await self.runner.cleanup()


@pytest.fixture
async def resource():
    stand_in = Resource()
    stand_in.credentials = await stand_in.start()
    yield stand_in
    await stand_in.stop()


class TestTheIdentityApi:
    async def test_a_join_gets_a_new_identity_and_a_voip_token_for_an_hour(self, resource):
        identity, token = await TeamsIdentity(resource.credentials).create()
        assert identity == "8:acs:resource_0001"
        assert token == {"token": "token-1", "expiresOn": int(datetime(2026, 11, 30, 10, 5, 7, 324458, tzinfo=timezone.utc).timestamp() * 1000)}
        assert resource.requests == [("POST", "/identities?api-version=2023-10-01", {"createTokenWithScopes": ["voip"], "expiresInMinutes": 60})]

    async def test_a_token_is_renewed_for_the_same_identity_and_the_identity_is_deleted_after(self, resource):
        api = TeamsIdentity(resource.credentials)
        identity, _ = await api.create()
        renewed = await api.issue(identity)
        assert renewed["token"] == "token-2"
        await api.delete(identity)
        assert resource.identities == set()
        assert [method for method, _, _ in resource.requests] == ["POST", "POST", "DELETE"]
        assert resource.requests[1][1] == "/identities/8%3Aacs%3Aresource_0001/:issueAccessToken?api-version=2023-10-01"
        assert resource.requests[1][2] == {"scopes": ["voip"], "expiresInMinutes": 60}

    async def test_a_key_the_resource_does_not_accept_is_said_so(self, resource):
        wrong = TeamsCredentials(resource.credentials.endpoint, base64.b64encode(b"another key entirely").decode())
        with pytest.raises(TeamsAuthError) as refused:
            await TeamsIdentity(wrong).create()
        assert str(refused.value) == KEY_REFUSED and refused.value.refused is True

    async def test_another_refusal_says_the_resource_s_words_and_status(self, resource):
        resource.status = 429
        with pytest.raises(TeamsAuthError, match=r"did not make an identity for the room \(HTTP 429: The stand-in says no\)"):
            await TeamsIdentity(resource.credentials).create()

    async def test_a_resource_that_cannot_be_reached_is_said(self):
        with pytest.raises(TeamsAuthError, match="could not reach its Azure Communication Services resource"):
            await TeamsIdentity(TeamsCredentials("http://127.0.0.1:9", KEY), timeout=2).create()

    async def test_deleting_an_identity_that_is_gone_already_is_not_an_error(self, resource):
        await TeamsIdentity(resource.credentials).delete("8:acs:resource_9999")
