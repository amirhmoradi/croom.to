"""
The room's own photographs for the door sign (spec docs/superpowers/specs/2026-11-29-door-sign-photos-design.md): what a person with
the PIN adds under Settings › Door sign pictures, kept in the room's data directory as the room's own user.

An upload is never kept as it was sent. It is checked on its bytes alone (`check`: a JPEG, a PNG or a WebP by its first bytes, never
by its name; its size in pixels read from its header, before anything decodes it), then decoded and written again as a JPEG of at most
1920 pixels on its longer side, with a small one for the screens that list the pictures (`convert`). What a phone writes into a file
beside the picture (where it was taken, when, with what) is not in what the room keeps, and a file that is not a picture never
reaches the folder.

The decoding (OpenCV, which the room software already has) runs in a process of its own, `convert_apart`: this file run as a script,
one thread, low priority, ended after CONVERT_SECONDS. A decoder that crashes or stalls on a damaged file ends that process and not the
room in a call. Run as a script this file imports nothing of Croom (the agent is not loaded to read one picture), so it must stay
without such imports.

A picture's key is "own-" and the first 16 hex digits of the SHA-256 of what was sent: the name of the uploaded file is used
nowhere, and the same file sent twice is kept once. `SignPictures` is the folder: <key>.jpg and <key>-small.jpg, each written beside
its place and renamed into it whole.
"""

import asyncio
import contextlib
import hashlib
import json
import logging
import os
import re
import struct
import sys
import tempfile
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, List, NamedTuple, Optional, Tuple

logger = logging.getLogger(__name__)

MAX_PICTURE_BYTES = 20 * 1024 * 1024   # an upload: a current phone's full-size photograph is under it
MAX_PIXELS = 50_000_000                # what a decoder is asked to hold: 50 megapixels
MIN_LONG, MIN_SHORT = 640, 360         # smaller than this is a blur on a sign
MAX_PICTURES = 12                      # what the two screens that list them hold without scrolling
LONG_SIDE = 1920                       # the kept picture's longer side at most, as the built-in photographs
SMALL_SIDE = 480                       # the small one's, for the screens that list the pictures
QUALITY, SMALL_QUALITY = 85, 80
CONVERT_SECONDS = 60.0
REFUSED = 3                            # the converter's exit status for a picture it refuses in words
DECODER_LIMIT = "OPENCV_IO_MAX_IMAGE_PIXELS"   # OpenCV's own limit on what it decodes, read from the environment when it is imported

KEY = re.compile(r"own-[0-9a-f]{16}")
FILE_NAME = re.compile(r"(own-[0-9a-f]{16})(-small)?\.jpg")
PARTIAL = ".adding-"                   # a file on its way into the folder: one left by a start cut short is removed at the next

EMPTY = "Choose a picture to add"
TOO_LARGE = "This file is too large: a picture is 20 MB at most"
NOT_A_PICTURE = "This file is not a picture the room can take: add a JPEG, a PNG or a WebP"
HEIC = "This is an HEIC or AVIF picture, which the room cannot read: save it as a JPEG first"
GIF = "This is a GIF, which the room does not take: add a JPEG, a PNG or a WebP"
MOVING = "This WebP is a moving picture: add a still one"
UNREADABLE = "This file could not be read as a picture: it may be damaged"
FULL = f"The room keeps {MAX_PICTURES} pictures of its own: remove one first"
TOO_SLOW = "The room could not make the picture in time: try again, or add a smaller one"
NO_CONVERTER = "The room cannot read pictures: its picture library (OpenCV) is missing"
NO_SUCH_PICTURE = "The room has no such picture"


class PictureError(Exception):
    """A picture the room does not take, or could not keep: the words for the person, and the HTTP status for the route."""

    def __init__(self, words: str, status: int = 400):
        super().__init__(words)
        self.status = status


class Converted(NamedTuple):
    """What the room keeps of an upload: the picture and its small one, both JPEG, and the picture's size in pixels."""
    picture: bytes
    small: bytes
    width: int
    height: int


# ----------------------------------------------------------------------
# The checks: on the bytes alone, before any decoder
# ----------------------------------------------------------------------

_HEIF_BRANDS = (b"heic", b"heix", b"hevc", b"hevx", b"heim", b"heis", b"mif1", b"msf1", b"avif", b"avis")
# A JPEG's frame markers (the one segment that states the picture's size): SOF0 to SOF15 without DHT (C4), JPG (C8) and DAC (CC)
_JPEG_FRAMES = frozenset(range(0xC0, 0xD0)) - {0xC4, 0xC8, 0xCC}
_JPEG_STEPS = 4096                     # how many segments and fill bytes are stepped over in search of a JPEG's frame


