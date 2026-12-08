"""The four ways a report is sent, and Settings' Check of each (spec 2026-12-08 report a problem, sections 3.2, 3.6, 3.7 and 3.10),
against the stand-ins of stand_in.py (GLPI's legacy REST API, Zammad's API, a webhook) and the meeting notes' stand-in relay. No real
helpdesk, relay or mailbox is ever reached; nothing planted in the room (room_facts.py) is in what any of them received."""

import base64
import email
import email.policy
import html
import io
import json
import socket
import ssl

import pytest

from croom.core.config import HelpdeskConfig
from croom.report.build import body, build, subject
from croom.report.send import ATTACHMENT, Sender
from tests.unit.notes.smtp_stand_in import PASSWORD, USER, Relay, certificates
from tests.unit.report.room_facts import SECRETS, facts
from tests.unit.report.stand_in import ACCOUNT, APP_TOKEN, GLPI_KEY, HOOK_TOKEN, ZAMMAD_TOKEN, Glpi, Hook, Zammad

ON_NETWORK, OUTSIDE = ("192.168.1.25",), ("203.0.113.5",)


@pytest.fixture
def report():
    return build(facts())


async def started(stand_in):
    return await stand_in.start()


def config(kind, url="", **changes):
    return HelpdeskConfig(enabled=True, kind=kind, url=url, **changes)


def assert_nothing_planted(text):
    for secret in SECRETS:
        assert secret not in text, secret


# --- GLPI


async def test_glpi_signs_in_with_the_key_opens_the_ticket_and_ends_its_session(report):
    glpi = await started(Glpi())
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url, glpi_urgency=4, glpi_category=12), {"token": GLPI_KEY})
        assert outcome.sent and outcome.ticket == "1234"
        ticket = glpi.tickets[0]
        assert ticket == {"name": subject(report), "content": ticket["content"], "type": 1, "urgency": 4, "itilcategories_id": 12,
                          "_users_id_requester": ACCOUNT}
        assert html.unescape(ticket["content"].replace("<br>", "\n")) == body(report).rstrip("\n")
        assert glpi.killed == ["session-1"] and not glpi.sessions
        assert [(m, p) for m, p, _, _ in glpi.requests] == [("GET", "/apirest.php/initSession/?get_full_session=true"),
                                                           ("POST", "/apirest.php/Ticket/"), ("GET", "/apirest.php/killSession/")]
        assert_nothing_planted(glpi.bodies().replace(GLPI_KEY, ""))
    finally:
        await glpi.close()


async def test_glpi_names_the_rooms_account_as_requester_and_sends_without_one_when_the_session_does_not_say(report):
    # GLPI 12.0.3 and 11.0.14 in containers gave a ticket opened through the API no requester at all: the room names its account,
    # from the glpiID of the session it asked initSession for. A session that does not say it still opens the ticket, with none.
    glpi = await started(Glpi({"no_session"}))
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert outcome.sent and "_users_id_requester" not in glpi.tickets[0]
    finally:
        await glpi.close()


async def test_a_glpi_session_past_64_kib_still_signs_in_names_the_requester_and_is_ended(report):
    # A central profile over many entities has a far larger session than a Self-Service account's 4 KB: read up to 1 MiB of it
    glpi = await started(Glpi({"huge_session"}, interface="central"))
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert outcome.sent and glpi.tickets[0]["_users_id_requester"] == ACCOUNT
        assert glpi.killed == ["session-1"] and not glpi.sessions
        out = io.StringIO()
        assert await Sender().check(config("glpi", glpi.url), {"token": GLPI_KEY}, out) == 0
        assert "central interface" in out.getvalue() and not glpi.sessions
    finally:
        await glpi.close()


async def test_a_glpi_session_past_1_mib_opens_the_ticket_without_a_requester_and_is_ended(report):
    # Past 1 MiB the room takes the session token from the answer's start, names no requester, and ends that session
    glpi = await started(Glpi({"giant_session"}))
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert outcome.sent and "_users_id_requester" not in glpi.tickets[0]
        assert glpi.killed == ["session-1"] and not glpi.sessions
        assert [p for m, p, _, _ in glpi.requests if "initSession" in p] == ["/apirest.php/initSession/?get_full_session=true"]
    finally:
        await glpi.close()


