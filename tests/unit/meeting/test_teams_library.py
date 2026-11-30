"""
Microsoft's calling library on the room (spec 2026-11-29 Teams, decision 3): downloaded only when asked, checked against the hash
Croom names, and only its script and its licence kept. A local stand-in for npm's registry serves archives made here; nothing reaches
npm, and Microsoft's library is never part of the tests.
"""

import io
import json
import tarfile

import pytest
from aiohttp import web

from croom.meeting import teams_library
from croom.meeting.teams_library import (
    INTEGRITY,
    TARBALL,
    VERSION,
    TeamsLibraryError,
    bundle_path,
    download,
    integrity_of,
    library_dir,
    library_state,
    unpack,
)


def archive(members):
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w:gz") as tar:
        for name, content in members.items():
            info = tarfile.TarInfo(name)
            if content is None:            # a link, where a file should be
                info.type = tarfile.SYMTYPE
                info.linkname = "/etc/passwd"
                tar.addfile(info)
                continue
            info.size = len(content)
            tar.addfile(info, io.BytesIO(content))
    return buffer.getvalue()


GOOD = {"package/package.json": b'{"name": "@azure/communication-calling"}', "package/dist/sdk.bundle.js": b"window.library = 1;",
        "package/dist-esm/sdk.bundle.js": b"export {}", "package/LICENSE": b"MICROSOFT SOFTWARE LICENSE TERMS",
        "package/../../escape.js": b"no", "/etc/croom/evil": b"no"}


class TestThePinnedVersion:
    def test_croom_names_one_version_its_npm_address_and_its_hash(self):
        assert VERSION == "2.0.0"
        assert TARBALL == "https://registry.npmjs.org/@azure/communication-calling/-/communication-calling-2.0.0.tgz"
        assert INTEGRITY.startswith("sha512-") and len(INTEGRITY) == len("sha512-") + 88


class TestUnpacking:
    def test_only_the_script_and_the_licence_are_taken(self):
        data = archive(GOOD)
        files = unpack(data, integrity_of(data))
        assert files == {"sdk.bundle.js": b"window.library = 1;", "LICENSE": b"MICROSOFT SOFTWARE LICENSE TERMS"}

    def test_a_file_that_is_not_the_one_npm_published_is_refused(self):
        with pytest.raises(TeamsLibraryError, match="not @azure/communication-calling 2.0.0 as npm published it: nothing was kept"):
            unpack(archive(GOOD), INTEGRITY)

    def test_an_archive_without_the_library_is_refused(self):
        data = archive({"package/LICENSE": b"terms", "package/dist/sdk.bundle.js": None})
        with pytest.raises(TeamsLibraryError, match="does not hold the library"):
            unpack(data, integrity_of(data))

    def test_something_that_is_not_an_archive_is_refused(self):
        data = b"<html>a proxy's page</html>"
        with pytest.raises(TeamsLibraryError, match="could not be read"):
            unpack(data, integrity_of(data))


class Registry:
    def __init__(self, body, status=200):
        self.body, self.status, self.asked = body, status, []

    async def start(self):
        async def tarball(request):
            self.asked.append(request.path)
            return web.Response(body=self.body, status=self.status, content_type="application/octet-stream")

        app = web.Application()
        app.router.add_get("/{tail:.*}", tarball)
        self.runner = web.AppRunner(app)
        await self.runner.setup()
        site = web.TCPSite(self.runner, "127.0.0.1", 0)
        await site.start()
        return f"http://127.0.0.1:{self.runner.addresses[0][1]}/@azure/communication-calling/-/communication-calling-2.0.0.tgz"

    async def stop(self):
        await self.runner.cleanup()


class TestDownloading:
    async def test_the_room_keeps_the_library_and_settings_says_so(self, tmp_path):
        data = archive(GOOD)
        registry = Registry(data)
        url = await registry.start()
        try:
            assert library_state(tmp_path)["installed"] is False and bundle_path(tmp_path) is None
            state = await download(tmp_path, url, integrity_of(data))
        finally:
            await registry.stop()
        assert state["installed"] is True and state["version"] == "2.0.0" and state["saved"]
        assert bundle_path(tmp_path) == library_dir(tmp_path) / "sdk.bundle.js"
        assert sorted(p.name for p in library_dir(tmp_path).iterdir()) == ["LICENSE", "saved.json", "sdk.bundle.js"]
        assert json.loads((library_dir(tmp_path) / "saved.json").read_text())["version"] == "2.0.0"
        assert not (tmp_path / "escape.js").exists() and not any(p.name.startswith(".download-") for p in library_dir(tmp_path).parent.iterdir())

    async def test_an_archive_as_large_as_the_real_one_is_read_to_its_end(self, tmp_path):
        import os

        big = os.urandom(4 * 1024 * 1024)        # (random bytes do not compress: the archive is as large as they are)
        data = archive(dict(GOOD, **{"package/dist/sdk.bundle.js": big}))
        registry = Registry(data)
        url = await registry.start()
        try:
            await download(tmp_path, url, integrity_of(data))
        finally:
            await registry.stop()
        assert (library_dir(tmp_path) / "sdk.bundle.js").read_bytes() == big

    async def test_a_wrong_file_leaves_the_library_the_room_had(self, tmp_path):
        good = archive(GOOD)
        registry = Registry(good)
        url = await registry.start()
        try:
            await download(tmp_path, url, integrity_of(good))
            registry.body = archive(dict(GOOD, **{"package/dist/sdk.bundle.js": b"window.somethingElse = 1;"}))
            with pytest.raises(TeamsLibraryError, match="nothing was kept"):
                await download(tmp_path, url, integrity_of(good))
        finally:
            await registry.stop()
        assert (library_dir(tmp_path) / "sdk.bundle.js").read_bytes() == b"window.library = 1;"

    async def test_npm_s_refusal_and_an_unreachable_registry_are_said(self, tmp_path):
        registry = Registry(b"Not found", status=404)
        url = await registry.start()
        try:
            with pytest.raises(TeamsLibraryError, match="npm answered HTTP 404"):
                await download(tmp_path, url)
        finally:
            await registry.stop()
        with pytest.raises(TeamsLibraryError, match="could not reach npm's registry"):
            await download(tmp_path, "http://127.0.0.1:9/x.tgz")
        assert bundle_path(tmp_path) is None

    async def test_more_than_the_library_weighs_is_not_read_to_the_end(self, tmp_path, monkeypatch):
        monkeypatch.setattr(teams_library, "MAX_DOWNLOAD", 1000)
        registry = Registry(b"x" * 5000)
        url = await registry.start()
        try:
            with pytest.raises(TeamsLibraryError, match="more than"):
                await download(tmp_path, url)
        finally:
            await registry.stop()
