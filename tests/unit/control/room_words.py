"""
The words of the room's screens, read from their files (spec 2026-11-29 room screens languages): the English the scripts and the pages
carry beside each key, and the ten catalogs (static/i18n-<lang>.js). The tests of the catalogs and of the translated pages share these.
"""

import json
import re
from html.parser import HTMLParser

from croom.control.service import STATIC_DIR

LANGUAGES = ("fr", "de", "es", "pt", "nl", "ja", "zh", "ar", "fa", "id")   # every language but English, which is in the code
RTL = ("ar", "fa")
SCRIPTS = ("sign.js", "tv.js", "booking.js", "app.js", "devices.js", "notes.js", "notes-page.js", "report.js")   # the scripts whose words are looked up by key
# The agent's own words from the same catalogs, written T("key", "English") as the scripts write them: what the room tells a call it
# takes notes of (spec 2026-11-30 AI in the room, phase 3), relative to the static folder
# (phase 4: and the mail of the notes to the booking's organizer)
AGENT_FILES = ("../../notes/call.py", "../../notes/mail.py", "../../notes/destination.py")   # 2026-12-08: and the notes sent elsewhere
PAGES = ("index.html", "sign.html", "tv.html", "notes.html")
# The plural categories each language's catalog must give (Intl.PluralRules); "many" in French, Spanish and Portuguese is for millions,
# which no count on the screens reaches, and is not asked for.
PLURALS = {"fr": ("one", "other"), "de": ("one", "other"), "es": ("one", "other"), "pt": ("one", "other"), "nl": ("one", "other"),
           "ja": ("other",), "zh": ("other",), "ar": ("zero", "one", "two", "few", "many", "other"), "fa": ("one", "other"),
           "id": ("other",)}

STRING = r'"((?:[^"\\]|\\.)*)"'
CALL = re.compile(r'\bT\(\s*"([a-z0-9_.]+)",\s*(?:' + STRING + r'|([A-Z_]+))')
PLURAL_CALL = re.compile(r'\bTN\(\s*"([a-z0-9_.]+)",\s*[^,()]+(?:\([^()]*\))?[^,()]*,\s*' + STRING + r',\s*' + STRING)
CONSTANT = re.compile(r'\bconst ([A-Z_]+) = ' + STRING + ';')
PLACE = re.compile(r"\{(\w+)\}")


def js_string(body):
    """A JavaScript string literal's text: its escapes (\\u201C, \\n, \\") are JSON's."""
    return json.loads('"' + body + '"')


class _Marked(HTMLParser):
    """The words of the elements that carry data-i18n, data-i18n-placeholder or data-i18n-label."""
    VOID = {"input", "img", "br", "meta", "link", "source", "hr"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.found = []   # (key, english, kind)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "data-i18n-placeholder" in a:
            self.found.append((a["data-i18n-placeholder"], a.get("placeholder", ""), "placeholder"))
        if "data-i18n-label" in a:
            self.found.append((a["data-i18n-label"], a.get("aria-label", ""), "label"))
        if tag not in self.VOID:
            self.stack.append([a.get("data-i18n"), []])

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag("input", attrs)   # a self-closed element (an svg's) holds no words

    def handle_endtag(self, tag):
        if tag in self.VOID or not self.stack:
            return
        key, texts = self.stack.pop()
        if key:
            self.found.append((key, " ".join(" ".join(texts).split()), "text"))

    def handle_data(self, data):
        if self.stack and data.strip():
            self.stack[-1][1].append(data.strip())


def uses(static_dir=STATIC_DIR):
    """Every use of a key: (file, key, english), where english is a string, or (one, other) for a count."""
    found = []
    for name in SCRIPTS + AGENT_FILES:
        source = (static_dir / name).read_text(encoding="utf-8")
        constants = {m.group(1): js_string(m.group(2)) for m in CONSTANT.finditer(source)}
        calls = list(CALL.finditer(source))
        plurals = list(PLURAL_CALL.finditer(source))
        assert len(calls) == len(re.findall(r"\bT\(", source)), f"{name}: a T( call whose key or English is not a literal"
        assert len(plurals) == len(re.findall(r"\bTN\(", source)), f"{name}: a TN( call whose key or English is not a literal"
        for m in calls:
            found.append((name, m.group(1), js_string(m.group(2)) if m.group(2) is not None else constants[m.group(3)]))
        for m in plurals:
            found.append((name, m.group(1), (js_string(m.group(2)), js_string(m.group(3)))))
    for name in PAGES:
        parser = _Marked()
        parser.feed((static_dir / name).read_text(encoding="utf-8"))
        found.extend((name, key, english) for key, english, _ in parser.found)
    return found


def english(static_dir=STATIC_DIR):
    """The English catalog: key -> its English (a string, or (one, other))."""
    words = {}
    for _, key, text in uses(static_dir):
        words.setdefault(key, text)
    return words


def catalog(lang, static_dir=STATIC_DIR):
    """A language's catalog: {"lang", "words", "same"}, read as the JSON it is after `window.croomCatalog =`."""
    text = (static_dir / f"i18n-{lang}.js").read_text(encoding="utf-8")
    start = text.index("window.croomCatalog = ") + len("window.croomCatalog = ")
    body = text[start:].rstrip()
    assert body.endswith(";"), f"i18n-{lang}.js ends with the object and a semicolon"
    return json.loads(body[:-1])


def places(text):
    return sorted(set(PLACE.findall(text)))
