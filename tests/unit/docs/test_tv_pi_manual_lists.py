"""The TV Pi manual names everything a room keeps or reaches, in its Markdown and its HTML (AGENTS.md rule 2). Three features in a row
reached main without it, so the lists come from the code, not from a copy here:

- the key files: each kind of `croom.settings.credentials.KINDS`, as `/etc/croom/<file name>`, in the Credentials table and in the
  table of files;
- the config sections: each section of `croom.core.config.Config`'s defaults, by a row of the config table;
- the config keys Settings edits: each path of `croom.settings.schema.SCHEMA`, by a row of the config table;
- the outbound hosts: each host an `https://` (or `http://`, `wss://`) address of the room's own code names, and each setting that
  holds the address of a server of your organization (its pattern is one of ADDRESS_PATTERNS), in the table "Network and ports".

The reference has no table of the room's outbound hosts: the code is the one list. A new call service or other destination needs
nothing here. Its hosts and settings are found by themselves; a host in the code that is not a place the room connects to goes in
NOT_DESTINATIONS with its reason, and a new kind of address setting adds its pattern to ADDRESS_PATTERNS.

The PDF is rendered from the HTML (`docs/guides/croom-tv-pi-manual/build.py`).
"""

import ast
import dataclasses
import html
import re
from pathlib import Path

from croom.core.config import Config
from croom.settings import schema
from croom.settings.credentials import KINDS

REPO = Path(__file__).resolve().parents[3]
SRC = REPO / "src" / "croom"
MARKDOWN = REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md"
HTML = REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html"

# Everything under src/croom is scanned, so that a new package is never skipped, except what the room never runs (AGENTS.md "What is
# what"): the first prototype's packages, and the first prototype's dashboard code beside the room's dashboard client
# (dashboard/alerting.py names PagerDuty and Twilio)
LEFT_OUT = ("ai", "security", "provisioning", "monitoring", "installer", "ui", "dashboard")
KEPT = (SRC / "dashboard" / "client.py",)
CODE = sorted(path for path in SRC.rglob("*") if path.suffix in (".py", ".js", ".html")
              and (path.relative_to(SRC).parts[0] not in LEFT_OUT or path in KEPT))
ADDRESS = re.compile(r"\b(?:https?|wss?)://([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)")
EXAMPLE = re.compile(r"(^|\.)example\.|\.lan$")    # the help texts' examples: meet.example.org, speech.example.lan
NOT_DESTINATIONS = {
    "127.0.0.1": "the room computer itself (the pages Zoom's SDK and Jitsi run in)",
    "schemas.xmlsoap.org": "the SOAP namespaces of a Sony TV's commands, never fetched",
    "www.npmjs.com": "the licence page of Microsoft's calling library, shown to a person; the room downloads from registry.npmjs.org",
    "static.element.io": "Element Call's own licence agreement, shown to a person at the table before a guest join; the TV never opens it",
    "name.communication.azure.com":"the example in a refused Teams key's words; the resource's own host comes from the key",
    "api.anthropic.com": "the example in the language model's help; the address is typed (notes.text_address)",
}
# A setting whose value is the address of a server the room connects to: a URL, a CalDAV address, a host (with its port) or a relay
ADDRESS_PATTERNS = (schema.URL, schema.HTTPS_URL, schema.JITSI_SERVER, schema.MAIL_HOST)


def _forms():
    """Each form's text, an HTML table's cells set apart by "|" as in the Markdown."""
    markdown = MARKDOWN.read_text(encoding="utf-8")
    page = HTML.read_text(encoding="utf-8")
    page = re.sub(r"</t[dh]>\s*<t[dh][^>]*>", " | ", page)
    page = re.sub(r"<tr>\s*<t[dh][^>]*>", "\n| ", page)
    page = re.sub(r"<h3[^>]*>", "\n### ", page)
    page = html.unescape(re.sub(r"<[^>]+>", "", page))
    return {MARKDOWN.name: markdown, HTML.parent.name + "/" + HTML.name: page}


FORMS = _forms()


def _section(text: str, heading: str) -> str:
    start = text.index(f"### {heading}\n")
    end = text.find("\n### ", start + 4)
    return text[start:end if end > 0 else len(text)]


def _first_cells(table: str):
    for line in table.splitlines():
        if line.startswith("| "):
            yield line.split("|")[1].strip()


