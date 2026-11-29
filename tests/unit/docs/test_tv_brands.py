"""The TV brands the room controls are one table in the code (croom.tv.brands), and every place that names them to a person
follows it: the reference's table, the README, the room files, and the room page."""
import re
from pathlib import Path

from croom.tv.brands import BRANDS
from croom.tv.client import adapter_class

REPO = Path(__file__).resolve().parents[3]


def text(path: str) -> str:
    return " ".join((REPO / path).read_text(encoding="utf-8").split())


def test_the_reference_has_a_row_for_every_brand_and_for_no_other():
    reference = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
    section = reference[reference.index("## TV brands"):reference.index("## Run the dashboard")]
    rows = re.findall(r"^\| `(\w+)` \|", section, flags=re.MULTILINE)
    assert rows == list(BRANDS)
    assert "`brand` is `lg` (default), `samsung`, `sony`, `roku`, `firetv` or `androidtv`" in reference
    assert sorted(re.findall(r"`(\w+)`", "`lg` (default), `samsung`, `sony`, `roku`, `firetv` or `androidtv`")) == sorted(BRANDS)


def test_what_the_reference_says_each_tv_does_not_report_is_what_the_code_says():
    reference = text("docs/reference.md")
    for key, brand in BRANDS.items():
        row = re.search(rf"\| `{key}` \|[^|]*\|[^|]*\|[^|]*\|([^|]*)\|", reference).group(1)
        assert ("no pointer" in row.lower()) is (not brand.pointer), key
        silent = "the input on screen" in row.lower() or "and input" in row
        assert silent is (not brand.input_feedback or not brand.direct_inputs), key
    assert "A Fire TV or a Google TV cannot say which input it shows, so it is switched at every join." in reference
    assert [key for key, brand in BRANDS.items() if not brand.input_feedback] == ["firetv", "androidtv"]
    assert "An LG or a Samsung is woken with Wake-on-LAN, so it needs its MAC address." in reference
    assert [key for key, brand in BRANDS.items() if brand.wake_needs_mac] == ["lg", "samsung"]


def test_the_code_typed_at_the_table_is_documented_with_its_route_and_its_lengths():
    reference = text("docs/reference.md")
    assert "`POST /api/tv/pair/code` with `{\"code\": \"...\"}` hands it to the pairing" in reference
    assert "the status carries `pairing_code` (its `length` and its `kind`, `digits` or `hex`)" in reference
    shapes = {key: adapter_class(key).pairing_code for key in ("sony", "androidtv")}
    assert shapes == {"sony": {"length": 4, "kind": "digits"}, "androidtv": {"length": 6, "kind": "hex"}}
    assert "Type the four-digit code the TV shows" in reference and "Type the six-character code the TV shows" in reference
    for key in ("lg", "samsung", "firetv", "roku"):
        assert not hasattr(adapter_class(key) or object, "pairing_code"), key


def test_the_google_tv_library_is_a_dependency_and_the_reference_says_every_room_gets_it():
    """A Google TV is spoken to through androidtvremote2. It was an optional extra that no install brought, so a room could not
    control a Google TV: it is a dependency now, and no document may still say that a room does not have it."""
    import tomllib
    project = tomllib.loads((REPO / "pyproject.toml").read_text(encoding="utf-8"))["project"]
    assert "androidtvremote2>=0.3" in project["dependencies"]
    assert "googletv" not in project["optional-dependencies"]
    reference = text("docs/reference.md")
    assert "which is one of the room software's dependencies: the installer and an update install it." in reference
    assert "gets it with its next update (**Settings**, then **Software**)" in reference
    assert ("held to the library itself for its interface, the numbers of its keys and the certificate it makes; the protocol was "
            "not run against a TV.") in reference
    for path in ("docs/reference.md", "docs/guides/confluence/92-tv-pi-manual.md", "docs/guides/confluence/91-touch-pi-manual.md",
                 "docs/guides/croom-tv-pi-manual/index.html", "docs/guides/croom-touch-pi-manual/index.html", "README.md"):
        page = " ".join((REPO / path).read_text(encoding="utf-8").split())
        for gone in ("croom[googletv]", "optional library", "is an optional extra", "does not install yet", "does not add yet",
                     "installer does not install", "nor an update installs"):
            assert gone not in page, (path, gone)
    # What the room says when the library is missing after all is the adapter's own sentence, and the manual quotes its start
    from croom.tv import androidtv
    said = "The Google TV library is not installed on this device"
    assert said in Path(androidtv.__file__).read_text(encoding="utf-8")
    assert said in text("docs/guides/confluence/92-tv-pi-manual.md")


def test_the_readme_the_room_files_and_the_page_name_every_brand():
    names = [brand.name for brand in BRANDS.values()]
    readme = text("README.md")
    assert "LG, Samsung, Sony, Roku TV, Fire TV and Google TV sets, found and paired from the table" in readme
    assert "the room's TV (LG, Samsung, Sony, Roku TV, Fire TV or Google TV)" in text("deploy/rooms/README.md")
    # The page names no brand in its own words (the card has one line, so that the list under it keeps its rows on a small
    # screen): a TV that gives no name is called by its brand, from the script's table.
    assert "Find this room's TV on the network, then connect to it." in text("src/croom/control/static/index.html")
    for name in names:
        assert name in readme, name
    script = (REPO / "src/croom/control/static/remote.js").read_text(encoding="utf-8")
    listed = re.search(r"const TV_BRANDS = \{([^}]*)\}", script).group(1)
    assert sorted(re.findall(r"(\w+):", listed)) == sorted(BRANDS)
    for n in (1, 2, 3):
        assert "brand is lg (the default), samsung, sony, roku, firetv or androidtv." in text(f"deploy/rooms/room-{n}.yaml")


def test_the_reference_says_plainly_that_the_new_brands_were_never_run_on_a_real_tv():
    reference = text("docs/reference.md")
    assert "None of the four has been run against a real TV by this project." in reference
    assert "have not yet been tried on a real TV" in text("docs/guides/croom-room-setup/index.html")
    assert "Hisense TVs that run VIDAA, and Philips TVs that do not run Google TV" in reference
