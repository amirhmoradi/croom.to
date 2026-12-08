"""A CalDAV booking whose link is on one of the room's own servers, for every platform the room names servers for: Jitsi Meet,
BigBlueButton, La Suite Meet, Nextcloud Talk and Element Call. Each is read as the booking's link, and so offered to join, through the
real CalDAV provider against the stand-in server, as the Microsoft 365 and Google calendars read it; with no list, no link. The check
command reads them as the room does. No real server, no network."""

import io
from datetime import timedelta

import pytest

from croom.calendar.check import check_calendar
from croom.calendar.providers.base import MeetingPlatform
from croom.calendar.providers.caldav import CalDAVCalendarProvider
from tests.unit.calendar.caldav_stand_in import CalDAVStandIn
from tests.unit.calendar.test_caldav_bookings import password_file, room_config  # noqa: F401  (a fixture, and the room's config)
from tests.unit.calendar.test_caldav_provider import signed_in, soon, stamp, vcal

# platform: (the provider's list, the config's platform, a server, a link on it)
PLATFORMS = {
    MeetingPlatform.JITSI: ("jitsi_domains", "jitsi", "jitsi.example.org", "https://jitsi.example.org/WeeklyReview"),
    MeetingPlatform.BIGBLUEBUTTON: ("bigbluebutton_domains", "bigbluebutton", "bbb.example.org",
                                    "https://bbb.example.org/rooms/abc-def-ghi-jkl/join"),
    MeetingPlatform.LASUITE_MEET: ("lasuite_meet_domains", "lasuite_meet", "visio.example.org", "https://visio.example.org/abc-defg-hij"),
    MeetingPlatform.NEXTCLOUD_TALK: ("nextcloud_talk_domains", "nextcloud_talk", "cloud.example.org",
                                     "https://cloud.example.org/call/abcd1234"),
    MeetingPlatform.ELEMENT_CALL: ("element_call_domains", "element_call", "call.example.org",
                                   "https://call.example.org/room/#/standup?roomId=!abc123:example.org&password=Xy7secret"),
}
WORDS = {
    MeetingPlatform.JITSI: "Jitsi Meet link",
    MeetingPlatform.BIGBLUEBUTTON: "BigBlueButton link",
    MeetingPlatform.LASUITE_MEET: "La Suite Meet link",
    MeetingPlatform.NEXTCLOUD_TALK: "Nextcloud Talk link",
    MeetingPlatform.ELEMENT_CALL: "Element Call link",
}


@pytest.fixture
async def server():
    stand_in = await CalDAVStandIn().start()
    yield stand_in
    await stand_in.close()


def booking(uid, link, where="LOCATION", title="Planning", hours=2):
    start = soon(hours)
    return vcal(f"UID:{uid}\r\nDTSTART:{stamp(start)}\r\nDTEND:{stamp(start + timedelta(hours=1))}\r\nSUMMARY:{title}\r\n"
                f"{where}:{link}")


@pytest.mark.parametrize("platform", list(PLATFORMS), ids=[p.value for p in PLATFORMS])
async def test_a_link_on_one_of_the_room_s_servers_is_the_booking_s_link(server, platform):
    attribute, _, host, link = PLATFORMS[platform]
    server.put("a.ics", booking("a", link))
    server.put("b.ics", booking("b", f"Join here: {link}", where="DESCRIPTION", hours=4))
    provider, _ = await signed_in(server)
    setattr(provider, attribute, (host,))
    events = sorted(await provider.get_events(server.base, soon(0), soon(24)), key=lambda e: e.start_time)
    assert [(e.meeting_url, e.meeting_platform) for e in events] == [(link, platform)] * 2


@pytest.mark.parametrize("platform", list(PLATFORMS), ids=[p.value for p in PLATFORMS])
async def test_with_no_server_listed_the_link_is_none(server, platform):
    _, _, _, link = PLATFORMS[platform]
    server.put("a.ics", booking("a", link))
    provider, _ = await signed_in(server)
    (event,) = await provider.get_events(server.base, soon(0), soon(24))
    assert event.meeting_url is None


@pytest.mark.parametrize("platform", list(PLATFORMS), ids=[p.value for p in PLATFORMS])
async def test_another_platform_s_list_does_not_make_the_link(server, platform):
    _, _, host, link = PLATFORMS[platform]
    server.put("a.ics", booking("a", link))
    provider, _ = await signed_in(server)
    for other, (attribute, _, _, _) in PLATFORMS.items():
        if other != platform and other != MeetingPlatform.JITSI:     # a Jitsi list naming a host is the room's choice for it
            setattr(provider, attribute, (host,))
    (event,) = await provider.get_events(server.base, soon(0), soon(24))
    assert event.meeting_url is None


async def test_the_check_reads_every_platform_s_link_as_the_room_does(server, password_file):  # noqa: F811
    for n, (platform, (_, _, _, link)) in enumerate(PLATFORMS.items()):
        server.put(f"{n}.ics", booking(str(n), link, title=f"Meeting{n}", hours=2 + n))
    config = room_config(server, password_file)
    config.meeting.platforms = ["zoom", "google_meet"] + [name for _, name, _, _ in PLATFORMS.values()]
    for attribute, _, host, _ in PLATFORMS.values():
        setattr(config.meeting, attribute, [host])
    out = io.StringIO()
    code = await check_calendar(config, out, provider_factory=lambda: CalDAVCalendarProvider(ssl_context=server.client_ssl()))
    text = out.getvalue()
    assert code == 0, text
    lines = {n: next(line for line in text.splitlines() if f"Meeting{n}" in line) for n in range(len(PLATFORMS))}
    for n, platform in enumerate(PLATFORMS):
        assert lines[n].rstrip().endswith(WORDS[platform]), lines[n]
