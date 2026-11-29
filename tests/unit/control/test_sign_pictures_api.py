"""The routes of the room's own photographs for the door sign (spec 2026-11-29 door sign photos): adding, listing and removing behind
the Settings PIN; the pictures themselves served to the sign without one; `sign_pictures` in the status; and `sign_background` naming
one of them.

An upload route on a page that is open on the local network is a way in, so most of this file is refusals: no PIN, a file too large
(by the length it states and by count), a file that is not a picture whatever its name says, a path in the name, the thirteenth
picture. The folder is a real one in a temporary directory; the conversion is the real one, run in the test's process, and in one test
as the room runs it, in a process of its own. Nothing here is tried on a Raspberry Pi."""

import json

import aiohttp
import pytest

from croom.control import service as control_service
from croom.settings.pin import PinStore
from croom.settings.sign_pictures import (
    FULL,
    GIF,
    MAX_PICTURE_BYTES,
    MAX_PICTURES,
    MOVING,
    NOT_A_PICTURE,
    TOO_LARGE,
    UNREADABLE,
    SignPictures,
    key_of,
)
from tests.unit.control.test_service import client_factory, make_service  # noqa: F401  (client_factory is a fixture)
from tests.unit.settings.test_sign_pictures import a_jpeg, a_png, a_webp, from_a_phone, here, png_header, webp_header

PIN = "1234"
LIST = "/api/settings/sign-pictures"


@pytest.fixture
def pins(tmp_path):
    store = PinStore(tmp_path / "settings-pin.json")
    store.set_pin(PIN)
    return store


@pytest.fixture
def unlocked(pins):
    return {"X-Croom-Unlock": pins.unlock(PIN)}


@pytest.fixture
def folder(tmp_path):
    return tmp_path / "data" / "sign-pictures"


def a_room(tmp_path, pins, folder, **more):
    return make_service(pin_store=pins, settings_file=str(tmp_path / "data" / "control-settings.json"),
                        pictures=SignPictures(folder, convert=here), **more)


@pytest.fixture
async def client(client_factory, tmp_path, pins, folder):  # noqa: F811
    return await client_factory(a_room(tmp_path, pins, folder))


def form(content, name="office.jpg", field="file", content_type="image/jpeg"):
    upload = aiohttp.FormData()
    upload.add_field(field, content, filename=name, content_type=content_type)
    return upload


async def add(client, unlocked, content, **how):
    return await client.post(LIST, data=form(content, **how), headers=unlocked)


async def words(response):
    return (await response.json())["error"]


async def status(client):
    return await (await client.get("/api/status")).json()


def files(folder):
    return sorted(p.name for p in folder.iterdir()) if folder.exists() else []


# --- The PIN

async def test_every_route_that_adds_lists_or_removes_asks_for_the_pin_first(client, folder, unlocked):
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    before = files(folder)
    for headers in ({}, {"X-Croom-Unlock": "not-a-token"}, {"X-Croom-Unlock": ""}):
        for method, path, kwargs in (("get", LIST, {}),
                                     ("post", LIST, {"data": form(a_jpeg(seed=2))}),
                                     ("post", LIST, {"data": form(b"<script>")}),
                                     ("post", LIST, {"json": {}}),
                                     ("post", f"{LIST}/{key}/remove", {"json": {}}),
                                     ("post", f"{LIST}/%2e%2e%2f%2e%2e%2fetc%2fpasswd/remove", {"json": {}})):
            response = await getattr(client, method)(path, headers=headers, **kwargs)
            assert response.status == 401 and await response.json() == {"error": "Enter the PIN", "locked": False}, (method, path)
    assert files(folder) == before                                          # nothing was added, nothing was removed
    assert (await status(client))["sign_pictures"] == [key]


async def test_a_locked_out_settings_refuses_them_too(client, pins, folder):
    for _ in range(5):
        with pytest.raises(Exception):
            pins.unlock("0000")
    response = await client.post(LIST, data=form(a_jpeg()))
    assert response.status == 423 and (await response.json())["locked"] is True
    assert (await client.get(LIST)).status == 423
    assert files(folder) == []


async def test_a_token_that_was_locked_again_adds_nothing(client, pins, unlocked, folder):
    pins.lock(unlocked["X-Croom-Unlock"])
    assert (await add(client, unlocked, a_jpeg())).status == 401
    assert files(folder) == []


# --- Adding

