"""Whose link is this, when a Nextcloud server can have any name (spec 2026-12-08 Nextcloud Talk, decisions 3 and 4): a link is a Talk
conversation only when its host is on the room's list and its path is a conversation's public link, /call/<token>, with index.php or
the path Nextcloud is installed under before it."""

import logging

import pytest

from croom.core.config import DEFAULT_PLATFORMS, Config, MeetingConfig
from croom.links import link_is_jitsi, link_is_nextcloud_talk, link_nextcloud_talk

SERVERS = ["cloud.example.org", "nc.example.org:8443"]


class TestAConversationLink:
    @pytest.mark.parametrize("link, token, root, index_php, opened", [
        ("https://cloud.example.org/call/abcd1234", "abcd1234", "", False,
         "https://cloud.example.org/call/abcd1234?forceLanguage=en"),
        ("https://cloud.example.org/call/abcd1234/", "abcd1234", "", False,
         "https://cloud.example.org/call/abcd1234?forceLanguage=en"),
        # where Nextcloud's addresses keep index.php
        ("https://cloud.example.org/index.php/call/abcd1234", "abcd1234", "", True,
         "https://cloud.example.org/index.php/call/abcd1234?forceLanguage=en"),
        # a Nextcloud installed under a path
        ("https://cloud.example.org/nextcloud/call/x9y8z7", "x9y8z7", "/nextcloud", False,
         "https://cloud.example.org/nextcloud/call/x9y8z7?forceLanguage=en"),
        ("https://cloud.example.org/apps/nc/index.php/call/x9y8z7", "x9y8z7", "/apps/nc", True,
         "https://cloud.example.org/apps/nc/index.php/call/x9y8z7?forceLanguage=en"),
        # the token as Talk allows it: 4 to 30 lower-case letters and digits
        ("https://cloud.example.org/call/abcd", "abcd", "", False, "https://cloud.example.org/call/abcd?forceLanguage=en"),
        ("https://cloud.example.org/call/" + "a" * 30, "a" * 30, "", False,
         "https://cloud.example.org/call/" + "a" * 30 + "?forceLanguage=en"),
        # written without its scheme, or with http://: joined over https; the host as the list compares it
        ("cloud.example.org/call/abcd1234", "abcd1234", "", False, "https://cloud.example.org/call/abcd1234?forceLanguage=en"),
        ("http://Cloud.Example.org./call/abcd1234", "abcd1234", "", False,
         "https://cloud.example.org/call/abcd1234?forceLanguage=en"),
        ("https://cloud.example.org:443/call/abcd1234", "abcd1234", "", False,
         "https://cloud.example.org/call/abcd1234?forceLanguage=en"),
        ("https://nc.example.org:8443/call/abcd1234", "abcd1234", "", False,
         "https://nc.example.org:8443/call/abcd1234?forceLanguage=en"),
        # the link's own query and fragment are dropped, and the page is asked in English
        ("https://cloud.example.org/call/abcd1234?forceLanguage=de&x=1#message_12", "abcd1234", "", False,
         "https://cloud.example.org/call/abcd1234?forceLanguage=en"),
    ])
    def test_a_conversation_on_a_listed_server_is_a_call(self, link, token, root, index_php, opened):
        found = link_nextcloud_talk(link, SERVERS)
        assert found is not None
        assert (found.token, found.root, found.index_php, found.url) == (token, root, index_php, opened)
        assert found.server in SERVERS
        assert link_is_nextcloud_talk(link, SERVERS) is True

    def test_the_room_api_is_at_the_root_nextcloud_is_installed_under(self):
        assert link_nextcloud_talk("https://cloud.example.org/nextcloud/index.php/call/abcd1234", SERVERS).base == \
            "https://cloud.example.org/nextcloud"
        assert link_nextcloud_talk("https://cloud.example.org/call/abcd1234", SERVERS).base == "https://cloud.example.org"


