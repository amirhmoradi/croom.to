"""The watch that has kanshi put the TV's picture back (croom.tv.keep_screen_mode)."""

from croom.tv.keep_screen_mode import is_wanted

RANDR = """HDMI-A-1 "Samsung Electric Company S90H 0x01000E00 (HDMI-A-1)"
  Enabled: yes
  Modes:
    4096x2160 px, 30.000000 Hz{four_k}
    1920x1080 px, 60.000000 Hz{hd}
  Position: 0,0
  Transform: normal
  Scale: {scale}
"""


def test_only_1080p_60_at_scale_1_is_the_picture_the_room_wants():
    assert is_wanted(RANDR.format(four_k="", hd=" (current)", scale="1.000000"))
    assert not is_wanted(RANDR.format(four_k=" (current)", hd="", scale="1.000000"))     # the TV came back at the mode it prefers
    assert not is_wanted(RANDR.format(four_k="", hd=" (current)", scale="1.250000"))
    assert is_wanted("")                                                                # the TV is off: nothing to put right
