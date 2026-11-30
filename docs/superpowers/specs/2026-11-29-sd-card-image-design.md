# A ready-made SD card image

**Date:** 2026-11-29. **Status:** approved by the owner as a roadmap item ("A ready-made SD card image. An image to copy onto a
memory card, so that a room starts without running the installer by hand"); built on the branch `feat/sd-card-image`, which
starts from `feat/system-package`.
**Builds on:** `2026-11-29-system-package-design.md` (the image carries the croom package, and its first start runs `croom-setup`)
and the quick start (`docs/quick-start.md`: the room an install with no config leaves, and its first-run screen on the TV).

**The image has never been started on a Raspberry Pi.** It was built from Raspberry Pi's own image, and what was built was read
back and inspected. Two tries at starting it in an emulator did not reach Raspberry Pi OS (section 4). Every document that names
the image says so, and the tests hold them to it.

## 1. The gap

A room is made by writing Raspberry Pi OS to a card, starting the Pi, signing in (a keyboard, or SSH) and running the installer.
The roadmap asks for a card that becomes a room by itself.

## 2. What was looked up, and when

These tools changed in the last year, so nothing here is from memory. Two kinds of source, kept apart:

**Read from the base image itself** (Raspberry Pi OS 64-bit with the desktop, Trixie, released 2026-10-06, opened with mtools and
`debugfs` on 2026-11-29):

- It is 1,364,720,984 bytes packed and 6,744,440,832 unpacked; Raspberry Pi publishes its SHA-256 beside it, and
  `https://downloads.raspberrypi.com/raspios_arm64_latest` leads to it today.
- An MBR with two partitions: a 512 MiB FAT partition (`bootfs`, mounted at `/boot/firmware`) and an ext4 root with 941 MiB free.
- **It has no user yet.** uid 1000 is `pi` with the shell `/usr/sbin/nologin`; LightDM signs in `rpi-first-boot-wizard` (an account
  of its own, uid 109); `/etc/xdg/autostart/piwiz.desktop` starts the first-start wizard (`Exec=piwiz`).
- **It configures itself with cloud-init**, read from the boot partition: `/etc/cloud/cloud.cfg.d/99_raspberry-pi.cfg` has
  `datasource_list: [ NoCloud, None ]` and `seedfrom: file:///boot/firmware`, and the boot partition holds `user-data`,
  `meta-data` and `network-config`.
- `cmdline.txt` has `resize`: the root file system grows at the first start, with no step of ours.
- All nine packages the croom package depends on are installed in it (dpkg's own lists in the image), so the card installs the
  package without a download. It also has `chromium`, `labwc`, `kanshi`, `lxterminal` and `zenity`.

**Read in the projects' own documentation and repositories** (a research pass on 2026-11-29; not checked by running anything):

- Raspberry Pi Imager 2 writes its customisation (user, Wi-Fi, hostname) for a Trixie image as cloud-init's `user-data`,
  `network-config` and `meta-data` on the boot partition, **overwriting** what is there; for a Bookworm image it still writes
  `firstrun.sh` ([Cloud-init on Raspberry Pi OS](https://www.raspberrypi.com/news/cloud-init-on-raspberry-pi-os/), the Imager's
  [OS list](https://downloads.raspberrypi.com/os_list_imagingutility_v4.json) and
  [source](https://github.com/raspberrypi/rpi-imager)). So whatever a derived image puts in `user-data` is lost when a person
  uses Imager's customisation.
- [`rpi-image-gen`](https://github.com/raspberrypi/rpi-image-gen) (v2.9.0), Raspberry Pi's newer builder, has no layer for the
  desktop: minimal systems and kiosk examples. Its supported hosts are arm64.
- [`pi-gen`](https://github.com/RPi-Distro/pi-gen) (branch `arm64`, stage 4) is what the official image is built with. It
  rebuilds the whole system from packages, as root, under emulation on an x86-64 runner.
- GitHub refuses a release asset of 2 GiB or more
  ([About releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)); a hosted runner has
  14 GB of disk.
- Raspberry Pi's [trademark rules](https://www.raspberrypi.com/trademark-rules/) allow "for Raspberry Pi" and do not allow their
  marks in a product's name.

**Not found:** which user Imager's customisation leaves on Trixie (the first account renamed, or a second one made); whether
Imager offers its customisation for an image file it does not know; any statement by Raspberry Pi about publishing a modified
Raspberry Pi OS image.

## 3. Decisions

### 3.1 The official image, with files added: not a rebuild

The image is **Raspberry Pi OS (64-bit) with the desktop exactly as Raspberry Pi publishes it**, named in `image/base.env` by its
address and its SHA-256 (checked before it is unpacked), **with five files added and nothing changed or removed**:

| Where | What |
|---|---|
| Boot partition: `croom.txt` | Where the room can be named before the card's first start. |
| `/usr/lib/croom-image/croom-first-boot` | The script that installs the room at the first start. |
| `/usr/lib/croom-image/croom_<version>_all.deb` | The croom package: the installer and `croom-setup`. |
| `/usr/lib/croom-image/IMAGE` | What the image is: its version, its commit, its base and the base's SHA-256. |
| `/etc/systemd/system/croom-first-boot.service` | The unit that runs the script, enabled by a link in `multi-user.target.wants`. |

Why not `rpi-image-gen` or `pi-gen`: the room uses Raspberry Pi OS's desktop as it finds it, and has run on it in real rooms.
`rpi-image-gen` builds no such desktop, and `pi-gen` would give a rebuild of Raspberry Pi OS and not the image Raspberry Pi
tested and published. The less of the system we rebuild, the less there is that nobody has seen run. And a person can check the
claim: in the build that was measured, from the 2026-10-06 image, the result differs from Raspberry Pi's in **31 blocks of
4096 bytes** (33,298 bytes of 6.7 billion, counted with `cmp`), its partition table and its `cmdline.txt`, `config.txt`, `user-data`, `meta-data` and
`network-config` are identical, and `croom.txt` is the one new file on the boot partition.

The image does **not** use `user-data` for its own first start, because Imager overwrites it: a systemd unit in the root file
system runs whatever Imager did or did not do.

### 3.2 The room is installed at the first start, not in the image

| | Installed in the image | Installed at the first start (chosen) |
|---|---|---|
| Size | The room's software and its browser are 1.4 GB unpacked (`du -sh /opt/croom` in the Debian 13 container), on top of 6.7 GB, before the system packages the installer adds. The image as built is already 1.48 GB packed; with the room in it, it would come close to GitHub's 2 GiB limit for a release asset, or pass it. This was estimated, not built. | 1,480,098,372 bytes packed (measured), under the limit. |
| The first start | No internet needed to start. | Needs the internet, and the time of an install. It has not been timed on a Pi. |
| The room's user | Fixed when the image is built. But the base image has no user until its first start (section 2): units, folders and the desktop's files written for an account that is then renamed would all be wrong. | Whichever user the machine has when it first starts: the installer is told then. |
| The version | The day the image was built, until someone updates the room. | The newest `main` on the day the card first starts, as the installer always installs. |
| Building it | Needs an arm64 system to run the installer in (a chroot or an emulator), as root. | Needs no root and no emulator: files are written into the image's partitions. |
| What nobody has seen run | An installer run inside a chroot, where systemd, udev and the desktop are absent. | A unit that runs the installer real rooms were installed with, on the system they run on. |

The room needs a network in any case: to join a call, and for a phone to open the room page.

### 3.3 The room's name, the Wi-Fi and the user

- **The user and the Wi-Fi: Raspberry Pi OS's own first-start questions, on the TV.** The image is theirs unchanged, so its
  wizard asks for a user name and a password, and for the Wi-Fi, as it does on any card (a keyboard and a mouse for the first
  minutes; with a network cable no Wi-Fi is needed). This is the path the documents give.
- **Raspberry Pi Imager's customisation may do the same before the card is written.** Whether Imager offers it for an image file
  it does not know, and which user it then leaves, was not found and not tried (section 2). The first start is written for both
  readings (3.4), and the documents say plainly that this path was not tried.
- **The room's name: `croom.txt` on the boot partition** (a FAT partition that any computer opens), one line `name=Board room`.
  Left empty, the room is named after the machine: the installer's own rule.
- **No user, no password and no key is in the image.** A public image with a known password is a room anyone on the network can
  sign in to.

### 3.4 What the first start does

`croom-first-boot.service` (`Type=exec`, so that it never holds the start-up) runs at every start until it has finished once
(`ConditionPathExists=!/var/lib/croom-image/done`):

1. **It waits for the machine's user.** While the wizard's account or its autostart entry is there, there is none. The room's
   user is then the one LightDM signs in at boot, when that is an account a person signs in to, or else the first account from
   uid 1000 with a real shell. It waits for the wizard to be wholly done, and not only for an account to exist: an install begun
   while the wizard is still open would be cut off, in the middle of apt, if the wizard restarts the machine when it ends.
2. **It waits for the internet** (`https://github.com` answers).
3. **It installs the croom package from the card** (`apt-get install` of the file: what it depends on is in the base image),
   after `dpkg --configure -a`, which mends a first start that lost its power half way, **and runs `croom-setup --user <user>`**,
   with `--name` when `croom.txt` gives a name that can be a room's. A name that cannot (more than 80 characters) is left out and
   said so: the installer would refuse it and the card would never become a room.
4. **It marks itself done, disables itself and restarts the machine.** The room then starts as the quick start's does: the TV
   says where to open the room page.

A machine that is a room already (the running release's Python is there, and `croom.service` is written and enabled: the
installer's last step) is left alone: someone ran the installer by hand, and must not have the machine restarted under them. A
release linked without the service is an install that stopped half way, and is gone on with.

If the installer fails (the network went, a mirror did not answer, apt was busy), the service ends with an error and systemd
starts it again 5 minutes later; the installer can be run twice. What it says is in `/var/log/croom-first-boot.log`, a file of its
own because the installer restarts the journal.

### 3.5 Building it

`image/build-image.sh` needs **no root, no loop device and no emulator**: it unpacks the base image, reads the two partitions
from the image's own table, writes `croom.txt` with mtools and the other files with `debugfs`, which reads and writes an ext4
file system at an offset inside a file. `debugfs` answers 0 whatever happened, so every file is **read back and compared**, its
owner and mode are read, the link that enables the unit is read, and the file system must pass `e2fsck -fn`. Then the image is
packed again (`xz`) with its SHA-256 beside it. `--inspect FILE` prints what an image holds and fails on one that is not whole.

So the build runs on an ordinary CI runner, and anyone can run it in a container, as a user who is not root.

**The workflow** (`.github/workflows/image.yml`) builds on demand (`workflow_dispatch`), on a tag `v*` and when a pull request
touches the image's files. It builds the package, builds the image with it, inspects the packed file again, checks that it fits a
release, and keeps it as a workflow artifact. On a tag, and only then, it attaches the image to the **draft** release for that
tag, beside the package (the two release jobs run one at a time, so that there is one draft). Nothing is tagged or published by
the project's automation.

**The name:** `croom-<version>-for-raspberry-pi-arm64.img.xz`, and the documents carry the line "Raspberry Pi is a trademark of
Raspberry Pi Ltd."

## 4. What is verified, and what is not

**Verified:**

- **The build on the real base image**, in an unprivileged Docker container, as a user who is not root: 334 seconds on this
  workstation; the files are in the image byte for byte, root's, with their modes; the unit is enabled; the root file system
  passes `e2fsck`; the packed image is 1,480,098,372 bytes. (Built twice; an earlier build took 556 seconds and gave
  1,480,098,480 bytes. The build measured here was made just before the last change to the first-start script, which made
  that script 947 bytes longer (7,511 to 8,458): the figures are that build's, and the workflow's own build is of the commit.)
- **The packed file read back** with `--inspect`, and compared with Raspberry Pi's image: the figures in 3.1.
- **The same build end to end in the unit tests** (`tests/unit/image/test_build_image.py`), with the real tools, on a small image
  made for the test (an MBR, a FAT and an ext4 partition): what is added, that nothing else changes, what is refused.
- **The first-start script against stand-ins** (`tests/unit/image/test_first_boot.py`): the user it waits for and picks, in the
  states read from the base image; the name it takes from `croom.txt`; the commands it runs and their order; that it calls
  itself done only after the installer succeeded; that a failed install leaves it to be run again.
- The unit passes `systemd-analyze verify` in a Debian 13 container.

**Tried, and it did not work: an emulator.** QEMU 10.0.13's Raspberry Pi 4 machine (`raspi4b`) was given the image as its SD card,
with the image's own kernel, initramfs and device tree. The kernel started, found the card and its two partitions, and ran the
initramfs. The machine then reset, again and again (eleven kernel starts in its first minutes), and never reached Raspberry Pi
OS: no systemd, no log of ours. Two tries; the cause was not found. So the emulator showed nothing about the first start.

**Not verified:**

- **The image has never been started**: not on a Raspberry Pi 4 or 5, and not as far as Raspberry Pi OS in an emulator. That the
  unit starts, that the package installs from the card, that the installer finishes on a freshly started Raspberry Pi OS, and
  that the TV then shows the room's address: none of it has been seen.
- That the wizard removes its account and its autostart entry when it is done, which the first start waits for. (Both are in
  the image before; that they go is read from Raspberry Pi's sources, not seen.)
- Imager's customisation with this image.
- How long the first start takes on a Pi.
- The installer on a Raspberry Pi, run by a service and not by a person at a terminal.
- The workflow's release job, which runs only on a tag: nothing was tagged.

## 5. What this is not

- Not an image with the room already installed (3.2), and not one for a PC.
- Not for the table screen or the dashboard.
- No progress is shown on the TV while the room installs: the TV shows the Raspberry Pi desktop until the machine restarts.
- Not based on Bookworm: one base, the current Raspberry Pi OS.

## 6. Decisions the owner may want to overrule

1. **Install at the first start** (3.2). The other choice is a larger image that starts without the internet.
2. **No user and no password in the image** (3.3): the person answers Raspberry Pi OS's own questions on the TV.
3. **The machine restarts by itself** when the install is done.
4. **Redistributing Raspberry Pi OS.** The image is Raspberry Pi OS with files added. Raspberry Pi takes third-party images
   into Imager's list, and no statement of theirs was found that forbids publishing one or says what to call it. The image is
   not called Raspberry Pi OS. Nothing is published until the owner pushes a tag and publishes the draft release by hand.
5. **The base image is pinned** to one release by its SHA-256: moving to a newer Raspberry Pi OS is a change to `image/base.env`.
6. **No progress on the TV during the install.** The base image has `lxterminal` and `zenity`; a window that follows the log
   could be added, and was left out because nobody could look at it.
