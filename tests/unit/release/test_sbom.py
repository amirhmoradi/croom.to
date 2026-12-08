"""
.github/scripts/sbom.py: the CycloneDX bills of materials a release carries (spec 2026-12-08 signed releases, section 4).

What an auditor cares about: that each file names what it describes and says what it is true of; that the package's list is the
package's files, byte for byte, and what it depends on by name; that the image's list is the system's installed packages as its
dpkg status has them, and the files Croom adds; and that the union of the lists the CycloneDX tools write keeps every component
once, says where each was found, and keeps the dependency graph pointing at components that are in the file.

The package is built for real here (dpkg-deb); nothing is installed. The tools' own outputs (cyclonedx-py, cyclonedx-npm, Syft)
are represented by small documents of their shape: the tools run in the release workflow, not in these tests.
"""

import hashlib
import io
import json
import shutil
import subprocess
import sys
import tarfile
import uuid
from pathlib import Path

import pytest

from tests.unit.release.scripts import REPO, sbom

COMMIT = "0123456789abcdef0123456789abcdef01234567"
EPOCH = "1795953600"     # 2026-11-29 12:00:00 UTC
needs_dpkg_deb = pytest.mark.skipif(shutil.which("dpkg-deb") is None, reason="the package is read with dpkg-deb: Debian or Ubuntu")


@pytest.fixture(autouse=True)
def fixed_time(monkeypatch):
    monkeypatch.setenv("SOURCE_DATE_EPOCH", EPOCH)


def components_named(document, name):
    return [c for c in document["components"] if c["name"] == name]


def property_of(item, name):
    values = [p["value"] for p in item.get("properties", []) if p["name"] == name]
    return values[0] if values else None


# --- Every file


def test_every_file_is_cyclonedx_1_6_json_with_a_serial_number_a_time_and_the_tool_that_made_it():
    document = sbom.bom({"type": "application", "name": "croom", "version": "2.4.0", "bom-ref": "croom"}, [], [], [])
    assert document["bomFormat"] == "CycloneDX" and document["specVersion"] == "1.6" and document["version"] == 1
    assert document["$schema"] == "http://cyclonedx.org/schema/bom-1.6.schema.json"
    assert uuid.UUID(document["serialNumber"].removeprefix("urn:uuid:")).version == 5
    assert document["metadata"]["timestamp"] == "2026-11-29T12:00:00Z"                   # SOURCE_DATE_EPOCH, for a build made twice
    assert document["metadata"]["tools"]["components"][0]["name"] == "croom sbom.py"
    assert document["metadata"]["component"]["name"] == "croom"
    # The same content gives the same serial number; other content, another
    again = sbom.bom({"type": "application", "name": "croom", "version": "2.4.0", "bom-ref": "croom"}, [], [], [])
    other = sbom.bom({"type": "application", "name": "croom", "version": "2.4.1", "bom-ref": "croom"}, [], [], [])
    assert again["serialNumber"] == document["serialNumber"] != other["serialNumber"]


@pytest.mark.parametrize(("name", "version", "qualifiers", "purl"), [
    ("libc6", "2.36-9+rpt2+deb12u13", {"arch": "arm64", "distro": "debian-12"},
     "pkg:deb/debian/libc6@2.36-9%2Brpt2%2Bdeb12u13?arch=arm64&distro=debian-12"),
    ("python3", "3.11.2-1+b1", {"arch": "arm64"}, "pkg:deb/debian/python3@3.11.2-1%2Bb1?arch=arm64"),
    ("libgcc-s1", "1:12.2.0-14", {}, "pkg:deb/debian/libgcc-s1@1%3A12.2.0-14"),
])
def test_a_debian_package_is_named_by_a_package_url_with_its_version_escaped(name, version, qualifiers, purl):
    assert sbom.deb_purl("debian", name, version, qualifiers) == purl


# --- The package: croom_<version>_all.cdx.json


@pytest.fixture(scope="module")
def package(tmp_path_factory):
    folder = tmp_path_factory.mktemp("dist")
    result = subprocess.run(["bash", str(REPO / "packaging" / "build-deb.sh"), str(folder)], capture_output=True, text=True,
                            env={"PATH": "/usr/bin:/bin:/usr/sbin:/sbin", "CROOM_PACKAGE_VERSION": "v2.1.0",
                                 "CROOM_PACKAGE_COMMIT": COMMIT, "SOURCE_DATE_EPOCH": EPOCH})
    assert result.returncode == 0, result.stderr
    return Path(result.stdout.strip().splitlines()[-1])


