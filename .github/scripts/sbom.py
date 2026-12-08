#!/usr/bin/env python3
"""The CycloneDX bills of materials a release carries (docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md, 4).

    sbom.py deb FILE.deb OUT.cdx.json
        the package: its fields, every file it installs with its SHA-256, and what it depends on, by name only
    sbom.py image --image FILE.img.xz --version V --status STATUS --os-release FILE [--added PATH=FILE ...] OUT.cdx.json
        the SD card image: the system its os-release names, the packages its dpkg status says are installed, the files Croom adds
    sbom.py playwright VENV OUT.cdx.json
        the browser a room's update downloads with `playwright install chromium`, from Playwright's own list in that venv
    sbom.py merge --name N --version V [--kind K] [--root NAME] [--true-of TEXT] [--property K=V ...] [--file PATH ...] OUT IN...
        one file from the lists the CycloneDX tools wrote (cyclonedx-py, cyclonedx-npm, Syft, the Gradle plugin): every component
        once, with the inputs it was found in (each input is named by its file name, less .cdx.json), the dependency graph kept

Standard library only: it runs on a GitHub runner's own Python, and in the tests. The CycloneDX tools themselves run in the release
workflows. SOURCE_DATE_EPOCH, when set, is the file's time, so the same build makes the same file.
"""

import argparse
import datetime
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import tarfile
import uuid
from pathlib import Path
from urllib.parse import quote

SPEC_VERSION = "1.6"
TOOL = {"type": "application", "name": "croom sbom.py", "description": "Croom's release workflows (.github/scripts/sbom.py)"}


class Refused(Exception):
    """Said in words on the command line, never as a traceback."""


