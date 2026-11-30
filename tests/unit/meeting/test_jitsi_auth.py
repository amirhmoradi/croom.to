"""The key of a Jitsi Meet server that asks for a token (spec 2026-11-29, decision 8): the two shapes of the file, why one cannot be
used, in a sentence that repeats nothing secret, and the token the room signs for a join."""

import base64
import hashlib
import hmac
import json

import pytest

from croom.meeting.jitsi_auth import (
    TOKEN_TTL_S,
    JitsiAuthError,
    JitsiCredentials,
    jitsi_not_configured_reason,
    jitsi_token,
    load_jitsi_credentials,
    problem_with,
    token_room,
)

SECRET = "s3cret-of-the-server"
KEY = {"domain": "meet.example.org", "app_id": "croom", "app_secret": SECRET}
READY = "eyJhbGciOiJSUzI1NiJ9.eyJyb29tIjoiKiJ9.c2lnbmVkLWVsc2V3aGVyZQ"


def write(tmp_path, data):
    path = tmp_path / "jitsi-credentials.json"
    path.write_text(data if isinstance(data, str) else json.dumps(data))
    return str(path)


def decode(part):
    return json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))


class TestTheFile:
    def test_an_application_s_id_and_secret_are_a_key_from_which_the_room_signs(self, tmp_path):
        credentials = load_jitsi_credentials(write(tmp_path, KEY))
        assert credentials == JitsiCredentials(domain="meet.example.org", app_id="croom", app_secret=SECRET)
        assert credentials.signs and jitsi_not_configured_reason(write(tmp_path, KEY)) is None

    def test_a_ready_made_token_is_a_key_too(self, tmp_path):
        credentials = load_jitsi_credentials(write(tmp_path, {"domain": "https://Meet.Example.org/", "token": f" {READY}\n"}))
        assert credentials.domain == "meet.example.org" and credentials.token == READY and not credentials.signs

    def test_the_audience_and_the_subject_may_be_named(self, tmp_path):
        credentials = load_jitsi_credentials(write(tmp_path, dict(KEY, audience="jitsi", sub="meet.jitsi")))
        assert (credentials.audience, credentials.sub) == ("jitsi", "meet.jitsi")

    @pytest.mark.parametrize("data, words", [
        ({"app_id": "croom", "app_secret": SECRET}, "it does not name its server"),
        (dict(KEY, domain="REPLACE_WITH_SERVER"), "it does not name its server"),
        (dict(KEY, domain="not a server"), "its domain is not a server's name (such as meet.example.org)"),
        ({"domain": "meet.example.org"}, "app_id and app_secret missing or still REPLACE"),
        ({"domain": "meet.example.org", "app_id": "croom"}, "app_secret missing or still REPLACE"),
        (dict(KEY, app_secret="REPLACE"), "app_secret missing or still REPLACE"),
        (dict(KEY, token=READY), "it holds both a token and an application's secret: one or the other"),
        ({"domain": "meet.example.org", "token": "not-a-token"}, "its token is not a JSON Web Token"),
    ])
    def test_what_is_wrong_with_a_file_is_said_in_one_sentence_that_repeats_nothing_secret(self, tmp_path, data, words):
        assert words in problem_with(data)
        reason = jitsi_not_configured_reason(write(tmp_path, data))
        assert words in reason and SECRET not in reason and READY not in reason
        with pytest.raises(JitsiAuthError, match="jitsi-credentials.json"):
            load_jitsi_credentials(write(tmp_path, data))

    def test_no_file_and_a_file_that_is_not_json_are_said_too(self, tmp_path):
        assert jitsi_not_configured_reason("") == "no jitsi_credentials_path in the config"
        assert "not found or unreadable" in jitsi_not_configured_reason(str(tmp_path / "nothing.json"))
        assert "is not a JSON object" in jitsi_not_configured_reason(write(tmp_path, "[1, 2]"))
        assert "is not a JSON object" in jitsi_not_configured_reason(write(tmp_path, "not json"))

    def test_a_key_is_for_the_one_server_it_names(self):
        credentials = JitsiCredentials(domain="meet.example.org", app_id="croom", app_secret=SECRET)
        assert credentials.for_server("meet.example.org") and credentials.for_server("MEET.example.org.")
        for other in ("jitsi.example.com", "sub.meet.example.org", "meet.example.org:8443", "meet.example.org.evil.example", ""):
            assert not credentials.for_server(other), other


class TestTheToken:
    def test_the_room_signs_a_token_for_one_meeting_with_its_name_good_for_three_hours(self):
        token = jitsi_token(JitsiCredentials(**KEY), "WeeklyReview", "Room 1", now=1_800_000_000)
        header, payload, signature = token.split(".")
        assert decode(header) == {"alg": "HS256", "typ": "JWT"}
        assert decode(payload) == {
            "iss": "croom", "aud": "croom", "sub": "*", "room": "weeklyreview",
            "iat": 1_800_000_000 - 30, "nbf": 1_800_000_000 - 30, "exp": 1_800_000_000 - 30 + TOKEN_TTL_S,
            "context": {"user": {"name": "Room 1"}},
        }
        assert TOKEN_TTL_S == 3 * 3600
        expected = hmac.new(SECRET.encode(), f"{header}.{payload}".encode(), hashlib.sha256).digest()
        assert base64.urlsafe_b64decode(signature + "=" * (-len(signature) % 4)) == expected     # the server's own check of it
        assert "=" not in token and SECRET not in token

    def test_the_audience_and_the_subject_of_the_file_are_the_token_s(self):
        token = jitsi_token(JitsiCredentials(**KEY, audience="jitsi", sub="meet.jitsi"), "WeeklyReview", "Room 1")
        payload = decode(token.split(".")[1])
        assert (payload["iss"], payload["aud"], payload["sub"]) == ("croom", "jitsi", "meet.jitsi")

    @pytest.mark.parametrize("meeting, room", [
        ("WeeklyReview", "weeklyreview"),
        ("sales/WeeklyReview", "weeklyreview"),                   # a tenant is not part of the meeting's name
        ("Team%20Sync", "team%20sync"),                           # as Jitsi Meet writes a room's name for its server
        ("R%C3%A9union", "r%c3%a9union"),
        ("Weekly_Review-2026", "weekly_review-2026"),
    ])
    def test_the_room_claim_is_the_meeting_s_name_as_jitsi_writes_it(self, meeting, room):
        assert token_room(meeting) == room

    def test_a_ready_made_token_is_sent_as_it_is(self):
        assert jitsi_token(JitsiCredentials(domain="meet.example.org", token=READY), "WeeklyReview", "Room 1") == READY

    def test_a_key_with_nothing_to_sign_with_signs_nothing(self):
        with pytest.raises(JitsiAuthError):
            jitsi_token(JitsiCredentials(domain="meet.example.org"), "WeeklyReview", "Room 1")
