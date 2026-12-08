"""A booking whose link is a Nextcloud Talk conversation on one of the room's servers (spec 2026-12-08 Nextcloud Talk): read as a meeting
link by the room's list and by nothing else, in a CalDAV calendar (Nextcloud's own), Google Calendar and a Microsoft 365 room mailbox,
and never when its host is not on the list."""

from datetime import timedelta

import pytest

from croom.calendar.check import link_words
from croom.calendar.providers.base import (
    CalendarEvent,
    MeetingPlatform,
    detect_meeting_platform,
    extract_meeting_url,
    extract_meeting_urls,
    invitation_passcode,
)
from croom.calendar.providers.google import GoogleCalendarProvider, choose_meeting_url
from croom.calendar.providers.microsoft import MicrosoftCalendarProvider, choose_link
from croom.calendar.service import CalendarService
from croom.core.config import Config
from tests.unit.calendar.caldav_stand_in import CalDAVStandIn
from tests.unit.calendar.test_caldav_provider import signed_in, soon, stamp, vcal
from tests.unit.calendar.test_microsoft_provider import ROOM, WEEK_START, graph_event

SERVERS = ("cloud.example.org", "nc.example.edu:8443")
TALK = "https://cloud.example.org/call/abcd1234"
LSM = "https://visio.example.org/abc-defg-hij"
JITSI = "https://jitsi.example.org/WeeklyReview"
MEET = "https://meet.google.com/abc-defg-hij"
ZOOM = "https://us02web.zoom.us/j/98765432100"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0"


class TestALinkInAnInvitation:
    def test_a_conversation_on_a_listed_server_is_a_talk_call(self):
        assert detect_meeting_platform(TALK, nextcloud_talk_domains=SERVERS) == MeetingPlatform.NEXTCLOUD_TALK
        assert detect_meeting_platform("https://nc.example.edu:8443/index.php/call/x9y8z7", (), (), (), SERVERS) == \
            MeetingPlatform.NEXTCLOUD_TALK
        assert MeetingPlatform.NEXTCLOUD_TALK.value == "nextcloud_talk"

    def test_with_no_list_no_link_is_one(self):
        assert detect_meeting_platform(TALK) == MeetingPlatform.UNKNOWN
        assert extract_meeting_url(f"Join: {TALK}") is None and extract_meeting_urls(f"Join: {TALK}") == []

    def test_the_other_lists_do_not_make_a_talk_link(self):
        assert detect_meeting_platform(TALK, lasuite_meet_domains=("cloud.example.org",)) == MeetingPlatform.UNKNOWN
        assert detect_meeting_platform(JITSI, ("jitsi.example.org",), nextcloud_talk_domains=SERVERS) == MeetingPlatform.JITSI

    def test_on_a_host_on_both_the_jitsi_and_the_talk_lists_a_conversation_s_link_is_talk_s_and_anything_else_jitsi_s(self):
        both = ("cloud.example.org",)
        assert detect_meeting_platform(TALK, both, nextcloud_talk_domains=both) == MeetingPlatform.NEXTCLOUD_TALK
        assert detect_meeting_platform("https://cloud.example.org/WeeklyReview", both, nextcloud_talk_domains=both) == \
            MeetingPlatform.JITSI

    def test_the_link_is_found_in_a_sentence_and_in_html(self):
        assert extract_meeting_url(f"We meet at {TALK}.", nextcloud_talk_domains=SERVERS) == TALK
        assert extract_meeting_url(f'<a href="{TALK}">join</a>', nextcloud_talk_domains=SERVERS) == TALK

    def test_a_server_s_other_pages_and_unlisted_hosts_are_no_meeting_links(self):
        for text in ("https://cloud.example.org/", "https://cloud.example.org/apps/spreed", "https://sub.cloud.example.org/call/abcd1234",
                     "https://cloud.example.org/call/abcd1234/extra", "https://cloud.example.org/apps/files/"):
            assert extract_meeting_urls(text, nextcloud_talk_domains=SERVERS) == [], text

    def test_the_other_platforms_links_come_first_then_the_room_s_own_servers_lists(self):
        text = f"{TALK} or {LSM} or {JITSI} or {ZOOM} or again {TALK}"
        assert extract_meeting_urls(text, ("jitsi.example.org",), (), ("visio.example.org",), SERVERS) == [ZOOM, JITSI, LSM, TALK]

    def test_no_passcode_is_read_from_an_invitation_for_a_talk_link(self):
        assert invitation_passcode(TALK, MeetingPlatform.NEXTCLOUD_TALK, "Password: 4821", "Passcode 4821") is None


@pytest.fixture
async def caldav():
    stand_in = await CalDAVStandIn().start()
    yield stand_in
    await stand_in.close()


