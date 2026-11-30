"""
The croom package, as the reference, the README, the quick start and the TV Pi manual describe it, held to the package's own files:
what is in it, what it depends on, the words it says, the folders apt remove and apt purge take, how it is built and checked, and
above all what was verified. The package has been installed in containers only, and the documents must go on saying so until it has
been installed on a Raspberry Pi or a real PC.
"""

import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FRONT = (REPO / "README.md").read_text(encoding="utf-8")
QUICK = (REPO / "docs" / "quick-start.md").read_text(encoding="utf-8")
CONTROL = (REPO / "packaging" / "debian" / "control").read_text(encoding="utf-8")
POSTINST = (REPO / "packaging" / "debian" / "postinst").read_text(encoding="utf-8")
POSTRM = (REPO / "packaging" / "debian" / "postrm").read_text(encoding="utf-8")
SETUP = (REPO / "packaging" / "debian" / "croom-setup").read_text(encoding="utf-8")
README_DEBIAN = (REPO / "packaging" / "debian" / "README.Debian").read_text(encoding="utf-8")
BUILD = (REPO / "packaging" / "build-deb.sh").read_text(encoding="utf-8")
CHECK = (REPO / ".github" / "scripts" / "pc_install_check.sh").read_text(encoding="utf-8")
WORKFLOW = (REPO / ".github" / "workflows" / "package.yml").read_text(encoding="utf-8")
SPEC = REPO / "docs" / "superpowers" / "specs" / "2026-11-29-system-package-design.md"


def squash(text):
    return re.sub(r"\s+", " ", text)


def section(title, text=REFERENCE):
    """A `## ` section of the reference, to its next `## ` heading."""
    start = text.index(f"\n## {title}\n")
    end = text.find("\n## ", start + 1)
    return squash(text[start:end if end != -1 else len(text)])


PACKAGE = section("Install from the package")
NOT_YET = "has not been installed on a Raspberry Pi or on a real PC yet"


def test_the_reference_has_the_section_and_the_front_page_and_the_quick_start_lead_to_it():
    for heading in ("## Install from the package", "### What install, upgrade, remove and purge do", "### What was verified of the package"):
        assert f"\n{heading}\n" in REFERENCE, heading
    assert "[Install from the package](#install-from-the-package): the installer as a `.deb`" in REFERENCE     # the contents
    assert "](docs/reference.md#install-from-the-package)" in FRONT and "\n### From a package\n" in FRONT
    assert "](reference.md#install-from-the-package)" in QUICK
    assert SPEC.is_file() and "specs/2026-11-29-system-package-design.md" in REFERENCE


def test_every_document_says_the_package_was_never_installed_on_real_hardware():
    """Checked in containers only. A document that drops this sentence promises more than was verified."""
    assert f"**The package {NOT_YET}.**" in PACKAGE
    assert "It is checked in containers only" in PACKAGE
    assert "Nothing was run on a Raspberry Pi or on real PC hardware." in PACKAGE
    assert "**Not verified:** the package on a Raspberry Pi with Raspberry Pi OS, or on a real PC." in PACKAGE
    assert "It has not been installed on a Raspberry Pi or on a real PC yet" in squash(FRONT)
    assert "The package has not been installed on a Raspberry Pi or on a real PC yet" in squash(QUICK)
    assert "It has not yet been installed on a Raspberry Pi or on a real PC by the project." in squash(README_DEBIAN)
    assert "Never yet on a Raspberry Pi or on real PC hardware. | [What was verified of the package]" in REFERENCE     # the one table
    assert "It is verified in containers only, never yet on a Raspberry Pi or on real PC hardware." in REFERENCE       # known limitations


def test_the_commands_are_the_packages_own():
    for text in (PACKAGE, squash(FRONT), squash(QUICK)):
        assert "croom_<version>_all.deb" in text and "sudo croom-setup" in text
    assert "sudo apt install ./croom_<version>_all.deb" in PACKAGE and "sudo apt remove croom" in PACKAGE and "sudo apt purge croom" in PACKAGE
    assert CONTROL.startswith("Package: croom\n") and "\nArchitecture: all\n" in CONTROL
    assert 'deb="$OUTPUT_DIR/croom_${version}_all.deb"' in BUILD
    assert "`bash packaging/build-deb.sh` writes `dist/croom_<version>_all.deb`" in PACKAGE and 'OUTPUT_DIR="${1:-$REPO/dist}"' in BUILD
    assert "it needs `dpkg-deb` only, and installs nothing" in PACKAGE and "dpkg-deb --root-owner-group" in BUILD
    assert "bash packaging/build-deb.sh" in FRONT


def test_what_the_reference_says_is_in_the_package_is_what_the_build_puts_there():
    for path in ("/usr/share/croom/installer/install.sh", "/usr/share/croom/COMMIT", "/usr/sbin/croom-setup"):
        assert f"`{path}`" in PACKAGE, path
        assert f'"$stage{path}"' in BUILD, path
    assert "INSTALLER=/usr/share/croom/installer/install.sh" in SETUP
    assert "which runs it with the same options (`sudo croom-setup --help`)" in PACKAGE and 'exec /bin/bash "$INSTALLER" "$@"' in SETUP
    assert "`/usr/sbin/croom-setup`, `/usr/share/croom/` | Only on a room installed from the package" in REFERENCE      # the room's files


