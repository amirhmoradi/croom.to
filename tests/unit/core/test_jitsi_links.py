"""Whose link is this, when a Jitsi Meet server can have any name (spec 2026-11-29, decisions 2 and 4): a link is a Jitsi meeting only
when its host is on the room's list, and the list is the room's own, read from its config."""

import logging

import pytest

from croom.core.config import DEFAULT_PLATFORMS, Config, MeetingConfig
from croom.links import jitsi_domain, jitsi_domains, link_is_jitsi, link_jitsi_room

SERVERS = ["meet.example.org", "jitsi.example.com:8443"]


class TestTheRoomsList:
    @pytest.mark.parametrize("typed, kept", [
        ("meet.example.org", "meet.example.org"),
        ("  Meet.Example.ORG. ", "meet.example.org"),                 # as people type it
        ("https://meet.example.org/", "meet.example.org"),            # an address pasted whole loses its scheme and its path
        ("https://meet.example.org/WeeklyReview?x=1#config.y=2", "meet.example.org"),
        ("meet.example.org:8443", "meet.example.org:8443"),
        ("meet.example.org:443", "meet.example.org"),                 # the port https has anyway
        ("localhost:18443", "localhost:18443"),
        ("10.0.0.20", "10.0.0.20"),
        ("réunion.example.org", "xn--runion-bva.example.org"),        # the two ways of writing an international name are one
    ])
    def test_an_entry_is_a_host_with_its_port_when_it_has_one(self, typed, kept):
        assert jitsi_domain(typed) == kept

    @pytest.mark.parametrize("typed", ["", "   ", "meet example org", "someone@meet.example.org", "https://", "meet.example.org:99999",
                                       "meet.example.org:port", "-meet.example.org", "meet..example.org", "*.example.org", None, 42, ["meet.example.org"]])
    def test_what_is_not_a_server_s_name_is_no_entry(self, typed):
        assert jitsi_domain(typed) == ""

    def test_the_list_keeps_each_server_once_in_the_order_given_and_leaves_the_rest_out(self):
        assert jitsi_domains(["meet.example.org", "https://MEET.example.org/", "not a name", "jitsi.example.com:8443"]) == SERVERS
        assert jitsi_domains("meet.example.org") == ["meet.example.org"]      # a bare word is one server, not its letters
        assert jitsi_domains(None) == [] and jitsi_domains([]) == []


