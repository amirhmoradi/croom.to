"""
Zoom provider.

Handles joining and controlling Zoom meetings using browser automation.
"""

import asyncio
import logging
import re
from typing import Optional
from urllib.parse import urlparse, parse_qs, quote

from croom.links import link_is_on
from croom.meeting.providers.base import MeetingProvider, MeetingInfo, MeetingState

logger = logging.getLogger(__name__)

try:
    from playwright.async_api import Page
    PLAYWRIGHT_AVAILABLE = True
except ImportError:
    PLAYWRIGHT_AVAILABLE = False


class ZoomProvider(MeetingProvider):
    """
    Zoom meeting provider.

    Uses Playwright to join Zoom meetings via the web client.
    Note: Zoom web client has limited functionality compared to native app.
    """

    # The web client's pre-join form (7.x): the name field is labelled "Your Name" with id
    # input-for-name and no placeholder, and Join is disabled by CSS class until a name is typed.
    NAME_SELECTORS = ['#input-for-name', '#inputname', 'input[placeholder*="name" i]']
    JOIN_SELECTORS = ['button.preview-join-button', '#joinBtn', 'button.join-btn', 'button:has-text("Join")', '[aria-label*="join" i]']
    DISABLED_CLASSES = {'disabled', 'zm-btn--disabled'}
    CONNECT_TIMEOUT_MS = 60000  # how long to wait for the meeting controls after pressing Join

    # URL patterns for Zoom
    ZOOM_URL_PATTERNS = [
        # Standard Zoom meeting link
        re.compile(r"zoom\.us/j/(\d+)", re.IGNORECASE),
        # With password
        re.compile(r"zoom\.us/j/(\d+)\?pwd=", re.IGNORECASE),
        # Web client direct
        re.compile(r"zoom\.us/wc/(\d+)", re.IGNORECASE),
        # Zoomgov
        re.compile(r"zoomgov\.com/j/(\d+)", re.IGNORECASE),
    ]

    def __init__(self, display=None):
        super().__init__()
        # The TV display owns the browser (spec 2026-10-07 TV, section 4.3); this provider borrows its page.
        self._display = display
        self._page: Optional["Page"] = None

    @classmethod
    def from_config(cls, config, display=None) -> "ZoomProvider":
        return cls(display=display)

    @property
    def name(self) -> str:
        return "zoom"

    @property
    def display_name(self) -> str:
        return "Zoom"

    @classmethod
    def can_handle_url(cls, url: str) -> bool:
        """Check if URL is a Zoom meeting link: one whose host is Zoom's, whatever else its text holds."""
        return link_is_on(url, "zoom.us", "zoomgov.com")

    @classmethod
    def extract_meeting_id(cls, url: str) -> Optional[str]:
        """Extract meeting ID from Zoom URL."""
        for pattern in cls.ZOOM_URL_PATTERNS:
            match = pattern.search(url)
            if match:
                return match.group(1)
        return None

    async def initialize(self) -> None:
        """Borrow the TV page."""
        if self._display is None:
            raise RuntimeError("Zoom provider needs the TV display")
        self._page = await self._display.page()
        logger.info("Zoom provider initialized on the TV page")

    async def shutdown(self) -> None:
        """Leave the meeting if still in one; the display owns the browser."""
        if self._state == MeetingState.CONNECTED:
            await self.leave_meeting()
        self._page = None
        logger.info("Zoom provider shutdown")

    async def _show_idle(self) -> None:
        """Hand the page back to the screensaver."""
        if self._display is not None:
            await self._display.show_idle()
        elif self._page is not None:
            await self._page.goto("about:blank")

    async def join_meeting(
        self,
        meeting_url: str,
        display_name: str = "Conference Room",
        camera_on: bool = True,
        mic_on: bool = True,
        passcode: Optional[str] = None
    ) -> MeetingInfo:
        """Join a Zoom meeting via web client."""
        if self._display is not None:
            self._page = await self._display.claim()   # nothing parks the page again until the meeting ends
        if not self._page:
            raise RuntimeError("Provider not initialized")

        meeting_id = self.extract_meeting_id(meeting_url)
        if not meeting_id:
            raise ValueError(f"Invalid Zoom URL: {meeting_url}")

        # A passcode given with the join wins over the link's own pwd (a person who types a code after Zoom refused the
        # link meant that code); without one, the link's pwd
        parsed = urlparse(meeting_url)
        query = parse_qs(parsed.query)
        password = passcode or query.get("pwd", [None])[0]

        self._current_meeting = MeetingInfo(
            platform=self.name,
            meeting_id=meeting_id,
            meeting_url=meeting_url,
            is_camera_on=camera_on,
            is_muted=not mic_on
        )

        self._set_state(MeetingState.JOINING)
        logger.info(f"Joining Zoom meeting: {meeting_id}")

        try:
            # Construct web client URL
            web_url = f"https://zoom.us/wc/{meeting_id}/join"
            if password:
                web_url += f"?pwd={quote(password, safe='')}"

            # Navigate to web client
            await self._page.goto(web_url, wait_until="networkidle")
            await asyncio.sleep(2)

            # Handle "Join from Your Browser" link
            await self._select_browser_option()

            # Accept terms if needed
            await self._accept_terms()

            # Handle pre-join
            await self._handle_prejoin(display_name, camera_on, mic_on)

            # Click join
            await self._click_join_button()

            # Wait for connection
            await self._wait_for_connection()

            self._set_state(MeetingState.CONNECTED)
            logger.info(f"Connected to Zoom meeting: {meeting_id}")

            return self._current_meeting

        except Exception as e:
            logger.error(f"Failed to join Zoom meeting: {e}")
            self._current_meeting.error_message = str(e)
            self._set_state(MeetingState.ERROR)
            raise

    async def _select_browser_option(self) -> None:
        """Select browser join option."""
        try:
            # Look for "Join from Your Browser" link
            selectors = [
                'a:has-text("Join from Your Browser")',
                'a:has-text("join from your browser")',
                '#joinBtn',
            ]

            for selector in selectors:
                try:
                    link = await self._page.wait_for_selector(selector, timeout=5000)
                    if link:
                        await link.click()
                        await asyncio.sleep(2)
                        return
                except Exception:
                    continue

        except Exception as e:
            logger.debug(f"No browser selection needed: {e}")

    async def _accept_terms(self) -> None:
        """Accept Zoom terms and cookies."""
        try:
            # Accept cookies
            cookie_btn = await self._page.query_selector(
                'button:has-text("Accept"), button:has-text("I Agree")'
            )
            if cookie_btn:
                await cookie_btn.click()
                await asyncio.sleep(1)
        except Exception:
            pass

    async def _find_first(self, selectors, timeout=3000):
        """The first element any of the selectors finds, or None."""
        for selector in selectors:
            try:
                element = await self._page.wait_for_selector(selector, timeout=timeout)
            except Exception:
                continue
            if element:
                return element
        return None

    async def _handle_prejoin(
        self,
        display_name: str,
        camera_on: bool,
        mic_on: bool
    ) -> None:
        """Handle the Zoom pre-join screen: type the room's name; Join stays disabled without one."""
        name_input = await self._find_first(self.NAME_SELECTORS)
        if name_input is None:
            try:
                labelled = self._page.get_by_label(re.compile(r"your name", re.IGNORECASE))
                if await labelled.count():
                    name_input = await labelled.first.element_handle()
            except Exception:
                name_input = None
        if name_input is not None:
            await name_input.fill(display_name)
        else:
            logger.warning("Zoom pre-join name field not found; trying to join without a name")

        # Enter password if prompted
        try:
            pwd_input = await self._page.query_selector(
                '#inputpasscode, input[type="password"]'
            )
            if pwd_input:
                # Password should be in URL, but prompt user if needed
                logger.warning("Zoom password required but not in URL")
        except Exception:
            pass

        # Note: Zoom web client controls camera/mic after joining
        # Store preferences to apply after connection

    async def _click_join_button(self) -> None:
        """Click Zoom's Join button once it is enabled (the web client disables it by class, not attribute)."""
        button = await self._find_first(self.JOIN_SELECTORS)
        if button is None:
            raise RuntimeError("Could not find Zoom join button")
        for _ in range(40):  # up to 10 s for the button to enable after the name is typed
            classes = set((await button.get_attribute("class") or "").split())
            if not (classes & self.DISABLED_CLASSES) and await button.is_enabled():
                await button.click()
                return
            await asyncio.sleep(0.25)
        raise RuntimeError("Zoom join button stayed disabled; the name may not have been accepted")

    async def _wait_for_connection(self) -> None:
        """Wait for Zoom meeting connection; on failure say what the page showed."""
        try:
            # Wait for meeting controls to appear
            await self._page.wait_for_selector(
                '[aria-label*="leave" i], .leave-btn, button:has-text("Leave")',
                timeout=self.CONNECT_TIMEOUT_MS
            )
        except Exception:
            # Check for waiting room
            waiting = await self._page.query_selector(':has-text("waiting room")')
            if waiting:
                self._set_state(MeetingState.IN_LOBBY)
                logger.info("Waiting in Zoom waiting room...")
                await self._page.wait_for_selector(
                    '[aria-label*="leave" i]',
                    timeout=300000
                )
            else:
                raise RuntimeError(f"Failed to connect to Zoom meeting; the page says: {await self._page_words()}")

    async def _page_words(self) -> str:
        """The page's visible text, trimmed, for error messages; never raises."""
        try:
            return await self._page.evaluate("() => document.body.innerText.replace(/\\s+/g, ' ').trim().slice(0, 240)")
        except Exception:
            return "(page text unavailable)"

    async def leave_meeting(self) -> None:
        """Leave Zoom meeting."""
        if not self._page or self._state == MeetingState.IDLE:
            return

        self._set_state(MeetingState.LEAVING)
        logger.info("Leaving Zoom meeting...")

        try:
            # Click leave button
            leave_btn = await self._page.query_selector(
                '[aria-label*="leave" i], .leave-btn, button:has-text("Leave")'
            )
            if leave_btn:
                await leave_btn.click()
                await asyncio.sleep(0.5)

            # Confirm leave
            confirm = await self._page.query_selector(
                'button:has-text("Leave Meeting"), button:has-text("Leave")'
            )
            if confirm:
                await confirm.click()
                await asyncio.sleep(1)

            await self._show_idle()

        except Exception as e:
            logger.error(f"Error leaving Zoom: {e}")

        self._current_meeting = None
        self._set_state(MeetingState.IDLE)
        logger.info("Left Zoom meeting")

    async def toggle_camera(self) -> bool:
        """Toggle Zoom camera."""
        if not self._page or self._state != MeetingState.CONNECTED:
            return False

        try:
            # Click video button
            video_btn = await self._page.query_selector(
                '[aria-label*="video" i], .video-btn, button:has-text("Start Video")'
            )
            if video_btn:
                await video_btn.click()
                await asyncio.sleep(0.5)

            if self._current_meeting:
                self._current_meeting.is_camera_on = not self._current_meeting.is_camera_on

            return self._current_meeting.is_camera_on if self._current_meeting else False

        except Exception as e:
            logger.error(f"Failed to toggle Zoom camera: {e}")
            return False

    async def toggle_mute(self) -> bool:
        """Toggle Zoom mute."""
        if not self._page or self._state != MeetingState.CONNECTED:
            return True

        try:
            # Click mute button
            mute_btn = await self._page.query_selector(
                '[aria-label*="mute" i], .mute-btn, button:has-text("Mute")'
            )
            if mute_btn:
                await mute_btn.click()
                await asyncio.sleep(0.5)

            if self._current_meeting:
                self._current_meeting.is_muted = not self._current_meeting.is_muted

            return self._current_meeting.is_muted if self._current_meeting else True

        except Exception as e:
            logger.error(f"Failed to toggle Zoom mute: {e}")
            return True