def sha256_of(path):
    digest = hashlib.sha256()
    with open(path, "rb") as file:
        for block in iter(lambda: file.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def sha256_hash(content):
    return [{"alg": "SHA-256", "content": content}]


def prop(name, value):
    return {"name": name, "value": value}


def timestamp():
    epoch = os.environ.get("SOURCE_DATE_EPOCH")
    moment = datetime.datetime.fromtimestamp(int(epoch), datetime.UTC) if epoch else datetime.datetime.now(datetime.UTC)
    return moment.strftime("%Y-%m-%dT%H:%M:%SZ")


def bom(component, components, dependencies, properties):
    """A CycloneDX 1.6 document. Its serial number is derived from its content, so a file made twice from the same build is the same."""
    body = {"metadata": {"timestamp": timestamp(), "tools": {"components": [TOOL]}, "component": component},
            "components": components, "dependencies": dependencies}
    if properties:
        body["metadata"]["properties"] = properties
    serial = uuid.uuid5(uuid.NAMESPACE_URL, "croom-sbom:" + json.dumps(body, sort_keys=True))
    return {"$schema": "http://cyclonedx.org/schema/bom-1.6.schema.json", "bomFormat": "CycloneDX", "specVersion": SPEC_VERSION,
            "serialNumber": f"urn:uuid:{serial}", "version": 1, **body}


def deb_purl(namespace, name, version, qualifiers):
    """A Debian package's URL, its version escaped as the purl specification asks (`+` and the epoch's `:` included)."""
    purl = f"pkg:deb/{namespace}/{name}@{quote(version, safe='.-_~')}"
    if qualifiers:
        purl += "?" + "&".join(f"{key}={quote(str(value), safe='.-_~')}" for key, value in qualifiers.items())
    return purl


# --- The package


def depends_clauses(depends):
    """[(name, the whole clause)] of a Depends field: each alternative of a clause is a name of its own."""
    found = []
    for clause in (part.strip() for part in depends.split(",")):
        if not clause:
            continue
        for alternative in clause.split("|"):
            name = re.split(r"[\s(\[:]", alternative.strip(), maxsplit=1)[0]
            if name:
                found.append((name, clause))
    return found


def deb_field(deb, name):
    return subprocess.run(["dpkg-deb", "--field", str(deb), name], capture_output=True, text=True, check=True).stdout.strip()


def deb_files(deb):
    """[(path, SHA-256)] of the regular files a package installs, in the order of its archive."""
    tar = subprocess.run(["dpkg-deb", "--fsys-tarfile", str(deb)], capture_output=True, check=True).stdout
    found = []
    with tarfile.open(fileobj=io.BytesIO(tar)) as archive:
        for member in archive.getmembers():
            if member.isfile():
                found.append(("/" + member.name.removeprefix("./"), hashlib.sha256(archive.extractfile(member).read()).hexdigest()))
    return found


def deb_sbom(deb):
    deb = Path(deb)
    name, version, arch = deb_field(deb, "Package"), deb_field(deb, "Version"), deb_field(deb, "Architecture")
    purl = f"pkg:deb/{name}@{quote(version, safe='.-_~')}?arch={arch}"
    main = {"type": "application", "bom-ref": purl, "name": name, "version": version, "purl": purl,
            "description": deb_field(deb, "Description").splitlines()[0], "hashes": sha256_hash(sha256_of(deb))}
    components = [{"type": "file", "bom-ref": f"file:{path}", "name": path, "hashes": sha256_hash(digest)} for path, digest in deb_files(deb)]
    needed = []
    for dependency, clause in depends_clauses(deb_field(deb, "Depends")):
        needed.append({"type": "library", "bom-ref": f"depends:{dependency}", "name": dependency, "properties": [prop("croom:depends", clause)]})
    dependencies = [{"ref": purl, "dependsOn": [c["bom-ref"] for c in needed]}] + [{"ref": c["bom-ref"]} for c in needed]
    true_of = ("The package as built: every file it installs, with its SHA-256, and the packages it depends on by name only, as its "
               "Depends field states them; apt chooses their versions on the machine, from the system's own archive.")
    return bom(main, components + needed, dependencies, [prop("croom:true-of", true_of)])


# --- The SD card image


def stanzas(text):
    """The paragraphs of a Debian control file (a dpkg status), as {field: value}; a continuation line joins its field."""
    found, current, last = [], {}, None
    for line in text.splitlines():
        if not line.strip():
            if current:
                found.append(current)
            current, last = {}, None
        elif line[0] in " \t" and last:
            current[last] += "\n" + line.strip()
        elif ":" in line:
            last, value = line.split(":", 1)
            current[last] = value.strip()
    if current:
        found.append(current)
    return found


def installed_packages(status_text):
    """The packages a dpkg status says are installed: removed ones whose settings were kept are left out."""
    return [s for s in stanzas(status_text) if s.get("Status", "").split()[-1:] == ["installed"] and "Package" in s]


def os_release(text):
    found = {}
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            found[key] = value.strip().strip('"').strip("'")
    return found


def image_sbom(image, version, status_text, os_release_text, added):
    image = Path(image)
    packages = installed_packages(status_text)
    if not packages:
        raise Refused("the image's dpkg status names no installed package: it was not read from the image")
    system = os_release(os_release_text)
    namespace, release = system.get("ID", "linux"), system.get("VERSION_ID", "")      # os-release(5): ID defaults to "linux"
    main = {"type": "file", "bom-ref": f"image:{image.name}", "name": image.name, "version": version,
            "hashes": sha256_hash(sha256_of(image))}
    os_ref = f"os:{namespace}-{release}"
    components = [{"type": "operating-system", "bom-ref": os_ref, "name": namespace, "version": release,
                   "description": system.get("PRETTY_NAME", "")}]
    qualifier = {"distro": f"{namespace}-{release}"} if release else {}
    for package in packages:
        arch = package.get("Architecture", "")
        purl = deb_purl(namespace, package["Package"], package.get("Version", ""), {**({"arch": arch} if arch else {}), **qualifier})
        component = {"type": "library", "bom-ref": purl, "name": package["Package"], "version": package.get("Version", ""), "purl": purl}
        if package.get("Source"):
            component["properties"] = [prop("croom:source", package["Source"])]
        components.append(component)
    files = [{"type": "file", "bom-ref": f"file:{path}", "name": path, "hashes": sha256_hash(sha256_of(local))} for path, local in added]
    dependencies = [{"ref": main["bom-ref"], "dependsOn": [os_ref] + [f["bom-ref"] for f in files]},
                    {"ref": os_ref, "dependsOn": [c["bom-ref"] for c in components[1:]]}]
    true_of = ("The image as written to a card: the system named by its /usr/lib/os-release, every package its dpkg status says is "
               "installed, and the files Croom adds. A package's URL takes the system's ID, as Syft writes it: the dpkg status does not "
               "say which archive a package came from (Debian's or Raspberry Pi's). The room's own software is not in the image: the "
               "card installs it at its first start.")
    return bom(main, components + files, dependencies, [prop("croom:true-of", true_of)])


# --- The browser Playwright downloads


PLAYWRIGHT_CHROMIUM = ("chromium", "chromium-headless-shell", "ffmpeg")      # what `playwright install chromium` downloads


def playwright_sbom(venv):
    lists = sorted(Path(venv).glob("lib/python3*/site-packages/playwright/driver/package/browsers.json"))
    if not lists:
        raise Refused(f"Playwright's list of browsers was not found in {venv}: is Playwright installed in it?")
    browsers = {b["name"]: b for b in json.loads(lists[0].read_text())["browsers"]}
    components = []
    for name in PLAYWRIGHT_CHROMIUM:
        if name in browsers:
            browser = browsers[name]
            version = browser.get("browserVersion", browser["revision"])
            components.append({"type": "application", "bom-ref": f"playwright-download:{name}@{browser['revision']}", "name": name,
                               "version": version, "properties": [prop("croom:playwright-revision", browser["revision"])]})
    main = {"type": "application", "bom-ref": "playwright-downloads", "name": "playwright downloads", "version": ""}
    return bom(main, components, [{"ref": "playwright-downloads", "dependsOn": [c["bom-ref"] for c in components]}], [])


# --- The union of the tools' lists


def flattened(components):
    for component in components:
        nested = component.get("components", [])
        yield {k: v for k, v in component.items() if k != "components"}
        yield from flattened(nested)


def identity(component):
    """How a component is known across the tools: by its package URL (less its qualifiers' order), else by type, name and version."""
    if component.get("purl"):
        return component["purl"]
    group = f"{component['group']}/" if component.get("group") else ""
    return f"{component.get('type', 'library')}:{group}{component['name']}@{component.get('version', '')}"


def merge(inputs, name, version, kind="application", root=None, true_of=None, properties=None, files=()):
    main_ref = f"croom-main:{name}@{version}"
    main = {"type": kind, "bom-ref": main_ref, "name": name, "version": version}
    kept, found_in, graph = {}, {}, {}
    for label, document in inputs:
        if document.get("bomFormat") != "CycloneDX":
            raise Refused(f"{label} is not a CycloneDX file")
        renamed = {}
        everything = list(flattened(document.get("components", [])))
        own = document.get("metadata", {}).get("component")
        if own:
            everything.insert(0, {k: v for k, v in own.items() if k != "components"})
        for component in everything:
            if root and component.get("name", "").lower() == root.lower():
                if component.get("bom-ref"):
                    renamed[component["bom-ref"]] = main_ref
                continue
            key = identity(component)
            if component.get("bom-ref"):
                renamed[component["bom-ref"]] = key
            if key not in kept:
                kept[key] = {**{k: v for k, v in component.items() if k not in ("bom-ref", "properties")}, "bom-ref": key}
                kept[key]["properties"] = [p for p in component.get("properties", []) if p.get("name") != "croom:found-in"]
            found_in.setdefault(key, [])
            if label not in found_in[key]:
                found_in[key].append(label)
        for edge in document.get("dependencies", []):
            ref = renamed.get(edge.get("ref"))
            if ref is None:
                continue
            targets = graph.setdefault(ref, [])
            for target in edge.get("dependsOn", []):
                target = renamed.get(target)
                if target and target != ref and target not in targets:
                    targets.append(target)
    components = []
    for key, component in kept.items():
        component["properties"].append(prop("croom:found-in", ", ".join(found_in[key])))
        components.append(component)
    for path in files:
        path = Path(path)
        components.append({"type": "file", "bom-ref": f"file:{path.name}", "name": path.name, "hashes": sha256_hash(sha256_of(path))})
    if main_ref not in graph:
        # What the project depends on directly, when no tool said it: every component no other component depends on
        depended = {target for targets in graph.values() for target in targets}
        graph[main_ref] = [c["bom-ref"] for c in components if c["bom-ref"] not in depended]
    dependencies = [{"ref": ref, "dependsOn": targets} for ref, targets in graph.items()]
    meta = [prop("croom:true-of", true_of)] if true_of else []
    meta += [prop(key, value) for key, value in (properties or {}).items()]
    return bom(main, components, dependencies, meta)


# --- The command line


def write(document, out):
    Path(out).write_text(json.dumps(document, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(out)


def label_of(path):
    name = Path(path).name
    return name[: -len(".cdx.json")] if name.endswith(".cdx.json") else Path(path).stem


def main(argv=None):
    parser = argparse.ArgumentParser(prog="sbom.py", description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    deb = sub.add_parser("deb")
    deb.add_argument("deb")
    deb.add_argument("out")
    image = sub.add_parser("image")
    image.add_argument("--image", required=True)
    image.add_argument("--version", required=True)
    image.add_argument("--status", required=True)
    image.add_argument("--os-release", required=True)
    image.add_argument("--added", action="append", default=[], help="PATH-IN-THE-IMAGE=LOCAL-FILE")
    image.add_argument("out")
    playwright = sub.add_parser("playwright")
    playwright.add_argument("venv")
    playwright.add_argument("out")
    union = sub.add_parser("merge")
    union.add_argument("--name", required=True)
    union.add_argument("--version", required=True)
    union.add_argument("--kind", default="application")
    union.add_argument("--root")
    union.add_argument("--true-of")
    union.add_argument("--property", action="append", default=[], help="KEY=VALUE")
    union.add_argument("--file", action="append", default=[])
    union.add_argument("out")
    union.add_argument("inputs", nargs="+")
    args = parser.parse_args(argv)
    try:
        if args.command == "deb":
            write(deb_sbom(args.deb), args.out)
        elif args.command == "image":
            added = []
            for item in args.added:
                path, _, local = item.partition("=")
                added.append((path, local))
            write(image_sbom(args.image, args.version, Path(args.status).read_text(encoding="utf-8", errors="replace"),
                             Path(args.os_release).read_text(encoding="utf-8"), added), args.out)
        elif args.command == "playwright":
            write(playwright_sbom(args.venv), args.out)
        else:
            properties = {}
            for item in args.property:
                key, _, value = item.partition("=")
                properties[key] = value
            documents = []
            for path in args.inputs:
                try:
                    documents.append((label_of(path), json.loads(Path(path).read_text(encoding="utf-8"))))
                except (OSError, ValueError) as error:
                    raise Refused(f"{path} could not be read: {error}") from None
            write(merge(documents, args.name, args.version, args.kind, args.root, args.true_of, properties, args.file), args.out)
    except Refused as refusal:
        print(f"sbom: {refusal}", file=sys.stderr)
        return 1
    except (OSError, subprocess.CalledProcessError) as error:
        print(f"sbom: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
