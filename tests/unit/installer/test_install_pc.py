"""
installer/install.sh on a PC (x86-64, Debian 13 or Ubuntu 24.04 LTS): how it tells a PC from a Raspberry Pi, what it refuses before it
changes anything, the order of a PC's steps, and the desktop it sets up (LightDM signing the room's user in to labwc). A Raspberry
Pi's install is the one it always was: the last tests here hold its steps and their order.

Every command the installer would run as root is a stand-in: a bash function in the snippet, or a script first on PATH that writes
down what it was asked. Nothing here needs root, apt, systemd or a PC. The real thing is run in a container by
.github/scripts/pc_install_check.sh.
"""

import os
import subprocess
from pathlib import Path

import pytest

from tests.unit.installer.test_install_releases import Device

REPO = Path(__file__).resolve().parents[3]
SCRIPT = REPO / "installer" / "install.sh"

DEBIAN_13 = 'ID=debian\nVERSION_CODENAME=trixie\nPRETTY_NAME="Debian GNU/Linux 13 (trixie)"\n'
UBUNTU_2404 = 'ID=ubuntu\nVERSION_CODENAME=noble\nPRETTY_NAME="Ubuntu 24.04.3 LTS"\n'
PI_STEPS = ["check_root", "check_desktop_user", "check_platform", "create_user", "install_virtual_mouse", "set_keyboard_layout",
            "set_pointer_parking", "set_screen_mode", "keep_journal", "create_directories", "install_dependencies", "install_croom",
            "create_config", "keep_good_config", "install_credentials", "install_zoom_credentials", "create_service",
            "install_desktop_launcher", "enable_services", "print_completion"]
PC_STEPS = ["check_pc", "install_pc_dependencies", "create_directories", "install_croom", "create_config", "keep_good_config",
            "install_credentials", "install_zoom_credentials", "join_pc_groups", "install_virtual_mouse", "set_up_pc_desktop",
            "keep_journal", "create_service", "enable_services", "print_completion"]


def run_bash(snippet, env=None):
    merged = dict(os.environ)
    merged.update(env or {})
    return subprocess.run(["bash", "-c", snippet], capture_output=True, text=True, env=merged, cwd=REPO)


def me():
    return subprocess.check_output(["id", "-un"], text=True).strip()


class Pc:
    """A PC's files in a temporary folder: its os-release, where systemd says it runs, its display manager, and stand-ins first on
    PATH (apt-get, systemctl, usermod, apparmor_parser) that write down what they were asked. `apt_fails` names the apt-get
    subcommand that fails ("update" or "install"); "mirror" is an update that answers 0 while a mirror gave some of its lists up."""

    def __init__(self, root, os_release=DEBIAN_13, apt_fails=""):
        self.root = root
        self.os_release = root / "os-release"
        self.os_release.write_text(os_release)
        self.systemd = root / "run-systemd"
        self.systemd.mkdir()
        self.display_manager = root / "default-display-manager"
        self.display_manager_unit = root / "display-manager.service"
        self.calls = root / "calls.log"
        self.calls.touch()
        self.bin = root / "bin"
        self.bin.mkdir()
        for name in ("apt-get", "systemctl", "usermod", "apparmor_parser", "udevadm", "modprobe"):
            fails = f'[[ "$1" == "{apt_fails}" ]] && {{ echo "E: no such thing"; exit 100; }}\n' if name == "apt-get" and apt_fails else ""
            if name == "apt-get" and apt_fails == "mirror":
                fails = ('[[ "$1" == "update" ]] && { echo "W: Failed to fetch http://archive.ubuntu.com/ubuntu/dists/noble/universe/binary-amd64/'
                         'Packages  Connection timed out"; echo "W: Some index files failed to download. They have been ignored, or old ones used '
                         'instead."; exit 0; }\n')
            (self.bin / name).write_text(f'#!/bin/bash\necho "{name} $*" >> "{self.calls}"\n{fails}exit 0\n')
            (self.bin / name).chmod(0o755)

    def env(self):
        return {"PATH": f"{self.bin}:{os.environ['PATH']}", "OS_RELEASE_FILE": str(self.os_release), "MODEL_FILE": str(self.root / "no-model"),
                "SYSTEMD_RUN_DIR": str(self.systemd), "DISPLAY_MANAGER_FILE": str(self.display_manager),
                "DISPLAY_MANAGER_UNIT": str(self.display_manager_unit), "LIGHTDM_CONF_DIR": str(self.root / "lightdm"),
                "LABWC_DIR": str(self.root / "labwc"), "KANSHI_DIR": str(self.root / "kanshi"), "KEYBOARD_FILE": str(self.root / "keyboard"),
                "APPARMOR_DIR": str(self.root / "apparmor.d")}

    def run(self, snippet, **env):
        return run_bash(f"source {SCRIPT}; uname() {{ echo x86_64; }}; CROOM_USER={me()}; {snippet}", env={**self.env(), **env})

    def asked(self):
        return self.calls.read_text().splitlines()