async def test_a_glpi_session_answer_the_room_cannot_read_falls_back_to_a_plain_session(report):
    # A 200 with no session token the room can find: sign in again without asking for the session, as before the requester was named
    glpi = await started(Glpi({"unreadable_session"}))
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert outcome.sent and "_users_id_requester" not in glpi.tickets[0]
        assert [p for m, p, _, _ in glpi.requests] == ["/apirest.php/initSession/?get_full_session=true", "/apirest.php/initSession/",
                                                       "/apirest.php/Ticket/", "/apirest.php/killSession/"]
        assert glpi.killed == ["session-2"]
    finally:
        await glpi.close()


async def test_glpi_without_a_category_leaves_it_to_glpis_rules_and_sends_the_app_token(report):
    glpi = await started(Glpi(app_token=APP_TOKEN))
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY, "app_token": APP_TOKEN})
        assert outcome.sent and "itilcategories_id" not in glpi.tickets[0] and glpi.tickets[0]["urgency"] == 3
        assert all(h.get("App-Token") == APP_TOKEN for _, _, h, _ in glpi.requests)
        missing = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert not missing.sent and not missing.again and "asks for an App-Token" in missing.words
        wrong = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY, "app_token": "nope"})
        assert "refused the App-Token" in wrong.words
    finally:
        await glpi.close()


@pytest.mark.parametrize("misbehave, words, code", [
    ("token_login_off", "does not allow a sign-in with a key", "login"),
    ("no_right", "may not open tickets in GLPI", "right"),
    ("add_fails", "GLPI did not add the ticket", "refused"),
])
async def test_glpis_refusals_are_said_in_the_rooms_words_are_not_tried_again_and_the_session_still_ends(report, misbehave, words, code):
    glpi = await started(Glpi({misbehave}))
    try:
        outcome = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert not outcome.sent and not outcome.again and words in outcome.words and outcome.code == code
        assert not glpi.sessions        # every session it opened was ended, after the failure too
    finally:
        await glpi.close()


async def test_glpi_a_wrong_key_a_207_a_5xx_and_a_redirect(report):
    glpi = await started(Glpi())
    try:
        wrong = await Sender().send(report, config("glpi", glpi.url), {"token": "not-the-key"})
        assert not wrong.sent and not wrong.again and "refused the remote access key" in wrong.words
        glpi.misbehave = {"multi"}
        multi = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert multi.sent and multi.ticket == "1234"
        glpi.misbehave = {"busy"}
        busy = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert not busy.sent and busy.again and busy.code == "busy" and not glpi.sessions
        glpi.misbehave = {"redirect"}
        moved = await Sender().send(report, config("glpi", glpi.url), {"token": GLPI_KEY})
        assert not moved.sent and not moved.again and moved.code == "redirect"
        assert not any("example.net" in p for _, p, _, _ in glpi.requests)
    finally:
        await glpi.close()


async def test_glpi_unreachable_is_tried_again(report):
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    outcome = await Sender().send(report, config("glpi", f"http://127.0.0.1:{port}/apirest.php"), {"token": GLPI_KEY})
    assert not outcome.sent and outcome.again and outcome.code == "unreachable"


async def test_glpis_check_opens_no_ticket_and_warns_of_a_central_profile():
    glpi = await started(Glpi())
    try:
        out = io.StringIO()
        assert await Sender().check(config("glpi", glpi.url), {"token": GLPI_KEY}, out) == 0
        assert "Self-Service (helpdesk interface). No ticket was opened." in out.getvalue() and "Warning" not in out.getvalue()
        assert not glpi.tickets and not glpi.sessions
        glpi.interface = "central"
        out = io.StringIO()
        assert await Sender().check(config("glpi", glpi.url), {"token": GLPI_KEY}, out) == 0
        assert "Warning: this profile has GLPI's central interface" in out.getvalue()
        out = io.StringIO()
        assert await Sender().check(config("glpi", glpi.url), {"token": "nope"}, out) == 1
        assert "refused the remote access key" in out.getvalue()
    finally:
        await glpi.close()


# --- Zammad


