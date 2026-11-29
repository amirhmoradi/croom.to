"""
The SD card image's first start (image/files/croom-first-boot and its unit): the card installs a room on itself.

What a person who writes the card cares about: that it waits for the machine's user and for the internet instead of failing; that
the room gets the name they wrote in croom.txt; that it runs the installer once, as the user the desktop signs in, and only calls
itself done when the installer has finished; and that a failed install is tried again.

The script is never executed here: it is sourced, its paths pointed at a temporary folder, and getent, curl, apt-get, croom-setup,
systemctl and sleep are stand-ins that write down what they were asked. The states of the machine's users are the ones read from
the Raspberry Pi OS image of 2026-10-06 (the spec, section 2). Nothing here was run on a Raspberry Pi: the image has never been
started.
"""

import os
import subprocess
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
SCRIPT = REPO / "image" / "files" / "croom-first-boot"
UNIT = REPO / "image" / "files" / "croom-first-boot.service"
TEMPLATE = REPO / "image" / "files" / "croom.txt"

# /etc/passwd of the image as Raspberry Pi publishes it: uid 1000 is "pi" and cannot sign in; the wizard has its own account
AS_PUBLISHED = ("root:x:0:0:root:/root:/bin/bash\npi:x:1000:1000::/home/pi:/usr/sbin/nologin\n"
                "rpi-first-boot-wizard:x:109:65534:,,,,:/home/rpi-first-boot-wizard:/bin/bash\nnobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin\n")
# After the wizard, or Imager's customisation: the first account renamed and given a shell
RENAMED = "root:x:0:0:root:/root:/bin/bash\nroom:x:1000:1000:,,,:/home/room:/bin/bash\nnobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin\n"
# The other reading of what Imager's customisation leaves: "pi" as it was, and a new account beside it
SECOND_USER = ("root:x:0:0:root:/root:/bin/bash\npi:x:1000:1000::/home/pi:/usr/sbin/nologin\n"
               "meeting:x:1001:1001::/home/meeting:/bin/bash\nnobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin\n")


def run_bash(snippet, env=None):
    return subprocess.run(["bash", "-c", snippet], capture_output=True, text=True, env={**os.environ, **(env or {})}, cwd=REPO)


class Card:
    """The machine's files in a temporary folder, and stand-ins for every command the script would run."""

    def __init__(self, root):
        self.root = root
        self.boot = root / "boot" / "firmware"
        self.boot.mkdir(parents=True)
        self.passwd = root / "passwd"
        self.lightdm = root / "lightdm.conf"
        self.wizard = root / "piwiz.desktop"
        self.state = root / "state"
        self.packages = root / "packages"
        self.packages.mkdir()
        self.calls = root / "calls.log"
        self.calls.touch()
        self.published()

    def published(self):
        self.passwd.write_text(AS_PUBLISHED)
        self.lightdm.write_text("[Seat:*]\nuser-session=rpd-labwc\nautologin-user=rpi-first-boot-wizard\nautologin-session=rpd-labwc\n")
        self.wizard.write_text("[Desktop Entry]\nExec=piwiz\n")

    def users(self, passwd, autologin=None):
        """The wizard is done (or Imager did its work): its account and its autostart entry are gone."""
        self.passwd.write_text(passwd)
        self.wizard.unlink(missing_ok=True)
        line = f"autologin-user={autologin}\n" if autologin else ""
        self.lightdm.write_text(f"[Seat:*]\nuser-session=rpd-labwc\n{line}autologin-session=rpd-labwc\n")

    def name(self, text):
        (self.boot / "croom.txt").write_text(text)

    def run(self, snippet, more=""):
        setup = (f'source {SCRIPT}; BOOT_DIRS="{self.boot} {self.root}/boot"; WIZARD_AUTOSTART={self.wizard}; LIGHTDM_CONF={self.lightdm}; '
                 f'STATE_DIR={self.state}; DONE_FILE={self.state}/done; PACKAGE_DIR={self.packages}; WAIT_S=0; '
                 f'ROOM_PYTHON={self.root}/opt/croom/venv/bin/python; ROOM_UNIT={self.root}/units/croom.service; '
                 f'getent() {{ if [[ $# -eq 2 ]]; then grep "^$2:" {self.passwd}; else cat {self.passwd}; fi; }}; '
                 f'note() {{ echo "$*" >> {self.calls}; }}; sleep() {{ note "sleep $*"; }}; is_root() {{ true; }}; '
                 'curl() { note "curl $*"; }; apt-get() { note "apt-get $*"; }; dpkg() { note "dpkg $*"; }; systemctl() { note "systemctl $*"; }; '
                 'croom-setup() { note "croom-setup $*"; }; command() { [[ "$2" != croom-setup ]]; }; ')
        return run_bash(setup + more + snippet)

    def asked(self):
        return [line for line in self.calls.read_text().splitlines() if not line.startswith("sleep")]


