"""The QR code of the room page's address (croom.control.qr), read back with OpenCV's own reader, which the room software already
depends on: a code is right when a reader that had no part in making it gives the text back."""

import numpy as np
import pytest

from croom.control.qr import BLOCKS, MAX_BYTES, _error_correction, matrix, version_for

cv2 = pytest.importorskip("cv2")


def picture(rows, scale=8, quiet=4):
    """The code as a reader's camera would see it on a white screen: `scale` pixels a module, four light modules round it."""
    size = len(rows)
    image = np.full(((size + 2 * quiet) * scale,) * 2, 255, np.uint8)
    for y, row in enumerate(rows):
        for x, module in enumerate(row):
            if module == "1":
                image[(y + quiet) * scale:(y + quiet + 1) * scale, (x + quiet) * scale:(x + quiet + 1) * scale] = 0
    return image


def read(rows, **kwargs):
    text, _, _ = cv2.QRCodeDetector().detectAndDecode(picture(rows, **kwargs))
    return text


@pytest.mark.parametrize("address", ["http://10.0.0.5/", "http://192.168.1.20:8080/", "http://192.168.100.200:8080/",
                                     "http://raspberrypi.local:8080/", "http://conference-room-twelve-east.local:18080/"])
def test_a_reader_gives_the_address_back(address):
    rows = matrix(address)
    assert read(rows) == address
    assert len(rows) == len(rows[0]) and set("".join(rows)) == {"0", "1"}


@pytest.mark.parametrize("version", sorted(BLOCKS))
def test_every_version_reads_back_at_its_first_and_its_last_length(version):
    """Versions 1 to 6: one block of data, then two, then four, each with its own error correction."""
    _, blocks, block_size = BLOCKS[version]
    longest = blocks * block_size - 2
    shortest = 1 if version == 1 else BLOCKS[version - 1][1] * BLOCKS[version - 1][2] - 1
    for length in (shortest, longest):
        text = ("Room 12/" * 20)[:length]
        rows = matrix(text)
        assert version_for(length) == version and len(rows) == 17 + 4 * version, (version, length)
        assert read(rows) == text, (version, length)


def test_text_that_is_not_ascii_reads_back_as_utf8():
    assert read(matrix("Salle Zoé ✓")) == "Salle Zoé ✓"


def test_a_code_still_reads_with_a_part_of_it_covered():
    """Level M: about 15% of the picture may be misread (a reflection on the TV, a finger)."""
    rows = [list(row) for row in matrix("http://192.168.1.20:8080/")]
    for y in range(12, 15):
        for x in range(10, 15):
            rows[y][x] = "0" if rows[y][x] == "1" else "1"      # fifteen data modules turned over
    assert read(["".join(row) for row in rows]) == "http://192.168.1.20:8080/"


def test_the_error_correction_is_the_standards():
    """The worked example of every description of the format: the 16 data codewords of HELLO WORLD at 1-M, and their ten."""
    data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17]
    assert _error_correction(data, 10) == [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]


def test_a_text_too_long_for_the_largest_code_is_refused_in_words():
    assert MAX_BYTES == 106 and version_for(MAX_BYTES) == 6 and version_for(MAX_BYTES + 1) is None
    with pytest.raises(ValueError, match="106 bytes at most, and this text is 107"):
        matrix("x" * 107)


def test_the_same_text_gives_the_same_code():
    assert matrix("http://192.168.1.20:8080/") == matrix("http://192.168.1.20:8080/")