@pytest.fixture
def pc(tmp_path):
    return Pc(tmp_path)


# --- Which kind of computer this is


@pytest.mark.parametrize("arch, model, kind", [
    ("x86_64", "", "pc"),
    ("aarch64", "Raspberry Pi 5 Model B Rev 1.0", "pi"),
    ("aarch64", "Raspberry Pi 4 Model B Rev 1.5", "pi"),
    ("aarch64", "", "pi"),                                      # another ARM board goes the Pi's way, as it always did
    ("aarch64", "NVIDIA Jetson Nano", "pi"),
    ("x86_64", "Raspberry Pi 5 Model B Rev 1.0", "pi"),          # the device tree is believed before the processor
])
def test_a_pc_is_an_x86_64_machine_that_is_not_a_raspberry_pi(arch, model, kind):
    result = run_bash(f"source {SCRIPT}; room_computer '{arch}' '{model}'")
    assert result.returncode == 0 and result.stdout.strip() == kind


def test_the_platform_check_reads_the_device_trees_model_and_says_what_it_found(tmp_path, pc):
    result = pc.run("check_platform; echo kind=$ROOM_COMPUTER")
    assert result.returncode == 0, result.stderr
    assert "kind=pc" in result.stdout and "This is a PC (x86-64)" in result.stdout
    model = tmp_path / "model"
    model.write_bytes(b"Raspberry Pi 5 Model B Rev 1.0\x00")
    result = run_bash(f"source {SCRIPT}; uname() {{ echo aarch64; }}; check_platform; echo kind=$ROOM_COMPUTER",
                      env={**pc.env(), "MODEL_FILE": str(model)})
    assert "kind=pi" in result.stdout and "Hardware: Raspberry Pi 5 Model B Rev 1.0" in result.stdout
    assert "PC" not in result.stdout and "not a Raspberry Pi" not in result.stdout          # a Pi is told nothing new
    result = run_bash(f"source {SCRIPT}; uname() {{ echo aarch64; }}; check_platform; echo kind=$ROOM_COMPUTER", env=pc.env())
    assert "kind=pi" in result.stdout and "not a supported room computer" in result.stdout   # an ARM board that is not a Pi
    result = run_bash(f"source {SCRIPT}; uname() {{ echo armv7l; }}; check_platform", env=pc.env())
    assert result.returncode == 1 and "Unsupported architecture" in result.stdout


# --- What a PC is refused for, before anything is changed


def refusal(result):
    assert result.returncode == 1, result.stdout + result.stderr
    assert "Nothing was changed." in result.stdout
    return result.stdout


@pytest.mark.parametrize("os_release", [DEBIAN_13, UBUNTU_2404])
def test_debian_13_and_ubuntu_24_04_are_the_systems_a_pc_may_run(tmp_path, os_release):
    pc = Pc(tmp_path, os_release=os_release)
    result = pc.run("check_platform; check_pc_system; echo passed")
    assert result.returncode == 0 and "passed" in result.stdout, result.stdout + result.stderr
    assert pc.asked() == []                                      # the checks ask nothing of apt or systemd


@pytest.mark.parametrize("os_release, name", [
    ('ID=debian\nVERSION_CODENAME=bookworm\nPRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\n', "Debian GNU/Linux 12 (bookworm)"),
    ('ID=ubuntu\nVERSION_CODENAME=jammy\nPRETTY_NAME="Ubuntu 22.04.5 LTS"\n', "Ubuntu 22.04.5 LTS"),
    ('ID=linuxmint\nID_LIKE="ubuntu debian"\nVERSION_CODENAME=wilma\nPRETTY_NAME="Linux Mint 22"\n', "Linux Mint 22"),
    ('ID=fedora\nPRETTY_NAME="Fedora Linux 42"\n', "Fedora Linux 42"),
])
def test_any_other_system_on_a_pc_is_refused_by_name(tmp_path, os_release, name):
    pc = Pc(tmp_path, os_release=os_release)
    words = refusal(pc.run("check_platform; check_pc_system"))
    assert f"Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), 64-bit. This is {name}." in words
    assert pc.asked() == []


