"""
The Google Meet guide builds to a multi-page PDF, is self-contained, and quotes
the real commands, names and paths.
"""

import re
import subprocess
import sys
from html import unescape
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
GUIDES = REPO / "docs" / "guides"
GUIDE = GUIDES / "croom-google-meet"

pytest.importorskip("playwright.sync_api")


def test_meet_guide_builds_to_a_multi_page_pdf(tmp_path):
    out = tmp_path / "guide.pdf"
    result = subprocess.run([sys.executable, str(GUIDE / "build.py"), str(out)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    data = out.read_bytes()
    assert data.startswith(b"%PDF")
    counts = [int(m) for m in re.findall(rb"/Count (\d+)", data)]
    assert counts and max(counts) >= 2, counts


def test_meet_guide_is_self_contained():
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    assert not re.search(r"""(src|href)=["']https?://""", html)
    assert "url(http" not in html and "@import" not in html
    assert "Croom" in html and "Crystal" not in html   # the guides carry the product's own name
    for asset in ("croom-logo-white.svg", "fonts/lexend-400.woff2", "fonts/lexend-600.woff2", "fonts/OFL.txt"):
        assert (GUIDE / asset).is_file(), asset


def test_meet_guide_quotes_the_real_commands_and_names():
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    for needle in ("room1@example.com", "Organizational units", "session control", "2-Step Verification",
                   "sudo systemctl stop croom", "--sign-in-meet -c /etc/croom/config.yaml", "DISPLAY=:0",
                   "sudo systemctl start croom", "croom --check-meet", "google_profile_dir",
                   "/var/lib/croom/meet-profile", "Join now", "Ask to join", "expired or was never done",
                   "You can't join this video call", "the user the service runs as", "raspi-config nonint do_vnc 0"):
        assert needle in html, needle


def test_meet_guide_uses_the_shared_renderer():
    assert "from render_guide import render" in (GUIDE / "build.py").read_text(encoding="utf-8")


def test_meet_guide_says_the_check_also_prints_the_devices_the_browser_sees():
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    assert "Devices the browser sees" in html
    assert "microphones, speakers and cameras" in html


def test_meet_guide_says_what_a_meet_call_offers_from_the_table_and_how_to_confirm_it_on_the_first_real_call():
    """One box: what a Meet call offers from the table (the shortcuts' four, the controls that press Meet's own buttons, and Leave), what Meet does not offer
    here, the words a refusal gets, the English labels the buttons are found by, the diagnostics for the first real call and the two-second wait for a label."""
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    text = " ".join(unescape(re.sub(r"<[^>]+>", "", html)).split())
    for needle in (
        "From the table a Meet call offers Mute, Turn camera off, Raise hand, Reactions and Captions; Layout (Auto, Tiled, Spotlight or Sidebar) and Hide self view; "
        "Participants, with Pin for each person; Chat, where the room reads the last 20 messages and can send one; and Leave",
        "it also has Host: Mute everyone and End call for everyone (each asks for a second tap), Meet's host switches, and on Participants Admit and Deny for "
        "someone asking to join, and Remove",
        "Meet has no recording, lock, Ask all to unmute or mute for one person here",
        "Meet's labels are not yet confirmed on a room",
        "Meet did not change the camera; try again",
        "Meet's chat box has the keyboard; close it on the TV first",
        "\"Turn off microphone\", \"Turn on camera\", \"Raise hand\" and \"Turn on captions\"",
        "a Meet whose labels differ hides the control instead of pressing the wrong thing",
        "The buttons are found by the labels the plan expects",
        "(the pre-join labels were seen on a Pi; the in-call ones are confirmed at the first real call with the diagnostics)",
        "http://<device>:8080/api/meeting/diagnostics",
        "lists every label the page draws, what the room made of them and what has the keyboard",
        "check that Mute and Turn camera off each change in Meet with one tap on the table",
        "The table waits two seconds for a button's label to change",
    ):
        assert needle in text, needle
    assert html.count('class="kicker">In the call<') == 1                                   # in its own box
    assert "Meet has no chat" not in text and "draws no Chat" not in text                     # the four-controls paragraph is gone
    assert "English labels Meet showed at the time of writing" not in text                    # the in-call labels were not seen: they are the plan's
