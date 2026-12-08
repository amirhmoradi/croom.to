"""The notes sent to a destination the organization names (spec 2026-12-08 notes to your tools), against the stand-in WebDAV server and
webhook receiver (destination_stand_in.py): the rule of where it is, the address judged the one connected to, the file and the body,
the signature held to a value made by Standard Webhooks' own library, and every answer of the spec's section 4.4."""

import base64
import json
import ssl

import pytest

from croom.core.config import NotesConfig
from croom.notes import destination
from croom.notes.destination import MAX_BODY, Sender, file_name, markdown, parse, payload, sign, text_problem, webhook_body, webhook_key
from tests.unit.notes.destination_stand_in import (ACCOUNT_FOLDER, APP_PASSWORD, FILE_DROP, HOOK, NAMES, SHARE_PASSWORD, USER,
                                                   WEBHOOK_SECRET, Destinations)
from tests.unit.notes.smtp_stand_in import certificates

WRITTEN_AT = 1_764_500_000.0
CONTENT = dict(room="Salle 3", notes="- Décidé : la revue est lundi.", words=[{"at": "00:00:05", "where": "In the room", "text": "Lundi."}],
               silent=[{"at": "00:10:00", "until": "00:20:00", "where": "In the room"}], delete_at=WRITTEN_AT + 24 * 3600,
               written_at=WRITTEN_AT)
# Made by Standard Webhooks' reference library (standardwebhooks 1.4.2, in a python:3.12-slim container: experiments/notes-destinations/
# signature_vector.py), for this secret, id, time and body
VECTOR_ID, VECTOR_TS = "msg_0123456789abcdef0123456789abcdef", 1764500000
VECTOR_BODY = '{"type":"meeting_notes.written","timestamp":"2025-11-30T10:53:20Z","data":{"room":"Salle 3","notes":"Décidé : lundi."}}'
VECTOR_SIGNATURE = "v1,1Fqh5tdsCiV/tOnrisOkStRK/CBxUOzM1Fg3E+6uOHU="


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("cloud"), NAMES)


@pytest.fixture
async def cloud(paths):
    stand_in = Destinations(paths)
    await stand_in.start()
    yield stand_in
    await stand_in.close()


def sender(paths, resolver=lambda host: ("127.0.0.1",), **changes):
    waits = []

    async def sleep(seconds):
        waits.append(seconds)

    changes.setdefault("clock", lambda: WRITTEN_AT)
    made = Sender(resolver=resolver, context=lambda: ssl.create_default_context(cafile=str(paths["authority"])), sleep=sleep,
                  timeout=1.0, **changes)
    made.slept = waits
    return made


def webdav(cloud, path=ACCOUNT_FOLDER, user=USER, **changes):
    return NotesConfig(send_kind="webdav", send_address=cloud.address(path), send_user=user, send_name="the Sales team's folder",
                       **changes)


def webhook(cloud, **changes):
    return NotesConfig(send_kind="webhook", send_address=cloud.address(HOOK, "hooks.example.org"), send_name="our automation", **changes)


def test_settings_judges_the_address_with_the_standard_library_alone():
    """The root helper imports Settings' schema with the standard library only: the module's aiohttp is imported when it sends."""
    import subprocess
    import sys
    script = ("import sys; sys.modules['aiohttp'] = None\n"
              "from croom.settings.schema import config_errors\n"
              "print(config_errors({'notes': {'send_address': 'http://203.0.113.5/x'}}).get('notes.send_address'))\n")
    done = subprocess.run([sys.executable, "-c", script], capture_output=True, text=True, timeout=60)
    assert done.returncode == 0, done.stderr
    assert "must start with https://" in done.stdout


