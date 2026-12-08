"""Whose link is this, when a BigBlueButton server can have any name (spec 2026-12-07, decisions 2 and 3): a link is a BigBlueButton
meeting only when its host is on the room's list and it is in a form the room joins (a Greenlight 3 room, a signed join link)."""

import logging

import pytest

from croom.core.config import DEFAULT_PLATFORMS, Config, MeetingConfig
from croom.links import link_bigbluebutton, link_is_bigbluebutton

SERVERS = ["bbb.example.org", "rooms.example.edu:8443"]
SIGNED = ("https://bbb.example.org/bigbluebutton/api/join?fullName=Room%201&meetingID=weekly-42&password=ap"
          "&checksum=0123456789abcdef0123456789abcdef01234567")


class TestAGreenlightRoom:
    @pytest.mark.parametrize("link, room, opened", [
        ("https://bbb.example.org/rooms/abc-def-ghi-jkl/join", "abc-def-ghi-jkl", "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
        ("https://bbb.example.org/rooms/abc-def-ghi-jkl", "abc-def-ghi-jkl", "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
        ("https://bbb.example.org/rooms/abc-def-ghi-jkl/join/", "abc-def-ghi-jkl", "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
        ("bbb.example.org/rooms/abc-def-ghi-jkl", "abc-def-ghi-jkl", "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
        ("http://BBB.Example.org./rooms/abc-def-ghi-jkl", "abc-def-ghi-jkl", "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
        ("https://rooms.example.edu:8443/rooms/xyz-123/join", "xyz-123", "https://rooms.example.edu:8443/rooms/xyz-123/join"),
        # its query and fragment are not read
        ("https://bbb.example.org/rooms/abc-def-ghi-jkl/join?access_code=x#y", "abc-def-ghi-jkl",
         "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
    ])
    def test_a_room_on_a_listed_server_is_joined_through_its_join_page(self, link, room, opened):
        found = link_bigbluebutton(link, SERVERS)
        assert found is not None
        assert (found.kind, found.meeting, found.url, found.root) == ("greenlight", room, opened, "")
        assert found.server in SERVERS

    def test_a_greenlight_under_a_path_keeps_it(self):
        found = link_bigbluebutton("https://bbb.example.org/gl/rooms/abc-def-ghi/join", SERVERS)
        assert (found.kind, found.root, found.url) == ("greenlight", "/gl", "https://bbb.example.org/gl/rooms/abc-def-ghi/join")


class TestASignedJoinLink:
    def test_it_is_joined_as_written_over_https(self):
        found = link_bigbluebutton(SIGNED, SERVERS)
        assert (found.kind, found.server, found.meeting) == ("signed", "bbb.example.org", "weekly-42")
        assert found.url == SIGNED          # its signature covers the query: nothing of it may change
        assert link_bigbluebutton(SIGNED.replace("https://", "http://"), SERVERS).url == SIGNED
        assert link_bigbluebutton(SIGNED + "#frag", SERVERS).url == SIGNED

    def test_a_load_balancer_s_path_and_a_role_in_place_of_a_password_are_joined(self):
        link = "https://bbb.example.org/api/join?fullName=Room&meetingID=m1&role=VIEWER&checksum=abc"
        assert link_bigbluebutton(link, SERVERS).kind == "signed"

    @pytest.mark.parametrize("link", [
        "https://bbb.example.org/bigbluebutton/api/join?fullName=Room&meetingID=m1",          # no signature
        "https://bbb.example.org/bigbluebutton/api/join?fullName=Room&checksum=abc",          # no meeting
        "https://bbb.example.org/bigbluebutton/api/create?meetingID=m1&checksum=abc",         # another call of the API
    ])
    def test_an_unsigned_or_other_api_call_is_no_meeting(self, link):
        assert link_bigbluebutton(link, SERVERS) is None


class TestWhatIsNotAMeeting:
    @pytest.mark.parametrize("link", [
        "https://bbb.example.org/",                                       # the server, no meeting
        "https://bbb.example.org/b/ana-x7k-2pq",                          # Greenlight 2, no longer maintained
        "https://bbb.example.org/html5client/join?sessionToken=abc123",   # one person's session, already made
        "https://bbb.example.org/rooms",                                  # the list of a user's rooms
        "https://bbb.example.org/rooms/abc/recordings",
        "https://other.example.org/rooms/abc-def-ghi/join",               # not on the list
        "https://sub.bbb.example.org/rooms/abc-def-ghi/join",             # a subdomain is another server
        "https://bbb.example.org:8443/rooms/abc-def-ghi/join",            # and so is another port
        "https://evil.example.com/?next=https://bbb.example.org/rooms/abc-def-ghi/join",
        "https://bbb.example.org@evil.example.com/rooms/abc-def-ghi/join",
        "https://someone@bbb.example.org/rooms/abc-def-ghi/join",         # a sign-in: no meeting link has one
        "ftp://bbb.example.org/rooms/abc-def-ghi/join",
        "https://bbb.example.org/rooms/abc def/join",
        "", None,
    ])
    def test_it_is_not_joined(self, link):
        assert link_bigbluebutton(link, SERVERS) is None
        assert link_is_bigbluebutton(link, SERVERS) is False

    def test_an_empty_list_joins_nothing(self):
        assert link_bigbluebutton("https://bbb.example.org/rooms/abc-def-ghi/join", []) is None
        assert link_bigbluebutton(SIGNED, None) is None

    def test_the_list_is_read_as_people_type_it(self):
        assert link_is_bigbluebutton("https://bbb.example.org/rooms/abc/join", ["https://BBB.example.org/"])


class TestTheConfig:
    def test_the_list_is_empty_by_default_and_the_platform_is_off(self):
        meeting = MeetingConfig()
        assert meeting.bigbluebutton_domains == []
        assert "bigbluebutton" not in DEFAULT_PLATFORMS

    def test_entries_are_kept_as_the_room_compares_them_and_what_is_not_a_server_is_left_out(self, caplog):
        with caplog.at_level(logging.WARNING):
            meeting = MeetingConfig(bigbluebutton_domains=["BBB.example.org", "https://bbb.example.org/", "not a server", "gl.example.org"])
        assert meeting.bigbluebutton_domains == ["bbb.example.org", "gl.example.org"]
        assert "meeting.bigbluebutton_domains: 'not a server' is not a server's name" in caplog.text

    def test_a_bare_word_is_one_server_and_the_list_goes_back_into_the_file(self):
        config = Config.from_dict({"meeting": {"bigbluebutton_domains": "bbb.example.org", "platforms": ["zoom", "bigbluebutton"]}})
        assert config.meeting.bigbluebutton_domains == ["bbb.example.org"]
        assert config.to_dict()["meeting"]["bigbluebutton_domains"] == ["bbb.example.org"]
