"""
image/build-image.sh: Croom's SD card image is Raspberry Pi OS as Raspberry Pi publishes it, with a handful of files added.

What a person who downloads the image cares about: that it is built on the base image it names and no other (its SHA-256 is
checked); that the files added are the repository's, root's, with the right modes, and the first-start unit enabled; that nothing
else in the image was touched; and that the room's software is not in it (the card installs it at its first start).

The real build runs here, with the real tools and no root, on a small image made for the test: an MBR with a FAT partition and an
ext4 partition, laid out as Raspberry Pi OS's is. The tools write inside the image file (mtools for FAT, debugfs for ext4): nothing
is mounted. The build on the real Raspberry Pi OS image is run in a container and in CI (.github/workflows/image.yml). The image
has never been started, on a Raspberry Pi or in an emulator.
"""

import hashlib
import json
import lzma
import os
import shutil
import struct
import subprocess
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[3]
BUILD = REPO / "image" / "build-image.sh"
FILES = REPO / "image" / "files"
BASE_ENV = REPO / "image" / "base.env"
PACKAGE_BUILD = REPO / "packaging" / "build-deb.sh"
# debugfs, e2fsck and mke2fs live in sbin, which a plain user's PATH may leave out
PATH = f"{os.environ['PATH']}:/usr/sbin:/sbin"
TOOLS = ("xz", "mcopy", "mformat", "mtype", "debugfs", "e2fsck", "mke2fs", "dpkg-deb")
needs_tools = pytest.mark.skipif(any(shutil.which(tool, path=PATH) is None for tool in TOOLS),
                                 reason="the image is built with xz, mtools, e2fsprogs and dpkg-deb")
BOOT_START, BOOT_SECTORS, ROOT_START, ROOT_SECTORS = 2048, 32768, 34816, 65536     # in 512-byte sectors: 16 MiB of FAT, 32 MiB of ext4
COMMIT = "0123456789abcdef0123456789abcdef01234567"
# Two installed packages and one removed with its settings kept, as Raspberry Pi OS's dpkg status lists them
DPKG_STATUS = """\
Package: libc6
Status: install ok installed
Architecture: arm64
Source: glibc
Version: 2.41-12+rpt1

Package: raspberrypi-sys-mods
Status: install ok installed
Architecture: arm64
Version: 20250916

Package: old-tool
Status: deinstall ok config-files
Architecture: arm64
Version: 1.0-1
"""


def run(*command, **env):
    return subprocess.run(list(command), capture_output=True, text=True, cwd=REPO,
                          env={**os.environ, "PATH": PATH, "CROOM_PACKAGE_COMMIT": COMMIT, "SOURCE_DATE_EPOCH": "1795953600", **env})


def made(*command):
    result = run(*command)
    assert result.returncode == 0, result.stdout + result.stderr
    return result.stdout


def partition_table(entries):
    """An MBR with the given (type, first sector, sectors) entries."""
    table = b"".join(struct.pack("<B3sB3sII", 0, b"\0\0\0", kind, b"\0\0\0", start, size) for kind, start, size in entries)
    return b"\0" * 446 + table.ljust(64, b"\0") + b"\x55\xaa"


def small_image(folder, entries=((0x0C, BOOT_START, BOOT_SECTORS), (0x83, ROOT_START, ROOT_SECTORS)), status=True):
    """A disk image laid out as Raspberry Pi OS's: a FAT boot partition with a cmdline.txt, an ext4 root with the folders the
    build writes into. Returns (the image packed with xz, its SHA-256)."""
    image = folder / "small.img"
    with image.open("wb") as file:
        file.write(partition_table(entries))
        file.truncate((ROOT_START + ROOT_SECTORS) * 512)
    boot = f"{image}@@{BOOT_START * 512}"
    made("mformat", "-i", boot, "-T", str(BOOT_SECTORS), "-v", "bootfs", "::")
    (folder / "cmdline.txt").write_text("console=tty1 root=PARTUUID=00000000-02 rootfstype=ext4 rootwait resize quiet\n")
    made("mcopy", "-i", boot, str(folder / "cmdline.txt"), "::cmdline.txt")
    tree = folder / "tree"
    (tree / "etc" / "systemd" / "system" / "multi-user.target.wants").mkdir(parents=True)
    (tree / "usr" / "lib").mkdir(parents=True)
    (tree / "usr" / "lib" / "os-release").write_text('PRETTY_NAME="Debian GNU/Linux 13 (trixie)"\nVERSION_CODENAME=trixie\n')
    (tree / "etc" / "hostname").write_text("raspberrypi\n")
    if status:
        (tree / "var" / "lib" / "dpkg").mkdir(parents=True)
        (tree / "var" / "lib" / "dpkg" / "status").write_text(DPKG_STATUS)
    made("mke2fs", "-q", "-t", "ext4", "-L", "rootfs", "-d", str(tree), "-E", f"offset={ROOT_START * 512}", str(image), f"{ROOT_SECTORS // 2}k")
    packed = folder / "small.img.xz"
    packed.write_bytes(lzma.compress(image.read_bytes(), preset=1))
    image.unlink()
    return packed, hashlib.sha256(packed.read_bytes()).hexdigest()


