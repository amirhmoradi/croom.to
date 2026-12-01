"""
The room's microphone into a folder in memory (spec 2026-11-30 AI in the room, section 9 point 4, phase 2).

`pw-record` takes the room's microphone (the source Settings' Mic level names, or PipeWire's default) at 16 kHz, one channel, 16 bits,
into a WAV file: one file per take, since Pause ends a take and resuming starts the next. The folder is `$XDG_RUNTIME_DIR/croom-notes`,
and the room records only when the mount that folder is on is in memory (`tmpfs` or `ramfs`): never onto the card. A room software
started by the installer's unit has `XDG_RUNTIME_DIR=/run/user/<uid>`, which systemd-logind mounts as tmpfs for the room's user while
its session is open (the autologin session). A power cut loses the recording, by design. Anything else is refused, in words: the room
never falls back to the disk.

The commands are run by a spawner (`spawn`) that the tests replace with a fake writing a WAV that ships with them, as the sound
code's runner is replaced (croom.devices.volume.Runner).
"""

import asyncio
import contextlib
import logging
import os
import shutil
from pathlib import Path
from typing import Any, Awaitable, Callable, List, Mapping, Optional

logger = logging.getLogger(__name__)

RATE = 16000
CHANNELS = 1
FOLDER_NAME = "croom-notes"
IN_MEMORY = ("tmpfs", "ramfs")
END_WAIT_S = 5.0               # how long pw-record is given to close its file after it is asked to stop
NO_RUNTIME_DIR = ("The room cannot record: XDG_RUNTIME_DIR is not set, so there is no folder in memory to record into, and the room "
                  "never records onto the card")
NOT_IN_MEMORY = ("The room cannot record: {folder} is on {kind}, not in memory, and the room never records onto the card")
NO_PW_RECORD = "The room cannot record: pw-record is not installed (it comes with PipeWire)"

Spawn = Callable[[List[str]], Awaitable[Any]]


class CannotRecord(Exception):
    """Why the room cannot record, in words."""


def _unescape(field: str) -> str:
    """A path as /proc/self/mountinfo writes it (a space is \\040, a tab \\011, a newline \\012, a backslash \\134)."""
    out, i = [], 0
    while i < len(field):
        if field[i] == "\\" and i + 3 < len(field) and field[i + 1:i + 4].isdigit():
            out.append(chr(int(field[i + 1:i + 4], 8)))
            i += 4
        else:
            out.append(field[i])
            i += 1
    return "".join(out)


def filesystem_of(path: str, mountinfo: str) -> Optional[str]:
    """The type of the filesystem `path` is on, from the text of /proc/self/mountinfo: the mount with the longest mount point that
    holds the path. None when no line holds it."""
    best, kind = -1, None
    for line in mountinfo.splitlines():
        fields = line.split(" ")
        if "-" not in fields or len(fields) < 5:
            continue
        point = _unescape(fields[4])
        after = fields[fields.index("-") + 1:]
        if not after:
            continue
        inside = path == point or point == "/" or path.startswith(point.rstrip("/") + "/")
        if inside and len(point) > best:
            best, kind = len(point), after[0]
    return kind


def memory_folder(environ: Optional[Mapping[str, str]] = None, mountinfo_path: str = "/proc/self/mountinfo") -> Path:
    """$XDG_RUNTIME_DIR/croom-notes, made (mode 700) if need be: CannotRecord, in words, unless it is on a filesystem in memory."""
    environ = os.environ if environ is None else environ
    runtime = (environ.get("XDG_RUNTIME_DIR") or "").strip()
    if not runtime or not os.path.isabs(runtime):
        raise CannotRecord(NO_RUNTIME_DIR)
    real = os.path.realpath(runtime)
    try:
        with open(mountinfo_path, encoding="utf-8", errors="replace") as f:
            kind = filesystem_of(real, f.read())
    except OSError:
        kind = None
    if kind not in IN_MEMORY:
        raise CannotRecord(NOT_IN_MEMORY.format(folder=runtime, kind=f"a {kind} filesystem" if kind else "a filesystem the room cannot name"))
    folder = Path(real) / FOLDER_NAME
    try:
        folder.mkdir(mode=0o700, exist_ok=True)
        os.chmod(folder, 0o700)
    except OSError as e:
        raise CannotRecord(f"The room cannot record: {folder} cannot be made ({e.strerror or e})") from None
    return folder


