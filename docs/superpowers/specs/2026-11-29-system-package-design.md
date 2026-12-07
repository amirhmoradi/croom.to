# A system package for the room computer

**Date:** 2026-11-29. **Status:** approved by the owner as a roadmap item ("A packaged installer. Installing Croom as a system
package, instead of running the install script"); built on the branch `feat/system-package`.
**Builds on:** `2026-10-29-room-settings-design.md`, section 6 (the release folders and the updates from **Settings**), and the
installer as it is (`installer/install.sh`: a Raspberry Pi's steps in `main`, a PC's in `main_pc`).

## 1. The gap

A room computer is installed by a script read from the internet (`curl … | sudo bash`) or from a clone of the repository. Some
people will not pipe a script into a root shell, and some organisations install software only as packages: a file with a name, a
version and a checksum, that the system's own tools install and remove. And nothing removes a room: there is no uninstaller.

## 2. The hard question: who owns the room's software

Since room settings, the room updates itself. Its software is a **release**: a folder `/opt/croom/releases/<commit>/venv`, root's,
with `/opt/croom/venv` a link to the one that runs. **Settings**, then **Software** builds the next release beside the running one,
moves the link, watches the room come back and moves the link back if it does not. Two releases are kept, and **Switch back to**
goes to the one before. The root helper (`croom-admin`) does all of it, and removes the folders it no longer needs.

A package manager wants to own every file it installs. If the `.deb` carried the room's software, three things would break:

- **dpkg and the helper would fight over the same folders.** The helper deletes the release an update replaced; dpkg would then
  hold a list of files that are gone. A later `apt upgrade` would write an older release back, or move the room to a version
  **Settings** had already left, with no watch and no way back.
- **One package per system.** A venv is built for one Python and one processor: Raspberry Pi OS Bookworm has Python 3.11, Trixie
  3.13, Ubuntu 24.04 3.12, on arm64 and amd64, and `evdev` is compiled. That is five packages to build and to keep honest, none
  of which the project can try on its hardware today.
- **The size.** A release and the meeting browser (Playwright's Chromium) take 1.4 GB under `/opt/croom`, measured in the Debian
  13 container. All of it would have to be in the package, or fetched by it while apt waits.

So the package does less.

## 3. What the package is

**One package, `croom`, `Architecture: all`: the room computer's installer and the command that runs it.**

| In the package | What it is |
|---|---|
| `/usr/sbin/croom-setup` | The command. It runs the installer below with the options it was given. |
| `/usr/share/croom/installer/install.sh` | `installer/install.sh` of the commit the package was built from, byte for byte. |
| `/usr/share/croom/COMMIT`, `VERSION` | That commit, and the package's version. |
| `/usr/share/doc/croom/` | `README.Debian` (what install, upgrade, remove and purge do) and `copyright`. |

**It owns nothing under `/opt/croom`, `/etc/croom` or `/var/lib/croom`.** The room's software stays in release folders that
`croom-setup` builds and the helper updates, exactly as before. dpkg never lists a file the helper writes.

**Depends:** `bash`, `python3 (>= 3.11)`, `python3-venv`, `python3-dev`, `gcc`, `libc6-dev`, `git`, `curl`, `ca-certificates`:
what the installer needs to run at all and to build a release (`evdev` has no wheel). Nothing else, on purpose. On a PC the
installer checks the machine first and changes nothing on one it cannot set up; a package that depended on LightDM and labwc would
have apt install a desktop on a PC the installer then refuses. The browser, the desktop and the sound are still installed by the
installer, after its checks. `python3 (>= 3.11)` also makes apt refuse the package on a system too old for the room's software.

**One package for every room computer.** The same file installs on a Raspberry Pi (arm64, Raspberry Pi OS Bookworm and Trixie) and
on a PC (amd64, Debian 13 and Ubuntu 24.04 LTS): the installer inside tells them apart, as it always did.

**Two steps, not one:** `sudo apt install ./croom_<version>_all.deb`, then `sudo croom-setup`. Installing the package does not run
the installer, because:

1. the installer asks apt for packages, and apt is busy while it installs this one (the lock is held);
2. it downloads for several minutes, and a package whose install fails half way on a network error is left half-configured;
3. it must know which account the room runs as (`sudo`'s user, or `--user`), which a package's script is not told;
4. an upgrade must never change a room (section 4).

`croom-setup` is the installer with every option it has (`--name`, `--config`, `--user`, `--no-service`, …). The installer's
`--help` says `Usage: croom-setup [options]` when it is run that way (`CROOM_SETUP_COMMAND`); nothing else in it changed.

## 4. Install and upgrade

- **Install** puts the files in place and says what to do next: `sudo croom-setup`. It starts nothing.
- **Upgrade** (a newer `.deb` installed with apt) replaces the installer and `croom-setup`. On a machine that is a room it says so
  and changes nothing: no release is built, no link moved, no service restarted. The room goes on running the version it runs.
- **The room's software has its own version.** `croom-setup` builds the newest commit of `main`, as the installer does, and the
  room is then updated from **Settings**. It does **not** install "the package's commit": a room that **Settings** had moved
  forward would be moved back by the next `croom-setup`. The package's version is the installer's, and `/usr/share/croom/COMMIT`
  says which installer it is.
- **There is no apt repository.** The `.deb` is a file attached to a GitHub release (or a workflow artifact). `apt upgrade` finds
  nothing by itself. A repository needs a signing key and a place to serve it from: a later step, for the owner to decide.
- An older package's installer may be older than the software it installs. That is true today of a room updated from
  **Settings** (the installer is run again only by hand), and the reference already says what follows from it.

## 5. Remove and purge

Until now nothing removed a room. The package's `postrm` does, in the two steps Debian's own packages use.

**`apt remove croom`**: the machine stops being a room, and can become the same room again.

- `croom.service`, `croom-ui.service` and `croom-admin.service` are stopped and disabled (where systemd runs the machine) and
  their unit files deleted.
- `/opt/croom` is removed: the releases, the link, the meeting browser.
- What would now point at nothing is removed: `/etc/sudoers.d/croom` and the Start Croom desktop icon (a Raspberry Pi), the lines
  of the room user's labwc autostart that run the room's Python (parking the pointer, keeping the TV's mode), and Ubuntu's `/etc/apparmor.d/croom-chromium`.
- **Kept:** `/etc/croom` (the config and the keys), `/var/lib/croom` (the Google sign-in, the PIN, the bookings),
  `/var/lib/croom-admin`, `/var/log/croom`. Installing the package and running `croom-setup` again brings the same room back.

**`apt purge croom`** also removes those four folders and the small system files the installer wrote for the room: the udev rule
and the module file of the virtual mouse, the journal's drop-in and, on a PC, LightDM's sign-in (`50-croom.conf`).

**Never undone**, and said so: the keyboard layout, kanshi's profile for the TV (the profile it replaced is still beside it as
`config.before-croom`), the user's groups, the packages the installer added and, on a PC, the desktop. Undoing them could take
away something the machine's owner uses, and a purge cannot know.

**Safety of a script that deletes as root.** The paths are constants in the script and are never read from the environment. A
folder is deleted only when its path is absolute, at least two folders deep and ends in the expected name, and a file system
mounted inside it is not crossed. The script acts on `remove` and `purge` only: an upgrade (`postrm upgrade`) does nothing.

**A room installed by the script is the same room.** The package looks at the paths, not at how they came to be: installing the
package on a room the script installed changes nothing, and removing it then removes that room.

## 6. Building it

`packaging/build-deb.sh [OUTPUT_DIR]` stages the files and packs them with `dpkg-deb --root-owner-group`. It needs no debhelper and
no root, so the tests build the real package. The files' dates are the commit's (`SOURCE_DATE_EPOCH`), and a `.sha256` is written
beside the `.deb`.

**The version.** From a tag `v2.1.0`: `2.1.0`. Otherwise the version `pyproject.toml` is working towards, as a build that sorts
before it: `2.0.0~git20261129.abc0ea06` (the commit's day, then the commit).

**The workflow** (`.github/workflows/package.yml`) builds the package and checks it, on a pull request that touches the package or
the installer, on demand (`workflow_dispatch`) and on a tag `v*`. The `.deb` is kept as a workflow artifact. On a tag, and only
then, it is also attached to a **draft** release for that tag: the owner reads it and publishes it. Nothing is tagged or published
by the project's automation. The door sign's releases (`door-sign-<n>`) are found by their own tags and are not affected.

## 7. Checking it for real

`.github/scripts/pc_install_check.sh package`, in a disposable container, as the PC install is checked (never on a machine one
keeps):

- **Debian 13 and Ubuntu 24.04 (amd64), the whole life of the package:** apt installs it with its dependencies and nothing else of
  the room; it starts nothing and creates nothing under `/opt/croom`; `croom-setup` then installs a single room, which starts on a
  desktop without a screen and answers on port 8080 on its first run; a newer package installed over it leaves the room, its
  release, its units and its config as they were and asks systemd nothing; `apt remove` leaves no service, no `/opt/croom`, and the
  config and data in place; `apt purge` leaves nothing.
- **Debian 12 (amd64):** the package installs (Python 3.11 is the floor), and `croom-setup` refuses the PC as the installer does,
  changing nothing.
- **Debian 12 and 13 on arm64** (GitHub's arm64 runners), the systems Raspberry Pi OS is built from: apt installs the package with
  its dependencies, and `croom-setup --help` runs. The installer's Raspberry Pi steps are not run there: a container is not a
  Raspberry Pi, and Debian lacks Raspberry Pi's own packages.

**What the first real runs found.** The first run of `apt remove` in a container reported that systemd had been asked nothing.
apt runs a package's scripts with a `PATH` of its own, whatever its caller's: `DPkg::Path`, which `apt-config dump DPkg::Path`
gives as `/usr/sbin:/usr/bin:/sbin:/bin` on Debian 12, Debian 13 and Ubuntu 24.04. The check's stand-in for `systemctl` is first
on the caller's `PATH` only, so `postrm` never reached it, and the upgrade's "systemd is asked nothing" had proved nothing. A
first fix, written down here before it had been run, put the stand-ins in `/usr/local/sbin`: that folder is not on apt's `PATH`,
and the second run failed the same way. The check now gives apt the same `PATH` with the stand-ins' folder in front
(`-o DPkg::Path=…`) for the package's own install, upgrade, remove and purge.

The unit tests (`tests/unit/installer/test_deb_package.py`) build the package and read it: its fields, its files, that the
installer inside is the repository's, the version from a tag and from a commit, and `postrm`'s remove and purge against a
machine's files in a temporary folder with a stand-in for `systemctl`.

**Not verified:** the package has not been installed on a Raspberry Pi or on a real PC. `croom-setup` on a Raspberry Pi is the
installer that real rooms were installed with, run from another path; that it is the same file is tested, and that it behaves the
same on a Pi is not. systemd stopping and disabling the services on `remove` was run against stand-ins only (a container has no
systemd of its own). The workflow's release job runs only on a tag: it has never run, because nothing was tagged.

## 8. What this is not

- Not the room's software as a package, and not an apt repository (sections 2 and 4).
- Not the table screen (`install-kiosk.sh` works from a clone of the repository, which its agent updates) or the dashboard
  (`install-dashboard.sh`, Docker): both stay scripts.
- Not a replacement for the script. `curl … | sudo bash` and `sudo bash installer/install.sh` work as before, and the quick start
  still leads with the one-line command.
- The dead `src/croom/installer/packaging.py` (the first prototype's generator of `croom-core`, `croom-ui`, `croom-ai` packages)
  is not used and not touched.

## 9. Decisions the owner may want to overrule

1. **Remove deletes `/opt/croom`**, and keeps the settings. The other reading (remove only stops the services) leaves 1.4 GB of
   software behind a package apt says is gone.
2. **Purge removes LightDM's sign-in on a PC**, so a purged PC shows LightDM's greeter at its next start instead of signing the
   room's user in to an empty desktop.
3. **Tags `v*`** for the package (and, later, the SD card image), next to the door sign's `door-sign-<n>`.
4. **A draft release**, not a published one, on a tag.
5. **`croom-setup` installs the newest `main`**, not the package's commit (section 4).
