"""The update source file (spec 2026-12-07 updates from a mirror, sections 3.1 to 3.3): /etc/croom/update-source.json, root's, read by
the helper only when it and /etc/croom are its own and writable by no one else; the rules for its URLs and names; what each key means
when it is absent. A temporary folder stands in for /etc/croom, and the test's own user for root (the helper compares with its own
user, as it does for the releases)."""

import json
import os

import pytest

from croom.settings.update_source import (
    DIR_NOT_ROOTS,
    FILE_NAME,
    GITHUB_URL,
    NOT_ROOTS,
    UpdateSource,
    UpdateSourceError,
    check_url,
    is_ref_name,
    load,
    normalized,
    save,
)

ME = os.geteuid()
MIRROR = "https://git.example.org/it/croom.to.git"


@pytest.fixture
def etc(tmp_path):
    folder = tmp_path / "etc"
    folder.mkdir(mode=0o755)
    folder.chmod(0o755)
    return folder


def write(etc, data, mode=0o644):
    path = etc / FILE_NAME
    path.write_text(json.dumps(data) if not isinstance(data, str) else data)
    path.chmod(mode)
    return path


# --- no file: today's room


def test_without_the_file_the_room_updates_from_github_and_main(etc):
    source = load(etc, owner=ME)
    assert source == UpdateSource()
    assert source.github and source.branch == "main" and source.hold is None and not source.names_policy
    assert source.url == GITHUB_URL and source.door_sign_mode == "github" and source.browser_download_host is None
    assert source.where == "GitHub" and source.on_words == "main on GitHub"


# --- the file


def test_a_mirror_with_every_key(etc):
    write(etc, {"source": MIRROR, "branch": "stable", "hold": "v2.4.0", "door_sign": "https://git.example.org/ds/door-sign.json",
                "browser_download_host": "https://mirror.example.org/playwright"})
    source = load(etc, owner=ME)
    assert not source.github and source.names_policy
    assert source.url == MIRROR and source.branch == "stable" and source.hold == "v2.4.0"
    assert source.door_sign_mode == "https://git.example.org/ds/door-sign.json"
    assert source.browser_download_host == "https://mirror.example.org/playwright"
    assert source.where == "git.example.org" and source.on_words == "stable of git.example.org"


def test_a_named_mirror_turns_the_door_signs_github_releases_off_unless_asked(etc):
    write(etc, {"source": MIRROR})
    assert load(etc, owner=ME).door_sign_mode == "none"
    write(etc, {"source": MIRROR, "door_sign": "github"})
    assert load(etc, owner=ME).door_sign_mode == "github"


def test_a_hold_alone_keeps_github(etc):
    write(etc, {"hold": "a" * 40})
    source = load(etc, owner=ME)
    assert source.github and source.names_policy and source.hold == "a" * 40 and source.door_sign_mode == "github"


@pytest.mark.parametrize("data, words", [
    ({"source": "http://git.example.org/croom.git"}, "https://"),
    ({"source": "git://git.example.org/croom.git"}, "https://"),
    ({"source": "ssh://git@git.example.org/croom.git"}, "https://"),
    ({"source": "file:///srv/croom.git"}, "https://"),
    ({"source": "https://me:secret@git.example.org/croom.git"}, "user or password"),
    ({"source": "https://git.example.org/croom.git?x=1"}, "query"),
    ({"source": "https://git.example.org/croom.git#main"}, "query"),
    ({"source": "https://" + "a" * 300 + ".org/x.git"}, "300"),
    ({"source": "https:///croom.git"}, "server"),
    ({"source": 7}, "https://"),
    ({"branch": "../main"}, "branch"),
    ({"branch": "-main"}, "branch"),
    ({"branch": "main.lock"}, "branch"),
    ({"branch": "a b"}, "branch"),
    ({"hold": "v1..2"}, "hold"),
    ({"hold": "v2:4"}, "hold"),
    ({"door_sign": "ftp://x.org/a.json"}, "https://"),
    ({"browser_download_host": "http://mirror.example.org"}, "https://"),
    ({"browser_download_host": "https://u:p@mirror.example.org"}, "user or password"),
    ({"surprise": 1}, "surprise"),
    ([], "object"),
])
def test_a_value_that_breaks_the_rules_makes_the_file_unusable(etc, data, words):
    write(etc, data)
    with pytest.raises(UpdateSourceError) as e:
        load(etc, owner=ME)
    assert words in str(e.value) and "fix it over SSH" in str(e.value)