def test_the_dependencies_named_are_the_control_files_and_no_desktop_is_among_them():
    depends = [entry.strip() for entry in CONTROL.split("\nDepends:", 1)[1].split("\nHomepage:", 1)[0].replace("\n", " ").split(",")]
    assert depends == ["bash", "python3 (>= 3.11)", "python3-venv", "python3-dev", "gcc", "libc6-dev", "git", "curl", "ca-certificates"]
    assert ("Python 3.11 or newer with `venv` and its headers, `gcc` and `libc6-dev` (the installer compiles `evdev`), `git`, `curl` "
            "and `ca-certificates`") in PACKAGE
    assert "a PC that it refuses was given no desktop by apt" in PACKAGE


def test_the_words_the_package_says_are_the_documents_words():
    said = "this machine is a room already, and its software was not changed or restarted"
    assert f'"{said}"' in PACKAGE and said in POSTINST
    assert "says what to run next" in PACKAGE and "sudo croom-setup " in POSTINST
    assert "It starts nothing and makes no room." in PACKAGE


def test_the_room_keeps_updating_itself_and_the_package_owns_none_of_its_folders():
    assert "The package owns no file there, nor under `/etc/croom` or `/var/lib/croom`" in PACKAGE
    assert "so apt and the room's own updates never write the same file" in PACKAGE
    assert "`croom-setup` installs the newest commit of `main`, as the script does, and not the commit the package was built from" in PACKAGE
    assert "no release is built, the link is not moved, no service is restarted" in PACKAGE
    for folder in ("/opt", "/etc", "/var"):
        assert f'"$stage{folder}' not in BUILD, folder                         # the build stages nothing there
    assert "There is **no apt repository**: `apt upgrade` finds no newer package by itself." in PACKAGE
    assert "There is no apt repository" in squash(README_DEBIAN) and "there is no apt repository" in squash(FRONT)


def test_what_remove_takes_and_keeps_is_what_the_script_does():
    for unit in ("croom.service", "croom-admin.service", "croom-ui.service"):
        assert f"`{unit}`" in PACKAGE and unit in POSTRM
    for taken, constant in (("`/opt/croom` is removed", "INSTALL_DIR=/opt/croom"), ("`/etc/sudoers.d/croom`", "SUDOERS_FILE=/etc/sudoers.d/croom"),
                            ("`/etc/apparmor.d/croom-chromium`", "APPARMOR_FILE=/etc/apparmor.d/croom-chromium")):
        assert taken in PACKAGE and f"\n{constant}\n" in POSTRM, taken
    remove = POSTRM[POSTRM.index("\nremove_room() {"):POSTRM.index("\npurge_room() {")]
    for kept, name in (("`/etc/croom` (the config and the keys)", "CONFIG_DIR"), ("`/var/lib/croom` (the Google sign-in, the PIN, the bookings)", "DATA_DIR"),
                       ("`/var/lib/croom-admin`", "ADMIN_DIR"), ("`/var/log/croom`", "LOG_DIR")):
        assert kept in PACKAGE, kept
        assert f'remove_tree "${name}"' not in remove, name                    # remove deletes none of them
    assert 'remove_tree "$INSTALL_DIR" croom' in remove
    assert "Installing the package and running `croom-setup` again brings the same room back." in PACKAGE


def test_what_purge_takes_and_what_is_never_undone_are_what_the_script_does():
    purge = POSTRM[POSTRM.index("\npurge_room() {"):POSTRM.index("\n# dpkg's word")]
    for name in ("CONFIG_DIR", "DATA_DIR", "ADMIN_DIR", "LOG_DIR"):
        assert f'remove_tree "${name}"' in purge, name
    for path in ("/etc/udev/rules.d/99-croom-uinput.rules", "/etc/modules-load.d/croom-uinput.conf",
                 "/etc/systemd/journald.conf.d/90-croom.conf", "/etc/lightdm/lightdm.conf.d/50-croom.conf"):
        assert f"`{path}`" in PACKAGE and f"={path}\n" in POSTRM, path
    assert 'rm -f -- "$UDEV_RULE" "$MODULES_FILE" "$JOURNAL_FILE" "$AUTOLOGIN_FILE"' in purge
    assert ("**Never undone**, by remove or by purge: the keyboard layout, kanshi's profile for the TV (the one it replaced is still beside "
            "it as `config.before-croom`), the groups the room's user joined, the packages the installer added and, on a PC, the desktop") in PACKAGE
    for word in ("usermod", "gpasswd", "apt", "dpkg", "KEYBOARD", "kanshi/config", "XKB"):
        assert word not in "\n".join(line for line in POSTRM.splitlines() if not line.lstrip().startswith(("#", "say "))), word
    assert "A room installed with the script is the same room." in PACKAGE