class TestTheRule:
    def test_an_address_is_https_or_http_with_a_host_and_nothing_secret_in_it(self):
        assert parse("https://cloud.example.org/remote.php/dav/files/room/Notes/").host == "cloud.example.org"
        assert parse("https://cloud.example.org/public.php/dav/files/abc/").file_drop
        for bad in ("", "ftp://cloud.example.org/", "https://room:pw@cloud.example.org/", "https://cloud.example.org/#x",
                    "https:///nohost", "https://cloud.example.org/a b"):
            assert parse(bad) is None, bad

    def test_settings_refuses_an_outside_address_by_its_text_while_that_is_not_allowed_and_http_outside_always(self):
        assert "switch on Allow services outside this network" in text_problem("https://203.0.113.5/hooks/x", False)
        assert text_problem("https://203.0.113.5/hooks/x", True) is None
        assert "must start with https://" in text_problem("http://203.0.113.5/hooks/x", True)
        assert text_problem("http://192.168.1.20/hooks/x", False) is None          # http:// on this network only
        assert text_problem("https://cloud.example.org/x", False) is None          # a name: placed by what it resolves to

    async def test_an_outside_address_is_refused_before_anything_is_sent(self, cloud, paths):
        sent, code, host = await sender(paths, resolver=lambda host: ("203.0.113.9",)).deliver(
            payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code, host) == (False, "send_outside", "cloud.example.org") and cloud.requests == []

    async def test_allowed_outside_it_is_tried_and_http_outside_is_refused_whatever_the_switch(self, cloud, paths):
        config = NotesConfig(send_kind="webhook", send_address="http://hooks.example.org/x", allow_outside=True)
        sent, code, _ = await sender(paths, resolver=lambda host: ("203.0.113.9",)).deliver(payload("webhook", **CONTENT), config,
                                                                                           WEBHOOK_SECRET)
        assert (sent, code) == (False, "send_clear")

    async def test_the_address_judged_is_the_one_connected_to(self, cloud, paths):
        answers = iter([("127.0.0.1",), ("203.0.113.66",)])        # a second lookup would send the notes outside
        made = sender(paths, resolver=lambda host: next(answers))
        sent, code, _ = await made.deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (True, "sent") and len(cloud.files[ACCOUNT_FOLDER]) == 1

    async def test_a_name_not_found_is_tried_again_as_the_mail_relay_is(self, cloud, paths):
        answers = iter([(), ("127.0.0.1",)])
        made = sender(paths, resolver=lambda host: next(answers))
        sent, code, _ = await made.deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (True, "sent") and made.slept == [30.0]

    async def test_no_redirect_is_followed(self, cloud, paths):
        cloud.misbehave = ["redirect"]
        sent, code, _ = await sender(paths).deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET)
        assert (sent, code) == (False, "answer") and len(cloud.requests) == 1

    async def test_no_proxy_is_taken_from_the_environment(self, cloud, paths, monkeypatch):
        for name in ("HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy", "ALL_PROXY"):
            monkeypatch.setenv(name, "http://127.0.0.1:9")                  # nothing listens there
        sent, code, _ = await sender(paths).deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET)
        assert (sent, code) == (True, "sent")

    async def test_the_certificate_is_checked_on_this_network_too(self, cloud, paths):
        made = Sender(resolver=lambda host: ("127.0.0.1",), context=ssl.create_default_context, sleep=lambda s: None, timeout=1.0)
        sent, code, _ = await made.deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (False, "certificate") and cloud.files[ACCOUNT_FOLDER] == {}