def test_a_file_that_is_not_json_is_unusable(etc):
    write(etc, "{not json")
    with pytest.raises(UpdateSourceError, match="can't be read"):
        load(etc, owner=ME)


# --- whose the file is


def test_a_file_writable_by_others_or_the_group_is_refused(etc):
    path = write(etc, {"source": MIRROR})
    for mode in (0o664, 0o646):
        path.chmod(mode)
        with pytest.raises(UpdateSourceError) as e:
            load(etc, owner=ME)
        assert str(e.value) == NOT_ROOTS


def test_a_file_that_is_someone_elses_is_refused(etc):
    write(etc, {"source": MIRROR})
    with pytest.raises(UpdateSourceError) as e:
        load(etc, owner=ME + 1)
    assert str(e.value) in (NOT_ROOTS, DIR_NOT_ROOTS)


def test_a_link_is_refused_and_not_followed(etc, tmp_path):
    real = tmp_path / "real.json"
    real.write_text(json.dumps({"source": MIRROR}))
    real.chmod(0o644)
    os.symlink(real, etc / FILE_NAME)
    with pytest.raises(UpdateSourceError) as e:
        load(etc, owner=ME)
    assert str(e.value) == NOT_ROOTS


def test_a_folder_in_the_files_place_is_refused(etc):
    (etc / FILE_NAME).mkdir()
    with pytest.raises(UpdateSourceError):
        load(etc, owner=ME)


def test_etc_croom_writable_by_others_is_refused_even_without_the_file(etc):
    """Whoever can write /etc/croom could delete the file (back to GitHub, the hold gone) or put their own in its place."""
    etc.chmod(0o775)
    with pytest.raises(UpdateSourceError) as e:
        load(etc, owner=ME)
    assert str(e.value) == DIR_NOT_ROOTS


def test_the_control_service_reads_without_the_owner_checks(etc):
    path = write(etc, {"source": MIRROR}, mode=0o664)
    etc.chmod(0o775)
    assert load(etc, owner=None).url == MIRROR
    path.unlink()
    assert load(etc, owner=None) == UpdateSource()


# --- the rules


@pytest.mark.parametrize("name, ok", [
    ("main", True), ("release/2.4", True), ("v2.4.0", True), ("stable_1-x", True),
    ("", False), ("-x", False), ("/x", False), ("x/", False), ("a..b", False), ("x.lock", False), ("a//b", False), ("a/.b", False),
    (".x", False), ("a b", False), ("a~b", False), ("a^b", False), ("a:b", False), ("a@{b", False), ("x" * 101, False), (None, False),
])
def test_ref_names(name, ok):
    assert is_ref_name(name) is ok


def test_urls_are_normalized_for_comparing():
    same = ["https://git.example.org/it/croom.to.git", "https://GIT.example.org/it/croom.to", "https://git.example.org:443/it/croom.to/",
            "HTTPS://git.example.org/it/croom.to.git/"]
    assert len({normalized(u) for u in same}) == 1
    assert normalized("https://git.example.org/it/croom.to") != normalized("https://git.example.org/other/croom.to")
    assert normalized("https://git.example.org:8443/it/croom.to") != normalized("https://git.example.org/it/croom.to")
    assert normalized(GITHUB_URL) == "https://github.com/amirhmoradi/croom.to"


def test_check_url_answers_the_url_as_given():
    assert check_url(MIRROR, "source") == MIRROR
    with pytest.raises(UpdateSourceError):
        check_url("https://x.org/a b", "source")


# --- writing it (the root command's part)


def test_save_writes_the_file_whole_and_mode_644_and_none_removes_it(etc):
    source = UpdateSource(source=MIRROR, branch="stable", hold="v2.4.0", door_sign="none")
    save(etc, source)
    path = etc / FILE_NAME
    assert oct(path.stat().st_mode & 0o777) == "0o644"
    assert json.loads(path.read_text()) == {"source": MIRROR, "branch": "stable", "hold": "v2.4.0", "door_sign": "none"}
    assert load(etc, owner=ME) == source
    assert [p.name for p in etc.iterdir()] == [FILE_NAME]    # nothing left beside it
    save(etc, None)
    assert not path.exists()
    save(etc, None)                                         # removing what is not there is fine
