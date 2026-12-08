"""
The croom package (packaging/): the room computer's installer as a .deb, with the command that runs it, croom-setup.

What a person who installs it cares about: that it is the repository's installer and nothing more; that installing or upgrading it
never touches a room (the room's software lives in release folders that Settings updates and rolls back, and the package owns none of
them); that apt remove takes the room's software and services away and keeps its settings, and apt purge takes those too; and that
a script which deletes folders as root deletes only the ones it names.

The package is built for real here (dpkg-deb packs files; it installs nothing). Its scripts are never executed: they are sourced, and
their functions run against a machine's files in a temporary folder, with a stand-in for systemctl. The real apt install, remove and
purge run in a container only (.github/scripts/pc_install_check.sh package).
"""

import os
import shutil
import subprocess
from pathlib import Path

import pytest

from tests.unit.installer.test_install_pc import me, run_bash

REPO = Path(__file__).resolve().parents[3]
INSTALLER = REPO / "installer" / "install.sh"
PACKAGING = REPO / "packaging"
BUILD = PACKAGING / "build-deb.sh"
CONTROL = PACKAGING / "debian" / "control"
SETUP = PACKAGING / "debian" / "croom-setup"
POSTINST = PACKAGING / "debian" / "postinst"
POSTRM = PACKAGING / "debian" / "postrm"
COMMIT = "0123456789abcdef0123456789abcdef01234567"
# What the installer needs before it can ask apt for anything, and to build a release (evdev is compiled)
DEPENDS = ["bash", "python3 (>= 3.11)", "python3-venv", "python3-dev", "gcc", "libc6-dev", "git", "curl", "ca-certificates"]

needs_dpkg_deb = pytest.mark.skipif(shutil.which("dpkg-deb") is None, reason="dpkg-deb packs the package: Debian or Ubuntu")


def build(folder, **env):
    result = run_bash(f"bash {BUILD} {folder}", env={"CROOM_PACKAGE_COMMIT": COMMIT, "SOURCE_DATE_EPOCH": "1795953600", **env})
    assert result.returncode == 0, result.stderr
    return Path(result.stdout.strip().splitlines()[-1])


@pytest.fixture(scope="module")
def package(tmp_path_factory):
    return build(tmp_path_factory.mktemp("dist"), CROOM_PACKAGE_VERSION="v2.1.0")


def field(package, name):
    return subprocess.check_output(["dpkg-deb", "--field", str(package), name], text=True).strip()


def files(package):
    """{path: (mode, owner)} of what the package installs, folders left out."""
    listing = subprocess.check_output(["dpkg-deb", "--contents", str(package)], text=True)
    found = {}
    for line in listing.splitlines():
        mode, owner, _size, _day, _time, path = line.split(None, 5)
        if not mode.startswith("d"):
            found[path.removeprefix(".")] = (mode, owner)
    return found


# --- What the package is


@needs_dpkg_deb
def test_it_is_one_package_for_every_room_computer_named_after_its_tag(package):
    """A Raspberry Pi (arm64) and a PC (amd64) install the same file: the installer inside tells them apart."""
    assert package.name == "croom_2.1.0_all.deb"
    assert (field(package, "Package"), field(package, "Version"), field(package, "Architecture")) == ("croom", "2.1.0", "all")
    assert field(package, "Homepage") == "https://croom.to"
    digest = (package.parent / (package.name + ".sha256")).read_text().split()
    assert digest[1] == package.name and len(digest[0]) == 64


@needs_dpkg_deb
def test_it_carries_the_repositorys_installer_byte_for_byte_and_the_command_that_runs_it(package, tmp_path):
    subprocess.check_call(["dpkg-deb", "--extract", str(package), str(tmp_path / "root")])
    root = tmp_path / "root"
    assert (root / "usr/share/croom/installer/install.sh").read_bytes() == INSTALLER.read_bytes()
    assert (root / "usr/sbin/croom-setup").read_bytes() == SETUP.read_bytes()
    assert (root / "usr/share/croom/COMMIT").read_text() == COMMIT + "\n"
    assert (root / "usr/share/croom/VERSION").read_text() == "2.1.0\n"
    found = files(package)
    assert found["/usr/sbin/croom-setup"] == ("-rwxr-xr-x", "root/root")
    assert {owner for _mode, owner in found.values()} == {"root/root"}          # packed as root's, whoever built it
    assert all(mode in ("-rwxr-xr-x", "-rw-r--r--") for mode, _owner in found.values())


