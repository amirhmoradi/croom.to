"""The room's versions from a git source that is not GitHub (croom.settings.git_source, spec 2026-12-07 updates from a mirror, section
3.4). Real git against a stand-in mirror over HTTPS (git http-backend, and git's dumb protocol for a server without filters), with a
test authority given to git by GIT_SSL_CAINFO: the system's store of authorities is not exercised here. Then a fake runner for what
real git can't be made to do on this machine (an older git, a clone someone else owns).

A note for whoever reads the 128 tests: with a git older than 2.44 (Debian bookworm's 2.39), a commit the mirror does not have reads
"Can't check for updates right now" rather than "not on the branch", because the presence check may fetch it and the mirror refuses.
That is on purpose (the update is refused either way): do not "fix" it."""

import os
import stat

import pytest

from croom.settings.git_source import FETCH_TIMEOUT_S, NO_LAZY_FETCH_FROM, GitSource, git_env
from croom.settings.github import CACHE_S, CANT_CHECK, GitHubError
from croom.settings.update_source import FEATURE_PATH
from tests.unit.settings.git_https_stand_in import GitMirror

ME = os.geteuid()


class Clock:
    def __init__(self):
        self.now = 1000.0

    def __call__(self):
        return self.now


@pytest.fixture
def mirror(tmp_path):
    with GitMirror(tmp_path / "mirror") as m:
        yield m


@pytest.fixture
def repo(mirror):
    return mirror.repository("it/croom.to")


def source(mirror, tmp_path, branch="main", name="it/croom.to", owner=None, clock=None, folder="room"):
    parent = tmp_path / folder
    parent.mkdir(mode=0o700, exist_ok=True)
    parent.chmod(0o700)
    return GitSource(mirror.url(name), branch, parent / "source.git", owner=owner, env=mirror.env, clock=clock or Clock())


# --- newest, the titles between, on the branch


def test_the_newest_commit_and_the_titles_between(mirror, repo, tmp_path):
    first = repo.commit("feat: the first")
    second = repo.commit("fix: the second\n\nA body that is not shown")
    third = repo.commit("feat(settings): the third")
    git = source(mirror, tmp_path)
    assert git.newest()["commit"] == third and git.newest()["title"] == "feat(settings): the third"
    between = git.compare(first, third)
    assert between["status"] == "ahead" and between["base"]["commit"] == first
    assert [c["title"] for c in between["commits"]] == ["feat(settings): the third", "fix: the second"] and between["more"] == 0
    assert between["commits"][1]["commit"] == second and between["commits"][0]["date"][:4].isdigit()
    assert git.compare(third, first)["status"] == "behind" and git.compare(third, third)["status"] == "identical"


def test_the_clone_has_commits_only_with_a_server_that_allows_filters(mirror, repo, tmp_path):
    repo.commit("feat: one", {"big.txt": "x" * 100_000})
    git = source(mirror, tmp_path)
    git.newest()
    config = (git.clone / "config").read_text()
    assert "partialclonefilter = tree:0" in config and "promisor = true" in config
    assert not list((git.clone / "objects").rglob("*.txt"))


def test_a_commit_on_the_branch_and_one_that_is_not(mirror, repo, tmp_path):
    on = repo.commit("feat: on main")
    elsewhere = repo.commit("feat: on a side branch", branch="side")
    git = source(mirror, tmp_path)
    assert git.on_branch(on) is True
    assert git.on_branch(elsewhere) is False          # the mirror has it, on another branch: git fetched it lazily, harmlessly
    assert git.on_branch("f" * 40) is False           # no such commit anywhere (git 2.44 or later says so for sure)
    assert git.on_branch("not a commit") is False


def test_another_branch_is_followed(mirror, repo, tmp_path):
    repo.commit("feat: on main")
    stable = repo.commit("feat: on stable", branch="stable")
    git = source(mirror, tmp_path, branch="stable")
    assert git.newest()["commit"] == stable and git.on_words == "stable of localhost"


def test_a_force_pushed_branch_is_seen_as_it_is_now(mirror, repo, tmp_path):
    first = repo.commit("feat: one")
    second = repo.commit("feat: two")
    git = source(mirror, tmp_path)
    assert git.on_branch(second, fresh=True)
    repo.reset(first)
    third = repo.commit("feat: rewritten")
    assert git.on_branch(second, fresh=True) is False and git.on_branch(third, fresh=True) is True


