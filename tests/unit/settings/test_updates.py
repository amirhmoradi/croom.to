"""The update policy (croom.settings.updates, spec 2026-12-07 updates from a mirror, sections 3.4 and 3.5): GitHub or a named source,
the hold (a tag resolved as a tag, or a commit), the target Update offers, what the helper checks before it installs a commit, and
GitHub's own answers for a hold (git/ref/tags, peeling an annotated tag; the feature mark through contents/). GitHub is the real client on
a fake transport; a named source is real git against the stand-in HTTPS mirror."""

import json
import os

import pytest

from croom.settings.github import CANT_CHECK, GitHub, GitHubError
from croom.settings.update_source import FEATURE_PATH, FILE_NAME
from croom.settings.updates import BEFORE_FEATURE, PolicyError, UpdatePolicy
from tests.unit.settings.git_https_stand_in import GitMirror
from tests.unit.settings.test_github import REPO, Transport, commit, compare

A, B, C = "a" * 40, "b" * 40, "c" * 40
ME = os.geteuid()


@pytest.fixture
def etc(tmp_path):
    folder = tmp_path / "etc"
    folder.mkdir()
    folder.chmod(0o755)
    return folder


def write(etc, data):
    path = etc / FILE_NAME
    path.write_text(json.dumps(data))
    path.chmod(0o644)


def on_github(answers, etc, owner=ME):
    transport = Transport(answers)
    return UpdatePolicy(GitHub(fetch=transport), etc, None, owner=owner), transport


# --- GitHub, the default


def test_without_the_file_the_check_is_todays_one_question_to_github(etc):
    policy, transport = on_github({f"{REPO}/compare/{B}...main": (200, compare(B, "main", []))}, etc)
    policy.check(B)
    assert transport.asked == [f"{REPO}/compare/{B}...main"]


def test_without_the_file_a_commit_off_main_is_refused_in_todays_words(etc):
    policy, _ = on_github({f"{REPO}/compare/{B}...main": (200, compare(B, "main", [], status="diverged"))}, etc)
    with pytest.raises(PolicyError, match="^That version is not on main on GitHub$"):
        policy.check(B)


def test_the_summary_without_the_file_is_githubs_with_the_source_shown(etc):
    policy, _ = on_github({f"{REPO}/commits/main": (200, commit(B, "feat: newest")),
                           f"{REPO}/compare/{A}...{B}": (200, compare(A, B, [commit(B, "feat: newest")]))}, etc)
    summary = policy.summary(A)
    assert summary["newest"]["commit"] == B and summary["changes"][0]["title"] == "feat: newest" and summary["error"] is None
    assert summary["source"]["github"] is True and summary["source"]["where"] == "GitHub" and summary["source"]["branch"] == "main"
    assert "--update-source" in summary["source"]["command"]
    assert policy.target() == B


# --- a hold, with GitHub


def tag_answers(tag="v2.4.0", target=A, annotated=True):
    if annotated:
        return {f"{REPO}/git/ref/tags/{tag}": (200, {"ref": f"refs/tags/{tag}", "object": {"type": "tag", "sha": "d" * 40}}),
                f"{REPO}/git/tags/{'d' * 40}": (200, {"object": {"type": "commit", "sha": target}})}
    return {f"{REPO}/git/ref/tags/{tag}": (200, {"ref": f"refs/tags/{tag}", "object": {"type": "commit", "sha": target}})}


def feature(sha, has=True):
    return {f"{REPO}/contents/{FEATURE_PATH}?ref={sha}": (200, {"name": "update_source.py"})} if has else {}


def test_a_held_tag_on_github_is_resolved_as_a_tag_and_peeled(etc):
    write(etc, {"hold": "v2.4.0"})
    answers = {**tag_answers(), f"{REPO}/compare/{A}...main": (200, compare(A, "main", [])), **feature(A),
               f"{REPO}/commits/{A}": (200, commit(A, "feat: the held one"))}
    policy, transport = on_github(answers, etc)
    assert policy.target() == A
    policy.check(A)
    assert not any("/commits/v2.4.0" in url for url in transport.asked)     # never commits/<ref>, which takes a branch too
    with pytest.raises(PolicyError, match=r"held at v2.4.0 \(aaaaaaa\): it installs that version only"):
        policy.check(B)


def test_a_light_tag_on_github(etc):
    write(etc, {"hold": "v1"})
    policy, _ = on_github({**tag_answers("v1", A, annotated=False), f"{REPO}/compare/{A}...main": (200, compare(A, "main", []))}, etc)
    assert policy.target() == A


def test_a_hold_that_is_not_there_or_not_on_the_branch_offers_nothing(etc):
    write(etc, {"hold": "v9"})
    policy, _ = on_github({}, etc)
    summary = policy.summary(A)
    assert summary["error"] == "The version this room is held at, v9, is not on main on GitHub" and summary["newest"] is None
    with pytest.raises(PolicyError, match="held at, v9, is not on main on GitHub"):
        policy.target()
    write(etc, {"hold": B})
    policy, _ = on_github({f"{REPO}/compare/{B}...main": (200, compare(B, "main", [], status="diverged"))}, etc)
    with pytest.raises(PolicyError, match="is not on main"):
        policy.check(B)


