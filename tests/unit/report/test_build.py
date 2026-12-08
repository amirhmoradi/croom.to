"""The report, field by field (spec 2026-12-08 report a problem, section 3.4), its words (3.4.1 and 3.7), from a room made of stand-ins
with every part filled (room_facts.py). No network."""

import json

from croom.report.build import CATEGORIES, NOTE_MAX, PROBLEM_MAX, body, build, clean, note_of, subject
from tests.unit.report.room_facts import AT, BOOKING_TITLE, ORGANIZER, SECRETS, facts


def test_each_field_of_the_report_is_where_it_should_be():
    report = build(facts())
    assert report["version"] == 1 and report["category"] == "sound"
    assert report["note"] == "The speaker crackles when someone talks."
    assert report["time"] == AT.isoformat(timespec="seconds") and report["timeZone"] == "Europe/Paris"
    assert report["room"] == {"name": "Lab", "location": "2nd floor", "assetTag": "A-1234", "address": "http://192.168.1.20:8080/"}
    assert report["software"] == {"croom": "2.0.0-dev", "commit": "abc1234", "installed": "2026-12-01T09:00:00+01:00",
                                  "previous": "def5678", "update": {"state": "done", "at": "2026-12-01T09:00:00+01:00"},
                                  "computer": "Raspberry Pi", "operating_system": "Debian GNU/Linux 13 (trixie)"}
    now = report["now"]
    assert now["meeting"] == {"state": "error", "platform": "zoom"}
    assert now["calendar"] == {"kind": "google", "reached": False, "offline_since": "2026-12-08T09:30:00+01:00"}
    assert now["tv"] == {"set_up": True, "paired": True, "answers": True, "on": False, "refused": False}
    assert (now["speaker"], now["microphone"], now["camera"]) == ("MeetUp Speakerphone", "MeetUp Microphone", "/dev/video0")
    assert now["laptop"] == {"holder": "room", "switching": False}
    assert now["dashboard"] == {"state": "connected", "connected": True}
    assert now["https"] is True and now["building"] == {"connected": False} and now["notes_offered"] is True
    assert report["devices"] == {"devices": [{"id": "a1b2c3d4", "kind": "sign", "name": "Lobby sign", "state": "joined", "online": True,
                                              "seenSecondsAgo": 3, "version": "5", "versionName": "1.5.0", "cannot": ["camera"],
                                              "update": {"state": "failed", "secondsAgo": 120}}],
                                 "refused": 1, "more": 0}
    assert report["log"] == {"hours": 24, "warnings": 3, "errors": 1}
    assert [p["part"] for p in report["problems"]] == ["calendar", "meeting", "dashboard", "key"]   # the timed one first
    assert report["problems"][0]["secondsAgo"] == 34 * 60


def test_parts_a_room_does_not_have_are_said_as_none():
    report = build(facts(laptop={"enabled": False}, dashboard=None, building=None, tv_software={"available": False, "error": "x"},
                         audio={"available": False, "reason": "no devices service"}, problems=[]))
    assert report["now"]["laptop"] is None and report["now"]["dashboard"] is None and report["now"]["building"] is None
    assert report["now"]["speaker"] is None and report["software"]["commit"] == "" and report["software"]["update"] is None
    text = body(report)
    assert "Dashboard: off" in text and "Speaker: none found" in text and "Problems the room has noted\n(none)" in text
    assert "Laptop mode" not in text and "Building systems" not in text


def test_nothing_planted_in_the_room_is_in_the_report_its_body_or_its_subject():
    report = build(facts())
    sent = json.dumps(report) + body(report) + subject(report)
    for secret in SECRETS:
        assert secret not in sent, secret
    assert "7 people" not in sent and '"people"' not in sent


def test_the_problems_words_lose_links_addresses_and_todays_titles_and_are_cut():
    titles = [BOOKING_TITLE, ORGANIZER]
    words = f"Could not book {BOOKING_TITLE.upper()} for {ORGANIZER}:\nsee https://x.example/a?b=c and zoom.us/j/1?pwd=2 or bob@example.net"
    assert clean(words, titles) == "Could not book <booking> for <booking>: see <link> and <link> or <address>"
    long = clean("x" * 1000)
    assert len(long) == PROBLEM_MAX and long.endswith("…")
    assert clean("a\r\nb\tc") == "a b c"


def test_ten_problems_at_most_newest_first_where_a_part_keeps_when():
    many = [("tv", f"problem {n}", None) for n in range(12)] + [("calendar", "late", "2026-12-08T10:00:00+01:00"),
                                                                ("booking", "early", "2026-12-08T08:00:00+01:00")]
    problems = build(facts(problems=many))["problems"]
    assert len(problems) == 10 and [p["words"] for p in problems[:3]] == ["late", "early", "problem 0"]
    assert build(facts(problems=[("secrets", "no such part", None), ("tv", "", None)]))["problems"] == []


def test_the_note_is_the_persons_own_words_cut_to_500_with_its_lines():
    assert note_of("first line\r\nsecond\x07 line") == "first line\nsecond line"
    assert len(note_of("y" * 900)) == NOTE_MAX and note_of(None) == ""


def test_the_subject_and_the_body_are_english_with_a_heading_per_part_and_where_to_read_the_log():
    report = build(facts(category="call"))
    assert subject(report) == "Croom: Call problem in Lab"
    assert subject(build(facts(category="other"))) == "Croom: problem in Lab"
    assert subject(build(facts(category="not one"))) == "Croom: problem in Lab"
    text = body(report)
    for heading in ("What is wrong: Joining or in a call", "The room\n", "Software\n", "Now\n", "Table screens and door signs\n",
                    "Problems the room has noted\n", "The log\n", "journalctl -u croom", "Settings, then Logs"):
        assert heading in text, heading
    assert '- Door sign "Lobby sign" (id a1b2c3d4), joined, online, seen 3 s ago, version 5 (1.5.0), cannot: camera, update failed, 120 s ago' in text
    assert set(CATEGORIES) == {"sound", "camera", "tv", "call", "bookings", "door_sign", "table_screen", "laptop", "other"}
