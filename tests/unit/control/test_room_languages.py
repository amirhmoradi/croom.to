"""
The room's screens in the room's language (spec 2026-11-29 room screens languages), without a browser: the catalogs against the English
the scripts and the pages carry, the server's serving of a page in a language, the page token, and the booking refusals' codes.
"""

import pytest

from croom.calendar.bookings import BookingError, SlotTaken
from croom.control.service import STATIC_DIR, page_files_hash
from croom.core.config import LANGUAGES, RTL_LANGUAGES, Config, room_language
from tests.unit.control import room_words
from tests.unit.control.room_words import LANGUAGES as TRANSLATED, PLURALS, catalog, english, places, uses
from tests.unit.control.test_service import client_factory, make_service  # noqa: F401  (client_factory is a fixture)

ENGLISH = english()


def test_the_room_offers_english_and_the_ten_languages_of_the_website():
    assert [code for code, _ in LANGUAGES] == ["en", *TRANSLATED]
    assert RTL_LANGUAGES == room_words.RTL
    assert Config().room.language == "en"                           # an existing room, updated, changes nothing
    assert room_language("fr") == "fr" and room_language("") == "en" and room_language("xx") == "en" and room_language(None) == "en"


def test_one_key_has_one_english_wherever_it_is_used():
    seen = {}
    for name, key, text in uses():
        assert seen.setdefault(key, (name, text))[1] == text, f"{key}: {text!r} in {name}, {seen[key][1]!r} in {seen[key][0]}"
    assert len(ENGLISH) > 200, "the scripts' keys were not found: the reader is looking at the wrong files"


@pytest.mark.parametrize("lang", TRANSLATED)
def test_every_key_is_in_every_catalog_and_no_other(lang):
    words = catalog(lang)
    assert words["lang"] == lang
    missing = sorted(set(ENGLISH) - set(words["words"]))
    unused = sorted(set(words["words"]) - set(ENGLISH))
    assert missing == [], f"i18n-{lang}.js lacks these keys (the screens show their English): {missing}"
    assert unused == [], f"i18n-{lang}.js has keys no screen uses: {unused}"


@pytest.mark.parametrize("lang", TRANSLATED)
def test_every_translation_keeps_the_places_of_the_english_and_no_other(lang):
    words = catalog(lang)["words"]
    for key, text in ENGLISH.items():
        own = words[key]
        if isinstance(text, tuple):
            assert isinstance(own, dict), f"{lang} {key}: a count is an object of plural forms"
            wanted = places(text[1])
            for category in PLURALS[lang]:
                assert category in own, f"{lang} {key}: no {category!r} form"
            for category, form in own.items():
                assert category in ("zero", "one", "two", "few", "many", "other"), f"{lang} {key}: {category!r} is no plural category"
                assert isinstance(form, str) and form.strip(), f"{lang} {key} {category}: empty"
                assert places(form) == wanted, f"{lang} {key} {category}: {form!r} has {places(form)}, the English {wanted}"
        else:
            assert isinstance(own, str) and (own.strip() or not text.strip()), f"{lang} {key}: empty"
            assert places(own) == places(text), f"{lang} {key}: {own!r} has {places(own)}, the English {places(text)}"


@pytest.mark.parametrize("lang", TRANSLATED)
def test_no_word_is_left_in_english_by_accident(lang):
    """A word that is the same as its English is listed in the catalog's `same` (Zoom, Chat in Dutch); any other is a word not translated."""
    data = catalog(lang)
    same = set(data.get("same", []))
    assert same <= set(ENGLISH), f"{lang}: `same` names keys no screen uses: {sorted(same - set(ENGLISH))}"
    left = []
    for key, text in ENGLISH.items():
        own = data["words"][key]
        english_forms = set(text) if isinstance(text, tuple) else {text}
        own_forms = set(own.values()) if isinstance(own, dict) else {own}
        if own_forms & english_forms and key not in same:
            left.append(key)
    assert left == [], f"i18n-{lang}.js: these read as their English, and are not listed in `same`: {left}"


@pytest.mark.parametrize("lang", TRANSLATED)
def test_a_catalog_is_one_assignment_of_plain_json(lang):
    text = (STATIC_DIR / f"i18n-{lang}.js").read_text(encoding="utf-8")
    assert text.count("window.croomCatalog = ") == 1 and text.endswith("};\n")
    assert "http://" not in text and "https://" not in text    # the pages' files name no web address (test_service)


