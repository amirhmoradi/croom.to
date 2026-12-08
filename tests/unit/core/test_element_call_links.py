"""Whose link is this, when an Element Call server can have any name (spec 2026-12-08 Element Call, decisions 2 and 3): a link is an
Element Call call only when its host is on the room's list and it names a call in the standalone app's form, /room/ with the room's
ID or its alias. The call's key (password=) is kept, and never written whole to the journal."""

import logging

import pytest

from croom.core.config import DEFAULT_PLATFORMS, Config, MeetingConfig
from croom.links import element_call_journal, link_element_call, link_is_element_call

SERVERS = ["call.example.org", "matrix.example.org", "call.example.edu:8443"]
KEY = "Xy7_secretKey-123"


class TestACall:
    @pytest.mark.parametrize("link, room_id, name, opened", [
        # the link Element Call gives: the call's name in the fragment, its parameters after it
        (f"https://call.example.org/room/#/standup?roomId=!abc123:example.org&password={KEY}", "!abc123:example.org", "standup",
         f"https://call.example.org/room/#/standup?roomId=!abc123:example.org&password={KEY}&lang=en&confineToRoom=true"),
        # the same with the parameters in the query, as older versions wrote it: the room opens them in the fragment
        (f"https://call.example.org/room/?roomId=!abc123:example.org&password={KEY}#/standup", "!abc123:example.org", "standup",
         f"https://call.example.org/room/#/standup?roomId=!abc123:example.org&password={KEY}&lang=en&confineToRoom=true"),
        # without a key, with a homeserver to go through
        ("https://call.example.org/room/#/standup?roomId=!abc123:example.org&viaServers=example.org", "!abc123:example.org", "standup",
         "https://call.example.org/room/#/standup?roomId=!abc123:example.org&viaServers=example.org&lang=en&confineToRoom=true"),
        # an alias alone
        ("https://call.example.org/room/#/weekly-review", "", "weekly-review",
         "https://call.example.org/room/#/weekly-review?lang=en&confineToRoom=true"),
        # the room's ID with no name
        ("https://call.example.org/room/#?roomId=!abc123:example.org", "!abc123:example.org", "",
         "https://call.example.org/room/#?roomId=!abc123:example.org&lang=en&confineToRoom=true"),
        # the link's display parameters are dropped, and the room's own replace the link's
        ("https://call.example.org/room/#/standup?roomId=!abc123:example.org&lang=fr&skipLobby=true&posthogApiHost=https://ph.example.net"
         "&confineToRoom=false&displayName=Someone", "!abc123:example.org", "standup",
         "https://call.example.org/room/#/standup?roomId=!abc123:example.org&lang=en&confineToRoom=true"),
        ("call.example.org/room/#/standup?roomId=!abc123:example.org", "!abc123:example.org", "standup",
         "https://call.example.org/room/#/standup?roomId=!abc123:example.org&lang=en&confineToRoom=true"),
        ("http://Call.Example.org.:443/room#/standup", "", "standup",
         "https://call.example.org/room/#/standup?lang=en&confineToRoom=true"),
        ("https://call.example.edu:8443/room/#/standup", "", "standup",
         "https://call.example.edu:8443/room/#/standup?lang=en&confineToRoom=true"),
    ])
    def test_a_call_on_a_listed_server_is_one(self, link, room_id, name, opened):
        found = link_element_call(link, SERVERS)
        assert found is not None
        assert (found.room_id, found.name, found.url) == (room_id, name, opened)
        assert found.server in SERVERS
        assert link_is_element_call(link, SERVERS) is True

    def test_the_key_is_kept_and_never_shown(self):
        found = link_element_call(f"https://call.example.org/room/#/standup?roomId=!abc123:example.org&password={KEY}", SERVERS)
        assert found.keyed is True and KEY in found.url
        assert KEY not in repr(found) and KEY not in found.journal and KEY not in found.page
        assert found.journal == "standup on call.example.org"
        assert found.page == "https://call.example.org/room/#/standup?roomId=!abc123:example.org"
        assert link_element_call("https://call.example.org/room/#/standup", SERVERS).keyed is False

    def test_the_page_is_opened_in_the_language_asked_for(self):
        found = link_element_call(f"https://call.example.org/room/#/standup?roomId=!abc123:example.org&password={KEY}&lang=de", SERVERS)
        assert found.url_in("fr") == f"https://call.example.org/room/#/standup?roomId=!abc123:example.org&password={KEY}&lang=fr&confineToRoom=true"
        assert found.url_in("zh-Hans").endswith("&lang=zh-Hans&confineToRoom=true")
        for anything_else in ("en", "", "fr&skipLobby=true", "x" * 20):
            assert found.url_in(anything_else) == found.url and found.url.endswith("&lang=en&confineToRoom=true")

    def test_a_guest_s_name_goes_last_and_whole(self):
        """Way (a) (spec section 12): displayName= makes Element Call's page register a guest under it; a link's own is dropped."""
        found = link_element_call("https://call.example.org/room/#/standup?roomId=!abc123:example.org&displayName=Eve", SERVERS)
        assert "Eve" not in found.url
        assert found.url_in("fr", "Room 4 & co #2").endswith("&lang=fr&confineToRoom=true&displayName=Room%204%20%26%20co%20%232")
        assert found.url_in("en", "  ") == found.url

    def test_a_link_with_no_name_is_written_by_its_room_s_id(self):
        found = link_element_call("https://call.example.org/room/#?roomId=!abc123:example.org", SERVERS)
        assert found.journal == "!abc123:example.org on call.example.org"

    def test_the_journal_never_has_a_key_whatever_the_link(self):
        for link in (f"https://call.example.org/room/#/standup?password={KEY}", f"https://call.example.org/room/?password={KEY}#/standup"):
            assert KEY not in element_call_journal(link, SERVERS)
        # a link that is not Element Call's is written as it was
        assert element_call_journal("https://zoom.us/j/123", SERVERS) == "https://zoom.us/j/123"