class TestWebDAV:
    async def test_one_markdown_file_named_by_the_room_and_the_minute(self, cloud, paths):
        sent, code, _ = await sender(paths).deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (True, "sent")
        [(name, body)] = cloud.files[ACCOUNT_FOLDER].items()
        assert name == file_name("Salle 3", WRITTEN_AT) and name.endswith(" Salle 3.md")
        text = body.decode("utf-8")
        assert "- Décidé : la revue est lundi." in text and "Written by a language model" in text and "Lundi." in text
        request = cloud.requests[-1]
        assert request["headers"]["Content-Type"] == "text/markdown; charset=utf-8"
        assert request["headers"]["If-None-Match"] == "*" and request["headers"]["X-Requested-With"] == "XMLHttpRequest"

    def test_a_file_name_holds_no_slash_and_no_control_character(self):
        assert "/" not in file_name("Sales/Marketing\\1\x07", WRITTEN_AT) and "\x07" not in file_name("a\x07", WRITTEN_AT)
        assert len(file_name("x" * 300, WRITTEN_AT)) <= len("2025-11-30 11-53 ") + 80 + 3
        assert file_name("", WRITTEN_AT).endswith(" Croom.md") and file_name("Salle 3", WRITTEN_AT, 2).endswith(" Salle 3 (2).md")

    async def test_a_file_drop_takes_the_file_and_the_room_reads_nothing_back(self, cloud, paths):
        sent, code, _ = await sender(paths).deliver(payload("webdav", **CONTENT), webdav(cloud, FILE_DROP, user=""), SHARE_PASSWORD)
        assert (sent, code) == (True, "sent") and len(cloud.files[FILE_DROP]) == 1
        assert [r["method"] for r in cloud.requests] == ["PUT"]                # no GET, no PROPFIND, no MKCOL
        assert "If-None-Match" not in cloud.requests[0]["headers"]               # a file drop renames: the header means nothing there

    async def test_a_name_taken_in_an_account_folder_is_tried_as_two_up_to_nine(self, cloud, paths):
        cloud.files[ACCOUNT_FOLDER][file_name("Salle 3", WRITTEN_AT)] = b"another's"
        cloud.files[ACCOUNT_FOLDER][file_name("Salle 3", WRITTEN_AT, 2)] = b"another's"
        sent, code, _ = await sender(paths).deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (True, "sent") and cloud.files[ACCOUNT_FOLDER][file_name("Salle 3", WRITTEN_AT, 3)].startswith(b"# ")
        assert cloud.files[ACCOUNT_FOLDER][file_name("Salle 3", WRITTEN_AT)] == b"another's"           # never overwritten

    async def test_every_name_taken_ends_the_tries(self, cloud, paths):
        for number in range(1, 10):
            cloud.files[ACCOUNT_FOLDER][file_name("Salle 3", WRITTEN_AT, number)] = b"x"
        sent, code, _ = await sender(paths).deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (False, "names_taken")

    async def test_a_name_taken_after_a_lost_answer_is_the_rooms_own(self, cloud, paths):
        cloud.misbehave = ["lost"]
        made = sender(paths)
        sent, code, _ = await made.deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, code) == (True, "sent_taken") and made.slept == [30.0] and len(cloud.files[ACCOUNT_FOLDER]) == 1

    async def test_a_file_drop_keeps_both_when_an_answer_was_lost(self, cloud, paths):
        cloud.misbehave = ["lost"]
        sent, code, _ = await sender(paths).deliver(payload("webdav", **CONTENT), webdav(cloud, FILE_DROP, user=""), SHARE_PASSWORD)
        assert (sent, code) == (True, "sent") and len(cloud.files[FILE_DROP]) == 2     # the reference says so

    async def test_a_folder_that_does_not_exist_is_a_refusal_that_says_to_make_it(self, cloud, paths):
        config = webdav(cloud, f"/remote.php/dav/files/{USER}/Missing/")
        sent, code, host = await sender(paths).deliver(payload("webdav", **CONTENT), config, APP_PASSWORD)
        assert (sent, code) == (False, "no_folder") and len(cloud.requests) == 1
        assert destination.words_of(code, host) == "The folder does not exist on cloud.example.org: make it, or check the address"

    async def test_a_wrong_password_ends_the_tries(self, cloud, paths):
        made = sender(paths)
        sent, code, _ = await made.deliver(payload("webdav", **CONTENT), webdav(cloud), "wrong")
        assert (sent, code) == (False, "secret_refused") and made.slept == []

    async def test_no_password_is_not_tried(self, cloud, paths):
        sent, code, _ = await sender(paths).deliver(payload("webdav", **CONTENT), webdav(cloud), "")
        assert (sent, code) == (False, "no_secret") and cloud.requests == []

    @pytest.mark.parametrize("answer, code", [("507", "no_room"), ("413", "too_large"), ("500", "temporary")])
    async def test_answers_that_end_or_are_tried_again(self, cloud, paths, answer, code):
        cloud.misbehave = [answer] * 4
        made = sender(paths)
        sent, got, _ = await made.deliver(payload("webdav", **CONTENT), webdav(cloud), APP_PASSWORD)
        assert (sent, got) == (False, code)
        assert made.slept == ([30.0, 90.0, 180.0] if code == "temporary" else [])


