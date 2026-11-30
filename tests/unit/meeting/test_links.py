"""A meeting link is sorted by the host it names, not by a name found somewhere in its text."""

import pytest

from croom.calendar.providers.base import MeetingPlatform, detect_meeting_platform
from croom.links import link_host_and_path, link_is_google_meet, link_is_on
from croom.meeting.providers.base import detect_platform
from croom.meeting.providers.google_meet import GoogleMeetProvider
from croom.meeting.providers.zoom import ZoomProvider

REAL = [
    ("https://meet.google.com/abc-defg-hij", "google_meet", MeetingPlatform.GOOGLE_MEET),
    ("meet.google.com/abc-defg-hij", "google_meet", MeetingPlatform.GOOGLE_MEET),
    ("HTTPS://Meet.Google.Com/abc-defg-hij?authuser=0", "google_meet", MeetingPlatform.GOOGLE_MEET),
    ("https://g.co/meet/standup", "google_meet", MeetingPlatform.GOOGLE_MEET),
    ("https://zoom.us/j/1234567890?pwd=abc", "zoom", MeetingPlatform.ZOOM),
    ("https://example-company.zoom.us/j/1234567890", "zoom", MeetingPlatform.ZOOM),
    ("https://zoom.us:443/j/1234567890", "zoom", MeetingPlatform.ZOOM),
    ("https://www.zoomgov.com/j/1234567890", "zoom", MeetingPlatform.ZOOM),
    ("https://teams.microsoft.com/l/meetup-join/19%3ameeting%40thread.v2/0?context=%7b%7d", "teams", MeetingPlatform.MICROSOFT_TEAMS),
    ("https://teams.microsoft.com/meet/123456789012?p=AbCdEf", "teams", MeetingPlatform.MICROSOFT_TEAMS),
    ("https://teams.live.com/meet/9312345678", "teams", MeetingPlatform.MICROSOFT_TEAMS),
    ("https://example.webex.com/meet/someone", "webex", MeetingPlatform.WEBEX),
]

# Each of these names a platform somewhere in its text and belongs to somebody else
NOT_THEIRS = [
    "https://example.org/?next=meet.google.com/abc-defg-hij",
    "https://example.org/meet.google.com/abc-defg-hij",
    "https://meet.google.com.example.org/abc-defg-hij",
    "https://meet.google.com@example.org/abc-defg-hij",
    "https://notmeet.google.com.example.org/",
    "https://example.org/zoom.us/j/1234567890",
    "https://zoom.us.example.org/j/1234567890",
    "https://notzoom.us/j/1234567890",
    "https://example.org/#teams.microsoft.com",
    "https://evilwebex.com/meet/someone",
    "https://g.co/meetings",
    "https://example.org/g.co/meet/standup",
]


@pytest.mark.parametrize("url,name,platform", REAL)
def test_a_platforms_own_link_is_recognised(url, name, platform):
    assert detect_platform(url) == name
    assert detect_meeting_platform(url) == platform


@pytest.mark.parametrize("url", NOT_THEIRS)
def test_a_platform_named_elsewhere_in_a_link_is_not_that_platform(url):
    assert detect_platform(url) is None
    assert detect_meeting_platform(url) == MeetingPlatform.UNKNOWN
    assert not ZoomProvider.can_handle_url(url)


def test_text_that_names_no_host_is_no_platform():
    for text in ("", "   ", "abc-defg-hij", "https://", "http://[not-an-address]/"):
        assert detect_platform(text) is None
        assert detect_meeting_platform(text) == MeetingPlatform.UNKNOWN
    assert link_host_and_path("https://[::1]:8080/x") == ("::1", "/x")
    assert link_host_and_path("Zoom.US./j/1") == ("zoom.us", "/j/1")


def test_a_bare_meet_code_is_still_a_meet_link_to_the_meet_provider():
    assert GoogleMeetProvider.can_handle_url("abc-defg-hij")
    assert GoogleMeetProvider.can_handle_url("https://meet.google.com/abc-defg-hij")
    assert GoogleMeetProvider.can_handle_url("https://meet.google.com/lookup/abc")
    assert not GoogleMeetProvider.can_handle_url("https://example.org/?to=meet.google.com")


def test_the_helpers_agree_on_subdomains_and_exact_hosts():
    assert link_is_on("https://a.b.zoom.us/x", "zoom.us")
    assert not link_is_on("https://zoom.us.evil.example/x", "zoom.us")
    assert link_is_google_meet("g.co/meet")
    assert not link_is_google_meet("https://www.g.co.example/meet")
