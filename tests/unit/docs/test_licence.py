"""One licence, said the same way everywhere: Croom is under the Apache License 2.0 (LICENSE), and every package file in the
repository that names a licence names that one. The website's folder is the one exception, and says why (site/README.md)."""
import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
APACHE = "Apache-2.0"


def test_the_licence_file_is_the_apache_license_2():
    head = (ROOT / "LICENSE").read_text(encoding="utf-8")[:400]
    assert "Apache License" in head and "Version 2.0, January 2004" in head


def test_the_python_package_names_the_licence_of_the_licence_file():
    project = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))["project"]
    assert project["license"] == {"text": APACHE}
    licences = [c for c in project["classifiers"] if c.startswith("License ::")]
    assert licences == ["License :: OSI Approved :: Apache Software License"]


def test_every_package_file_names_it_too():
    for name in ("src/croom-dashboard/backend/package.json", "docs/cfworkers/package.json"):
        assert json.loads((ROOT / name).read_text(encoding="utf-8"))["license"] == APACHE, name
    lock = json.loads((ROOT / "src/croom-dashboard/backend/package-lock.json").read_text(encoding="utf-8"))
    assert lock["packages"][""]["license"] == APACHE


def test_the_readme_says_so_and_the_website_folder_says_why_it_differs():
    assert "Croom is released under the [Apache License 2.0](LICENSE)." in (ROOT / "README.md").read_text(encoding="utf-8")
    assert json.loads((ROOT / "site/package.json").read_text(encoding="utf-8"))["license"] == "AGPL-3.0-only"
    site = (ROOT / "site/README.md").read_text(encoding="utf-8")
    assert "That license covers `site/` only." in site and "is under the Apache License 2.0" in site
