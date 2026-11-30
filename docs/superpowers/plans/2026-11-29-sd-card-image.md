# A ready-made SD card image: implementation plan

**Goal:** `croom-<version>-for-raspberry-pi-arm64.img.xz`: a card that becomes a room by itself at its first start, built in CI
without a Raspberry Pi.

**Spec:** `docs/superpowers/specs/2026-11-29-sd-card-image-design.md`

**Architecture:** Raspberry Pi OS (64-bit, with the desktop) as Raspberry Pi publishes it, pinned by its SHA-256, with five files
added: `croom.txt` on the boot partition, and in the root file system the croom package, a first-start script, its unit (enabled)
and a note of what the image is. The room is installed at the first start by the installer real rooms were installed with. The
build writes inside the image file (mtools, `debugfs`): no root, no loop device, no emulator.

## Global constraints

- Nothing of Raspberry Pi's is changed or removed: no user, no password, no key, no edit to `cmdline.txt`, `config.txt` or
  `user-data`.
- The base image is one file, named with its SHA-256; a file with another sum is refused before it is unpacked.
- No test starts an install: the first-start script is sourced, and `getent`, `curl`, `apt-get`, `dpkg`, `croom-setup` and
  `systemctl` are stand-ins. The build's tests mount nothing.
- Nothing is tagged or published: on a tag the workflow attaches the image to the draft release.
- Every document says that the image was built and inspected, that two tries at an emulator did not reach Raspberry Pi OS, and
  that it has never been started on a Raspberry Pi.

## Tasks

- [x] **1. Look it up.** Raspberry Pi OS's first start today (cloud-init, the wizard, the user), `rpi-image-gen`, `pi-gen`, the
  base image's address, size and sum, GitHub's limits; then open the base image and read it (spec, section 2).
- [x] **2. The first start.** `image/files/croom-first-boot` and `croom-first-boot.service`; `image/files/croom.txt`.
- [x] **3. The build.** `image/build-image.sh` and `image/base.env`: unpack, find the partitions, write, read back and compare,
  `e2fsck`, pack; `--inspect`.
- [x] **4. Unit tests.** `tests/unit/image/test_first_boot.py` (the user, the name, the order of commands, failure, done) and
  `tests/unit/image/test_build_image.py` (the real build on a small image made for the test; what it refuses; that it changes
  nothing else).
- [x] **5. The build on the real base image**, in an unprivileged container as a user who is not root; the packed file read back
  and compared with Raspberry Pi's.
- [x] **6. An emulator**, tried twice (QEMU's `raspi4b`): it did not reach Raspberry Pi OS. Written down as that.
- [x] **7. The workflow.** `.github/workflows/image.yml`: build, inspect, the size against GitHub's limit, the artifact; the draft
  release on a tag. `ci.yml`: mtools for the tests, the image's scripts in the lint.
- [x] **8. Documents.** `docs/reference.md` (a section, the files, what is verified), `docs/quick-start.md`, `README.md`,
  `CONTRIBUTING.md`, and `tests/unit/docs/test_image_docs.py` holding them to the scripts and to what was not verified.
