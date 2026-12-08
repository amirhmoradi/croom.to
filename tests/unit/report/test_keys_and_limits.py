"""The helpdesk's key file (spec 2026-12-08 report a problem, section 3.5), the limits and the tries again (3.9), and the log's two
numbers (3.4), each on a clock of the test's own. No network."""

import json
import logging

import pytest

from croom.report import keys
from croom.report.limits import AGAIN_AFTER_S, DAY_S, INTERVAL_S, KEPT, PER_DAY, Kept, Limits, Queue
from croom.report.log import LogCount
from croom.settings import credentials


class Clock:
    def __init__(self, now=1_000_000.0):
        self.now = now

    def __call__(self):
        return self.now


# --- the key file


def test_a_key_file_holds_a_token_an_app_token_or_the_relays_password_under_names_of_its_own():
    assert keys.problem_with({"helpdesk_token": "abc"}) is None
    assert keys.problem_with({"helpdesk_token": "abc", "glpi_app_token": "def"}) is None
    assert keys.problem_with({"helpdesk_mail_password": "a pass phrase"}) is None
    assert "holds nothing" in keys.problem_with({"password": "x"})
    assert "no helpdesk_token" in keys.problem_with({"glpi_app_token": "def"})
    assert "with no spaces" in keys.problem_with({"helpdesk_token": "a b"})
    assert keys.summary({"helpdesk_token": "abc", "glpi_app_token": "d"}) == "Helpdesk key: a token and GLPI's App-Token"
    assert keys.summary({"helpdesk_mail_password": "p"}) == "Helpdesk key: the mail relay's password"


def test_typed_keys_keep_what_is_left_blank_and_never_repeat_a_value():
    current = {"helpdesk_token": "old-token", "glpi_app_token": "old-app"}
    data = json.loads(keys.typed("", "", "relay pass", current))
    assert data == {"helpdesk_token": "old-token", "glpi_app_token": "old-app", "helpdesk_mail_password": "relay pass"}
    assert json.loads(keys.typed(" new ", None, None, current))["helpdesk_token"] == "new"
    with pytest.raises(ValueError) as e:
        keys.typed("bad token", "", "", None)
    assert "bad token" not in str(e.value)
    with pytest.raises(ValueError):
        keys.typed("", "", "", None)


def test_read_gives_the_values_or_nothing(tmp_path):
    path = tmp_path / "helpdesk-credentials.json"
    path.write_text(json.dumps({"helpdesk_token": "t", "glpi_app_token": "a"}))
    assert keys.read(str(path)) == {"token": "t", "app_token": "a", "mail_password": ""}
    path.write_text("not json")
    assert keys.read(str(path)) == {"token": "", "app_token": "", "mail_password": ""}
    assert keys.read("") == keys.read(str(tmp_path / "none"))


def test_the_helpdesk_kind_is_saved_like_the_rooms_other_keys_and_is_told_from_them():
    kind = credentials.KINDS["helpdesk"]
    assert (kind.setting, kind.page, kind.file_name) == ("helpdesk.credentials_path", "ai", "helpdesk-credentials.json")
    assert credentials.summary("helpdesk", {"helpdesk_token": "t"}) == "Helpdesk key: a token"
    with pytest.raises(credentials.CredentialError, match="password file"):
        credentials.summary("helpdesk", {"password": "x"})
    with pytest.raises(credentials.CredentialError, match="not the MQTT broker's password"):
        credentials.summary("mqtt", {"helpdesk_token": "t"})
    assert credentials.what_it_is({"helpdesk_mail_password": "p"}) == "a helpdesk key file"


# --- the limits


def test_one_report_in_ten_minutes():
    clock = Clock()
    limits = Limits(clock)
    assert limits.refusal() is None
    limits.take()
    clock.now += INTERVAL_S - 1
    assert limits.refusal() == "too_soon"
    clock.now += 1
    assert limits.refusal() is None


def test_twelve_in_a_day_and_the_day_is_the_last_24_hours():
    clock = Clock()
    limits = Limits(clock)
    for _ in range(PER_DAY):
        assert limits.refusal() is None
        limits.take()
        clock.now += INTERVAL_S
    assert limits.refusal() == "day_limit"
    clock.now = 1_000_000.0 + DAY_S      # the first of them is a day old
    assert limits.refusal() is None


def test_a_kept_report_is_tried_again_after_1_5_15_and_60_minutes_and_three_are_kept_at_most():
    item = Kept({"version": 1}, first_try=100.0)
    dues = []
    while item.due is not None:
        dues.append(item.due - 100.0)
        item.tries += 1
    assert tuple(dues) == AGAIN_AFTER_S == (60, 300, 900, 3600)
    queue = Queue()
    reports = [Kept({"n": n}, first_try=float(n)) for n in range(KEPT + 1)]
    assert [queue.keep(r) for r in reports[:KEPT]] == [None] * KEPT
    assert queue.keep(reports[KEPT]) is reports[0] and len(queue) == KEPT
    assert queue.next_due() == 1.0 + 60
    assert queue.due(62.0) == [reports[1], reports[2]]


# --- the log


def test_the_log_gives_two_numbers_of_the_last_day_and_keeps_no_line():
    clock = Clock()
    count = LogCount(clock)
    log = logging.getLogger("croom.test_report_log")
    log.addHandler(count)
    try:
        log.warning("Join failed for https://zoom.us/j/1?pwd=secret")
        log.error("An error")
        log.critical("Worse")
        log.info("Nothing")
        assert count.counts() == (1, 2)
        assert "pwd" not in repr(count.__dict__)
        clock.now += DAY_S
        assert count.counts() == (0, 0)
    finally:
        log.removeHandler(count)
