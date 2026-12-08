"""The room's state for building systems over MQTT (spec 2026-12-07) as the reference and the README tell it, held to the code: the
topics and what each carries, the settings with their labels and defaults, the password's file, and how far it is verified."""

import re
from pathlib import Path

from croom.building import publisher
from croom.building.mqtt import ANSWER_S, KEEP_ALIVE_S
from croom.core.config import BuildingConfig
from croom.settings.credentials import KINDS
from croom.settings.schema import BY_PATH, GROUPS

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
README = (REPO / "README.md").read_text(encoding="utf-8")
START = REFERENCE.index("## The room's state for building systems (MQTT)")
SECTION = REFERENCE[START:REFERENCE.index("\n## ", START + 10)]


def test_the_section_says_off_by_default_and_how_far_it_is_verified():
    assert "**Off until you switch it on:\nuntil then no connection is opened and nothing is sent.**" in SECTION
    assert ("**Tested against a stand-in broker written for the tests, and once by hand against Eclipse Mosquitto and Home\n"
            "Assistant in containers; never against a building's real broker or system, and never on a Raspberry Pi.**") in SECTION
    assert "| The room's state for building systems over MQTT | Tested against a stand-in broker; tried once by hand" in REFERENCE
    assert "[The room's state for building systems (MQTT)](#the-rooms-state-for-building-systems-mqtt)" in REFERENCE


def test_the_topic_table_is_the_publishers_list():
    table = re.findall(r"^\| `(\w+)` \| ", SECTION.split("### What is sent, and nothing else")[1].split("###")[0], re.M)
    assert table == ["status", *publisher.FACTS]
    assert f"`{publisher.TOPIC_ROOT}/<room id>/`" in SECTION
    assert "`None`" in SECTION and publisher.NONE == "None"
    for kept_off, setting in (("people", "Count the people in the room"), ("next_title", "Send the next booking's title")):
        assert f"**only while {setting} is on**" in SECTION, kept_off
    assert "the first 12 hex digits of the SHA-256 of the room computer's `/etc/machine-id`" in SECTION


def test_the_times_are_the_codes():
    assert (publisher.FIRST_WAIT_S, publisher.MAX_WAIT_S, publisher.POLL_S, KEEP_ALIVE_S, ANSWER_S) == (5.0, 60.0, 5.0, 60, 15.0)
    assert "tries again after 5 seconds, then waits twice as long each time, up to a minute" in SECTION
    assert "alive every 60 seconds, and\n  ends it when the broker does not answer within 15" in SECTION
    assert "looks at its state every 5 seconds and sends what changed" in SECTION


def test_the_settings_table_has_each_label_key_and_default():
    defaults = BuildingConfig()
    assert f"a group **{GROUPS['building'][0]}**" in SECTION
    rows = {
        "building.enabled": f"`enabled` (`{str(defaults.enabled).lower()}`)",
        "building.broker_port": f"`broker_port` ({defaults.broker_port})",
        "building.security": f"`security` (`{defaults.security}`)",
        "building.discovery_prefix": f"`discovery_prefix` (`{defaults.discovery_prefix}`)",
        "building.send_title": f"`send_title` (`{str(defaults.send_title).lower()}`)",
    }
    for path, config in rows.items():
        assert f"**{BY_PATH[path].label}**" in SECTION and config in SECTION, path
    for path in ("building.broker_host", "building.user", "building.credentials_path"):
        assert f"**{BY_PATH[path].label}**" in SECTION, path
    assert "| `building` | `enabled`, `broker_host`, `broker_port`, `security`, `user`, `credentials_path`, `discovery_prefix`, `send_title` |" in REFERENCE


def test_the_password_file_and_the_readme():
    assert f"`/etc/croom/{KINDS['mqtt'].file_name}`, mode 600" in SECTION and '`{"password": "..."}`' in SECTION
    assert "`mqtt-credentials.json`, `helpdesk-credentials.json` | " in REFERENCE   # (the helpdesk key after it: spec 2026-12-08)
    assert ("With building systems switched on, it sends whether the room is booked and in use, the number of people while they are "
            "counted, and when today's next booking starts (its title only if you allow it) to the MQTT broker you named.") in README
    assert ("the meeting notes services' keys and their destination's password or secret, the MQTT broker's password, "
            "the password of the room's Matrix account for Element Call, the TV's pairing key") in README


def test_the_tv_pi_manual_names_the_keys_the_password_file_and_the_broker_in_both_its_forms():
    """Review of PR #88, 2: every config key, key file and outbound host is in the TV Pi manual, Markdown and HTML alike."""
    defaults = BuildingConfig()
    keys = ", ".join(f.split(".", 1)[1] for f in BY_PATH if f.startswith("building."))
    assert keys == "enabled, broker_host, broker_port, security, user, credentials_path, discovery_prefix, send_title"
    for path in (REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md", REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html"):
        text = path.read_text(encoding="utf-8").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")
        assert f"building.{keys}" in text, path
        assert f'false, "", {defaults.broker_port}, {defaults.security}, "", "", {defaults.discovery_prefix}, false' in text, path
        assert text.count(f"/etc/croom/{KINDS['mqtt'].file_name}") >= 3, path      # config row, keys table, files table
        assert "MQTT broker password, only for building systems" in text, path
        assert "Check › Building systems" in text, path
        assert "<broker>:8883 (TLS) or the port set" in text and "Building systems, only when switched on" in text, path
        assert "the MQTT broker of building systems when they are switched on" in text, path