async def test_a_picture_added_is_listed_served_and_in_the_status(client, unlocked, folder):
    assert await (await client.get(LIST, headers=unlocked)).json() == {
        "pictures": [], "limit": 12, "max_bytes": 20 * 1024 * 1024, "background": "skyline"}
    assert (await status(client))["sign_pictures"] == []
    sent = a_jpeg(2400, 1600)
    response = await add(client, unlocked, sent)
    assert response.status == 201
    body = await response.json()
    key = key_of(sent)
    picture = {"key": key, "width": 1920, "height": 1280, "bytes": (folder / f"{key}.jpg").stat().st_size,
               "url": f"/api/sign/pictures/{key}.jpg", "small": f"/api/sign/pictures/{key}-small.jpg"}
    assert body == {"picture": picture, "added": True, "pictures": [picture], "limit": 12, "max_bytes": MAX_PICTURE_BYTES, "background": "skyline"}
    assert (await (await client.get(LIST, headers=unlocked)).json())["pictures"] == [picture]
    assert (await status(client))["sign_pictures"] == [key]                 # what the door sign screen under Options lists
    assert files(folder) == [f"{key}-small.jpg", f"{key}.jpg"]


async def test_the_picture_is_served_to_the_sign_without_a_pin_as_a_jpeg_and_nothing_else(client, unlocked, folder):
    sent = a_png(1280, 800)
    key = (await (await add(client, unlocked, sent, name="logo wall.png", content_type="image/png")).json())["picture"]["key"]
    for name in (f"{key}.jpg", f"{key}-small.jpg"):
        response = await client.get(f"/api/sign/pictures/{name}")          # no PIN: a door sign has none
        assert response.status == 200
        assert response.headers["Content-Type"] == "image/jpeg"
        assert response.headers["X-Content-Type-Options"] == "nosniff"
        assert response.headers["Cache-Control"] == "no-cache"              # a sign asks before it uses its copy, as for the pages' files
        served = await response.read()
        assert served[:3] == b"\xff\xd8\xff" and served == (folder / name).read_bytes()
        assert served != sent                                               # the picture written again, never the upload


async def test_the_same_file_twice_is_answered_with_the_picture_the_room_has(client, unlocked, folder):
    first = await add(client, unlocked, a_jpeg())
    again = await add(client, unlocked, a_jpeg(), name="another name.jpg")
    assert first.status == 201 and again.status == 200
    body = await again.json()
    assert body["added"] is False and body["picture"] == (await first.json())["picture"] and len(body["pictures"]) == 1
    assert len(files(folder)) == 2


async def test_every_kind_the_room_takes_is_kept_as_a_jpeg(client, unlocked, folder):
    for n, content in enumerate((a_jpeg(seed=1), a_png(seed=2), a_webp(seed=3), a_webp(seed=4, lossless=True), from_a_phone(a_jpeg(seed=5)))):
        response = await add(client, unlocked, content, name="x.bin", content_type="application/octet-stream")   # whatever it is called
        assert response.status == 201, await response.text()
        assert len((await response.json())["pictures"]) == n + 1
    for name in files(folder):
        assert (folder / name).read_bytes()[:3] == b"\xff\xd8\xff"
    upright = (await (await client.get(LIST, headers=unlocked)).json())["pictures"][-1]
    assert (upright["width"], upright["height"]) == (800, 1280)             # the phone's sideways picture was turned


async def test_the_room_runs_the_converter_in_a_process_of_its_own(client_factory, tmp_path, pins, unlocked):  # noqa: F811
    """As a room runs: no converter is handed in, so the service's own folder starts the real one, apart."""
    service = make_service(pin_store=pins, settings_file=str(tmp_path / "room" / "control-settings.json"))
    client = await client_factory(service)
    response = await add(client, unlocked, from_a_phone(a_jpeg(1600, 1200)))
    assert response.status == 201, await response.text()
    picture = (await response.json())["picture"]
    assert (picture["width"], picture["height"]) == (1200, 1600)
    folder = tmp_path / "room" / "sign-pictures"                             # beside the settings file: the data directory on a room
    assert files(folder) == [f"{picture['key']}-small.jpg", f"{picture['key']}.jpg"]
    kept = (folder / f"{picture['key']}.jpg").read_bytes()
    assert b"GPS" not in kept and b"Exif" not in kept                        # where the phone was is not in what the room keeps
    refused = await add(client, unlocked, b"GIF89a" + b"\x00" * 64)
    assert refused.status == 400 and await words(refused) == GIF


