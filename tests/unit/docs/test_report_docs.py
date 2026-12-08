"""Report a problem from the table (spec 2026-12-08) as the reference, the README and the manuals tell it, held to the code: off by
default and how far it is verified, the settings with their labels and defaults, the key file, the limits and the tries again, what the
table says, and the categories."""

import re
from pathlib import Path

from croom.core.config import HelpdeskConfig
from croom.report import keys
from croom.report.build import CATEGORIES, NOTE_MAX, PROBLEM_MAX, PROBLEMS_MAX
from croom.report.limits import AGAIN_AFTER_S, INTERVAL_S, KEPT, PER_DAY
from croom.control.report import HELPER_WAIT_S
from croom.notes.mail import TIMEOUT_S as MAIL_TIMEOUT_S
from croom.report.room import ANSWER_S
from croom.report.send import ATTACHMENT, SESSION_MAX
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH, GROUPS

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
README = (REPO / "README.md").read_text(encoding="utf-8")
START = REFERENCE.index("## Report a problem from the table")
SECTION = REFERENCE[START:REFERENCE.index("\n## ", START + 10)]
REPORT_JS = (REPO / "src" / "croom" / "control" / "static" / "report.js").read_text(encoding="utf-8")


def flat(text):
    return " ".join(text.split())


def test_the_section_says_off_by_default_and_how_far_it_is_verified():
    assert "**Off until you switch it on: until then the table shows no button and nothing is sent.**" in SECTION
    assert flat("**Tested against stand-ins for GLPI's and Zammad's APIs, a stand-in mail relay and a stand-in webhook, written for the "
                "tests, and once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers on a development machine; "
                "never against an organization's real helpdesk or mail relay, in a real room, or on a Raspberry Pi.**") in flat(SECTION)
    assert ("| Report a problem from the table | Tested against stand-ins for GLPI's and Zammad's APIs, a stand-in mail relay and a "
            "stand-in webhook, and once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers. Never against an "
            "organization's real helpdesk") in REFERENCE


def test_the_run_against_glpi_and_zammad_is_the_experiments_and_the_codes():
    # The versions said are the images the run used, and what it found is what the room now does (experiments/helpdesks/)
    folder = REPO / "experiments" / "helpdesks"
    for name in ("README.md", "up.sh", "glpi.yml", "zammad.yml", "zammad_admin.rb", "real_send.py"):
        assert (folder / name).is_file(), name
    glpi, zammad = (folder / "glpi.yml").read_text(encoding="utf-8"), (folder / "zammad.yml").read_text(encoding="utf-8")
    assert "image: glpi/glpi:12.0.3" in glpi and "image: glpi/glpi:11.0.14" in glpi
    assert "image: ghcr.io/zammad/zammad:7.3.1-" in zammad
    text = flat(SECTION)
    assert "Run once by hand on 2026-12-08 (`experiments/helpdesks/`)" in text
    assert "the rooms' account its requester" in text and "with the account itself as requester" in text
    send = (REPO / "src" / "croom" / "report" / "send.py").read_text(encoding="utf-8")
    assert "initSession/?get_full_session=true" in send and '"_users_id_requester"' in send
    assert SESSION_MAX == 1024 * 1024 and "it reads up to 1 MiB of it" in text
    # Zammad's Check goes by role names alone (send.py's _check_zammad): the copy says what it misses
    assert ("**Check** warns when one of the account's roles is named Agent or Admin: Zammad's `users/me` names no permissions, so a "
            "role of another name with an agent's or an administrator's permissions is not caught") in text
    assert "a plain customer refused a token until given `user_preferences.access_token`" in text
    assert "| **An organization's real helpdesk or mail relay, GLPI or Zammad over HTTPS" in SECTION
    row = next(line for line in README.splitlines() if line.startswith("| **Report a problem** |"))
    assert "once by hand against GLPI 12.0.3, GLPI 11.0.14 and Zammad 7.3.1 in containers" in row
    assert "never against an organization's real helpdesk or in a real room" in row
    assert "[Report a problem from the table](#report-a-problem-from-the-table)" in REFERENCE
    assert "**not built yet**. A button on the room page would open a ticket" not in REFERENCE


def test_the_numbers_are_the_codes():
    assert (INTERVAL_S, PER_DAY, KEPT, AGAIN_AFTER_S, NOTE_MAX, PROBLEM_MAX, PROBLEMS_MAX, ANSWER_S) == (
        600, 12, 3, (60, 300, 900, 3600), 500, 300, 10, 12.0)
    assert (HELPER_WAIT_S, ANSWER_S + HELPER_WAIT_S, MAIL_TIMEOUT_S) == (3.0, 15.0, 30.0)
    text = flat(SECTION)
    for words in ("**one report in 10 minutes and 12 in 24 hours per room**", "tried again 1, 5, 15 and 60 minutes after the first try",
                  "three are kept at most (a fourth drops the oldest)", "500 characters at most", "ten at most, each one line of 300",
                  "answers the table within 15 seconds: up to 3 to put its state together, 12 for the send",
                  "**A send that outlasts the 12 seconds is not cut**", "the room waits up to 30 seconds for one",
                  "the table is never told the helpdesk's address", "the report does not count against the limits", f"`{ATTACHMENT}`"):
        assert words in text, words