def kind_of(data: bytes) -> str:
    """ "jpeg", "png" or "webp", from the file's first bytes; PictureError in words for anything else. The name the file was sent
    under and the type the browser stated are not looked at: both are whatever the sender wrote."""
    if data[:3] == b"\xff\xd8\xff":
        return "jpeg"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    if data[4:8] == b"ftyp" and data[8:12] in _HEIF_BRANDS:
        raise PictureError(HEIC)
    if data[:4] == b"GIF8":
        raise PictureError(GIF)
    raise PictureError(NOT_A_PICTURE)


def _jpeg_size(data: bytes) -> Tuple[int, int]:
    """The frame's size, found by stepping from segment to segment. The steps are counted: a real file has a few dozen segments
    before its frame, and a file made of nothing but fill bytes or empty segments would otherwise be read a byte at a time, 20 MB
    of it, on the room's own loop.

    It must find the frame the decoder will find, or a file could state a small picture here and hold a huge one for the decoder.
    So it steps only where libjpeg steps: FF 00 is not a segment to libjpeg (it reads past it a byte at a time) and markers 02 to BF
    are none it knows, and a file with either before its frame is refused rather than stepped through. Bytes between segments that
    are not a marker are refused too."""
    position = 2
    for _ in range(_JPEG_STEPS):
        if position + 4 > len(data) or data[position] != 0xFF:
            break
        marker = data[position + 1]
        if marker == 0xFF:                                     # a fill byte before a marker
            position += 1
            continue
        if marker == 0x01 or 0xD0 <= marker <= 0xD8:           # markers that stand alone
            position += 2
            continue
        if marker < 0xC0 or marker in (0xD9, 0xDA):            # no segment to the decoder; or the end, or the picture's data, before any frame
            break
        (length,) = struct.unpack(">H", data[position + 2:position + 4])
        if length < 2:
            break
        if marker in _JPEG_FRAMES:
            if position + 9 > len(data):
                break
            height, width = struct.unpack(">HH", data[position + 5:position + 9])
            return width, height
        position += 2 + length
    raise PictureError(UNREADABLE)


def _png_size(data: bytes) -> Tuple[int, int]:
    if len(data) < 24 or data[12:16] != b"IHDR":
        raise PictureError(UNREADABLE)
    width, height = struct.unpack(">II", data[16:24])
    return width, height


def _webp_size(data: bytes) -> Tuple[int, int]:
    if len(data) < 30:
        raise PictureError(UNREADABLE)
    chunk = data[12:16]
    if chunk == b"VP8 " and data[23:26] == b"\x9d\x01\x2a":
        width, height = struct.unpack("<HH", data[26:30])
        return width & 0x3FFF, height & 0x3FFF
    if chunk == b"VP8L" and data[20] == 0x2F:
        (bits,) = struct.unpack("<I", data[21:25])
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if chunk == b"VP8X":
        if data[20] & 0x02:
            raise PictureError(MOVING)
        return int.from_bytes(data[24:27], "little") + 1, int.from_bytes(data[27:30], "little") + 1
    raise PictureError(UNREADABLE)


def size_of(data: bytes, kind: str) -> Tuple[int, int]:
    """The picture's width and height as its header states them, without decoding anything; PictureError when the header has none."""
    return {"jpeg": _jpeg_size, "png": _png_size, "webp": _webp_size}[kind](data)


def check(data: bytes) -> Tuple[str, int, int]:
    """An upload's kind, width and height when the room takes it; PictureError in words when it does not. What the route asks before
    it starts the converter, and what the converter asks again before it decodes."""
    if not data:
        raise PictureError(EMPTY)
    if len(data) > MAX_PICTURE_BYTES:
        raise PictureError(TOO_LARGE, 413)
    kind = kind_of(data)
    width, height = size_of(data, kind)
    if width <= 0 or height <= 0:
        raise PictureError(UNREADABLE)
    if width * height > MAX_PIXELS:
        raise PictureError(f"This picture is too large: {width} by {height} pixels is {round(width * height / 1e6)} megapixels, and the "
                           f"room takes {MAX_PIXELS // 1_000_000} at most")
    if max(width, height) < MIN_LONG or min(width, height) < MIN_SHORT:
        raise PictureError(f"This picture is too small for a sign: {width} by {height} pixels, and the room takes {MIN_LONG} by "
                           f"{MIN_SHORT} or more")
    return kind, width, height


