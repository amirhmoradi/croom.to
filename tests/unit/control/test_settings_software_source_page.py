"""Settings › Software in the browser with an update source file (spec 2026-12-07 updates from a mirror): the line that says where
updates come from (set over SSH), a held version on the TV Pi's card, Move to for a hold older than the running version, and the warning
on Switch back when the release before would update from GitHub. GitHub is the real client on a fake transport; every screen fits 1280
by 800."""

import json

import pytest

from croom.settings.github import GitHub
from croom.settings.update_source import FILE_NAME
from tests.unit.control.test_page import PageServer, browser, fits  # noqa: F401  (browser is a fixture)
from tests.unit.control.test_settings_page import unlocked_page
from tests.unit.control.test_settings_software_page import A, B, ScriptedHelper, open_software, text
from tests.unit.settings.test_github import REPO, Transport, commit, compare

playwright = pytest.importorskip("playwright.sync_api")


class HeldHelper(ScriptedHelper):
    def __init__(self, previous_from_github=False):
        super().__init__()
        self.previous_from_github = previous_from_github

    async def call(self, job, **args):
        answer = await super().call(job, **args)
        if job == "version" and self.previous_from_github:
            answer = dict(answer, previous_from_github=True)
        return answer


def held_on_github(etc, hold="v2.4.0", target=A):
    etc.mkdir(exist_ok=True)
    (etc / FILE_NAME).write_text(json.dumps({"hold": hold}))
    answers = {f"{REPO}/git/ref/tags/{hold}": (200, {"object": {"type": "commit", "sha": target}}),
               f"{REPO}/compare/{target}...main": (200, compare(target, "main", [])),
               f"{REPO}/commits/{target}": (200, commit(target, "feat: the held one")),
               f"{REPO}/compare/{A}...{A}": (200, compare(A, A, [], status="identical")),
               f"{REPO}/compare/{B}...{A}": (200, compare(B, A, [], status="behind"))}
    return GitHub(fetch=Transport(answers))


def test_a_held_room_says_so_and_where_its_updates_come_from(browser, tmp_path):  # noqa: F811
    github = held_on_github(tmp_path / "etc")
    with PageServer(admin=HeldHelper(), github=github, update_source_dir=tmp_path / "etc") as server:
        page = unlocked_page(browser, server)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        open_software(page)
        assert text(page, ".software-newest") == "Up to date (held at v2.4.0)"
        assert text(page, ".software-source") == "Updates from GitHub, main, held at v2.4.0 (set over SSH)"
        assert "--update-source" in page.locator(".software-source").get_attribute("title")
        assert not page.locator(".software-update").is_visible()
        assert fits(page)
        assert errors == []
        page.close()


def test_a_hold_older_than_the_running_version_offers_move_to(browser, tmp_path):  # noqa: F811
    helper = HeldHelper(previous_from_github=True)
    helper.version = B
    github = held_on_github(tmp_path / "etc")
    with PageServer(admin=helper, github=github, update_source_dir=tmp_path / "etc") as server:
        page = unlocked_page(browser, server)
        open_software(page)
        assert text(page, ".software-newest") == "Held at v2.4.0 (aaaaaaa): older than the version it runs"
        assert text(page, ".software-update") == "Move to v2.4.0"
        assert text(page, ".software-back") == "Switch back to ccccccc (updates from GitHub)"
        assert "updates from GitHub again" in page.locator(".software-back").get_attribute("title")
        assert fits(page)
        page.click(".software-update")
        page.wait_for_function("document.querySelector('.software-message').textContent === 'Updating'", timeout=5000)
        assert ("update", {"commit": A}) in helper.calls
        page.close()


def test_without_the_file_the_page_is_as_it_was(browser, tmp_path):  # noqa: F811
    from tests.unit.control.test_settings_software_page import github
    with PageServer(admin=ScriptedHelper(), github=github(), update_source_dir=tmp_path / "etc") as server:
        page = unlocked_page(browser, server)
        open_software(page)
        assert not page.locator(".software-source").is_visible()
        assert text(page, ".software-newest") == "Newest: bbbbbbb, 30 Oct 2026" and text(page, ".software-update") == "Update"
        page.close()