def test_the_english_is_the_code_s_own_and_needs_no_catalog():
    assert not (STATIC_DIR / "i18n-en.js").exists()
    for page in room_words.PAGES:
        assert '<script src="/static/i18n.js"></script>' in (STATIC_DIR / page).read_text(encoding="utf-8"), page


# ----------------------------------------------------------------------------------------------------------------------
# The server


@pytest.mark.parametrize("path", ["/", "/sign", "/tv"])
async def test_an_english_room_is_served_its_pages_as_they_are(client_factory, path):  # noqa: F811
    client = await client_factory(make_service())
    body = await (await client.get(path)).text()
    page = {"/": "index.html", "/sign": "sign.html", "/tv": "tv.html"}[path]
    assert body == (STATIC_DIR / page).read_text(encoding="utf-8")


@pytest.mark.parametrize("path", ["/", "/sign", "/tv"])
async def test_a_room_in_french_is_served_its_pages_in_french_before_any_script_runs(client_factory, path):  # noqa: F811
    client = await client_factory(make_service(language="fr"))
    response = await client.get(path)
    body = await response.text()
    assert response.status == 200 and response.headers["Content-Type"].startswith("text/html")
    assert response.headers["Cache-Control"] == "no-cache"
    assert '<html lang="fr">' in body and 'dir="rtl"' not in body
    assert '<script src="/static/i18n-fr.js"></script>\n<script src="/static/i18n.js"></script>' in body
    assert body.index("i18n-fr.js") < body.index('src="/static/i18n.js"') < body.index("/static/" + ("app.js" if path == "/" else path[1:] + ".js"))


@pytest.mark.parametrize("lang", RTL_LANGUAGES)
async def test_arabic_and_persian_are_served_right_to_left(client_factory, lang):  # noqa: F811
    client = await client_factory(make_service(language=lang))
    body = await (await client.get("/sign")).text()
    assert f'<html lang="{lang}" dir="rtl">' in body and f"i18n-{lang}.js" in body


async def test_a_language_the_room_does_not_know_is_english(client_factory):  # noqa: F811
    client = await client_factory(make_service(language="tlh"))
    assert await (await client.get("/tv")).text() == (STATIC_DIR / "tv.html").read_text(encoding="utf-8")


@pytest.mark.parametrize("lang", TRANSLATED)
async def test_every_language_s_catalog_is_served(client_factory, lang):  # noqa: F811
    client = await client_factory(make_service())
    response = await client.get(f"/static/i18n-{lang}.js")
    assert response.status == 200 and response.headers["Cache-Control"] == "no-cache"


def test_a_room_that_restarts_in_another_language_makes_every_open_page_reload(tmp_path):
    """The page token (status.page) is how an open page learns it is out of date: the language is part of it, and an English room's is
    the files' alone, as it was before languages."""
    (tmp_path / "app.js").write_text("one")
    english_token = make_service(static_dir=str(tmp_path))._status()["page"]
    assert english_token == page_files_hash(tmp_path)
    french = make_service(static_dir=str(tmp_path), language="fr")._status()["page"]
    assert french != english_token and french == make_service(static_dir=str(tmp_path), language="fr")._status()["page"]
    assert make_service(static_dir=str(tmp_path), language="de")._status()["page"] not in (english_token, french)


def test_the_agent_hands_the_config_s_language_to_the_room_page_service():
    from croom.control.service import ControlService
    config = Config()
    config.room.language = "nl"
    assert ControlService.from_config(config).config["language"] == "nl"


# ----------------------------------------------------------------------------------------------------------------------
# The booking refusals a person meets at the screens carry a code, for a page in another language to word


def test_a_booking_refusal_carries_its_code_and_one_without_has_none():
    assert SlotTaken("That time is already booked", code="slot_taken").code == "slot_taken"
    assert BookingError("Unknown screen").code == ""


def test_every_code_the_room_gives_is_one_the_pages_word():
    import re
    from pathlib import Path
    source = (Path(__file__).resolve().parents[3] / "src" / "croom" / "calendar" / "bookings.py").read_text(encoding="utf-8")
    codes = set(re.findall(r'code="([a-z_]+)"', source))
    worded = set(re.findall(r"^\s+([a-z_]+): \(\) => T\(\"booking\.refused\.", (STATIC_DIR / "booking.js").read_text(encoding="utf-8"), re.M))
    assert codes and codes == worded, (codes - worded, worded - codes)
