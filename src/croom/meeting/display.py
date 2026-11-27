"""
The TV: one browser window, one page, owned here and lent to the meeting
providers (spec 2026-10-07 TV screensaver, section 4.3). Idle, the page sits on
the control service's /tv screensaver; a provider claims it for a meeting and
hands it back through show_idle(). If the page or the browser dies, page()
starts a new browser; a parked page that crashes brings one on its own.

The browser is always a persistent context, on the signed-in Google profile
when one is configured and otherwise on a throwaway folder that lives as long
as the browser: Chromium keeps kiosk mode (--kiosk) for the window it opens at
startup only, and only a persistent context opens one. A launch() browser
makes its pages through the automation protocol, in plain windows with a tab
strip and an address bar whatever the flags say, and so does a page made to
replace one that died once its window is gone. That is what the TV Pi showed.
"""

import asyncio
import logging
import os
import shutil
import tempfile
import time
from pathlib import Path
from typing import Optional
from urllib.parse import urlsplit

from croom.meeting.browser_env import ROOM_PROFILE_ARGS, profile_holder

logger = logging.getLogger(__name__)

try:
    from playwright.async_api import BrowserContext, Page, async_playwright
    PLAYWRIGHT_AVAILABLE = True
except ImportError:  # pragma: no cover
    PLAYWRIGHT_AVAILABLE = False

# What the TV shows until the screensaver answers: Croom navy, nothing else.
DARK_PAGE = "data:text/html,<title>Croom</title><body style='margin:0;background:%23001636'></body>"
WILDCARD_HOSTS = ("", "0.0.0.0", "::")
THROWAWAY_PREFIX = "croom-tv-"   # a guest's profile folder: croom-tv-<pid of the agent>-<random>, in the temp folder

# The pointer is hidden on the TV, the screensaver and a meeting alike, in every page and frame the browser shows, unless the page's
# root says it is shown (data-croom-pointer): the table's touchpad, driving the room Pi's mouse, says so for a moment (pointer_in_use).
# A style sheet of the document's own, added before the page's scripts run, so a page's own cursor rules lose to it.
HIDE_POINTER = """(() => {
  const css = "html:not([data-croom-pointer]), html:not([data-croom-pointer]) * { cursor: none !important; }";
  const add = () => { const s = document.createElement("style"); s.dataset.croom = "pointer"; s.textContent = css; document.documentElement.appendChild(s); };
  if (document.documentElement) add(); else document.addEventListener("readystatechange", add, { once: true });
})()"""
SHOW_POINTER = "(shown) => { if (shown) document.documentElement.setAttribute('data-croom-pointer', ''); else document.documentElement.removeAttribute('data-croom-pointer'); }"


def _alive_pid(pid: int) -> bool:
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True   # alive, owned by someone else
    return True


