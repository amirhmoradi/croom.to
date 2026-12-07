"""
A PC as the room computer, as the reference, the README and the guides describe it, held to the installers and the room software:
the systems named, the words a refusal says, the files written, what a PC does not have, and above all what was verified. Nothing
about a PC was run on real hardware, and the documents must go on saying so until something is.
"""

import re
from pathlib import Path

from croom.admin.nmcli import Wifi, WifiError
from croom.laptop.switch import NO_HEADER

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FRONT = (REPO / "README.md").read_text(encoding="utf-8")
INSTALL = (REPO / "installer" / "install.sh").read_text(encoding="utf-8")
KIOSK = (REPO / "installer" / "install-kiosk.sh").read_text(encoding="utf-8")
CHECK = REPO / ".github" / "scripts" / "pc_install_check.sh"
CI = (REPO / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
GUIDES = REPO / "docs" / "guides"


def squash(text):
    return re.sub(r"\s+", " ", text)


def section(title, text=REFERENCE):
    """A `## ` section of the reference, to its next `## ` heading."""
    start = text.index(f"\n## {title}\n")
    end = text.find("\n## ", start + 1)
    return squash(text[start:end if end != -1 else len(text)])


PC = section("A PC as the room computer")


def test_the_reference_has_the_pc_section_and_the_front_page_leads_to_it():
    for heading in ("## A PC as the room computer", "### What the installer does on a PC", "### What differs from a Raspberry Pi",
                    "### The table screen on a PC", "### What was verified, and how"):
        assert f"\n{heading}\n" in REFERENCE, heading
    assert "](docs/reference.md#a-pc-as-the-room-computer)" in FRONT and "### A PC instead of a Raspberry Pi" in FRONT
    assert "(#a-pc-as-the-room-computer)" in REFERENCE and "(#what-was-verified-and-how)" in REFERENCE


def test_the_systems_named_are_the_ones_the_installers_accept():
    assert "debian:trixie|ubuntu:noble) ;;" in INSTALL
    assert "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), 64-bit (x86-64)" in PC
    assert "Any other system, and any other release of these two, is refused." in PC
    assert "macOS and Windows are not supported" in PC
    assert '"$ID:$VERSION_CODENAME" != "debian:trixie"' in KIOSK
    assert "on **Debian 13 only**" in PC and "Ubuntu is refused, because its Chromium is a snap" in PC
    assert "Debian 13** or **Ubuntu 24.04 LTS**, installed without a desktop environment" in FRONT
    assert "Ubuntu 22.04" not in FRONT and "accepted by the installer" not in FRONT      # what the front page said before, and was not so


def test_the_words_a_refusal_says_are_the_installers():
    for words in ("On a PC, Croom is installed on Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), 64-bit",
                  "This PC already starts a desktop of its own", "Nothing was changed."):
        assert words in squash(INSTALL), words
        assert words.rstrip(".") in PC, words
    assert "apt-get install --simulate" in PC and 'apt-get install --simulate --no-install-recommends "${PC_PACKAGES[@]}"' in INSTALL
    assert "nothing was enabled" in PC and "nothing was enabled" in INSTALL


def test_the_files_and_packages_named_are_the_ones_written_and_installed():
    assert "`/etc/lightdm/lightdm.conf.d/50-croom.conf`" in PC
    assert 'LIGHTDM_CONF_DIR:-/etc/lightdm/lightdm.conf.d}' in INSTALL and '"$LIGHTDM_CONF_DIR/50-croom.conf"' in INSTALL
    assert "`/etc/lightdm/lightdm.conf.d/50-croom-kiosk.conf`" in PC and '"$LIGHTDM_CONF_DIR/50-croom-kiosk.conf"' in KIOSK
    assert "`/etc/apparmor.d/croom-chromium`" in PC and '"$APPARMOR_DIR/croom-chromium"' in INSTALL
    assert "`playwright install-deps chromium`" in PC and 'playwright" install-deps chromium' in INSTALL
    packages = INSTALL.split("PC_PACKAGES=(", 1)[1].split(")", 1)[0].split()
    for package in ("lightdm", "labwc", "xwayland", "kanshi", "wlr-randr", "pipewire-audio", "wireplumber", "pipewire-bin", "v4l-utils", "python3-dev"):
        assert package in packages, package
    assert "LightDM, labwc, Xwayland, kanshi and `wlr-randr`" in PC and "PipeWire with its PulseAudio server, WirePlumber and `pw-dump`" in PC
    assert "`video`, `audio`, `input`, `render` and `dialout`, those the system has" in PC
    assert "for group in video audio input render dialout; do" in INSTALL
    assert "--user NAME" in PC and "--user)" in INSTALL
    assert "1920x1080, 60 Hz" in PC and "mode 1920x1080@60.000" in INSTALL


def test_what_a_pc_does_not_have_is_said_in_the_softwares_own_words():
    assert NO_HEADER.split(":")[0] in PC                       # the Laptop switch page's words
    assert "no fields and no **Test the switch**" in PC
    try:
        Wifi(run=lambda args: (127, "env: 'nmcli': No such file or directory"), store=None, connections=Path("/nonexistent"),
             name="TV Pi").status()
    except WifiError as refused:
        assert str(refused) in PC                              # the Network page's words
    else:
        raise AssertionError("a device without nmcli must be refused in words")
    assert "no `/etc/sudoers.d/croom`" in PC and "`sudo systemctl start croom` over SSH" in PC
    main_pc = INSTALL.split("\nmain_pc() {", 1)[1].split("\n}\n", 1)[0]
    assert "install_desktop_launcher" not in main_pc and "set_keyboard_layout" not in main_pc
    assert "Left as you set it" in PC
    assert "Not installed (on Ubuntu it is a snap)" in PC and "chromium" not in INSTALL.split("PC_PACKAGES=(", 1)[1].split(")", 1)[0]
    assert "Refused: its packages are not installed." in PC and "--enable-ui is the first prototype's Qt touch UI" in INSTALL
    assert "The screens call the room computer the **TV Pi**" in PC
    assert "On a room computer that is not a Raspberry Pi (a PC) the page says why there is no switch" in REFERENCE
    assert "On a Raspberry Pi only (a PC has no GPIO header for the relay)." in REFERENCE


def test_the_table_screens_scale_is_said_as_the_kiosk_has_it():
    assert "--force-device-scale-factor=1.5" in KIOSK
    assert "1.5 times scale" in PC and "There is no setting for it yet" in PC and "1280 by 720" in PC
    assert 1920 / 1.5 == 1280 and 1080 / 1.5 == 720
    assert "There is no Room controls icon on a PC" in PC
    icon = KIOSK.split("write_desktop_icon() {", 1)[1].split("\n}\n", 1)[0]
    assert '[[ "$KIOSK_COMPUTER" == "pc" ]] && return 0' in icon


def test_nothing_claims_a_pc_was_tried_on_real_hardware():
    """Rule 5 (say what is true): the PC install was run in containers, and every document that offers a PC says so."""
    assert "**A PC has not been tried in a room yet.**" in PC
    assert "Nothing was run on real PC hardware." in PC
    assert "**not verified**" in PC
    for unseen in ("LightDM signing the user in at boot", "the picture on a real TV", "a real camera, microphone and speaker",
                   "`/dev/uinput`", "a real Zoom or Google Meet call", "a software update from **Settings**"):
        assert unseen in PC, unseen
    assert "It has not been tried in a room yet." in FRONT and "Nobody has yet seen it on real PC hardware" in FRONT
    assert "installed and checked in containers, not yet on real PC hardware" in FRONT
    assert "verified in containers only, never yet on real PC hardware" in squash(REFERENCE)       # among the known limitations
    for guide, words in (("croom-tv-pi-manual", "Verified in containers only, not yet on real PC hardware"),
                         ("croom-touch-pi-manual", "Verified in containers only, not yet on real PC hardware."),
                         ("croom-room-setup", "verified in containers only, not yet on real PC hardware")):
        html = re.sub(r"<[^>]+>", "", (GUIDES / guide / "index.html").read_text(encoding="utf-8"))
        assert words in squash(html), guide
    for page in ("92-tv-pi-manual.md", "91-touch-pi-manual.md"):
        text = (GUIDES / "confluence" / page).read_text(encoding="utf-8")
        assert "| A PC instead |" in text and "Verified in containers only, not yet on real PC hardware" in text, page
    # The TV Pi manual no longer says the installer takes any x86-64 system
    manual = (GUIDES / "croom-tv-pi-manual" / "index.html").read_text(encoding="utf-8")
    assert "accepts jammy" not in manual and "accepts jammy" not in (GUIDES / "confluence" / "92-tv-pi-manual.md").read_text(encoding="utf-8")


def test_the_check_the_reference_names_is_the_one_ci_runs():
    assert CHECK.is_file()
    assert "`.github/scripts/pc_install_check.sh`" in PC
    assert "bash /src/.github/scripts/pc_install_check.sh" in REFERENCE         # how to run it, under Develop and test
    check = CHECK.read_text(encoding="utf-8")
    assert "This is not a container" in check                                    # it refuses a machine someone keeps
    assert "the script refuses to run outside one" in REFERENCE
    # What the reference says was run is what the check checks
    for words, check_words in (("refuses a system without systemd, another release (Debian 12) and a PC with a display manager",
                                "a system without systemd is refused"),
                               ("the units pass `systemd-analyze verify`", "the units pass systemd-analyze verify"),
                               ("the meeting browser starts as the room's user", "the meeting browser starts as the room's user"),
                               ("the Google TV library is installed with the room software", "the Google TV library is installed with the room software"),
                               ("the TV's browser opens in kiosk mode on that desktop", "the TV's browser opens in kiosk mode on the desktop"),
                               ("the AppArmor profile is accepted by Ubuntu's own parser", "Ubuntu's parser accepts it"),
                               ("A second run of the installer finishes and keeps two releases", "a second run finishes, keeps two releases"),
                               ("A third run with `--no-service` finishes, asks systemd nothing about the room's services, leaves the units "
                                "of the first run as they were", "with --no-service a run finishes, asks systemd nothing about the room's "
                                "services and leaves the units as they were")):
        assert words in PC, words
        assert check_words in check, check_words
    # CI runs it for the room computer on both systems and for the table screen on Debian
    assert "pc_install_check.sh" in CI
    for image in ("debian:trixie", "ubuntu:24.04"):
        assert image in CI, image
    assert "`debian:trixie` and `ubuntu:24.04` (x86-64)" in PC
    assert "which CI runs at every change" in PC
