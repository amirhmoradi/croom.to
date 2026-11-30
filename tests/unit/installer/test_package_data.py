"""
What a room has after `pip install`: every file the room software reads that is not Python.

A room device installs the agent with pip, not from a checkout (`installer/install.sh`), so a page, a script, a picture or a
model that `pyproject.toml`'s package data does not name is simply not there on a room, while every test that runs from the
sources finds it. The Teams meeting page was missing that way from #66 until this test was written.
"""

import fnmatch
import tomllib
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[3]
PACKAGE = ROOT / "src" / "croom"
# The first prototype's folders, which nothing uses (AGENTS.md): what they hold is not the room's.
UNUSED = {"ai", "security", "provisioning", "monitoring", "installer", "integrations", "ui"}


def patterns():
    with open(ROOT / "pyproject.toml", "rb") as f:
        return tomllib.load(f)["tool"]["setuptools"]["package-data"]["croom"]


def named(path: PurePosixPath, pattern: str) -> bool:
    """Whether setuptools' pattern takes this file: part by part, since its `*` does not reach into a folder."""
    parts, wanted = path.parts, PurePosixPath(pattern).parts
    return len(parts) == len(wanted) and all(fnmatch.fnmatchcase(part, want) for part, want in zip(parts, wanted))


def data_files():
    for path in sorted(PACKAGE.rglob("*")):
        inside = PurePosixPath(path.relative_to(PACKAGE).as_posix())
        if not path.is_file() or path.suffix in (".py", ".pyc") or "__pycache__" in inside.parts or inside.parts[0] in UNUSED:
            continue
        yield inside


def test_every_file_the_room_software_reads_is_in_the_installed_package():
    known = patterns()
    files = list(data_files())
    assert len(files) > 40, "few files found: the search is looking at the wrong folder"
    missing = [str(path) for path in files if not any(named(path, pattern) for pattern in known)]
    assert missing == [], f"not named in pyproject.toml's package data, so a room installed with pip does not have them: {missing}"


def test_the_meeting_pages_of_every_platform_are_in_the_installed_package():
    known = patterns()
    for folder in ("zoom_sdk_page", "jitsi_page", "teams_page"):
        assert (PACKAGE / "meeting" / "providers" / folder / "meeting.html").is_file(), folder
        assert f"meeting/providers/{folder}/*" in known, folder


def test_a_pattern_does_not_reach_into_a_folder():
    assert named(PurePosixPath("control/static/app.js"), "control/static/*")
    assert not named(PurePosixPath("control/static/fonts/a.woff2"), "control/static/*")
    assert not named(PurePosixPath("other/control/static/app.js"), "control/static/*")
