"""
The room's reporter (spec 2026-12-08 report a problem, section 3.9): what POST /api/report does, and what /api/status says of it.

A report is built once, when the person presses Send (croom.report.build, from the facts the control service gathers), and sent at once
the way Settings says (croom.report.send). The page is answered within ANSWER_S: sent, with the helpdesk's ticket number when it gives
one; not sent yet, and kept to be tried again (croom.report.limits: 1, 5, 15 and 60 minutes after the first try, at most 3 kept, in
memory); or refused by the helpdesk, which another try would not mend. One report in 10 minutes and 12 a day, whatever became of them.

The settings and the key are read at each try: a change applies at once, and a report kept while Report a problem is switched off is
dropped at its next try. Every report, every try and every drop is said in the log, in the room's words: never the report's content.
"""

import asyncio
import logging
import time
from datetime import datetime
from typing import Any, Awaitable, Callable, Dict, Optional

from croom.report import keys as helpdesk_keys
from croom.report.build import CATEGORIES, Facts, build
from croom.report.limits import Kept, Limits, Queue
from croom.report.send import Outcome, Sender

logger = logging.getLogger(__name__)

ANSWER_S = 12.0           # the send's own time at the press: the page is answered within 15 seconds, the facts gathered included


class Reporter:
    """`config` gives the helpdesk's settings as saved (a HelpdeskConfig); `gather(category, note)` the room's facts; `keys(path)` the
    key file's values (croom.report.keys.read unless a test gives its own); `clock` and `sleep` are the tests' own when they give them."""

    def __init__(self, config: Callable[[], Any], gather: Callable[[str, str], Awaitable[Facts]], sender: Optional[Sender] = None,
                 keys: Callable[[str], Dict[str, str]] = helpdesk_keys.read, clock: Callable[[], float] = time.time,
                 sleep: Callable[[float], Awaitable[Any]] = asyncio.sleep, answer_s: float = ANSWER_S):
        self._config = config
        self._gather = gather
        self.sender = sender or Sender()
        self._keys = keys
        self._clock = clock
        self._sleep = sleep
        self._answer_s = answer_s
        self.limits = Limits(clock)
        self.queue = Queue()
        self._lock = asyncio.Lock()
        self._last: Optional[Dict[str, Any]] = None     # {"at", "ticket", "state"} of the last report
        self._retrying: Optional[asyncio.Task] = None
        self._wake: Optional[asyncio.Event] = None

    def settings(self) -> Any:
        """Report a problem's settings as this reporter reads them."""
        return self._config()

    def on(self) -> bool:
        config = self._config()
        return bool(config is not None and config.enabled)

    def status(self) -> Optional[Dict[str, Any]]:
        """`status.report`: {"on": True, "last": {"at", "ticket", "state"} or None}, or None when Report a problem is off."""
        if not self.on():
            return None
        return {"on": True, "last": dict(self._last) if self._last else None}

    def _iso(self, at: float) -> str:
        return datetime.fromtimestamp(at).astimezone().isoformat(timespec="seconds")

    async def report(self, category: str, note: str) -> Dict[str, Any]:
        """What the page is answered: {"sent": True, "ticket"}, {"sent": False, "retrying": True}, or a refusal {"sent": False,
        "code", "error", "last"?} with code off, too_soon, day_limit or refused."""
        if category not in CATEGORIES:
            return {"sent": False, "code": "category", "error": "Choose what is wrong from the list"}
        async with self._lock:
            if not self.on():
                return {"sent": False, "code": "off", "error": "Report a problem is not switched on in this room"}
            why = self.limits.refusal()
            if why == "too_soon":
                return {"sent": False, "code": "too_soon", "error": "The room sent a report less than 10 minutes ago",
                        "last": dict(self._last) if self._last else None}
            if why == "day_limit":
                return {"sent": False, "code": "day_limit", "error": "The room has sent 12 reports today, the most it sends in a day"}
            self.limits.take()
            first_try = self._clock()
            facts = await self._gather(category, note)
            report = build(facts)
            logger.info(f"A problem was reported at the table ({category}): sending it")
            outcome = await self._try(report)
            if outcome.sent:
                self._last = {"at": self._iso(first_try), "ticket": outcome.ticket or None, "state": "sent"}
                logger.info(f"The report was sent{' as ticket ' + outcome.ticket if outcome.ticket else ''}")
                return {"sent": True, "ticket": outcome.ticket or None}
            if outcome.again:
                self._keep(Kept(report, first_try))
                self._last = {"at": self._iso(first_try), "ticket": None, "state": "retrying"}
                logger.info(f"The report could not be sent ({outcome.code}): it is tried again in a minute")
                return {"sent": False, "retrying": True, "code": "retrying", "error": outcome.words}
            self._last = {"at": self._iso(first_try), "ticket": None, "state": "refused"}
            logger.warning(f"The report was not sent, and is not tried again ({outcome.code}): {outcome.words}")
            return {"sent": False, "code": "refused", "error": outcome.words}

    async def _try(self, report: Dict[str, Any]) -> Outcome:
        config = self._config()
        if config is None or not config.enabled:
            return Outcome(False, "off", "Report a problem was switched off", "", False)
        keys = await asyncio.to_thread(self._keys, config.credentials_path)
        try:
            return await asyncio.wait_for(self.sender.send(report, config, keys), self._answer_s)
        except asyncio.TimeoutError:
            return Outcome(False, "unreachable", "The helpdesk did not answer in time", "", True)

    # --- the reports kept for another try

    def _keep(self, item: Kept) -> None:
        dropped = self.queue.keep(item)
        if dropped is not None:
            logger.warning("A report kept for another try was dropped: the room keeps 3 at most")
        if self._retrying is None or self._retrying.done():
            self._wake = asyncio.Event()
            self._retrying = asyncio.get_running_loop().create_task(self._retry_loop())
        elif self._wake is not None:
            self._wake.set()

    async def _retry_loop(self) -> None:
        """Sleep until the next kept report is due (a report kept meanwhile wakes it: its first try again may come sooner), try
        what is due, and stop when none is kept."""
        while len(self.queue):
            due = self.queue.next_due()
            if due is None:
                break
            wait = max(0.0, due - self._clock())
            if wait:
                self._wake.clear()
                sleeper = asyncio.ensure_future(self._sleep(wait))
                waker = asyncio.ensure_future(self._wake.wait())
                try:
                    await asyncio.wait({sleeper, waker}, return_when=asyncio.FIRST_COMPLETED)
                finally:
                    for task in (sleeper, waker):
                        task.cancel()
                continue
            for item in self.queue.due(self._clock()):
                await self._again(item)
        self._retrying = None

    async def _again(self, item: Kept) -> None:
        item.tries += 1
        async with self._lock:
            outcome = await self._try(item.report)
        if outcome.sent:
            self.queue.drop(item)
            self._last = {"at": self._iso(item.first_try), "ticket": outcome.ticket or None, "state": "sent"}
            logger.info(f"A kept report was sent on try {item.tries + 1}{' as ticket ' + outcome.ticket if outcome.ticket else ''}")
            return
        if not outcome.again or item.due is None:
            self.queue.drop(item)
            if self._last and self._last.get("at") == self._iso(item.first_try):
                self._last = dict(self._last, state="dropped")
            logger.warning(f"A kept report was dropped after {item.tries + 1} tries ({outcome.code}): {outcome.words}")
            return
        logger.info(f"A kept report could not be sent on try {item.tries + 1} ({outcome.code}): it is tried again")

    async def stop(self) -> None:
        """The room stops: the reports kept are dropped, with a line in the log."""
        task, self._retrying = self._retrying, None
        if task is not None:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
        if len(self.queue):
            logger.warning(f"{len(self.queue)} report(s) kept for another try were dropped: the room software stopped")
            self.queue.kept.clear()
