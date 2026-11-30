#!/usr/bin/env python3
"""
The room's screens' word lists (spec 2026-11-29 room screens languages): `src/croom/control/static/i18n-<lang>.js`.

    python3 scripts/i18n_catalogs.py            # write each catalog again in one form: its keys in order, one per line
    python3 scripts/i18n_catalogs.py --missing  # list, per language, the keys whose English the screens use and the catalog lacks

A key the catalog lacks shows its English on the screen; tests/unit/control/test_room_languages.py fails until every catalog has it. The
English is read from the scripts and the pages themselves (tests/unit/control/room_words.py).
"""

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(REPO / "src"), str(REPO)]

from tests.unit.control.room_words import LANGUAGES, catalog, english  # noqa: E402

from croom.control.service import STATIC_DIR  # noqa: E402


def write(lang, data):
    path = STATIC_DIR / f"i18n-{lang}.js"
    head = [line for line in path.read_text(encoding="utf-8").splitlines() if line.startswith("//")]
    words = data["words"]
    lines = [f"  {json.dumps(key)}: {json.dumps(words[key], ensure_ascii=False)}" for key in sorted(words)]
    same = json.dumps(sorted(set(data.get("same", [])) & set(words)), ensure_ascii=False)
    body = '{"lang": ' + json.dumps(lang) + ', "words": {\n' + ",\n".join(lines) + "\n}, \"same\": " + same + "}"
    path.write_text("\n".join(head) + "\nwindow.croomCatalog = " + body + ";\n", encoding="utf-8")


def main(argv):
    source = english()
    for lang in LANGUAGES:
        data = catalog(lang)
        missing = sorted(set(source) - set(data["words"]))
        if "--missing" in argv:
            print(f"{lang}: {', '.join(missing) or 'nothing missing'}")
            continue
        write(lang, data)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