def package_files(deb):
    """{path: SHA-256} of the regular files the package installs, read with dpkg-deb."""
    tar = subprocess.run(["dpkg-deb", "--fsys-tarfile", str(deb)], capture_output=True, check=True).stdout
    found = {}
    with tarfile.open(fileobj=io.BytesIO(tar)) as archive:
        for member in archive.getmembers():
            if member.isfile():
                found["/" + member.name.removeprefix("./")] = hashlib.sha256(archive.extractfile(member).read()).hexdigest()
    return found


@needs_dpkg_deb
def test_the_packages_list_names_the_package_by_its_fields_and_its_sha256(package):
    document = sbom.deb_sbom(package)
    main = document["metadata"]["component"]
    assert (main["type"], main["name"], main["version"]) == ("application", "croom", "2.1.0")
    assert main["purl"] == "pkg:deb/croom@2.1.0?arch=all"
    assert main["hashes"] == [{"alg": "SHA-256", "content": hashlib.sha256(package.read_bytes()).hexdigest()}]
    assert "installer" in main["description"].lower()


@needs_dpkg_deb
def test_the_packages_list_has_every_file_it_installs_with_the_sha256_of_its_bytes(package):
    document = sbom.deb_sbom(package)
    listed = {c["name"]: c["hashes"][0]["content"] for c in document["components"] if c["type"] == "file"}
    assert listed == package_files(package)
    assert "/usr/sbin/croom-setup" in listed
    assert all(c["hashes"][0]["alg"] == "SHA-256" for c in document["components"] if c["type"] == "file")


@needs_dpkg_deb
def test_the_packages_list_names_what_it_depends_on_by_name_only_and_says_so(package):
    document = sbom.deb_sbom(package)
    depends = {c["name"]: property_of(c, "croom:depends") for c in document["components"] if c["type"] != "file"}
    assert depends == {"bash": "bash", "python3": "python3 (>= 3.11)", "python3-venv": "python3-venv", "python3-dev": "python3-dev",
                       "gcc": "gcc", "libc6-dev": "libc6-dev", "git": "git", "curl": "curl", "ca-certificates": "ca-certificates"}
    # No version and no package URL: apt chooses them on the machine, from Debian's or Ubuntu's archive
    assert all("version" not in c and "purl" not in c for c in document["components"] if c["type"] != "file")
    root = document["metadata"]["component"]["bom-ref"]
    graph = {d["ref"]: d.get("dependsOn", []) for d in document["dependencies"]}
    assert sorted(graph[root]) == sorted(c["bom-ref"] for c in document["components"] if c["type"] != "file")
    assert "by name only" in property_of(document["metadata"], "croom:true-of")


def test_alternatives_in_depends_are_each_named_with_the_whole_clause():
    clauses = sbom.depends_clauses("bash, python3 (>= 3.11) | python3.12, git")
    assert clauses == [("bash", "bash"), ("python3", "python3 (>= 3.11) | python3.12"), ("python3.12", "python3 (>= 3.11) | python3.12"),
                       ("git", "git")]


# --- The SD card image: croom-<version>-for-raspberry-pi-arm64.cdx.json

STATUS = """\
Package: libc6
Status: install ok installed
Priority: optional
Architecture: arm64
Multi-Arch: same
Source: glibc
Version: 2.36-9+rpt2+deb12u13
Description: GNU C Library: Shared libraries

Package: raspberrypi-sys-mods
Status: install ok installed
Architecture: arm64
Version: 20250605
Description: System tweaks for the Raspberry Pi

Package: old-tool
Status: deinstall ok config-files
Architecture: arm64
Version: 1.0-1
Description: removed, its settings kept

Package: python3-minimal
Status: install ok installed
Architecture: arm64
Source: python3-defaults (3.11.2-1)
Version: 3.11.2-1+b1
Description: minimal subset of the Python language
 a second line of the description
"""

OS_RELEASE = 'PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\nNAME="Debian GNU/Linux"\nVERSION_ID="12"\nVERSION_CODENAME=bookworm\nID=debian\n'