@pytest.fixture(scope="module")
def package(tmp_path_factory):
    result = run("bash", str(PACKAGE_BUILD), str(tmp_path_factory.mktemp("package")), CROOM_PACKAGE_VERSION="2.1.0")
    assert result.returncode == 0, result.stderr
    return Path(result.stdout.strip().splitlines()[-1])


@pytest.fixture(scope="module")
def base(tmp_path_factory):
    return small_image(tmp_path_factory.mktemp("base"))


@pytest.fixture(scope="module")
def built(tmp_path_factory, package, base):
    """The image the build makes from the small base and the real package: (the packed image, what the build printed)."""
    out = tmp_path_factory.mktemp("out")
    result = run("bash", str(BUILD), "--base", str(base[0]), "--base-sha256", base[1], "--package", str(package),
                 "--work", str(tmp_path_factory.mktemp("work")), str(out), XZ_LEVEL="1")
    assert result.returncode == 0, result.stdout + result.stderr
    return Path(result.stdout.strip().splitlines()[-1]), result.stderr


def unpacked(packed, folder):
    image = folder / "image.img"
    image.write_bytes(lzma.decompress(packed.read_bytes()))
    return image


def root_of(image):
    return f"{image}?offset={ROOT_START * 512}"


def in_root(image, request):
    return made("debugfs", "-R", request, root_of(image))


def file_in_root(image, path, folder):
    made("debugfs", "-R", f"dump {path} {folder / 'dumped'}", root_of(image))
    return (folder / "dumped").read_bytes()


# --- The image that is built


@needs_tools
def test_the_image_is_named_for_what_it_is_and_comes_with_its_sha256(built):
    packed, _ = built
    assert packed.name == "croom-2.1.0-for-raspberry-pi-arm64.img.xz"
    digest = (packed.parent / (packed.name + ".sha256")).read_text().split()
    assert digest == [hashlib.sha256(packed.read_bytes()).hexdigest(), packed.name]
    assert sorted(path.name for path in packed.parent.iterdir()) == [packed.name, packed.name + ".sha256"]      # and nothing half made


@needs_tools
def test_the_files_added_are_the_repositorys_byte_for_byte_roots_and_the_script_can_be_run(built, package, tmp_path):
    image = unpacked(built[0], tmp_path)
    assert file_in_root(image, "/usr/lib/croom-image/croom-first-boot", tmp_path) == (FILES / "croom-first-boot").read_bytes()
    assert file_in_root(image, "/etc/systemd/system/croom-first-boot.service", tmp_path) == (FILES / "croom-first-boot.service").read_bytes()
    assert file_in_root(image, f"/usr/lib/croom-image/{package.name}", tmp_path) == package.read_bytes()
    for path, mode in (("/usr/lib/croom-image", "0755"), ("/usr/lib/croom-image/croom-first-boot", "0755"),
                       (f"/usr/lib/croom-image/{package.name}", "0644"), ("/usr/lib/croom-image/IMAGE", "0644"),
                       ("/etc/systemd/system/croom-first-boot.service", "0644")):
        stat = in_root(image, f"stat {path}")
        assert f"Mode:  {mode}" in stat, (path, stat[:200])
        assert "User:     0   Group:     0" in stat, (path, stat[:200])


@needs_tools
def test_the_first_start_unit_is_enabled_as_systemctl_enable_would_have_left_it(built, tmp_path):
    image = unpacked(built[0], tmp_path)
    stat = in_root(image, "stat /etc/systemd/system/multi-user.target.wants/croom-first-boot.service")
    assert "Type: symlink" in stat and 'Fast link dest: "/etc/systemd/system/croom-first-boot.service"' in stat
    assert "WantedBy=multi-user.target" in (FILES / "croom-first-boot.service").read_text()