def test_a_system_systemd_does_not_run_is_refused(pc):
    pc.systemd.rmdir()
    assert "systemd is not running this system" in refusal(pc.run("check_platform; check_pc_system"))


@pytest.mark.parametrize("manager", ["/usr/sbin/gdm3", "/usr/bin/sddm"])
def test_a_pc_that_starts_a_desktop_of_its_own_is_refused(pc, manager):
    pc.display_manager.write_text(manager + "\n")
    words = refusal(pc.run("check_platform; check_pc_system"))
    assert f"already starts a desktop of its own ({Path(manager).name})" in words and "without a desktop environment" in words


def test_a_display_manager_known_only_by_systemds_link_is_refused_too(pc):
    pc.display_manager_unit.symlink_to("/usr/lib/systemd/system/gdm.service")
    assert "already starts a desktop of its own (gdm)" in refusal(pc.run("check_platform; check_pc_system"))


def test_lightdm_from_an_earlier_run_is_not_another_desktop(pc):
    pc.display_manager.write_text("/usr/sbin/lightdm\n")
    assert pc.run("check_platform; check_pc_system").returncode == 0


def test_the_qt_touch_ui_is_not_part_of_a_pc(pc):
    assert "--enable-ui is the first prototype's Qt touch UI" in refusal(pc.run("ENABLE_UI=yes; check_platform; check_pc_system"))


def test_packages_that_cannot_be_installed_end_the_install_before_any_is(tmp_path):
    pc = Pc(tmp_path, apt_fails="install")
    words = refusal(pc.run("check_platform; check_pc_packages"))
    assert "cannot be installed here" in words and "universe" in words
    asked = pc.asked()
    assert asked[0] == "apt-get update"
    assert asked[1].startswith("apt-get install --simulate --no-install-recommends python3 ") and len(asked) == 2


def test_package_sources_out_of_reach_end_the_install_after_three_tries(tmp_path):
    pc = Pc(tmp_path, apt_fails="update")
    assert "apt-get update failed" in refusal(pc.run("check_platform; check_pc_packages", APT_RETRY_WAIT_S="0"))
    assert pc.asked() == ["apt-get update"] * 3


def test_a_mirror_that_gave_some_lists_up_is_not_taken_for_packages_that_do_not_exist(tmp_path):
    """apt-get update answers 0 with a warning then, and the packages of the missing lists look as if there were none: the install
    would blame the system's components for a mirror's bad minute. It is tried again, and then said for what it is."""
    pc = Pc(tmp_path, apt_fails="mirror")
    words = refusal(pc.run("check_platform; check_pc_packages", APT_RETRY_WAIT_S="0"))
    assert "cannot read its package sources now. Try again in a few minutes. Nothing was changed." in words
    assert "universe component" not in words
    assert pc.asked() == ["apt-get update"] * 3            # and nothing was asked to install, not even in pretence


def test_the_packages_asked_about_are_the_ones_installed_and_none_is_a_raspberry_pis(pc):
    assert pc.run("check_platform; check_pc_packages; install_pc_dependencies").returncode == 0
    update, simulated, installed = pc.asked()
    packages = simulated.removeprefix("apt-get install --simulate --no-install-recommends ").split()
    assert installed == "apt-get install -y --no-install-recommends " + " ".join(packages)
    for needed in ("python3-venv", "python3-dev", "gcc", "libc6-dev", "git", "lightdm", "labwc", "xwayland", "kanshi", "wlr-randr",
                   "pipewire-pulse", "wireplumber", "pipewire-bin", "libpulse0", "v4l-utils"):
        assert needed in packages or (needed == "pipewire-pulse" and "pipewire-audio" in packages), needed
    # A PC's meeting browser is Playwright's own, so no system Chromium (a snap on Ubuntu); and nothing a PC's archive lacks
    for absent in ("chromium", "chromium-browser", "libcamera-apps", "cec-utils", "pulseaudio", "python3-pyside6.qtcore", "network-manager"):
        assert absent not in packages, absent


# --- The order of a PC's install, and what it says when it stops