class TvDisplay:
    POINTER_SHOWN_S = 5.0   # how long the pointer stays after the touchpad last moved the room Pi's mouse
    PARK_SETTLE_S = 1.0     # a virtual mouse just made is taken up by the desktop a moment later: a move before that is lost
    PARK_LOAD_TIMEOUT_MS = 10000   # the screensaver's load is waited for this long before the pointer is parked anyway
    BASE_ARGS = [
        *ROOM_PROFILE_ARGS,
        "--use-fake-ui-for-media-stream",
        "--autoplay-policy=no-user-gesture-required",
        "--disable-infobars",
        "--disable-session-crashed-bubble",   # no "Restore pages?" on the TV after an unclean stop
        "--hide-crash-restore-bubble",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--window-size=1920,1080",   # the window when kiosk is off; kiosk fills the screen
    ]
    RETRY_EVERY_S = 2.0       # first retry interval while the control service is still coming up
    RETRY_MAX_S = 10.0        # the interval grows to this and stays there
    RETRY_WARN_AFTER_S = 30.0  # one warning once the screensaver has been unreachable this long
    PROBE_TIMEOUT_S = 1.0
    CLOSE_TIMEOUT_S = 5.0
    LIVENESS_TIMEOUT_MS = 2000
    STALE_AFTER_S = 60.0      # a throwaway folder younger than this may belong to a browser still starting up

    def __init__(self, idle_url: str, profile_dir: Optional[str] = None, headless: bool = False, kiosk: bool = True):
        self._idle_url = idle_url
        self._profile_dir: Optional[Path] = Path(profile_dir) if profile_dir else None
        self._headless = headless
        self._kiosk = kiosk
        self._playwright = None
        self._throwaway: Optional[Path] = None   # a guest's profile folder, made at start and removed at stop
        self._context: Optional["BrowserContext"] = None
        self._page: Optional["Page"] = None
        self._pointer_shown = False
        self._pointer_hide: Optional[asyncio.TimerHandle] = None
        self._retry: Optional[asyncio.Task] = None
        self._parked = False   # True while the page belongs to the screensaver, False while a provider has it
        self._wanted = False   # True from start() to stop(): page() may start the browser again
        self._lock = asyncio.Lock()   # one start, stop or restart at a time
        self._started_at = 0.0        # loop time of the last launch, for the back-off after a crash
        self._tasks: set = set()      # fire-and-forget tasks, held so they are not collected mid-flight
        # The camera's live picture (croom.meeting.camera_view.CameraView), or None: its tap goes on every browser this starts, and it
        # is told which page the TV has
        self.camera_view = None
        # The room Pi's virtual mouse (croom.tv.pointer.PiMouse, the touchpad's), or None: the pointer is parked in the screen's corner
        # with it as the browser starts and each time the screensaver has loaded, and nudged as the touchpad's pointer is hidden again,
        # because Chromium takes up the page's hidden pointer only when the mouse moves
        self.mouse = None

    @classmethod
    def from_config(cls, config) -> "TvDisplay":
        host = config.control.host if config.control.host not in WILDCARD_HOSTS else "127.0.0.1"
        idle_url = f"http://{host}:{config.control.port}/tv" if config.control.enabled else "about:blank"
        return cls(idle_url, profile_dir=config.meeting.google_profile_dir or None, kiosk=config.meeting.kiosk)

    @classmethod
    def context_options(cls) -> dict:
        """No fixed viewport: the page fills the window, so the TV is driven at whatever resolution
        the Pi outputs (1080p or 4K alike) instead of a 1920x1080 area in its corner."""
        return {"permissions": ["camera", "microphone"], "no_viewport": True}

    def browser_args(self) -> list:
        return self.BASE_ARGS + (["--kiosk"] if self._kiosk else [])

    @property
    def idle_url(self) -> str:
        return self._idle_url

    @property
    def profile_dir(self) -> Optional[Path]:
        """The configured, signed-in profile folder; None for a guest."""
        return self._profile_dir

    @property
    def profile_folder(self) -> Optional[Path]:
        """The folder the running browser keeps its profile in: the configured one, or a guest's throwaway."""
        return self._profile_dir if self._profile_dir is not None else self._throwaway

    @property
    def context(self) -> Optional["BrowserContext"]:
        return self._context

    @property
    def parked(self) -> bool:
        return self._parked

    @property
    def started(self) -> bool:
        """From start() to stop(): the TV is meant to have this browser (Settings' sign-in to Google gives it back only if so)."""
        return self._wanted

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def start(self) -> None:
        async with self._lock:
            self._wanted = True
            await self._start()

    async def stop(self) -> None:
        async with self._lock:
            self._wanted = False
            await self._stop()

    async def _start(self) -> None:
        """Lock held. A launch that fails leaves nothing behind, and the display stays wanted: page() tries again."""
        if not PLAYWRIGHT_AVAILABLE:
            raise RuntimeError("Playwright not installed. Run: pip install playwright && playwright install chromium")
        folder = self._profile_dir
        if folder is None:
            self._sweep_stale_folders()
            try:
                folder = Path(tempfile.mkdtemp(prefix=f"{THROWAWAY_PREFIX}{os.getpid()}-"))   # private from the start
            except OSError as e:
                raise RuntimeError(f"No room for a browser profile folder in {tempfile.gettempdir()}: {e}") from e
            self._throwaway = folder
        try:
            folder.mkdir(parents=True, exist_ok=True)
            os.chmod(folder, 0o700)
        except OSError as e:
            await self._stop()
            raise RuntimeError(f"Browser profile folder {folder} is not usable: {e}") from e
        try:
            self._playwright = await async_playwright().start()
            self._context = await self._launch(folder)
            await self._context.add_init_script(HIDE_POINTER)
            await self._install_camera_view()
            self._adopt(self._context.pages[0] if self._context.pages else await self._context.new_page())
        except BaseException:   # a failed launch, or a caller cancelled while waiting for it
            await self._stop()   # the driver and a guest's folder go with it
            raise
        self._started_at = asyncio.get_running_loop().time()
        self._park_pointer()   # the desktop showed between browsers: its pointer is wherever the last one left it
        if self._profile_dir is not None:
            logger.info(f"TV browser started on the signed-in profile at {self._profile_dir}")
        else:
            logger.info(f"TV browser started as a guest on {folder}")
        await self._show_dark()
        await self.show_idle()

    async def _install_camera_view(self) -> None:
        """The camera's tap on the new context: a failure costs the touch Pi its picture, never the TV its browser."""
        if self.camera_view is None:
            return
        try:
            await self.camera_view.install(self._context)
        except Exception as e:  # noqa: BLE001
            logger.warning(f"The camera's picture is not available in the TV's browser: {e!r}")

    async def _launch(self, folder: Path) -> "BrowserContext":
        return await self._playwright.chromium.launch_persistent_context(
            str(folder), headless=self._headless, args=self.browser_args(), **self.context_options(),
        )

    async def _stop(self) -> None:
        """Lock held. Closes whatever is open and removes a guest's folder; a half-started display is fine."""
        self._cancel_retry()
        if self._pointer_hide is not None:
            self._pointer_hide.cancel()
            self._pointer_hide = None
        self._pointer_shown = False
        if self.camera_view is not None:
            self.camera_view.set_page(None)
        if self._context is not None:
            try:
                await asyncio.wait_for(self._context.close(), timeout=self.CLOSE_TIMEOUT_S)
            except Exception as e:  # noqa: BLE001 - a hung browser must not hang the agent
                logger.warning(f"TV browser did not close cleanly: {e!r}")
            self._context = None
        self._page = None
        self._parked = False
        if self._playwright is not None:
            try:
                await asyncio.wait_for(self._playwright.stop(), timeout=self.CLOSE_TIMEOUT_S)
            except Exception as e:  # noqa: BLE001
                logger.warning(f"Playwright did not stop cleanly: {e!r}")
            self._playwright = None
        if self._throwaway is not None:
            folder, self._throwaway = self._throwaway, None
            await asyncio.to_thread(shutil.rmtree, folder, ignore_errors=True)   # a guest leaves nothing behind

    @classmethod
    def _sweep_stale_folders(cls) -> None:
        """Throwaway folders an agent left behind by dying without stop() (SIGKILL, a crash). A folder stays
        while the agent that made it (its pid is in the name) or a Chromium holding it is alive, or while it is
        too young to tell."""
        now = time.time()
        for folder in Path(tempfile.gettempdir()).glob(f"{THROWAWAY_PREFIX}*"):
            try:
                maker, sep, _ = folder.name[len(THROWAWAY_PREFIX):].partition("-")
                if not sep or not maker.isdecimal() or len(maker) > 8:
                    continue   # not one of ours
                pid = int(maker)
                if (pid == os.getpid() or _alive_pid(pid) or profile_holder(folder) is not None
                        or now - folder.stat().st_mtime < cls.STALE_AFTER_S):
                    continue
                shutil.rmtree(folder)
                logger.info(f"Removed the browser profile folder a dead agent left behind: {folder}")
            except Exception as e:  # noqa: BLE001 - a folder that cannot be judged or removed never stops the TV
                logger.debug(f"Left {folder} alone: {e!r}")

    def _spawn(self, coro) -> None:
        task = asyncio.ensure_future(coro)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    # ------------------------------------------------------------------
    # The pointer: hidden unless the table's touchpad is moving the room Pi's mouse
    # ------------------------------------------------------------------

    def pointer_in_use(self) -> None:
        """The touchpad moved, clicked or scrolled the room Pi's mouse: show the pointer on the TV, and hide it again POINTER_SHOWN_S after
        the last of these. Called on the event loop, many times a second while a finger moves; nothing when there is no page to show it on."""
        if self._page is None or self._page.is_closed():
            return
        loop = asyncio.get_running_loop()
        if self._pointer_hide is not None:
            self._pointer_hide.cancel()
        self._pointer_hide = loop.call_later(self.POINTER_SHOWN_S, lambda: self._spawn(self._show_pointer(False)))
        if not self._pointer_shown:
            self._pointer_shown = True
            self._spawn(self._show_pointer(True))

    async def _show_pointer(self, shown: bool) -> None:
        """Mark every frame of the page the TV shows: a frame that has gone, or a page between loads, is skipped (a page that loads anew
        hides the pointer by itself). A pointer hidden again is nudged, so that it goes now and not at the mouse's next move."""
        self._pointer_shown = shown
        page = self._page
        if page is None or page.is_closed():
            return
        for frame in page.frames:
            try:
                await frame.evaluate(SHOW_POINTER, shown)
            except Exception:  # noqa: BLE001 - the frame went, or is between loads
                logger.debug("A frame of the TV's page did not take the pointer's state", exc_info=True)
        if not shown and self.mouse is not None and self.mouse.ready:
            try:
                self.mouse.nudge()
            except Exception:  # noqa: BLE001 - the pointer stays until the mouse next moves
                logger.debug("The room Pi's pointer could not be nudged", exc_info=True)

    def _park_pointer(self, page: Optional["Page"] = None) -> None:
        """Park the room Pi's pointer in the screen's corner (PiMouse.park), once `page` has loaded when one is given. In the background:
        the mouse may have to be made first, which takes a moment."""
        if self.mouse is not None:
            self._spawn(self._park(page))

    async def _park(self, page: Optional["Page"]) -> None:
        if page is not None:
            try:
                await page.wait_for_load_state("load", timeout=self.PARK_LOAD_TIMEOUT_MS)
            except Exception:  # noqa: BLE001 - a page slow to load, or gone: the pointer is parked all the same
                logger.debug("The screensaver did not load before the pointer was parked", exc_info=True)
        if self._pointer_shown:
            return   # the touchpad is moving the mouse: its pointer stays where the person put it
        try:
            if not self.mouse.ready:
                await asyncio.to_thread(self.mouse.open)
                await asyncio.sleep(self.PARK_SETTLE_S)
            self.mouse.park()
        except Exception:  # noqa: BLE001 - no virtual mouse here (PiMouse says why once): the pointer stays where it is
            logger.debug("The room Pi's pointer could not be parked", exc_info=True)

    # ------------------------------------------------------------------
    # The page
    # ------------------------------------------------------------------

    def _adopt(self, page: "Page") -> None:
        self._page = page
        page.on("crash", self._on_crash)
        if self.camera_view is not None:
            self.camera_view.set_page(page)

    def _on_crash(self, page: "Page") -> None:
        """Chromium's renderer died ("Aw, Snap!"): forget the page, so the next page() brings a fresh browser;
        a parked page does not wait for that call."""
        if page is self._page:
            logger.warning("The TV page crashed; a fresh browser will replace it")
            self._page = None
            if self.camera_view is not None:
                self.camera_view.set_page(None)
            if self._parked:
                self._spawn(self._recover())
        self._spawn(self._close_quietly(page))

    async def _recover(self) -> None:
        """A parked page crashed: a fresh browser now, or after a pause when the last one is itself recent (a
        screensaver that crashes on every load must not keep a Pi relaunching Chromium)."""
        if not self._wanted or not self._parked:
            return
        if self._retry is not None and not self._retry.done():
            return   # the retry task brings the browser at its next round
        if asyncio.get_running_loop().time() - self._started_at < self.RETRY_MAX_S:
            self._retry = asyncio.create_task(self._retry_idle(self.RETRY_MAX_S))
            return
        try:
            await self.page()
        except Exception as e:  # noqa: BLE001 - page() has arranged the next try
            if self._wanted:
                logger.warning(f"The TV browser could not be started again after a crash ({e!r})")

    @staticmethod
    async def _close_quietly(page: "Page") -> None:
        try:
            await page.close()
        except Exception:  # noqa: BLE001 - a crashed page may refuse
            pass

    async def _alive(self) -> bool:
        """Whether the current page still answers; a crashed renderer does not."""
        if self._page is None or self._page.is_closed():
            return False
        try:
            await asyncio.wait_for(self._page.evaluate("1"), timeout=self.LIVENESS_TIMEOUT_MS / 1000)
            return True
        except Exception as e:  # noqa: BLE001
            logger.warning(f"The TV page does not answer ({e!r}); a fresh browser will replace it")
            return False

    async def page(self) -> "Page":
        """The shared page; a fresh browser's, parked on the screensaver, when the old one is gone.

        A replacement page in the old browser would open in a plain window once the page's own window is
        gone (Chromium keeps kiosk mode for its startup window only), so the whole browser starts again. One
        restart at a time: a second caller that finds the page gone waits for it and gets the same fresh page."""
        if not self._wanted:
            raise RuntimeError("TV display not started")
        if not self._lock.locked() and await self._alive():   # a restart hands its page out once it is parked
            return self._page
        async with self._lock:
            if not self._wanted:
                raise RuntimeError("TV display not started")
            if await self._alive():
                return self._page
            logger.warning("The TV page is gone; starting the browser again")
            await self._stop()
            try:
                await self._start()
            finally:
                if self._context is None and self._wanted:   # the launch failed, or the caller was cancelled
                    self._cancel_retry()
                    self._retry = asyncio.create_task(self._retry_idle(self.RETRY_MAX_S))   # the TV comes back on its own
            return self._page

    async def claim(self) -> "Page":
        """The page for a meeting: nothing parks it again until show_idle() is called."""
        page = await self.page()
        self._cancel_retry()
        self._parked = False
        return page

    # ------------------------------------------------------------------
    # The screensaver
    # ------------------------------------------------------------------

    async def show_idle(self) -> None:
        """Park the page on the screensaver; keep trying in the background while the control service is not up."""
        self._cancel_retry()
        self._parked = True
        if await self._try_idle():
            return
        self._retry = asyncio.create_task(self._retry_idle())

    def _cancel_retry(self) -> None:
        if self._retry is not None and not self._retry.done() and self._retry is not asyncio.current_task():
            self._retry.cancel()
        self._retry = None

    async def _show_dark(self) -> None:
        try:
            await self._page.goto(DARK_PAGE, wait_until="commit")
        except Exception as e:  # noqa: BLE001
            logger.debug(f"Could not show the holding page: {e}")

    async def _reachable(self) -> bool:
        """A TCP probe, so a refused connection never puts Chromium's error page on the TV."""
        parts = urlsplit(self._idle_url)
        if parts.scheme not in ("http", "https"):
            return True
        try:
            _, writer = await asyncio.wait_for(
                asyncio.open_connection(parts.hostname, parts.port or (443 if parts.scheme == "https" else 80)),
                timeout=self.PROBE_TIMEOUT_S)
        except Exception:  # noqa: BLE001 - not listening yet
            return False
        writer.close()
        return True

    async def _try_idle(self) -> bool:
        if self._page is None or self._page.is_closed():
            return False
        if not await self._reachable():
            return False
        try:
            await self._page.goto(self._idle_url, wait_until="commit")
            self._park_pointer(self._page)   # the call's pointer, or the desktop's, goes once the screensaver has its hidden one
            return True
        except Exception as e:  # noqa: BLE001 - the control service may not be listening yet
            logger.debug(f"Screensaver not reachable yet at {self._idle_url}: {e}")
            return False

    async def _retry_idle(self, delay: Optional[float] = None) -> None:
        """Keep trying for as long as the page is parked or the browser is down; one warning when it takes long."""
        started = asyncio.get_running_loop().time()
        delay = delay or self.RETRY_EVERY_S
        warned = False
        while self._wanted and (self._parked or self._context is None):
            await asyncio.sleep(delay)
            if not self._wanted or (self._context is not None and not self._parked):
                return   # stopped, or a provider has the page
            if self._page is None or self._page.is_closed():
                try:
                    await self.page()   # a fresh browser, parked on the screensaver by its own start ...
                except Exception as e:  # noqa: BLE001
                    logger.warning(f"The TV browser could not be started again ({e!r}); "
                                   f"trying again in {self.RETRY_MAX_S:.0f} s")
                return   # ... or, when its launch failed, page() has arranged the next try
            if await self._try_idle():
                return
            if not warned and asyncio.get_running_loop().time() - started >= self.RETRY_WARN_AFTER_S:
                logger.warning(f"The TV could not load the screensaver at {self._idle_url} "
                               f"for {self.RETRY_WARN_AFTER_S:.0f} s; still trying")
                warned = True
            delay = min(delay * 2, self.RETRY_MAX_S)