@needs_tools
def test_the_boot_partition_gets_the_file_that_names_the_room_and_keeps_what_it_had(built, tmp_path):
    image = unpacked(built[0], tmp_path)
    boot = f"{image}@@{BOOT_START * 512}"
    assert made("mtype", "-i", boot, "::croom.txt") == (FILES / "croom.txt").read_text()
    assert made("mtype", "-i", boot, "::cmdline.txt") == "console=tty1 root=PARTUUID=00000000-02 rootfstype=ext4 rootwait resize quiet\n"
    listing = made("mdir", "-b", "-i", boot, "::")
    assert sorted(line.strip().lower() for line in listing.splitlines() if line.strip()) == ["::/cmdline.txt", "::/croom.txt"]


@needs_tools
def test_the_image_says_what_it_is_built_on(built, base, package, tmp_path):
    image = unpacked(built[0], tmp_path)
    said = file_in_root(image, "/usr/lib/croom-image/IMAGE", tmp_path).decode()
    assert said.splitlines()[0] == "Croom SD card image 2.1.0"
    assert f"commit: {COMMIT}\n" in said and f"package: {package.name}\n" in said and f"base sha256: {base[1]}\n" in said
    assert "base: Raspberry Pi OS (64-bit) with desktop" in said


@needs_tools
def test_nothing_else_in_the_root_file_system_is_added_changed_or_removed(built, base, tmp_path):
    """Every file and folder of the base is in the image as it was, and the only new ones are the five the build names."""
    def listing(image):
        found = {}
        for folder in ("/", "/etc", "/etc/systemd", "/etc/systemd/system", "/etc/systemd/system/multi-user.target.wants", "/usr", "/usr/lib",
                       "/usr/lib/croom-image"):
            for line in in_root(image, f"ls -p {folder}").splitlines():
                fields = line.split("/")
                if len(fields) > 6 and fields[5] not in (".", ".."):
                    found[f"{folder.rstrip('/')}/{fields[5]}"] = (fields[2], fields[3], fields[4], fields[6])       # mode, uid, gid, size
        return found
    (tmp_path / "base").mkdir()
    (tmp_path / "base" / "image.img").write_bytes(lzma.decompress(base[0].read_bytes()))
    before, after = listing(tmp_path / "base" / "image.img"), listing(unpacked(built[0], tmp_path))
    assert {path: after[path] for path in before if path != "/usr/lib"} == {path: before[path] for path in before if path != "/usr/lib"}
    added = sorted(set(after) - set(before))
    assert [path for path in added if "croom_" not in path] == [
        "/etc/systemd/system/croom-first-boot.service", "/etc/systemd/system/multi-user.target.wants/croom-first-boot.service",
        "/usr/lib/croom-image", "/usr/lib/croom-image/IMAGE", "/usr/lib/croom-image/croom-first-boot"]
    assert len(added) == 6                                         # those five and the package
    assert "/opt" not in after and "/etc/croom" not in after       # the room's software and settings are not in the image


@needs_tools
def test_the_file_system_the_build_wrote_into_is_still_sound(built, tmp_path):
    image = unpacked(built[0], tmp_path)
    result = run("e2fsck", "-fn", root_of(image))
    assert result.returncode == 0, result.stdout + result.stderr


@needs_tools
def test_the_build_prints_what_it_made_and_inspect_reads_the_same_from_the_packed_file(built, package, tmp_path):
    packed, printed = built
    result = run("bash", str(BUILD), "--inspect", str(packed), "--work", str(tmp_path / "work"))
    assert result.returncode == 0, result.stdout + result.stderr
    for text in (printed, result.stdout):
        assert "Croom SD card image 2.1.0" in text
        assert f"The package on the card: {package.name} (version 2.1.0" in text
        assert "enabled: /etc/systemd/system/multi-user.target.wants/croom-first-boot.service" in text
        assert "ExecStart=/usr/lib/croom-image/croom-first-boot" in text
        assert "The room's software (/opt/croom): not in the image: the card installs it at its first start" in text
        assert "The root file system passes e2fsck." in text
        assert "MISSING" not in text and "NOT ENABLED" not in text


@needs_tools
def test_inspect_fails_on_an_image_that_is_not_a_croom_image(base, tmp_path):
    result = run("bash", str(BUILD), "--inspect", str(base[0]), "--work", str(tmp_path / "work"))
    assert result.returncode == 1
    assert "MISSING: /usr/lib/croom-image/croom-first-boot" in result.stdout and "MISSING: the croom package" in result.stdout
    assert "NOT ENABLED" in result.stdout