# --- Refusals

async def test_a_path_in_the_name_goes_nowhere(client, unlocked, folder, tmp_path):
    """The name a file is sent under is not used: not for the file the room writes, not for anything it shows."""
    names = ("../../../etc/cron.d/croom.jpg", "..\\..\\windows\\x.jpg", "/etc/passwd", "sign-pictures/../../control-settings.json",
             "own-0000000000000000.jpg", "a%00b.jpg", ".htaccess", "x" * 300 + ".jpg", "<img src=x onerror=alert(1)>.jpg")
    keys = []
    for n, name in enumerate(names):
        content = a_png(640, 360, seed=n)
        response = await add(client, unlocked, content, name=name)
        assert response.status == 201, (name, await response.text())
        body = await response.json()
        assert body["picture"]["key"] == key_of(content)
        assert not any(piece in json.dumps(body) for piece in ("etc", "cron", "windows", "htaccess", "onerror", "xxxx"))
        keys.append(body["picture"]["key"])
    assert files(folder) == sorted(f"{key}{end}" for key in keys for end in (".jpg", "-small.jpg"))
    everything = sorted(p.relative_to(tmp_path).as_posix() for p in tmp_path.rglob("*") if p.is_file())
    assert everything == sorted(["settings-pin.json"] + [f"data/sign-pictures/{name}" for name in files(folder)])   # nothing anywhere else


@pytest.mark.parametrize("content, name, stated, said", [
    (b"<?php system($_GET['c']); ?>", "holiday.jpg", "image/jpeg", NOT_A_PICTURE),
    (b"<!DOCTYPE html><script>fetch('/api/settings/restart', {method: 'POST'})</script>", "sign.png", "image/png", NOT_A_PICTURE),
    (b"<svg xmlns='http://www.w3.org/2000/svg' onload='alert(1)'/>", "logo.svg", "image/svg+xml", NOT_A_PICTURE),
    (b"#!/bin/sh\nreboot\n", "photo.jpeg", "image/jpeg", NOT_A_PICTURE),
    (b"PK\x03\x04" + b"\x00" * 100, "pictures.zip", "application/zip", NOT_A_PICTURE),
    (b"GIF89a" + b"\x00" * 100, "moving.gif", "image/gif", GIF),
    (webp_header(0x02), "moving.webp", "image/webp", MOVING),
    (png_header(320, 200), "small.png", "image/png", "This picture is too small for a sign: 320 by 200 pixels, and the room takes 640 by 360 or more"),
    (png_header(20000, 20000), "huge.png", "image/png", "This picture is too large: 20000 by 20000 pixels is 400 megapixels, and the room takes 50 at most"),
    (b"\xff\xd8\xff\xe0\x00\x10JFIF" + b"\x00" * 100, "broken.jpg", "image/jpeg", UNREADABLE),
    (b"", "empty.jpg", "image/jpeg", "Choose a picture to add"),
])
async def test_what_is_not_a_picture_the_room_takes_is_refused_in_words_and_nothing_is_kept(client, unlocked, folder, content, name, stated, said):
    response = await add(client, unlocked, content, name=name, content_type=stated)
    assert response.status == 400 and await words(response) == said
    assert files(folder) == [] and (await status(client))["sign_pictures"] == []


async def test_a_picture_that_begins_well_and_is_cut_off_is_never_kept_as_it_came(client, unlocked, folder):
    cut = a_png(1280, 800)[:300]
    response = await add(client, unlocked, cut)
    assert response.status == 400 and await words(response) == UNREADABLE
    assert files(folder) == []