@pytest.fixture
def card(tmp_path):
    return Card(tmp_path)


# --- The room's name, from croom.txt on the boot partition


@pytest.mark.parametrize("text, name", [
    ("name=Board room\n", "Board room"),
    ("# a comment\n\nname=Board room\n", "Board room"),
    ("name = Board room  \n", "Board room"),
    ("name=Board room\r\n", "Board room"),                         # saved by a Windows editor
    ('name="Board room"\n', "Board room"),
    ("name='Salle 3'\n", "Salle 3"),
    ("name=Salle du conseil d'administration\n", "Salle du conseil d'administration"),
    ("name=会議室 3\n", "会議室 3"),
    ("name=A=B\n", "A=B"),
    ("name=First\nname=Second\n", "First"),
    ("name=\n", ""),
    ("name=   \n", ""),
    ("#   name=Board room\n", ""),                                  # the example in the file's own comment is not a name
    ("hostname=room-3\n", ""),
    ("", ""),
])
def test_the_rooms_name_is_the_line_written_in_croom_txt(card, text, name):
    card.name(text)
    result = card.run("room_name")
    assert result.returncode == 0 and result.stdout == (name + "\n" if name else "")


def test_the_file_the_image_puts_on_the_card_names_no_room_until_someone_writes_one(card):
    """As the image has it, the room is named after the machine: the installer's own rule."""
    card.name(TEMPLATE.read_text(encoding="utf-8"))
    assert card.run("room_name").stdout == ""
    card.name(TEMPLATE.read_text(encoding="utf-8").replace("\nname=\n", "\nname=Board room\n"))
    assert card.run("room_name").stdout == "Board room\n"
    assert "name=Board room" in TEMPLATE.read_text(encoding="utf-8") and TEMPLATE.read_text(encoding="utf-8").endswith("\nname=\n")


def test_a_name_that_cannot_be_a_rooms_is_left_out_and_said_so_and_the_install_goes_on(card):
    """The installer refuses such a name and stops. A card that stopped there would never become a room."""
    card.name("name=" + "x" * 81 + "\n")
    result = card.run("room_name")
    assert result.returncode == 0 and result.stdout == ""
    assert "cannot be a room's name (one line, 80 characters at most): the room is named after this machine" in result.stderr
    card.name("name=" + "x" * 80 + "\n")
    assert card.run("room_name").stdout == "x" * 80 + "\n"


def test_the_name_is_read_from_boot_when_the_card_is_mounted_there(card):
    (card.root / "boot" / "croom.txt").write_text("name=Old place\n")
    assert card.run("room_name").stdout == "Old place\n"
    card.name("name=New place\n")                                  # /boot/firmware is looked at first
    assert card.run("room_name").stdout == "New place\n"
    assert card.run("room_name; echo ok", more=f'BOOT_DIRS="{card.root}/nowhere"; ').stdout == "ok\n"     # no file: no name, no error


# --- The machine's user


