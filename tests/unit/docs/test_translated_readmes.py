"""The README in ten more languages: a short version of the English one, each leading to the website in its own language.

Held here: every language of the website has one, the line of languages is the same in all of them with the page's own language in
bold, the links lead to that language's pages, the install command is the installer's own, and the limits the English README states
are not lost on the way (a Zoom or Meet call is still Zoom's or Google's, a call is yours only on a Jitsi Meet server of your own, Teams
is joined only through Azure Communication Services and never yet in a real meeting, Webex is not joined, plain HTTP, not verified on
real hardware by this project)."""
import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
LANGS = {"fr": "Français", "de": "Deutsch", "es": "Español", "pt": "Português", "nl": "Nederlands", "ja": "日本語", "zh": "简体中文",
         "ar": "العربية", "fa": "فارسی", "id": "Bahasa Indonesia"}
ENGLISH = (REPO / "README.md").read_text(encoding="utf-8")
INSTALL = "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash"


def links_line(bold):
    names = {"en": "English", **LANGS}
    files = {code: "README.md" if code == "en" else f"README.{code}.md" for code in names}
    return " · ".join(f"**{name}**" if code == bold else f"[{name}]({files[code]})" for code, name in names.items())


def test_the_website_has_these_languages_and_no_other():
    codes = re.search(r"LANG_CODES = \[([^\]]*)\]", (REPO / "site/lib/site-meta.ts").read_text(encoding="utf-8")).group(1)
    assert sorted(re.findall(r'"(\w+)"', codes)) == sorted(["en", *LANGS])
    assert sorted(p.name for p in REPO.glob("README.*.md")) == sorted(f"README.{code}.md" for code in LANGS)


def test_the_english_readme_leads_to_every_language_and_to_the_pages_that_carry_the_argument():
    assert ENGLISH.splitlines()[2] == links_line("en")
    for page in ("cost", "sovereignty", "compare"):
        assert f"](https://croom.to/en/{page})" in ENGLISH, page
    # What stays yours is said with its limit: a Zoom or Meet call is theirs, and a call on a Jitsi Meet server of your own is yours,
    # which is tested against a stand-in and a server in containers and has not run in a real room
    assert "A Zoom or Google Meet call still runs on their servers." in ENGLISH
    assert "A call on a Jitsi Meet server of your own runs on yours: that join is tested against a stand-in and a self-hosted server in containers, not yet in a real room." in ENGLISH


@pytest.mark.parametrize("code", sorted(LANGS))
def test_a_translated_readme_leads_to_its_own_languages_pages_and_keeps_the_limits(code):
    text = (REPO / f"README.{code}.md").read_text(encoding="utf-8")
    lines = text.splitlines()
    assert lines[0] == "# Croom" and lines[2] == links_line(code)
    for page in ("", "/cost", "/sovereignty", "/compare", "/guides"):
        assert f"https://croom.to/{code}{page})" in text, page
    assert "croom.to/en" not in text                                              # no link left on the English site
    assert INSTALL in text and "sudo reboot" in text and INSTALL in ENGLISH
    # Names stay as they are in every language; what each language writes its own way (4 GB or 4 Go, PIN or pincode) is not held
    for kept in ("Zoom", "Google Meet", "Microsoft Teams", "Webex", "HTTP", "Raspberry Pi 4", "Raspberry Pi OS", "AGPL-3.0", "Settings",
                 "Get started", "](README.md)", "](docs/quick-start.md)", "](docs/reference.md)", "](LICENSE)"):
        assert kept in text, kept
    # Jitsi Meet on a server the room names is said twice, each time with how far it is verified: where the call runs, and what a
    # room joins, with the way to set it up
    assert text.count("Jitsi Meet") >= 2 and "](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)" in text
    # Teams through Azure Communication Services, with the way to set it up (spec 2026-11-29 Teams)
    assert "Azure Communication Services" in text and "](docs/reference.md#join-microsoft-teams-through-azure-communication-services)" in text
    assert re.search(r"Apache[^\n]{0,12}2\.0\]\(LICENSE\)", text)
    for picture in re.findall(r"\]\((deploy/zoom-marketplace/[\w.-]+)\)", text):
        assert (REPO / picture).is_file(), picture
    assert len(re.findall(r"\]\(deploy/zoom-marketplace/", text)) == 4
    # A translation, and a short one: not the English page, and not longer than it
    assert "Why it exists" not in text and len(text.splitlines()) < len(ENGLISH.splitlines())
    assert "!" not in re.sub(r"!\[", "[", text) and "—" not in text