@needs_dpkg_deb
def test_it_owns_no_file_where_the_room_keeps_its_software_its_settings_or_its_data(package):
    """The release folders are the root helper's to build, switch and delete (Settings, then Software). A file of them listed by
    dpkg would be one apt and the helper both think is theirs."""
    found = files(package)
    assert sorted(found) == ["/usr/sbin/croom-setup", "/usr/share/croom/COMMIT", "/usr/share/croom/VERSION",
                             "/usr/share/croom/installer/install.sh", "/usr/share/doc/croom/README.Debian",
                             "/usr/share/doc/croom/copyright"]
    assert not [path for path in found if path.startswith(("/opt", "/etc", "/var", "/lib/systemd", "/usr/lib/systemd"))]


def depends_of(text):
    return [entry.strip() for entry in text.replace("\n", " ").split(",")]


def pc_packages():
    start = INSTALLER.read_text().index("PC_PACKAGES=(") + len("PC_PACKAGES=(")
    return INSTALLER.read_text()[start:INSTALLER.read_text().index("\n)", start)].split()


@needs_dpkg_deb
def test_it_depends_on_what_the_installer_needs_first_and_on_nothing_of_the_desktop(package):
    """On a PC the installer checks the machine and changes nothing on one it cannot set up. Were LightDM and labwc dependencies,
    apt would have given that PC a desktop before the installer could refuse it. The desktop, the browser and the sound stay the
    installer's to add, after its checks."""
    depends = depends_of(field(package, "Depends"))
    assert depends == DEPENDS
    assert depends == depends_of(CONTROL.read_text().split("\nDepends:", 1)[1].split("\nHomepage:", 1)[0])
    desktop = set(pc_packages()) - {entry.split()[0] for entry in DEPENDS} - {"python3"}
    assert {"lightdm", "labwc", "xwayland", "kanshi", "pipewire", "wireplumber"} <= desktop
    names = {entry.split()[0] for entry in depends}
    assert not names & desktop
    assert not names & {"chromium", "chromium-browser", "pulseaudio", "libcamera-apps", "cec-utils"}     # a Raspberry Pi's
    for other in ("Recommends", "Suggests", "Pre-Depends", "Conflicts", "Breaks", "Replaces"):
        assert f"\n{other}:" not in CONTROL.read_text(), other


def test_its_description_promises_what_the_room_does_and_no_more():
    """The first prototype's control file promised Microsoft Teams, Webex and zero-touch provisioning."""
    control = CONTROL.read_text()
    assert "Zoom and Google Meet" in control and "It is not the room's software" in control
    for word in ("Teams", "Webex", "Enterprise", "zero-touch", "Zero-touch", "AI"):
        assert word not in control, word
    assert "sudo croom-setup" in control


# --- Its version


def version(**env):
    cleared = {"CROOM_PACKAGE_VERSION": "", "CROOM_PACKAGE_COMMIT": "", "SOURCE_DATE_EPOCH": "1795953600"}
    result = run_bash(f'source {BUILD}; package_version "$(package_commit)"', env={**cleared, **env})
    assert result.returncode == 0, result.stderr
    return result.stdout.strip()


def test_a_tag_names_the_version_and_any_other_build_sorts_before_the_version_it_works_towards():
    assert version(CROOM_PACKAGE_VERSION="v2.1.0") == "2.1.0"
    assert version(CROOM_PACKAGE_VERSION="2.1.0") == "2.1.0"
    # pyproject.toml says 2.0.0.dev0: a build of a commit is 2.0.0~git<the commit's day>.<the commit>, which dpkg sorts before 2.0.0
    assert version(CROOM_PACKAGE_COMMIT=COMMIT) == "2.0.0~git20261129.01234567"
    # Something that is not a commit is not made part of a version (that apt reads the order as meant is seen in the container,
    # where a later build is installed over an earlier one: pc_install_check.sh package)
    assert version(CROOM_PACKAGE_COMMIT="not a commit") == "2.0.0~git20261129"