def test_while_the_first_start_wizard_is_still_to_run_the_machine_has_no_user(card):
    """The image as published: "pi" cannot sign in, and the wizard's own account is the one LightDM signs in."""
    assert card.run("room_user").stdout == "" and card.run("has_user").returncode == 1
    card.wizard.unlink()                                           # its account alone is enough to say it is not done
    assert card.run("room_user").stdout == ""
    card.users(RENAMED, autologin="room")
    card.wizard.write_text("[Desktop Entry]\n")                    # and so is its autostart entry alone
    assert card.run("room_user").stdout == ""


def test_the_rooms_user_is_the_one_the_desktop_signs_in(card):
    card.users(RENAMED, autologin="room")
    assert card.run("room_user").stdout == "room\n" and card.run("has_user").returncode == 0


def test_a_new_account_beside_pi_is_the_rooms_user_too(card):
    """If Imager's customisation makes a second account and leaves "pi" as it was, that account is the room's: by LightDM's
    word when it has one, and as the first account a person signs in to when it has none."""
    card.users(SECOND_USER, autologin="meeting")
    assert card.run("room_user").stdout == "meeting\n"
    card.users(SECOND_USER)
    assert card.run("room_user").stdout == "meeting\n"


@pytest.mark.parametrize("autologin", ["pi", "root", "nobody", "gone", ""])
def test_an_account_nobody_signs_in_to_is_never_the_rooms_user(card, autologin):
    card.users(AS_PUBLISHED.replace("rpi-first-boot-wizard:x:109:65534:,,,,:/home/rpi-first-boot-wizard:/bin/bash\n", ""), autologin=autologin or None)
    assert card.run("room_user").stdout == ""                      # "pi" with nologin, root, nobody: the card goes on waiting
    card.users(RENAMED, autologin=autologin or None)
    assert card.run("room_user").stdout == "room\n"                # with a real account there, it is taken instead


# --- The first start itself


def package(card):
    (card.packages / "croom_2.1.0_all.deb").write_text("")
    return card.packages / "croom_2.1.0_all.deb"


def test_the_first_start_installs_the_package_from_the_card_and_runs_the_installer_as_that_user_under_that_name(card):
    card.users(RENAMED, autologin="room")
    card.name("name=Board room\n")
    deb = package(card)
    result = card.run("main; echo code=$?")
    assert "code=0" in result.stdout, result.stdout + result.stderr
    assert card.asked() == ["curl -fsS --max-time 10 -o /dev/null https://github.com", "dpkg --configure -a", f"apt-get install -y {deb}",
                            "croom-setup --user room --name Board room", "systemctl disable croom-first-boot.service", "systemctl reboot"]
    assert (card.state / "done").is_file()
    assert "installing the room for user room, named Board room" in result.stdout
    assert "The TV then says where to open the room page." in result.stdout


def test_with_no_name_written_the_installer_names_the_room_after_the_machine(card):
    card.users(RENAMED, autologin="room")
    package(card)
    assert "code=0" in card.run("main; echo code=$?").stdout
    assert "croom-setup --user room" in card.asked() and not [line for line in card.asked() if "--name" in line]


def test_the_name_reaches_the_installer_as_one_argument_whatever_is_in_it(card):
    card.users(RENAMED, autologin="room")
    card.name("name=Salle 3; rm -rf $HOME \"x\"\n")
    package(card)
    result = card.run("main", more='croom-setup() { printf "<%s>" "$@" >> ' + str(card.calls) + '; echo >> ' + str(card.calls) + '; }; ')
    assert result.returncode == 0
    assert '<--user><room><--name><Salle 3; rm -rf $HOME "x">' in card.calls.read_text()


