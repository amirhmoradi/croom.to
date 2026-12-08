"""Settings › Software with an update source file (spec 2026-12-07 updates from a mirror): the cards show where updates come from and the
command to change it; a hold is what Update and Update all offer; a touch Pi whose agent updates from another source is offered nothing,
with the words; the TV Pi's card warns when switching back would bring the room back to GitHub. The helper is its real jobs on a temporary
machine (test_settings_software_api's), GitHub the real client on a fake transport; the file sits in the helper's /etc/croom."""

import json

import pytest

from croom.settings.checkin import Registry
from croom.settings.github import GitHub
from croom.settings.update_source import FILE_NAME
from tests.unit.control.test_devices_api import HEADER, TOUCH, checkin_body
from tests.unit.control.test_service import StubMeeting, client_factory, make_service  # noqa: F401  (client_factory is a fixture)
from tests.unit.control.test_settings_software_api import A, B, P, Helper, pins, unlocked  # noqa: F401  (fixtures)
from tests.unit.settings.test_checkin import Clock, Ids
from tests.unit.settings.test_github import NEWEST, REPO, Transport, commit, compare

MIRROR = "https://git.example.org/it/croom.to.git"


@pytest.fixture
def registry():
    return Registry(None, clock=Clock(), new_id=Ids())


@pytest.fixture
def helper(tmp_path):
    return Helper(tmp_path)


def write(helper, data):
    path = helper.paths.config_dir / FILE_NAME
    path.write_text(json.dumps(data))
    path.chmod(0o644)
    helper.paths.config_dir.chmod(0o755)


def service(pins, registry, helper, answers, tmp_path):  # noqa: F811
    return make_service(pin_store=pins, registry=registry, admin=helper, github=GitHub(fetch=Transport(answers)), meeting=StubMeeting(),
                        update_source_dir=str(helper.paths.config_dir), data_dir=str(tmp_path / "data"))


async def join(client, registry, version, source=None):
    body = checkin_body(version)
    if source:
        body["source"] = source
    await client.post("/api/devices/checkin", json=body, headers=HEADER)
    registry.allow(TOUCH)


def held_answers():
    return {f"{REPO}/compare/{A}...main": (200, compare(A, "main", [])), f"{REPO}/commits/{A}": (200, commit(A, "feat: the held one")),
            f"{REPO}/compare/{A}...{A}": (200, compare(A, A, [], status="identical")),
            f"{REPO}/compare/{B}...{A}": (200, compare(B, A, [], status="behind"))}


async def test_without_the_file_the_card_says_github_and_main(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    client = await client_factory(service(pins, registry, helper, dict(NEWEST), tmp_path))
    tv = (await (await client.get("/api/settings/software", headers=unlocked)).json())["tv"]
    assert tv["source"]["github"] is True and tv["source"]["branch"] == "main" and tv["source"]["hold"] is None
    assert tv["source"]["command"].startswith("sudo ") and "--update-source" in tv["source"]["command"]
    assert "previous_from_github" not in tv


async def test_a_hold_is_what_update_all_offers(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"hold": A})
    client = await client_factory(service(pins, registry, helper, held_answers(), tmp_path))
    await join(client, registry, B)
    answer = await (await client.get("/api/settings/software", headers=unlocked)).json()
    tv, touch = answer["tv"], answer["devices"][0]
    assert tv["up_to_date"] is True and tv["held"]["commit"] == A and tv["source"]["hold"] == A
    assert touch["up_to_date"] is False and touch["older"] is True and touch["newest"]["commit"] == A
    response = await client.post("/api/settings/software/update-all", json={}, headers=unlocked)
    assert (await response.json()) == {"updating": [TOUCH], "errors": [], "commit": A}
    assert registry.get(TOUCH)["job"]["args"] == {"commit": A}


async def test_a_hold_that_is_not_there_offers_nothing(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"hold": "v9"})
    client = await client_factory(service(pins, registry, helper, {}, tmp_path))
    tv = (await (await client.get("/api/settings/software", headers=unlocked)).json())["tv"]
    assert tv["error"] == "The version this room is held at, v9, is not on main on GitHub" and tv["newest"] is None
    response = await client.post("/api/settings/software/update-all", json={}, headers=unlocked)
    assert response.status == 409 and "held at, v9" in (await response.json())["error"]


async def test_a_touch_pi_updating_from_elsewhere_is_offered_nothing(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"source": MIRROR})
    client = await client_factory(service(pins, registry, helper, {}, tmp_path))
    await join(client, registry, A)          # an agent that says nothing: GitHub and main
    response = await client.post("/api/settings/software/update", json={"device": TOUCH, "commit": B}, headers=unlocked)
    words = (await response.json())["error"]
    assert response.status == 409 and words == (
        "The touch Pi updates from https://github.com/amirhmoradi/croom.to, main; the TV Pi from https://git.example.org/it/croom.to, "
        "main: run install-kiosk.sh on it with KIOSK_REPO_URL")
    assert registry.get(TOUCH)["job"] is None


async def test_two_repositories_on_one_server_do_not_match(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"source": MIRROR})
    client = await client_factory(service(pins, registry, helper, {}, tmp_path))
    await join(client, registry, A, {"url": "https://git.example.org/other/croom.to.git", "branch": "main"})
    response = await client.post("/api/settings/software/update", json={"device": TOUCH, "commit": B}, headers=unlocked)
    assert response.status == 409 and "other/croom.to" in (await response.json())["error"]


async def test_the_same_source_written_differently_matches(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    client = await client_factory(service(pins, registry, helper, dict(NEWEST), tmp_path))
    await join(client, registry, A, {"url": "https://GitHub.com/amirhmoradi/croom.to/", "branch": "main"})
    response = await client.post("/api/settings/software/update", json={"device": TOUCH, "commit": B}, headers=unlocked)
    assert response.status == 200
    assert "source_differs" not in (await (await client.get("/api/settings/software", headers=unlocked)).json())["devices"][0]


async def test_the_card_warns_before_switching_back_to_a_release_that_would_update_from_github(  # noqa: F811
        client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"hold": A})
    client = await client_factory(service(pins, registry, helper, held_answers(), tmp_path))
    tv = (await (await client.get("/api/settings/software", headers=unlocked)).json())["tv"]
    assert tv["previous"] == P and tv["previous_from_github"] is True


async def test_a_broken_file_is_said_on_the_card(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"source": "http://git.example.org/x.git"})
    client = await client_factory(service(pins, registry, helper, {}, tmp_path))
    tv = (await (await client.get("/api/settings/software", headers=unlocked)).json())["tv"]
    assert "https://" in tv["error"] and tv["source"] is None


async def test_the_touch_pis_card_says_it_updates_from_elsewhere(client_factory, pins, registry, helper, unlocked, tmp_path):  # noqa: F811
    write(helper, {"source": MIRROR})
    client = await client_factory(service(pins, registry, helper, {}, tmp_path))
    await join(client, registry, A, {"url": "https://git.example.org/other/croom.to.git", "branch": "main"})
    card = (await (await client.get("/api/settings/software", headers=unlocked)).json())["devices"][0]
    assert card["source_differs"].startswith("The touch Pi updates from https://git.example.org/other/croom.to, main; the TV Pi from ")