def _named_keys(table: str):
    """The keys the config table's rows name: `notes.enabled, speech_kind` names notes.enabled and notes.speech_kind; `ai.*` names ai.
    A row names keys of one section only: the keys after the first are read as that section's."""
    for cell in _first_cells(table):
        found = re.match(r"([a-z_]+)\.(\S.*)", cell)
        if found:
            section, rest = found.groups()
            for key in rest.split(","):
                yield f"{section}.{key.strip()}"


def _strings(path: Path):
    """What a file says to the machine: a Python file's strings without its docstrings, a page's text without its comments."""
    text = path.read_text(encoding="utf-8")
    if path.suffix != ".py":
        text = re.sub(r"/\*.*?\*/|<!--.*?-->", "", text, flags=re.S)
        yield re.sub(r"(?m)(^|[^:\\])//.*$", r"\1", text)
        return
    tree = ast.parse(text)
    docstrings = set()
    for node in ast.walk(tree):
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and node.body:
            first = node.body[0]
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant):
                docstrings.add(id(first.value))
    for node in ast.walk(tree):
        if isinstance(node, ast.Constant) and isinstance(node.value, str) and id(node) not in docstrings:
            yield node.value


def outbound_hosts():
    hosts = {}
    for path in CODE:
        for text in _strings(path):
            for host in ADDRESS.findall(text):
                if not EXAMPLE.search(host) and host not in NOT_DESTINATIONS:
                    hosts.setdefault(host, path.relative_to(REPO).as_posix())
    return hosts


def address_settings():
    return [setting.path for setting in schema.SCHEMA if setting.pattern in ADDRESS_PATTERNS]


def config_sections():
    return [field.name for field in dataclasses.fields(Config)
            if field.default_factory is not dataclasses.MISSING and dataclasses.is_dataclass(field.default_factory())]


def test_the_lists_come_from_the_code():
    """Each list holds what the code has today, so that an empty list (a moved file, a renamed table) cannot pass by itself."""
    assert {"google", "zoom", "jitsi", "teams", "notes", "caldav", "mqtt"} <= set(KINDS)
    assert {"room", "meeting", "calendar", "notes", "building", "tv", "control", "ai"} <= set(config_sections())
    assert {"zoom.us", "www.googleapis.com", "api.github.com", "site.api.espn.com", "registry.npmjs.org"} <= set(outbound_hosts())
    assert {"calendar.caldav_url", "meeting.jitsi_domains", "meeting.bigbluebutton_domains", "dashboard.url", "notes.speech_address",
            "notes.mail_host", "building.broker_host"} <= set(address_settings())
    assert len(FORMS) == 2 and all("### Network and ports" in text for text in FORMS.values())


def test_every_key_file_is_in_the_credentials_table_and_the_files_table():
    for name, text in FORMS.items():
        credentials, files = _section(text, "Credentials"), _section(text, "Files and folders on the TV Pi")
        for kind in KINDS.values():
            path = f"/etc/croom/{kind.file_name}"
            assert path in list(_first_cells(credentials)), (name, kind.key, "Credentials")
            assert f"| {path} | room user, 600 |" in files, (name, kind.key, "Files and folders")


def test_every_config_section_has_a_row():
    for name, text in FORMS.items():
        named = {key.split(".")[0] for key in _named_keys(_section(text, "The keys a Croom room uses"))}
        missing = [section for section in config_sections() if section not in named]
        assert not missing, (name, missing)


def test_every_key_settings_edits_is_named_in_the_config_table():
    for name, text in FORMS.items():
        named = set(_named_keys(_section(text, "The keys a Croom room uses")))
        missing = [setting.path for setting in schema.SCHEMA if not setting.system
                   and setting.path not in named and setting.path.split(".")[0] + ".*" not in named]
        assert not missing, (name, missing)


def test_every_outbound_host_and_server_setting_is_in_the_network_table():
    for name, text in FORMS.items():
        table = _section(text, "Network and ports")
        outbound = "\n".join(line for line in table.splitlines() if line.startswith("| Out"))
        missing = {host: where for host, where in outbound_hosts().items() if not re.search(rf"(?<![\w.-]){re.escape(host)}(?![\w-])", outbound)}
        assert not missing, (name, missing)
        missing = [path for path in address_settings() if path not in outbound]
        assert not missing, (name, missing)
