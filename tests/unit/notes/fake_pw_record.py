"""A stand-in for pw-record (spec 2026-11-30 AI in the room, phases 2 and 3): no test records a microphone or a speaker. Each take
"records" a WAV that ships with the tests into the file pw-record's command names, and runs until it is asked to stop: the room's
microphone is room-recording.wav (the sentence of phase 1's Check recording, two seconds of silence, the sentence again, 14.7 seconds of
16 kHz sound on one channel), and what the room's speaker plays in a call is call-recording.wav."""

import asyncio
import struct
from pathlib import Path

ROOM_RECORDING = Path(__file__).with_name("room-recording.wav")
# Phase 3: what the room's speaker plays in a call (pw-record with stream.capture.sink): six seconds of silence, then the far end's
# sentence read by Flite 2.2's voice slt (made in a Debian 13 container, as phase 1's recording was), then half a second of silence;
# 13.5 seconds of 16 kHz sound on one channel
CALL_RECORDING = Path(__file__).with_name("call-recording.wav")


class FakeProcess:
    def __init__(self):
        self.returncode = None
        self._done = asyncio.Event()
        self.terminated = False

    def terminate(self):
        self.terminated = True
        self.returncode = 0
        self._done.set()

    def kill(self):
        self.returncode = -9
        self._done.set()

    async def wait(self):
        await self._done.wait()
        return self.returncode

    def die(self):
        """pw-record ends by itself (the microphone went away)."""
        self.returncode = 1
        self._done.set()


class FakePwRecord:
    """spawn(args) as croom.notes.recorder.Recorder calls it. `unfinished`: the file's header says no length, as a pw-record that was
    killed leaves it. `missing`: pw-record is not installed."""

    def __init__(self, recording: Path = ROOM_RECORDING, unfinished: bool = False, missing: bool = False,
                 call_recording: Path = CALL_RECORDING):
        self.recording = recording
        self.call_recording = call_recording
        self.unfinished = unfinished
        self.missing = missing
        self.calls = []
        self.processes = []

    def of_call(self, args) -> bool:
        """Whether a command records what the room's speaker plays (phase 3) rather than its microphone."""
        return "-P" in args and "stream.capture.sink" in args[args.index("-P") + 1]

    async def __call__(self, args):
        if self.missing:
            raise FileNotFoundError(2, "No such file or directory", args[0])
        self.calls.append(list(args))
        data = (self.call_recording if self.of_call(args) else self.recording).read_bytes()
        if self.unfinished:
            at = data.find(b"data") + 4
            data = data[:4] + struct.pack("<I", 0) + data[8:at] + struct.pack("<I", 0) + data[at + 4:]
        Path(args[-1]).write_bytes(data)
        process = FakeProcess()
        self.processes.append(process)
        return process
