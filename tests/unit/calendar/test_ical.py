"""
The iCalendar reader and writer of a CalDAV room (spec 2026-12-07 CalDAV, sections 3.4 to 3.8): lines, parameters and text; time
zones (IANA, a name that ends with one, a calendar's own VTIMEZONE, floating, all-day); the recurrence the room expands and the rules
it does not guess at; occurrences the server expanded; and the resources the room writes.
"""

from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import pytest

from croom.calendar import ical

PARIS = ZoneInfo("Europe/Paris")
UTC = timezone.utc


def cal(*events, extra=""):
    body = "".join(f"BEGIN:VEVENT\r\n{e.strip()}\r\nEND:VEVENT\r\n" for e in events)
    return f"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//test//EN\r\n{extra}{body}END:VCALENDAR\r\n"


def read(text, start, end):
    return ical.read_events([text], start, end)


WINDOW = (datetime(2026, 3, 1, tzinfo=UTC), datetime(2026, 5, 1, tzinfo=UTC))


def test_lines_are_unfolded_and_parameters_and_text_read():
    text = cal('UID:a\r\nDTSTART:20260310T090000Z\r\nDTEND:20260310T100000Z\r\nSUMMARY:Board\\, budget\\; plan\r\n  review\r\n'
               'LOCATION;ALTREP="http://x/;a:b":Room 1\r\nDESCRIPTION:Line one\\nhttps://zoom.us/j/123\\\\end')
    (o,) = read(text, *WINDOW).occurrences
    assert o.event.text("SUMMARY") == "Board, budget; plan review"
    assert o.event.get("LOCATION").params["ALTREP"] == "http://x/;a:b" and o.event.text("LOCATION") == "Room 1"
    assert o.event.text("DESCRIPTION") == "Line one\nhttps://zoom.us/j/123\\end"
    assert o.start == datetime(2026, 3, 10, 9, tzinfo=UTC) and o.recurrence_id is None


def test_an_iana_zone_and_a_longer_name_that_ends_with_one():
    text = cal("UID:a\r\nDTSTART;TZID=Europe/Paris:20260310T090000\r\nDTEND;TZID=Europe/Paris:20260310T100000",
               "UID:b\r\nDTSTART;TZID=/mozilla.org/20050126_1/Europe/Paris:20260311T090000\r\nDURATION:PT30M")
    a, b = read(text, *WINDOW).occurrences
    assert a.start == datetime(2026, 3, 10, 8, tzinfo=UTC) and a.end == datetime(2026, 3, 10, 9, tzinfo=UTC)
    assert b.start == datetime(2026, 3, 11, 8, tzinfo=UTC) and b.end - b.start == timedelta(minutes=30)


WINDOWS_ZONE = """BEGIN:VTIMEZONE\r
TZID:W. Europe Standard Time\r
BEGIN:STANDARD\r
DTSTART:16010101T030000\r
TZOFFSETFROM:+0200\r
TZOFFSETTO:+0100\r
RRULE:FREQ=YEARLY;INTERVAL=1;BYDAY=-1SU;BYMONTH=10\r
END:STANDARD\r
BEGIN:DAYLIGHT\r
DTSTART:16010101T020000\r
TZOFFSETFROM:+0100\r
TZOFFSETTO:+0200\r
RRULE:FREQ=YEARLY;INTERVAL=1;BYDAY=-1SU;BYMONTH=3\r
END:DAYLIGHT\r
END:VTIMEZONE\r
"""


def test_a_windows_zone_name_is_read_from_the_calendars_own_vtimezone():
    text = cal('UID:a\r\nDTSTART;TZID="W. Europe Standard Time":20260320T090000\r\nDTEND;TZID="W. Europe Standard Time":20260320T100000',
               'UID:b\r\nDTSTART;TZID="W. Europe Standard Time":20260401T090000\r\nDTEND;TZID="W. Europe Standard Time":20260401T100000',
               extra=WINDOWS_ZONE)
    winter, summer = read(text, *WINDOW).occurrences
    assert winter.start == datetime(2026, 3, 20, 8, tzinfo=UTC)      # +01:00 before the last Sunday of March
    assert summer.start == datetime(2026, 4, 1, 7, tzinfo=UTC)       # +02:00 after it


