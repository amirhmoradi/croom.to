"""
installer/install-kiosk.sh on a PC (x86-64, Debian 13): the table screen's setup checks the machine before it changes anything, adds
the bare desktop Raspberry Pi OS already has (LightDM signing the user in to labwc) and Chromium, and leaves out what only a Pi's
desktop has (the Room controls icon). A Raspberry Pi's setup is the one it always was.

Every command it would run as root is a stand-in first on PATH that writes down what it was asked; nothing here needs root, apt,
systemd or a PC. The real thing is run in a container by .github/scripts/pc_install_check.sh kiosk.
"""

import os
import subprocess
from pathlib import Path

import pytest

from tests.unit.installer.test_install_kiosk_script import KioskPi

REPO = Path(__file__).resolve().parents[3]
SCRIPT = REPO / "installer" / "install-kiosk.sh"

DEBIAN_13 = 'ID=debian\nVERSION_CODENAME=trixie\nPRETTY_NAME="Debian GNU/Linux 13 (trixie)"\n'
UBUNTU_2404 = 'ID=ubuntu\nVERSION_CODENAME=noble\nPRETTY_NAME="Ubuntu 24.04.3 LTS"\n'


def me():
    return subprocess.check_output(["id", "-un"], text=True).strip()


class KioskPc(KioskPi):
    """A PC for the table screen: KioskPi's clone and folders, with a PC's os-release, no device tree, and stand-ins for apt-get and
    dpkg-query (`installed` are the packages the PC has already) beside systemctl's."""

    def __init__(self, root, os_release=DEBIAN_13, installed=(), apt_fails=""):
        super().__init__(root)
        self.os_release = root / "os-release"
        self.os_release.write_text(os_release)
        self.systemd = root / "run-systemd"
        self.systemd.mkdir()
        self.display_manager = root / "default-display-manager"
        self.home = root / "home"
        self.home.mkdir()
        fails = f'[[ "$1" == "{apt_fails}" ]] && {{ echo "E: no such thing"; exit 100; }}\n' if apt_fails else ""
        (self.bin / "apt-get").write_text(f'#!/bin/bash\necho "apt-get $*" >> "$CALLS"\n{fails}exit 0\n')
        have = " ".join(installed)
        (self.bin / "dpkg-query").write_text(
            f'#!/bin/bash\nfor have in {have}; do [[ "${{@: -1}}" == "$have" ]] && {{ printf "install ok installed"; exit 0; }}; done\nexit 1\n')
        for name in ("apt-get", "dpkg-query"):
            (self.bin / name).chmod(0o755)

    def run(self, snippet="main", **env):
        settings = {"OS_RELEASE_FILE": str(self.os_release), "MODEL_FILE": str(self.root / "no-model"), "SYSTEMD_RUN_DIR": str(self.systemd),
                    "DISPLAY_MANAGER_FILE": str(self.display_manager), "DISPLAY_MANAGER_UNIT": str(self.root / "display-manager.service"),
                    "LIGHTDM_CONF_DIR": str(self.root / "lightdm"), "BIN_DIR": str(self.root / "usr-local-bin"),
                    "KIOSK_HOME": str(self.home), "SKIP_PACKAGES": "", "SKIP_RASPI_CONFIG": "1"}
        settings.update(env)
        return super().run(f"uname() {{ echo x86_64; }}; check_root() {{ :; }}; {snippet}", **settings)

    def asked(self):
        return self.calls.read_text().splitlines()


def refusal(result):
    assert result.returncode == 1, result.stdout + result.stderr
    assert "Nothing was changed." in result.stderr
    return result.stderr


def test_a_pc_is_checked_then_given_the_desktop_chromium_the_kiosk_and_the_agent(tmp_path):
    pc = KioskPc(tmp_path)
    result = pc.run()
    assert result.returncode == 0, result.stdout + result.stderr
    packages = "lightdm lightdm-gtk-greeter xserver-xorg labwc xwayland libgl1-mesa-dri chromium chromium-sandbox fonts-liberation curl git python3 ca-certificates"
    assert pc.asked() == ["apt-get update", f"apt-get install --simulate --no-install-recommends {packages}",
                          f"apt-get install -y -qq --no-install-recommends {packages}",
                          "systemctl set-default graphical.target", "systemctl daemon-reload",
                          "systemctl enable croom-kiosk-agent.service", "systemctl restart croom-kiosk-agent.service"]
    lines = (tmp_path / "lightdm" / "50-croom-kiosk.conf").read_text().splitlines()
    assert lines[1:] == ["[Seat:*]", f"autologin-user={me()}", "autologin-user-timeout=0", "autologin-session=labwc", "user-session=labwc"]
    assert (pc.home / ".config" / "labwc" / "autostart").read_text() == f"{tmp_path / 'usr-local-bin' / 'croom-kiosk'} &\n"
    assert "--kiosk" in (tmp_path / "usr-local-bin" / "croom-kiosk").read_text()
    assert not (pc.home / "Desktop").exists()                    # a bare labwc has no desktop icons
    assert (pc.units / "croom-kiosk-agent.service").is_file() and os.readlink(pc.opt / "good") == f"releases/{pc.commit}"
    assert "Reboot this PC (sudo reboot)" in result.stdout and "This PC now asks to join the room" in result.stdout
    assert "Room controls icon" not in result.stdout


