"""A booking whose link is a BigBlueButton meeting on one of the room's servers (spec 2026-12-07): read as a meeting link by the room's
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

SERVERS = ("bbb.example.org", "gl.example.edu:8443")
BBB = "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"
SIGNED = "https://bbb.example.org/bigbluebutton/api/join?fullName=Room&meetingID=m1&password=ap&checksum=abc123"
JITSI = "https://meet.example.org/WeeklyReview"
MEET = "https://meet.google.com/abc-defg-hij"
ZOOM = "https://us02web.zoom.us/j/98765432100"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0"


class TestALinkInAnInvitation:
    def test_a_room_on_a_listed_server_is_a_bigbluebutton_meeting(self):
        assert detect_meeting_platform(BBB, bigbluebutton_domains=SERVERS) == MeetingPlatform.BIGBLUEBUTTON
        assert detect_meeting_platform(SIGNED, bigbluebutton_domains=SERVERS) == MeetingPlatform.BIGBLUEBUTTON
        assert detect_meeting_platform("https://gl.example.edu:8443/rooms/x-y/join", (), SERVERS) == MeetingPlatform.BIGBLUEBUTTON
        assert MeetingPlatform.BIGBLUEBUTTON.value == "bigbluebutton"

    def test_with_no_list_no_link_is_one(self):
        assert detect_meeting_platform(BBB) == MeetingPlatform.UNKNOWN
        assert extract_meeting_url(f"Join: {BBB}") is None and extract_meeting_urls(f"Join: {BBB}") == []

    def test_the_jitsi_list_does_not_make_a_bigbluebutton_link(self):
        assert detect_meeting_platform(BBB, ("bbb.example.org",)) == MeetingPlatform.UNKNOWN   # the room's Jitsi list, not its BigBlueButton one
        assert detect_meeting_platform(JITSI, ("meet.example.org",), SERVERS) == MeetingPlatform.JITSI

    def test_the_link_is_found_in_a_sentence_and_in_html(self):
        assert extract_meeting_url(f"We meet at {BBB}.", bigbluebutton_domains=SERVERS) == BBB
        assert extract_meeting_url(f'<a href="{SIGNED.replace("&", "&amp;")}">join</a>', bigbluebutton_domains=SERVERS) == SIGNED

    def test_a_server_s_other_pages_and_unlisted_hosts_are_no_meeting_links(self):
        for text in ("https://bbb.example.org/", "https://bbb.example.org/b/ana-x7k-2pq", "https://sub.bbb.example.org/rooms/a-b/join",
                     "https://bbb.example.org/rooms/a-b/recordings"):
            assert extract_meeting_urls(text, bigbluebutton_domains=SERVERS) == [], text

    def test_the_other_platforms_links_come_first_then_jitsi_then_bigbluebutton(self):
        text = f"{BBB} or {JITSI} or {ZOOM} or again {BBB}"
        assert extract_meeting_urls(text, ("meet.example.org",), SERVERS) == [ZOOM, JITSI, BBB]

    def test_no_access_code_is_read_from_an_invitation_for_a_bigbluebutton_link(self):
        assert invitation_passcode(BBB, MeetingPlatform.BIGBLUEBUTTON, "Password: 4821", "Passcode 4821") is None


def google_event(location="", description="", conference=None):
    item = {"id": "e1", "summary": "Weekly review", "status": "confirmed",
            "start": {"dateTime": "2026-12-07T10:00:00+01:00"}, "end": {"dateTime": "2026-12-07T10:30:00+01:00"},
            "location": location, "description": description, "organizer": {"email": "ana@example.org"}}
    if conference:
        item["conferenceData"] = {"entryPoints": [{"entryPointType": "video", "uri": conference}]}
    return item


def google(servers=SERVERS):
    provider = GoogleCalendarProvider()
    provider.bigbluebutton_domains = servers
    return provider


class TestGoogleCalendar:
    def test_a_bigbluebutton_link_in_the_location_or_the_description_is_the_booking_s_link(self):
        for where in ("location", "description"):
            event = google()._parse_event(google_event(**{where: f"Room 1, {BBB}"}), "cal")
            assert (event.meeting_url, event.meeting_platform) == (BBB, MeetingPlatform.BIGBLUEBUTTON), where
            assert event.meeting_passcode is None

    def test_a_typed_bigbluebutton_link_wins_over_the_meet_link_workspace_attaches_by_itself(self):
        event = google()._parse_event(google_event(description=f"On our own server: {BBB}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (BBB, MeetingPlatform.BIGBLUEBUTTON)
        assert choose_meeting_url(MEET, BBB, bigbluebutton_domains=SERVERS) == BBB and choose_meeting_url(MEET, BBB) == MEET

    def test_a_room_that_names_no_server_reads_the_same_booking_as_it_always_did(self):
        event = google(servers=())._parse_event(google_event(description=f"On our own server: {BBB}", conference=MEET), "cal")
        assert (event.meeting_url, event.meeting_platform) == (MEET, MeetingPlatform.GOOGLE_MEET)


def microsoft(servers=SERVERS):
    provider = MicrosoftCalendarProvider()
    provider.bigbluebutton_domains = servers
    return provider


class TestMicrosoft365:
    def test_a_bigbluebutton_link_in_the_invitation_is_joinable_and_wins_over_the_teams_meeting_outlook_attaches(self):
        event = microsoft()._parse_event(graph_event("m1", "Weekly review", start=WEEK_START, body=f"Join on our server: {BBB}", join_url=TEAMS), ROOM)
        assert (event.meeting_url, event.meeting_platform) == (BBB, MeetingPlatform.BIGBLUEBUTTON)
        assert choose_link(TEAMS, f"Join: {BBB}", bigbluebutton_domains=SERVERS) == (BBB, MeetingPlatform.BIGBLUEBUTTON)

    def test_a_room_that_names_no_server_keeps_the_teams_booking_as_one_it_cannot_join(self):
        event = microsoft(servers=())._parse_event(graph_event("m3", "Weekly review", start=WEEK_START, body=f"Join: {BBB}", join_url=TEAMS), ROOM)
        assert event.meeting_url is None and event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS


class TestTheCalendarService:
    def config(self, platforms):
        config = Config()
        config.meeting.platforms = platforms
        config.meeting.bigbluebutton_domains = list(SERVERS)
        return config

    def test_the_calendar_reads_bigbluebutton_links_only_while_the_room_joins_bigbluebutton(self):
        assert CalendarService.from_config(self.config(["zoom", "bigbluebutton"])).config["bigbluebutton_domains"] == list(SERVERS)
        assert CalendarService.from_config(self.config(["zoom", "google_meet"])).config["bigbluebutton_domains"] == []

    def test_the_check_names_the_link(self):
        event = CalendarEvent(id="e1", title="Weekly review", start_time=WEEK_START, end_time=WEEK_START,
                              meeting_url=BBB, meeting_platform=MeetingPlatform.BIGBLUEBUTTON)
        assert link_words(event) == "BigBlueButton link"


class TestWhatTheJournalAndTheStatusSay:
    """A signed join link's checksum is the server's word that the link may join, as whom it names: a moderator's link gives a
    moderator's rights. The journal and the room's status name the meeting and its server, never the signature (T-016 review)."""

    def test_a_signed_link_is_journaled_by_its_meeting_and_server(self):
        from croom.links import join_journal
        assert join_journal(SIGNED, (), SERVERS) == "the BigBlueButton meeting m1 on bbb.example.org"
        assert "abc123" not in join_journal(SIGNED, (), SERVERS) and "password" not in join_journal(SIGNED, (), SERVERS)

    def test_a_greenlight_room_is_journaled_by_its_room_and_server(self):
        from croom.links import join_journal
        assert join_journal(BBB, (), SERVERS) == "the BigBlueButton room abc-def-ghi-jkl on bbb.example.org"

    def test_a_signed_link_to_a_server_off_the_list_loses_its_query(self):
        from croom.links import join_journal
        other = "https://bbb.partner.example/bigbluebutton/api/join?meetingID=m1&role=MODERATOR&checksum=f00d"
        assert join_journal(other, (), SERVERS) == "https://bbb.partner.example/bigbluebutton/api/join"
        assert join_journal(other.replace("checksum", "Checksum"), (), ()) == "https://bbb.partner.example/bigbluebutton/api/join"

    def test_other_links_are_written_as_they_are_and_element_call_s_without_its_key(self):
        from croom.links import element_call_journal, join_journal
        assert join_journal(ZOOM, (), SERVERS) == ZOOM
        ec = "https://call.example.org/room/#/standup?roomId=!a:example.org&password=sekrit"
        assert join_journal(ec, ("call.example.org",), SERVERS) == element_call_journal(ec, ("call.example.org",))

    def test_the_address_the_status_shows_has_no_signature(self):
        from croom.links import link_bigbluebutton
        assert link_bigbluebutton(SIGNED, SERVERS).page == "https://bbb.example.org/bigbluebutton/api/join"
        assert link_bigbluebutton(BBB, SERVERS).page == BBB