class Counted(SignPictures):
    """The folder, counting what the route hands it: a file the route itself refuses never gets here."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.handed = []

    async def add(self, data):
        self.handed.append(len(data))
        return await super().add(data)


@pytest.fixture
async def counted(client_factory, tmp_path, pins, folder):  # noqa: F811
    pictures = Counted(folder, convert=here)
    client = await client_factory(make_service(pin_store=pins, settings_file=str(tmp_path / "data" / "control-settings.json"), pictures=pictures))
    return client, pictures


async def test_a_file_over_20_mb_is_refused_by_the_length_it_states_before_it_is_read(counted, unlocked, folder, monkeypatch):
    client, pictures = counted
    read = []
    real = control_service.web.Request.multipart
    monkeypatch.setattr(control_service.web.Request, "multipart", lambda self: read.append(self.path) or real(self))
    assert (await add(client, unlocked, a_jpeg())).status == 201 and read == [LIST] and len(pictures.handed) == 1   # a picture is read, and handed on
    over = a_jpeg()[:2000] + b"\x00" * (MAX_PICTURE_BYTES + 128 * 1024)
    assert TOO_LARGE == "This file is too large: a picture is 20 MB at most"
    try:
        response = await add(client, unlocked, over)
    except aiohttp.ClientError:
        response = None                                                     # refused so early that the connection closed under the upload
    if response is not None:
        assert response.status == 413 and await words(response) == TOO_LARGE
    assert read == [LIST] and len(pictures.handed) == 1                     # refused on its stated length: the form was never opened
    assert len(files(folder)) == 2 and len((await status(client))["sign_pictures"]) == 1


async def test_a_file_over_20_mb_that_states_no_length_is_refused_while_it_is_read(counted, unlocked, folder):
    client, pictures = counted
    """Sent in pieces with no Content-Length (as a script would to get past the first check): the room counts what it reads."""
    boundary = "croom-test-boundary"
    head = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"big.jpg\"\r\n"
            "Content-Type: image/jpeg\r\n\r\n").encode()

    async def pieces():
        yield head + a_jpeg()[:2000]
        for _ in range(MAX_PICTURE_BYTES // (1024 * 1024) + 2):
            yield b"\x00" * (1024 * 1024)
        yield f"\r\n--{boundary}--\r\n".encode()

    headers = dict(unlocked, **{"Content-Type": f"multipart/form-data; boundary={boundary}"})
    try:
        response = await client.post(LIST, data=pieces(), headers=headers)
    except aiohttp.ClientError:
        response = None                                                     # the room hung up on the rest of it
    if response is not None:
        assert response.status == 413 and await words(response) == TOO_LARGE
    assert pictures.handed == []                                            # refused by the route's own count: the folder was never handed it
    assert files(folder) == [] and (await status(client))["sign_pictures"] == []


async def test_what_is_not_a_form_upload_is_refused(client, unlocked, folder):
    response = await client.post(LIST, data=a_jpeg(), headers=dict(unlocked, **{"Content-Type": "image/jpeg"}))
    assert response.status == 415 and "form upload" in await words(response)
    response = await client.post(LIST, json={"file": "x"}, headers=unlocked)
    assert response.status == 415
    response = await add(client, unlocked, a_jpeg(), field="picture")       # a form with no field named file
    assert response.status == 400 and await words(response) == "Choose a picture to add"
    response = await client.post(LIST, data=b"--x\r\nnot a form", headers=dict(unlocked, **{"Content-Type": "multipart/form-data; boundary=x"}))
    assert response.status == 400
    assert files(folder) == []


async def test_the_thirteenth_picture_is_refused_until_one_is_removed(client, unlocked, folder):
    for n in range(MAX_PICTURES):
        assert (await add(client, unlocked, a_png(640, 360, seed=n))).status == 201
    response = await add(client, unlocked, a_png(640, 360, seed=100))
    assert response.status == 409 and await words(response) == FULL
    assert len(files(folder)) == 24
    first = (await status(client))["sign_pictures"][0]
    assert (await client.post(f"{LIST}/{first}/remove", json={}, headers=unlocked)).status == 200
    assert (await add(client, unlocked, a_png(640, 360, seed=100))).status == 201
    assert len((await status(client))["sign_pictures"]) == 12


async def test_a_room_with_nowhere_to_keep_pictures_says_so(client_factory, pins, unlocked):  # noqa: F811
    client = await client_factory(make_service(pin_store=pins))            # no settings file, no folder: a service made by hand
    assert (await (await client.get(LIST, headers=unlocked)).json())["pictures"] == []
    response = await add(client, unlocked, a_jpeg())
    assert response.status == 503 and await words(response) == "This room has nowhere to keep pictures of its own"
    assert (await status(client))["sign_pictures"] == []
    assert (await client.get("/api/sign/pictures/own-0123456789abcdef.jpg")).status == 404


async def test_a_disk_that_refuses_is_said_and_the_room_goes_on(client_factory, tmp_path, pins, unlocked, folder):  # noqa: F811
    folder.parent.mkdir(parents=True)
    folder.write_text("a file where the folder should be")
    client = await client_factory(a_room(tmp_path, pins, folder))
    response = await add(client, unlocked, a_jpeg())
    assert response.status == 500 and (await words(response)).startswith("The picture could not be saved: ")
    assert (await status(client))["sign_pictures"] == []


# --- The open route's names

async def test_the_open_route_answers_two_names_per_picture_and_no_other(client, unlocked, folder, tmp_path):
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    (folder / "secret.txt").write_text("not for the hallway")
    (folder.parent / "control-settings.json").write_text("{}")
    for name in ("secret.txt", "..%2Fcontrol-settings.json", "%2e%2e%2f%2e%2e%2fsettings-pin.json", "..%2F..%2F..%2F..%2Fetc%2Fpasswd",
                 f"{key}", f"{key}.JPG", f"{key}.jpeg", f"{key}.jpg.txt", f"{key}-large.jpg", f"{key}.jpg%00.txt", f"x{key}.jpg",
                 "own-0000000000000000.jpg", "skyline.jpg", f"{key}.jpg%2F..%2Fsecret.txt", f"%2e%2e/sign-pictures/{key}.jpg", "."):
        response = await client.get(f"/api/sign/pictures/{name}")
        assert response.status == 404, name
        assert b"not for the hallway" not in await response.read()
    assert (await client.get(f"/api/sign/pictures/{key}.jpg/extra")).status == 404
    assert (await client.post(f"/api/sign/pictures/{key}.jpg", json={})).status == 405   # it is read, never written
    assert (await client.get(f"/api/sign/pictures/{key}.jpg")).status == 200


async def test_a_picture_whose_file_went_missing_is_not_found(client, unlocked, folder):
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    (folder / f"{key}.jpg").unlink()
    assert (await client.get(f"/api/sign/pictures/{key}.jpg")).status == 404


# --- Choosing, and removing

async def test_the_sign_is_given_one_of_the_rooms_own_pictures_through_the_setting(client, unlocked):
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    response = await client.post("/api/settings", json={"sign_background": key})   # outside the PIN, as the built-in ones are chosen
    assert response.status == 200 and (await response.json())["sign_background"] == key
    assert (await status(client))["settings"]["sign_background"] == key
    assert (await (await client.get(LIST, headers=unlocked)).json())["background"] == key
    back = await client.post("/api/settings", json={"sign_background": "capitol"})
    assert back.status == 200 and (await status(client))["settings"]["sign_background"] == "capitol"


@pytest.mark.parametrize("value", ["own-0123456789abcdef", "own-", "own-xyz", "own-0123456789ABCDEF", "own-0123456789abcdef.jpg",
                                   "../own-0123456789abcdef", "own-0123456789abcdef0", "holiday"])
async def test_a_picture_the_room_does_not_have_cannot_be_chosen(client, unlocked, value):
    await add(client, unlocked, a_jpeg())
    response = await client.post("/api/settings", json={"sign_background": value})
    assert response.status == 400
    said = await words(response)
    if value == "own-0123456789abcdef":
        assert said == "The room no longer has that picture: choose another"
    else:
        assert value in said and "skyline" in said and "one of the room's own pictures" in said
    assert (await status(client))["settings"]["sign_background"] == "skyline"


async def test_removing_a_picture_takes_it_from_the_room(client, unlocked, folder):
    one = (await (await add(client, unlocked, a_jpeg(seed=1))).json())["picture"]["key"]
    two = (await (await add(client, unlocked, a_jpeg(seed=2))).json())["picture"]["key"]
    response = await client.post(f"{LIST}/{one}/remove", json={}, headers=unlocked)
    assert response.status == 200
    body = await response.json()
    assert [p["key"] for p in body["pictures"]] == [two] and body["settings"]["sign_background"] == "skyline"
    assert files(folder) == [f"{two}-small.jpg", f"{two}.jpg"]
    assert (await status(client))["sign_pictures"] == [two]
    assert (await client.get(f"/api/sign/pictures/{one}.jpg")).status == 404
    assert (await client.get(f"/api/sign/pictures/{one}-small.jpg")).status == 404
    again = await client.post(f"{LIST}/{one}/remove", json={}, headers=unlocked)
    assert again.status == 404 and await words(again) == "The room has no such picture"


async def test_removing_the_picture_on_the_sign_puts_the_sign_back_to_the_default(client, unlocked, tmp_path):
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    await client.post("/api/settings", json={"sign_background": key, "sign_scores": ["texas"]})
    body = await (await client.post(f"{LIST}/{key}/remove", json={}, headers=unlocked)).json()
    assert body["settings"]["sign_background"] == "skyline" and body["settings"]["sign_scores"] == ["texas"]
    assert body["background"] == "skyline" and body["pictures"] == []
    assert (await status(client))["settings"]["sign_background"] == "skyline"
    kept = json.loads((tmp_path / "data" / "control-settings.json").read_text())
    assert kept["sign_background"] == "skyline"                             # and it is the file's too: a restart does not bring the key back


@pytest.mark.parametrize("key", ["skyline", "plain", "own-0123456789abcdef", "..", "%2e%2e%2f%2e%2e", "own-0123456789abcdef.jpg"])
async def test_removing_what_is_not_one_of_the_rooms_pictures_removes_nothing(client, unlocked, folder, key):
    kept = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    (folder / "secret.txt").write_text("x")
    response = await client.post(f"{LIST}/{key}/remove", json={}, headers=unlocked)
    assert response.status == 404
    assert files(folder) == sorted([f"{kept}-small.jpg", f"{kept}.jpg", "secret.txt"])


async def test_a_removal_the_folder_refuses_half_way_does_not_leave_the_sign_on_a_picture_that_is_gone(client, unlocked, folder, monkeypatch):
    from pathlib import Path

    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    await client.post("/api/settings", json={"sign_background": key})
    real = Path.unlink

    def small_one_stays(self, *args, **kwargs):
        if self.name.endswith("-small.jpg"):
            raise OSError(5, "Input/output error")
        return real(self, *args, **kwargs)

    monkeypatch.setattr(Path, "unlink", small_one_stays)
    response = await client.post(f"{LIST}/{key}/remove", json={}, headers=unlocked)
    assert response.status == 500 and await words(response) == "The picture could not be removed: Input/output error"
    now = await status(client)
    assert now["sign_pictures"] == [] and now["settings"]["sign_background"] == "skyline"   # gone, so the sign is not left asking for it
    assert (await client.get(f"/api/sign/pictures/{key}.jpg")).status == 404


async def test_removing_is_a_json_post_so_a_form_on_another_site_cannot_do_it(client, unlocked, folder):
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    response = await client.post(f"{LIST}/{key}/remove", data="x=1", headers=unlocked)
    assert response.status == 415 and len(files(folder)) == 2


async def test_a_room_that_starts_without_the_picture_its_setting_names_shows_the_default(client_factory, tmp_path, pins, folder):  # noqa: F811
    """The settings file names a picture that is no longer in the folder (removed by hand, a disk put back from before): the room
    starts on the default, and says so in the status, rather than send its signs after a picture that is not there."""
    (tmp_path / "data").mkdir()
    (tmp_path / "data" / "control-settings.json").write_text(json.dumps({"sign_background": "own-0123456789abcdef", "sign_scores": ["texas"]}))
    client = await client_factory(a_room(tmp_path, pins, folder))
    now = await status(client)
    assert now["settings"]["sign_background"] == "skyline" and now["settings"]["sign_scores"] == ["texas"] and now["sign_pictures"] == []


async def test_a_room_that_restarts_finds_its_pictures_and_its_choice_again(client_factory, tmp_path, pins, unlocked, folder):  # noqa: F811
    client = await client_factory(a_room(tmp_path, pins, folder))
    key = (await (await add(client, unlocked, a_jpeg())).json())["picture"]["key"]
    await client.post("/api/settings", json={"sign_background": key})
    again = await client_factory(a_room(tmp_path, pins, folder))
    now = await status(again)
    assert now["sign_pictures"] == [key] and now["settings"]["sign_background"] == key
    assert (await again.get(f"/api/sign/pictures/{key}.jpg")).status == 200


def test_a_room_keeps_its_pictures_in_its_data_directory(tmp_path):
    """What `croom` builds from the config: the folder is sign-pictures in the data directory (/var/lib/croom on a room), which is the
    room software's own, so no root helper has a part in it."""
    from croom.core.config import Config

    config = Config.from_dict({"room": {"name": "Lab"}})
    config.data_dir = str(tmp_path / "var-lib-croom")
    service = control_service.ControlService.from_config(config)
    assert service.config["sign_pictures_dir"] == str(tmp_path / "var-lib-croom" / "sign-pictures")
    assert service._pictures.directory == tmp_path / "var-lib-croom" / "sign-pictures"
