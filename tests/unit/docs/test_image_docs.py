"""
The SD card image, as the reference, the README and the quick start describe it, held to the image's own files: what is added to
Raspberry Pi's image, what the first start does, how the image is built and by which workflow, and above all what was verified.
The image was built and inspected. It has never been started on a Raspberry Pi, and an emulator did not get as far as Raspberry
Pi OS: the documents must go on saying so until someone has started one.
"""

import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FRONT = (REPO / "README.md").read_text(encoding="utf-8")
QUICK = (REPO / "docs" / "quick-start.md").read_text(encoding="utf-8")
BUILD = (REPO / "image" / "build-image.sh").read_text(encoding="utf-8")
BASE = (REPO / "image" / "base.env").read_text(encoding="utf-8")
FIRST_BOOT = (REPO / "image" / "files" / "croom-first-boot").read_text(encoding="utf-8")
UNIT = (REPO / "image" / "files" / "croom-first-boot.service").read_text(encoding="utf-8")
ROOM_FILE = (REPO / "image" / "files" / "croom.txt").read_text(encoding="utf-8")
WORKFLOW = (REPO / ".github" / "workflows" / "image.yml").read_text(encoding="utf-8")
PACKAGE_WORKFLOW = (REPO / ".github" / "workflows" / "package.yml").read_text(encoding="utf-8")
SPEC = (REPO / "docs" / "superpowers" / "specs" / "2026-11-29-sd-card-image-design.md").read_text(encoding="utf-8")


def squash(text):
    return re.sub(r"\s+", " ", text)


def section(title, text=REFERENCE):
    """A `## ` section of the reference, to its next `## ` heading."""
    start = text.index(f"\n## {title}\n")
    end = text.find("\n## ", start + 1)
    return squash(text[start:end if end != -1 else len(text)])


IMAGE = section("Start from the SD card image")
NEVER = "The image has never been started on a Raspberry Pi"


def test_the_reference_has_the_section_and_the_front_page_and_the_quick_start_lead_to_it():
    for heading in ("## Start from the SD card image", "### Write the card and start the room", "### What the first start does",
                    "### What was verified of the image"):
        assert f"\n{heading}\n" in REFERENCE, heading
    assert "[Start from the SD card image](#start-from-the-sd-card-image): a card that installs the room at its first start" in REFERENCE
    assert "](docs/reference.md#start-from-the-sd-card-image)" in FRONT and "\n### From an SD card image\n" in FRONT
    assert "](reference.md#start-from-the-sd-card-image)" in QUICK
    assert "specs/2026-11-29-sd-card-image-design.md" in REFERENCE and "plans/2026-11-29-sd-card-image.md" in REFERENCE


def test_every_document_says_the_image_has_never_been_started_on_a_raspberry_pi():
    """Built and inspected is not started. A document that drops this promises a room nobody has seen start."""
    assert f"**{NEVER}.**" in IMAGE and f"**{NEVER}.**" in squash(FRONT) and f"**{NEVER}.**" in squash(SPEC)
    assert "The image has never been started on a Raspberry Pi yet" in squash(QUICK)
    assert "It was built from Raspberry Pi's own image, and what was built was read back and inspected." in IMAGE
    assert "**Not verified:** the image started on a Raspberry Pi 4 or 5." in IMAGE
    assert "none of it has been seen" in IMAGE and "none of it has been seen" in squash(SPEC)
    assert "Never yet started on a Raspberry Pi. | [What was verified of the image]" in REFERENCE          # the one table
    assert "has never been started on a Raspberry Pi: it was built and inspected" in REFERENCE              # known limitations
    assert "which has never yet been started on a Raspberry Pi" in squash(REFERENCE)                        # where Set up a room leads to it
    assert "never yet on a Raspberry Pi" in WORKFLOW and "has never yet been started on a Raspberry Pi" in WORKFLOW