def test_with_a_hold_a_version_from_before_this_change_is_refused(etc):
    write(etc, {"hold": B})
    policy, _ = on_github({f"{REPO}/compare/{B}...main": (200, compare(B, "main", [])), **feature(B, has=False)}, etc)
    with pytest.raises(PolicyError) as e:
        policy.check(B)
    assert str(e.value) == BEFORE_FEATURE


def test_the_held_summary_older_than_the_running_one(etc):
    write(etc, {"hold": A})
    answers = {f"{REPO}/compare/{A}...main": (200, compare(A, "main", [])), f"{REPO}/commits/{A}": (200, commit(A, "feat: held")),
               f"{REPO}/compare/{B}...{A}": (200, compare(B, A, [], status="behind"))}
    policy, _ = on_github(answers, etc)
    summary = policy.summary(B)
    assert summary["held"] == {"name": A, "commit": A, "short": "aaaaaaa"} and summary["older"] is True
    assert summary["up_to_date"] is False and summary["newest"]["commit"] == A
    assert policy.summary(A)["up_to_date"] is True


def test_a_broken_file_offers_nothing_and_the_helper_refuses(etc):
    write(etc, {"source": "http://git.example.org/x.git"})
    policy, _ = on_github({}, etc)
    summary = policy.summary(A)
    assert "https://" in summary["error"] and summary["newest"] is None and summary["source"] is None
    with pytest.raises(PolicyError, match="https://"):
        policy.check(A)


def test_github_does_not_answer(etc):
    write(etc, {"hold": "v2.4.0"})
    transport = Transport({})
    transport.down = True
    policy = UpdatePolicy(GitHub(fetch=transport), etc, None, owner=ME)
    assert policy.summary(A)["error"] == CANT_CHECK
    with pytest.raises(GitHubError):
        policy.check(A)


# --- a named source


@pytest.fixture
def mirror(tmp_path):
    with GitMirror(tmp_path / "mirror") as m:
        yield m


def mirror_policy(mirror, etc, tmp_path, **more):
    write(etc, {"source": mirror.url("it/croom.to"), **more})
    admin = tmp_path / "admin"
    admin.mkdir(mode=0o700, exist_ok=True)
    return UpdatePolicy(GitHub(fetch=Transport({})), etc, admin / "source.git", owner=ME, env=mirror.env, clock=CLOCK)


class Clock:
    def __init__(self):
        self.now = 1000.0

    def __call__(self):
        return self.now


CLOCK = Clock()


def test_a_mirror_newest_titles_and_the_helpers_checks(mirror, etc, tmp_path):
    repo = mirror.repository("it/croom.to")
    old = repo.commit("feat: before")
    first = repo.commit("feat: updates from a mirror", {FEATURE_PATH: "x"})
    second = repo.commit("fix: after")
    side = repo.commit("feat: elsewhere", branch="side")
    policy = mirror_policy(mirror, etc, tmp_path)
    summary = policy.summary(first)
    assert summary["newest"]["commit"] == second and [c["title"] for c in summary["changes"]] == ["fix: after"]
    assert summary["source"]["where"] == "localhost" and summary["source"]["github"] is False and summary["source"]["door_sign"] == "none"
    assert policy.target() == second
    policy.check(second)
    with pytest.raises(PolicyError, match="^That version is not on main of localhost$"):
        policy.check(side)
    with pytest.raises(PolicyError) as e:
        policy.check(old)
    assert str(e.value) == BEFORE_FEATURE


def test_a_mirror_with_a_held_tag_that_moves(mirror, etc, tmp_path):
    repo = mirror.repository("it/croom.to")
    first = repo.commit("feat: one", {FEATURE_PATH: "x"})
    second = repo.commit("feat: two")
    repo.tag("v2.4.0", first)
    policy = mirror_policy(mirror, etc, tmp_path, hold="v2.4.0")
    assert policy.target() == first
    summary = policy.summary(first)
    assert summary["up_to_date"] is True and summary["held"]["commit"] == first
    with pytest.raises(PolicyError, match="held at v2.4.0"):
        policy.check(second)
    repo.tag("v2.4.0", second)
    assert policy.summary(first)["up_to_date"] is True          # what the source said is kept 10 minutes
    CLOCK.now += 11 * 60
    summary = policy.summary(first)
    assert summary["up_to_date"] is False and summary["newest"]["commit"] == second
    assert [c["title"] for c in summary["changes"]] == ["feat: two"]


def test_a_running_version_not_on_the_branch_any_more_is_said(mirror, etc, tmp_path):
    repo = mirror.repository("it/croom.to")
    first = repo.commit("feat: one", {FEATURE_PATH: "x"})
    second = repo.commit("feat: two")
    repo.reset(first)
    repo.commit("feat: rewritten")
    policy = mirror_policy(mirror, etc, tmp_path)
    assert policy.summary(second)["off_branch"] is True
    assert "off_branch" not in policy.summary(first)
