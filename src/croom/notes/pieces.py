"""
The pieces the speech service is sent (spec 2026-11-30 AI in the room, section 7.3, phase 2): WAV, 16 kHz, one channel, ten minutes
at most, each cut at a pause where there is one.

A take (one WAV file of pw-record's, croom.notes.recorder) longer than ten minutes is cut where the sound is quietest in the minute
before each ten-minute mark: the half second of least energy (the mean of the squared samples, in frames of 20 ms), cut in its
middle. That is a plain measure, enough to keep a cut out of the middle of a word in most meetings; telling speech from silence with
a model (Silero) and sending less sound is phase 4's, piece by piece once they are cut (croom.notes.silence).

The pieces are cut from the end of the take: the last piece is copied into a file of its own and the take is shortened to the cut
(os.truncate gives the memory back at once on tmpfs), then the one before, so the folder never holds more than the take and one
piece. The first piece is the take itself, its header written again.

pw-record closes its file's header when it is stopped; a take cut off before that (its header says no length, or a wrong one) is
read to its end all the same.
"""

import os
import struct
from dataclasses import dataclass
from pathlib import Path
from typing import List, Optional, Tuple

import numpy as np

RATE = 16000
WIDTH = 2                       # 16 bits
MAX_PIECE_S = 600.0             # ten minutes: 19 MB, under OpenAI's and vLLM's 25 MB
LOOK_S = 60.0                   # where a cut is looked for: the minute before the limit
WINDOW_S = 0.5                  # the quiet that is looked for
FRAME_S = 0.02
MIN_PIECE_S = 0.5               # a take shorter than this has nothing to send


class NotAWav(ValueError):
    pass


@dataclass(frozen=True)
class Span:
    """A stretch a piece keeps once its silence is cut out (phase 4, croom.notes.silence): where it starts in the piece as recorded,
    where it starts in the piece as sent, and how long it is, in seconds."""
    recorded_s: float
    sent_s: float
    seconds: float


@dataclass(frozen=True)
class Piece:
    """One piece's file, and where it starts in the meeting (seconds since notes started), and how long it is as recorded. `spans`,
    once its silence is cut out, are the stretches the file still holds; none, it holds the whole piece."""
    path: Path
    start_s: float
    seconds: float
    spans: Tuple[Span, ...] = ()

    def recorded_time(self, sent_s: float) -> float:
        """A time in the piece as sent (what the speech service gives back) as a time in the piece as recorded: the stretch it falls in
        is found, and a time in a join belongs to the stretch that follows it."""
        if not self.spans:
            return sent_s
        span = self.spans[0]
        for candidate in self.spans:
            if candidate.sent_s <= sent_s:
                span = candidate
            else:
                break
        return span.recorded_s + min(max(0.0, sent_s - span.sent_s), span.seconds)


def header(data_bytes: int) -> bytes:
    """A WAV header for 16 kHz, one channel, 16 bits, and `data_bytes` of samples."""
    return (b"RIFF" + struct.pack("<I", 36 + data_bytes) + b"WAVE"
            + b"fmt " + struct.pack("<IHHIIHH", 16, 1, 1, RATE, RATE * WIDTH, WIDTH, 16)
            + b"data" + struct.pack("<I", data_bytes))


def wav(samples: bytes) -> bytes:
    return header(len(samples)) + samples


def data_of(path: Path) -> Tuple[int, int]:
    """(where the samples start, how many bytes of them) in a WAV file of 16 kHz, one channel, 16 bits. A data chunk whose length is
    0 or more than the file holds is taken to the file's end. NotAWav for any other file."""
    size = path.stat().st_size
    with open(path, "rb") as f:
        head = f.read(12)
        if len(head) < 12 or head[:4] != b"RIFF" or head[8:12] != b"WAVE":
            raise NotAWav(f"{path.name} is not a WAV file")
        position, form = 12, None
        while True:
            chunk = f.read(8)
            if len(chunk) < 8:
                raise NotAWav(f"{path.name} has no sound in it")
            name, length = chunk[:4], struct.unpack("<I", chunk[4:])[0]
            position += 8
            if name == b"fmt ":
                form = struct.unpack("<HHIIHH", f.read(16))
                f.seek(position + length + (length & 1))
            elif name == b"data":
                if form is None or form[0] not in (1, 0xFFFE) or form[1] != 1 or form[2] != RATE or form[5] != 16:
                    raise NotAWav(f"{path.name} is not 16 kHz sound on one channel of 16 bits")
                left = size - position
                if length == 0 or length > left:
                    length = left
                return position, length - (length % WIDTH)
            else:
                f.seek(position + length + (length & 1))
            position = f.tell()