def test_the_dpkg_status_gives_the_installed_packages_and_leaves_out_what_was_removed():
    packages = sbom.installed_packages(STATUS)
    assert [p["Package"] for p in packages] == ["libc6", "raspberrypi-sys-mods", "python3-minimal"]
    assert packages[2]["Source"] == "python3-defaults (3.11.2-1)" and packages[2]["Version"] == "3.11.2-1+b1"


def test_os_release_is_read_as_the_system_reads_it():
    assert sbom.os_release(OS_RELEASE) == {"PRETTY_NAME": "Debian GNU/Linux 12 (bookworm)", "NAME": "Debian GNU/Linux", "VERSION_ID": "12",
                                           "VERSION_CODENAME": "bookworm", "ID": "debian"}


def test_the_images_list_is_the_system_its_packages_and_the_files_croom_adds(tmp_path):
    image = tmp_path / "croom-2.1.0-for-raspberry-pi-arm64.img.xz"
    image.write_bytes(b"an image")
    script = tmp_path / "croom-first-boot"
    script.write_bytes(b"#!/bin/bash\n")
    document = sbom.image_sbom(image, "2.1.0", STATUS, OS_RELEASE, [("/usr/lib/croom-image/croom-first-boot", script)])
    main = document["metadata"]["component"]
    assert (main["type"], main["name"], main["version"]) == ("file", image.name, "2.1.0")
    assert main["hashes"] == [{"alg": "SHA-256", "content": hashlib.sha256(b"an image").hexdigest()}]
    system = [c for c in document["components"] if c["type"] == "operating-system"]
    assert [(s["name"], s["version"], s["description"]) for s in system] == [("debian", "12", "Debian GNU/Linux 12 (bookworm)")]
    libc = components_named(document, "libc6")[0]
    assert libc["type"] == "library" and libc["version"] == "2.36-9+rpt2+deb12u13"
    assert libc["purl"] == "pkg:deb/debian/libc6@2.36-9%2Brpt2%2Bdeb12u13?arch=arm64&distro=debian-12"
    assert property_of(libc, "croom:source") == "glibc"
    assert property_of(components_named(document, "python3-minimal")[0], "croom:source") == "python3-defaults (3.11.2-1)"
    assert not components_named(document, "old-tool")
    added = [c for c in document["components"] if c["type"] == "file"]
    assert [(c["name"], c["hashes"][0]["content"]) for c in added] == [("/usr/lib/croom-image/croom-first-boot",
                                                                       hashlib.sha256(b"#!/bin/bash\n").hexdigest())]
    # What it is true of, and what it cannot say: the dpkg status does not say which archive a package came from
    true_of = property_of(document["metadata"], "croom:true-of")
    assert "as written to a card" in true_of and "does not say which archive" in true_of


def test_an_image_without_a_dpkg_status_is_refused():
    with pytest.raises(sbom.Refused, match="no installed package"):
        sbom.image_sbom(Path(__file__), "2.1.0", "", OS_RELEASE, [])


# --- The union of the tools' lists: the room's libraries, the dashboard


def tool_output(components, dependencies=(), main=None):
    document = {"bomFormat": "CycloneDX", "specVersion": "1.6", "components": list(components), "dependencies": list(dependencies)}
    if main:
        document["metadata"] = {"component": main}
    return document


def library(name, version, ref=None, ecosystem="pypi"):
    return {"type": "library", "bom-ref": ref or f"{name}=={version}", "name": name, "version": version,
            "purl": f"pkg:{ecosystem}/{name.lower()}@{version}"}


def test_the_union_keeps_each_component_once_and_says_on_which_platforms_it_was_found():
    amd = tool_output([library("aiohttp", "3.13.2"), library("evdev", "1.9.2")],
                      [{"ref": "aiohttp==3.13.2", "dependsOn": []}])
    arm = tool_output([library("aiohttp", "3.13.2"), library("numpy", "2.3.5")])
    merged = sbom.merge([("py3.11-amd64", amd), ("py3.13-arm64", arm)], name="croom", version="2.4.0", kind="application")
    assert sorted(c["name"] for c in merged["components"]) == ["aiohttp", "evdev", "numpy"]
    assert property_of(components_named(merged, "aiohttp")[0], "croom:found-in") == "py3.11-amd64, py3.13-arm64"
    assert property_of(components_named(merged, "evdev")[0], "croom:found-in") == "py3.11-amd64"
    assert merged["metadata"]["component"]["name"] == "croom" and merged["metadata"]["component"]["version"] == "2.4.0"