CUSTOM_EASTERN = """BEGIN:VTIMEZONE\r
TZID:Custom Eastern\r
BEGIN:STANDARD\r
DTSTART:19671029T020000\r
TZOFFSETFROM:-0400\r
TZOFFSETTO:-0500\r
RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10;UNTIL=20061029T060000Z\r
END:STANDARD\r
BEGIN:STANDARD\r
DTSTART:20071104T020000\r
TZOFFSETFROM:-0400\r
TZOFFSETTO:-0500\r
RRULE:FREQ=YEARLY;BYDAY=1SU;BYMONTH=11\r
END:STANDARD\r
BEGIN:DAYLIGHT\r
DTSTART:19870405T020000\r
TZOFFSETFROM:-0500\r
TZOFFSETTO:-0400\r
RRULE:FREQ=YEARLY;BYDAY=1SU;BYMONTH=4;UNTIL=20060402T070000Z\r
END:DAYLIGHT\r
BEGIN:DAYLIGHT\r
DTSTART:20070311T020000\r
TZOFFSETFROM:-0500\r
TZOFFSETTO:-0400\r
RRULE:FREQ=YEARLY;BYDAY=2SU;BYMONTH=3\r
END:DAYLIGHT\r
END:VTIMEZONE\r
"""


def test_a_retired_rule_of_a_vtimezone_ends_at_its_until():
    """A US zone written with its rules before and after 2007: the old last-Sunday-of-October rule ended in 2006."""
    text = cal("UID:e\r\nDTSTART;TZID=Custom Eastern:20261030T100000\r\nDTEND;TZID=Custom Eastern:20261030T110000",
               "UID:w\r\nDTSTART;TZID=Custom Eastern:20261110T100000\r\nDTEND;TZID=Custom Eastern:20261110T110000",
               extra=CUSTOM_EASTERN)
    summer, winter = read(text, datetime(2026, 10, 1, tzinfo=UTC), datetime(2026, 12, 1, tzinfo=UTC)).occurrences
    assert summer.start == datetime(2026, 10, 30, 14, tzinfo=UTC)    # still -04:00: the clocks go back on November 1 now
    assert winter.start == datetime(2026, 11, 10, 15, tzinfo=UTC)


def test_a_vtimezone_rule_the_room_cannot_read_leaves_the_event_out_and_names_the_zone():
    zone = WINDOWS_ZONE.replace("TZID:W. Europe Standard Time", "TZID:Odd Zone").replace(
        "BYDAY=-1SU;BYMONTH=10", "BYDAY=-1SU;BYMONTH=10;BYSETPOS=-1")
    reading = read(cal("UID:o\r\nDTSTART;TZID=Odd Zone:20260320T090000\r\nDURATION:PT1H", extra=zone), *WINDOW)
    assert reading.occurrences == []
    assert any("Odd Zone" in why for why in reading.skipped)


def test_an_unknown_zone_leaves_the_event_out_and_says_why_without_its_text():
    text = cal("UID:a\r\nSUMMARY:Secret plan\r\nDTSTART;TZID=Mars/Olympus:20260310T090000\r\nDURATION:PT1H",
               "UID:b\r\nDTSTART:20260310T090000Z\r\nDURATION:PT1H")
    reading = read(text, *WINDOW)
    assert [o.uid for o in reading.occurrences] == ["b"]
    assert len(reading.skipped) == 1 and "Mars/Olympus" in reading.skipped[0] and "Secret" not in reading.skipped[0]


def test_floating_times_are_the_devices_clock_and_dates_its_midnights():
    text = cal("UID:a\r\nDTSTART:20260310T090000\r\nDTEND:20260310T100000",
               "UID:b\r\nDTSTART;VALUE=DATE:20260312\r\nDTEND;VALUE=DATE:20260313")
    a, b = read(text, *WINDOW).occurrences
    assert a.start == datetime(2026, 3, 10, 9).astimezone() and not a.all_day
    assert b.all_day and b.start == datetime(2026, 3, 12).astimezone() and b.end == datetime(2026, 3, 13).astimezone()


def test_a_weekly_meeting_keeps_its_hour_across_the_change_of_the_clocks():
    text = cal("UID:w\r\nDTSTART;TZID=Europe/Paris:20260302T090000\r\nDTEND;TZID=Europe/Paris:20260302T093000\r\n"
               "RRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=10")
    starts = [o.start.astimezone(PARIS) for o in read(text, *WINDOW).occurrences]
    assert len(starts) == 10 and all(s.hour == 9 and s.minute == 0 for s in starts)
    assert [s.weekday() for s in starts[:4]] == [0, 2, 0, 2]
    assert starts[0].utcoffset() == timedelta(hours=1) and starts[-1].utcoffset() == timedelta(hours=2)
    assert len({o.recurrence_id for o in read(text, *WINDOW).occurrences}) == 10