def test_it_waits_for_the_user_and_then_for_the_internet_and_says_what_it_waits_for(card):
    deb = package(card)
    # The wizard is finished at the third look (the names here are not the script's own: a function sees its caller's locals)
    more = (f'looked=0; has_user() {{ looked=$((looked + 1)); (( looked > 2 )) && cp {card.root}/renamed {card.passwd} && rm -f {card.wizard}; '
            f'[[ -n "$(room_user)" ]]; }}; fetched=0; curl() {{ fetched=$((fetched + 1)); note "curl $fetched"; (( fetched > 2 )); }}; ')
    (card.root / "renamed").write_text(RENAMED)
    card.lightdm.write_text("[Seat:*]\nautologin-user=room\n")
    result = card.run("main; echo code=$?", more=more)
    assert "code=0" in result.stdout, result.stdout + result.stderr
    assert result.stdout.count("waiting for this machine's user: finish the first-start questions on the screen") == 1
    assert result.stdout.count("waiting for the internet: plug in a network cable, or set the Wi-Fi up") == 1
    assert card.asked() == ["curl 1", "curl 2", "curl 3", "dpkg --configure -a", f"apt-get install -y {deb}", "croom-setup --user room",
                            "systemctl disable croom-first-boot.service", "systemctl reboot"]
    assert card.calls.read_text().count("sleep 0") == 4            # two waits for the user, two for the internet


def test_an_installer_that_fails_leaves_the_card_to_try_again_and_is_not_called_done(card):
    """systemd starts the service again after a failure (Restart=on-failure): the installer can be run twice."""
    card.users(RENAMED, autologin="room")
    package(card)
    result = card.run("main; echo code=$?", more='croom-setup() { note "croom-setup $*"; return 1; }; ')
    assert "code=1" in result.stdout and "the installer did not finish: trying again in a few minutes" in result.stdout
    assert not (card.state / "done").exists()
    assert not [line for line in card.asked() if line.startswith("systemctl")]          # not disabled, not restarted
    failed = card.run("main; echo code=$?", more='apt-get() { note "apt-get $*"; return 100; }; ')
    assert "code=1" in failed.stdout and "the croom package could not be installed" in failed.stdout
    assert not (card.state / "done").exists()


def test_a_card_without_the_package_says_it_is_not_a_whole_image(card):
    card.users(RENAMED, autologin="room")
    result = card.run("main; echo code=$?")
    assert "code=1" in result.stdout and "this is not a whole Croom image" in result.stdout
    assert not [line for line in card.asked() if line.startswith(("croom-setup", "systemctl", "apt-get"))]


def test_a_package_that_is_installed_already_is_not_installed_again(card):
    card.users(RENAMED, autologin="room")
    assert "code=0" in card.run("main; echo code=$?", more="command() { true; }; ").stdout
    assert card.asked() == ["curl -fsS --max-time 10 -o /dev/null https://github.com", "dpkg --configure -a", "croom-setup --user room",
                            "systemctl disable croom-first-boot.service", "systemctl reboot"]


def installed_by_hand(card, unit=True):
    """What the installer leaves when it has finished: the running release's Python, and the room's service."""
    python = card.root / "opt" / "croom" / "venv" / "bin" / "python"
    python.parent.mkdir(parents=True)
    python.write_text("#!/bin/sh\n")
    python.chmod(0o755)
    if unit:
        (card.root / "units").mkdir()
        (card.root / "units" / "croom.service").write_text("[Service]\n")


def test_a_machine_someone_installed_by_hand_is_left_alone_and_not_restarted(card):
    """The reference tells a person whose card seems stuck to run the installer themselves. The service, tried again five minutes
    later, must not install over them and restart the machine under them."""
    card.users(RENAMED, autologin="room")
    package(card)
    installed_by_hand(card)
    result = card.run("main; echo code=$?")
    assert "code=0" in result.stdout and "this machine is a room already (the installer was run by hand)" in result.stdout
    assert card.asked() == ["systemctl is-enabled --quiet croom.service", "systemctl disable croom-first-boot.service"]
    assert (card.state / "done").is_file()


def test_a_machine_installed_by_hand_while_the_card_waited_is_left_alone_too(card):
    package(card)
    more = (f'looked=0; has_user() {{ looked=$((looked + 1)); (( looked > 1 )) && cp {card.root}/renamed {card.passwd} && rm -f {card.wizard} '
            f'&& mkdir -p {card.root}/units && touch {card.root}/units/croom.service; [[ -n "$(room_user)" ]]; }}; ')
    (card.root / "renamed").write_text(RENAMED)
    card.lightdm.write_text("[Seat:*]\nautologin-user=room\n")
    installed_by_hand(card, unit=False)                            # the unit appears while it waits for the user
    result = card.run("main; echo code=$?", more=more)
    assert "code=0" in result.stdout and "this machine is a room already" in result.stdout
    assert not [line for line in card.asked() if line.startswith(("croom-setup", "apt-get", "dpkg", "systemctl reboot"))]


