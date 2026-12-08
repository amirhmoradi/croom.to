"""A booking whose link is an Element Call call on one of the room's servers (spec 2026-12-08 Element Call): read as a meeting link by
the room's list and by nothing else, in Google Calendar and in a Microsoft 365 room mailbox, and never when its host is not on the
list. The call's key in the link's fragment stays with the link."""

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

SERVERS = ("call.example.org", "matrix.example.org")
EC = "https://call.example.org/room/#/standup?roomId=!abc123:example.org&password=Xy7secret"
LSM = "https://visio.example.org/abc-defg-hij"
MEET = "https://meet.google.com/abc-defg-hij"
ZOOM = "https://us02web.zoom.us/j/98765432100"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0"


class TestALinkInAnInvitation:
    def test_a_call_on_a_listed_server_is_an_element_call_call(self):
        assert detect_meeting_platform(EC, element_call_domains=SERVERS) == MeetingPlatform.ELEMENT_CALL
        assert MeetingPlatform.ELEMENT_CALL.value == "element_call"

    def test_with_no_list_no_link_is_one(self):
        assert detect_meeting_platform(EC) == MeetingPlatform.UNKNOWN
        assert extract_meeting_url(f"Join: {EC}") is None and extract_meeting_urls(f"Join: {EC}") == []

    def test_the_other_lists_do_not_make_an_element_call_link(self):
        assert detect_meeting_platform(EC, lasuite_meet_domains=SERVERS) == MeetingPlatform.UNKNOWN
        assert detect_meeting_platform(EC, ("call.example.org",)) == MeetingPlatform.JITSI   # a Jitsi list naming it is the room's choice

    def test_the_link_is_found_whole_with_its_key_in_a_sentence_and_in_html(self):
        assert extract_meeting_url(f"We meet at {EC}.", element_call_domains=SERVERS) == EC
        assert extract_meeting_url(f'<a href="{EC.replace("&", "&amp;")}">join</a>', element_call_domains=SERVERS) == EC

    def test_a_server_s_other_pages_and_unlisted_hosts_are_no_meeting_links(self):
        for text in ("https://call.example.org/", "https://call.example.org/standup", "https://matrix.example.org/_matrix/client",
                     "https://sub.call.example.org/room/#/standup", "https://matrix.to/#/!abc123:example.org"):
            assert extract_meeting_urls(text, element_call_domains=SERVERS) == [], text

    def test_the_other_platforms_links_come_first_then_la_suite_meet_and_element_call(self):
        text = f"{EC} or {LSM} or {ZOOM} or again {EC}"
        assert extract_meeting_urls(text, (), (), ("visio.example.org",), element_call_domains=SERVERS) == [ZOOM, LSM, EC]

    def test_no_passcode_is_read_from_an_invitation_for_an_element_call_link(self):
        assert invitation_passcode(EC, MeetingPlatform.ELEMENT_CALL, "Password: 4821", "Passcode 4821") is None


def google_event(location="", description="", conference=None):
    item = {"id": "e1", "summary": "Weekly review", "status": "confirmed",
            "start": {"dateTime": "2026-12-08T10:00:00+01:00"}, "end": {"dateTime": "2026-12-08T10:30:00+01:00"},
            "location": location, "description": description, "organizer": {"email": "ana@example.org"}}
    if conference:
        item["conferenceData"] = {"entryPoints": [{"entryPointType": "video", "uri": conference}]}
    return item


def google(servers=SERVERS):
    provider = GoogleCalendarProvider()
    provider.element_call_domains = servers
    return provider


class TestGoogleCalendar:
    def test_an_element_call_link_in_the_location_or_the_description_is_the_booking_s_link(self):
        for where in ("location", "description"):
            event = google()._parse_event(google_event(**{where: f"Room 1, {EC}"}), "cal")
            assert (event.meeting_url, event.meeting_platform) == (EC, MeetingPlatform.ELEMENT_CALL), where
            assert event.meeting_passcode is None

    def test_a_typed_element_call_link_wins_over_the_meet_link_workspace_attaches_by_itself(self):
        event = google()._parse_event(google_event(description=f"On our own server: {EC}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (EC, MeetingPlatform.ELEMENT_CALL)
        assert choose_meeting_url(MEET, EC, element_call_domains=SERVERS) == EC and choose_meeting_url(MEET, EC) == MEET

    def test_a_room_that_names_no_server_reads_the_same_booking_as_it_always_did(self):
        event = google(servers=())._parse_event(google_event(description=f"On our own server: {EC}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (MEET, MeetingPlatform.GOOGLE_MEET)


def microsoft(servers=SERVERS):
    provider = MicrosoftCalendarProvider()
    provider.element_call_domains = servers
    return provider


class TestMicrosoft365:
    def test_an_element_call_link_in_the_invitation_is_joinable_and_wins_over_the_teams_meeting_outlook_attaches(self):
        event = microsoft()._parse_event(graph_event("m1", "Weekly review", start=WEEK_START, body=f"Join on our server: {EC}", join_url=TEAMS), ROOM)
        assert (event.meeting_url, event.meeting_platform) == (EC, MeetingPlatform.ELEMENT_CALL)
        assert choose_link(TEAMS, f"Join: {EC}", element_call_domains=SERVERS) == (EC, MeetingPlatform.ELEMENT_CALL)

    def test_a_room_that_names_no_server_keeps_the_teams_booking_as_one_it_cannot_join(self):
        event = microsoft(servers=())._parse_event(graph_event("m3", "Weekly review", start=WEEK_START, body=f"Join: {EC}", join_url=TEAMS), ROOM)
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS


class TestTheCalendarService:
    def config(self, platforms):
        config = Config()
        config.meeting.platforms = platforms
        config.meeting.element_call_domains = list(SERVERS)
        return config

    def test_the_calendar_reads_element_call_links_only_while_the_room_joins_element_call(self):
        assert CalendarService.from_config(self.config(["zoom", "element_call"])).config["element_call_domains"] == list(SERVERS)
        assert CalendarService.from_config(self.config(["zoom", "google_meet"])).config["element_call_domains"] == []

    def test_the_check_names_the_link(self):
        event = CalendarEvent(id="e1", title="Weekly review", start_time=WEEK_START, end_time=WEEK_START,
                              meeting_url=EC, meeting_platform=MeetingPlatform.ELEMENT_CALL)
        assert link_words(event) == "Element Call link"
