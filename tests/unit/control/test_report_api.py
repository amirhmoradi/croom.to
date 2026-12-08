"""Report a problem at the room's routes (spec 2026-12-08 report a problem, sections 3.1, 3.5 and 3.9): /api/status says it is on and
the last report, and nothing while it is off; POST /api/report answers what happened, in codes the page words; the facts are gathered
from the room's own blocks and nothing of a meeting's title leaves; the helpdesk key typed in Settings is saved by the root helper's own
job (mode 600) behind the PIN. The helpdesk is a stand-in sender: nothing leaves this machine."""

import asyncio
import json
import os
import stat

import yaml

from croom.control import report as control_report
from croom.core.config import HelpdeskConfig
from croom.report.room import Reporter
from croom.report.send import Outcome, failed
from tests.unit.control.test_service import StubMeeting, client_factory, make_service  # noqa: F401  (client_factory is a fixture)
from tests.unit.control.test_settings_credentials_api import JobsAdmin, admin, pins, unlocked  # noqa: F401  (fixtures)


class Sender:
    def __init__(self, *outcomes):
        self.outcomes = list(outcomes)
        self.sent = []

    async def send(self, report, config, keys):
        self.sent.append(report)
        return self.outcomes.pop(0) if len(self.outcomes) > 1 else self.outcomes[0]


def reporting(sender, enabled=True):
    config = HelpdeskConfig(enabled=enabled, kind="zammad", url="http://help.lan", asset_tag="A-77")
    return lambda _config, gather: Reporter(lambda: config, gather, sender=sender, keys=lambda path: {"token": "t"})


async def test_off_is_no_key_in_the_status_and_a_refusal(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), report=reporting(Sender(Outcome(True)), enabled=False)))
    assert "report" not in await (await client.get("/api/status")).json()
    response = await client.post("/api/report", json={"category": "sound", "note": ""})
    assert response.status == 409 and (await response.json())["code"] == "off"


async def test_the_room_has_report_a_problem_off_by_default(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting()))
    assert "report" not in await (await client.get("/api/status")).json()


async def test_a_report_is_sent_with_the_rooms_facts_and_the_status_names_its_ticket(client_factory):  # noqa: F811
    sender = Sender(Outcome(True, ticket="31001"))
    service = make_service(meeting=StubMeeting(), report=reporting(sender))
    service._title = "Acquisition of Northwind, board only"
    client = await client_factory(service)
    assert (await (await client.get("/api/status")).json())["report"] == {"on": True, "last": None}
    response = await client.post("/api/report", json={"category": "tv", "note": "The TV stays black"})
    assert response.status == 200 and await response.json() == {"sent": True, "ticket": "31001"}
    [report] = sender.sent
    assert report["category"] == "tv" and report["note"] == "The TV stays black"
    assert report["room"]["name"] == "Lab" and report["room"]["location"] == "2nd floor" and report["room"]["assetTag"] == "A-77"
    assert report["software"]["computer"] in ("Raspberry Pi", "PC") and report["now"]["meeting"]["state"]
    assert set(report["log"]) == {"hours", "warnings", "errors"}
    assert "Northwind" not in json.dumps(report)
    last = (await (await client.get("/api/status")).json())["report"]["last"]
    assert last["ticket"] == "31001" and last["state"] == "sent"
    again = await client.post("/api/report", json={"category": "tv", "note": ""})
    body = await again.json()
    assert again.status == 429 and body["code"] == "too_soon" and body["last"]["ticket"] == "31001"


async def test_a_report_kept_for_another_try_and_a_refusal_answer_in_codes(client_factory):  # noqa: F811
    client = await client_factory(make_service(meeting=StubMeeting(), report=reporting(Sender(failed("unreachable", "help.lan")))))
    response = await client.post("/api/report", json={"category": "call", "note": ""})
    assert response.status == 200 and (await response.json())["code"] == "retrying"
    client = await client_factory(make_service(meeting=StubMeeting(), report=reporting(Sender(failed("login", "help.lan")))))
    response = await client.post("/api/report", json={"category": "call", "note": ""})
    body = await response.json()
    assert response.status == 502 and body["code"] == "refused" and "help.lan" not in body["error"]


