"""The touch Pi's agent and where it updates from (spec 2026-12-07 updates from a mirror, section 3.6): its own clone's origin and its
config's branch, never the TV Pi's word; an origin that is not https:// or a branch that is not a branch name refused at each update;
git's fetch with GIT_ALLOW_PROTOCOL=https and GIT_TERMINAL_PROMPT=0; words that name the source; the check-in says where it updates
from. The machine is fakes.py's."""

import json

import pytest

from tests.unit.kiosk_agent.fakes import URL, USER, A, B, Device, agent
from tests.unit.kiosk_agent.test_agent import allowed

MIRROR = "https://git.example.org/it/croom.to.git"


@pytest.fixture
def device(tmp_path):
    return Device(tmp_path)


def set_origin(device, url):
    device.paths.repo.mkdir(parents=True, exist_ok=True)
    (device.paths.repo / "config").write_text(f'[core]\n\tbare = true\n[remote "origin"]\n\turl = {url}\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n')


def set_branch(device, branch):
    device.paths.config.write_text(json.dumps({"url": URL, "user": USER, "branch": branch}))


def update(device, me, commit=B):
    me.checkin()          # the last job's end told to the room
    device.room.registry.queue(me.identity["id"], "update", {"commit": B})
    me.take({"id": "1" * 16, "type": "update", "args": {"commit": commit}})
    me.wait(5)
    return device.job()


def git_calls(runner):
    return [c for c in runner.calls if c[:1] == ["git"]]


def test_a_mirror_and_its_branch_are_fetched_with_gits_safe_environment(device):
    set_origin(device, MIRROR)
    set_branch(device, "stable")
    envs = []
    played = device.runner

    def runner(args, env=None, timeout=None):
        if args[:1] == ["git"] and "fetch" in args:
            envs.append(env)
        return played(args, env=env, timeout=timeout)
    device.runner = runner
    me = allowed(device)
    update(device, me)
    fetch, merge = git_calls(played)[:2]
    assert fetch[-1] == "+refs/heads/stable:refs/remotes/origin/stable"
    assert merge[-2:] == [B, "refs/remotes/origin/stable"]
    assert envs[0]["GIT_ALLOW_PROTOCOL"] == "https" and envs[0]["GIT_TERMINAL_PROMPT"] == "0"


def test_the_words_name_the_mirror(device):
    set_origin(device, MIRROR)
    set_branch(device, "stable")
    me = allowed(device)
    words = update(device, me, commit="d" * 40)["words"]
    assert "That version is not on stable of git.example.org" in words


def test_a_mirror_that_does_not_answer_is_named(device):
    set_origin(device, MIRROR)
    device.runner.offline = True
    me = allowed(device)
    assert "Can't reach git.example.org" in update(device, me)["words"]


@pytest.mark.parametrize("url", ["http://git.example.org/x.git", "file:///srv/x.git", "/srv/x.git", "ssh://git@x.org/x.git",
                                 "https://u:p@git.example.org/x.git", "https://git.example.org/x.git?a=1"])
def test_an_origin_that_is_not_https_is_refused_before_git_runs(device, url):
    set_origin(device, url)
    me = allowed(device)
    words = update(device, me)["words"]
    assert "This touch Pi's update source is not an https:// address: run install-kiosk.sh on it once more" in words
    assert git_calls(device.runner) == []


def test_a_branch_that_is_not_a_branch_name_is_refused(device):
    set_origin(device, MIRROR)
    set_branch(device, "../main")
    me = allowed(device)
    assert "update branch is not a branch name" in update(device, me)["words"]
    assert git_calls(device.runner) == []


def test_github_keeps_todays_words(device):
    set_origin(device, "https://github.com/amirhmoradi/croom.to.git")
    me = allowed(device)
    assert "That version is not on main on GitHub" in update(device, me, commit="d" * 40)["words"]


def test_the_checkin_says_where_it_updates_from(device):
    set_origin(device, MIRROR)
    set_branch(device, "stable")
    me = allowed(device)
    me.checkin()
    _, body, _ = device.room.posts[-1]
    assert body["source"] == {"url": MIRROR, "branch": "stable"}
    assert device.room.registry.get(me.identity["id"])["source"] == {"url": MIRROR, "branch": "stable"}


def test_an_origin_url_is_read_from_the_clones_config(tmp_path):
    repo = tmp_path / "repo.git"
    repo.mkdir()
    (repo / "config").write_text('[remote "upstream"]\n\turl = https://a.org/x.git\n[remote "origin"]\n\turl = https://b.org/y.git\n')
    assert agent.origin_url(repo) == "https://b.org/y.git"
    assert agent.origin_url(tmp_path / "none") is None
    assert agent.normalized_url("https://B.org:443/y.git/") == agent.normalized_url("https://b.org/y")


def test_a_source_url_by_the_rules():
    assert agent.is_source_url(MIRROR)
    for bad in ("http://x.org/a.git", "https://", "https://x.org/a b", "https://x.org/a#b", 7):
        assert not agent.is_source_url(bad)
    assert agent.is_branch_name("release/2.4") and not agent.is_branch_name("a..b")


def test_the_agent_from_before_says_nothing_and_is_taken_as_github(device):
    me = allowed(device, version=A)
    me.checkin()
    _, body, _ = device.room.posts[-1]
    assert "source" not in body
