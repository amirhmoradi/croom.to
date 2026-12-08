"""The room's reporter (spec 2026-12-08 report a problem, section 3.9): the answers the page gets, the limits, the reports kept and tried
again 1, 5, 15 and 60 minutes after the first try, what is tried again and what is not, all on a clock of the test's own and with a
stand-in for the sender. And the rule that the report's modules reach nothing of the camera, the pictures, the notes' recorder or the
TV's frames."""

import ast
import asyncio
from pathlib import Path

import croom.report
from croom.core.config import HelpdeskConfig
from croom.report.room import Reporter
from croom.report.send import Outcome, failed
from tests.unit.report.room_facts import facts


class Clock:
    def __init__(self):
        self.now = 1_000_000.0

    def __call__(self):
        return self.now

    async def sleep(self, seconds):
        self.now += seconds
        await asyncio.sleep(0)


class Sender:
    """Answers each try with the next outcome it is given (the last again once they run out), and keeps the reports it was given."""

    def __init__(self, *outcomes):
        self.outcomes = list(outcomes)
        self.sent = []

    async def send(self, report, config, keys):
        self.sent.append((report, keys))
        return self.outcomes.pop(0) if len(self.outcomes) > 1 else self.outcomes[0]


def reporter(sender, clock, config=None):
    config = config or HelpdeskConfig(enabled=True, kind="glpi", url="http://glpi.lan/apirest.php", credentials_path="/etc/croom/k.json")

    async def gather(category, note):
        return facts(category=category, note=note)

    return Reporter(lambda: config, gather, sender=sender, keys=lambda path: {"token": "t" if path else ""}, clock=clock,
                    sleep=clock.sleep), config


async def settle(times=20):
    for _ in range(times):
        await asyncio.sleep(0)


async def test_a_sent_report_answers_its_ticket_and_the_status_names_it():
    clock = Clock()
    sender = Sender(Outcome(True, ticket="1234"))
    room, _ = reporter(sender, clock)
    assert room.status() == {"on": True, "last": None}
    assert await room.report("sound", "It crackles") == {"sent": True, "ticket": "1234"}
    report, keys = sender.sent[0]
    assert report["category"] == "sound" and report["note"] == "It crackles" and keys == {"token": "t"}
    assert room.status()["last"]["ticket"] == "1234" and room.status()["last"]["state"] == "sent"


async def test_off_is_no_status_and_a_refusal():
    clock = Clock()
    room, config = reporter(Sender(Outcome(True)), clock, HelpdeskConfig(enabled=False))
    assert room.status() is None
    answer = await room.report("tv", "")
    assert answer["code"] == "off" and not answer["sent"]
    assert (await room.report("nonsense", ""))["code"] == "category"


async def test_a_second_report_within_ten_minutes_names_the_one_before_and_twelve_a_day_at_most():
    clock = Clock()
    room, _ = reporter(Sender(Outcome(True, ticket="7")), clock)
    await room.report("sound", "")
    clock.now += 4 * 60
    soon = await room.report("sound", "again")
    assert soon["code"] == "too_soon" and soon["last"]["ticket"] == "7"
    for _ in range(11):
        clock.now += 10 * 60
        assert (await room.report("camera", ""))["sent"]
    clock.now += 10 * 60
    assert (await room.report("camera", ""))["code"] == "day_limit"


async def test_a_refusal_is_not_tried_again():
    clock = Clock()
    sender = Sender(failed("login", "glpi.lan"))
    room, _ = reporter(sender, clock)
    answer = await room.report("call", "")
    assert answer == {"sent": False, "code": "refused", "error": "glpi.lan refused the room's key: check the helpdesk key in Settings"}
    clock.now += 3 * 3600
    await settle()
    assert len(sender.sent) == 1 and len(room.queue) == 0 and room.status()["last"]["state"] == "refused"


async def test_an_unreachable_helpdesk_is_tried_again_after_1_5_15_and_60_minutes_then_dropped():
    clock = Clock()
    sender = Sender(failed("unreachable", "glpi.lan"))
    room, _ = reporter(sender, clock)
    start = clock.now
    answer = await room.report("sound", "")
    assert answer["sent"] is False and answer["retrying"] is True and answer["code"] == "retrying"
    tried_at = []
    original = sender.send

    async def send(report, config, keys):
        tried_at.append(clock.now - start)
        return await original(report, config, keys)

    sender.send = send
    await settle(200)
    await asyncio.wait_for(room._retrying, 5) if room._retrying else None
    assert tried_at == [60, 300, 900, 3600]
    assert len(room.queue) == 0 and room.status()["last"]["state"] == "dropped"
    assert len({id(r) for r, _ in sender.sent}) == 1 or all(r == sender.sent[0][0] for r, _ in sender.sent)   # the same report each time


async def test_a_kept_report_sent_on_its_second_try_names_its_ticket():
    clock = Clock()
    sender = Sender(failed("busy", "help.lan"), Outcome(True, ticket="31001"))
    room, _ = reporter(sender, clock)
    await room.report("tv", "")
    await asyncio.wait_for(room._retrying, 5)
    assert room.status()["last"] == {"at": room.status()["last"]["at"], "ticket": "31001", "state": "sent"}
    assert len(sender.sent) == 2


async def test_three_reports_are_kept_at_most_and_a_stop_drops_them(caplog):
    clock = Clock()
    gate = asyncio.Event()

    async def never(seconds):
        await gate.wait()

    sender = Sender(failed("unreachable", "glpi.lan"))
    room, _ = reporter(sender, clock)
    room._sleep = never
    for _ in range(4):
        await room.report("sound", "")
        clock.now += 10 * 60
    assert len(room.queue) == 3
    assert "dropped: the room keeps 3 at most" in caplog.text
    await room.stop()
    assert len(room.queue) == 0 and "were dropped: the room software stopped" in caplog.text


async def test_a_report_kept_while_report_a_problem_is_switched_off_is_dropped_at_its_next_try():
    clock = Clock()
    sender = Sender(failed("unreachable", "glpi.lan"))
    room, config = reporter(sender, clock)
    await room.report("sound", "")
    config.enabled = False
    await asyncio.wait_for(room._retrying, 5)
    assert len(sender.sent) == 1 and len(room.queue) == 0


def test_the_report_modules_import_nothing_of_the_camera_the_pictures_the_notes_recorder_or_the_tvs_frames():
    folder = Path(croom.report.__file__).parent
    imported = set()
    for path in folder.glob("*.py"):
        for node in ast.walk(ast.parse(path.read_text())):
            if isinstance(node, ast.ImportFrom) and node.module:
                imported.add(node.module)
            elif isinstance(node, ast.Import):
                imported.update(alias.name for alias in node.names)
    croom_modules = {m for m in imported if m.startswith("croom")}
    assert croom_modules == {"croom.notes", "croom.report", "croom.report.build", "croom.report.limits", "croom.report.send"}
    for forbidden in ("camera", "picture", "recorder", "pieces", "silence", "store", "tv", "devices", "video", "display"):
        assert not any(forbidden in m.split(".") or m.endswith(forbidden) for m in croom_modules), forbidden
