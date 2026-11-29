"""The people and projects Croom stands on are thanked in one file, ACKNOWLEDGEMENTS.md, at the repository's root.

Held here: the file is there and thanks each by name, with links that lead somewhere; the README, CONTRIBUTING.md and the reference
point at it and name nobody themselves; and the website names no contributor at all: its footer has one small link to the file, in
each of its languages. The legal notices (LICENSE, NOTICE, copyright lines) are not credits and are not this test's business."""
import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
THANKS = REPO / "ACKNOWLEDGEMENTS.md"
SITE = REPO / "site"
LANGS = ("en", "fr", "de", "es", "pt", "nl", "ja", "zh", "ar", "fa", "id")
# Who the file thanks by name. None of these is written on the website or on the repository's other front pages.
NAMED = ("PiMeet", "Peter Mansour", "pmansour", "ben-abeo", "MacFadyen", "Tiphonet", "Raphitpt", "Matt Hanley", "Inflection-Space-Systems")


def read(path):
    return (REPO / path).read_text(encoding="utf-8")


def test_the_file_thanks_each_by_name_and_its_links_lead_somewhere():
    text = THANKS.read_text(encoding="utf-8")
    assert text.startswith("# Thanks and acknowledgements\n")
    assert "**Thank you, Ben.**" in text and "[ben-abeo/croom.to](https://github.com/ben-abeo/croom.to)" in text   # the fork, by name, once
    assert text.count("https://github.com/ben-abeo/croom.to") == 1
    assert "**[PiMeet](https://github.com/pmansour/pimeet)** by Peter Mansour" in text
    assert "**John MacFadyen** ([johnmacfadyen](https://github.com/johnmacfadyen))" in text
    assert "**Raphaël Tiphonet** ([Raphitpt](https://github.com/Raphitpt))" in text
    assert "**[Inflection-Space-Systems/croom.to](https://github.com/Inflection-Space-Systems/croom.to)** by Matt Hanley" in text
    for credit in ("[Lucide](https://lucide.dev)", "[Lexend](https://www.lexend.com)", "[Cachety](https://github.com/cachety/cachety)"):
        assert credit in text, credit
    for target in ("docs/superpowers", "docs/reference.md#read-a-microsoft-365-room-calendar",
                   "docs/superpowers/research/2026-11-29-teams-join-findings.md", "src/croom/control/static/backgrounds/CREDITS.md"):
        assert f"]({target})" in text, target                       # written from the repository's root, where the file is
        assert (REPO / target.split("#")[0]).exists(), target


def test_the_readme_points_at_the_file_and_names_nobody():
    front = read("README.md")
    assert "· [Acknowledgements](ACKNOWLEDGEMENTS.md) ·" in front.splitlines()[11]          # the line of links under the badges
    section = front[front.index("## Acknowledgements\n"):front.index("## License\n")]
    assert "[ACKNOWLEDGEMENTS.md](ACKNOWLEDGEMENTS.md)" in section
    assert len([line for line in section.splitlines()[1:] if line.strip()]) <= 2           # a pointer, not a second copy
    assert "#thanks-and-acknowledgements" not in front and "## Thanks and acknowledgements" not in front
    for name in (*NAMED, "Thank you, Ben"):
        assert name not in front, name
    assert not re.search(r"\b(started|launched|founded) by\b", front, flags=re.I)


@pytest.mark.parametrize("page", ["CONTRIBUTING.md", "SECURITY.md", "docs/quick-start.md", "docs/reference.md",
                                  *(f"README.{code}.md" for code in LANGS[1:])])
def test_the_other_front_pages_name_nobody_either(page):
    text = read(page)
    if page == "docs/reference.md":
        # Its index of design specs says whose design one of them is, in the row that links the spec: design history, kept as written.
        rows = [line for line in text.splitlines() if "Matt Hanley" in line or "Inflection-Space-Systems" in line]
        assert len(rows) == 1 and "](../docs/superpowers/specs/2026-11-29-dashboard-device-authentication-design.md)" in rows[0]
        text = text.replace(rows[0], "")
    for name in NAMED:
        assert name not in text, name
    assert not re.search(r"\bBen\b", text)                          # not even as the example of someone who books a meeting
    assert "#thanks-and-acknowledgements" not in text


def test_contributing_and_the_reference_point_at_the_file():
    assert "are thanked in\n[ACKNOWLEDGEMENTS.md](ACKNOWLEDGEMENTS.md)." in read("CONTRIBUTING.md")
    reference = read("docs/reference.md")
    assert "| Run in real conference rooms, in the fork this work came from. | [Acknowledgements](../ACKNOWLEDGEMENTS.md) |" in reference
    assert 'room then shows "Alex" for every meeting Alex books and finds no Zoom or Meet link to join.' in reference


def test_the_websites_footer_links_to_the_file_in_every_language():
    brand = (SITE / "lib" / "brand.ts").read_text(encoding="utf-8")
    assert 'export const REPO_URL = "https://github.com/amirhmoradi/croom.to";' in brand
    assert "export const ACKNOWLEDGEMENTS_URL = `${REPO_URL}/blob/main/ACKNOWLEDGEMENTS.md`;" in brand
    footer = (SITE / "components" / "Footer.tsx").read_text(encoding="utf-8")
    assert re.search(r"<a href=\{ACKNOWLEDGEMENTS_URL\}[^>]*>\s*\{f\.acknowledgements\}\s*</a>", footer)
    labels = {"en": "Acknowledgements", "fr": "Remerciements", "de": "Danksagungen", "es": "Agradecimientos", "pt": "Agradecimentos",
              "nl": "Dankbetuigingen", "ja": "謝辞", "zh": "致谢", "ar": "شكر وتقدير", "fa": "سپاسگزاری", "id": "Ucapan terima kasih"}
    assert sorted(labels) == sorted(LANGS) == sorted(p.name for p in (SITE / "lib" / "locales").iterdir())
    for code, label in labels.items():
        copy = (SITE / "lib" / "locales" / code / "site.ts").read_text(encoding="utf-8")
        assert f'    acknowledgements: "{label}",\n' in copy, code
        for gone in ("startedBy:", "builtOn:", "roomSoftware:"):    # the footer's lines for who started it and what it grew from
            assert gone not in copy, (code, gone)


def test_the_website_names_no_contributor():
    """Not in its words, its components or the scripts that write its structured data and llms.txt: who builds Croom is said there,
    and everyone else is thanked in the repository."""
    files = [path for folder in ("lib", "components", "scripts") for path in sorted((SITE / folder).rglob("*")) if path.is_file()]
    assert len(files) > 100
    named = re.compile("|".join(re.escape(name) for name in NAMED), flags=re.I)
    assert [str(path.relative_to(REPO)) for path in files if named.search(path.read_text(encoding="utf-8", errors="replace"))] == []
    seo = (SITE / "scripts" / "seo.ts").read_text(encoding="utf-8")
    assert "isBasedOn" not in seo and "Built in France by ${AUTHOR.name} (${AUTHOR.url})." in seo
    english = (SITE / "lib" / "locales" / "en" / "site.ts").read_text(encoding="utf-8")
    for said in ('originTitle: "Built in France, in the open"', 'originBy: "Built by"', 'builtBy: "Built in France by"', 'title: "Who builds it"',
                 "It stands on the work of others, who are thanked in the repository."):
        assert said in english, said
    assert not re.search(r"\b(started|launched|founded)\b[^\"\n]{0,20}\bby\b", english, flags=re.I)
