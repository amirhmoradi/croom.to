"""The watch that has kanshi put the TV's picture back (croom.tv.keep_screen_mode).

The answers below are shaped as wlr-randr prints them (print_state in its main.c): an output's name and description, then two-space
indented fields, the modes four spaces in, the current mode marked "(current)", or "(preferred, current)" when the TV prefers it too.
No test runs the real wlr-randr or pkill: the commands are stand-ins that say what they were asked.
"""

import os
import subprocess

import pytest

from croom.tv import keep_screen_mode
from croom.tv.keep_screen_mode import is_wanted, read_outputs, watch

SAMSUNG_4K = """HDMI-A-1 "Samsung Electric Company S90H 0x01000E00 (HDMI-A-1)"
  Make: Samsung Electric Company
  Model: S90H
  Serial: 0x01000E00
  Physical size: 1210x680 mm
  Enabled: yes
  Modes:
    3840x2160 px, 30.000000 Hz{four_k}
    3840x2160 px, 60.000000 Hz
    1920x1080 px, 60.000000 Hz{hd}
    1920x1080 px, 59.940060 Hz
    1280x720 px, 60.000000 Hz
  Position: 0,0
  Transform: normal
  Scale: {scale}
  Adaptive Sync: disabled
"""
BACK_AT_4K = SAMSUNG_4K.format(four_k=" (preferred, current)", hd="", scale="2.000000")
AT_1080P = SAMSUNG_4K.format(four_k=" (preferred)", hd=" (current)", scale="1.000000")

HD_TV = """HDMI-A-1 "LG Electronics LG TV SSCR2 0x01010101 (HDMI-A-1)"
  Make: LG Electronics
  Model: LG TV SSCR2
  Serial: 0x01010101
  Enabled: yes
  Modes:
    1920x1080 px, {hz} Hz (preferred, current)
    1280x720 px, 60.000000 Hz
  Position: 0,0
  Transform: normal
  Scale: {scale}
"""

SECOND = """HDMI-A-2 "Dell Inc. DELL P2419H 7DXXXX2 (HDMI-A-2)"
  Enabled: yes
  Modes:
    1920x1080 px, 60.000000 Hz (preferred)
    1280x1024 px, 75.024002 Hz (current)
  Position: 1920,0
  Transform: normal
  Scale: 1.000000
"""

OFF = """HDMI-A-2 "Dell Inc. DELL P2419H 7DXXXX2 (HDMI-A-2)"
  Enabled: no
  Modes:
    1920x1080 px, 60.000000 Hz (preferred)
    1280x1024 px, 75.024002 Hz
"""

HEADLESS = """HEADLESS-1 "Headless output 1"
  Enabled: yes
  Position: 0,0
  Transform: normal
  Scale: 1.000000
"""


def test_a_4k_tv_back_at_the_mode_it_prefers_is_put_right():
    assert not is_wanted(BACK_AT_4K)
    assert read_outputs(BACK_AT_4K)[0].mode == (3840, 2160, 30000)


def test_a_4k_tv_at_1080p_60_is_right():
    assert is_wanted(AT_1080P)


def test_a_1080p_tv_at_the_mode_it_prefers_is_right():
    """wlr-randr marks it "(preferred, current)": the fork's first version looked for "(current)" alone and signalled it for ever."""
    assert is_wanted(HD_TV.format(hz="60.000000", scale="1.000000"))


@pytest.mark.parametrize("hz", ["59.999001", "60.000999", "60.001000", "60.049000"])
def test_a_refresh_within_kanshis_50_millihertz_of_60_is_60(hz):
    assert is_wanted(HD_TV.format(hz=hz, scale="1.000000"))


@pytest.mark.parametrize("hz", ["59.940060", "59.950001", "60.050999", "50.000000", "30.000000"])
def test_another_refresh_is_another_picture(hz):
    assert not is_wanted(HD_TV.format(hz=hz, scale="1.000000"))


def test_a_scale_other_than_1_is_another_picture():
    assert not is_wanted(HD_TV.format(hz="60.000000", scale="1.250000"))
    assert not is_wanted(SAMSUNG_4K.format(four_k=" (preferred)", hd=" (current)", scale="2.000000"))


def test_every_enabled_output_is_judged():
    assert is_wanted(AT_1080P + SECOND.replace(" (preferred)", " (preferred, current)").replace(" (current)", ""))
    assert not is_wanted(AT_1080P + SECOND)                 # the second screen is at 1280x1024
    assert not is_wanted(SECOND + AT_1080P)
    assert [output.name for output in read_outputs(AT_1080P + SECOND)] == ["HDMI-A-1", "HDMI-A-2"]


def test_an_output_that_is_not_enabled_is_nothing_to_put_right():
    assert is_wanted(OFF)
    assert is_wanted(AT_1080P + OFF)
    assert not is_wanted(BACK_AT_4K + OFF)