async def test_zammad_files_the_ticket_from_the_customer_with_the_report_attached(report):
    zammad = await started(Zammad())
    try:
        outcome = await Sender().send(report, config("zammad", zammad.url, zammad_group="Rooms"), {"token": ZAMMAD_TOKEN})
        assert outcome.sent and outcome.ticket == "31001"
        ticket = zammad.tickets[0]
        assert ticket["title"] == subject(report) and ticket["group"] == "Rooms" and "customer_id" not in ticket
        article = ticket["article"]
        assert {k: article[k] for k in ("type", "sender", "internal", "content_type")} == {
            "type": "web", "sender": "Customer", "internal": False, "content_type": "text/plain"}
        assert article["body"] == body(report)
        [attachment] = article["attachments"]
        assert attachment["filename"] == ATTACHMENT and attachment["mime-type"] == "application/json"
        assert json.loads(base64.b64decode(attachment["data"])) == report
        assert zammad.requests[0][2]["Authorization"] == f"Token token={ZAMMAD_TOKEN}"
        assert_nothing_planted(zammad.bodies().replace(ZAMMAD_TOKEN, ""))
        assert_nothing_planted(base64.b64decode(attachment["data"]).decode())
    finally:
        await zammad.close()


async def test_zammad_a_401_a_422_and_a_server_that_takes_the_bearer_form_only(report):
    zammad = await started(Zammad())
    try:
        wrong = await Sender().send(report, config("zammad", zammad.url), {"token": "nope"})
        assert not wrong.sent and not wrong.again and wrong.code == "login"
        zammad.misbehave = {"no_group"}
        group = await Sender().send(report, config("zammad", zammad.url, zammad_group="Nowhere"), {"token": ZAMMAD_TOKEN})
        assert not group.sent and not group.again and "check the Zammad group in Settings" in group.words
        zammad.misbehave = {"bearer_only"}         # the Token form refused, as the stand-in says: a refusal, not tried again
        bearer = await Sender().send(report, config("zammad", zammad.url), {"token": ZAMMAD_TOKEN})
        assert not bearer.sent and bearer.code == "login" and not bearer.again
    finally:
        await zammad.close()


async def test_zammads_check_reads_the_accounts_roles_and_warns_of_an_agent():
    zammad = await started(Zammad())
    try:
        out = io.StringIO()
        assert await Sender().check(config("zammad", zammad.url), {"token": ZAMMAD_TOKEN}, out) == 0
        assert "roles Customer. No ticket was opened." in out.getvalue() and "Warning" not in out.getvalue()
        zammad.misbehave = {"agent"}
        out = io.StringIO()
        await Sender().check(config("zammad", zammad.url), {"token": ZAMMAD_TOKEN}, out)
        assert "Warning: this account is an agent or an administrator" in out.getvalue()
        assert not zammad.tickets
    finally:
        await zammad.close()


# --- the webhook


async def test_the_webhook_gets_the_json_and_the_bearer_token(report):
    hook = await started(Hook())
    try:
        outcome = await Sender().send(report, config("webhook", hook.url), {"token": HOOK_TOKEN})
        assert outcome.sent and outcome.ticket == ""
        [got] = hook.received
        assert got["auth"] == f"Bearer {HOOK_TOKEN}"
        assert got["json"] == {"event": "problem_report", "report": report, "text": body(report)}
        assert_nothing_planted(hook.bodies().replace(HOOK_TOKEN, ""))
        plain = await Sender().send(report, config("webhook", hook.url), {"token": ""})
        assert plain.sent and hook.received[1]["auth"] is None
    finally:
        await hook.close()


async def test_a_webhooks_redirect_is_refused_and_not_followed_and_a_5xx_is_tried_again(report):
    hook = await started(Hook(misbehave={"redirect"}))
    try:
        moved = await Sender().send(report, config("webhook", hook.url), {})
        assert not moved.sent and not moved.again and moved.code == "redirect" and len(hook.requests) == 1
        hook.misbehave, hook.status = set(), 503
        busy = await Sender().send(report, config("webhook", hook.url), {})
        assert not busy.sent and busy.again
    finally:
        await hook.close()


async def test_the_webhooks_check_sends_no_room_state():
    hook = await started(Hook())
    try:
        out = io.StringIO()
        assert await Sender().check(config("webhook", hook.url), {}, out) == 0
        assert hook.received[0]["json"] == {"event": "check"} and "nothing of the room" in out.getvalue()
    finally:
        await hook.close()


# --- where the helpdesk may be (the meeting notes' rule)