class TestWhatIsNotACall:
    @pytest.mark.parametrize("link", [
        "https://call.example.org/",                                   # the home page
        "https://call.example.org/room/",                              # no call named
        "https://call.example.org/room/#/",
        "https://call.example.org/standup",                            # the deprecated form: unencrypted, open to anyone who types it
        "https://call.example.org/room/standup",
        "https://call.example.org/login",
        "https://call.example.org/room/#/standup?widgetId=w1&parentUrl=https://app.example.org",   # a widget's address
        "https://call.example.org/room/#?roomId=abc123:example.org",   # not a room's ID
        "https://matrix.to/#/!abc123:example.org",
        "https://app.element.io/#/room/!abc123:example.org",
        "https://other.example.org/room/#/standup",                    # not on the list
        "https://sub.call.example.org/room/#/standup",                 # a subdomain is another server
        "https://call.example.org:8443/room/#/standup",                # and so is another port
        "https://evil.example.com/?next=https://call.example.org/room/#/standup",
        "https://call.example.org@evil.example.com/room/#/standup",
        "https://someone@call.example.org/room/#/standup",
        "ftp://call.example.org/room/#/standup",
        "https://call.example.org/room/#/stand up",
        "", None,
    ])
    def test_it_is_not_joined(self, link):
        assert link_element_call(link, SERVERS) is None
        assert link_is_element_call(link, SERVERS) is False

    def test_an_empty_list_joins_nothing(self):
        assert link_element_call("https://call.example.org/room/#/standup", []) is None
        assert link_element_call("https://call.example.org/room/#/standup", None) is None

    def test_the_list_is_read_as_people_type_it(self):
        assert link_is_element_call("https://call.example.org/room/#/standup", ["https://CALL.example.org/"])


class TestTheConfig:
    def test_the_list_is_empty_by_default_the_platform_is_off_and_the_key_file_unnamed(self):
        meeting = MeetingConfig()
        assert meeting.element_call_domains == [] and meeting.element_call_credentials_path == ""
        assert "element_call" not in DEFAULT_PLATFORMS

    def test_entries_are_kept_as_the_room_compares_them_and_what_is_not_a_server_is_left_out(self, caplog):
        with caplog.at_level(logging.WARNING):
            meeting = MeetingConfig(element_call_domains=["Call.example.org", "https://call.example.org/", "not a server",
                                                          "matrix.example.org"])
        assert meeting.element_call_domains == ["call.example.org", "matrix.example.org"]
        assert "meeting.element_call_domains: 'not a server' is not a server's name" in caplog.text

    def test_the_list_and_the_key_file_go_back_into_the_file(self):
        config = Config.from_dict({"meeting": {"element_call_domains": "call.example.org", "platforms": ["zoom", "element_call"],
                                               "element_call_credentials_path": "/etc/croom/element-call-credentials.json"}})
        assert config.meeting.element_call_domains == ["call.example.org"]
        assert "element_call" in config.meeting.platforms
        meeting = config.to_dict()["meeting"]
        assert meeting["element_call_domains"] == ["call.example.org"]
        assert meeting["element_call_credentials_path"] == "/etc/croom/element-call-credentials.json"
