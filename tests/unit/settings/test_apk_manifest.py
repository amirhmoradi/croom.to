"""The door sign's releases from an organization's manifest, or none (spec 2026-12-07 updates from a mirror, section 3.7): a JSON file on
HTTPS next to the APKs, each release with its size and SHA-256 (required); the APK downloaded from beside it and checked as GitHub's is;
redirects followed to https:// only; "none" turns the door sign's updates off. The fetch and the download are fakes, then the real
https-only opener against a local server that redirects."""

import hashlib
import json
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from croom.settings.apk import DOOR_SIGN_OFF, ApkError, ApkStore, HttpsOnlyRedirects, parse_manifest
from croom.settings.github import CANT_CHECK, GitHub
from tests.unit.settings.test_apk import APK, Download
from tests.unit.settings.test_github import Transport

MANIFEST = "https://git.example.org/it/door-sign/door-sign.json"


def manifest(*releases):
    return {"releases": list(releases)}


def entry(code, content=APK, file=None, **more):
    return dict({"version_code": code, "title": f"Door sign {code}", "date": "2026-12-01", "file": file or f"door-sign-{code}.apk",
                 "size": len(content), "sha256": hashlib.sha256(content).hexdigest()}, **more)


class Fetch:
    def __init__(self, answers=None):
        self.answers = dict(answers or {})
        self.asked = []
        self.down = False

    def __call__(self, url):
        self.asked.append(url)
        if self.down:
            raise OSError("Network is unreachable")
        if url not in self.answers:
            return 404, b"{}"
        return 200, json.dumps(self.answers[url]).encode()


def store(tmp_path, mode, fetch=None, download=None):
    return ApkStore(GitHub(fetch=Transport({})), tmp_path / "door-sign", download=download or Download(), mode=lambda: mode,
                    fetch_manifest=fetch or Fetch(), download_https=download or Download())


def test_the_releases_from_a_manifest(tmp_path):
    fetch = Fetch({MANIFEST: manifest(entry(12), entry(13))})
    apks = store(tmp_path, MANIFEST, fetch)
    summary = apks.summary("12")
    assert summary["newest"]["version_code"] == 13 and summary["up_to_date"] is False and summary["error"] is None
    assert [r["version_code"] for r in summary["changes"]] == [13]


def test_an_apk_from_beside_the_manifest_is_downloaded_and_checked(tmp_path):
    download = Download({"https://git.example.org/it/door-sign/door-sign-13.apk": APK})
    apks = store(tmp_path, MANIFEST, Fetch({MANIFEST: manifest(entry(13))}), download)
    kept = apks.ensure(13)
    assert kept["size"] == len(APK) and kept["sha256"] == hashlib.sha256(APK).hexdigest()
    assert download.asked == ["https://git.example.org/it/door-sign/door-sign-13.apk"]


def test_an_apk_that_is_not_the_one_the_manifest_states_is_refused(tmp_path):
    download = Download({"https://git.example.org/it/door-sign/door-sign-13.apk": APK + b"x"})
    apks = store(tmp_path, MANIFEST, Fetch({MANIFEST: manifest(entry(13))}), download)
    with pytest.raises(ApkError, match="git.example.org"):
        apks.ensure(13)
    assert not list((tmp_path / "door-sign").glob("*.apk"))


@pytest.mark.parametrize("bad", [
    {"sha256": None}, {"sha256": "x" * 64}, {"size": 0}, {"size": "12"}, {"version_code": 0}, {"file": "http://git.example.org/a.apk"},
    {"file": "https://elsewhere.example.org/a.apk"}, {"file": 7},
])
def test_a_release_without_its_size_and_sha256_or_from_elsewhere_is_not_offered(bad):
    assert parse_manifest(manifest(entry(13, **bad)), MANIFEST) == []


def test_an_absolute_https_file_on_the_same_server_is_taken():
    found = parse_manifest(manifest(entry(13, file="https://git.example.org/files/x.apk")), MANIFEST)
    assert found[0]["url"] == "https://git.example.org/files/x.apk"


def test_a_manifest_that_does_not_answer_cant_check(tmp_path):
    fetch = Fetch()
    fetch.down = True
    assert store(tmp_path, MANIFEST, fetch).summary("12")["error"] == CANT_CHECK


def test_none_turns_the_door_signs_updates_off(tmp_path):
    apks = store(tmp_path, "none")
    summary = apks.summary("12")
    assert summary["error"] == DOOR_SIGN_OFF == "Door sign updates are off: no source for them is named"
    assert summary["newest"] is None
    with pytest.raises(ApkError, match="Door sign updates are off"):
        apks.ensure(13)


# --- the https-only opener, for real


@pytest.fixture
def redirecting():
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            self.send_response(302)
            self.send_header("Location", "http://127.0.0.1:9/door-sign.json")
            self.send_header("Content-Length", "0")
            self.end_headers()

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_address[1]}/door-sign.json"
    server.shutdown()
    server.server_close()


def test_a_redirect_to_anything_but_https_is_refused(redirecting):
    opener = urllib.request.build_opener(HttpsOnlyRedirects())
    with pytest.raises(OSError, match="https://"):
        opener.open(redirecting, timeout=5)