def steps_run(pc, stop_at=None, kind="pc"):
    """main() with every step a stand-in that says its name; `stop_at` fails as that step would."""
    names = sorted(set(PI_STEPS + PC_STEPS))
    stubs = "; ".join(f"{name}() {{ echo step:{name}; {'error stopped-here; ' if name == stop_at else ''}}}" for name in names
                      if name != "check_platform")
    snippet = f"check_platform() {{ echo step:check_platform; ROOM_COMPUTER={kind}; }}; {stubs}; main"
    result = pc.run(snippet)
    return [line.removeprefix("step:") for line in result.stdout.splitlines() if line.startswith("step:")], result


def test_a_pc_is_checked_first_then_given_its_software_and_only_then_set_up_to_start_it(pc):
    steps, result = steps_run(pc)
    assert result.returncode == 0, result.stderr
    assert steps == ["check_root", "check_desktop_user", "check_platform"] + PC_STEPS
    # What a PC does not get: the Pi's groups and system keyboard file, the Qt packages, the Start Croom desktop icon
    for step in ("create_user", "set_keyboard_layout", "install_dependencies", "install_desktop_launcher"):
        assert step not in steps
    assert "stopped" not in result.stdout


def test_a_pc_refused_at_its_checks_is_told_nothing_was_changed_and_no_step_follows(pc):
    steps, result = steps_run(pc, stop_at="check_pc")
    assert result.returncode == 1 and steps[-1] == "check_pc"
    assert "The install stopped at its checks: nothing on this PC was changed." in result.stdout


def test_a_pc_whose_download_fails_has_nothing_enabled_and_is_told_so(pc):
    for step in ("install_pc_dependencies", "install_croom"):
        steps, result = steps_run(pc, stop_at=step)
        assert result.returncode == 1 and steps[-1] == step
        assert "nothing was enabled" in result.stdout and "run the installer again" in result.stdout
        for later in ("join_pc_groups", "set_up_pc_desktop", "create_service", "enable_services"):
            assert later not in steps


def test_a_pc_that_stops_while_being_set_up_is_told_to_run_it_again_before_a_reboot(pc):
    steps, result = steps_run(pc, stop_at="set_up_pc_desktop")
    assert result.returncode == 1 and "enable_services" not in steps
    assert "run the installer again before you reboot" in result.stdout


# --- The desktop a PC is given


def test_lightdm_signs_the_rooms_user_in_to_labwc(pc):
    assert pc.run("write_autologin").returncode == 0
    (conf,) = (pc.root / "lightdm").iterdir()
    assert conf.name == "50-croom.conf"
    lines = conf.read_text().splitlines()
    assert lines[1:] == ["[Seat:*]", f"autologin-user={me()}", "autologin-user-timeout=0", "autologin-session=labwc", "user-session=labwc"]
    assert 'LIGHTDM_CONF_DIR="${LIGHTDM_CONF_DIR:-/etc/lightdm/lightdm.conf.d}"' in SCRIPT.read_text()


def test_the_desktop_starts_kanshi_then_parks_the_pointer_with_a_us_layout_and_the_tvs_mode(pc):
    result = pc.run("ID=debian; set_up_pc_desktop; set_up_pc_desktop")           # twice: every line is there once
    assert result.returncode == 0, result.stderr
    autostart = (pc.root / "labwc" / "autostart").read_text().splitlines()
    # The watch that has kanshi put the TV's mode back after the TV is switched off and on comes after the line that starts kanshi
    assert autostart == ["kanshi &", "/opt/croom/venv/bin/python -m croom.tv.park_pointer &",
                         "/opt/croom/venv/bin/python -m croom.tv.keep_screen_mode &"]
    assert (pc.root / "labwc" / "environment").read_text() == "XKB_DEFAULT_LAYOUT=us\n"
    assert "mode 1920x1080@60.000" in (pc.root / "kanshi" / "config").read_text()
    assert (pc.root / "lightdm" / "50-croom.conf").is_file()
    assert not (pc.root / "keyboard").exists()                   # the PC's own keyboard setting is its owner's
    assert pc.asked() == ["systemctl set-default graphical.target"] * 2
    assert not (pc.root / "apparmor.d").exists()                 # Debian needs no profile for the browser's sandbox


def test_on_ubuntu_the_meeting_browser_gets_the_apparmor_profile_its_sandbox_needs(pc):
    (pc.root / "apparmor.d").mkdir()
    assert pc.run("ID=ubuntu; allow_browser_sandbox").returncode == 0
    profile = (pc.root / "apparmor.d" / "croom-chromium").read_text()
    assert "profile croom-chromium /opt/croom/browsers/chromium-*/chrome-linux*/chrome flags=(unconfined) {" in profile
    assert "  userns,\n" in profile
    assert pc.asked() == [f"apparmor_parser -r {pc.root / 'apparmor.d' / 'croom-chromium'}"]


