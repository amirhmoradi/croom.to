"""
A QR code for the room page's address, for the TV's first-run screen (docs/quick-start.md): a phone's camera opens the page without
the address being typed.

Standard library only: the room software takes on no dependency for one small picture. It makes what the first-run screen needs and
no more: text as bytes, error correction level M (about 15% of the picture may be misread), versions 1 to 6, which hold up to 106
bytes; an address is under 40. The tests read each code back with OpenCV's own reader, a dependency the room software already has.

`matrix(text)` is the code as rows of "1" (dark) and "0" (light), without the quiet zone: whoever draws it leaves four light modules
round it. ValueError when the text is longer than version 6 holds.
"""

from typing import List, Optional

# Level M, by version: the error correction codewords of each block, how many blocks, and the data codewords of each block
BLOCKS = {1: (10, 1, 16), 2: (16, 1, 28), 3: (26, 1, 44), 4: (18, 2, 32), 5: (24, 2, 43), 6: (16, 4, 27)}
FORMAT_LEVEL_M = 0          # the two bits that say level M in the format information
MAX_BYTES = BLOCKS[6][1] * BLOCKS[6][2] - 2


def _field():
    """GF(256) under x^8 + x^4 + x^3 + x^2 + 1: the powers of 2, and their logarithms."""
    exp, log = [0] * 512, [0] * 256
    value = 1
    for power in range(255):
        exp[power] = value
        log[value] = power
        value <<= 1
        if value & 0x100:
            value ^= 0x11D
    for power in range(255, 512):
        exp[power] = exp[power - 255]
    return exp, log


EXP, LOG = _field()


def _multiply(a: int, b: int) -> int:
    return 0 if a == 0 or b == 0 else EXP[LOG[a] + LOG[b]]


def _error_correction(data: List[int], count: int) -> List[int]:
    """The Reed-Solomon codewords for a block: the remainder of the data, times x^count, divided by the generator of that degree
    (the product of x - 2^i for i below count)."""
    generator = [0] * (count - 1) + [1]        # its coefficients, highest power first, without the leading 1
    root = 1
    for _ in range(count):
        for j in range(count):
            generator[j] = _multiply(generator[j], root)
            if j + 1 < count:
                generator[j] ^= generator[j + 1]
        root = _multiply(root, 2)
    remainder = [0] * count
    for byte in data:
        factor = byte ^ remainder[0]
        remainder = remainder[1:] + [0]
        for i in range(count):
            remainder[i] ^= _multiply(generator[i], factor)
    return remainder


def _codewords(payload: bytes, version: int) -> List[int]:
    """The code's codewords in the order they are drawn: the data blocks' interleaved, then their error correction's."""
    ec_count, blocks, block_size = BLOCKS[version]
    capacity = blocks * block_size * 8
    bits = [0, 1, 0, 0] + [(len(payload) >> shift) & 1 for shift in range(7, -1, -1)]      # byte mode, then the count in 8 bits
    for byte in payload:
        bits += [(byte >> shift) & 1 for shift in range(7, -1, -1)]
    bits += [0] * min(4, capacity - len(bits))            # the terminator
    bits += [0] * (-len(bits) % 8)
    data = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]
    data += [(0xEC, 0x11)[i % 2] for i in range(blocks * block_size - len(data))]           # the pad bytes
    parts = [data[i * block_size:(i + 1) * block_size] for i in range(blocks)]
    corrections = [_error_correction(part, ec_count) for part in parts]
    return [part[i] for i in range(block_size) for part in parts] + [ec[i] for i in range(ec_count) for ec in corrections]


