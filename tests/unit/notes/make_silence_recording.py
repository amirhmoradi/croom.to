"""Makes silence-recording.wav, the recording of known speech and known silences that the tests of phase 4 cut (spec 2026-11-30 AI in
the room, phase 4). Not a test: run it by hand, on a machine with Docker, when the recording must be made again:

    python3 tests/unit/notes/make_silence_recording.py

Each sentence is read by Flite 2.2, Carnegie Mellon University's speech synthesizer (whose licence lets its output be used and shipped
freely), voice slt, in a Debian 13 container, as phase 1's and phase 3's recordings were: no recording of a real person. The sentences
are then laid out with the silences of LAYOUT between them, at 16 kHz on one channel of 16 bits, under a faint noise (about -66 dBFS,
from a fixed seed) so that the silence is a quiet room's and not digital zero. The script prints where each sentence is, which is what
tests/unit/notes/test_silence.py holds as SPEECH.
"""

import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

RATE = 16000
HERE = Path(__file__).resolve().parent
TARGET = HERE / "silence-recording.wav"
# (seconds of silence before it, the sentence)
LAYOUT = (
    (1.0, "Let us start with the budget for the new office."),
    (0.6, "Marie will send the numbers by Friday."),
    (8.0, "Next, the move. We agreed to wait until March."),
    (12.0, "Yes, agreed."),
)
AFTER_S = 1.5
NOISE = 16          # the noise's standard deviation, in samples of 16 bits: about -66 dBFS


def synthesize(folder: Path) -> list:
    script = " && ".join(["apt-get update -qq >/dev/null", "apt-get install -y -qq flite >/dev/null 2>&1"]
                         + [f"flite -voice slt -t {sentence!r} -o /out/{n}.wav" for n, (_, sentence) in enumerate(LAYOUT)])
    subprocess.run(["docker", "run", "--rm", "-v", f"{folder}:/out", "debian:trixie", "bash", "-c", script], check=True)
    voices = []
    for n in range(len(LAYOUT)):
        with wave.open(str(folder / f"{n}.wav")) as w:
            assert w.getframerate() == RATE and w.getnchannels() == 1 and w.getsampwidth() == 2, "Flite's slt is 16 kHz, 16 bits, mono"
            voices.append(np.frombuffer(w.readframes(w.getnframes()), dtype="<i2"))
    return voices


def main() -> int:
    with tempfile.TemporaryDirectory() as folder:
        voices = synthesize(Path(folder))
    parts, at, placed = [], 0.0, []
    for (before, sentence), voice in zip(LAYOUT, voices):
        parts.append(np.zeros(int(before * RATE), dtype=np.int16))
        at += before
        placed.append((round(at, 3), round(at + len(voice) / RATE, 3), sentence))
        parts.append(voice)
        at += len(voice) / RATE
    parts.append(np.zeros(int(AFTER_S * RATE), dtype=np.int16))
    samples = np.concatenate(parts).astype(np.int32)
    samples += np.random.default_rng(20261201).normal(0, NOISE, len(samples)).round().astype(np.int32)
    samples = np.clip(samples, -32768, 32767).astype("<i2")
    with wave.open(str(TARGET), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(samples.tobytes())
    print(f"{TARGET.name}: {len(samples) / RATE:.3f} seconds")
    for start, end, sentence in placed:
        print(f"    ({start}, {end}, {sentence!r}),")
    return 0


if __name__ == "__main__":
    sys.exit(main())