@pytest.mark.parametrize("left", ["no unit", "not enabled"])
def test_an_install_that_stopped_half_way_is_not_taken_for_a_room(card, left):
    """The release is linked before the service is written and enabled: a first start cut off between the two goes on."""
    card.users(RENAMED, autologin="room")
    package(card)
    installed_by_hand(card, unit=left == "not enabled")
    more = 'systemctl() { note "systemctl $*"; [[ "$1" != is-enabled ]]; }; ' if left == "not enabled" else ""
    result = card.run("main; echo code=$?", more=more)
    assert "code=0" in result.stdout and "is a room already" not in result.stdout
    assert "croom-setup --user room" in card.asked() and card.asked()[-1] == "systemctl reboot"


def test_once_done_it_does_nothing_and_asks_nothing(card):
    card.users(RENAMED, autologin="room")
    card.state.mkdir()
    (card.state / "done").write_text("2026-11-29 10:00:00\n")
    result = card.run("main; echo code=$?")
    assert "code=0" in result.stdout and "nothing to do" in result.stdout and card.asked() == []


def test_it_refuses_to_run_as_anyone_but_root(card):
    result = card.run("main; echo code=$?", more="is_root() { false; }; ")
    assert "code=1" in result.stdout and "this must be run as root" in result.stdout and card.asked() == []


# --- The unit


def unit_lines(key):
    return [line.split("=", 1)[1] for line in UNIT.read_text(encoding="utf-8").splitlines() if line.startswith(key + "=")]


def test_the_unit_runs_the_script_where_the_image_puts_it_until_it_has_finished_once():
    script = SCRIPT.read_text(encoding="utf-8")
    assert unit_lines("ExecStart") == ["/usr/lib/croom-image/croom-first-boot"]
    assert "STATE_DIR=/var/lib/croom-image\n" in script and 'DONE_FILE="$STATE_DIR/done"\n' in script
    assert unit_lines("ConditionPathExists") == ["!/var/lib/croom-image/done"]
    assert unit_lines("WantedBy") == ["multi-user.target"]
    assert "PACKAGE_DIR=/usr/lib/croom-image\n" in script


def test_the_unit_never_holds_the_start_up_and_tries_a_failed_install_again():
    """It may wait a long time for a person or a network: the desktop and the wizard must come up meanwhile."""
    assert unit_lines("Type") == ["exec"]
    assert unit_lines("Restart") == ["on-failure"] and unit_lines("RestartSec") == ["300"]
    assert "network-online.target" in unit_lines("After")[0] and "cloud-final.service" in unit_lines("After")[0]
    assert unit_lines("Wants") == ["network-online.target"]
    assert not unit_lines("User")                                  # root: the installer is run as root


def test_what_it_says_is_kept_in_a_file_of_its_own():
    """The installer restarts the journal: the log of the first start is a file, which the script's own words name."""
    assert unit_lines("StandardOutput") == ["append:/var/log/croom-first-boot.log"] and unit_lines("StandardError") == ["inherit"]
    assert "/var/log/croom-first-boot.log" in SCRIPT.read_text(encoding="utf-8")
    assert "DEBIAN_FRONTEND=noninteractive" in unit_lines("Environment")


def test_the_script_holds_no_password_no_key_and_makes_no_user():
    """A public image with a password in it is a room anyone on the network can sign in to. The script reads the accounts
    (getent passwd) and changes none."""
    code = "\n".join(line for line in SCRIPT.read_text(encoding="utf-8").splitlines() if not line.lstrip().startswith("#"))
    for word in ("chpasswd", "useradd", "adduser", "usermod", "userconf", "ssh", "authorized_keys", "password"):
        assert word not in code, word
    assert code.count("passwd") == code.count("getent passwd") == 3
