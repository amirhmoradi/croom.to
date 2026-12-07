"""
Keep the TV at the picture kanshi's profile names (1920x1080 at 60 Hz, scale 1: installer/install.sh, set_screen_mode). labwc's
autostart runs `python -m croom.tv.keep_screen_mode`. A TV switched off and on again comes back at the mode it prefers (the Samsungs:
4K at 30 Hz, where everything is drawn tiny), and kanshi 1.5.1 does not put its profile back: the profile "still matches" the screen, so
it takes it as applied (seen on pitv-2, 2026-12-07). kanshi applies its profile again when it is sent SIGHUP, so this looks at the
screen every few seconds and sends that when the picture is another one.
"""

import subprocess
import sys
import time

EVERY_S = 5.0
# ponytail: the picture is named here and in the installer's kanshi profile; read it from the profile if rooms come to differ
WANTED = ("1920x1080 px, 60.000000 Hz (current)", "Scale: 1.000000")


def is_wanted(randr: str) -> bool:
    """Whether wlr-randr's answer shows the picture the room wants. No screen at all (the TV off) is nothing to put right."""
    return not randr.strip() or all(words in randr for words in WANTED)


def main() -> int:
    while True:
        time.sleep(EVERY_S)
        try:
            randr = subprocess.run(["wlr-randr"], capture_output=True, text=True, timeout=10).stdout
        except FileNotFoundError:
            print("The TV's picture is not kept: wlr-randr is not installed", file=sys.stderr)
            return 1
        except subprocess.TimeoutExpired:
            continue
        if not is_wanted(randr):
            subprocess.run(["pkill", "-HUP", "-x", "kanshi"])


if __name__ == "__main__":
    sys.exit(main())
