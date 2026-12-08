"""
Meeting platform providers.

Each provider implements the MeetingProvider interface for
a specific video conferencing platform.
"""

import logging

from croom.meeting.providers.base import MeetingProvider, MeetingInfo, MeetingState
from croom.meeting.providers.bigbluebutton import BigBlueButtonProvider
from croom.meeting.providers.google_meet import GoogleMeetProvider
from croom.meeting.providers.jitsi import JitsiProvider
from croom.meeting.providers.lasuite_meet import LaSuiteMeetProvider
from croom.meeting.providers.nextcloud_talk import NextcloudTalkProvider
from croom.meeting.providers.element_call import ElementCallProvider
from croom.meeting.providers.teams import TeamsProvider
from croom.meeting.providers.zoom import ZoomProvider
from croom.meeting.providers.webex import WebexProvider

logger = logging.getLogger(__name__)


def get_provider(platform: str) -> type:
    """
    Get provider class for platform name.

    Args:
        platform: Platform name ('google_meet', 'teams', 'zoom', 'webex', 'jitsi', 'bigbluebutton', 'lasuite_meet',
                  'nextcloud_talk', 'element_call')

    Returns:
        Provider class
    """
    return get_all_providers().get(platform)


def build_provider(platform: str, config, display=None) -> "MeetingProvider | None":
    """
    The provider instance for a platform, given the agent's Config and the TV
    display whose page it borrows (spec 2026-10-07 TV, section 4.3). Zoom uses
    the Meeting SDK when its credentials file is configured; otherwise the
    public web client, with one warning (spec 2026-09-25 Zoom, section 4.2). Google Meet
    gets the room's name (spec 2026-10-07 Google Meet, section 4.2). Jitsi Meet gets the
    room's list of servers and the key of a secured one (spec 2026-11-29).
    """
    if platform == "zoom":
        from croom.meeting.zoom_auth import zoom_not_configured_reason
        from croom.meeting.providers.zoom_sdk import ZoomSdkProvider

        reason = zoom_not_configured_reason(config.meeting.zoom_credentials_path)
        if reason is None:
            return ZoomSdkProvider.from_config(config, display)
        logger.warning(f"Zoom Meeting SDK not configured: {reason}; using the web client, "
                       "which Zoom blocks for automated guests")
        return ZoomProvider(display=display)
    if platform == "google_meet":
        from croom.meeting.providers.google_meet import GoogleMeetProvider

        return GoogleMeetProvider.from_config(config, display)
    if platform == "jitsi":
        # Jitsi Meet on the room's own servers (spec 2026-11-29): its links are known by the room's list, not by their shape
        return JitsiProvider.from_config(config, display)
    if platform == "bigbluebutton":
        # BigBlueButton on the room's own servers (spec 2026-12-07): its links too are known by the room's list
        return BigBlueButtonProvider.from_config(config, display)
    if platform == "lasuite_meet":
        # La Suite Meet on the room's own servers (spec 2026-12-08): its links too are known by the room's list
        return LaSuiteMeetProvider.from_config(config, display)
    if platform == "nextcloud_talk":
        # Nextcloud Talk on the room's own servers (spec 2026-12-08 Nextcloud Talk): its links too are known by the room's list
        return NextcloudTalkProvider.from_config(config, display)
    if platform == "element_call":
        # Element Call on the room's own servers, with the room's Matrix account (spec 2026-12-08 Element Call)
        return ElementCallProvider.from_config(config, display)
    if platform == "teams":
        # Teams through the organization's Azure Communication Services resource (spec 2026-11-29 Teams)
        return TeamsProvider.from_config(config, display)
    provider_cls = get_provider(platform)
    return provider_cls() if provider_cls else None


def get_all_providers() -> dict:
    """Get all available provider classes."""
    return {
        "google_meet": GoogleMeetProvider,
        "teams": TeamsProvider,
        "zoom": ZoomProvider,
        "webex": WebexProvider,
        "jitsi": JitsiProvider,
        "bigbluebutton": BigBlueButtonProvider,
        "lasuite_meet": LaSuiteMeetProvider,
        "nextcloud_talk": NextcloudTalkProvider,
        "element_call": ElementCallProvider,
    }


__all__ = [
    "MeetingProvider",
    "MeetingInfo",
    "MeetingState",
    "BigBlueButtonProvider",
    "GoogleMeetProvider",
    "JitsiProvider",
    "LaSuiteMeetProvider",
    "NextcloudTalkProvider",
    "ElementCallProvider",
    "TeamsProvider",
    "ZoomProvider",
    "WebexProvider",
    "get_provider",
    "build_provider",
    "get_all_providers",
]