@pytest.mark.parametrize("wrong", ["two", "2.0.0-1", "1:2.0.0", "2.0 0", "2.0.0;rm"])
def test_a_version_that_cannot_be_a_packages_is_refused_before_anything_is_built(tmp_path, wrong):
    result = run_bash(f"bash {BUILD} {tmp_path / 'dist'}", env={"CROOM_PACKAGE_VERSION": wrong, "CROOM_PACKAGE_COMMIT": COMMIT})
    assert result.returncode == 1 and "cannot be a package's version" in result.stderr
    assert not (tmp_path / "dist").exists()


@needs_dpkg_deb
def test_the_same_commit_gives_the_same_package(tmp_path):
    first, second = build(tmp_path / "a", CROOM_PACKAGE_VERSION="2.1.0"), build(tmp_path / "b", CROOM_PACKAGE_VERSION="2.1.0")
    assert first.read_bytes() == second.read_bytes()


# --- croom-setup


def setup_with(installer, tmp_path):
    """croom-setup as the package installs it, reading its installer from `installer` instead of /usr/share/croom."""
    text = SETUP.read_text()
    assert text.count("INSTALLER=/usr/share/croom/installer/install.sh\n") == 1
    command = tmp_path / "croom-setup"
    command.write_text(text.replace("INSTALLER=/usr/share/croom/installer/install.sh\n", f"INSTALLER={installer}\n"))
    command.chmod(0o755)
    return command


def test_croom_setup_is_the_installer_with_its_options_and_help_names_the_command_that_was_typed(tmp_path):
    result = run_bash(f"{setup_with(INSTALLER, tmp_path)} --help")
    assert result.returncode == 0, result.stderr
    assert "Usage: croom-setup [options]" in result.stdout
    for option in ("--name NAME", "--config FILE", "--user NAME", "--no-service"):
        assert option in result.stdout, option
    # Run as it always was, the installer names itself as it always did
    plain = run_bash(f"bash {INSTALLER} --help")
    assert f"Usage: {INSTALLER} [options]" in plain.stdout and "croom-setup" not in plain.stdout


def test_croom_setup_hands_every_argument_to_the_installer_as_it_was_typed(tmp_path):
    fake = tmp_path / "install.sh"
    fake.write_text('printf "<%s>" "$CROOM_SETUP_COMMAND" "$@"\n')
    result = run_bash(f'{setup_with(fake, tmp_path)} --name "Board room" --user room --no-service')
    assert result.stdout == "<croom-setup><--name><Board room><--user><room><--no-service>"


def test_croom_setup_without_its_installer_says_so(tmp_path):
    result = run_bash(str(setup_with(tmp_path / "gone.sh", tmp_path)))
    assert result.returncode == 1 and "install the croom package again" in result.stderr


# --- Installing and upgrading: words, and nothing else


def test_installing_the_package_says_what_to_run_next_and_on_a_room_that_nothing_was_changed(tmp_path):
    new = run_bash(f"source {POSTINST}; VENV_LINK={tmp_path / 'venv'}; main configure")
    assert new.returncode == 0, new.stderr
    assert "This machine is not a room yet" in new.stdout and "sudo croom-setup " in new.stdout and "sudo croom-setup --help" in new.stdout
    python = tmp_path / "venv" / "bin" / "python"
    python.parent.mkdir(parents=True)
    python.write_text("#!/bin/sh\n")
    python.chmod(0o755)
    room = run_bash(f"source {POSTINST}; VENV_LINK={tmp_path / 'venv'}; main configure")
    assert "this machine is a room already, and its software was not changed or restarted" in room.stdout
    assert "Options, Settings, Software" in room.stdout and "not a room yet" not in room.stdout
    for word in ("abort-upgrade", "abort-remove", "triggered"):
        assert run_bash(f"source {POSTINST}; VENV_LINK={tmp_path / 'venv'}; main {word}").stdout == ""