class TestWhatIsNotACall:
    @pytest.mark.parametrize("link", [
        "https://cloud.example.org/",                                       # Nextcloud's own pages
        "https://cloud.example.org/apps/spreed",                            # Talk's main page
        "https://cloud.example.org/apps/spreed/?token=abcd1234",
        "https://cloud.example.org/index.php/apps/spreed",
        "https://cloud.example.org/apps/files/",
        "https://cloud.example.org/login?redirect_url=/call/abcd1234",
        "https://cloud.example.org/call/abc",                               # a token too short
        "https://cloud.example.org/call/" + "a" * 31,                       # and too long
        "https://cloud.example.org/call/ABCD1234",                          # Talk's tokens are lower case
        "https://cloud.example.org/call/abcd_1234",
        "https://cloud.example.org/call/abcd1234/extra",
        "https://cloud.example.org/call/",
        # a personal invitation sent to one address, joined as that person
        "https://cloud.example.org/call/abcd1234?email=someone%40example.org&access=s3cr3t",
        "nextcloudtalk://cloud.example.org/call/abcd1234",                 # Talk's own app links
        "https://other.example.org/call/abcd1234",                          # not on the list
        "https://sub.cloud.example.org/call/abcd1234",                      # a subdomain is another server
        "https://cloud.example.org:8443/call/abcd1234",                     # and so is another port
        "https://evil.example.com/?next=https://cloud.example.org/call/abcd1234",
        "https://evil.example.com/cloud.example.org/call/abcd1234",
        "https://cloud.example.org@evil.example.com/call/abcd1234",
        "https://someone@cloud.example.org/call/abcd1234",                  # a sign-in: no call link has one
        "ftp://cloud.example.org/call/abcd1234",
        "https://cloud.example.org/call/abcd 1234",
        "", None,
    ])
    def test_it_is_not_joined(self, link):
        assert link_nextcloud_talk(link, SERVERS) is None
        assert link_is_nextcloud_talk(link, SERVERS) is False

    def test_an_empty_list_joins_nothing(self):
        assert link_nextcloud_talk("https://cloud.example.org/call/abcd1234", []) is None
        assert link_nextcloud_talk("https://cloud.example.org/call/abcd1234", None) is None

    def test_the_list_is_read_as_people_type_it(self):
        assert link_is_nextcloud_talk("https://cloud.example.org/call/abcd1234", ["https://CLOUD.example.org/"])

    def test_on_a_host_on_both_lists_the_jitsi_reading_does_not_decide(self):
        # /call/<token> is also a Jitsi tenant and meeting by its shape: who reads it first decides (decision 3), and the room asks Talk first
        assert link_is_jitsi("https://cloud.example.org/call/abcd1234", ["cloud.example.org"])
        assert link_is_nextcloud_talk("https://cloud.example.org/call/abcd1234", ["cloud.example.org"])


class TestTheConfig:
    def test_the_list_is_empty_by_default_and_the_platform_is_off(self):
        meeting = MeetingConfig()
        assert meeting.nextcloud_talk_domains == []
        assert "nextcloud_talk" not in DEFAULT_PLATFORMS

    def test_entries_are_kept_as_the_room_compares_them_and_what_is_not_a_server_is_left_out(self, caplog):
        with caplog.at_level(logging.WARNING):
            meeting = MeetingConfig(nextcloud_talk_domains=["Cloud.example.org", "https://cloud.example.org/", "not a server",
                                                            "nc.example.org"])
        assert meeting.nextcloud_talk_domains == ["cloud.example.org", "nc.example.org"]
        assert "meeting.nextcloud_talk_domains: 'not a server' is not a server's name" in caplog.text

    def test_a_bare_word_is_one_server_and_the_list_goes_back_into_the_file(self):
        config = Config.from_dict({"meeting": {"nextcloud_talk_domains": "cloud.example.org", "platforms": ["zoom", "nextcloud_talk"]}})
        assert config.meeting.nextcloud_talk_domains == ["cloud.example.org"]
        assert "nextcloud_talk" in config.meeting.platforms
        assert config.to_dict()["meeting"]["nextcloud_talk_domains"] == ["cloud.example.org"]
