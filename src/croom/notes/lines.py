"""
A take of the Jitsi server's own transcription (spec 2026-12-08 notes from Jitsi's transcription, decided by the owner on 2026-12-08,
section 4): in a call on a server the organization runs, whose transcription is running, the room takes that server's lines for its
notes instead of recording the call. Nothing is recorded on the room computer: no pw-record, no sound in memory, no sound sent to the
speech service.

Each line is the transcription of one person's own microphone, by the endpoint it came from: the room's own id is "In the room" (one mark
for everyone at its table), anyone else's "On the call", with the display name the call's roster has for that id when the line arrives
(decision 1 (b): the name the person typed in the call, which nobody checked; an id the roster does not know has no name).

A line is kept when it arrives after the call was told and while notes are not paused, once per messageID; its time is its arrival
since the start (Jitsi's IFrame API passes no time). The lines are held in memory only, never written in the clear. The journal learns
how many were kept and how many were not, and why: never a word of them and never a name.

Decision 7 (a): when no line at all has come within NO_LINE_S of the telling, the server may be transcribing without sending its lines
to the people in the call, and the take stops with nothing written (croom.notes.room). Any line counts, kept or not: one dropped while
paused still shows the lines arrive. A silence later in a take, once lines have come, is not acted on.
"""

from typing import Any, Callable, Dict, List, Optional, Set

from croom.notes.call import NAME_MAX
from croom.notes.writing import IN_THE_ROOM, ON_THE_CALL, clock_words

NO_LINE_S = 180.0      # no line in this long after the telling: the room stops (decision 7; a starting value, not measured)


class Lines:
    """The sink a Jitsi provider hands each final line to ({messageID, id, language, final}), and what was kept of them.

    Args:
        person: who a line's id is: (True, name) for the room's own, (False, name) for another person's, None when unknown
            (croom.notes.call.Call.person).
        clock: the notes' own clock, in seconds.
    """

    def __init__(self, person: Callable[[str], Optional[tuple]], clock: Callable[[], float]):
        self._person = person
        self._clock = clock
        self.started_at: Optional[float] = None          # when the call was told (None before)
        self.paused = False
        self.heard = False                               # whether any line came after the telling, kept or not
        self.kept: List[Dict[str, Any]] = []
        self._seen: Set[str] = set()
        self.dropped = {"before": 0, "paused": 0, "repeated": 0}

    def begin(self, now: float) -> None:
        """The call was told: lines from now on may be kept."""
        self.started_at = now

    def __call__(self, line: Dict[str, Any]) -> None:
        text = " ".join(str(line.get("final") or "").split())
        if not text:
            return
        if self.started_at is None:
            self.dropped["before"] += 1
            return
        self.heard = True
        if self.paused:
            self.dropped["paused"] += 1
            return
        message = str(line.get("messageID") or "")
        if message and message in self._seen:
            self.dropped["repeated"] += 1
            return
        if message:
            self._seen.add(message)
        at = max(0.0, self._clock() - self.started_at)
        who = self._person(str(line.get("id") or ""))
        word: Dict[str, Any] = {"at": clock_words(at), "start_s": round(at, 2),
                                "where": IN_THE_ROOM if who is not None and who[0] else ON_THE_CALL, "text": text}
        name = " ".join(str(who[1] or "").split())[:NAME_MAX] if who is not None and not who[0] else ""
        if name:
            word["who"] = name
        self.kept.append(word)

    def silent_too_long(self, now: float) -> bool:
        """Whether no line at all has come in NO_LINE_S since the telling (decision 7)."""
        return self.started_at is not None and not self.heard and now - self.started_at >= NO_LINE_S

    def counts(self) -> str:
        """How many lines were kept and how many not, for the journal: never a word or a name."""
        dropped = sum(self.dropped.values())
        return (f"{dropped} lines were not kept ({self.dropped['before']} before the call was told, {self.dropped['paused']} while "
                f"paused, {self.dropped['repeated']} repeated)")

    def forget(self) -> None:
        """Let go of the words (a stop that throws them away)."""
        self.kept = []
        self._seen = set()