def test_the_install_script_runs_no_command_that_could_change_a_room():
    """postinst only speaks. The installer is run by a person, with croom-setup: apt holds its lock while it installs the package,
    and an upgrade must never rebuild, switch or restart a room that Settings looks after."""
    lines = [line.strip() for line in POSTINST.read_text().splitlines()]
    code = "\n".join(line for line in lines if not line.startswith(("#", 'echo "croom: ')))          # what it does, not what it says
    for command in ("systemctl", "apt", "pip", "install.sh", "croom-setup", "rm ", "ln ", "mv ", "cp ", "curl", "git ", "sudo"):
        assert command not in code, command
    assert len([line for line in lines if line.startswith('echo "croom: ')]) == 5


# --- Removing and purging


class Machine:
    """A room computer's files in a temporary folder, written by the installer's own functions (so that what the package removes is
    held to what the installer writes), and postrm's functions pointed at them. systemctl is a stand-in first on PATH."""

    def __init__(self, root):
        self.root = root
        self.home = root / "home" / "room"
        self.opt, self.etc, self.data = root / "opt" / "croom", root / "etc" / "croom", root / "var" / "lib" / "croom"
        self.admin, self.log = root / "var" / "lib" / "croom-admin", root / "var" / "log" / "croom"
        self.units, self.run_systemd = root / "etc" / "systemd" / "system", root / "run" / "systemd" / "system"
        self.sudoers, self.apparmor = root / "etc" / "sudoers.d", root / "etc" / "apparmor.d"
        self.udev, self.modules = root / "etc" / "udev" / "rules.d", root / "etc" / "modules-load.d"
        self.journal, self.lightdm = root / "etc" / "systemd" / "journald.conf.d", root / "etc" / "lightdm" / "lightdm.conf.d"
        self.labwc, self.kanshi, self.keyboard = self.home / ".config" / "labwc", self.home / ".config" / "kanshi", root / "etc" / "default" / "keyboard"
        self.calls = root / "calls.log"
        self.bin = root / "bin"
        self.bin.mkdir(parents=True)
        self.calls.touch()
        (self.bin / "systemctl").write_text(f'#!/bin/bash\necho "systemctl $*" >> "{self.calls}"\nexit 0\n')
        (self.bin / "systemctl").chmod(0o755)
        self.run_systemd.mkdir(parents=True)

    def places(self):
        return (f"INSTALL_DIR={self.opt}; CONFIG_DIR={self.etc}; DATA_DIR={self.data}; ADMIN_DIR={self.admin}; LOG_DIR={self.log}; "
                f"SYSTEMD_DIR={self.units}; SYSTEMD_RUN_DIR={self.run_systemd}; SUDOERS_FILE={self.sudoers}/croom; "
                f"APPARMOR_FILE={self.apparmor}/croom-chromium; UDEV_RULE={self.udev}/99-croom-uinput.rules; "
                f"MODULES_FILE={self.modules}/croom-uinput.conf; JOURNAL_FILE={self.journal}/90-croom.conf; "
                f"AUTOLOGIN_FILE={self.lightdm}/50-croom.conf")

    def install(self, kind="pi", services=True):
        """What the installer leaves, by its own functions, as far as a test can run them."""
        env = {"SYSTEMD_DIR": str(self.units), "UDEV_RULES_DIR": str(self.udev), "MODULES_LOAD_DIR": str(self.modules),
               "JOURNALD_DIR": str(self.journal), "LIGHTDM_CONF_DIR": str(self.lightdm), "LABWC_DIR": str(self.labwc),
               "KANSHI_DIR": str(self.kanshi), "KEYBOARD_FILE": str(self.keyboard), "APPARMOR_DIR": str(self.apparmor),
               "DESKTOP_DIR": str(self.home / "Desktop"), "SUDOERS_DIR": str(self.sudoers), "PATH": f"{self.bin}:{os.environ['PATH']}"}
        self.home.mkdir(parents=True)
        self.apparmor.mkdir(parents=True)
        steps = ["write_uinput_rules", "write_journal_settings", "set_keyboard_layout", "set_pointer_parking", "set_screen_mode"]
        if kind == "pc":
            steps += ["write_autologin", "start_kanshi_with_the_desktop", "ID=ubuntu allow_browser_sandbox"]
        if services:
            steps += ["write_units"] + (["install_desktop_launcher"] if kind == "pi" else [])
        result = run_bash(f"source {INSTALLER}; CROOM_USER={me()}; ROOM_COMPUTER={kind}; INSTALL_DIR={self.opt}; "
                          "log() { :; }; apparmor_parser() { :; }; " + "; ".join(steps), env=env)
        assert result.returncode == 0, result.stderr
        # The room's software as a release, its link and browser; the room's settings and data
        python = self.opt / "releases" / COMMIT / "venv" / "bin" / "python"
        python.parent.mkdir(parents=True)
        python.write_text("#!/bin/sh\n")
        (self.opt / "venv").symlink_to(f"releases/{COMMIT}/venv")
        (self.opt / "browsers" / "chromium-1").mkdir(parents=True)
        for folder in (self.etc, self.data / "meet-profile", self.admin, self.log):
            folder.mkdir(parents=True)
        (self.etc / "config.yaml").write_text("room:\n  name: Board room\n")
        (self.etc / "zoom-credentials.json").write_text("{}")
        (self.data / "settings-pin.json").write_text("{}")
        (self.admin / "admin-state.json").write_text("{}")
        (self.log / "croom.log").write_text("")
        if services:                                                       # as systemctl enable links them
            for target, unit in (("multi-user.target.wants", "croom.service"), ("multi-user.target.wants", "croom-admin.service")):
                (self.units / target).mkdir(exist_ok=True)
                (self.units / target / unit).symlink_to(self.units / unit)
        self.calls.write_text("")

    def run(self, snippet):
        home = f"home_of() {{ echo {self.home}; }}"
        return run_bash(f"source {POSTRM}; {self.places()}; {home}; {snippet}", env={"PATH": f"{self.bin}:{os.environ['PATH']}"})

    def asked(self):
        return self.calls.read_text().splitlines()

    def left(self):
        """Every file and link under the machine's folders, as paths from its root (the stand-ins left out)."""
        return sorted(str(path.relative_to(self.root)) for path in self.root.rglob("*")
                      if (path.is_file() or path.is_symlink()) and self.bin not in path.parents and path != self.calls)


