"""The file of the Element Call sessions the room could not sign out yet (task T-014): mode 600, replaced at once, removed when empty,
and what may be said of it never holds a token."""

import json
import os

from croom.meeting import element_call_kept as kept


def test_written_mode_600_read_back_and_removed_when_empty(tmp_path):
    path = kept.path_in(tmp_path)
    assert path == str(tmp_path / "element-call-sign-out.json") and kept.read(path) == []
    one = kept.entry("matrix.example.org", {"user_id": "@room:example.org", "device_id": "D1", "access_token": "syt_one"},
                     "the homeserver could not be reached")
    kept.write(path, [one])
    assert os.stat(path).st_mode & 0o777 == 0o600
    assert kept.read(path) == [one]
    assert kept.waiting(path) == [dict({key: value for key, value in one.items() if key not in ("access_token", "password")}, guest="")]
    assert not any("syt_one" in value for value in kept.waiting(path)[0].values())
    assert [name for name in os.listdir(tmp_path)] == ["element-call-sign-out.json"]     # no temporary file left
    kept.write(path, [])
    assert not os.path.exists(path)
    kept.write(path, [])                                                                # nothing to remove: no error


def test_a_file_that_is_not_one_reads_as_none_and_entries_without_a_token_are_dropped(tmp_path):
    path = tmp_path / "element-call-sign-out.json"
    for content in ("not json", json.dumps([1, 2]), json.dumps({"sessions": "x"}), "x" * (kept.MAX_BYTES + 1)):
        path.write_text(content)
        assert kept.read(str(path)) == []
    path.write_text(json.dumps({"sessions": [{"homeserver": "m.example.org"}, {"access_token": "t"},
                                             {"homeserver": "m.example.org", "access_token": "t"}]}))
    assert [(one["homeserver"], one["access_token"], one["user_id"]) for one in kept.read(str(path))] == [("m.example.org", "t", "")]
    assert kept.read("") == []


def test_at_most_the_newest_sessions_are_kept(tmp_path):
    path = kept.path_in(tmp_path)
    many = [kept.entry("m.example.org", {"access_token": f"t{n}"}, "x") for n in range(kept.MAX_SESSIONS + 5)]
    kept.write(path, many)
    assert [one["access_token"] for one in kept.read(path)] == [f"t{n}" for n in range(5, kept.MAX_SESSIONS + 5)]


def test_a_guest_s_password_is_kept_beside_its_token_and_never_said(tmp_path):
    """Spec section 13: a guest's account the room could not deactivate is kept with its random password, to deactivate it later."""
    path = kept.path_in(tmp_path)
    guest = kept.entry("matrix.example.org", {"user_id": "@guest:example.org", "device_id": "G1", "access_token": "syt_g",
                                              "password": "pw-random"}, "the homeserver could not be reached")
    room = kept.entry("matrix.example.org", {"user_id": "@room:example.org", "access_token": "syt_r"}, "x")
    assert guest["password"] == "pw-random" and room["password"] == ""
    kept.write(path, [guest, room])
    assert kept.read(path) == [guest, room]
    said = kept.waiting(path)
    assert [one["guest"] for one in said] == ["yes", ""]
    assert not any("pw-random" in value or "syt_" in value for one in said for value in one.values())
