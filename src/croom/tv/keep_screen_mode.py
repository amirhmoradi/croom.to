"""
Keep the TV at the picture kanshi's profile names (1920x1080 at 60 Hz, scale 1: installer/install.sh, set_screen_mode). labwc's
autostart runs `python -m croom.tv.keep_screen_mode`. A TV switched off and on again comes back at the mode it prefers (the Samsungs:
4K at 30 Hz, where everything is drawn tiny), and kanshi 1.5.1 does not put its profile back: the profile "still matches" the screen, so
it takes it as applied (Ben, 2026-12-07). kanshi applies its profile again when it is sent SIGHUP, so this looks at the screen every few
seconds and sends that when the picture is another one.

The screen is read from wlr-randr's answer, output by output (its print_state): an output's name at the start of a line, then
"Enabled: yes" or "no", "Modes:" with one line per mode, the current one marked "(current)" or "(preferred, current)", and, for an
enabled output, "Scale: 1.000000". An output that is not enabled, an enabled one that lists no modes (a headless or virtual one) and no
output at all are nothing to put right. A refresh rate counts as 60 Hz within 50 mHz of it, the tolerance kanshi itself chooses a
mode by (match_refresh), so 59.999001 Hz is right and 59.940000 Hz is not.

A screen kanshi cannot give that picture (one with no 1920x1080 mode at 60 Hz: kanshi says "doesn't support mode" and changes
nothing) would be signalled for ever: after a few signals in a row that left the same answer, this says so once on stderr, stops
signalling and looks once a minute, until the picture is right or the screen changes.
"""

import os
import re
import subprocess
import sys
import time
from dataclasses import dataclass
from typing import Callable, Optional

EVERY_S = 5.0        # how often the screen is looked at
PATIENT_S = 60.0     # how often once signalling kanshi has not helped
TRIES = 3            # signals in a row that left the same answer, before it stops signalling
# ponytail: the picture is named here and in the installer's kanshi profile; read it from the profile if rooms come to differ
WIDTH, HEIGHT, REFRESH_MHZ, SCALE = 1920, 1080, 60_000, 1.0
REFRESH_TOLERANCE_MHZ = 50     # kanshi's match_refresh: a mode within 50 mHz of the one named is that mode

# "    3840x2160 px, 30.000000 Hz (preferred, current)": the refresh is left out for a mode that has none
MODE_LINE = re.compile(r"^\s+(\d+)x(\d+) px(?:, ([0-9.]+) Hz)?(?: \(([^)]*)\))?\s*$")


@dataclass
class Output:
    """One output as wlr-randr describes it."""

    name: str
    enabled: bool = False
    lists_modes: bool = False
    mode: Optional[tuple[int, int, int]] = None      # the current one: width, height, refresh in mHz (0 when it has none)
    scale: Optional[float] = None


def read_outputs(randr: str) -> list[Output]:
    """The outputs in wlr-randr's answer."""
    outputs: list[Output] = []
    for line in randr.splitlines():
        if not line.strip():
            continue
        if not line[0].isspace():
            outputs.append(Output(name=line.split(" ", 1)[0]))
            continue
        if not outputs:
            continue
        output, text = outputs[-1], line.strip()
        if text.startswith("Enabled:"):
            output.enabled = text.partition(":")[2].strip() == "yes"
        elif text == "Modes:":
            output.lists_modes = True
        elif text.startswith("Scale:"):
            try:
                output.scale = float(text.partition(":")[2])
            except ValueError:
                pass
        elif (mode := MODE_LINE.match(line)) and "current" in [flag.strip() for flag in (mode.group(4) or "").split(",")]:
            width, height, hz = mode.group(1, 2, 3)
            output.mode = (int(width), int(height), round(float(hz) * 1000) if hz else 0)
    return outputs


def is_right(output: Output) -> bool:
    """Whether this output shows the picture the room wants, or is nothing to put right."""
    if not output.enabled or not output.lists_modes:
        return True
    if output.mode is None:
        return False
    width, height, refresh = output.mode
    return ((width, height) == (WIDTH, HEIGHT) and abs(refresh - REFRESH_MHZ) < REFRESH_TOLERANCE_MHZ
            and (output.scale is None or abs(output.scale - SCALE) < 0.001))


def is_wanted(randr: str) -> bool:
    """Whether wlr-randr's answer shows the picture the room wants on every enabled output. No screen at all (the TV off) is nothing
    to put right."""
    return all(is_right(output) for output in read_outputs(randr))


def _say(words: str) -> None:
    print(words, file=sys.stderr, flush=True)


def watch(run: Callable = subprocess.run, sleep: Callable[[float], None] = time.sleep, say: Callable[[str], None] = _say,
          looks: Optional[int] = None) -> int:
    """Look at the screen, and have kanshi put its profile back when the picture is another one. Returns only when wlr-randr cannot be
    run (or after `looks` looks, for the tests)."""
    wait, tries, signalled_for, told = EVERY_S, 0, None, set()
    looked = 0
    while looks is None or looked < looks:
        looked += 1
        sleep(wait)
        try:
            answer = run(["wlr-randr"], capture_output=True, text=True, timeout=10)
        except subprocess.TimeoutExpired:
            continue
        except OSError as e:
            say(f"The TV's picture is not kept: wlr-randr could not be run ({e}). It comes with the wlr-randr package.")
            return 1
        randr = answer.stdout if answer.returncode == 0 else ""     # no desktop to ask (yet) is nothing to put right
        if is_wanted(randr):
            wait, tries, signalled_for = EVERY_S, 0, None
            continue
        if randr != signalled_for:                                    # the screen changed: signalling may help again
            wait, tries, signalled_for = EVERY_S, 0, randr
        if tries >= TRIES:
            continue
        try:
            # The room user's own kanshi, by its exact name: nobody else's process is signalled
            run(["pkill", "-HUP", "-u", str(os.getuid()), "-x", "kanshi"], capture_output=True, timeout=10)
        except (OSError, subprocess.SubprocessError) as e:
            if "pkill" not in told:
                told.add("pkill")
                say(f"kanshi could not be told to put the TV's picture back: {e}")
        tries += 1
        if tries == TRIES:
            say(f"The TV's picture is still not {WIDTH}x{HEIGHT} at 60 Hz after kanshi was told {TRIES} times (a screen without that "
                f"mode cannot have it): it is looked at once a minute now, and kanshi told again when the screen changes")
            wait = PATIENT_S
    return 0


def main() -> int:
    return watch()


if __name__ == "__main__":
    sys.exit(main())
