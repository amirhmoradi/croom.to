"""A booking whose link is on one of the room's Jitsi Meet servers (spec 2026-11-29): read as a meeting link by the room's list and
by nothing else, in Google Calendar and in a Microsoft 365 room mailbox, and never when its host is not on the list."""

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

SERVERS = ("meet.example.org", "jitsi.example.com:8443")
JITSI = "https://meet.example.org/WeeklyReview"
MEET = "https://meet.google.com/abc-defg-hij"
ZOOM = "https://us02web.zoom.us/j/98765432100"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0"


class TestALinkInAnInvitation:
    def test_a_link_on_a_listed_server_is_a_jitsi_meeting(self):
        assert detect_meeting_platform(JITSI, SERVERS) == MeetingPlatform.JITSI
        assert detect_meeting_platform("https://jitsi.example.com:8443/Standup", SERVERS) == MeetingPlatform.JITSI
        assert MeetingPlatform.JITSI.value == "jitsi"

    def test_with_no_list_no_link_is_one(self):
        # A self-hosted server has any name: nothing in the link says "Jitsi", and nothing is guessed (not even meet.jit.si)
        assert detect_meeting_platform(JITSI) == MeetingPlatform.UNKNOWN
        assert detect_meeting_platform("https://meet.jit.si/WeeklyReview") == MeetingPlatform.UNKNOWN
        assert extract_meeting_url(f"Join: {JITSI}") is None and extract_meeting_urls(f"Join: {JITSI}") == []

    def test_the_other_platforms_are_known_as_before_whatever_the_list(self):
        assert detect_meeting_platform(MEET, SERVERS) == MeetingPlatform.GOOGLE_MEET
        assert detect_meeting_platform(ZOOM, SERVERS) == MeetingPlatform.ZOOM
        assert detect_meeting_platform(TEAMS, SERVERS) == MeetingPlatform.MICROSOFT_TEAMS
        assert detect_meeting_platform(MEET, ("meet.google.com",)) == MeetingPlatform.GOOGLE_MEET     # a list cannot take another platform's host

    def test_the_link_is_found_in_a_sentence_and_in_html(self):
        assert extract_meeting_url(f"We meet at {JITSI}.", SERVERS) == JITSI
        assert extract_meeting_url(f'<a href="{JITSI}">the room</a>', SERVERS) == JITSI
        assert extract_meeting_url("https://jitsi.example.com:8443/Standup, 10 o'clock", SERVERS) == "https://jitsi.example.com:8443/Standup"
        assert extract_meeting_url("HTTPS://MEET.EXAMPLE.ORG/WeeklyReview", SERVERS) == "HTTPS://MEET.EXAMPLE.ORG/WeeklyReview"

    def test_a_link_to_a_host_that_is_not_on_the_list_is_no_meeting_link(self):
        for text in ("https://sub.meet.example.org/WeeklyReview", "https://meet.example.org.evil.example/WeeklyReview",
                     "https://evil.example/meet.example.org/WeeklyReview", "https://evil.example/?u=https://meet.example.org/",
                     "https://meet.example.org/", "https://meet.example.org/static/close.html", "https://jitsi.example.com/Standup"):
            assert extract_meeting_url(text, SERVERS) is None, text
            assert extract_meeting_urls(text, SERVERS) == [], text

    def test_the_other_platforms_links_come_first_and_each_link_once(self):
        text = f"{JITSI} or {ZOOM} or again {JITSI}"
        assert extract_meeting_urls(text, SERVERS) == [ZOOM, JITSI]
        assert extract_meeting_url(text, SERVERS) == ZOOM

    def test_no_password_is_read_from_an_invitation_for_a_jitsi_link(self):
        assert invitation_passcode(JITSI, MeetingPlatform.JITSI, "Password: 4821", "Passcode 4821") is None


def google_event(location="", description="", conference=None):
    item = {"id": "e1", "summary": "Weekly review", "status": "confirmed",
            "start": {"dateTime": "2026-11-30T10:00:00+01:00"}, "end": {"dateTime": "2026-11-30T10:30:00+01:00"},
            "location": location, "description": description, "organizer": {"email": "ana@example.org"}}
    if conference:
        item["conferenceData"] = {"entryPoints": [{"entryPointType": "video", "uri": conference}]}
    return item


def google(servers=SERVERS):
    provider = GoogleCalendarProvider()
    provider.jitsi_domains = servers
    return provider


