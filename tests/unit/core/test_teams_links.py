"""
Whose link is a Teams meeting (spec 2026-11-29 Teams, decision 6): by rule, on Teams' own hosts, in the two forms Microsoft's calling
library takes (seen when it was tried offline on 2026-11-30), with the two forms the room recognises and cannot join refused in words.
"""

import pytest

from croom.links import TEAMS_INCOMPLETE, TEAMS_PERSONAL, link_teams_meeting, teams_refusal

CONTEXT = "%7b%22Tid%22%3a%2272f988bf-0000-0000-0000-000000000000%22%2c%22Oid%22%3a%2211111111-2222-3333-4444-555555555555%22%7d"
THREAD = "19%3ameeting_TWVldGluZw%40thread.v2"
MEETUP = f"https://teams.microsoft.com/l/meetup-join/{THREAD}/0?context={CONTEXT}"


class TestRecognised:
    def test_a_meetup_join_link_with_its_context_is_joined_as_it_is(self):
        assert link_teams_meeting(MEETUP) == {"link": MEETUP, "id": f"meetup-join {THREAD}"[:60]}

    def test_a_meet_link_with_its_number_and_passcode(self):
        link = "https://teams.microsoft.com/meet/123456789012?p=AbCdEf"
        assert link_teams_meeting(link) == {"link": link, "id": "123456789012"}

    def test_teams_new_domain_is_teams_too(self):
        assert link_teams_meeting(MEETUP.replace("teams.microsoft.com", "teams.cloud.microsoft"))["link"].startswith("https://teams.cloud.microsoft/")

    def test_http_is_joined_over_https_and_the_fragment_is_dropped(self):
        found = link_teams_meeting(MEETUP.replace("https://", "http://") + "#anything")
        assert found["link"] == MEETUP

    def test_a_link_typed_without_its_scheme_or_in_capitals(self):
        assert link_teams_meeting("TEAMS.Microsoft.com/meet/123456789012")["link"] == "https://teams.microsoft.com/meet/123456789012"


class TestNotTeams:
    @pytest.mark.parametrize("link", [
        "https://teams.microsoft.com.example.org/l/meetup-join/x/0?context=y",
        "https://example.org/l/meetup-join/x/0?context=y",
        "https://example.org/?next=https://teams.microsoft.com/meet/123456789012",
        "https://evil.teams.microsoft.com/meet/123456789012",
        "https://user@teams.microsoft.com/meet/123456789012",
        "https://teams.microsoft.com:8443/meet/123456789012",
        "ftp://teams.microsoft.com/meet/123456789012",
        "https://teams.microsoft.com/l/channel/19%3aabc%40thread.tacv2/General",
        "https://teams.microsoft.com/l/chat/0/0?users=a@example.org",
        "https://teams.microsoft.com/dl/launcher/launcher.html?url=%2F_%23%2Fl%2Fmeetup-join%2Fx%2F0",
        "https://teams.microsoft.com/meet/abc",
        "https://gov.teams.microsoft.us/l/meetup-join/x/0?context=y",
        "",
    ])
    def test_is_not_a_teams_meeting(self, link):
        assert link_teams_meeting(link) is None
        assert teams_refusal(link) is None

    def test_teams_for_personal_use_is_refused_in_words(self):
        link = "https://teams.live.com/meet/9876543210987?p=AbCdEfGh"
        assert link_teams_meeting(link) is None and teams_refusal(link) == TEAMS_PERSONAL

    def test_a_meetup_join_link_that_lost_its_context_is_refused_in_words(self):
        for link in (f"https://teams.microsoft.com/l/meetup-join/{THREAD}/0", f"https://teams.microsoft.com/l/meetup-join/{THREAD}/0?context="):
            assert link_teams_meeting(link) is None and teams_refusal(link) == TEAMS_INCOMPLETE