def _samples(path: Path, start: int, first: int, count: int) -> np.ndarray:
    with open(path, "rb") as f:
        f.seek(start + first * WIDTH)
        return np.frombuffer(f.read(count * WIDTH), dtype="<i2")


def quietest(samples: np.ndarray, rate: int = RATE, window_s: float = WINDOW_S, frame_s: float = FRAME_S) -> int:
    """The sample in the middle of the quietest `window_s` of `samples` (by the mean energy of frames of `frame_s`); the middle of
    them when they are shorter than a window."""
    frame = max(1, int(rate * frame_s))
    frames = len(samples) // frame
    window = max(1, int(round(window_s / frame_s)))
    if frames <= window:
        return len(samples) // 2
    energy = (samples[: frames * frame].astype(np.float64) ** 2).reshape(frames, frame).mean(axis=1)
    sums = np.convolve(energy, np.ones(window), mode="valid")
    best = int(np.argmin(sums))
    return (best * frame) + (window * frame) // 2


def cut_points(path: Path, max_piece_s: float = MAX_PIECE_S, look_s: float = LOOK_S) -> List[int]:
    """The samples a take is cut at, so that no piece is longer than `max_piece_s`, each in the quietest place of the `look_s` before
    its limit."""
    start, length = data_of(path)
    total = length // WIDTH
    limit, look = int(max_piece_s * RATE), int(min(look_s, max_piece_s / 2) * RATE)
    cuts, at = [], 0
    while total - at > limit:
        first = at + limit - look
        cut = first + quietest(_samples(path, start, first, look))
        cut = min(max(cut, at + 1), at + limit)
        cuts.append(cut)
        at = cut
    return cuts


def split(path: Path, take_start_s: float, max_piece_s: float = MAX_PIECE_S, look_s: float = LOOK_S) -> List[Piece]:
    """Cut a take into its pieces, from its end, each into a file of its own beside it (`<take>-<n>.wav`); the take's own file goes.
    The pieces, in order. A take with less than MIN_PIECE_S of sound has none (its file goes)."""
    start, length = data_of(path)
    total = length // WIDTH
    if total < MIN_PIECE_S * RATE:
        path.unlink(missing_ok=True)
        return []
    cuts = cut_points(path, max_piece_s, look_s)
    edges = [0] + cuts + [total]
    pieces: List[Optional[Piece]] = [None] * (len(edges) - 1)
    for n in range(len(edges) - 2, 0, -1):          # the last piece first; the first is the take itself
        first, last = edges[n], edges[n + 1]
        target = path.with_name(f"{path.stem}-{n + 1:02d}.wav")
        with open(path, "rb") as f:
            f.seek(start + first * WIDTH)
            samples = f.read((last - first) * WIDTH)
        _write(target, samples)
        os.truncate(path, start + first * WIDTH)
        pieces[n] = Piece(target, take_start_s + first / RATE, (last - first) / RATE)
    target = path.with_name(f"{path.stem}-01.wav")
    with open(path, "rb") as f:
        f.seek(start)
        samples = f.read(edges[1] * WIDTH)
    _write(target, samples)
    path.unlink()
    pieces[0] = Piece(target, take_start_s, edges[1] / RATE)
    return [piece for piece in pieces if piece is not None]


def _write(target: Path, samples: bytes) -> None:
    descriptor = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(descriptor, "wb") as f:
        f.write(wav(samples))
