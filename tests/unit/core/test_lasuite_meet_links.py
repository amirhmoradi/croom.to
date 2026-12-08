"""Whose link is this, when a La Suite Meet server can have any name (spec 2026-12-08, decisions 2 and 3): a link is a La Suite Meet
call only when its host is on the room's list and its path is a room code, three, four and three letters or digits."""

import logging

import pytest

from croom.core.config import DEFAULT_PLATFORMS, Config, MeetingConfig
from croom.links import link_is_lasuite_meet, link_lasuite_meet

SERVERS = ["meet.example.org", "visio.example.gouv.fr:8443"]


class TestARoomCode:
    @pytest.mark.parametrize("link, code, opened", [
        ("https://meet.example.org/abc-defg-hij", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("https://meet.example.org/abc-defg-hij/", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        # in any case, with or without the hyphens, as the page's own route takes it; opened as the page writes it
        ("https://meet.example.org/ABC-DEFG-HIJ", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("https://meet.example.org/abcdefghij", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("https://meet.example.org/abc-defghij", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("https://meet.example.org/ab1-2345-xy9", "ab1-2345-xy9", "https://meet.example.org/ab1-2345-xy9?silentLogin=false"),
        ("meet.example.org/abc-defg-hij", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("http://Meet.Example.org./abc-defg-hij", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("https://meet.example.org:443/abc-defg-hij", "abc-defg-hij", "https://meet.example.org/abc-defg-hij?silentLogin=false"),
        ("https://visio.example.gouv.fr:8443/abc-defg-hij", "abc-defg-hij",
         "https://visio.example.gouv.fr:8443/abc-defg-hij?silentLogin=false"),
        # the link's own query and fragment are dropped, and silent sign-in is turned off
        ("https://meet.example.org/abc-defg-hij?silentLogin=true&x=1#frag", "abc-defg-hij",
         "https://meet.example.org/abc-defg-hij?silentLogin=false"),
    ])
    def test_a_code_on_a_listed_server_is_a_call(self, link, code, opened):
        found = link_lasuite_meet(link, SERVERS)
        assert found is not None
        assert (found.code, found.url) == (code, opened)
        assert found.server in SERVERS
        assert link_is_lasuite_meet(link, SERVERS) is True


class TestWhatIsNotACall:
    @pytest.mark.parametrize("link", [
        "https://meet.example.org/",                                   # the home page
        "https://meet.example.org/feedback",
        "https://meet.example.org/sdk/create-popup",
        "https://meet.example.org/recording/0f9c4b4e-3c1d-4b5e-9a39-1d1c2d3e4f50",
        "https://meet.example.org/abc-defg-hi",                        # one character short
        "https://meet.example.org/abc-defg-hijk",                      # one too many
        "https://meet.example.org/abc_defg_hij",
        "https://meet.example.org/abc-defg-hij/extra",
        "https://meet.example.org/rooms/abc-defg-hij",
        "https://other.example.org/abc-defg-hij",                      # not on the list
        "https://sub.meet.example.org/abc-defg-hij",                   # a subdomain is another server
        "https://meet.example.org:8443/abc-defg-hij",                  # and so is another port
        "https://evil.example.com/?next=https://meet.example.org/abc-defg-hij",
        "https://evil.example.com/meet.example.org/abc-defg-hij",
        "https://meet.example.org@evil.example.com/abc-defg-hij",
        "https://someone@meet.example.org/abc-defg-hij",               # a sign-in: no call link has one
        "ftp://meet.example.org/abc-defg-hij",
        "https://meet.example.org/abc defg hij",
        "", None,
    ])
    def test_it_is_not_joined(self, link):
        assert link_lasuite_meet(link, SERVERS) is None
        assert link_is_lasuite_meet(link, SERVERS) is False

    def test_an_empty_list_joins_nothing(self):
        assert link_lasuite_meet("https://meet.example.org/abc-defg-hij", []) is None
        assert link_lasuite_meet("https://meet.example.org/abc-defg-hij", None) is None

    def test_the_list_is_read_as_people_type_it(self):
        assert link_is_lasuite_meet("https://meet.example.org/abc-defg-hij", ["https://MEET.example.org/"])


class TestTheConfig:
    def test_the_list_is_empty_by_default_and_the_platform_is_off(self):
        meeting = MeetingConfig()
        assert meeting.lasuite_meet_domains == []
        assert "lasuite_meet" not in DEFAULT_PLATFORMS

    def test_entries_are_kept_as_the_room_compares_them_and_what_is_not_a_server_is_left_out(self, caplog):
        with caplog.at_level(logging.WARNING):
            meeting = MeetingConfig(lasuite_meet_domains=["Meet.example.org", "https://meet.example.org/", "not a server", "visio.example.org"])
        assert meeting.lasuite_meet_domains == ["meet.example.org", "visio.example.org"]
        assert "meeting.lasuite_meet_domains: 'not a server' is not a server's name" in caplog.text

    def test_a_bare_word_is_one_server_and_the_list_goes_back_into_the_file(self):
        config = Config.from_dict({"meeting": {"lasuite_meet_domains": "meet.example.org", "platforms": ["zoom", "lasuite_meet"]}})
        assert config.meeting.lasuite_meet_domains == ["meet.example.org"]
        assert "lasuite_meet" in config.meeting.platforms
        assert config.to_dict()["meeting"]["lasuite_meet_domains"] == ["meet.example.org"]