class _Grid:
    """The modules of one code: `dark[y][x]`, and `fixed[y][x]` for the ones that are not data (the patterns, the format information)."""

    def __init__(self, version: int):
        self.version = version
        self.size = size = 17 + 4 * version
        self.dark = [[False] * size for _ in range(size)]
        self.fixed = [[False] * size for _ in range(size)]
        for i in range(size):                                     # the timing patterns
            self._set(6, i, i % 2 == 0)
            self._set(i, 6, i % 2 == 0)
        for cx, cy in ((3, 3), (size - 4, 3), (3, size - 4)):     # the three finders, each with its light separator
            for dy in range(-4, 5):
                for dx in range(-4, 5):
                    x, y = cx + dx, cy + dy
                    if 0 <= x < size and 0 <= y < size:
                        self._set(x, y, max(abs(dx), abs(dy)) not in (2, 4))
        if version >= 2:                                          # one alignment pattern, at the corner with no finder
            centre = size - 7
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    self._set(centre + dx, centre + dy, max(abs(dx), abs(dy)) != 1)
        self.format(0)                                            # its places are kept; the mask's own bits are written last

    def _set(self, x: int, y: int, dark: bool) -> None:
        self.dark[y][x] = dark
        self.fixed[y][x] = True

    def format(self, mask: int) -> None:
        """The format information (level M and the mask), twice, each copy 15 bits with their own error correction."""
        data = FORMAT_LEVEL_M << 3 | mask
        remainder = data
        for _ in range(10):
            remainder = (remainder << 1) ^ ((remainder >> 9) * 0x537)
        bits = (data << 10 | remainder) ^ 0x5412
        bit = lambda i: bits >> i & 1 == 1   # noqa: E731
        size = self.size
        for i in range(6):
            self._set(8, i, bit(i))
        self._set(8, 7, bit(6))
        self._set(8, 8, bit(7))
        self._set(7, 8, bit(8))
        for i in range(9, 15):
            self._set(14 - i, 8, bit(i))
        for i in range(8):
            self._set(size - 1 - i, 8, bit(i))
        for i in range(8, 15):
            self._set(8, size - 15 + i, bit(i))
        self._set(8, size - 8, True)                              # the module that is always dark

    def place(self, codewords: List[int]) -> None:
        """The codewords' bits, two columns at a time from the right, up and then down, in every module that is not fixed."""
        size, total, i = self.size, len(codewords) * 8, 0
        right = size - 1
        while right >= 1:
            if right == 6:
                right = 5                                          # the vertical timing pattern's column is skipped
            for step in range(size):
                for x in (right, right - 1):
                    y = size - 1 - step if (right + 1) & 2 == 0 else step
                    if not self.fixed[y][x] and i < total:
                        self.dark[y][x] = codewords[i >> 3] >> (7 - (i & 7)) & 1 == 1
                        i += 1
            right -= 2

    def masked(self, mask: int) -> None:
        """Apply mask pattern `mask` to the data modules (applying it again takes it off)."""
        rule = MASKS[mask]
        for y in range(self.size):
            for x in range(self.size):
                if not self.fixed[y][x] and rule(x, y):
                    self.dark[y][x] = not self.dark[y][x]

    def penalty(self) -> int:
        """How hard the picture is to read, by the standard's four counts: long runs, blocks, finder look-alikes, and imbalance."""
        size, dark, score = self.size, self.dark, 0
        lines = [row for row in dark] + [[dark[y][x] for y in range(size)] for x in range(size)]
        for line in lines:
            run = 1
            for i in range(1, size + 1):
                if i < size and line[i] == line[i - 1]:
                    run += 1
                    continue
                if run >= 5:
                    score += run - 2
                run = 1
            text = "".join("1" if module else "0" for module in line)
            score += 40 * (text.count("10111010000") + text.count("00001011101"))
        for y in range(size - 1):
            for x in range(size - 1):
                if dark[y][x] == dark[y][x + 1] == dark[y + 1][x] == dark[y + 1][x + 1]:
                    score += 3
        darks = sum(sum(row) for row in dark)
        score += 10 * (abs(darks * 20 - size * size * 10) // (size * size))
        return score


MASKS = (
    lambda x, y: (x + y) % 2 == 0,
    lambda x, y: y % 2 == 0,
    lambda x, y: x % 3 == 0,
    lambda x, y: (x + y) % 3 == 0,
    lambda x, y: (x // 3 + y // 2) % 2 == 0,
    lambda x, y: x * y % 2 + x * y % 3 == 0,
    lambda x, y: (x * y % 2 + x * y % 3) % 2 == 0,
    lambda x, y: ((x + y) % 2 + x * y % 3) % 2 == 0,
)


def version_for(length: int) -> Optional[int]:
    """The smallest version that holds `length` bytes at level M, or None when version 6 does not."""
    for version, (_, blocks, block_size) in BLOCKS.items():
        if length <= blocks * block_size - 2:
            return version
    return None


def matrix(text: str) -> List[str]:
    """The QR code for `text`: its rows, top to bottom, "1" for a dark module and "0" for a light one."""
    payload = text.encode("utf-8")
    version = version_for(len(payload))
    if version is None:
        raise ValueError(f"A QR code here holds {MAX_BYTES} bytes at most, and this text is {len(payload)}")
    grid = _Grid(version)
    grid.place(_codewords(payload, version))
    best, lowest = 0, None
    for mask in range(8):                # the mask whose picture is the easiest to read
        grid.masked(mask)
        grid.format(mask)
        score = grid.penalty()
        if lowest is None or score < lowest:
            best, lowest = mask, score
        grid.masked(mask)                # taken off again
    grid.masked(best)
    grid.format(best)
    return ["".join("1" if module else "0" for module in row) for row in grid.dark]
