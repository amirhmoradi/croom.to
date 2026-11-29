"""
What the docs say of a room's own photographs on the door sign (spec 2026-11-29 door sign photos), held to the code: the limits from
the module's own constants, the routes from the service's own table, the words a person is told from where they are written, the
overlay's number from the sign's style sheet, and the page's place in the Settings menu. Change one and its sentence in the reference,
the guides or the spec is to change with it. The same sentence is in a guide's page and in its Markdown copy, and both are looked at.
"""

import re
from pathlib import Path

from croom.control.service import SIGN_BACKGROUNDS, ControlService
from croom.settings import sign_pictures as pictures

REPO = Path(__file__).resolve().parents[3]
GUIDES = REPO / "docs" / "guides"
STATIC = REPO / "src" / "croom" / "control" / "static"
SITE = REPO / "site" / "lib" / "guides"
LANGUAGES = ("ar", "de", "en", "es", "fa", "fr", "id", "ja", "nl", "pt", "zh")


def flat(path: Path) -> str:
    """A document as one line of words: the reference is wrapped, and a guide's page is HTML, whose tags are taken out."""
    text = path.read_text(encoding="utf-8")
    if path.suffix == ".html":
        text = re.sub(r"<[^>]+>", "", text).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    return " ".join(text.split())


REFERENCE = flat(REPO / "docs" / "reference.md")
SPEC = flat(REPO / "docs" / "superpowers" / "specs" / "2026-11-29-door-sign-photos-design.md")
README = flat(REPO / "README.md")
ROOM_GUIDE = flat(GUIDES / "croom-room-setup" / "index.html")
MANUALS = {name: (flat(GUIDES / name / "index.html"), flat(GUIDES / "confluence" / copy))
           for name, copy in (("croom-touch-pi-manual", "91-touch-pi-manual.md"), ("croom-tv-pi-manual", "92-tv-pi-manual.md"),
                              ("croom-door-sign-manual", "93-door-sign-manual.md"))}
SECTION = REFERENCE[REFERENCE.index("### Your own photographs on the door sign"):REFERENCE.index("### The door sign as the panel's device owner")]


def test_the_limits_the_docs_state_are_the_codes():
    megabytes, megapixels = pictures.MAX_PICTURE_BYTES // (1024 * 1024), pictures.MAX_PIXELS // 1_000_000
    assert (megabytes, megapixels, pictures.MAX_PICTURES, pictures.LONG_SIDE) == (20, 50, 12, 1920)
    assert (pictures.MIN_LONG, pictures.MIN_SHORT, int(pictures.CONVERT_SECONDS)) == (640, 360, 60)
    assert "a JPEG, a PNG or a WebP, 20 MB at most, of at least 640 by 360 pixels and at most 50 megapixels" in SECTION
    assert "written again as a JPEG of at most 1920 pixels on its longer side (a smaller one is not enlarged)" in SECTION
    assert "**Twelve pictures at most.** The thirteenth is refused until one is removed." in SECTION
    assert "and ends it after 60 seconds" in SECTION
    assert "20 MB a file, 50 megapixels, at least 640 by 360 pixels, 12 pictures" in SPEC
    assert "at most 1920 pixels on its longer side (never enlarged), a progressive JPEG at quality 85; the small one at most 480 pixels" in SPEC
    assert (pictures.QUALITY, pictures.SMALL_SIDE) == (85, 480)
    assert "ended after 60 seconds" in SPEC
    # the guides, and their copies
    assert "The room takes JPEG, PNG and WebP files of up to 20 MB each and keeps twelve pictures at most." in ROOM_GUIDE
    assert "made smaller to fit a sign (1920 pixels at most on the longer side) and turned upright" in ROOM_GUIDE
    for page in MANUALS["croom-touch-pi-manual"]:
        assert "JPEG, PNG or WebP by content, up to 20 MB each, twelve at most; the room keeps its own JPEG copy of each, 1920 pixels at most" in page
    for page in MANUALS["croom-tv-pi-manual"]:
        assert "List, add (a form upload, 20 MB at most) and remove the room's own photographs" in page
        assert "The room's own photographs for the door sign, twelve at most" in page
    for page in MANUALS["croom-door-sign-manual"]:
        assert "(behind the PIN; from a laptop or a phone), twelve at most" in page