def key_of(data: bytes) -> str:
    """The key of a picture: what it is called in the folder, in `sign_background` and in the addresses it is served at."""
    return "own-" + hashlib.sha256(data).hexdigest()[:16]


# ----------------------------------------------------------------------
# The conversion (OpenCV), and the process it runs in
# ----------------------------------------------------------------------

def convert(data: bytes) -> Converted:
    """The upload decoded and written again: a JPEG of at most LONG_SIDE pixels on its longer side (never enlarged), upright whatever
    way the phone was held, and its small one. PictureError when the room does not take the file, or it does not decode."""
    kind, width, height = check(data)
    try:
        import cv2
        import numpy
    except ImportError as e:
        raise PictureError(NO_CONVERTER, 503) from e
    cv2.setNumThreads(1)
    flag, reduced_by = cv2.IMREAD_COLOR, 1
    if kind == "jpeg":
        # A large JPEG is decoded at a half, a quarter or an eighth (the decoder's own scaling), never to less than what is kept
        for divisor, reduced in ((8, cv2.IMREAD_REDUCED_COLOR_8), (4, cv2.IMREAD_REDUCED_COLOR_4), (2, cv2.IMREAD_REDUCED_COLOR_2)):
            if max(width, height) // divisor >= LONG_SIDE:
                flag, reduced_by = reduced, divisor
                break
    try:
        image = cv2.imdecode(numpy.frombuffer(data, numpy.uint8), flag)
    except Exception as e:  # noqa: BLE001 - whatever the decoder raises on a damaged file, the answer is the same
        raise PictureError(UNREADABLE) from e
    if image is None or image.ndim != 3 or image.shape[2] != 3 or image.dtype != numpy.uint8 or 0 in image.shape[:2]:
        raise PictureError(UNREADABLE)
    # What was decoded is the picture the header stated (turned, or reduced, as asked): a file whose decoder finds another picture
    # than its header's is not kept, whatever it is
    stated = sorted((-(-width // reduced_by), -(-height // reduced_by)))
    if any(abs(got - said) > 1 for got, said in zip(sorted(image.shape[:2]), stated)):
        raise PictureError(UNREADABLE)

    def fit(picture, side):
        tall, wide = picture.shape[:2]
        longer = max(tall, wide)
        if longer <= side:
            return picture
        return cv2.resize(picture, (max(1, round(wide * side / longer)), max(1, round(tall * side / longer))), interpolation=cv2.INTER_AREA)

    def jpeg(picture, quality):
        ok, encoded = cv2.imencode(".jpg", picture, [cv2.IMWRITE_JPEG_QUALITY, quality, cv2.IMWRITE_JPEG_PROGRESSIVE, 1,
                                                     cv2.IMWRITE_JPEG_OPTIMIZE, 1])
        if not ok:
            raise PictureError(UNREADABLE)
        return encoded.tobytes()

    kept = fit(image, LONG_SIDE)
    return Converted(jpeg(kept, QUALITY), jpeg(fit(kept, SMALL_SIDE), SMALL_QUALITY), int(kept.shape[1]), int(kept.shape[0]))


def main() -> int:
    """The converter as a process: the upload on standard input; on standard output one line of JSON ({"width", "height", "picture",
    "small"}: the size in pixels and the two files' lengths) and then the two files. A picture that is refused is one line
    {"error": words} and exit status REFUSED. Whatever the libraries print goes to standard error, which nobody reads as an answer."""
    with contextlib.suppress(OSError, AttributeError):
        os.nice(10)
    os.environ.setdefault(DECODER_LIMIT, str(MAX_PIXELS))      # read by OpenCV when it is imported, which convert() does
    data = sys.stdin.buffer.read(MAX_PICTURE_BYTES + 1)
    out = sys.stdout.buffer
    try:
        made = convert(data)
    except PictureError as e:
        out.write(json.dumps({"error": str(e), "status": e.status}).encode() + b"\n")
        out.flush()
        return REFUSED
    out.write(json.dumps({"width": made.width, "height": made.height, "picture": len(made.picture), "small": len(made.small)}).encode() + b"\n")
    out.write(made.picture)
    out.write(made.small)
    out.flush()
    return 0


def _read_answer(out: bytes) -> Converted:
    """The converter's answer, taken apart; ValueError when it is not one (a process that died half way)."""
    head, _, rest = out.partition(b"\n")
    told = json.loads(head.decode("utf-8"))
    width, height, picture, small = (int(told[name]) for name in ("width", "height", "picture", "small"))
    if min(width, height, picture, small) <= 0 or picture + small != len(rest) or rest[:3] != b"\xff\xd8\xff":
        raise ValueError("the converter's answer is not whole")
    return Converted(rest[:picture], rest[picture:], width, height)


def converter_env() -> Dict[str, str]:
    """The converter's environment: the room's own, one thread for the libraries, and OpenCV's own limit on the picture it will
    decode set to the room's (its default is a thousand megapixels). The header check refuses a large picture first; this holds the
    decoder to the same number should a file ever state one size to the check and hold another."""
    return dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", **{DECODER_LIMIT: str(MAX_PIXELS)})


async def convert_apart(data: bytes, timeout: float = CONVERT_SECONDS, command: Optional[List[str]] = None) -> Converted:
    """`convert` in a process of its own (this file, run by the interpreter the room runs on, which has the room's libraries): what it
    made, or PictureError. A converter that does not answer in `timeout` seconds is killed; one that dies is a picture that could not
    be read, and the log says how it ended."""
    command = command or [sys.executable, "-I", str(Path(__file__).resolve())]
    env = converter_env()
    try:
        process = await asyncio.create_subprocess_exec(*command, stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
                                                       stderr=asyncio.subprocess.PIPE, env=env)
    except OSError as e:
        logger.warning(f"The picture converter could not be started ({' '.join(command)}): {e}")
        raise PictureError(NO_CONVERTER, 503) from e
    try:
        out, err = await asyncio.wait_for(process.communicate(data), timeout)
    except asyncio.TimeoutError:
        logger.warning(f"The picture converter did not answer in {timeout:g} s: stopped")
        raise PictureError(TOO_SLOW, 503) from None
    finally:
        if process.returncode is None:                         # timed out, or the request that asked was given up
            with contextlib.suppress(ProcessLookupError):
                process.kill()
            await process.wait()
    last = err.decode("utf-8", "replace").strip().splitlines()[-1:] or [""]
    if process.returncode == REFUSED:
        try:
            told = json.loads(out.partition(b"\n")[0].decode("utf-8"))
            raise PictureError(str(told["error"])[:300], int(told.get("status", 400)))
        except (ValueError, KeyError, TypeError):
            raise PictureError(UNREADABLE) from None
    if process.returncode != 0:
        logger.warning(f"The picture converter ended with status {process.returncode}: {last[0][:300]!r}")
        raise PictureError(UNREADABLE)
    try:
        return _read_answer(out)
    except (ValueError, KeyError, TypeError) as e:
        logger.warning(f"The picture converter's answer could not be read: {e}")
        raise PictureError(UNREADABLE) from None


# ----------------------------------------------------------------------
# The folder
# ----------------------------------------------------------------------

Convert = Callable[[bytes], Awaitable[Converted]]


class SignPictures:
    """The room's own pictures: `directory` holds <key>.jpg and <key>-small.jpg for each, and nothing else that is listed. The folder
    is read once, when this is made, and kept in step by `add` and `remove`: the room software is its only writer. `convert` is
    `convert_apart` unless a test stands in for it."""

    def __init__(self, directory, convert: Optional[Convert] = None):
        self.directory = Path(directory)
        self._convert = convert or convert_apart
        self._busy = asyncio.Lock()                            # one picture is made at a time
        self._pictures: Dict[str, Dict[str, Any]] = {}         # key -> what the page is told of it, oldest first
        self._read()

    def _read(self) -> None:
        """What the folder holds: each <key>.jpg that is a file of its own (not a link) with its small one beside it, oldest first.
        What a start cut short left half written is removed, and so is a small one whose picture is gone; anything else in the
        folder is left alone and not listed."""
        found = []
        try:
            entries = list(os.scandir(self.directory))
        except OSError:
            entries = []                                       # no folder yet: no picture has been added
        names = {entry.name for entry in entries if entry.is_file(follow_symlinks=False)}
        for entry in entries:
            if entry.name.startswith(PARTIAL):
                with contextlib.suppress(OSError):
                    os.unlink(entry.path)
                continue
            match = FILE_NAME.fullmatch(entry.name)
            if match and match.group(2) and entry.name in names and f"{match.group(1)}.jpg" not in names:
                with contextlib.suppress(OSError):             # a small one whose picture is gone: a removal that failed half way
                    os.unlink(entry.path)
                continue
            if not match or match.group(2) or entry.name not in names or f"{match.group(1)}-small.jpg" not in names:
                continue
            try:
                stat = entry.stat(follow_symlinks=False)
                with open(entry.path, "rb") as f:
                    width, height = _jpeg_size(f.read(64 * 1024))
            except (OSError, PictureError) as e:
                logger.warning(f"The door sign picture {entry.path} cannot be read and is not offered: {e}")
                continue
            found.append((stat.st_mtime_ns, match.group(1), {"key": match.group(1), "width": width, "height": height, "bytes": stat.st_size}))
        self._pictures = {key: picture for _, key, picture in sorted(found, key=lambda item: item[:2])}

    def keys(self) -> List[str]:
        return list(self._pictures)

    def pictures(self) -> List[Dict[str, Any]]:
        """Each picture as the Settings page is told of it, oldest first: its key, its size in pixels and its file's size."""
        return [dict(picture) for picture in self._pictures.values()]

    def has(self, key: Any) -> bool:
        return isinstance(key, str) and key in self._pictures

    def _own(self, key: Any) -> Optional[str]:
        """The key of a picture the room has, as the room itself holds it, for what was asked for as `key`; None when it has none
        such. A path is only ever built from what this gives, never from what a request carried."""
        picture = self._pictures.get(key) if isinstance(key, str) else None
        return picture["key"] if picture else None

    def path(self, name: str) -> Optional[Path]:
        """The file served as `name` (<key>.jpg or <key>-small.jpg of a picture the room has), or None. A name is matched whole
        against those two shapes, and the path is then made from the room's own record of the key, so nothing that was sent is ever
        joined to the folder."""
        match = FILE_NAME.fullmatch(name) if isinstance(name, str) else None
        own = self._own(match.group(1)) if match else None
        if own is None:
            return None
        return self.directory / (f"{own}-small.jpg" if match.group(2) else f"{own}.jpg")

    async def add(self, data: bytes) -> Tuple[Dict[str, Any], bool]:
        """Keep an upload: (the picture, True), or (the picture, False) when the room has that very file already. PictureError in
        words when the room does not take it, has MAX_PICTURES already, or cannot write it."""
        check(data)
        key = key_of(data)
        async with self._busy:
            if key in self._pictures:
                return dict(self._pictures[key]), False
            if len(self._pictures) >= MAX_PICTURES:
                raise PictureError(FULL, 409)
            made = await self._convert(data)
            try:
                await asyncio.to_thread(self._write, key, made)
            except OSError as e:
                logger.warning(f"Could not save a door sign picture in {self.directory}: {e}")
                raise PictureError(f"The picture could not be saved: {e.strerror or type(e).__name__}", 500) from e
            self._pictures[key] = {"key": key, "width": made.width, "height": made.height, "bytes": len(made.picture)}
            return dict(self._pictures[key]), True

    def _write(self, key: str, made: Converted) -> None:
        """The small one first, then the picture, each written beside its place and renamed into it: a picture is in the folder only
        once it is whole, with its small one. A write that fails leaves neither."""
        self.directory.mkdir(parents=True, exist_ok=True)
        placed = []
        try:
            for name, content in ((f"{key}-small.jpg", made.small), (f"{key}.jpg", made.picture)):
                fd, temp = tempfile.mkstemp(prefix=PARTIAL, suffix=".jpg", dir=str(self.directory))
                try:
                    with os.fdopen(fd, "wb") as f:
                        f.write(content)
                        f.flush()
                        os.fsync(f.fileno())
                    os.chmod(temp, 0o600)              # the room software serves them; nothing else on the machine needs to read them
                    os.replace(temp, self.directory / name)
                except BaseException:
                    with contextlib.suppress(OSError):
                        os.unlink(temp)
                    raise
                placed.append(self.directory / name)
        except BaseException:
            for path in placed:
                with contextlib.suppress(OSError):
                    path.unlink()
            raise

    def remove(self, key: str) -> str:
        """Take a picture out of the room: its file, then its small one. Gives the key removed, as the room held it. KeyError for
        a key the room does not have; PictureError when the folder refuses."""
        own = self._own(key)
        if own is None:
            raise KeyError(key)
        try:
            for name in (f"{own}.jpg", f"{own}-small.jpg"):
                (self.directory / name).unlink(missing_ok=True)
        except OSError as e:
            logger.warning(f"Could not remove the door sign picture {own} from {self.directory}: {e}")
            raise PictureError(f"The picture could not be removed: {e.strerror or type(e).__name__}", 500) from e
        finally:
            if not (self.directory / f"{own}.jpg").exists():
                self._pictures.pop(own, None)
        return own


if __name__ == "__main__":
    sys.exit(main())