def test_the_emulator_is_said_to_have_shown_nothing():
    """It was tried and did not reach Raspberry Pi OS. Nowhere is the image said to have been booted in one."""
    assert "**Tried, and it did not work: an emulator.**" in IMAGE and "**Tried, and it did not work: an emulator.**" in squash(SPEC)
    assert "never reached Raspberry Pi OS" in IMAGE and "It showed nothing about the first start." in IMAGE
    assert "Two tries at starting it in an emulator did not reach Raspberry Pi OS" in IMAGE
    assert "two tries at an emulator did not reach Raspberry Pi OS" in squash(FRONT)
    for text in (IMAGE, squash(FRONT), squash(QUICK)):
        for claim in ("booted in an emulator", "boots in an emulator", "started in an emulator and", "tested on a Raspberry Pi", "works on a Raspberry Pi"):
            assert claim not in text, claim
    assert "qemu" not in WORKFLOW.lower().replace("no emulator", "")                    # the workflow builds and inspects: it starts nothing


def test_the_image_is_raspberry_pis_own_named_with_its_sum_and_the_documents_say_which():
    assert 'BASE_URL="https://downloads.raspberrypi.com/raspios_arm64/images/raspios_arm64-2026-10-06/2026-10-06-raspios-trixie-arm64.img.xz"' in BASE
    assert "on Raspberry Pi's image of 2026-10-06" in IMAGE and "released 2026-10-06" in BASE
    assert 'Raspberry Pi OS (64-bit, with the desktop, Debian 13 "trixie") exactly as Raspberry Pi publishes it' in IMAGE
    assert "with five files added and nothing changed or removed" in IMAGE
    assert 'check_sum "$BASE_FILE" "$BASE_SUM"' in BUILD and BUILD.index('check_sum "$BASE_FILE"') < BUILD.index('xz -dc -T0 "$BASE_FILE"')
    assert "downloads Raspberry Pi's image (1.4 GB) and checks its SHA-256" in IMAGE
    for text in (IMAGE, squash(FRONT)):
        assert "Raspberry Pi is a trademark of Raspberry Pi Ltd." in text
    assert "It is for a Raspberry Pi 4 (4 GB) or 5, and not for a PC." in IMAGE


def test_the_files_the_reference_lists_are_the_ones_the_build_adds():
    for path in ("/usr/lib/croom-image/croom-first-boot", "/usr/lib/croom-image/croom_<version>_all.deb", "/usr/lib/croom-image/IMAGE",
                 "/etc/systemd/system/croom-first-boot.service"):
        assert f"| `{path}` |" in REFERENCE, path
    assert "| `croom.txt`, on the boot partition |" in REFERENCE
    assert "IMAGE_LIB=/usr/lib/croom-image\n" in BUILD and "UNIT=/etc/systemd/system/croom-first-boot.service\n" in BUILD
    assert 'mcopy -o -i "$BOOT" "$IMAGE_DIR/files/croom.txt" ::croom.txt' in BUILD
    for added in ('echo "write $IMAGE_DIR/files/croom-first-boot $IMAGE_LIB/croom-first-boot"', 'echo "write $package $IMAGE_LIB/$name"',
                  'echo "write $info $IMAGE_LIB/IMAGE"', 'echo "write $IMAGE_DIR/files/croom-first-boot.service $UNIT"',
                  'echo "symlink $WANTS $UNIT"'):
        assert added in BUILD, added
    assert BUILD.count('echo "write ') == 4                                              # four files in the root file system, and croom.txt
    assert "`/usr/lib/croom-image/`, `/var/lib/croom-image/done`, `/var/log/croom-first-boot.log` | Only on a room started from the SD card image" in REFERENCE


