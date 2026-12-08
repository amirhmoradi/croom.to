"""
How often a room reports, and how a report that could not be sent is tried again (spec 2026-12-08 report a problem, section 3.9).

The room page is open to anyone on the local network over plain HTTP, so anyone there can press Send. One report in 10 minutes per
room (the answer names the one before it) and 12 in a day: that bounds what a person on the network can do to the helpdesk to 12
tickets a day per room, each with the room's real state. A report the helpdesk could not be reached for is kept, in memory, and tried
again 1, 5, 15 and 60 minutes after the first try, then dropped; at most 3 are kept, and a restart drops them. Each is said in the log.

On a clock of the caller's own (seconds, as time.time), so that the tests need not wait.
"""

from collections import deque
from dataclasses import dataclass, field
from typing import Any, Callable, Deque, Dict, List, Optional

INTERVAL_S = 10 * 60
DAY_S = 24 * 60 * 60
PER_DAY = 12
KEPT = 3
AGAIN_AFTER_S = (60, 5 * 60, 15 * 60, 60 * 60)   # after the first try


@dataclass
class Kept:
    """A report kept for another try: what is sent, when it was first tried, and how many tries were made since."""
    report: Dict[str, Any]
    first_try: float
    tries: int = 0
    # The last try when it outlasted the page's wait and is still under way (an asyncio task giving its Outcome): the next try waits
    # for it first, so that a slow helpdesk or relay that took the report after all is not sent it a second time
    pending: Any = field(default=None, compare=False, repr=False)

    @property
    def due(self) -> Optional[float]:
        """When the next try is due, or None when every try has been made."""
        return self.first_try + AGAIN_AFTER_S[self.tries] if self.tries < len(AGAIN_AFTER_S) else None


@dataclass
class Limits:
    clock: Callable[[], float]
    sent: Deque[float] = field(default_factory=deque)    # when each report of the last day was taken

    def _forget_old(self, now: float) -> None:
        while self.sent and now - self.sent[0] >= DAY_S:
            self.sent.popleft()

    def refusal(self) -> Optional[str]:
        """"too_soon" within INTERVAL_S of the last report, "day_limit" after PER_DAY in the last day, or None when one may go."""
        now = self.clock()
        self._forget_old(now)
        if self.sent and now - self.sent[-1] < INTERVAL_S:
            return "too_soon"
        if len(self.sent) >= PER_DAY:
            return "day_limit"
        return None

    def take(self) -> None:
        """A report goes now: it counts, whatever becomes of it."""
        now = self.clock()
        self._forget_old(now)
        self.sent.append(now)


@dataclass
class Queue:
    """The reports kept for another try, oldest first: at most KEPT."""
    kept: List[Kept] = field(default_factory=list)

    def keep(self, item: Kept) -> Optional[Kept]:
        """Keep a report; the oldest kept is given back, to be dropped, when there are KEPT already."""
        self.kept.append(item)
        return self.kept.pop(0) if len(self.kept) > KEPT else None

    def next_due(self) -> Optional[float]:
        dues = [k.due for k in self.kept if k.due is not None]
        return min(dues) if dues else None

    def due(self, now: float) -> List[Kept]:
        return [k for k in self.kept if k.due is not None and k.due <= now]

    def drop(self, item: Kept) -> None:
        if item in self.kept:
            self.kept.remove(item)

    def __len__(self) -> int:
        return len(self.kept)
