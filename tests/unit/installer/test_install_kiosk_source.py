"""install-kiosk.sh and the table Pi's update source (spec 2026-12-07 updates from a mirror, section 3.6): KIOSK_REPO_URL must be an
https:// address (no user or password, query or fragment), KIOSK_BRANCH a branch name; a branch other than main goes into the agent's
config.json; with neither, the agent's config is as it was. Run on a temporary folder with a stand-in systemctl (test_install_kiosk_script's
KioskPi)."""

import json
import subprocess

import pytest

from tests.unit.installer.test_install_kiosk_script import KioskPi, me

MIRROR = "https://git.example.org/it/croom.to.git"


def test_a_mirror_and_a_branch_are_the_agents_source(tmp_path):
    pi = KioskPi(tmp_path)
    result = pi.run(KIOSK_REPO_URL=MIRROR, KIOSK_BRANCH="stable")
    assert result.returncode == 0, result.stderr
    origin = subprocess.check_output(["git", "-C", str(pi.opt / "repo.git"), "remote", "get-url", "origin"], text=True).strip()
    assert origin == MIRROR
    assert json.loads((pi.state / "config.json").read_text()) == {"url": "http://croom-room-3.local:8080/", "user": me(),
                                                                   "branch": "stable"}


def test_main_is_not_written(tmp_path):
    pi = KioskPi(tmp_path)
    assert pi.run(KIOSK_REPO_URL=MIRROR, KIOSK_BRANCH="main").returncode == 0
    assert "branch" not in json.loads((pi.state / "config.json").read_text())


@pytest.mark.parametrize("url", ["http://git.example.org/x.git", "git://git.example.org/x.git", "ssh://git@git.example.org/x.git",
                                 "/srv/croom.git", "file:///srv/croom.git", "https://me:pw@git.example.org/x.git",
                                 "https://git.example.org/x.git?a=1", "https://git.example.org/x.git#main", "https://"])
def test_an_address_that_is_not_https_is_refused_before_anything_changes(tmp_path, url):
    pi = KioskPi(tmp_path)
    result = pi.run(KIOSK_REPO_URL=url)
    assert result.returncode != 0 and "KIOSK_REPO_URL must be an https:// address" in result.stderr + result.stdout
    assert not (pi.opt / "repo.git").exists()


@pytest.mark.parametrize("branch", ["../main", "-x", "a..b", "x.lock", "a b", "x/"])
def test_a_branch_that_is_not_a_branch_name_is_refused(tmp_path, branch):
    pi = KioskPi(tmp_path)
    result = pi.run(KIOSK_BRANCH=branch)
    assert result.returncode != 0 and "KIOSK_BRANCH must be a branch name" in result.stderr + result.stdout
    assert not (pi.opt / "repo.git").exists()