def test_the_name_and_the_build_command_are_the_scripts():
    name = "croom-<version>-for-raspberry-pi-arm64.img.xz"
    assert f"`{name}`" in IMAGE and f"`{name}`" in squash(FRONT) and f"`{name}`" in squash(QUICK)
    assert 'name="croom-${version}-for-raspberry-pi-arm64.img"' in BUILD and 'out="$OUTPUT_DIR/$name.xz"' in BUILD
    assert "`bash image/build-image.sh` writes it to `dist/`" in IMAGE and 'OUTPUT_DIR="$REPO/dist"' in BUILD
    assert "bash image/build-image.sh" in FRONT
    assert "`bash image/build-image.sh --inspect FILE`" in IMAGE and "--inspect) INSPECT=" in BUILD
    assert "The build needs no root (it writes inside the image file with mtools and `debugfs`)" in IMAGE
    assert "mcopy" in BUILD and "debugfs -w -f" in BUILD and "e2fsck -fn" in BUILD
    assert "the root file system passes `e2fsck`" in IMAGE


def test_the_room_is_installed_at_the_first_start_and_nothing_of_it_is_in_the_image():
    assert "**The room's software is not in the image.**" in IMAGE and "that first start needs the internet" in IMAGE
    assert "the room's software is downloaded at that first start, which needs the internet" in squash(FRONT)
    assert "How long that is on a Raspberry Pi has not been timed." in IMAGE
    assert "/opt/croom" not in "\n".join(line for line in BUILD.splitlines() if line.strip().startswith("echo \"write"))
    assert "not in the image: the card installs it at its first start" in BUILD
    assert "`croom-setup` installs the newest `main`, as the script does" in IMAGE


def test_no_user_and_no_password_is_in_the_image_and_the_documents_say_who_asks_for_them():
    assert "**No user and no password is in the image.**" in IMAGE and "No user and no password is in the image." in squash(FRONT)
    assert "Raspberry Pi OS asks for them on the TV at its first start" in IMAGE
    assert "**Answer Raspberry Pi OS's first-start questions on the TV.**" in IMAGE
    assert "Whether it offers that for an image file you choose yourself, and which user it then leaves, has not been tried." in IMAGE
    assert "finish the first-start questions on the screen" in FIRST_BOOT
    for word in ("useradd", "chpasswd", "userconf", "password"):
        assert word not in BUILD and word not in "\n".join(line for line in FIRST_BOOT.splitlines() if not line.lstrip().startswith("#")), word


def test_what_the_reference_says_the_first_start_does_is_what_the_script_does():
    assert "`croom-first-boot.service` runs `/usr/lib/croom-image/croom-first-boot` at every start until it has finished once" in IMAGE
    assert "ExecStart=/usr/lib/croom-image/croom-first-boot\n" in UNIT and "ConditionPathExists=!/var/lib/croom-image/done\n" in UNIT
    assert "(`/var/lib/croom-image/done` then says so)" in IMAGE and "STATE_DIR=/var/lib/croom-image\n" in FIRST_BOOT
    assert "It waits for the internet (`https://github.com` must answer)." in IMAGE and "ONLINE_URL=https://github.com\n" in FIRST_BOOT
    assert "runs `croom-setup --user <user>`, with `--name` when `croom.txt` gives a name" in IMAGE
    assert 'options=(--user "$user")' in FIRST_BOOT and 'options+=(--name "$name")' in FIRST_BOOT and 'croom-setup "${options[@]}"' in FIRST_BOOT
    assert "A name of more than 80 characters is left out, and the log says so." in IMAGE and "${#name} > 80" in FIRST_BOOT
    assert "It marks itself done, disables itself and restarts the Pi." in IMAGE
    done = FIRST_BOOT[FIRST_BOOT.index("\nmain() {"):]
    assert done.index('croom-setup "${options[@]}"') < done.index("mark_done") < done.index("systemctl reboot")
    assert "systemd starts it again 5 minutes later" in IMAGE and "Restart=on-failure\n" in UNIT and "RestartSec=300\n" in UNIT
    assert "sudo tail -n 20 /var/log/croom-first-boot.log" in IMAGE and "StandardOutput=append:/var/log/croom-first-boot.log\n" in UNIT
    assert "sudo apt install /usr/lib/croom-image/croom_*_all.deb && sudo croom-setup" in IMAGE
    assert "A Pi on which the installer was run by hand is left alone by the first start from then on" in IMAGE
    assert "neither installs nor restarts" in IMAGE and "nothing to install, and no restart" in FIRST_BOOT
    assert "ROOM_PYTHON=/opt/croom/venv/bin/python\n" in FIRST_BOOT and "ROOM_UNIT=/etc/systemd/system/croom.service\n" in FIRST_BOOT


