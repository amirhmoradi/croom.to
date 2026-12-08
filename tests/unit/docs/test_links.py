"""
Every relative link in the repository's Markdown leads somewhere: the file is there, and a `#anchor` names a heading of it.

Checked: every tracked `.md` file but the website's own (`site/`, and the export it publishes into `docs/`, listed in
`docs/.site-files`) and the plans under `docs/superpowers/plans/`, which quote the files they were written to produce, links and all,
relative to those files. Links to other sites are not followed. A heading's anchor is made as GitHub makes it.
"""

import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

import pytest

REPO = Path(__file__).resolve().parents[3]
FENCE = re.compile(r"^ *(```+|~~~+)[^\n]*\n.*?^ *\1 *$", re.S | re.M)
LINK = re.compile(r"\]\(\s*<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\s*\)")
HEADING = re.compile(r"^#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$", re.M)


def pages():
    listed = subprocess.run(["git", "-C", str(REPO), "ls-files", "*.md"], capture_output=True, text=True, check=True).stdout.splitlines()
    published = {line.strip() for line in (REPO / "docs" / ".site-files").read_text(encoding="utf-8").splitlines() if line.strip()}
    return [page for page in listed
            if not page.startswith(("site/", "docs/superpowers/plans/")) and "node_modules/" not in page
            and not (page.startswith("docs/") and page[len("docs/"):] in published)
            and (REPO / page).is_file()]


def without_code(text):
    """The text a reader's links are in: fenced blocks and inline code are shown as written, and link nowhere."""
    return re.sub(r"`[^`\n]*`", "", FENCE.sub("", text))


def anchor_of(heading):
    """A heading's anchor as GitHub makes it: its words in lower case, punctuation dropped, each space a hyphen."""
    heading = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", heading)            # a link in a heading counts by its words
    return re.sub(r"[^\w\- ]", "", heading.strip().lower()).replace(" ", "-")


def anchors(path):
    found, seen = set(), {}
    for heading in HEADING.findall(FENCE.sub("", path.read_text(encoding="utf-8"))):
        anchor = anchor_of(heading)
        seen[anchor] = seen.get(anchor, 0) + 1
        found.add(anchor if seen[anchor] == 1 else f"{anchor}-{seen[anchor] - 1}")     # a second heading of the same words gets -1
    return found


def dead_links(page):
    path = REPO / page
    dead = []
    for target in LINK.findall(without_code(path.read_text(encoding="utf-8"))):
        if re.match(r"[a-z][a-z0-9+.-]*:", target, flags=re.I):                         # https:, mailto: and the like
            continue
        file, _, anchor = target.partition("#")
        there = (path.parent / unquote(file)) if file else path
        if not there.exists():
            dead.append(f"{target}: no such file")
        elif anchor and there.suffix == ".md" and anchor.lower() not in anchors(there):
            dead.append(f"{target}: no such heading in {there.relative_to(REPO)}")
    return dead


def test_the_checker_reads_the_documents_a_person_reads():
    names = pages()
    for page in ("README.md", "CONTRIBUTING.md", "SECURITY.md", "AGENTS.md", "docs/reference.md", "docs/quick-start.md",
                 "deploy/dashboard/README.md", "deploy/dashboard/single-sign-on.md", "deploy/kubernetes/croom-dashboard/README.md",
                 "deploy/rooms/README.md", "deploy/meeting-notes-local/README.md", "android/door-sign/README.md", "docs/guides/confluence/README.md"):
        assert page in names, page
    assert not [page for page in names if page.startswith("site/")]


def test_an_anchor_is_made_as_github_makes_it():
    assert anchor_of("A room's first run") == "a-rooms-first-run"
    assert anchor_of("Wi-Fi, with the safety net") == "wi-fi-with-the-safety-net"
    assert anchor_of("Who is in a Google Meet call, from Google's API") == "who-is-in-a-google-meet-call-from-googles-api"
    assert anchor_of("4. What to add next") == "4-what-to-add-next"
    assert anchor_of("Quick start: one room") == "quick-start-one-room"


@pytest.mark.parametrize("page", pages())
def test_every_relative_link_and_anchor_leads_somewhere(page):
    assert dead_links(page) == []