def test_the_workflow_builds_on_demand_and_on_a_tag_and_only_ever_makes_a_draft_release():
    """Nothing in the repository tags or publishes: the maintainer does."""
    assert "\n  workflow_dispatch:\n" in WORKFLOW and '\n    tags: ["v*"]\n' in WORKFLOW
    assert "bash packaging/build-deb.sh dist" in WORKFLOW
    creates = [line for line in WORKFLOW.splitlines() if "gh release create" in line]
    assert len(creates) == 1 and "--draft" in creates[0] and "--verify-tag" in creates[0]
    assert "git tag" not in WORKFLOW and "git push" not in WORKFLOW
    assert WORKFLOW.count("contents: write") == 1 and "\npermissions:\n  contents: read\n" in WORKFLOW
    assert "if: github.ref_type == 'tag' && startsWith(github.ref_name, 'v')" in WORKFLOW
    assert ("on a tag attaches it to a draft release that the maintainer publishes" in PACKAGE
            and "Releases that carry it are tagged `v<version>` on GitHub" in PACKAGE)
    assert "`.github/workflows/package.yml`" in PACKAGE
    for line in WORKFLOW.splitlines():                                         # every action pinned by its commit
        if "uses:" in line:
            assert re.search(r"@[0-9a-f]{40} # v\d", line), line


def test_what_was_verified_is_what_the_check_runs_on_the_systems_the_workflow_names():
    assert "`.github/scripts/pc_install_check.sh package`" in PACKAGE and "check_package() {" in CHECK
    assert 'pc_install_check.sh package /report' in WORKFLOW
    for image, runner in (("debian:trixie", "ubuntu-24.04"), ("ubuntu:24.04", "ubuntu-24.04"), ("debian:bookworm", "ubuntu-24.04"),
                          ("debian:bookworm", "ubuntu-24.04-arm"), ("debian:trixie", "ubuntu-24.04-arm")):
        assert f"            image: {image}\n            runner: {runner}\n" in WORKFLOW, (image, runner)
    assert "**Debian 13 and Ubuntu 24.04 (x86-64), the package's whole life.**" in PACKAGE
    assert "x86_64:debian:trixie|x86_64:ubuntu:noble)" in CHECK and "package_whole_life" in CHECK
    assert "**Debian 12 (x86-64).**" in PACKAGE and "**Debian 12 and 13 on arm64**" in PACKAGE
    assert "A Raspberry Pi's install steps are not run there" in PACKAGE and "a Raspberry Pi's steps are not run in a container" in CHECK
    # Each thing the reference says was seen has its check, by the check's own words
    for seen, check in (("installing it makes no room and asks systemd nothing", "installing it made no room and asked systemd nothing"),
                        ("with no desktop, browser or sound", "it brought no desktop, no browser and no sound"),
                        ("`croom-setup` refuses a system without systemd and leaves every file as it was", "a system without systemd is refused by croom-setup, and every file is as it was"),
                        ("answers on port 8080 on its first run", "the room croom-setup installed says it is on its first run"),
                        ("a newer package installed over the running room leaves its release, its units, its config and its process as they were",
                         "leaves the running room as it was: its release, its units, its config, its process"),
                        ("`apt remove` asks systemd to stop and disable the services, deletes them and `/opt/croom`, and keeps the settings",
                         "apt remove asks systemd to stop and disable the services, deletes them and /opt/croom, and keeps the settings"),
                        ("bring the room back with the config it had", "the room is back with the config it had"),
                        ("`apt purge` leaves none of the folders and files named above", "after apt purge: no command, no installer, no software, no settings"),
                        ("`croom-setup` refuses the PC as the installer does, changing nothing", "croom-setup refuses this system and leaves every file as it was")):
        assert seen in PACKAGE, seen
        assert check in CHECK, check
    assert "in a container `systemctl` is a stand-in that writes down what it was asked" in PACKAGE


def test_the_tv_pi_manual_no_longer_calls_the_packaging_unused_in_any_of_its_forms():
    page = (REPO / "docs" / "guides" / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")
    copy = (REPO / "docs" / "guides" / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8")
    words = "It is checked in containers and has not been installed on a Raspberry Pi yet: install the TV Pi with the script, as this manual does."
    for text in (page, copy):
        assert words in text and "is unused." not in text.split("Repo material not to follow for the TV Pi")[1].split("Unused code")[0]
    assert "<strong>The package:</strong>" in page and "**The package:** `packaging/` builds the installer as a Debian package" in copy


def test_contributing_names_the_folder_the_check_and_the_workflow():
    contributing = (REPO / "CONTRIBUTING.md").read_text(encoding="utf-8")
    assert "├── packaging/" in contributing and "`package.yml` builds the room installer's `.deb`" in contributing
    assert "`kiosk`, `quick` or `package` after the script's name" in contributing
    assert "`kiosk` after the script's name for the table screen, `quick` for the quick start or `package` for the" in REFERENCE