async def test_a_helpdesk_outside_this_network_must_be_https_and_allowed_and_is_judged_when_sent(report):
    outside = Sender(resolver=lambda host: OUTSIDE)
    plain = await outside.send(report, config("zammad", "http://help.example.com"), {"token": ZAMMAD_TOKEN})
    assert not plain.sent and not plain.again and plain.code == "not_https"
    refused = await outside.send(report, config("zammad", "https://help.example.com"), {"token": ZAMMAD_TOKEN})
    assert refused.code == "outside" and "Allow services outside this network" in refused.words
    lost = await Sender(resolver=lambda host: ()).send(report, config("zammad", "https://help.example.com"), {"token": ZAMMAD_TOKEN})
    assert lost.code == "not_found" and lost.again
    keyless = await Sender(resolver=lambda host: ON_NETWORK).send(report, config("glpi", "http://glpi.lan/apirest.php"), {})
    assert keyless.code == "no_key" and not keyless.again
    nowhere = await Sender().send(report, config("webhook", ""), {})
    assert nowhere.code == "no_address"


# --- mail, through the notes' stand-in relay


@pytest.fixture(scope="module")
def paths(tmp_path_factory):
    return certificates(tmp_path_factory.mktemp("relay"))


def mailer(paths, relay):
    authority = str(paths["authority"])
    return Sender(resolver=lambda host: ON_NETWORK, mail_context=lambda: ssl.create_default_context(cafile=authority),
                  dialer=lambda a, p, t: socket.create_connection(("127.0.0.1", relay.port), t))


def mail_config(relay, **changes):
    values = dict(mail_to="helpdesk@example.org", mail_from="rooms@example.org", mail_host="mail.example.org", mail_port=relay.port,
                  mail_user=USER)
    values.update(changes)
    return config("mail", **values)


async def test_the_mail_goes_to_the_helpdesk_over_starttls_with_the_report_attached(paths, report):
    relay = Relay(paths)
    await relay.start()
    try:
        outcome = await mailer(paths, relay).send(report, mail_config(relay), {"mail_password": PASSWORD})
        assert outcome.sent and outcome.ticket == ""
        [got] = relay.received
        assert got["rcpt_to"] == ["helpdesk@example.org"] and got["tls"] and got["user"] == USER
        mail = email.message_from_bytes(got["data"], policy=email.policy.default)
        assert mail["Subject"] == subject(report) and mail["From"] == "rooms@example.org"
        parts = list(mail.walk())
        attachments = [p for p in parts if p.get_filename()]
        assert [p.get_filename() for p in attachments] == [ATTACHMENT]
        assert json.loads(attachments[0].get_content()) == report
        assert mail.get_body(("plain",)).get_content().replace("\r\n", "\n") == body(report)
        assert_nothing_planted(got["data"].decode("utf-8", "replace") + "".join(str(p.get_payload()) for p in parts))
    finally:
        await relay.close()


async def test_a_relay_without_starttls_gets_nothing_and_a_relay_outside_needs_tls_and_the_switch(paths, report):
    relay = Relay(paths, misbehave={"no_starttls"})
    await relay.start()
    try:
        outcome = await mailer(paths, relay).send(report, mail_config(relay), {"mail_password": PASSWORD})
        assert not outcome.sent and not outcome.again and outcome.code == "no_starttls" and not relay.received
        assert "never sends it unencrypted" in outcome.words
    finally:
        await relay.close()
    far = Sender(resolver=lambda host: OUTSIDE)
    clear = await far.send(report, config("mail", mail_to="h@example.org", mail_from="r@example.org", mail_host="smtp.example.com",
                                          mail_security="none"), {})
    assert clear.code == "relay_clear" and not clear.again
    off = await far.send(report, config("mail", mail_to="h@example.org", mail_from="r@example.org", mail_host="smtp.example.com"), {})
    assert off.code == "relay_outside"


async def test_a_busy_relay_is_tried_again_and_the_mail_check_signs_in_and_sends_nothing(paths, report):
    relay = Relay(paths, misbehave={"busy"})
    await relay.start()
    try:
        outcome = await mailer(paths, relay).send(report, mail_config(relay), {"mail_password": PASSWORD})
        assert not outcome.sent and outcome.again
        relay.misbehave = set()
        out = io.StringIO()
        assert await mailer(paths, relay).check(mail_config(relay), {"mail_password": PASSWORD}, out) == 0
        assert "took the connection and the sign-in. No mail was sent." in out.getvalue() and not relay.received
        relay.misbehave = {"refuse_login"}
        out = io.StringIO()
        assert await mailer(paths, relay).check(mail_config(relay), {"mail_password": "wrong"}, out) == 1
        assert "refused the room's user name or password" in out.getvalue()
    finally:
        await relay.close()


async def test_the_check_says_when_report_a_problem_is_off():
    out = io.StringIO()
    assert await Sender().check(HelpdeskConfig(), {}, out) == 1
    assert "Report a problem is off" in out.getvalue()