class TestWebhook:
    def test_the_signature_is_standard_webhooks_own(self):
        key = webhook_key(WEBHOOK_SECRET)
        assert sign(key, VECTOR_ID, VECTOR_TS, VECTOR_BODY.encode("utf-8")) == VECTOR_SIGNATURE
        assert webhook_key("whsec_" + base64.b64encode(b"short").decode()) is None and webhook_key("not base64!") is None

    async def test_a_signed_json_body_with_the_notes_and_never_the_link(self, cloud, paths):
        item = payload("webhook", **CONTENT)
        sent, code, _ = await sender(paths).deliver(item, webhook(cloud), WEBHOOK_SECRET)
        assert (sent, code) == (True, "sent")
        [got] = cloud.hooks
        body = json.loads(got["body"])
        assert body["type"] == "meeting_notes.written" and body["timestamp"] == "2025-11-30T10:53:20Z"
        assert set(body["data"]) == {"room", "language", "written_at", "room_copy_deleted_at", "notes", "silent", "words", "caution"}
        headers = got["headers"]
        assert headers["webhook-id"] == item.msg_id and item.msg_id.startswith("msg_") and len(item.msg_id) == 36
        assert headers["webhook-timestamp"] == str(int(WRITTEN_AT))
        assert headers["webhook-signature"] == sign(webhook_key(WEBHOOK_SECRET), item.msg_id, int(WRITTEN_AT), got["body"])

    def test_the_words_are_absent_when_they_are_not_kept(self):
        assert "words" not in webhook_body(**{**CONTENT, "words": []})["data"]
        assert "What was said" not in markdown(**{**CONTENT, "words": []})

    async def test_the_same_id_across_tries_and_a_new_timestamp_each(self, cloud, paths):
        cloud.misbehave = ["503", "drop"]
        clock = iter([100.0, 200.0, 300.0])
        made = sender(paths, clock=lambda: next(clock))
        sent, code, _ = await made.deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET)
        assert (sent, code) == (True, "sent")
        ids = {r["headers"]["webhook-id"] for r in cloud.requests}
        stamps = [r["headers"]["webhook-timestamp"] for r in cloud.requests]
        assert len(ids) == 1 and stamps == ["100", "200", "300"]

    async def test_gone_ends_the_tries(self, cloud, paths):
        cloud.misbehave = ["410"]
        sent, code, host = await sender(paths).deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET)
        assert (sent, code) == (False, "gone") and destination.words_of(code, host) == "hooks.example.org says this webhook is gone"

    async def test_a_secret_that_is_not_a_standard_webhooks_one_is_not_tried(self, cloud, paths):
        sent, code, _ = await sender(paths).deliver(payload("webhook", **CONTENT), webhook(cloud), "hunter2")
        assert (sent, code) == (False, "no_secret") and cloud.requests == []

    async def test_a_retry_after_longer_than_the_next_wait_is_waited_for_and_one_past_five_minutes_ends(self, cloud, paths):
        cloud.misbehave = ["429:120"]
        made = sender(paths)
        assert (await made.deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET))[:2] == (True, "sent")
        assert made.slept == [120.0]
        cloud.misbehave = ["429:600"]
        made = sender(paths)
        assert (await made.deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET))[:2] == (False, "temporary")
        assert made.slept == []

    async def test_a_timeout_is_tried_again(self, cloud, paths):
        cloud.misbehave = ["timeout"]
        made = sender(paths)
        assert (await made.deliver(payload("webhook", **CONTENT), webhook(cloud), WEBHOOK_SECRET))[:2] == (True, "sent")
        assert made.slept == [30.0]


class TestSize:
    def test_three_hours_of_words_fit_under_the_cap(self):
        words = [{"at": f"{i // 3600:02d}:{i // 60 % 60:02d}:{i % 60:02d}", "where": "In the room",
                  "text": "Nous avons revu le budget et décidé de reporter la livraison au lundi suivant."} for i in range(0, 3 * 3600, 5)]
        assert sum(len(w["text"].split()) for w in words) > 27000
        for kind in ("webdav", "webhook"):
            assert len(payload(kind, **{**CONTENT, "words": words}).body) < MAX_BODY

    async def test_a_body_over_the_cap_is_not_sent(self, cloud, paths):
        sent, code, _ = await sender(paths).deliver(payload("webhook", **{**CONTENT, "notes": "x" * (MAX_BODY + 1)}), webhook(cloud),
                                                    WEBHOOK_SECRET)
        assert (sent, code) == (False, "too_large") and cloud.requests == []


class TestCheck:
    async def test_send_a_test_leaves_a_short_file(self, cloud, paths):
        sent, code, _ = await sender(paths).test(webdav(cloud), APP_PASSWORD, "Salle 3")
        assert (sent, code) == (True, "sent")
        [name] = cloud.files[ACCOUNT_FOLDER]
        assert name.startswith("Croom test, Salle 3, ") and name.endswith(".md")

    async def test_settings_check_page_sends_a_test_and_says_what_came_back(self, cloud, paths, tmp_path):
        from croom.core.config import Config
        from croom.settings.checks import Checks
        key_file = tmp_path / "notes-credentials.json"
        key_file.write_text(json.dumps({"send_secret": APP_PASSWORD}))
        config = Config()
        config.room.name = "Salle 3"
        config.notes = webdav(cloud, credentials_path=str(key_file))
        answer = await Checks(lambda: config, sender=sender(paths)).run("notes_send")
        assert answer["ok"] is True and answer["text"].startswith("WebDAV folder: cloud.example.org, called “the Sales team's folder”")
        assert APP_PASSWORD not in answer["text"] and len(cloud.files[ACCOUNT_FOLDER]) == 1
        key_file.write_text(json.dumps({"send_secret": "wrong"}))
        answer = await Checks(lambda: config, sender=sender(paths)).run("notes_send")
        assert answer["ok"] is False and "cloud.example.org refused the room's password or secret." in answer["text"]
        config.notes = NotesConfig()
        answer = await Checks(lambda: config).run("notes_send")
        assert answer["ok"] is False and answer["text"].startswith("Send the notes to is Nowhere else")

    async def test_send_a_test_to_a_webhook_has_no_notes(self, cloud, paths):
        sent, _, _ = await sender(paths).test(webhook(cloud), WEBHOOK_SECRET, "Salle 3")
        body = json.loads(cloud.hooks[0]["body"])
        assert sent and body["type"] == "meeting_notes.test" and body["data"] == {"room": "Salle 3"}