def test_no_apparmor_profile_where_apparmor_is_not(pc):
    assert pc.run("ID=ubuntu; allow_browser_sandbox").returncode == 0           # Ubuntu, but no /etc/apparmor.d
    (pc.root / "apparmor.d").mkdir()
    assert pc.run("ID=debian; allow_browser_sandbox").returncode == 0           # AppArmor, but Debian
    assert list((pc.root / "apparmor.d").iterdir()) == [] and pc.asked() == []


def test_the_rooms_user_joins_only_the_groups_this_system_has(pc):
    result = pc.run("getent() { [[ $1 == group && $2 != dialout && $2 != gpio ]]; }; join_pc_groups")
    assert result.returncode == 0, result.stderr
    assert pc.asked() == [f"usermod -aG {group} {me()}" for group in ("video", "audio", "input", "render")]


def test_a_pc_has_the_agents_and_the_helpers_units_and_no_touch_ui(tmp_path, pc):
    for kind in ("pc", "pi"):
        result = pc.run(f"SYSTEMD_DIR={tmp_path / kind}; ROOM_COMPUTER={kind}; write_units")
        assert result.returncode == 0, result.stderr
    assert sorted(p.name for p in (tmp_path / "pc").iterdir()) == ["croom-admin.service", "croom.service"]
    assert sorted(p.name for p in (tmp_path / "pi").iterdir()) == ["croom-admin.service", "croom-ui.service", "croom.service"]
    for unit in ("croom.service", "croom-admin.service"):       # the same units, word for word, on either computer
        assert (tmp_path / "pc" / unit).read_text() == (tmp_path / "pi" / unit).read_text()
    assert "ExecStartPre=/usr/bin/timeout 120 /bin/sh -c 'until [ -S /tmp/.X11-unix/X0 ]; do sleep 2; done'" in (
        tmp_path / "pc" / "croom.service").read_text()


def test_a_pc_enables_the_agent_and_the_helper_and_never_the_touch_ui(pc):
    assert pc.run("ROOM_COMPUTER=pc; ENABLE_UI=yes; enable_services").returncode == 0
    assert pc.asked() == ["systemctl enable croom.service", "systemctl enable --now croom-admin.service"]


BOTH_SERVICES = ["systemctl enable croom.service", "systemctl enable --now croom-admin.service"]
IS_THE_TOUCH_UI_ON = "systemctl is-enabled --quiet croom-ui.service"


def touch_ui_is(pc, enabled):
    """The stand-in systemctl, answering `is-enabled` as a Pi whose touch UI service is on, or off, would."""
    (pc.bin / "systemctl").write_text(
        f'#!/bin/bash\necho "systemctl $*" >> "{pc.calls}"\n[[ "$1" == "is-enabled" ]] && exit {0 if enabled else 1}\nexit 0\n')


def test_a_pi_enables_the_touch_ui_when_it_is_asked_for_and_never_by_itself(pc):
    """The first prototype's Qt touch UI is not the table screen. The installer used to enable it by itself on a Pi where it found a
    /dev/input/touchscreen* device: it now looks at no device, and enables the service for --enable-ui alone."""
    touch_ui_is(pc, enabled=False)
    result = pc.run("ROOM_COMPUTER=pi; enable_services")
    assert result.returncode == 0, result.stderr
    assert pc.asked() == BOTH_SERVICES + [IS_THE_TOUCH_UI_ON]
    assert "croom-ui" not in result.stdout + result.stderr
    pc.calls.write_text("")
    result = pc.run("ROOM_COMPUTER=pi; ENABLE_UI=yes; enable_services")
    assert result.returncode == 0, result.stderr
    assert pc.asked() == BOTH_SERVICES + ["systemctl enable croom-ui.service"]
    script = SCRIPT.read_text()
    enable = script[script.index("enable_services() {"):]
    assert "/dev/input" not in enable[:enable.index("\n}")] and "compgen" not in enable[:enable.index("\n}")]