class TestGoogleCalendar:
    def test_a_jitsi_link_in_the_location_or_the_description_is_the_booking_s_link(self):
        for where in ("location", "description"):
            event = google()._parse_event(google_event(**{where: f"Room 1, {JITSI}"}), "cal")
            assert (event.meeting_url, event.meeting_platform) == (JITSI, MeetingPlatform.JITSI), where
            assert event.meeting_passcode is None

    def test_a_typed_jitsi_link_wins_over_the_meet_link_workspace_attaches_by_itself(self):
        event = google()._parse_event(google_event(description=f"On our own server: {JITSI}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (JITSI, MeetingPlatform.JITSI)
        assert choose_meeting_url(MEET, JITSI, SERVERS) == JITSI and choose_meeting_url(MEET, JITSI) == MEET

    def test_a_jitsi_conference_attached_to_the_event_is_the_booking_s_link(self):
        event = google()._parse_event(google_event(conference=JITSI), "cal")
        assert (event.meeting_url, event.meeting_platform) == (JITSI, MeetingPlatform.JITSI)

    def test_a_room_that_names_no_server_reads_the_same_booking_as_it_always_did(self):
        event = google(servers=())._parse_event(google_event(description=f"On our own server: {JITSI}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (MEET, MeetingPlatform.GOOGLE_MEET)
        event = google(servers=())._parse_event(google_event(location=JITSI), "cal")
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.UNKNOWN

    def test_a_link_to_an_unlisted_host_is_never_the_booking_s_link(self):
        event = google()._parse_event(google_event(location="https://meet.example.org.evil.example/WeeklyReview"), "cal")
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.UNKNOWN


def microsoft(servers=SERVERS):
    provider = MicrosoftCalendarProvider()
    provider.jitsi_domains = servers
    return provider


class TestMicrosoft365:
    def test_a_jitsi_link_in_the_invitation_is_joinable_and_wins_over_the_teams_meeting_outlook_attaches(self):
        event = microsoft()._parse_event(graph_event("m1", "Weekly review", start=WEEK_START, body=f"Join on our server: {JITSI}", join_url=TEAMS), ROOM)
        assert (event.meeting_url, event.meeting_platform) == (JITSI, MeetingPlatform.JITSI)
        assert choose_link(TEAMS, f"Join: {JITSI}", jitsi_domains=SERVERS) == (JITSI, MeetingPlatform.JITSI)

    def test_a_jitsi_link_in_the_location_is_joinable(self):
        event = microsoft()._parse_event(graph_event("m2", "Standup", start=WEEK_START, location=JITSI), ROOM)
        assert (event.meeting_url, event.meeting_platform) == (JITSI, MeetingPlatform.JITSI)

    def test_a_room_that_names_no_server_keeps_the_teams_booking_as_one_it_cannot_join(self):
        event = microsoft(servers=())._parse_event(graph_event("m3", "Weekly review", start=WEEK_START, body=f"Join: {JITSI}", join_url=TEAMS), ROOM)
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS

    def test_zoom_and_meet_links_are_chosen_as_before(self):
        assert choose_link(TEAMS, f"Zoom: {ZOOM}", jitsi_domains=SERVERS) == (ZOOM, MeetingPlatform.ZOOM)
        assert choose_link(TEAMS, "no link here", jitsi_domains=SERVERS) == (None, MeetingPlatform.MICROSOFT_TEAMS)


class TestTheCalendarService:
    def config(self, platforms):
        config = Config()
        config.meeting.platforms = platforms
        config.meeting.jitsi_domains = list(SERVERS)
        return config

    def test_the_calendar_reads_jitsi_links_only_while_the_room_joins_jitsi(self):
        assert CalendarService.from_config(self.config(["zoom", "jitsi"])).config["jitsi_domains"] == list(SERVERS)
        # Servers named with the platform off: a booking's Jitsi link is not offered to join, since the room would refuse it
        assert CalendarService.from_config(self.config(["zoom", "google_meet"])).config["jitsi_domains"] == []

    def test_the_check_names_the_link(self):
        event = CalendarEvent(id="e1", title="Weekly review", start_time=WEEK_START, end_time=WEEK_START,
                              meeting_url=JITSI, meeting_platform=MeetingPlatform.JITSI)
        assert link_words(event) == "Jitsi Meet link"