# --- The image's bill of materials (spec 2026-12-08 signed releases, 4.2)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


@needs_tools
def test_the_images_bill_of_materials_is_read_from_the_packed_image_itself(built, package, tmp_path):
    packed, _ = built
    out = tmp_path / "croom-2.1.0-for-raspberry-pi-arm64.cdx.json"
    result = run("bash", str(BUILD), "--sbom", str(packed), "--work", str(tmp_path / "work"), str(out))
    assert result.returncode == 0, result.stdout + result.stderr
    document = json.loads(out.read_text())
    assert document["bomFormat"] == "CycloneDX" and document["specVersion"] == "1.6"
    main = document["metadata"]["component"]
    assert (main["name"], main["version"]) == (packed.name, "2.1.0")
    assert main["hashes"][0]["content"] == sha256(packed.read_bytes())                 # the file as it is downloaded
    by_name = {c["name"]: c for c in document["components"]}
    assert by_name["linux"]["type"] == "operating-system"         # no ID in the small image's os-release: "linux", as os-release(5) says
    assert by_name["libc6"]["purl"].startswith("pkg:deb/") and by_name["libc6"]["version"] == "2.41-12+rpt1"
    assert "raspberrypi-sys-mods" in by_name and "old-tool" not in by_name
    added = {c["name"]: c["hashes"][0]["content"] for c in document["components"] if c["type"] == "file"}
    assert added == {
        "/boot/firmware/croom.txt": sha256((FILES / "croom.txt").read_bytes()),
        "/usr/lib/croom-image/croom-first-boot": sha256((FILES / "croom-first-boot").read_bytes()),
        f"/usr/lib/croom-image/{package.name}": sha256(package.read_bytes()),
        "/usr/lib/croom-image/IMAGE": added["/usr/lib/croom-image/IMAGE"],
        "/etc/systemd/system/croom-first-boot.service": sha256((FILES / "croom-first-boot.service").read_bytes()),
    }


@needs_tools
def test_a_bill_of_materials_is_refused_for_an_image_that_is_not_a_croom_image_or_has_no_dpkg_status(base, tmp_path):
    result = run("bash", str(BUILD), "--sbom", str(base[0]), "--work", str(tmp_path / "work"), str(tmp_path / "x.cdx.json"))
    assert result.returncode == 1 and "the croom package is not in the image" in result.stderr
    bare, _ = small_image(tmp_path, status=False)
    result = run("bash", str(BUILD), "--sbom", str(bare), "--work", str(tmp_path / "work2"), str(tmp_path / "y.cdx.json"))
    assert result.returncode == 1 and "the image has no dpkg status" in result.stderr
    assert not (tmp_path / "x.cdx.json").exists() and not (tmp_path / "y.cdx.json").exists()


# --- What the build refuses


def build_with(tmp_path, *options, **env):
    return run("bash", str(BUILD), *options, "--work", str(tmp_path / "work"), str(tmp_path / "out"), XZ_LEVEL="1", **env)


@needs_tools
def test_a_base_image_whose_sha256_is_not_the_one_named_is_refused_before_it_is_unpacked(base, package, tmp_path):
    """The pinned sum is what ties the image to the file Raspberry Pi published."""
    result = build_with(tmp_path, "--base", str(base[0]), "--package", str(package))        # held to image/base.env's own sum
    assert result.returncode == 1 and "is not the base image expected: its SHA-256 is" in result.stderr
    assert not (tmp_path / "out").exists() or not list((tmp_path / "out").iterdir())
    assert not (tmp_path / "work" / "croom.img").exists()


@needs_tools
@pytest.mark.parametrize("entries, words", [
    (((0x83, BOOT_START, BOOT_SECTORS), (0x83, ROOT_START, ROOT_SECTORS)), "the first partition is not FAT"),
    (((0x0C, BOOT_START, BOOT_SECTORS), (0x07, ROOT_START, ROOT_SECTORS)), "the second partition is not Linux"),
    (((0x0C, BOOT_START, BOOT_SECTORS),), "does not have the two partitions of a Raspberry Pi OS image"),
])
def test_a_file_that_is_not_laid_out_as_a_raspberry_pi_os_image_is_refused(package, tmp_path, entries, words):
    image = tmp_path / "odd.img"
    image.write_bytes(partition_table(entries) + b"\0" * 4096)
    packed = tmp_path / "odd.img.xz"
    packed.write_bytes(lzma.compress(image.read_bytes()))
    result = build_with(tmp_path, "--base", str(packed), "--base-sha256", hashlib.sha256(packed.read_bytes()).hexdigest(), "--package", str(package))
    assert result.returncode == 1 and words in result.stderr
    assert not list((tmp_path / "out").glob("*.xz"))