def test_monthly_by_ordinal_weekday_and_by_last_day_and_yearly_by_month():
    second_tuesday = cal("UID:m\r\nDTSTART:20260113T100000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=MONTHLY;BYDAY=2TU")
    last_friday = cal("UID:f\r\nDTSTART:20260130T100000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=MONTHLY;BYDAY=-1FR")
    last_day = cal("UID:d\r\nDTSTART:20260131T100000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=MONTHLY;BYMONTHDAY=-1")
    yearly = cal("UID:y\r\nDTSTART:20250315T100000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=YEARLY;BYMONTH=3,4")
    assert [o.start.date() for o in read(second_tuesday, *WINDOW).occurrences] == [date(2026, 3, 10), date(2026, 4, 14)]
    assert [o.start.date() for o in read(last_friday, *WINDOW).occurrences] == [date(2026, 3, 27), date(2026, 4, 24)]
    assert [o.start.date() for o in read(last_day, *WINDOW).occurrences] == [date(2026, 3, 31), date(2026, 4, 30)]
    assert [o.start.date() for o in read(yearly, *WINDOW).occurrences] == [date(2026, 3, 15), date(2026, 4, 15)]


def test_yearly_by_month_day_with_no_month_is_that_day_of_every_month():
    """RFC 5545: BYMONTHDAY in a yearly rule with no BYMONTH gives that day of every month of the year."""
    fifteenth = cal("UID:y\r\nDTSTART:20260115T100000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=YEARLY;BYMONTHDAY=15")
    assert [o.start.date() for o in read(fifteenth, *WINDOW).occurrences] == [date(2026, 3, 15), date(2026, 4, 15)]
    december = read(fifteenth, datetime(2026, 12, 1, tzinfo=UTC), datetime(2026, 12, 31, tzinfo=UTC)).occurrences
    assert [o.start.date() for o in december] == [date(2026, 12, 15)]
    friday_13th = cal("UID:f\r\nDTSTART:20260213T100000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=YEARLY;BYMONTHDAY=13;BYDAY=FR")
    assert [o.start.date() for o in read(friday_13th, *WINDOW).occurrences] == [date(2026, 3, 13)]


def test_daily_with_interval_until_and_a_series_from_long_ago():
    every_other = cal("UID:d\r\nDTSTART:20260301T080000Z\r\nDURATION:PT15M\r\nRRULE:FREQ=DAILY;INTERVAL=2;UNTIL=20260309T080000Z")
    assert [o.start.day for o in read(every_other, *WINDOW).occurrences] == [1, 3, 5, 7, 9]
    old = cal("UID:o\r\nDTSTART;TZID=Europe/Paris:20000103T090000\r\nDURATION:PT15M\r\nRRULE:FREQ=DAILY")
    found = read(old, datetime(2026, 3, 9, tzinfo=UTC), datetime(2026, 3, 11, tzinfo=UTC)).occurrences
    assert [o.start.astimezone(PARIS).replace(tzinfo=None) for o in found] == [datetime(2026, 3, 9, 9), datetime(2026, 3, 10, 9)]


def test_exdate_rdate_and_overridden_and_cancelled_occurrences():
    text = cal("UID:s\r\nDTSTART;TZID=Europe/Paris:20260302T090000\r\nDURATION:PT1H\r\nRRULE:FREQ=WEEKLY;COUNT=4\r\n"
               "EXDATE;TZID=Europe/Paris:20260309T090000\r\nRDATE;TZID=Europe/Paris:20260304T150000\r\nSUMMARY:Weekly",
               "UID:s\r\nRECURRENCE-ID;TZID=Europe/Paris:20260316T090000\r\nDTSTART;TZID=Europe/Paris:20260316T110000\r\n"
               "DURATION:PT1H\r\nSUMMARY:Weekly, moved",
               "UID:s\r\nRECURRENCE-ID;TZID=Europe/Paris:20260323T090000\r\nDTSTART;TZID=Europe/Paris:20260323T090000\r\n"
               "DURATION:PT1H\r\nSTATUS:CANCELLED")
    found = read(text, *WINDOW).occurrences
    shown = [(o.start.astimezone(PARIS).strftime("%m-%d %H:%M"), o.event.text("SUMMARY"), o.event.text("STATUS")) for o in found]
    assert shown == [("03-02 09:00", "Weekly", ""), ("03-04 15:00", "Weekly", ""), ("03-16 11:00", "Weekly, moved", ""),
                     ("03-23 09:00", "", "CANCELLED")]
    assert found[2].recurrence_id == "20260316T080000Z"