class TestNextcloudCalendarOverCalDAV:
    async def test_a_talk_conversation_in_the_location_is_the_booking_s_link(self, caldav):
        start = soon(2)
        caldav.put("t.ics", vcal(f"UID:t\r\nDTSTART:{stamp(start)}\r\nDTEND:{stamp(start + timedelta(hours=1))}\r\nSUMMARY:Planning\r\n"
                                 f"LOCATION:{TALK}"))
        provider, _ = await signed_in(caldav)
        provider.nextcloud_talk_domains = SERVERS
        (event,) = await provider.get_events(caldav.base, soon(0), soon(24))
        assert (event.meeting_url, event.meeting_platform, event.meeting_passcode) == (TALK, MeetingPlatform.NEXTCLOUD_TALK, None)

    async def test_a_room_that_names_no_server_finds_no_link_in_it(self, caldav):
        start = soon(2)
        caldav.put("t.ics", vcal(f"UID:t\r\nDTSTART:{stamp(start)}\r\nDURATION:PT30M\r\nSUMMARY:Planning\r\nLOCATION:{TALK}"))
        provider, _ = await signed_in(caldav)
        (event,) = await provider.get_events(caldav.base, soon(0), soon(24))
        assert event.meeting_url is None


def google_event(location="", description="", conference=None):
    item = {"id": "e1", "summary": "Weekly review", "status": "confirmed",
            "start": {"dateTime": "2026-12-08T10:00:00+01:00"}, "end": {"dateTime": "2026-12-08T10:30:00+01:00"},
            "location": location, "description": description, "organizer": {"email": "ana@example.org"}}
    if conference:
        item["conferenceData"] = {"entryPoints": [{"entryPointType": "video", "uri": conference}]}
    return item


def google(servers=SERVERS):
    provider = GoogleCalendarProvider()
    provider.nextcloud_talk_domains = servers
    return provider


class TestGoogleCalendar:
    def test_a_talk_link_in_the_location_or_the_description_is_the_booking_s_link(self):
        for where in ("location", "description"):
            event = google()._parse_event(google_event(**{where: f"Room 1, {TALK}"}), "cal")
            assert (event.meeting_url, event.meeting_platform) == (TALK, MeetingPlatform.NEXTCLOUD_TALK), where
            assert event.meeting_passcode is None

    def test_a_typed_talk_link_wins_over_the_meet_link_workspace_attaches_by_itself(self):
        event = google()._parse_event(google_event(description=f"On our own server: {TALK}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (TALK, MeetingPlatform.NEXTCLOUD_TALK)
        assert choose_meeting_url(MEET, TALK, nextcloud_talk_domains=SERVERS) == TALK and choose_meeting_url(MEET, TALK) == MEET


def microsoft(servers=SERVERS):
    provider = MicrosoftCalendarProvider()
    provider.nextcloud_talk_domains = servers
    return provider


class TestMicrosoft365:
    def test_a_talk_link_in_the_invitation_is_joinable_and_wins_over_the_teams_meeting_outlook_attaches(self):
        event = microsoft()._parse_event(graph_event("m1", "Weekly review", start=WEEK_START, body=f"Join on our server: {TALK}",
                                                     join_url=TEAMS), ROOM)
        assert (event.meeting_url, event.meeting_platform) == (TALK, MeetingPlatform.NEXTCLOUD_TALK)
        assert choose_link(TEAMS, f"Join: {TALK}", nextcloud_talk_domains=SERVERS) == (TALK, MeetingPlatform.NEXTCLOUD_TALK)

    def test_a_room_that_names_no_server_keeps_the_teams_booking_as_one_it_cannot_join(self):
        event = microsoft(servers=())._parse_event(graph_event("m3", "Weekly review", start=WEEK_START, body=f"Join: {TALK}",
                                                               join_url=TEAMS), ROOM)
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS


class TestTheCalendarService:
    def config(self, platforms):
        config = Config()
        config.meeting.platforms = platforms
        config.meeting.nextcloud_talk_domains = list(SERVERS)
        return config

    def test_the_calendar_reads_talk_links_only_while_the_room_joins_talk(self):
        assert CalendarService.from_config(self.config(["zoom", "nextcloud_talk"])).config["nextcloud_talk_domains"] == list(SERVERS)
        assert CalendarService.from_config(self.config(["zoom", "google_meet"])).config["nextcloud_talk_domains"] == []

    def test_the_check_names_the_link(self):
        event = CalendarEvent(id="e1", title="Weekly review", start_time=WEEK_START, end_time=WEEK_START,
                              meeting_url=TALK, meeting_platform=MeetingPlatform.NEXTCLOUD_TALK)
        assert link_words(event) == "Nextcloud Talk link"
