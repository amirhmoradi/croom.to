"""A booking whose link is a La Suite Meet call on one of the room's servers (spec 2026-12-08): read as a meeting link by the room's
list and by nothing else, in Google Calendar and in a Microsoft 365 room mailbox, and never when its host is not on the list."""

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
from tests.unit.calendar.test_microsoft_provider import ROOM, WEEK_START, graph_event

SERVERS = ("visio.example.org", "meet.example.edu:8443")
LSM = "https://visio.example.org/abc-defg-hij"
BBB = "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"
JITSI = "https://jitsi.example.org/WeeklyReview"
MEET = "https://meet.google.com/abc-defg-hij"
ZOOM = "https://us02web.zoom.us/j/98765432100"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0"


class TestALinkInAnInvitation:
    def test_a_room_code_on_a_listed_server_is_a_la_suite_meet_call(self):
        assert detect_meeting_platform(LSM, lasuite_meet_domains=SERVERS) == MeetingPlatform.LASUITE_MEET
        assert detect_meeting_platform("https://meet.example.edu:8443/abcdefghij", (), (), SERVERS) == MeetingPlatform.LASUITE_MEET
        assert MeetingPlatform.LASUITE_MEET.value == "lasuite_meet"

    def test_with_no_list_no_link_is_one(self):
        assert detect_meeting_platform(LSM) == MeetingPlatform.UNKNOWN
        assert extract_meeting_url(f"Join: {LSM}") is None and extract_meeting_urls(f"Join: {LSM}") == []

    def test_the_other_lists_do_not_make_a_la_suite_meet_link(self):
        assert detect_meeting_platform(LSM, bigbluebutton_domains=("visio.example.org",)) == MeetingPlatform.UNKNOWN
        assert detect_meeting_platform(JITSI, ("jitsi.example.org",), (), SERVERS) == MeetingPlatform.JITSI

    def test_a_google_meet_link_with_the_same_shape_of_code_stays_google_s(self):
        assert detect_meeting_platform(MEET, lasuite_meet_domains=SERVERS) == MeetingPlatform.GOOGLE_MEET

    def test_the_link_is_found_in_a_sentence_and_in_html(self):
        assert extract_meeting_url(f"We meet at {LSM}.", lasuite_meet_domains=SERVERS) == LSM
        assert extract_meeting_url(f'<a href="{LSM}">join</a>', lasuite_meet_domains=SERVERS) == LSM

    def test_a_server_s_other_pages_and_unlisted_hosts_are_no_meeting_links(self):
        for text in ("https://visio.example.org/", "https://visio.example.org/feedback", "https://sub.visio.example.org/abc-defg-hij",
                     "https://visio.example.org/abc-defg-hij/extra"):
            assert extract_meeting_urls(text, lasuite_meet_domains=SERVERS) == [], text

    def test_the_other_platforms_links_come_first_then_jitsi_bigbluebutton_and_la_suite_meet(self):
        text = f"{LSM} or {BBB} or {JITSI} or {ZOOM} or again {LSM}"
        assert extract_meeting_urls(text, ("jitsi.example.org",), ("bbb.example.org",), SERVERS) == [ZOOM, JITSI, BBB, LSM]

    def test_no_passcode_is_read_from_an_invitation_for_a_la_suite_meet_link(self):
        assert invitation_passcode(LSM, MeetingPlatform.LASUITE_MEET, "Password: 4821", "Passcode 4821") is None


def google_event(location="", description="", conference=None):
    item = {"id": "e1", "summary": "Weekly review", "status": "confirmed",
            "start": {"dateTime": "2026-12-08T10:00:00+01:00"}, "end": {"dateTime": "2026-12-08T10:30:00+01:00"},
            "location": location, "description": description, "organizer": {"email": "ana@example.org"}}
    if conference:
        item["conferenceData"] = {"entryPoints": [{"entryPointType": "video", "uri": conference}]}
    return item


def google(servers=SERVERS):
    provider = GoogleCalendarProvider()
    provider.lasuite_meet_domains = servers
    return provider


class TestGoogleCalendar:
    def test_a_la_suite_meet_link_in_the_location_or_the_description_is_the_booking_s_link(self):
        for where in ("location", "description"):
            event = google()._parse_event(google_event(**{where: f"Room 1, {LSM}"}), "cal")
            assert (event.meeting_url, event.meeting_platform) == (LSM, MeetingPlatform.LASUITE_MEET), where
            assert event.meeting_passcode is None

    def test_a_typed_la_suite_meet_link_wins_over_the_meet_link_workspace_attaches_by_itself(self):
        event = google()._parse_event(google_event(description=f"On our own server: {LSM}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (LSM, MeetingPlatform.LASUITE_MEET)
        assert choose_meeting_url(MEET, LSM, lasuite_meet_domains=SERVERS) == LSM and choose_meeting_url(MEET, LSM) == MEET

    def test_a_room_that_names_no_server_reads_the_same_booking_as_it_always_did(self):
        event = google(servers=())._parse_event(google_event(description=f"On our own server: {LSM}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (MEET, MeetingPlatform.GOOGLE_MEET)


def microsoft(servers=SERVERS):
    provider = MicrosoftCalendarProvider()
    provider.lasuite_meet_domains = servers
    return provider


class TestMicrosoft365:
    def test_a_la_suite_meet_link_in_the_invitation_is_joinable_and_wins_over_the_teams_meeting_outlook_attaches(self):
        event = microsoft()._parse_event(graph_event("m1", "Weekly review", start=WEEK_START, body=f"Join on our server: {LSM}", join_url=TEAMS), ROOM)
        assert (event.meeting_url, event.meeting_platform) == (LSM, MeetingPlatform.LASUITE_MEET)
        assert choose_link(TEAMS, f"Join: {LSM}", lasuite_meet_domains=SERVERS) == (LSM, MeetingPlatform.LASUITE_MEET)

    def test_a_room_that_names_no_server_keeps_the_teams_booking_as_one_it_cannot_join(self):
        event = microsoft(servers=())._parse_event(graph_event("m3", "Weekly review", start=WEEK_START, body=f"Join: {LSM}", join_url=TEAMS), ROOM)
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS


class TestTheCalendarService:
    def config(self, platforms):
        config = Config()
        config.meeting.platforms = platforms
        config.meeting.lasuite_meet_domains = list(SERVERS)
        return config

    def test_the_calendar_reads_la_suite_meet_links_only_while_the_room_joins_la_suite_meet(self):
        assert CalendarService.from_config(self.config(["zoom", "lasuite_meet"])).config["lasuite_meet_domains"] == list(SERVERS)
        assert CalendarService.from_config(self.config(["zoom", "google_meet"])).config["lasuite_meet_domains"] == []

    def test_the_check_names_the_link(self):
        event = CalendarEvent(id="e1", title="Weekly review", start_time=WEEK_START, end_time=WEEK_START,
                              meeting_url=LSM, meeting_platform=MeetingPlatform.LASUITE_MEET)
        assert link_words(event) == "La Suite Meet link"