def test_no_output_at_all_is_nothing_to_put_right():
    """The TV off and gone from the desktop, or no desktop to ask."""
    assert is_wanted("")
    assert read_outputs("") == []


def test_an_output_with_no_modes_is_nothing_to_put_right():
    """A headless or virtual output lists no modes: kanshi cannot give it one, and it is not signalled for ever."""
    assert is_wanted(HEADLESS)
    assert not read_outputs(HEADLESS)[0].lists_modes


def test_an_enabled_output_with_modes_and_none_current_is_put_right():
    assert not is_wanted(AT_1080P.replace(" (current)", ""))


# --- The watch ---------------------------------------------------------------------------------------------------------------------

PKILL = ["pkill", "-HUP", "-u", str(os.getuid()), "-x", "kanshi"]


class Desktop:
    """Stand-ins for wlr-randr and pkill, and a clock that is only written down."""

    def __init__(self, answers, pkill=None):
        self.answers = list(answers)
        self.pkill = pkill
        self.asked, self.waits, self.said = [], [], []

    def run(self, command, **kwargs):
        self.asked.append(command)
        if command == ["wlr-randr"]:
            answer = self.answers.pop(0) if len(self.answers) > 1 else self.answers[0]
            if isinstance(answer, BaseException):
                raise answer
            return subprocess.CompletedProcess(command, 0, stdout=answer, stderr="")
        assert command == PKILL, command                     # nothing else is ever run
        if self.pkill is not None:
            raise self.pkill
        return subprocess.CompletedProcess(command, 1)       # pkill found no kanshi: said by its status, which is not an error here

    def signals(self):
        return sum(command == PKILL for command in self.asked)

    def watch(self, looks):
        return watch(run=self.run, sleep=self.waits.append, say=self.said.append, looks=looks)


def test_kanshi_is_told_when_the_picture_is_another_one_and_not_when_it_is_right():
    desktop = Desktop([AT_1080P, BACK_AT_4K, AT_1080P, AT_1080P])
    assert desktop.watch(looks=4) == 0
    assert desktop.asked == [["wlr-randr"], ["wlr-randr"], PKILL, ["wlr-randr"], ["wlr-randr"]]
    assert desktop.waits == [5.0] * 4 and desktop.said == []


def test_signalling_that_does_not_help_stops_and_the_screen_is_looked_at_once_a_minute():
    desktop = Desktop([BACK_AT_4K])                          # a TV kanshi cannot give 1920x1080 at 60 Hz
    desktop.watch(looks=10)
    assert desktop.signals() == keep_screen_mode.TRIES == 3
    assert desktop.waits == [5.0, 5.0, 5.0] + [60.0] * 7
    assert len(desktop.said) == 1 and "once a minute" in desktop.said[0]


def test_the_picture_put_right_or_the_screen_changed_brings_back_the_short_wait():
    desktop = Desktop([BACK_AT_4K] * 4 + [AT_1080P, BACK_AT_4K, BACK_AT_4K])
    desktop.watch(looks=7)
    assert desktop.waits == [5.0, 5.0, 5.0, 60.0, 60.0, 5.0, 5.0]
    assert desktop.signals() == 3 + 2                        # the TV switched off and on again is put right again

    other = BACK_AT_4K.replace("HDMI-A-1", "HDMI-A-2")       # another screen plugged in, still wrong
    desktop = Desktop([BACK_AT_4K] * 4 + [other, other])
    desktop.watch(looks=6)
    assert desktop.waits == [5.0, 5.0, 5.0, 60.0, 60.0, 5.0]
    assert desktop.signals() == 3 + 2


def test_a_missing_wlr_randr_is_said_and_the_watch_ends_without_raising():
    desktop = Desktop([FileNotFoundError(2, "No such file or directory", "wlr-randr")])
    assert desktop.watch(looks=5) == 1
    assert desktop.signals() == 0
    assert len(desktop.said) == 1 and "wlr-randr" in desktop.said[0]


def test_a_missing_pkill_is_said_once_and_the_watch_goes_on():
    desktop = Desktop([BACK_AT_4K, AT_1080P, BACK_AT_4K], pkill=FileNotFoundError(2, "No such file or directory", "pkill"))
    assert desktop.watch(looks=3) == 0
    assert desktop.signals() == 2
    assert len(desktop.said) == 1 and "kanshi could not be told" in desktop.said[0]


def test_wlr_randr_that_hangs_or_fails_is_nothing_to_put_right():
    desktop = Desktop([subprocess.TimeoutExpired(["wlr-randr"], 10), AT_1080P])
    assert desktop.watch(looks=2) == 0 and desktop.signals() == 0

    class Failing(Desktop):
        def run(self, command, **kwargs):
            self.asked.append(command)
            return subprocess.CompletedProcess(command, 1, stdout=BACK_AT_4K, stderr="failed to connect to display")

    desktop = Failing([])
    assert desktop.watch(looks=2) == 0 and desktop.signals() == 0