def test_a_rule_the_room_does_not_know_gives_its_first_occurrence_and_names_the_part():
    text = cal("UID:x\r\nSUMMARY:Hidden\r\nDTSTART:20260302T090000Z\r\nDURATION:PT1H\r\nRRULE:FREQ=MONTHLY;BYDAY=MO,TU;BYSETPOS=-1")
    reading = read(text, *WINDOW)
    assert [o.start for o in reading.occurrences] == [datetime(2026, 3, 2, 9, tzinfo=UTC)]
    assert reading.not_expanded == ["BYSETPOS"]


def test_occurrences_the_server_expanded_are_read_on_their_own():
    text = cal("UID:s\r\nRECURRENCE-ID:20260302T080000Z\r\nDTSTART:20260302T080000Z\r\nDTEND:20260302T090000Z\r\nSUMMARY:Weekly",
               "UID:s\r\nRECURRENCE-ID:20260309T080000Z\r\nDTSTART:20260309T080000Z\r\nDTEND:20260309T090000Z\r\nSUMMARY:Weekly")
    found = read(text, *WINDOW).occurrences
    assert [o.recurrence_id for o in found] == ["20260302T080000Z", "20260309T080000Z"]


def test_a_broken_resource_is_skipped_and_the_rest_read():
    reading = ical.read_events(["BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:a\r\n", cal("UID:b\r\nDTSTART:20260310T090000Z")],
                               *WINDOW)
    assert [o.uid for o in reading.occurrences] == ["b"] and reading.skipped == ["a component that does not end"]


def test_the_booking_the_room_writes_reads_back_and_folds_long_lines():
    text = ical.booking_text("croom-abc@croom", "abc", "Réunion; " + "é" * 60, datetime(2026, 3, 10, 9, tzinfo=UTC),
                             datetime(2026, 3, 10, 9, 30, tzinfo=UTC), "Booked on the Tokyo door sign")
    assert all(len(line.encode("utf-8")) <= 75 for line in text.split("\r\n"))
    assert "ORGANIZER" not in text and "ATTENDEE" not in text and "DTSTART:20260310T090000Z" in text
    (o,) = read(text, *WINDOW).occurrences
    assert o.event.text("SUMMARY") == "Réunion; " + "é" * 60 and o.event.text("X-CROOM-BOOKING") == "abc"
    moved = ical.move_booking(text, "Short", datetime(2026, 3, 10, 9, tzinfo=UTC), datetime(2026, 3, 10, 9, 15, tzinfo=UTC))
    (o,) = read(moved, *WINDOW).occurrences
    assert o.end == datetime(2026, 3, 10, 9, 15, tzinfo=UTC) and o.event.text("SEQUENCE") == "1" and o.uid == "croom-abc@croom"


def test_marking_a_meeting_free_changes_only_that_and_an_occurrence_gets_its_own_event():
    single = cal("UID:a\r\nDTSTART:20260310T090000Z\r\nDTEND:20260310T100000Z\r\nATTENDEE;PARTSTAT=ACCEPTED:mailto:room@x\r\nSUMMARY:A")
    (o,) = read(ical.mark_free(single, None), *WINDOW).occurrences
    assert o.event.text("TRANSP") == "TRANSPARENT" and o.event.get("ATTENDEE").params["PARTSTAT"] == "ACCEPTED"
    assert o.end == datetime(2026, 3, 10, 10, tzinfo=UTC)
    series = cal("UID:s\r\nDTSTART;TZID=Europe/Paris:20260302T090000\r\nDURATION:PT1H\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\nSUMMARY:W")
    freed = ical.mark_free(series, "20260309T080000Z")
    found = read(freed, *WINDOW).occurrences
    assert [o.event.text("TRANSP") for o in found] == ["", "TRANSPARENT", ""]
    assert found[1].start == datetime(2026, 3, 9, 8, tzinfo=UTC) and found[1].end == datetime(2026, 3, 9, 9, tzinfo=UTC)
    assert "RECURRENCE-ID;TZID=Europe/Paris:20260309T090000" in freed
    with pytest.raises(ical.ICalError):
        ical.mark_free(single, "20260309T080000Z")
