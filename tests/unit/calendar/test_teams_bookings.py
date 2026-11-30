"""A booking's Teams meeting (spec 2026-11-29 Teams, decision 7): in Microsoft 365, the Teams meeting Outlook attaches is the booking's link
when the room joins Teams, after any Zoom, Meet or Jitsi link typed into the invitation; otherwise it is shown and not offered, as before.
The links of an invitation are found in the forms the room joins."""

from croom.calendar.check import _joins_teams, link_words
from croom.calendar.providers.base import CalendarEvent, MeetingPlatform, extract_meeting_urls
from croom.calendar.providers.microsoft import choose_link
from croom.calendar.service import CalendarService
from croom.core.config import Config

CONTEXT = "%7b%22Tid%22%3a%2272f988bf-0000-0000-0000-000000000000%22%2c%22Oid%22%3a%2211111111-2222-3333-4444-555555555555%22%7d"
TEAMS = f"https://teams.microsoft.com/l/meetup-join/19%3ameeting_TWVldGluZw%40thread.v2/0?context={CONTEXT}"
ZOOM = "https://zoom.us/j/98765432100"


class TestMicrosoft365:
    def test_the_attached_teams_meeting_is_the_link_when_the_room_joins_teams(self):
        assert choose_link(TEAMS, "", "", joins_teams=True) == (TEAMS, MeetingPlatform.MICROSOFT_TEAMS)

    def test_without_teams_it_is_shown_and_not_offered_as_before(self):
        assert choose_link(TEAMS, "", "") == (None, MeetingPlatform.MICROSOFT_TEAMS)

    def test_a_zoom_link_typed_into_a_teams_invitation_still_wins(self):
        assert choose_link(TEAMS, "", f"Join on Zoom instead: {ZOOM}", joins_teams=True) == (ZOOM, MeetingPlatform.ZOOM)

    def test_a_teams_link_the_room_cannot_join_is_not_the_link(self):
        assert choose_link("https://teams.live.com/meet/9876543210987", "", "", joins_teams=True) == (None, MeetingPlatform.MICROSOFT_TEAMS)
        incomplete = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_x%40thread.v2/0"
        assert choose_link(incomplete, "", "", joins_teams=True) == (None, MeetingPlatform.MICROSOFT_TEAMS)


class TestInvitations:
    def test_both_of_the_forms_the_room_joins_are_found_in_a_text(self):
        short = "https://teams.microsoft.com/meet/123456789012?p=AbCdEf"
        text = f"Microsoft Teams meeting. Join: {short}. Or the full link {TEAMS}."
        assert extract_meeting_urls(text) == [TEAMS, short]

    def test_teams_new_domain_is_found_too(self):
        link = "https://teams.cloud.microsoft/meet/123456789012?p=AbCdEf"
        assert extract_meeting_urls(f"Join {link}") == [link]


class TestTheServiceAndTheCheck:
    def test_the_providers_are_told_whether_the_room_joins_teams(self):
        config = Config.from_dict({"meeting": {"platforms": ["zoom", "teams"]}, "calendar": {"providers": ["microsoft"]}})
        assert CalendarService.from_config(config).config["joins_teams"] is True and _joins_teams(config) is True
        config = Config.from_dict({"calendar": {"providers": ["microsoft"]}})
        assert CalendarService.from_config(config).config["joins_teams"] is False and _joins_teams(config) is False

    def test_the_check_says_a_teams_booking_as_the_room_reads_it(self):
        from datetime import datetime, timezone

        start = datetime(2026, 11, 30, 9, tzinfo=timezone.utc)
        joined = CalendarEvent(id="1", title="Weekly", start_time=start, end_time=start, meeting_url=TEAMS,
                               meeting_platform=MeetingPlatform.MICROSOFT_TEAMS)
        shown = CalendarEvent(id="2", title="Weekly", start_time=start, end_time=start, meeting_url=None,
                              meeting_platform=MeetingPlatform.MICROSOFT_TEAMS)
        assert link_words(joined) == "Teams link"
        assert link_words(shown) == "Teams link (the room does not join Teams)"