def test_an_update_of_the_table_screen_asks_nothing_of_apt_once_the_packages_are_there(tmp_path):
    everything = ("lightdm", "lightdm-gtk-greeter", "xserver-xorg", "labwc", "xwayland", "libgl1-mesa-dri", "chromium", "chromium-sandbox", "fonts-liberation",
                  "curl", "git", "python3", "ca-certificates")
    pc = KioskPc(tmp_path, installed=everything)
    result = pc.run(KIOSK_FROM_AGENT="1")                      # as the agent runs it from a new release
    assert result.returncode == 0, result.stdout + result.stderr
    assert not [call for call in pc.asked() if call.startswith("apt-get")]
    assert pc.asked() == ["systemctl set-default graphical.target", "systemctl daemon-reload", "systemctl enable croom-kiosk-agent.service"]


def test_only_the_missing_packages_are_asked_for(tmp_path):
    pc = KioskPc(tmp_path, installed=("lightdm", "lightdm-gtk-greeter", "xserver-xorg", "labwc", "xwayland", "libgl1-mesa-dri", "curl",
                                      "git", "python3", "ca-certificates"))
    assert pc.run().returncode == 0
    assert pc.asked()[1:3] == ["apt-get install --simulate --no-install-recommends chromium chromium-sandbox fonts-liberation",
                               "apt-get install -y -qq --no-install-recommends chromium chromium-sandbox fonts-liberation"]


@pytest.mark.parametrize("os_release, name", [
    (UBUNTU_2404, "Ubuntu 24.04.3 LTS"),
    ('ID=debian\nVERSION_CODENAME=bookworm\nPRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\n', "Debian GNU/Linux 12 (bookworm)"),
])
def test_any_other_system_on_a_pc_is_refused_before_anything_is_changed(tmp_path, os_release, name):
    pc = KioskPc(tmp_path, os_release=os_release)
    words = refusal(pc.run())
    assert f"the table screen is set up on Debian 13 (trixie), 64-bit. This is {name}" in words and "Chromium is a snap" in words
    assert pc.asked() == [] and not (tmp_path / "lightdm").exists() and not (tmp_path / "usr-local-bin").exists()
    assert not pc.opt.exists() and list(pc.home.iterdir()) == []


def test_a_pc_with_a_desktop_of_its_own_or_without_systemd_is_refused(tmp_path):
    pc = KioskPc(tmp_path)
    pc.display_manager.write_text("/usr/sbin/gdm3\n")
    assert "already starts a desktop of its own (gdm3)" in refusal(pc.run())
    pc.display_manager.write_text("/usr/sbin/lightdm\n")          # its own, from an earlier run: not another desktop
    pc.systemd.rmdir()
    assert "systemd is not running this system" in refusal(pc.run())
    assert pc.asked() == [] and not (tmp_path / "usr-local-bin").exists()


def test_packages_that_cannot_be_installed_end_the_setup_before_any_is(tmp_path):
    pc = KioskPc(tmp_path, apt_fails="install")
    assert "cannot be installed here" in refusal(pc.run())
    assert [call.split()[1] for call in pc.asked()] == ["update", "install"] and "--simulate" in pc.asked()[1]
    assert not (tmp_path / "lightdm").exists() and not (tmp_path / "usr-local-bin").exists()


def test_a_raspberry_pis_setup_is_unchanged(tmp_path):
    """The device tree says Raspberry Pi: no check of the system, no LightDM file, the Room controls icon as ever."""
    pc = KioskPc(tmp_path, os_release=UBUNTU_2404)
    model = tmp_path / "model"
    model.write_bytes(b"Raspberry Pi 5 Model B Rev 1.0\x00")
    result = pc.run("uname() { echo aarch64; }; main", MODEL_FILE=str(model), SKIP_PACKAGES="1")
    assert result.returncode == 0, result.stdout + result.stderr
    assert not (tmp_path / "lightdm").exists()
    assert (pc.home / "Desktop" / "room-controls.desktop").is_file()
    assert pc.asked() == ["systemctl daemon-reload", "systemctl enable croom-kiosk-agent.service",
                          "systemctl restart croom-kiosk-agent.service"]
    assert "the Room controls icon on the desktop reopens it" in result.stdout and "This Pi now asks to join the room" in result.stdout
    assert "PC" not in result.stdout


def test_an_arm_board_that_is_not_a_pi_goes_the_pis_way_as_before(tmp_path):
    pc = KioskPc(tmp_path)
    result = pc.run("uname() { echo aarch64; }; check_computer; echo kind=$KIOSK_COMPUTER")
    assert result.returncode == 0 and "kind=pi" in result.stdout and pc.asked() == []


def test_help_says_what_a_pc_must_run():
    out = subprocess.run(["bash", str(SCRIPT), "--help"], capture_output=True, text=True).stdout
    assert "A PC (x86-64, Debian 13 installed without a desktop)" in out


def test_a_user_who_never_signed_in_to_a_desktop_gets_a_config_folder_of_their_own(tmp_path):
    """A PC installed without a desktop: the user has no ~/.config. Made by root on the way to labwc's autostart it would be root's, and
    Chromium, which keeps its profile under it, would not start (the container check found exactly that). It is made the user's first."""
    body = SCRIPT.read_text().split("write_autostart() {", 1)[1].split("\n}\n", 1)[0]
    assert 'if [[ ! -d "$home/.config" ]]; then' in body
    assert body.index('chown "$KIOSK_USER:" "$home/.config"') < body.index('mkdir -p "$(dirname "$autostart")"')
    pc = KioskPc(tmp_path)
    assert pc.run("write_autostart").returncode == 0
    assert (pc.home / ".config" / "labwc" / "autostart").is_file()