def test_two_versions_of_one_library_on_two_platforms_are_two_components():
    merged = sbom.merge([("a", tool_output([library("numpy", "2.2.6")])), ("b", tool_output([library("numpy", "2.3.5")]))],
                        name="croom", version="2.4.0", kind="application")
    assert sorted(c["version"] for c in components_named(merged, "numpy")) == ["2.2.6", "2.3.5"]


def test_the_union_points_the_dependency_graph_at_the_components_it_kept():
    # Each tool names its components its own way (cyclonedx-py "name==version", Syft an opaque id): the union names them by
    # their package URL, and moves every edge with them
    py = tool_output([library("aiohttp", "3.13.2"), library("yarl", "1.22.0")],
                     [{"ref": "aiohttp==3.13.2", "dependsOn": ["yarl==1.22.0"]}, {"ref": "yarl==1.22.0"}])
    syft = tool_output([library("yarl", "1.22.0", ref="b1e2c3d4")], [{"ref": "b1e2c3d4", "dependsOn": []}])
    merged = sbom.merge([("py", py), ("syft", syft)], name="croom", version="2.4.0", kind="application")
    refs = {c["bom-ref"] for c in merged["components"]} | {merged["metadata"]["component"]["bom-ref"]}
    graph = {d["ref"]: d.get("dependsOn", []) for d in merged["dependencies"]}
    assert graph["pkg:pypi/aiohttp@3.13.2"] == ["pkg:pypi/yarl@1.22.0"]
    assert set(graph) <= refs and all(set(edges) <= refs for edges in graph.values())


def test_nested_components_are_taken_out_to_the_top():
    # cyclonedx-npm nests what a package bundles inside it
    outer = library("express", "5.1.0", ecosystem="npm")
    outer["components"] = [library("qs", "6.14.0", ecosystem="npm")]
    merged = sbom.merge([("backend", tool_output([outer]))], name="croom-dashboard", version="2.4.0", kind="application")
    assert sorted(c["name"] for c in merged["components"]) == ["express", "qs"]
    assert all("components" not in c for c in merged["components"])


def test_the_project_itself_becomes_the_files_main_component_not_one_of_its_libraries():
    croom = library("croom", "2.0.0")
    py = tool_output([croom, library("aiohttp", "3.13.2")], [{"ref": "croom==2.0.0", "dependsOn": ["aiohttp==3.13.2"]}])
    merged = sbom.merge([("py3.11-amd64", py)], name="croom", version="2.4.0", kind="application", root="croom")
    assert not components_named(merged, "croom")
    graph = {d["ref"]: d.get("dependsOn", []) for d in merged["dependencies"]}
    assert graph[merged["metadata"]["component"]["bom-ref"]] == ["pkg:pypi/aiohttp@3.13.2"]


def test_each_tools_own_main_component_is_kept_as_a_part():
    backend = tool_output([library("express", "5.1.0", ecosystem="npm")],
                          main={"type": "application", "name": "croom-dashboard-backend", "version": "2.0.0-dev", "bom-ref": "be"})
    merged = sbom.merge([("backend", backend)], name="croom-dashboard", version="2.4.0", kind="application")
    part = components_named(merged, "croom-dashboard-backend")[0]
    assert part["type"] == "application" and property_of(part, "croom:found-in") == "backend"


def test_the_union_says_what_it_is_true_of_and_carries_named_properties_and_files(tmp_path):
    model = tmp_path / "people.tflite"
    model.write_bytes(b"a model")
    merged = sbom.merge([("app", tool_output([]))], name="door-sign", version="5", kind="application",
                        true_of="the APK", properties={"croom:image-id": "sha256:" + "a" * 64}, files=[model])
    assert property_of(merged["metadata"], "croom:true-of") == "the APK"
    assert property_of(merged["metadata"], "croom:image-id") == "sha256:" + "a" * 64
    model_part = components_named(merged, "people.tflite")[0]
    assert model_part["type"] == "file" and model_part["hashes"] == [{"alg": "SHA-256", "content": hashlib.sha256(b"a model").hexdigest()}]


