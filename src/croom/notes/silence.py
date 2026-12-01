"""
The silence cut out of a piece before it goes to the speech service (spec 2026-11-30 AI in the room, section 6 and section 9 point 7,
phase 4), so that fewer minutes are sent and billed.

**The measure.** Silero VAD (models/silero_vad.onnx, release v6.3, MIT; models/CREDITS.md has its source and its SHA-256), run with
the room's onnxruntime on one thread: the chance of speech in each 32 ms of sound (512 samples at 16 kHz), each window fed with the 64
samples before it as its context, as Silero's own code does. Its state starts afresh with each piece.

**What is speech.** A window is speech from a chance of START (0.5) on, and speech goes on until the chance falls below END (0.35):
Silero's own rule, its threshold and 0.15 below it. A stretch of a single window is kept too: a click costs a fraction of a second,
while a short "yes" that is dropped costs a word.

**What is kept.** PAD_S (half a second) before and after every stretch of speech: the model decides per 32 ms, and the soft beginnings
and ends of words (a breath, an "f", a final "t") are where it is least sure; a speech service also hears a word better with a little
sound around it. (Silero's own default margin is 30 ms, tuned for tight cuts rather than for safety.) Then only a silence still longer
than MIN_CUT_S (one second) is cut: the pauses between sentences stay, and no word has a second of silence inside it, so no cut falls
inside a word. Each join keeps a second of quiet between the two parts (the two margins).

**The times stay true.** A cut piece carries the stretches it keeps (`spans`): where each is in the piece as recorded, where it is in
the piece as sent, and how long it is. A time the speech service gives back is in the piece as sent; `Piece.recorded_time` maps it
back, and the words carry their time in the meeting ("In the room, 00:14:05").

**A piece with no speech** is not sent: its file goes, and the caller says that stretch was silent. **A measure that fails** (no model
file, onnxruntime failing) leaves the piece whole: it is sent as phase 2 sent it. The cut never stands between a meeting and its notes.
"""

import logging
import os
import threading
from dataclasses import dataclass, replace
from pathlib import Path
from typing import Callable, List, Optional, Tuple

import numpy as np

from croom.notes.pieces import RATE, WIDTH, Piece, Span, data_of, wav

logger = logging.getLogger(__name__)

MODEL = Path(__file__).resolve().parent / "models" / "silero_vad.onnx"
WINDOW = 512                    # 32 ms at 16 kHz: the window Silero VAD takes at this rate
CONTEXT = 64                    # the samples before a window that it is fed with
START = 0.5                     # a window is speech from this chance on
END = 0.35                      # and speech goes on until the chance falls below this
PAD_S = 0.5                     # kept before and after every stretch of speech
MIN_CUT_S = 1.0                 # a silence is cut only when it is still longer than this, its margins kept


class MeasureFailed(RuntimeError):
    """The model could not be loaded or run: the piece is sent whole."""


class Measure:
    """Silero VAD on one thread, loaded at its first use. `chances(samples)` gives the chance of speech for each window of 16 kHz
    samples (int16). Thread-safe: one piece is measured at a time."""

    def __init__(self, model: Path = MODEL):
        self.model = model
        self._session = None
        self._lock = threading.Lock()

    def _load(self):
        if self._session is None:
            try:
                import onnxruntime

                options = onnxruntime.SessionOptions()
                options.intra_op_num_threads = 1        # the room's other cores stay with the call and the TV
                options.inter_op_num_threads = 1
                options.log_severity_level = 3
                self._session = onnxruntime.InferenceSession(str(self.model), sess_options=options,
                                                             providers=["CPUExecutionProvider"])
            except Exception as e:  # noqa: BLE001 - whatever stops the model, the piece goes whole
                raise MeasureFailed(f"the model that tells speech from silence could not be loaded ({type(e).__name__})") from None
        return self._session

    def chances(self, samples: np.ndarray) -> np.ndarray:
        with self._lock:
            session = self._load()
            sound = samples.astype(np.float32) / 32768.0
            windows = len(sound) // WINDOW
            out = np.zeros(windows, dtype=np.float32)
            state = np.zeros((2, 1, 128), dtype=np.float32)
            context = np.zeros((1, CONTEXT), dtype=np.float32)
            rate = np.array(RATE, dtype=np.int64)
            try:
                for n in range(windows):
                    window = np.concatenate([context, sound[n * WINDOW:(n + 1) * WINDOW][None, :]], axis=1)
                    chance, state = session.run(None, {"input": window, "state": state, "sr": rate})
                    context = window[:, -CONTEXT:]
                    out[n] = float(chance[0, 0])
            except Exception as e:  # noqa: BLE001
                raise MeasureFailed(f"the model that tells speech from silence could not be run ({type(e).__name__})") from None
            return out