def test_the_categories_and_the_tables_words_are_the_pages():
    labels = [label for label, _ in CATEGORIES.values()]
    assert labels == ["Sound", "Camera", "TV", "Joining or in a call", "Bookings", "Door sign", "Table screen", "Laptop mode",
                      "Something else"]
    assert flat("Nine large buttons: Sound, Camera, TV, Joining or in a call, Bookings, Door sign, Table screen, Laptop mode (only in a "
                "room with Laptop mode) and Something else.") in flat(SECTION)
    for key, label in zip(CATEGORIES, labels):
        assert f'T("report.category.{key}", "{label}")' in REPORT_JS, key
    for words in ("Sent. Ticket {ticket}.", "Not sent yet: the room tries again for an hour.", "Not sent: the helpdesk refused it. Tell IT.",
                  "Sent with it: the room's name, place and address on the network, its software, what it is doing now, its table "
                  "screen and door signs, and the problems it has noted.",
                  "Never a picture or a sound, and nothing said, shown or named in a meeting: only whether a call is under way, on which "
                  "platform, and its error."):
        assert words.replace("{ticket}", "1234") in flat(SECTION), words
    index = (REPO / "src" / "croom" / "control" / "static" / "index.html").read_text(encoding="utf-8")
    assert "Sent with it: the room's name, place and address on the network" in index and "Never a picture or a sound" in index
    assert '"Reported {n} minutes ago (ticket {ticket})."' in REPORT_JS and "Reported 4 minutes ago (ticket 1234)." in SECTION


def test_the_settings_table_has_each_label_key_and_default():
    defaults = HelpdeskConfig()
    assert f"a group **{GROUPS['helpdesk'][0]}**" in SECTION
    for path in BY_PATH:
        if path.startswith("helpdesk."):
            assert f"**{BY_PATH[path].label}**" in SECTION, path
            assert f"`{path.split('.', 1)[1]}`" in SECTION, path
    for config in (f"`enabled` (`{str(defaults.enabled).lower()}`)", f"`kind` (`{defaults.kind}`)",
                   f"`allow_outside` (`{str(defaults.allow_outside).lower()}`)", f"`glpi_urgency` ({defaults.glpi_urgency})",
                   f"`glpi_category` ({defaults.glpi_category})", f"`zammad_group` (`{defaults.zammad_group}`)",
                   f"`mail_port` ({defaults.mail_port})", f"`mail_security` (`{defaults.mail_security}`)"):
        assert config in SECTION, config
    keys_row = ", ".join(f"`{p.split('.', 1)[1]}`" for p in BY_PATH if p.startswith("helpdesk."))
    assert f"| `helpdesk` | {keys_row} |" in REFERENCE


def test_the_key_file_and_the_readme():
    assert f"`/etc/croom/{KINDS['helpdesk'].file_name}`, mode 600" in SECTION
    assert all(f'"{name}"' in SECTION for name in keys.FIELDS)
    assert "`helpdesk-credentials.json` | " in REFERENCE
    assert "With Report a problem switched on, it sends the room's state" in README
    assert "only when someone at the table presses Send" in README
    assert "the TV's pairing key, the helpdesk's key for Report a problem, the room's key for the dashboard" in README


def test_the_manuals_name_the_keys_the_key_file_the_helpdesk_and_the_button_in_both_their_forms():
    defaults = HelpdeskConfig()
    names = ", ".join(p.split(".", 1)[1] for p in BY_PATH if p.startswith("helpdesk."))
    for path in (REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md", REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html"):
        text = path.read_text(encoding="utf-8").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")
        assert f"helpdesk.{names}" in text, path
        assert f'false, {defaults.kind}, "", false, {defaults.glpi_urgency}, {defaults.glpi_category}, {defaults.zammad_group}' in text, path
        assert text.count(f"/etc/croom/{KINDS['helpdesk'].file_name}") >= 3, path
        assert "Check › Report a problem" in text and "Out, helpdesk" in text, path
        assert "the helpdesk of Report a problem when someone at the table presses Send" in text, path
    for path in (REPO / "docs" / "guides" / "confluence" / "91-touch-pi-manual.md", REPO / "docs" / "guides" / "croom-touch-pi-manual" / "index.html"):
        text = re.sub(r"<[^>]+>", "", path.read_text(encoding="utf-8"))
        assert "and a seventh, Report a problem, when it is switched on in Settings" in text.replace("**", ""), path
        assert "Not sent yet: the room tries again for an hour." in text, path