def test_answers_are_kept_10_minutes(mirror, repo, tmp_path):
    repo.commit("feat: one")
    clock = Clock()
    git = source(mirror, tmp_path, clock=clock)
    first = git.newest()["commit"]
    newer = repo.commit("feat: two")
    assert git.newest()["commit"] == first
    clock.now += CACHE_S + 1
    assert git.newest()["commit"] == newer


def test_a_tag_is_resolved_as_a_tag_never_as_a_branch(mirror, repo, tmp_path):
    first = repo.commit("feat: one")
    second = repo.commit("feat: two")
    repo.tag("v2.4.0", first)
    repo.tag("light", second, annotated=False)
    repo.branch_at("v9", second)          # a branch named like a tag
    repo.tag("v9", first)
    git = source(mirror, tmp_path)
    assert git.tag("v2.4.0") == first and git.tag("light") == second and git.tag("v9") == first
    assert git.tag("nope") is None
    repo.tag("v2.4.0", second)            # the mirror moves the tag: the hold follows it, after the 10 minutes an answer is kept
    assert git.tag("v2.4.0") == first
    git.refresh()                         # (the helper asks afresh)
    assert git.tag("v2.4.0") == second


def test_the_feature_mark_is_found_in_a_commit_that_has_it(mirror, repo, tmp_path):
    old = repo.commit("feat: before updates from a mirror")
    new = repo.commit("feat: updates from a mirror", {FEATURE_PATH: "# it reads the file\n"})
    git = source(mirror, tmp_path)
    git.newest()
    assert git.has_feature(new) is True and git.has_feature(old) is False


def test_the_summary_is_githubs_shape(mirror, repo, tmp_path):
    first = repo.commit("feat: one")
    second = repo.commit("feat: two")
    git = source(mirror, tmp_path)
    summary = git.summary(first)
    assert summary["newest"]["commit"] == second and summary["up_to_date"] is False and summary["error"] is None
    assert [c["title"] for c in summary["changes"]] == ["feat: two"] and summary["running"]["commit"] == first
    unknown = git.summary("e" * 40)       # a version the mirror does not know (built by hand): no list, no error
    assert unknown["newest"]["commit"] == second and unknown["changes"] is None and unknown["error"] is None


def test_a_server_without_filters_is_fetched_whole(tmp_path):
    with GitMirror(tmp_path / "dumb", dumb=True) as mirror:
        repo = mirror.repository("it/croom.to")
        first = repo.commit("feat: one")
        second = repo.commit("feat: two", {FEATURE_PATH: "x"})
        git = source(mirror, tmp_path)
        assert git.newest()["commit"] == second and git.on_branch(first) and git.has_feature(second)
        assert not any(path.endswith("/git-upload-pack") for path in mirror.requests)   # never the smart protocol


def test_a_source_that_does_not_answer_cant_check_and_the_failure_is_kept_a_minute(mirror, repo, tmp_path):
    repo.commit("feat: one")
    clock = Clock()
    git = source(mirror, tmp_path, name="it/nothing-here", clock=clock)
    with pytest.raises(GitHubError) as e:
        git.newest()
    assert str(e.value).startswith(CANT_CHECK)
    asked = len(mirror.requests)
    with pytest.raises(GitHubError):
        git.newest()
    assert len(mirror.requests) == asked
    assert git.summary(None)["error"] == CANT_CHECK


def test_a_redirect_to_plain_http_is_not_followed(mirror, repo, tmp_path):
    repo.commit("feat: one")
    mirror.redirect = "http://localhost:9"
    with pytest.raises(GitHubError):
        source(mirror, tmp_path).newest()


def test_a_wrong_authority_is_refused(mirror, repo, tmp_path):
    repo.commit("feat: one")
    git = GitSource(mirror.url("it/croom.to"), "main", tmp_path / "source.git", env={"GIT_SSL_CAINFO": "/dev/null"}, clock=Clock())
    with pytest.raises(GitHubError):
        git.newest()


def test_a_clone_for_another_source_or_branch_is_made_again(mirror, repo, tmp_path):
    a = repo.commit("feat: one")
    other = mirror.repository("other/croom.to")
    b = other.commit("feat: elsewhere")
    first = source(mirror, tmp_path)
    assert first.newest()["commit"] == a
    second = source(mirror, tmp_path, name="other/croom.to")
    assert second.newest()["commit"] == b and second.on_branch(a, fresh=True) is False


# --- the helper's clone: root's alone