def test_a_touch_ui_an_earlier_install_enabled_is_left_as_it_is_and_named_with_the_way_to_turn_it_off(pc):
    """The installer cannot tell a service it enabled by itself from one somebody asked for: it changes neither, and says how to."""
    touch_ui_is(pc, enabled=True)
    result = pc.run("ROOM_COMPUTER=pi; enable_services")
    assert result.returncode == 0, result.stderr
    assert pc.asked() == BOTH_SERVICES + [IS_THE_TOUCH_UI_ON]              # asked about, and neither enabled nor disabled
    said = result.stdout + result.stderr
    assert "is enabled from an earlier install and was left as it is" in said
    assert "sudo systemctl disable --now croom-ui.service" in said


def test_the_meeting_browsers_libraries_are_installed_on_a_pc_only(tmp_path):
    for kind, expected in (("pc", True), ("pi", False)):
        (tmp_path / kind).mkdir()
        device = Device(tmp_path / kind)
        device.run(f"ROOM_COMPUTER={kind}; install_croom")
        calls = device.logged()
        assert "playwright install chromium" in calls
        assert ("playwright install-deps chromium" in calls) is expected, kind


def test_a_pc_is_told_to_reboot_and_what_it_does_not_have(pc):
    result = pc.run("ROOM_COMPUTER=pc; ROOM_CONFIG=room.yaml; hostname() { echo room-3; }; print_completion")
    assert result.returncode == 0, result.stderr
    out = result.stdout
    assert "Croom installation complete" in out and "http://room-3:8080/" in out
    assert "Reboot this PC: sudo reboot." in out and f"{me()} is then signed in by itself" in out
    assert "A PC has no laptop switch" in out and "no Start Croom desktop icon" in out
    assert "VNC" not in out and "Edit the configuration" not in out
    assert "Edit the configuration" in pc.run("ROOM_COMPUTER=pc; hostname() { echo room-3; }; print_completion").stdout


# --- Root without sudo names the room's user


def test_root_without_sudo_names_the_rooms_user():
    result = run_bash(f"source {SCRIPT}; main() {{ echo user=$CROOM_USER; }}; run_installer --user alice", env={"SUDO_USER": ""})
    assert result.returncode == 0 and result.stdout.strip() == "user=alice"
    result = run_bash(f"bash {SCRIPT} --user", env={"SUDO_USER": ""})
    assert result.returncode == 1 and "--user needs the name" in result.stdout
    result = run_bash(f"source {SCRIPT}; CROOM_USER=; check_desktop_user")
    assert result.returncode == 1 and "--user NAME" in result.stdout
    assert "--user NAME" in run_bash(f"bash {SCRIPT} --help").stdout


def test_help_says_what_a_pc_must_run():
    out = run_bash(f"bash {SCRIPT} --help").stdout
    assert "A PC (x86-64, Debian 13 or" in out and "Ubuntu 24.04 LTS, installed without a desktop)" in out


# --- A Raspberry Pi's install is the one it always was


def test_a_raspberry_pis_steps_and_their_order_are_unchanged(pc):
    steps, result = steps_run(pc, kind="pi")
    assert result.returncode == 0, result.stderr
    assert steps == PI_STEPS
    assert not set(steps) & {"check_pc", "install_pc_dependencies", "join_pc_groups", "set_up_pc_desktop"}


def test_a_raspberry_pis_packages_keyboard_file_and_completion_words_are_unchanged(tmp_path, pc):
    text = SCRIPT.read_text()
    body = text.split("install_dependencies() {", 1)[1].split("\n}", 1)[0]
    for package in ('"$CHROMIUM_PKG"', "pulseaudio", "libpulse0", "v4l-utils", "libcamera-apps", "cec-utils", "python3-pyside6.qtcore"):
        assert package in body, package
    assert "PC_PACKAGES" not in body and "--no-install-recommends" not in body
    assert "wlr-randr" not in body                     # Raspberry Pi OS with the desktop has it: the watch says so and stops where not
    assert 'usermod -a -G video,audio,input,dialout,gpio "$CROOM_USER"' in text.split("create_user() {", 1)[1].split("\n}", 1)[0]
    result = pc.run("ROOM_COMPUTER=pi; set_keyboard_layout")
    assert result.returncode == 0, result.stderr
    assert (pc.root / "keyboard").read_text() == 'XKBLAYOUT="us"\nXKBVARIANT=""\n'
    assert (pc.root / "labwc" / "environment").read_text() == "XKB_DEFAULT_LAYOUT=us\n"
    out = pc.run("ROOM_COMPUTER=pi; hostname() { echo room; }; print_completion").stdout
    assert "the Start Croom icon on this device's desktop (over VNC)" in out and "Reboot this PC" not in out