@pytest.fixture
def machine(tmp_path):
    return Machine(tmp_path)


def test_the_folders_the_package_removes_are_the_installers_own_and_are_not_read_from_the_environment():
    """As root, a path taken from the environment is a path someone else chose."""
    hostile = {name: "/somewhere/else" for name in ("INSTALL_DIR", "CONFIG_DIR", "DATA_DIR", "ADMIN_DIR", "LOG_DIR", "SYSTEMD_DIR")}
    result = run_bash(f'source {POSTRM}; echo "$INSTALL_DIR $CONFIG_DIR $DATA_DIR $ADMIN_DIR $LOG_DIR $SYSTEMD_DIR"', env=hostile)
    assert result.stdout.split() == ["/opt/croom", "/etc/croom", "/var/lib/croom", "/var/lib/croom-admin", "/var/log/croom", "/etc/systemd/system"]
    installer = run_bash(f'source {INSTALLER}; echo "$INSTALL_DIR $CONFIG_DIR $DATA_DIR $ADMIN_DIR $LOG_DIR $SYSTEMD_DIR"',
                         env={"ADMIN_DIR": "", "SYSTEMD_DIR": ""})
    assert installer.stdout == result.stdout
    assert ":-" not in "\n".join(line for line in POSTRM.read_text().splitlines() if "=" in line and not line.lstrip().startswith("#")
                                 and "${1:-}" not in line)


