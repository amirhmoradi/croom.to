# A system package for the room computer: implementation plan

**Goal:** `croom_<version>_all.deb`: the room computer's installer as a package, with `croom-setup`, built and checked in CI, that
never fights the room's own updates.

**Spec:** `docs/superpowers/specs/2026-11-29-system-package-design.md`

**Architecture:** The package carries `installer/install.sh` and a command that runs it. It owns nothing under `/opt/croom`: the
release folders stay the installer's and the root helper's. `postinst` only speaks; `postrm` removes a room (`remove`) and its
settings (`purge`). Built with `dpkg-deb` alone by `packaging/build-deb.sh`.

## Global constraints

- A Raspberry Pi's install and a PC's are as they were: the installer changes in one line (the name `--help` says it is run by).
- No test runs a privileged command. `postrm` is tested against a machine's files in a temporary folder, with a stand-in for
  `systemctl`; the real `apt install`, `remove` and `purge` run only in a container (`pc_install_check.sh package`).
- `postrm` reads no path from the environment.
- Nothing is tagged or published: on a tag the workflow makes a draft release.
- Every document says what was checked (containers) and what was not (a Raspberry Pi, a real PC).

## Tasks

- [x] **1. The package's files.** `packaging/debian/control` (the binary control file, `@VERSION@` and `@INSTALLED_SIZE@` filled in
  by the build), `croom-setup`, `postinst`, `postrm`, `copyright`, `README.Debian`; `packaging/build-deb.sh`.
- [x] **2. The installer's one line.** `--help` says `Usage: croom-setup [options]` under `CROOM_SETUP_COMMAND`.
- [x] **3. Unit tests**, `tests/unit/installer/test_deb_package.py`: the built package's fields and files; the installer inside is
  the repository's; the Depends are what the installer needs first and none of the desktop; the version from a tag and from a
  commit; `postinst`'s words on a new machine and on a room; `postrm remove`, `purge` and `upgrade` on a machine's files;
  `remove_tree`'s refusals. `test_pyproject.py`'s check of the control file follows the new file.
- [x] **4. The check in a container.** A `package` mode in `.github/scripts/pc_install_check.sh` (spec, section 7).
- [x] **5. The workflow.** `.github/workflows/package.yml`: build, check (three amd64 systems, two arm64), draft release on a tag.
  `ci.yml`'s lint parses and shellchecks the package's scripts.
- [x] **6. Documents.** `docs/reference.md` (a section, the files, the commands, what is verified), `docs/quick-start.md`,
  `README.md`, `CONTRIBUTING.md` (what CI runs, what is where), the TV Pi manual (its line that `packaging/debian` is unused: the
  page, its PDF and its Markdown copy), and `tests/unit/docs/test_package_docs.py` holding them to the scripts.
- [x] **7. Run it.** The package check on Debian 13, Ubuntu 24.04 and Debian 12 containers; the installer's tests, the docs' tests,
  ruff, shellcheck.
