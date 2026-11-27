"""
The Google Calendar guide builds to a multi-page PDF, is self-contained, quotes
the real commands, and the setup guide points at it.
"""

import re
import subprocess
import sys
from html import unescape
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
GUIDES = REPO / "docs" / "guides"
GUIDE = GUIDES / "croom-google-calendar"

pytest.importorskip("playwright.sync_api")


def test_calendar_guide_builds_to_a_multi_page_pdf(tmp_path):
    out = tmp_path / "guide.pdf"
    result = subprocess.run([sys.executable, str(GUIDE / "build.py"), str(out)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    data = out.read_bytes()
    assert data.startswith(b"%PDF")
    counts = [int(m) for m in re.findall(rb"/Count (\d+)", data)]
    assert counts and max(counts) >= 3, counts


def test_calendar_guide_is_self_contained():
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    assert not re.search(r"""(src|href)=["']https?://""", html)
    assert "url(http" not in html and "@import" not in html
    assert "Croom" in html and "Crystal" not in html   # the guides carry the product's own name
    for asset in ("croom-logo-white.svg", "fonts/lexend-400.woff2", "fonts/lexend-600.woff2", "fonts/OFL.txt"):
        assert (GUIDE / asset).is_file(), asset


def test_calendar_guide_quotes_the_real_commands_and_names():
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    assert "--credentials" in html and "google-service-account.json" in html
    assert "croom --check-calendar -c /etc/croom/config.yaml" in html
    assert "google_calendar_id" in html and "Make changes to events" in html   # the rooms book themselves (spec 2026-10-25)
    assert "Share all information, and outsiders can change calendars" in html


def test_setup_guide_points_to_the_calendar_guide():
    html = (GUIDES / "croom-room-setup" / "index.html").read_text(encoding="utf-8")
    assert "Connect Croom rooms to Google Calendar" in html


def test_both_guides_share_one_renderer():
    for guide in ("croom-room-setup", "croom-google-calendar"):
        assert "from render_guide import render" in (GUIDES / guide / "build.py").read_text(encoding="utf-8")


def test_calendar_guide_covers_blocked_key_creation():
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    assert "Disable service account key creation" in html and "Organization policies" in html


def test_calendar_guide_says_which_parts_of_the_door_sign_turn_amber():
    """The door sign is a photograph with the status in a bar, a label and a ring: it is not the whole sign that turns amber."""
    html = (GUIDE / "index.html").read_text(encoding="utf-8")
    text = " ".join(unescape(re.sub(r"<[^>]+>", "", html)).split())
    assert "Ten minutes before the start the door sign's bar and label turn amber (the photograph stays as it is) and the room page shows Join now." in text
    assert "the sign turns amber" not in text