def empty(folder: Optional[Path]) -> int:
    """Delete everything in the recording folder; how many files went. Never raises: what cannot be deleted is said in the log."""
    if folder is None:
        return 0
    gone = 0
    try:
        entries = list(os.scandir(folder))
    except FileNotFoundError:
        return 0
    except OSError as e:
        logger.warning(f"The recording folder {folder} cannot be read to empty it: {e}")
        return 0
    for entry in entries:
        try:
            if entry.is_dir(follow_symlinks=False):
                shutil.rmtree(entry.path, ignore_errors=True)
            else:
                os.unlink(entry.path)
            gone += 1
        except FileNotFoundError:
            pass
        except OSError as e:
            logger.warning(f"A recording file could not be deleted from {folder}: {e}")
    return gone


def free_bytes(folder: Path) -> Optional[int]:
    """What is left in the memory the folder is on; None when it cannot be told."""
    try:
        return shutil.disk_usage(folder).free
    except OSError:
        return None


async def spawn_process(args: List[str]) -> Any:
    """Start a command for the length of a take. OSError when it cannot be started (not installed)."""
    return await asyncio.create_subprocess_exec(*args, stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.DEVNULL,
                                                stderr=asyncio.subprocess.DEVNULL)


# What the room's speaker plays, for notes of a call (phase 3): a capture stream with this property is linked to a sink's monitor
# ports instead of a source. PipeWire's documentation of its loopback module: "if you want to capture sink monitor ports, uncomment
# the next line and set the target.object to the sink name. #stream.capture.sink = true" (docs.pipewire.org/page_module_loopback.html).
# pw-record takes stream properties as a JSON object (-P, its manual page). With no --target, the stream is PipeWire's default: for a
# capture of a sink, the default sink, which Settings' Volume makes the room's speaker. Not tried on a room.
CAPTURE_SINK = '{ "stream.capture.sink": true }'


def command(path: Path, target: Optional[str], capture_sink: bool = False) -> List[str]:
    """pw-record's command for one take into `path`: the room's microphone (`target`, a node's id or name; None is PipeWire's default
    source), or with `capture_sink` what the room's speaker plays (`target` a sink; None the default sink), 16 kHz, one channel, 16
    bits."""
    args = ["pw-record", "--rate", str(RATE), "--channels", str(CHANNELS), "--format", "s16"]
    if capture_sink:
        args += ["-P", CAPTURE_SINK]
    if target:
        args += ["--target", str(target)]
    return args + [str(path)]


class Recorder:
    """The takes of one stream of one meeting's notes: `start_take` begins one, `end_take` ends it; `takes` are the files, in order.
    The room's microphone is one stream; in a call (phase 3) what the room's speaker plays is a second (`capture_sink`), whose files are
    named `call-<n>.wav` beside the microphone's `take-<n>.wav`."""

    def __init__(self, folder: Path, spawn: Spawn = spawn_process, target: Optional[str] = None, capture_sink: bool = False):
        self.folder = folder
        self._spawn = spawn
        self._target = target
        self._capture_sink = capture_sink
        self._process = None
        self.takes: List[Path] = []

    @property
    def recording(self) -> bool:
        return self._process is not None

    @property
    def stopped_by_itself(self) -> bool:
        """Whether the take's pw-record has ended without being asked (the microphone went away, PipeWire stopped)."""
        return self._process is not None and getattr(self._process, "returncode", None) is not None

    async def start_take(self) -> Path:
        """Start pw-record into the next take's file. CannotRecord when it cannot be started."""
        if self._process is not None:
            return self.takes[-1]
        path = self.folder / f"{'call' if self._capture_sink else 'take'}-{len(self.takes) + 1:03d}.wav"
        try:
            self._process = await self._spawn(command(path, self._target, self._capture_sink))
        except (OSError, ValueError):
            raise CannotRecord(NO_PW_RECORD) from None
        self.takes.append(path)
        return path

    async def end_take(self) -> None:
        """Ask pw-record to stop (it closes its file), and kill it if it has not within END_WAIT_S."""
        process, self._process = self._process, None
        if process is None:
            return
        if getattr(process, "returncode", None) is None:
            with contextlib.suppress(ProcessLookupError, OSError):
                process.terminate()
            try:
                await asyncio.wait_for(process.wait(), END_WAIT_S)
            except asyncio.TimeoutError:
                with contextlib.suppress(ProcessLookupError, OSError):
                    process.kill()
                with contextlib.suppress(Exception):
                    await asyncio.wait_for(process.wait(), END_WAIT_S)
