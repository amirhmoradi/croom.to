"""The room's own photographs for the door sign (croom.settings.sign_pictures, spec 2026-11-29 door sign photos): an upload is a JPEG,
a PNG or a WebP by its content and within the limits, or it is refused in words before anything decodes it; what the room keeps is the
picture decoded and written again (upright, at most 1920 pixels, without what a phone writes beside it); the conversion runs in a
process of its own; and the folder holds twelve at most, each whole or not there.

The pictures are made here with OpenCV, which the room software has. The converter is the real one: where a test says so it runs as
the room runs it, in its own process; elsewhere the same conversion runs in the test's process, which is faster. Nothing is tried on a
Raspberry Pi here."""

import os
import struct
import sys
import time
import zlib

import pytest

from croom.settings import sign_pictures
from croom.settings.sign_pictures import (
    FULL,
    GIF,
    HEIC,
    MAX_PICTURE_BYTES,
    MAX_PICTURES,
    MOVING,
    NOT_A_PICTURE,
    TOO_LARGE,
    TOO_SLOW,
    UNREADABLE,
    PictureError,
    SignPictures,
    check,
    convert,
    convert_apart,
    key_of,
    kind_of,
    size_of,
)

cv2 = pytest.importorskip("cv2")
numpy = pytest.importorskip("numpy")


# --- Pictures to upload