def test_the_words_a_person_is_told_are_the_ones_the_docs_quote():
    assert pictures.UNREADABLE == "This file could not be read as a picture: it may be damaged"
    assert f'such a file is refused ("{pictures.UNREADABLE}")' in SECTION
    assert "20 MB" in pictures.TOO_LARGE and "12" in pictures.FULL
    assert "JPEG" in pictures.NOT_A_PICTURE and "PNG" in pictures.NOT_A_PICTURE and "WebP" in pictures.NOT_A_PICTURE
    assert "(an iPhone's HEIC and a GIF are named as such)" in SECTION and "HEIC" in pictures.HEIC and "GIF" in pictures.GIF
    assert "A moving WebP is refused." in SECTION and "moving" in pictures.MOVING
    page = (STATIC / "settings-pictures.js").read_text(encoding="utf-8")
    for words in ("Add pictures", "On the sign", "Tap again to remove", "up to 20 MB each", "keeps up to 12",
                  "Everyone who passes the door sees them"):
        assert words in page, words
    for words in ("**Add pictures**", "**Remove**", "**Your pictures**", "**Austin skyline**"):
        assert words in SECTION, words
    assert "Your pictures</p>" in (STATIC / "index.html").read_text(encoding="utf-8")
    assert "marked On the sign" in ROOM_GUIDE and "Tap Add pictures" in ROOM_GUIDE and "as Your pictures" in ROOM_GUIDE


def test_the_routes_the_docs_name_are_the_services_routes():
    routes = {(route.method, route.resource.canonical) for route in ControlService(config={"port": 0}).create_app().router.routes()}
    for method, path in (("GET", "/api/settings/sign-pictures"), ("POST", "/api/settings/sign-pictures"),
                         ("POST", "/api/settings/sign-pictures/{key}/remove"), ("GET", "/api/sign/pictures/{name}")):
        assert (method, path) in routes, (method, path)
    for said in ("`GET /api/settings/sign-pictures`", "`POST /api/settings/sign-pictures`", "`POST /api/settings/sign-pictures/{key}/remove`",
                 "`GET /api/sign/pictures/{key}.jpg` and `{key}-small.jpg`", "`/api/status` carries `sign_pictures`"):
        assert said in REFERENCE, said
    for said in ("`GET /api/settings/sign-pictures`", "`POST /api/settings/sign-pictures`", "`POST /api/settings/sign-pictures/<key>/remove`",
                 "`GET /api/sign/pictures/<key>.jpg`, `<key>-small.jpg`", "gains `sign_pictures`"):
        assert said in SPEC, said
    assert "multipart, field `file`, 20 MB at most; 201 with the picture, 200 when the room has that very file already" in REFERENCE
    assert "400 (not a picture the room takes), 413 (too large, by the stated length and by count), 409 (twelve already), 415 (not a form upload)" in REFERENCE
    for page in MANUALS["croom-tv-pi-manual"]:
        assert "GET /api/sign/pictures/{key}.jpg · {key}-small.jpg" in page and "Open" in page
        assert "GET, POST /api/settings/sign-pictures · POST /api/settings/sign-pictures/{key}/remove" in page
        assert "except key uploads and a door sign picture's upload (multipart)" in page
    for page in MANUALS["croom-touch-pi-manual"]:
        assert "/api/sign/pictures/{key}-small.jpg (the room's own pictures)" in page
        assert "A key file's upload and a door sign picture's, both from Settings, are the exceptions: they are forms." in page
    # the key's shape, as the docs give it
    assert pictures.KEY.fullmatch(pictures.key_of(b"x")) and len(pictures.key_of(b"x")) == len("own-") + 16
    assert "the setting then holds the picture's key (`own-` and 16 hex digits)" in REFERENCE
    assert "`own-<16 hex digits>.jpg` and a small `-small.jpg`" in REFERENCE


def test_the_folder_the_docs_name_is_where_a_room_keeps_them(tmp_path):
    from croom.core.config import Config

    config = Config.from_dict({"room": {"name": "Lab"}})
    config.data_dir = str(tmp_path)
    assert ControlService.from_config(config).config["sign_pictures_dir"] == str(tmp_path / "sign-pictures")
    assert "| `/var/lib/croom/sign-pictures/` | The room's own photographs for the door sign" in REFERENCE
    assert "in `sign-pictures/` under its data directory" in SECTION and "no root helper" in SECTION
    assert "`/var/lib/croom/sign-pictures/`, written by the room software as its own user (`croom`). The root helper has no part in it." in SPEC
    for name in ("croom-touch-pi-manual", "croom-door-sign-manual"):
        for page in MANUALS[name]:
            assert "/var/lib/croom/sign-pictures/" in page, name
    for page in MANUALS["croom-tv-pi-manual"]:
        assert "…/sign-pictures/" in page and "/var/lib/croom/sign-pictures/" in page


def test_the_overlay_the_docs_describe_is_the_style_sheets():
    sheet = (STATIC / "sign.css").read_text(encoding="utf-8")
    own = sheet[sheet.index("body[data-photo][data-own] .sign::after"):]
    assert "rgba(0, 22, 54, 0.62) 100%" in own[:own.index("}")]
    built_in = sheet[sheet.index("body[data-photo] .sign::after"):sheet.index("body[data-photo][data-own]")]
    assert "rgba(0, 22, 54, 0.55) 100%" in built_in
    assert "62 % navy at the right edge where they have 55 %" in SECTION
    assert "62 % navy at the right edge, where the built-in pictures have 55 %" in SPEC
    for page in MANUALS["croom-door-sign-manual"]:
        assert "62 % at the right edge, where the built-in photographs have 55 %" in page
    assert "body[data-photo][data-own] .sign::before { background-position: center; }" in sheet
    assert "cropped from its centre" in SECTION and "cropped from its centre" in ROOM_GUIDE