def test_the_cards_own_file_says_what_the_reference_says_of_naming_the_room():
    assert "In its file `croom.txt`, write the name after `name=`, on one line of 80 characters at most: `name=Board room`." in IMAGE
    assert "One line, 80 characters at most." in ROOM_FILE and "name=Board room" in ROOM_FILE and ROOM_FILE.endswith("\nname=\n")
    assert "Left empty, the room is named after the machine." in IMAGE and "Left empty, the room is named after the machine" in ROOM_FILE
    assert "Options, Settings, Room" in ROOM_FILE and "**Options**, **Settings**, **Room**" in IMAGE
    assert "Imager" not in ROOM_FILE                                                    # the card's file promises nothing that was not tried


def test_the_figures_in_the_reference_are_the_specs_measured_ones():
    assert "the packed image is 1.48 GB, under the 2 GiB that GitHub allows a release's file" in IMAGE and "1,480,098,372 bytes" in SPEC
    assert "31 blocks of 4096 bytes differ, of 6.7 GB, in the build that was measured" in IMAGE and "(33,298 bytes of 6.7 billion" in squash(SPEC)
    assert "6,744,440,832 unpacked" in SPEC and "1,364,720,984 bytes packed" in SPEC
    for same in ("`cmdline.txt`", "`config.txt`", "`user-data`", "`meta-data`", "`network-config`"):
        assert same in IMAGE[IMAGE.index("31 blocks of 4096 bytes differ"):IMAGE.index("**The build's own tests**")], same
    assert 'test "$size" -lt 2147483648' in WORKFLOW                                    # 2 GiB, checked at every build


def test_the_workflow_builds_on_demand_and_on_a_tag_and_only_ever_attaches_to_a_draft_release():
    """Nothing in the repository tags or publishes: the maintainer does."""
    assert "\n  workflow_dispatch:\n" in WORKFLOW and '\n    tags: ["v*"]\n' in WORKFLOW
    assert 'bash image/build-image.sh --package' in WORKFLOW and "bash image/build-image.sh --inspect dist/*.img.xz" in WORKFLOW
    creates = [line for line in WORKFLOW.splitlines() if "gh release create" in line]
    assert len(creates) == 1 and "--draft" in creates[0] and "--verify-tag" in creates[0]
    assert "git tag" not in WORKFLOW and "git push" not in WORKFLOW
    assert WORKFLOW.count("contents: write") == 1 and "\npermissions:\n  contents: read\n" in WORKFLOW
    assert "if: github.ref_type == 'tag' && startsWith(github.ref_name, 'v')" in WORKFLOW
    # One draft for a tag: the image's release job and the package's wait for each other
    group = "      group: release-${{ github.ref_name }}\n      cancel-in-progress: false\n"
    assert group in WORKFLOW and group in PACKAGE_WORKFLOW
    assert "on a tag attaches it to a draft release that the maintainer publishes" in IMAGE and "`.github/workflows/image.yml`" in IMAGE
    assert "sudo apt-get install -y --no-install-recommends mtools" in WORKFLOW
    for line in WORKFLOW.splitlines():                                                  # every action pinned by its commit
        if "uses:" in line:
            assert re.search(r"@[0-9a-f]{40} # v\d", line), line


def test_contributing_names_the_folder_and_the_workflow():
    contributing = (REPO / "CONTRIBUTING.md").read_text(encoding="utf-8")
    assert "├── image/" in contributing and "`image.yml` builds the SD card image from Raspberry Pi's own and inspects it" in contributing
    assert "without starting it" in contributing