def picture(width, height, seed=0):
    """A picture with something in it: red on the left half, a ramp down the right, so that a turn or a mirror shows. `seed` makes
    another picture of the same size (another file, another key)."""
    image = numpy.zeros((height, width, 3), numpy.uint8)
    image[:, : width // 2] = (0, 0, 255)                                  # OpenCV counts blue, green, red: the left half is red
    image[:, width // 2:, 1] = numpy.linspace(0, 255, height, dtype=numpy.uint8)[:, None]
    image[0, 0] = (seed % 256, (seed // 256) % 256, 7)
    return image


def encoded(extension, image, *options):
    ok, data = cv2.imencode(extension, image, list(options))
    assert ok
    return data.tobytes()


def a_jpeg(width=1280, height=800, seed=0):
    return encoded(".jpg", picture(width, height, seed), cv2.IMWRITE_JPEG_QUALITY, 90)


def a_png(width=1280, height=800, seed=0):
    return encoded(".png", picture(width, height, seed))


def a_webp(width=1280, height=800, seed=0, lossless=False):
    return encoded(".webp", picture(width, height, seed), cv2.IMWRITE_WEBP_QUALITY, 101 if lossless else 80)


def from_a_phone(jpeg, orientation=6, note=b"GPS 30.2672N 97.7431W iPhone"):
    """The JPEG as a phone writes it: with an Exif block before the picture that says which way up it is to be shown (6: the phone was
    held upright, the picture is stored on its side) and, in `note`, where it was taken and with what."""
    entries = struct.pack("<HHII", 0x0112, 3, 1, orientation) + struct.pack("<HHII", 0x010F, 2, len(note), 38)
    tiff = b"II*\x00\x08\x00\x00\x00" + struct.pack("<H", 2) + entries + struct.pack("<I", 0) + note
    block = b"Exif\x00\x00" + tiff
    return jpeg[:2] + b"\xff\xe1" + struct.pack(">H", len(block) + 2) + block + jpeg[2:]


def png_header(width, height):
    """A PNG's first chunk alone, stating a size: what a small file that declares a huge picture begins with."""
    body = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + struct.pack(">I", len(body)) + b"IHDR" + body + struct.pack(">I", zlib.crc32(b"IHDR" + body) & 0xFFFFFFFF)


def webp_header(flags, width=1280, height=800):
    """A WebP's extended header alone (VP8X): `flags` 0x02 is a moving picture."""
    body = bytes([flags, 0, 0, 0]) + (width - 1).to_bytes(3, "little") + (height - 1).to_bytes(3, "little")
    return b"RIFF" + struct.pack("<I", 4 + 8 + len(body)) + b"WEBP" + b"VP8X" + struct.pack("<I", len(body)) + body


def decoded(jpeg):
    image = cv2.imdecode(numpy.frombuffer(jpeg, numpy.uint8), cv2.IMREAD_COLOR)
    assert image is not None
    return image


def words(error):
    return str(error.value)


async def here(data):
    """The conversion in the test's own process: what `convert_apart` runs, without starting an interpreter for it."""
    return convert(data)


# --- The kind of file, by its content

def test_a_file_is_what_its_first_bytes_say_it_is():
    assert kind_of(a_jpeg()) == "jpeg" and kind_of(a_png()) == "png"
    assert kind_of(a_webp()) == "webp" and kind_of(a_webp(lossless=True)) == "webp"


@pytest.mark.parametrize("content, said", [
    (b"<?php system($_GET['c']); ?>", NOT_A_PICTURE),
    (b"<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>", NOT_A_PICTURE),
    (b"<!DOCTYPE html><script>fetch('/api/settings')</script>", NOT_A_PICTURE),
    (b"%PDF-1.7\n", NOT_A_PICTURE),
    (b"MZ\x90\x00", NOT_A_PICTURE),
    (b"\x7fELF\x02\x01\x01", NOT_A_PICTURE),
    (b"PK\x03\x04", NOT_A_PICTURE),
    (b"BM" + b"\x00" * 60, NOT_A_PICTURE),
    (b"II*\x00" + b"\x00" * 60, NOT_A_PICTURE),
    (b"RIFF\x24\x00\x00\x00WAVEfmt ", NOT_A_PICTURE),                       # a sound file is a RIFF too
    (b"\xff\xd8", NOT_A_PICTURE),
    (b"GIF89a" + b"\x00" * 20, GIF),
    (b"\x00\x00\x00\x18ftypheic\x00\x00\x00\x00", HEIC),
    (b"\x00\x00\x00\x1cftypavif\x00\x00\x00\x00", HEIC),
])
def test_what_is_not_a_jpeg_a_png_or_a_webp_is_refused_in_words(content, said):
    with pytest.raises(PictureError) as error:
        kind_of(content)
    assert words(error) == said and error.value.status == 400


def test_the_words_name_what_the_room_takes():
    assert "JPEG" in NOT_A_PICTURE and "PNG" in NOT_A_PICTURE and "WebP" in NOT_A_PICTURE
    assert "JPEG" in HEIC


# --- The size, from the header

@pytest.mark.parametrize("make, kind", [(a_jpeg, "jpeg"), (a_png, "png"), (a_webp, "webp"), (lambda w, h: a_webp(w, h, lossless=True), "webp")])
def test_the_size_is_read_from_the_header_of_each_kind(make, kind):
    for width, height in ((1280, 800), (801, 1333)):
        data = make(width, height)
        assert size_of(data, kind) == (width, height)
        assert size_of(data[:4096], kind) == (width, height)                # the header is enough: nothing was decoded


def test_a_progressive_jpeg_and_one_with_a_phones_block_before_the_picture_are_read_too():
    progressive = encoded(".jpg", picture(1024, 768), cv2.IMWRITE_JPEG_PROGRESSIVE, 1)
    assert size_of(progressive, "jpeg") == (1024, 768)
    assert size_of(from_a_phone(a_jpeg(1600, 1200)), "jpeg") == (1600, 1200)


def test_an_extended_webp_states_its_size_and_a_moving_one_is_refused():
    assert size_of(webp_header(0x00, 2000, 1500), "webp") == (2000, 1500)
    with pytest.raises(PictureError) as error:
        size_of(webp_header(0x02), "webp")
    assert words(error) == MOVING


@pytest.mark.parametrize("data, kind", [
    (b"\xff\xd8\xff\xe0\x00\x10JFIF" + b"\x00" * 12, "jpeg"),                # ends before any frame
    (b"\xff\xd8\xff\xda\x00\x08" + b"\x00" * 40, "jpeg"),                    # the picture's data with no frame before it
    (b"\xff\xd8\xff\xe0\x00\x00" + b"\x00" * 40, "jpeg"),                    # a segment shorter than its own length field
    (b"\xff\xd8\xff" + b"\x41" * 60, "jpeg"),
    (b"\x89PNG\r\n\x1a\n" + b"\x00" * 8, "png"),
    (b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIDAT" + b"\x00" * 20, "png"),
    (b"RIFF\x10\x00\x00\x00WEBPVP8 ", "webp"),
    (b"RIFF\x40\x00\x00\x00WEBPVP8 " + b"\x00" * 40, "webp"),                # no frame start code
    (b"RIFF\x40\x00\x00\x00WEBPJUNK" + b"\x00" * 40, "webp"),
])
def test_a_header_with_no_size_in_it_is_a_file_that_could_not_be_read(data, kind):
    with pytest.raises(PictureError) as error:
        size_of(data, kind)
    assert words(error) == UNREADABLE


def test_a_jpeg_cut_at_every_length_is_read_or_refused_and_never_anything_else():
    data = from_a_phone(a_jpeg(640, 480))
    for length in range(0, 700):
        try:
            assert size_of(data[:length], "jpeg") == (640, 480)
        except PictureError:
            pass


@pytest.mark.parametrize("filler", [b"\xff", b"\xff\x01", b"\xff\xd0", b"\xff\xe0\x00\x02"])
def test_a_file_made_to_be_read_slowly_is_given_up_on_at_once(filler):
    """20 MB of fill bytes, of markers that stand alone or of empty segments after a JPEG's first bytes: the header is looked for
    step by step, and the steps are counted, so the room's loop is not held for seconds by one upload."""
    data = b"\xff\xd8" + filler * ((MAX_PICTURE_BYTES - 2) // len(filler))
    assert kind_of(data) == "jpeg" and len(data) > MAX_PICTURE_BYTES - 8
    began = time.perf_counter()
    with pytest.raises(PictureError) as error:
        check(data)
    assert words(error) == UNREADABLE and time.perf_counter() - began < 1.0


def test_a_jpeg_with_megabytes_of_a_phones_notes_before_the_picture_is_still_read():
    """A phone may write several megabytes before the picture (a depth map, a second picture's data), in segments of 64 KB at most."""
    jpeg = a_jpeg(1600, 1200)
    segment = b"\xff\xe1" + struct.pack(">H", 65535) + b"x" * 65533
    heavy = jpeg[:2] + segment * 150 + jpeg[2:]
    assert len(heavy) > 9 * 1024 * 1024 and size_of(heavy, "jpeg") == (1600, 1200)
    assert check(heavy) == ("jpeg", 1600, 1200)
    assert (convert(heavy).width, convert(heavy).height) == (1600, 1200)


def stating_another_size(real, width, height):
    """`real`, a JPEG, with bytes put before its picture so that a reader that takes FF 00 for a segment steps into a comment and
    finds a frame there that states `width` by `height`. The decoder reads past FF 00 a byte at a time, steps over the comment whole
    and decodes the real picture. Found by the review of this work: the check said 1920 by 1080 of a 63 KB file whose picture was
    1,024 megapixels, and the converter took 5.9 GB."""
    frame = b"\xff\xc0\x00\x11\x08" + struct.pack(">HH", height, width) + b"\x03\x01\x22\x00\x02\x11\x01\x03\x11\x01"
    return b"\xff\xd8" + b"\xff\x00\x00\x06" + b"\xff\xfe" + struct.pack(">H", 2 + len(frame)) + frame + real[2:]


def test_a_jpeg_cannot_state_one_size_to_the_check_and_hold_another_for_the_decoder():
    real = a_jpeg(2000, 1500)
    crafted = stating_another_size(real, 1280, 800)
    assert decoded(crafted).shape == (1500, 2000, 3)                        # the decoder does find the real picture in it
    for refuse in (lambda: size_of(crafted, "jpeg"), lambda: check(crafted), lambda: convert(crafted)):
        with pytest.raises(PictureError) as error:
            refuse()
        assert words(error) == UNREADABLE
    assert check(real) == ("jpeg", 2000, 1500)                              # the picture itself, without the bytes before it, is taken


@pytest.mark.parametrize("marker", [0x00, 0x02, 0x10, 0x4F, 0x7F, 0xBF])
def test_what_is_no_segment_to_the_decoder_is_not_stepped_over(marker):
    """FF 00 and the markers 02 to BF are no segments to libjpeg. A file with one before its frame is refused, not read on."""
    real = a_jpeg(1280, 800)
    with pytest.raises(PictureError) as error:
        size_of(real[:2] + bytes([0xFF, marker, 0x00, 0x04, 0x00, 0x00]) + real[2:], "jpeg")
    assert words(error) == UNREADABLE


def test_a_picture_the_decoder_finds_other_than_the_headers_is_not_kept(monkeypatch):
    """Should a file ever get a size past the check that is not its picture's, what is decoded is compared with what was stated."""
    data = a_png(2000, 1500)
    monkeypatch.setattr(sign_pictures, "size_of", lambda data, kind: (1280, 800))
    with pytest.raises(PictureError) as error:
        convert(data)
    assert words(error) == UNREADABLE
    monkeypatch.setattr(sign_pictures, "size_of", lambda data, kind: (1500, 2000))    # the same picture stated on its side is the same picture
    assert (convert(data).width, convert(data).height) == (1920, 1440)


@pytest.mark.parametrize("width, height", [(3841, 2161), (4001, 3001), (2161, 3841), (7681, 4321)])
def test_a_large_jpeg_of_an_odd_size_decoded_smaller_is_still_the_headers_picture(width, height):
    made = convert(a_jpeg(width, height))
    assert max(made.width, made.height) == 1920 and (made.width > made.height) == (width > height)


async def test_the_decoder_itself_is_held_to_the_rooms_limit(monkeypatch):
    """OpenCV's own limit on what it decodes is set for the converter (its default is a thousand megapixels). Shown with a lower
    number than the room's: a picture over it does not decode, one under it does."""
    assert sign_pictures.converter_env()["OPENCV_IO_MAX_IMAGE_PIXELS"] == "50000000" == str(sign_pictures.MAX_PIXELS)
    assert sign_pictures.converter_env()["OMP_NUM_THREADS"] == "1"
    lower = dict(sign_pictures.converter_env(), OPENCV_IO_MAX_IMAGE_PIXELS="1000000")
    monkeypatch.setattr(sign_pictures, "converter_env", lambda: lower)
    with pytest.raises(PictureError) as error:
        await convert_apart(a_png(1280, 800))                               # 1,024,000 pixels
    assert words(error) == UNREADABLE
    assert (await convert_apart(a_png(1200, 800))).width == 1200            # 960,000


# --- The limits

def test_a_picture_within_the_limits_is_taken():
    assert check(a_jpeg(1280, 800)) == ("jpeg", 1280, 800)
    assert check(a_png(640, 360)) == ("png", 640, 360)                      # the smallest, lying
    assert check(a_png(360, 640)) == ("png", 360, 640)                      # and standing


def test_nothing_and_too_much_are_refused():
    with pytest.raises(PictureError) as error:
        check(b"")
    assert words(error) == "Choose a picture to add"
    with pytest.raises(PictureError) as error:
        check(a_jpeg()[:1000] + b"\x00" * MAX_PICTURE_BYTES)
    assert words(error) == TOO_LARGE and error.value.status == 413 and "20 MB" in TOO_LARGE
    assert MAX_PICTURE_BYTES == 20 * 1024 * 1024


@pytest.mark.parametrize("width, height", [(639, 480), (640, 359), (320, 200), (359, 640), (1, 1)])
def test_a_picture_too_small_for_a_sign_is_refused_with_its_size(width, height):
    with pytest.raises(PictureError) as error:
        check(png_header(width, height))
    assert words(error) == f"This picture is too small for a sign: {width} by {height} pixels, and the room takes 640 by 360 or more"


def test_a_small_file_that_declares_a_huge_picture_is_refused_before_anything_decodes_it(monkeypatch):
    """The header alone says 20000 by 20000: 400 megapixels, which a decoder would ask the memory for. The refusal comes from the
    check, and the decoder is never called."""
    monkeypatch.setattr(cv2, "imdecode", lambda *a, **k: pytest.fail("the decoder was asked"))
    bomb = png_header(20000, 20000)
    assert len(bomb) < 100
    for refuse in (check, convert):
        with pytest.raises(PictureError) as error:
            refuse(bomb)
        assert words(error) == "This picture is too large: 20000 by 20000 pixels is 400 megapixels, and the room takes 50 at most"
    assert check(png_header(8160, 6120))[1:] == (8160, 6120)                 # a 50-megapixel phone's picture is within it
    with pytest.raises(PictureError):
        check(webp_header(0x00, 16383, 16383))


def test_a_header_that_states_no_size_is_not_a_picture():
    with pytest.raises(PictureError) as error:
        check(png_header(0, 800))
    assert words(error) == UNREADABLE


# --- The conversion

def test_a_picture_is_kept_as_a_jpeg_with_a_small_one_whatever_it_was():
    for data in (a_jpeg(), a_png(), a_webp(), a_webp(lossless=True)):
        made = convert(data)
        assert made.picture[:3] == b"\xff\xd8\xff" and made.small[:3] == b"\xff\xd8\xff"
        assert (made.width, made.height) == (1280, 800)                     # not enlarged, not shrunk: it is under 1920
        assert decoded(made.picture).shape == (800, 1280, 3)
        assert decoded(made.small).shape == (300, 480, 3)
        assert made.picture != data                                         # never the bytes that were sent


def test_what_is_kept_is_a_progressive_jpeg():
    made = convert(a_png())
    assert b"\xff\xc2" in made.picture[:1000] and b"\xff\xc0" not in made.picture[:1000]   # SOF2, the progressive frame


def test_a_large_picture_is_brought_down_to_1920_on_its_longer_side_and_keeps_its_shape():
    for make in (a_jpeg, a_png):
        made = convert(make(4000, 3000))
        assert (made.width, made.height) == (1920, 1440)
        assert decoded(made.picture).shape == (1440, 1920, 3)
    tall = convert(a_jpeg(3000, 4000))
    assert (tall.width, tall.height) == (1440, 1920)
    assert decoded(tall.small).shape == (480, 360, 3)
    very = convert(a_jpeg(8000, 6000))                                      # decoded at a quarter, then brought to 1920
    assert (very.width, very.height) == (1920, 1440)


def test_the_picture_itself_comes_through():
    image = decoded(convert(a_png(1280, 800)).picture)
    blue, green, red = (int(v) for v in image[400, 100])
    assert red > 230 and green < 30 and blue < 30                           # the left half is still red
    assert int(image[700, 1000][1]) > int(image[100, 1000][1]) + 100        # and the ramp on the right still runs down


def test_a_phones_sideways_picture_comes_out_upright():
    """A phone held upright stores the picture on its side and says so in the file (orientation 6). What the room keeps has the
    picture turned and no such mark: the sign's browser never sees one."""
    sideways = from_a_phone(a_jpeg(1280, 800), orientation=6)
    made = convert(sideways)
    assert (made.width, made.height) == (800, 1280)
    image = decoded(made.picture)
    assert image.shape == (1280, 800, 3)
    blue, green, red = (int(v) for v in image[100, 400])
    assert red > 230 and green < 30                                         # the left half of what was stored is now the top
    assert int(image[1100, 400][2]) < 30


def test_what_a_phone_writes_beside_the_picture_is_not_kept():
    with_notes = from_a_phone(a_jpeg(), orientation=1)
    assert b"GPS 30.2672N" in with_notes and b"Exif" in with_notes
    made = convert(with_notes)
    for kept in (made.picture, made.small):
        assert b"GPS" not in kept and b"Exif" not in kept and b"iPhone" not in kept


def test_a_picture_that_is_see_through_or_sixteen_bits_deep_is_kept_as_an_ordinary_one():
    clear = numpy.zeros((400, 640, 4), numpy.uint8)
    clear[..., 2] = 255
    assert decoded(convert(encoded(".png", clear)).picture).shape == (400, 640, 3)
    deep = numpy.full((400, 640), 40000, numpy.uint16)
    assert decoded(convert(encoded(".png", deep)).picture).shape == (400, 640, 3)


@pytest.mark.parametrize("damaged", [
    lambda: a_jpeg()[:600],                                                 # cut off after its header
    lambda: a_png()[:200],
    lambda: a_webp()[:60],
    lambda: png_header(1280, 800) + b"\x00\x00\x00\x00IEND\xaeB`\x82",       # a header and nothing after it
    lambda: b"\xff\xd8\xff\xc0\x00\x11\x08\x03\x20\x05\x00\x03" + b"<script>alert(1)</script>" * 40,   # a script dressed as a JPEG
])
def test_a_file_that_begins_as_a_picture_and_does_not_decode_is_refused(damaged):
    try:
        made = convert(damaged())
    except PictureError as error:
        assert str(error) == UNREADABLE
    else:
        # A decoder may make a picture of a file that is cut short (grey where the data ends): what is kept is then that picture,
        # written again, and never the file
        assert made.picture[:3] == b"\xff\xd8\xff" and b"<script>" not in made.picture


# --- The converter as a process of its own

async def test_the_converter_runs_apart_and_gives_what_the_conversion_gives():
    data = from_a_phone(a_jpeg(2400, 1600))
    made = await convert_apart(data)
    same = convert(data)
    assert (made.width, made.height) == (1280, 1920) == (same.width, same.height)   # turned upright, then brought to 1920
    assert made.picture == same.picture and made.small == same.small


async def test_a_refusal_comes_back_from_the_converter_in_its_words():
    with pytest.raises(PictureError) as error:
        await convert_apart(b"GIF89a" + b"\x00" * 100)
    assert words(error) == GIF and error.value.status == 400
    with pytest.raises(PictureError) as error:
        await convert_apart(png_header(20000, 20000))
    assert "400 megapixels" in words(error)


async def test_the_converter_does_not_load_the_room_software():
    """It runs this one file with the interpreter alone: reading a picture does not start with importing the agent."""
    import asyncio
    script = ("import runpy, sys; sys.argv = ['x']; sys.stdin = open('/dev/null'); "
              f"\ntry:\n    runpy.run_path({sign_pictures.__file__!r}, run_name='__main__')\nexcept SystemExit:\n    pass\n"
              "sys.stderr.write(','.join(sorted(m for m in sys.modules if m == 'croom' or m.startswith('croom.'))))")
    process = await asyncio.create_subprocess_exec(sys.executable, "-I", "-c", script, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    out, err = await process.communicate()
    assert process.returncode == 0 and err.decode().strip() == "", err.decode()
    assert b"Choose a picture to add" in out                               # it ran, and refused the nothing it was given


async def test_a_converter_that_stalls_is_stopped_and_the_person_is_told():
    import asyncio
    began = asyncio.get_running_loop().time()
    with pytest.raises(PictureError) as error:
        await convert_apart(a_jpeg(), timeout=0.3, command=[sys.executable, "-c", "import time; time.sleep(60)"])
    assert words(error) == TOO_SLOW and error.value.status == 503
    assert asyncio.get_running_loop().time() - began < 10                   # not the minute the stalled one would have taken


@pytest.mark.parametrize("script", [
    "import os, signal; os.kill(os.getpid(), signal.SIGKILL)",              # a decoder that takes its process down
    "import sys; sys.exit(1)",
    "print('not an answer')",
    "import sys; sys.stdout.write('{\"width\": 10, \"height\": 10, \"picture\": 5, \"small\": 5}\\n<script>')",   # lengths that do not add up
    "import sys; sys.stdout.write('{\"width\": 10, \"height\": 10, \"picture\": 4, \"small\": 4}\\n<script>')",   # and an answer that is no JPEG
])
async def test_a_converter_that_dies_or_answers_nonsense_is_a_picture_that_could_not_be_read(script):
    with pytest.raises(PictureError) as error:
        await convert_apart(a_jpeg(), command=[sys.executable, "-c", script])
    assert words(error) == UNREADABLE and error.value.status == 400


async def test_a_converter_that_cannot_be_started_says_the_room_cannot_read_pictures(tmp_path):
    with pytest.raises(PictureError) as error:
        await convert_apart(a_jpeg(), command=[str(tmp_path / "no-such-interpreter")])
    assert error.value.status == 503 and "cannot read pictures" in words(error)


# --- The folder

async def test_a_picture_added_is_two_files_under_a_key_made_from_what_was_sent(tmp_path):
    folder = tmp_path / "sign-pictures"
    room = SignPictures(folder)                                             # the real converter, in its own process
    assert room.keys() == [] and not folder.exists()                        # nothing is made until a picture is added
    data = a_jpeg(2400, 1600)
    added, new = await room.add(data)
    key = key_of(data)
    assert new and key.startswith("own-") and len(key) == 20
    assert added == {"key": key, "width": 1920, "height": 1280, "bytes": (folder / f"{key}.jpg").stat().st_size}
    assert sorted(p.name for p in folder.iterdir()) == [f"{key}-small.jpg", f"{key}.jpg"]
    assert decoded((folder / f"{key}.jpg").read_bytes()).shape == (1280, 1920, 3)
    assert (folder / f"{key}.jpg").read_bytes() != data
    for name in (f"{key}.jpg", f"{key}-small.jpg"):
        assert oct((folder / name).stat().st_mode & 0o777) == "0o600"        # the room's own: it serves them, nothing else reads them
    assert room.keys() == [key] and room.has(key) and room.pictures() == [added]


async def test_the_same_file_twice_is_kept_once(tmp_path):
    room = SignPictures(tmp_path, convert=here)
    first, new = await room.add(a_jpeg())
    again, new_again = await room.add(a_jpeg())
    assert new and not new_again and again == first and room.keys() == [first["key"]]
    assert len(list(tmp_path.iterdir())) == 2


async def test_the_room_keeps_twelve_and_refuses_the_thirteenth(tmp_path):
    room = SignPictures(tmp_path, convert=here)
    for n in range(MAX_PICTURES):
        await room.add(a_png(640, 360, seed=n))
    assert MAX_PICTURES == 12 and len(room.keys()) == 12
    with pytest.raises(PictureError) as error:
        await room.add(a_png(640, 360, seed=99))
    assert words(error) == FULL == "The room keeps 12 pictures of its own: remove one first" and error.value.status == 409
    assert (await room.add(a_png(640, 360, seed=3)))[1] is False             # one it has is still answered with what it has
    room.remove(room.keys()[0])
    assert (await room.add(a_png(640, 360, seed=99)))[1] is True             # and there is room again after a removal
    assert len(list(tmp_path.iterdir())) == 24


async def test_a_refused_file_never_reaches_the_folder(tmp_path):
    asked = []

    async def watched(data):
        asked.append(len(data))
        return convert(data)

    room = SignPictures(tmp_path / "pictures", convert=watched)
    for bad in (b"", b"<?php ?>", b"GIF89a" + b"\x00" * 50, png_header(100, 100), png_header(20000, 20000), webp_header(0x02)):
        with pytest.raises(PictureError):
            await room.add(bad)
    assert asked == [] and not (tmp_path / "pictures").exists()             # refused on its bytes: the converter was never started
    with pytest.raises(PictureError):
        await room.add(a_png()[:200])                                       # this one begins as a picture: the converter refuses it
    assert room.keys() == [] and not list((tmp_path / "pictures").glob("*"))


async def test_pictures_are_listed_oldest_first_and_found_again_at_the_next_start(tmp_path):
    room = SignPictures(tmp_path, convert=here)
    keys = []
    for n, size in enumerate(((1280, 800), (800, 1280), (1920, 1080))):
        added, _ = await room.add(a_jpeg(*size, seed=n))
        keys.append(added["key"])
        os.utime(tmp_path / f"{added['key']}.jpg", ns=(1_000_000_000 * (n + 1), 1_000_000_000 * (n + 1)))
    again = SignPictures(tmp_path, convert=here)
    assert again.keys() == keys == room.keys()
    assert [(p["width"], p["height"]) for p in again.pictures()] == [(1280, 800), (800, 1280), (1920, 1080)]
    assert again.pictures() == room.pictures()


async def test_what_is_in_the_folder_that_is_not_a_picture_of_the_rooms_is_left_alone_and_not_offered(tmp_path):
    room = SignPictures(tmp_path, convert=here)
    kept, _ = await room.add(a_jpeg())
    (tmp_path / "notes.txt").write_text("hello")
    (tmp_path / "holiday.jpg").write_bytes(a_jpeg(seed=5))                   # a name that is not a key
    (tmp_path / "own-0123456789abcdef.jpg").write_bytes(a_jpeg(seed=6))      # a picture without its small one
    (tmp_path / "own-aaaaaaaaaaaaaaaa.jpg").write_text("not a picture")
    (tmp_path / "own-aaaaaaaaaaaaaaaa-small.jpg").write_text("not a picture")
    os.symlink("/etc/hostname", tmp_path / "own-bbbbbbbbbbbbbbbb.jpg")       # a link out of the folder
    os.symlink("/etc/hostname", tmp_path / "own-bbbbbbbbbbbbbbbb-small.jpg")
    (tmp_path / ".adding-x1.jpg").write_bytes(b"half")                       # left by a start that was cut short
    again = SignPictures(tmp_path, convert=here)
    assert again.keys() == [kept["key"]]
    assert not (tmp_path / ".adding-x1.jpg").exists()
    assert (tmp_path / "notes.txt").exists() and (tmp_path / "holiday.jpg").exists()
    assert again.path("own-bbbbbbbbbbbbbbbb.jpg") is None and again.path("own-aaaaaaaaaaaaaaaa.jpg") is None


async def test_only_a_pictures_two_names_are_ever_a_path(tmp_path):
    room = SignPictures(tmp_path, convert=here)
    kept, _ = await room.add(a_jpeg())
    key = kept["key"]
    assert room.path(f"{key}.jpg") == tmp_path / f"{key}.jpg" and room.path(f"{key}-small.jpg") == tmp_path / f"{key}-small.jpg"
    (tmp_path / "secret.txt").write_text("x")
    for name in ("", ".", "..", "secret.txt", "../secret.txt", f"../{tmp_path.name}/{key}.jpg", f"{key}.jpg/", f"/{key}.jpg", f"{key}.jpg\n",
                 f"{key}", f"{key}.JPG", f"{key}.jpeg", f"{key}-small", f"{key}-large.jpg", f"{key}.jpg.txt", f"x{key}.jpg",
                 "own-0000000000000000.jpg", "/etc/passwd", "..%2f..%2fetc%2fpasswd", f"{key}.jpg\x00.txt", None, 7):
        assert room.path(name) is None, name


async def test_removing_a_picture_takes_both_files_and_an_unknown_key_is_an_error(tmp_path):
    room = SignPictures(tmp_path, convert=here)
    one, _ = await room.add(a_jpeg(seed=1))
    two, _ = await room.add(a_jpeg(seed=2))
    assert room.remove(one["key"]) == one["key"]
    assert room.keys() == [two["key"]] and sorted(p.name for p in tmp_path.iterdir()) == [f"{two['key']}-small.jpg", f"{two['key']}.jpg"]
    for unknown in (one["key"], "skyline", "../x", ""):
        with pytest.raises(KeyError):
            room.remove(unknown)
    assert room.keys() == [two["key"]]


async def test_a_removal_that_fails_half_way_is_said_and_tidied_at_the_next_start(tmp_path, monkeypatch):
    from pathlib import Path

    room = SignPictures(tmp_path, convert=here)
    kept, _ = await room.add(a_jpeg())
    key = kept["key"]
    real = Path.unlink

    def small_one_stays(self, *args, **kwargs):
        if self.name.endswith("-small.jpg"):
            raise OSError(5, "Input/output error")
        return real(self, *args, **kwargs)

    monkeypatch.setattr(Path, "unlink", small_one_stays)
    with pytest.raises(PictureError) as error:
        room.remove(key)
    assert words(error) == "The picture could not be removed: Input/output error" and error.value.status == 500
    assert room.keys() == [] and room.path(f"{key}.jpg") is None            # the picture is gone, and the room does not offer it
    assert [p.name for p in tmp_path.iterdir()] == [f"{key}-small.jpg"]
    monkeypatch.setattr(Path, "unlink", real)
    assert SignPictures(tmp_path, convert=here).keys() == [] and list(tmp_path.iterdir()) == []   # the small one left behind goes at the next start


async def test_a_disk_that_refuses_leaves_no_half_picture(tmp_path, monkeypatch):
    room = SignPictures(tmp_path, convert=here)
    real = os.replace
    calls = []

    def second_fails(source, target):
        calls.append(str(target))
        if len(calls) == 2:
            raise OSError(28, "No space left on device")
        return real(source, target)

    monkeypatch.setattr(os, "replace", second_fails)
    with pytest.raises(PictureError) as error:
        await room.add(a_jpeg())
    assert words(error) == "The picture could not be saved: No space left on device" and error.value.status == 500
    assert room.keys() == [] and list(tmp_path.iterdir()) == []             # the small one that was placed is gone again
    monkeypatch.setattr(os, "replace", real)
    assert (await room.add(a_jpeg()))[1] is True                            # and the same picture can be added once there is room


async def test_one_picture_is_made_at_a_time(tmp_path):
    import asyncio
    running, most = 0, 0

    async def slow(data):
        nonlocal running, most
        running += 1
        most = max(most, running)
        await asyncio.sleep(0.05)
        running -= 1
        return convert(data)

    room = SignPictures(tmp_path, convert=slow)
    await asyncio.gather(*(room.add(a_png(640, 360, seed=n)) for n in range(4)))
    assert most == 1 and len(room.keys()) == 4