@needs_tools
def test_a_file_with_no_partition_table_is_refused(package, tmp_path):
    packed = tmp_path / "noise.img.xz"
    packed.write_bytes(lzma.compress(b"\0" * 8192))
    result = build_with(tmp_path, "--base", str(packed), "--base-sha256", hashlib.sha256(packed.read_bytes()).hexdigest(), "--package", str(package))
    assert result.returncode == 1 and "has no partition table" in result.stderr


@needs_tools
def test_a_package_that_is_not_crooms_is_refused(base, tmp_path):
    stage = tmp_path / "other" / "DEBIAN"
    stage.mkdir(parents=True)
    (stage / "control").write_text("Package: other\nVersion: 1.0\nArchitecture: all\nMaintainer: Nobody <nobody@example.com>\nDescription: not Croom\n")
    made("dpkg-deb", "--root-owner-group", "--build", str(tmp_path / "other"), str(tmp_path / "other_1.0_all.deb"))
    result = build_with(tmp_path, "--base", str(base[0]), "--base-sha256", base[1], "--package", str(tmp_path / "other_1.0_all.deb"))
    assert result.returncode == 1 and "is not the croom package: it has no croom-setup" in result.stderr


@needs_tools
def test_a_tag_names_the_images_version_and_one_that_cannot_be_a_version_is_refused(base, package, tmp_path):
    result = build_with(tmp_path, "--base", str(base[0]), "--base-sha256", base[1], "--package", str(package), CROOM_IMAGE_VERSION="v3.0.0")
    assert result.returncode == 0 and result.stdout.strip().endswith("croom-3.0.0-for-raspberry-pi-arm64.img.xz")
    wrong = build_with(tmp_path, "--base", str(base[0]), "--base-sha256", base[1], "--package", str(package), CROOM_IMAGE_VERSION="v3; rm")
    assert wrong.returncode == 1 and "cannot be the image's version" in wrong.stderr


# --- What the build is held to, read from its text


def test_the_base_image_is_one_file_of_raspberry_pis_named_with_its_sha256():
    env = dict(line.split("=", 1) for line in BASE_ENV.read_text(encoding="utf-8").splitlines() if "=" in line and not line.startswith("#"))
    url, digest = env["BASE_URL"].strip('"'), env["BASE_SHA256"].strip('"')
    assert url.startswith("https://downloads.raspberrypi.com/raspios_arm64/images/") and url.endswith("-raspios-trixie-arm64.img.xz")
    assert len(digest) == 64 and set(digest) <= set("0123456789abcdef")
    assert "64-bit" in env["BASE_NAME"] and "desktop" in env["BASE_NAME"] and url.split("/")[-1][:10] in env["BASE_NAME"]
    assert "latest" not in url                                     # a moving address could not be held to one sum


def test_the_build_needs_no_root_no_mount_and_no_emulator():
    code = "\n".join(line for line in BUILD.read_text(encoding="utf-8").splitlines() if not line.lstrip().startswith("#"))
    for word in ("sudo", "losetup", "mount ", "chroot", "qemu", "kpartx", "systemd-nspawn", "mknod"):
        assert word not in code, word
    assert 'BOOT="$image@@' in code and 'ROOT="$image?offset=' in code          # the partitions, written inside the file


def test_the_build_changes_no_file_of_raspberry_pis():
    """Its debugfs commands only make its own folder, write its own files and set their owner and mode; on the boot partition
    it writes croom.txt and nothing else."""
    text = BUILD.read_text(encoding="utf-8")
    commands = text[text.index("    {\n        echo \"mkdir $IMAGE_LIB\""):text.index('} > "$commands"')]
    for line in commands.splitlines():
        line = line.strip()
        if line.startswith("echo "):
            assert any(name in line for name in ("$IMAGE_LIB", "$UNIT", "$WANTS", "$path")), line
    assert text.count("mcopy -o -i \"$BOOT\"") == 2 and "::cmdline.txt\" " not in text and "::config.txt" not in text and "::user-data" not in text
    assert "mdel" not in text and "mmd" not in text