def test_a_document_that_is_not_cyclonedx_is_refused():
    with pytest.raises(sbom.Refused, match="not a CycloneDX"):
        sbom.merge([("x", {"spdxVersion": "SPDX-2.3"})], name="croom", version="2.4.0", kind="application")


# --- The browser Playwright downloads on a room


def test_the_browser_a_room_downloads_is_listed_from_playwrights_own_list(tmp_path):
    package = tmp_path / "lib" / "python3.11" / "site-packages" / "playwright" / "driver" / "package"
    package.mkdir(parents=True)
    (package / "browsers.json").write_text(json.dumps({"browsers": [
        {"name": "chromium", "revision": "1255", "installByDefault": True, "browserVersion": "159.0.8154.6"},
        {"name": "chromium-headless-shell", "revision": "1255", "installByDefault": True, "browserVersion": "159.0.8154.6"},
        {"name": "firefox", "revision": "1572", "installByDefault": True, "browserVersion": "159.0"},
        {"name": "ffmpeg", "revision": "1013", "installByDefault": True}]}))
    document = sbom.playwright_sbom(tmp_path)
    named = {c["name"]: (c["version"], property_of(c, "croom:playwright-revision")) for c in document["components"]}
    # `playwright install chromium`, as a room's update runs it: Chromium, its headless shell and ffmpeg; no Firefox
    assert named == {"chromium": ("159.0.8154.6", "1255"), "chromium-headless-shell": ("159.0.8154.6", "1255"), "ffmpeg": ("1013", "1013")}
    assert all(c["type"] == "application" for c in document["components"])


def test_a_venv_without_playwright_is_refused(tmp_path):
    with pytest.raises(sbom.Refused, match="Playwright"):
        sbom.playwright_sbom(tmp_path)


# --- The command line, as the workflows run it


@needs_dpkg_deb
def test_the_command_line_writes_the_packages_list(package, tmp_path):
    out = tmp_path / "croom_2.1.0_all.cdx.json"
    result = subprocess.run([sys.executable, str(REPO / ".github" / "scripts" / "sbom.py"), "deb", str(package), str(out)],
                            capture_output=True, text=True, env={"PATH": "/usr/bin:/bin", "SOURCE_DATE_EPOCH": EPOCH})
    assert result.returncode == 0, result.stderr
    assert json.loads(out.read_text())["metadata"]["component"]["version"] == "2.1.0"


def test_the_command_line_merges_files_named_for_their_platform(tmp_path):
    (tmp_path / "py3.11-amd64.cdx.json").write_text(json.dumps(tool_output([library("aiohttp", "3.13.2")])))
    (tmp_path / "py3.13-arm64.cdx.json").write_text(json.dumps(tool_output([library("aiohttp", "3.13.2")])))
    out = tmp_path / "croom-2.4.0-room.cdx.json"
    result = subprocess.run([sys.executable, str(REPO / ".github" / "scripts" / "sbom.py"), "merge", "--name", "croom", "--version", "2.4.0",
                             "--root", "croom", "--true-of", "the libraries pip chose", "--property", "croom:commit=" + COMMIT,
                             str(out), str(tmp_path / "py3.11-amd64.cdx.json"), str(tmp_path / "py3.13-arm64.cdx.json")],
                            capture_output=True, text=True, env={"PATH": "/usr/bin:/bin", "SOURCE_DATE_EPOCH": EPOCH})
    assert result.returncode == 0, result.stderr
    merged = json.loads(out.read_text())
    assert property_of(merged["components"][0], "croom:found-in") == "py3.11-amd64, py3.13-arm64"
    assert property_of(merged["metadata"], "croom:commit") == COMMIT


def test_the_command_line_says_a_refusal_in_words(tmp_path):
    (tmp_path / "x.cdx.json").write_text("{}")
    result = subprocess.run([sys.executable, str(REPO / ".github" / "scripts" / "sbom.py"), "merge", "--name", "croom", "--version", "2.4.0",
                             str(tmp_path / "out.json"), str(tmp_path / "x.cdx.json")], capture_output=True, text=True)
    assert result.returncode == 1 and result.stderr.startswith("sbom: ") and "Traceback" not in result.stderr