class TestALink:
    @pytest.mark.parametrize("link, server, meeting", [
        ("https://meet.example.org/WeeklyReview", "meet.example.org", "WeeklyReview"),
        ("meet.example.org/WeeklyReview", "meet.example.org", "WeeklyReview"),                    # typed without its scheme
        ("HTTPS://Meet.Example.org./WeeklyReview", "meet.example.org", "WeeklyReview"),           # the meeting's name keeps its capitals
        ("http://meet.example.org/WeeklyReview", "meet.example.org", "WeeklyReview"),             # joined over https all the same
        ("https://meet.example.org:443/WeeklyReview", "meet.example.org", "WeeklyReview"),
        ("https://meet.example.org/sales/WeeklyReview", "meet.example.org", "sales/WeeklyReview"),   # a tenant and the meeting
        ("https://meet.example.org/Team%20Sync", "meet.example.org", "Team%20Sync"),              # as the link wrote it
        ("https://jitsi.example.com:8443/Standup", "jitsi.example.com:8443", "Standup"),
        ("https://meet.example.org/WeeklyReview/", "meet.example.org", "WeeklyReview"),
    ])
    def test_a_link_on_a_listed_server_names_the_server_and_the_meeting(self, link, server, meeting):
        assert link_jitsi_room(link, SERVERS) == (server, meeting) and link_is_jitsi(link, SERVERS)

    def test_a_link_s_query_and_fragment_are_not_part_of_the_meeting(self):
        # Jitsi takes settings from a link's fragment and a token from its query: the room joins with its own (decision 4)
        link = "https://meet.example.org/WeeklyReview?jwt=someones-token#config.startWithAudioMuted=false&config.prejoinConfig.enabled=true"
        assert link_jitsi_room(link, SERVERS) == ("meet.example.org", "WeeklyReview")

    @pytest.mark.parametrize("link", [
        "https://sub.meet.example.org/WeeklyReview",                  # a subdomain of a listed name is another server
        "https://meet.example.org.evil.example/WeeklyReview",         # and so is a longer name that begins with it
        "https://evil.example/meet.example.org/WeeklyReview",         # a listed name in a path
        "https://evil.example/?next=https://meet.example.org/WeeklyReview",
        "https://evil.example/#https://meet.example.org/WeeklyReview",
        "https://meet.example.org@evil.example/WeeklyReview",         # a listed name before an @ is a sign-in, not a host
        "https://someone@meet.example.org/WeeklyReview",              # and no meeting link has a sign-in
        "https://jitsi.example.com/Standup",                          # the listed server is on port 8443
        "https://meet.example.org:8443/WeeklyReview",                 # and this one is not
        "https://meet.jit.si/WeeklyReview",                           # the public service is not guessed from a link's shape
        "ftp://meet.example.org/WeeklyReview",
        "javascript://meet.example.org/WeeklyReview",
        "https://meet.example.org/",                                  # no meeting is named
        "https://meet.example.org",
        "https://meet.example.org/a/b/c",                             # not a meeting's name, nor a tenant and one
        "https://meet.example.org/static/close.html",                 # Jitsi's own pages are not meetings
        "https://meet.example.org/external_api.js",
        "https://meet.example.org/Weekly Review",
        "WeeklyReview", "", None,
    ])
    def test_any_other_link_is_not_a_jitsi_meeting(self, link):
        assert link_jitsi_room(link, SERVERS) is None and not link_is_jitsi(link, SERVERS)

    def test_with_no_server_named_no_link_is_a_jitsi_meeting(self):
        for servers in ([], (), None, ["not a name"]):
            assert link_jitsi_room("https://meet.example.org/WeeklyReview", servers) is None


class TestTheConfig:
    def test_a_room_names_no_jitsi_server_and_joins_none_by_default(self):
        config = Config()
        assert config.meeting.jitsi_domains == [] and config.meeting.jitsi_credentials_path == ""
        assert "jitsi" not in DEFAULT_PLATFORMS and "jitsi" not in config.meeting.platforms
        assert config.to_dict()["meeting"]["jitsi_domains"] == [] and config.to_dict()["meeting"]["jitsi_credentials_path"] == ""

    def test_the_servers_are_read_as_the_room_compares_them(self):
        config = Config.from_dict({"meeting": {"platforms": ["zoom", "jitsi"], "jitsi_domains": ["https://Meet.Example.org/", "jitsi.example.com:8443"],
                                               "jitsi_credentials_path": "/etc/croom/jitsi-credentials.json"}})
        assert config.meeting.jitsi_domains == SERVERS
        assert config.to_dict()["meeting"]["jitsi_domains"] == SERVERS
        assert config.to_dict()["meeting"]["jitsi_credentials_path"] == "/etc/croom/jitsi-credentials.json"

    def test_a_bare_word_is_one_server_and_nothing_at_all_is_none(self):
        assert MeetingConfig(jitsi_domains="meet.example.org").jitsi_domains == ["meet.example.org"]
        assert MeetingConfig(jitsi_domains=None).jitsi_domains == []

    def test_an_entry_that_is_not_a_server_s_name_is_left_out_with_a_warning_and_never_widens_the_list(self, caplog):
        with caplog.at_level(logging.WARNING):
            config = MeetingConfig(jitsi_domains=["meet.example.org", "*.example.org", "any server at all", ""])
        assert config.jitsi_domains == ["meet.example.org"]
        assert "meeting.jitsi_domains: '*.example.org' is not a server's name (such as meet.example.org): left out" in caplog.text

    def test_a_value_that_is_not_a_list_is_no_server_with_a_warning(self, caplog):
        with caplog.at_level(logging.WARNING):
            assert MeetingConfig(jitsi_domains=False).jitsi_domains == []      # `jitsi_domains: no` in YAML
        assert "meeting.jitsi_domains should be a list" in caplog.text