@pytest.mark.parametrize("kind", ["pi", "pc"])
def test_remove_takes_the_rooms_services_and_software_and_keeps_its_settings(machine, kind):
    machine.install(kind)
    before = machine.left()
    result = machine.run("main remove")
    assert result.returncode == 0, result.stderr
    units = ["croom.service", "croom-ui.service", "croom-admin.service"] if kind == "pi" else ["croom.service", "croom-admin.service"]
    assert machine.asked() == [f"systemctl disable --now {unit}" for unit in units] + ["systemctl daemon-reload"]
    gone = set(before) - set(machine.left())
    assert not set(machine.left()) - set(before)                                # nothing new was written
    assert not machine.opt.exists()
    assert {path for path in gone if not path.startswith("opt/croom/")} == {
        *(f"etc/systemd/system/{unit}" for unit in units),
        "etc/systemd/system/multi-user.target.wants/croom.service", "etc/systemd/system/multi-user.target.wants/croom-admin.service",
        *(("etc/sudoers.d/croom", "home/room/Desktop/croom.desktop") if kind == "pi" else ("etc/apparmor.d/croom-chromium",)),
    }
    # The settings, the keys, the Google sign-in's folder, the helper's record and the log are where they were
    assert (machine.etc / "config.yaml").read_text() == "room:\n  name: Board room\n"
    for kept in (machine.etc / "zoom-credentials.json", machine.data / "settings-pin.json", machine.data / "meet-profile",
                 machine.admin / "admin-state.json", machine.log / "croom.log", machine.udev / "99-croom-uinput.rules",
                 machine.modules / "croom-uinput.conf", machine.journal / "90-croom.conf", machine.kanshi / "config", machine.keyboard):
        assert kept.exists(), kept
    assert "the room's services and software were removed" in result.stdout
    assert "were kept" in result.stdout and "sudo apt purge croom removes them too" in result.stdout


def test_remove_takes_the_room_software_out_of_the_desktops_autostart_and_leaves_its_other_lines(machine):
    """The pointer's parking and the watch on the TV's mode run the room's Python, which is gone. kanshi, and anything the machine's
    owner added, stay."""
    machine.install("pc")
    autostart = machine.labwc / "autostart"
    assert autostart.read_text() == (f"{machine.opt}/venv/bin/python -m croom.tv.park_pointer &\n"
                                     f"{machine.opt}/venv/bin/python -m croom.tv.keep_screen_mode &\nkanshi &\n")
    autostart.write_text("wlr-randr --output HDMI-A-1 --on &\n" + autostart.read_text())
    autostart.chmod(0o640)
    assert machine.run("main remove").returncode == 0
    assert autostart.read_text() == "wlr-randr --output HDMI-A-1 --on &\nkanshi &\n"
    assert autostart.stat().st_mode & 0o777 == 0o640
    assert (machine.labwc / "environment").read_text() == "XKB_DEFAULT_LAYOUT=us\n"       # the keyboard layout is not undone
    assert (machine.lightdm / "50-croom.conf").exists()                                    # nor, by remove, who is signed in


def test_purge_takes_the_settings_and_the_small_system_files_and_says_what_it_leaves(machine):
    machine.install("pc")
    assert machine.run("main remove").returncode == 0
    result = machine.run("main purge")
    assert result.returncode == 0, result.stderr
    for gone in (machine.etc, machine.data, machine.admin, machine.log, machine.udev / "99-croom-uinput.rules",
                 machine.modules / "croom-uinput.conf", machine.journal / "90-croom.conf", machine.lightdm / "50-croom.conf"):
        assert not gone.exists(), gone
    # What is never undone: the layout, the TV's mode, the desktop's own autostart
    assert machine.left() == ["etc/default/keyboard", "home/room/.config/kanshi/config", "home/room/.config/labwc/autostart",
                              "home/room/.config/labwc/environment"]
    assert "the room's settings, keys, Google sign-in and log were removed" in result.stdout
    assert "left as they are: the keyboard layout, the TV's mode (kanshi), the user's groups and the packages the installer added" in result.stdout


@pytest.mark.parametrize("word", ["upgrade", "failed-upgrade", "abort-install", "abort-upgrade", "disappear", ""])
def test_an_upgrade_and_every_other_word_of_dpkgs_leave_the_room_exactly_as_it_is(machine, word):
    """A newer package replaces the installer. The room's release, link, units and settings are Settings' to change, not apt's."""
    machine.install("pi")
    before = machine.left()
    result = machine.run(f"main {word}")
    assert result.returncode == 0 and result.stdout == "" and result.stderr == ""
    assert machine.left() == before and machine.asked() == []
    assert os.readlink(machine.opt / "venv") == f"releases/{COMMIT}/venv"


def test_a_room_installed_without_services_is_removed_too_and_systemd_is_asked_nothing(machine):
    machine.install("pi", services=False)
    assert machine.run("room_user").stdout.strip() == me()                 # the owner of its config says whose room it is
    result = machine.run("main remove")
    assert result.returncode == 0 and machine.asked() == []
    assert not machine.opt.exists() and (machine.etc / "config.yaml").exists()
    assert f"{machine.opt}/venv/bin/python" not in (machine.labwc / "autostart").read_text()