def test_the_page_is_in_the_settings_menu_where_the_docs_put_it():
    menu = re.findall(r'\{ key: "[a-z]+", label: "([^"]+)"', (STATIC / "settings.js").read_text(encoding="utf-8"))
    assert len(menu) == 13 and menu.index("Door sign pictures") == menu.index("Laptop switch") + 1 == menu.index("AI & dashboard") - 1
    rows = re.findall(r"^\| \*\*([^*]+)\*\* \|", (REPO / "docs" / "reference.md").read_text(encoding="utf-8").split("### The pages")[1].split("**Saving.**")[0], re.M)
    assert rows == menu                                                    # the reference's table of pages, in the menu's order
    assert "| **Door sign pictures** | The room's own photographs for the door sign: **Add pictures**" in REFERENCE
    assert "A page of its own in Settings**, the thirteenth" in SPEC
    assert "Door sign pictures holds photographs of your own for the door sign" in ROOM_GUIDE
    for name in ("croom-touch-pi-manual", "croom-tv-pi-manual"):
        for page in MANUALS[name]:
            assert "Door sign pictures" in page, name


def test_the_built_in_pictures_are_still_the_nine_the_docs_count():
    assert len(SIGN_BACKGROUNDS) == 9 and SIGN_BACKGROUNDS[0] == "skyline"
    assert "in place of the eight of Austin that come with Croom" in SECTION
    assert "Removing the picture that is on the sign puts the sign back to **Austin skyline**." in SECTION


def test_the_docs_say_what_was_run_and_what_was_not():
    """Nothing of this was tried on a Raspberry Pi, a wall panel or a phone, and every document that describes it says so."""
    assert "**Not yet tried:** on a Raspberry Pi (how long a Pi takes over a 50 megapixel picture is not known), on a wall panel, or from a phone's own browser." in SECTION
    assert "| Your own photographs on the door sign | Run against real picture files and in a desktop Chromium. Not yet on a Raspberry Pi, on a wall panel or from a phone's browser. |" in REFERENCE
    assert "Run against real files and a desktop Chromium, not on a Raspberry Pi, a wall panel or a phone" in REFERENCE      # the specs' table
    assert "not yet on a Raspberry Pi, a wall panel or a phone: how long a Pi takes to convert a 50 megapixel picture is not known" in REFERENCE
    assert "run with picture files in a desktop browser, not yet on a Raspberry Pi, a wall panel or from a phone" in README
    assert "not yet on a Raspberry Pi, a wall panel or from a phone" in ROOM_GUIDE
    for page in MANUALS["croom-door-sign-manual"]:
        assert "Not yet tried on a panel." in page
    assert "**Not tried on a Raspberry Pi, on a wall panel, or with a phone's own browser**" in SPEC
    assert "docs/superpowers/specs/2026-11-29-door-sign-photos-design.md" in REFERENCE
    assert "docs/superpowers/plans/2026-11-29-door-sign-photos.md" in REFERENCE


def test_what_is_not_built_is_said():
    for said in ("a slide show of several pictures", "pictures from a USB stick", "photographs on the TV's screensaver",
                 "sending pictures to many rooms from the dashboard"):
        assert said in SECTION, said
    for script in ("tv.js", "tv.css", "tv.html"):                           # the TV's screensaver shows no photograph, as the docs say
        assert "backgrounds/" not in (STATIC / script).read_text(encoding="utf-8") and "/api/sign/pictures" not in (STATIC / script).read_text(encoding="utf-8")


def test_the_website_names_the_rooms_own_pictures_in_every_language():
    """The door sign guide's list of what is chosen under Options has the room's own pictures in each of the eleven languages, with
    the page's own label, the three kinds of file, and what it has not been tried on."""
    for language in LANGUAGES:
        text = (SITE / f"{language}.ts").read_text(encoding="utf-8")
        lines = [line for line in text.split("\n") if "Your pictures" in line]
        assert len(lines) == 1, language
        line = lines[0]
        for said in ("Settings", "Door sign pictures", "PIN" if language not in ("nl", "fa") else "", "JPEG", "PNG", "WebP", "Raspberry Pi"):
            assert said in line, (language, said)
        assert any(twelve in line for twelve in ("twelve", "zwölf", "douze", "doce", "doze", "twaalf", "dua belas", "12", "十二", "اثنتا عشرة", "دوازده")), language
        before = text.split("\n")[text.split("\n").index(line) - 1]
        assert "Door sign background" in before, language                   # under the built-in backgrounds' line