def stretches(chances: np.ndarray, start: float = START, end: float = END) -> List[Tuple[int, int]]:
    """The stretches of speech, as (first window, window after the last), by Silero's rule: speech from `start` until below `end`."""
    found, since, speaking = [], 0, False
    for n, chance in enumerate(chances):
        if not speaking and chance >= start:
            speaking, since = True, n
        elif speaking and chance < end:
            found.append((since, n))
            speaking = False
    if speaking:
        found.append((since, len(chances)))
    return found


def kept(speech: List[Tuple[int, int]], total: int, pad_s: float = PAD_S, min_cut_s: float = MIN_CUT_S) -> List[Tuple[int, int]]:
    """The samples to keep, as (first, after the last), in order: each stretch of speech (in windows) with `pad_s` on each side, and
    joined to the next unless the silence between them is longer than `min_cut_s`. Empty when there is no speech."""
    pad, min_cut = int(pad_s * RATE), int(min_cut_s * RATE)
    out: List[List[int]] = []
    for first, last in speech:
        a, b = max(0, first * WINDOW - pad), min(total, last * WINDOW + pad)
        if out and a - out[-1][1] <= min_cut:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    if out:                                       # what is left at either end shorter than a cut stays with its neighbour
        if out[0][0] <= min_cut:
            out[0][0] = 0
        if total - out[-1][1] <= min_cut:
            out[-1][1] = total
    return [(a, b) for a, b in out]


@dataclass
class Cutter:
    """Cuts the silence out of each piece it is given, and counts: `recorded_s`, the seconds of the pieces as recorded; `sent_s`, the
    seconds left to send; `failed`, why the measure failed (the pieces then went whole); `took_s`, the time the measure took."""
    measure: Measure
    clock: Callable[[], float] = None             # type: ignore[assignment]
    recorded_s: float = 0.0
    sent_s: float = 0.0
    took_s: float = 0.0
    failed: Optional[str] = None

    def __post_init__(self):
        if self.clock is None:
            import time

            self.clock = time.perf_counter

    def __call__(self, piece: Piece) -> Optional[Piece]:
        """The piece with its silence cut out (its file written again, with its spans), or None when it holds no speech (its file is
        then deleted). A measure that fails gives the piece back whole."""
        self.recorded_s += piece.seconds
        start, length = data_of(piece.path)
        with open(piece.path, "rb") as f:
            f.seek(start)
            samples = np.frombuffer(f.read(length), dtype="<i2")
        began = self.clock()
        try:
            chances = self.measure.chances(samples)
        except MeasureFailed as e:
            self.failed = self.failed or str(e)
            self.sent_s += piece.seconds
            return piece
        finally:
            self.took_s += self.clock() - began
        keep = kept(stretches(chances), len(samples))
        if not keep:
            piece.path.unlink(missing_ok=True)
            return None
        if keep == [(0, len(samples))]:
            self.sent_s += piece.seconds
            return piece
        spans, at, parts = [], 0, []
        for a, b in keep:
            spans.append(Span(a / RATE, at / RATE, (b - a) / RATE))
            parts.append(samples[a:b])
            at += b - a
        cut = np.concatenate(parts).astype("<i2").tobytes()
        descriptor = os.open(piece.path, os.O_WRONLY | os.O_TRUNC, 0o600)
        with os.fdopen(descriptor, "wb") as f:
            f.write(wav(cut))
        self.sent_s += len(cut) / (RATE * WIDTH)
        return replace(piece, spans=tuple(spans))