def test_on_a_machine_systemd_does_not_run_the_units_are_deleted_and_systemctl_is_not_called(machine):
    """A container, or an image being prepared: there is nothing to stop, and the unit files still go."""
    machine.install("pi")
    machine.run_systemd.rmdir()
    assert machine.run("main remove").returncode == 0
    assert machine.asked() == [] and not list(machine.units.glob("croom*")) and not list(machine.units.glob("*/croom*"))


def test_a_machine_that_never_was_a_room_is_left_alone_and_told_nothing(machine):
    for word in ("remove", "purge"):
        result = machine.run(f"main {word}")
        assert result.returncode == 0 and result.stdout == "" and machine.asked() == [] and machine.left() == []


@pytest.mark.parametrize("path, name", [("", "croom"), ("/", "croom"), ("/croom", "croom"), ("opt/croom", "croom"), ("/opt", "croom"),
                                        ("/opt/croom/", "croom"), ("/opt/croom/releases", "croom"), ("/etc", "croom"),
                                        ("/var/lib", "croom-admin"), ("/var/lib/croom", "croom-admin"), ("/home", "croom")])
def test_a_folder_that_is_not_the_one_named_is_never_deleted(path, name):
    """rm is a stand-in here that says what it was asked: for these it must be asked nothing."""
    result = run_bash(f'source {POSTRM}; rm() {{ echo "rm $*"; }}; test() {{ true; }}; remove_tree "{path}" {name}; echo done')
    assert result.stdout == "done\n"


@pytest.mark.parametrize("path, name", [("/opt/croom", "croom"), ("/etc/croom", "croom"), ("/var/lib/croom", "croom"),
                                        ("/var/lib/croom-admin", "croom-admin"), ("/var/log/croom", "croom")])
def test_the_rooms_own_folders_are_the_ones_deleted_and_a_file_system_mounted_inside_is_not_crossed(tmp_path, path, name):
    folder = tmp_path / path.lstrip("/")
    folder.mkdir(parents=True)
    result = run_bash(f'source {POSTRM}; rm() {{ echo "rm $*"; }}; remove_tree "{folder}" {name}')
    assert result.stdout == f"rm -rf --one-file-system -- {folder}\n"


def test_postrm_names_every_unit_and_file_the_installer_writes_for_a_room():
    """Held to the installer's text: a unit or a file it comes to write under another name must be removed under that name."""
    installer, postrm = INSTALLER.read_text(), POSTRM.read_text()
    for unit in ("croom.service", "croom-ui.service", "croom-admin.service"):
        assert f'"$SYSTEMD_DIR/{unit}"' in installer and unit in postrm
    for written, constant in (('"$sudoers_dir/croom"', "SUDOERS_FILE=/etc/sudoers.d/croom"),
                              ('"$APPARMOR_DIR/croom-chromium"', "APPARMOR_FILE=/etc/apparmor.d/croom-chromium"),
                              ('"$UDEV_RULES_DIR/99-croom-uinput.rules"', "UDEV_RULE=/etc/udev/rules.d/99-croom-uinput.rules"),
                              ('"$MODULES_LOAD_DIR/croom-uinput.conf"', "MODULES_FILE=/etc/modules-load.d/croom-uinput.conf"),
                              ('"$JOURNALD_DIR/90-croom.conf"', "JOURNAL_FILE=/etc/systemd/journald.conf.d/90-croom.conf"),
                              ('"$LIGHTDM_CONF_DIR/50-croom.conf"', "AUTOLOGIN_FILE=/etc/lightdm/lightdm.conf.d/50-croom.conf"),
                              ('"$desktop_dir/croom.desktop"', '"$home/Desktop/croom.desktop"'),
                              ('line="$INSTALL_DIR/venv/bin/python -m croom.tv.park_pointer &"', '"$INSTALL_DIR/venv/bin/python -m croom.tv.park_pointer &"'),
                              ('line="$INSTALL_DIR/venv/bin/python -m croom.tv.keep_screen_mode &"', '"$INSTALL_DIR/venv/bin/python -m croom.tv.keep_screen_mode &"')):
        assert written in installer, written
        assert constant in postrm, constant