def test_the_helpers_clone_is_checked_and_made_again_when_it_is_not_its_own(mirror, repo, tmp_path):
    repo.commit("feat: one")
    git = source(mirror, tmp_path, owner=ME, folder="admin")
    git.newest()
    planted = git.clone / "hooks" / "post-checkout"
    planted.parent.mkdir(exist_ok=True)
    planted.write_text("#!/bin/sh\ntouch /tmp/owned\n")
    os.chmod(planted, 0o777)               # something someone else could write
    git.refresh()
    assert not planted.exists()            # the clone was made again from nothing
    for root, dirs, files in os.walk(git.clone):
        for name in dirs + files:
            assert not stat.S_IMODE(os.lstat(os.path.join(root, name)).st_mode) & 0o022


def test_the_helpers_folder_must_be_mode_700(mirror, repo, tmp_path):
    repo.commit("feat: one")
    git = source(mirror, tmp_path, owner=ME, folder="admin")
    git.clone.parent.chmod(0o755)
    with pytest.raises(GitHubError, match="not root's alone"):
        git.newest()


def test_a_clone_owned_by_another_user_is_never_run_in(tmp_path):
    parent = tmp_path / "admin"
    parent.mkdir(mode=0o700)
    (parent / "source.git").mkdir()
    calls = []

    def run(args):
        calls.append(args)
        return 1, "fatal"

    git = GitSource("https://git.example.org/x.git", "main", parent / "source.git", run=run, owner=ME + 1)
    with pytest.raises(GitHubError):
        git.newest()
    assert calls == []


# --- with a fake runner


class FakeGit:
    """Answers git commands by their verb: `answers[verb]` is (code, output); `version` is what `git --version` says."""

    def __init__(self, version="2.39.5", **answers):
        self.version = version
        self.answers = answers
        self.calls = []

    def __call__(self, args):
        self.calls.append(args)
        if args == ["git", "--version"]:
            return 0, f"git version {self.version}\n"
        verb = next(a for a in args[args.index("git") + 1:] if not a.startswith("-") and "=" not in a and not a.startswith("/"))
        if verb == "clone":
            os.makedirs(args[-1], exist_ok=True)
            return 0, ""
        if verb == "config" and "--get" in args:
            key = args[-1]
            return (0, "https://git.example.org/x.git\n") if key.endswith(".url") else (0, "main\n")
        return self.answers.get(verb, (0, ""))


def fake(tmp_path, **kw):
    runner = FakeGit(**kw)
    return GitSource("https://git.example.org/x.git", "main", tmp_path / "source.git", run=runner, clock=Clock()), runner


def test_every_git_command_has_the_safe_environment_and_options(tmp_path):
    git, runner = fake(tmp_path, **{"merge-base": (0, "")})
    git.on_branch("a" * 40)
    commands = [c for c in runner.calls if "git" in c and c != ["git", "--version"]]
    assert commands
    for command in commands:
        assert command[:3] == ["env", "GIT_ALLOW_PROTOCOL=https", "GIT_TERMINAL_PROMPT=0"]
        assert "core.hooksPath=/dev/null" in command and "core.fsmonitor=false" in command
    merge = next(c for c in commands if "merge-base" in c)
    assert "GIT_NO_LAZY_FETCH=1" in merge
    assert git_env() == ["env", "GIT_ALLOW_PROTOCOL=https", "GIT_TERMINAL_PROMPT=0"]


def test_128_with_an_older_git_is_cant_check_not_absent(tmp_path):
    git, _ = fake(tmp_path, version="2.39.5", **{"merge-base": (128, "fatal: bad object"), "cat-file": (128, "fatal: unable to fetch")})
    with pytest.raises(GitHubError):
        git.on_branch("a" * 40)


def test_128_with_a_git_that_honours_no_lazy_fetch_and_an_absent_commit_is_not_on_the_branch(tmp_path):
    version = ".".join(str(n) for n in NO_LAZY_FETCH_FROM) + ".0"
    git, _ = fake(tmp_path, version=version, **{"merge-base": (128, "fatal: bad object"), "cat-file": (1, "")})
    assert git.on_branch("a" * 40) is False


def test_128_with_the_commit_present_is_a_failure(tmp_path):
    git, _ = fake(tmp_path, version="2.47.0", **{"merge-base": (128, "fatal: something broke"), "cat-file": (0, "")})
    with pytest.raises(GitHubError):
        git.on_branch("a" * 40)


def test_clone_and_fetch_get_the_long_timeout():
    assert FETCH_TIMEOUT_S >= 5 * 60