async def test_a_failure_while_gathering_the_facts_answers_a_code_and_does_not_spend_the_rooms_report(client_factory):  # noqa: F811
    sender = Sender(Outcome(True, ticket="5"))
    service = make_service(meeting=StubMeeting(), report=reporting(sender))
    client = await client_factory(service)

    def broken():
        raise RuntimeError("no status")

    service._status = broken
    response = await client.post("/api/report", json={"category": "tv", "note": ""})
    body = await response.json()
    assert response.status == 500 and body["code"] == "error" and body["sent"] is False and sender.sent == []
    del service._status
    response = await client.post("/api/report", json={"category": "tv", "note": ""})
    assert response.status == 200 and (await response.json())["ticket"] == "5"


class SlowHelper:
    """A root helper that takes `seconds` for each answer."""

    def __init__(self, seconds):
        self.seconds = seconds

    def available(self):
        return True

    async def call(self, job, **args):
        await asyncio.sleep(self.seconds)
        return {"version": "abc", "installed": "2026-12-01"} if job == "version" else {"result": "ok"}


async def test_the_helpers_two_answers_are_waited_for_together_under_one_wait(client_factory, monkeypatch):  # noqa: F811
    monkeypatch.setattr(control_report, "HELPER_WAIT_S", 0.3)
    service = make_service(meeting=StubMeeting(), report=reporting(Sender(Outcome(True))))
    service._admin = SlowHelper(0.2)               # each answer within the wait, both together within it too
    software = await service._report._helper_software()
    assert software["version"] == "abc" and software["update"] == {"result": "ok"}
    service._admin = SlowHelper(0.5)               # neither within it: the report goes without them, in one wait's time
    started = asyncio.get_running_loop().time()
    assert await service._report._helper_software() is None
    assert asyncio.get_running_loop().time() - started < 0.45


async def test_the_report_route_takes_json_only_and_a_known_category(client_factory):  # noqa: F811
    sender = Sender(Outcome(True))
    client = await client_factory(make_service(meeting=StubMeeting(), report=reporting(sender)))
    assert (await client.post("/api/report", data="category=sound")).status == 415
    response = await client.post("/api/report", json={"category": "nonsense"})
    assert response.status == 400 and (await response.json())["code"] == "category"
    assert (await client.post("/api/report", json={"category": 3})).status == 400
    assert sender.sent == []


async def test_the_helpdesk_key_typed_in_settings_is_saved_mode_600_behind_the_pin(client_factory, admin, pins, unlocked):  # noqa: F811
    client = await client_factory(make_service(pin_store=pins, admin=admin, config_file=str(admin.config), meeting=StubMeeting()))
    path = "/api/settings/credentials/helpdesk/typed"
    response = await client.post(path, json={"token": "abc"})
    assert response.status == 401 and admin.calls == []
    response = await client.post(path, json={"token": "a b"}, headers=unlocked)
    assert response.status == 400 and set((await response.json())["errors"]) == {"token"} and admin.calls == []
    response = await client.post(path, json={"token": "glpi-key", "app_token": "app"}, headers=unlocked)
    body = await response.json()
    assert response.status == 200 and body["summary"] == "Helpdesk key: a token and GLPI's App-Token"
    saved = admin.paths.config_dir / "helpdesk-credentials.json"
    assert json.loads(saved.read_text()) == {"helpdesk_token": "glpi-key", "glpi_app_token": "app"}
    assert stat.S_IMODE(os.stat(saved).st_mode) == 0o600
    assert yaml.safe_load(admin.config.read_text())["helpdesk"]["credentials_path"] == str(saved)
    await client.post(path, json={"token": "", "mail_password": "relay pass"}, headers=unlocked)
    assert json.loads(saved.read_text()) == {"helpdesk_token": "glpi-key", "glpi_app_token": "app", "helpdesk_mail_password": "relay pass"}
    listed = await (await client.get("/api/settings/credentials", headers=unlocked)).json()
    assert listed["helpdesk"]["summary"] == "Helpdesk key: a token and GLPI's App-Token and the mail relay's password"
    assert "glpi-key" not in json.dumps(listed) and "relay pass" not in json.dumps(listed)
