"""
How many warnings and how many errors the room's software logged in the last 24 hours (spec 2026-12-08 report a problem, section
3.4): two numbers for the report, counted by a handler on the room's log. No line of the log is kept, let alone sent: a failed join is
logged with its link, a booking with its title, and a dialog with its words.
"""

import logging
import time
from collections import deque
from typing import Callable, Deque, Tuple

DAY_S = 24 * 60 * 60
MAX_KEPT = 20000          # times kept at most: past it, the oldest are forgotten, and the count is at least what it says


class LogCount(logging.Handler):
    """Counts WARNING and ERROR (with CRITICAL) records; keeps only their times and levels."""

    def __init__(self, clock: Callable[[], float] = time.time):
        super().__init__(level=logging.WARNING)
        self._clock = clock
        self._times: Deque[Tuple[float, bool]] = deque(maxlen=MAX_KEPT)   # (when, whether it was an error)

    def emit(self, record: logging.LogRecord) -> None:
        self._times.append((self._clock(), record.levelno >= logging.ERROR))

    def counts(self) -> Tuple[int, int]:
        """(warnings, errors) of the last 24 hours."""
        now = self._clock()
        while self._times and now - self._times[0][0] >= DAY_S:
            self._times.popleft()
        errors = sum(1 for _, error in self._times if error)
        return len(self._times) - errors, errors

    def install(self, name: str = "croom") -> "LogCount":
        """Count what the room's software (the `croom` loggers) logs from now on."""
        logging.getLogger(name).addHandler(self)
        return self
