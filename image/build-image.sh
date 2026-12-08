#!/bin/bash
#
# Build Croom's SD card image: croom-<version>-for-raspberry-pi-arm64.img.xz
#
#   image/build-image.sh [--base FILE.img.xz] [--base-sha256 HEX] [--package FILE.deb] [--work DIR] [OUTPUT_DIR]     (default: dist/)
#   image/build-image.sh --inspect FILE.img|FILE.img.xz [--work DIR]
#   image/build-image.sh --sbom FILE.img|FILE.img.xz [--work DIR] OUTPUT.cdx.json       (the image's bill of materials, CycloneDX)
#
# The image is Raspberry Pi OS (64-bit, with the desktop) exactly as Raspberry Pi publishes it (image/base.env names the file and
# its SHA-256, which is checked), with five files added (and the link that enables the unit) and nothing changed or removed:
#
#   on the boot partition    croom.txt, where the room can be named before the card's first start
#   in the root file system  /usr/lib/croom-image/croom-first-boot       the script that installs the room at the first start
#                            /usr/lib/croom-image/croom_<version>_all.deb the croom package (the installer and croom-setup)
#                            /usr/lib/croom-image/IMAGE                   what this image is: its version, its base, its commit
#                            /etc/systemd/system/croom-first-boot.service the unit that runs the script, enabled
#
# The room's software is NOT in the image: the card installs it at its first start, which needs the internet
# (docs/superpowers/specs/2026-11-29-sd-card-image-design.md says why).
#
# It needs no root, no loop device and no emulator, so it runs anywhere, a container included: the partitions are written in
# place, the boot partition with mtools and the root file system with debugfs (e2fsprogs), which reads a file system at an offset
# inside a file. Every file written is read back and compared, the file system is checked (e2fsck -fn), and the result is printed.
# Tools: xz, mtools, e2fsprogs (debugfs, e2fsck), dpkg-deb, and curl when the base image is to be downloaded; python3 for --sbom.
#
# It needs about 10 GB of disk while it runs: the base image unpacked (6.7 GB), its download (1.4 GB) and the result (1.5 GB).

set -euo pipefail

# debugfs and e2fsck live in sbin, which the PATH of a user who is not root may leave out (Debian's does)
export PATH="$PATH:/usr/sbin:/sbin"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMAGE_DIR="$REPO/image"
# shellcheck source=/dev/null
. "$IMAGE_DIR/base.env"

BASE_FILE=""
BASE_SUM="$BASE_SHA256"
PACKAGE=""
WORK_DIR=""
OUTPUT_DIR="$REPO/dist"
INSPECT=""
SBOM=""
XZ_LEVEL="${XZ_LEVEL:-6}"
# Where the added files go in the root file system
IMAGE_LIB=/usr/lib/croom-image
UNIT=/etc/systemd/system/croom-first-boot.service
WANTS=/etc/systemd/system/multi-user.target.wants/croom-first-boot.service

fail() { echo "build-image: $1" >&2; exit 1; }

need_tools() {
    local tool missing=""
    for tool in xz od mcopy mtype debugfs e2fsck sha256sum dpkg-deb; do
        command -v "$tool" >/dev/null 2>&1 || missing="$missing $tool"
    done
    [[ -z "$missing" ]] || fail "these tools were not found:$missing (on Debian or Ubuntu: apt-get install xz-utils mtools e2fsprogs)"
}

# The pinned base image, downloaded once into the work folder
fetch_base() {
    local target="$WORK_DIR/base.img.xz"
    if [[ ! -f "$target" ]]; then
        command -v curl >/dev/null 2>&1 || fail "curl was not found, and no base image was given (--base)"
        echo "Downloading $BASE_NAME: $BASE_URL" >&2
        curl -fL --retry 3 --retry-delay 10 -sS -o "$target.part" "$BASE_URL" || fail "the base image could not be downloaded"
        mv "$target.part" "$target"
    fi
    echo "$target"
}

check_sum() {
    local file="$1" expected="$2" found
    found=$(sha256sum "$file" | cut -d' ' -f1)
    [[ "$found" == "$expected" ]] || fail "$(basename "$file") is not the base image expected: its SHA-256 is $found, not $expected"
}

# partition_field IMAGE NUMBER FIELD: the start or the size (in 512-byte sectors) or the type (two hex digits) of one of the four
# partitions in the image's own table. A Raspberry Pi OS image has an MBR: four entries of 16 bytes from byte 446, each with its
# type at byte 4, its first sector at byte 8 and its size at byte 12, as little-endian numbers (od reads them as this machine
# does, which is little-endian on x86-64 and arm64).
partition_field() {
    local image="$1" entry=$((446 + ($2 - 1) * 16))
    case "$3" in
        type) od -A n -t x1 -j $((entry + 4)) -N 1 "$image" | tr -d ' \n' ;;
        start) od -A n -t u4 -j $((entry + 8)) -N 4 "$image" | tr -d ' \n' ;;
        size) od -A n -t u4 -j $((entry + 12)) -N 4 "$image" | tr -d ' \n' ;;
    esac
}

# The two bytes that end an MBR
has_partition_table() {
    [[ "$(od -A n -t x1 -j 510 -N 2 "$1" 2>/dev/null | tr -d ' \n')" == "55aa" ]]
}

# Sets BOOT (for mtools) and ROOT (for e2fsprogs): the image's two partitions, each as the image file and an offset in bytes
find_partitions() {
    local image="$1" boot_start root_start boot_type root_type
    has_partition_table "$image" || fail "$(basename "$image") has no partition table: this is not a Raspberry Pi OS image"
    boot_start=$(partition_field "$image" 1 start)
    root_start=$(partition_field "$image" 2 start)
    boot_type=$(partition_field "$image" 1 type)
    root_type=$(partition_field "$image" 2 type)
    [[ "${boot_start:-0}" -gt 0 && "${root_start:-0}" -gt "$boot_start" ]] || fail "$(basename "$image") does not have the two partitions of a Raspberry Pi OS image"
    [[ "$boot_type" == "0c" || "$boot_type" == "0b" ]] || fail "the first partition is not FAT (type $boot_type): this is not a Raspberry Pi OS image"
    [[ "$root_type" == "83" ]] || fail "the second partition is not Linux (type $root_type): this is not a Raspberry Pi OS image"
    BOOT="$image@@$((boot_start * 512))"
    ROOT="$image?offset=$((root_start * 512))"
}

# One debugfs request on the root file system, read-only; what it prints
root_read() {
    debugfs -R "$1" "$ROOT" 2>/dev/null
}

# Whether the link that enables the unit is in the image and leads to the unit. (All of a command's output is read before it is
# searched, here and below: under pipefail, a grep that leaves at its first match fails the command that was still writing.)
unit_enabled() {
    local found
    found=$(root_read "stat $WANTS")
    grep -q "Fast link dest: \"$UNIT\"" <<< "$found"
}

# Whether a .deb is the croom package: it has croom-setup
is_croom_package() {
    local listing
    listing=$(dpkg-deb --contents "$1" 2>/dev/null) || return 1
    grep -q "usr/sbin/croom-setup" <<< "$listing"
}

# "0755 0 0" for a path in the root file system: its mode, user and group; nothing when it is not there
root_stat() {
    root_read "stat $1" | sed -n 's/^Inode: .*Mode: *\([0-7]*\).*/\1/p; s/^User: *\([0-9]*\) *Group: *\([0-9]*\).*/\1 \2/p' | tr '\n' ' ' | sed 's/ $//'
}

# The image's version: CROOM_IMAGE_VERSION (a tag: v2.1.0 -> 2.1.0), or the version of the package it carries
image_version() {
    local version="${CROOM_IMAGE_VERSION:-}"
    version="${version#v}"
    if [[ -z "$version" ]]; then
        version=$(dpkg-deb --field "$1" Version)
    fi
    [[ "$version" =~ ^[0-9][0-9A-Za-z.+~]*$ ]] || fail "'$version' cannot be the image's version"
    echo "$version"
}

image_commit() {
    local commit="${CROOM_PACKAGE_COMMIT:-}"
    if [[ -z "$commit" ]]; then
        commit=$(git -C "$REPO" rev-parse HEAD 2>/dev/null || true)
    fi
    if [[ "$commit" =~ ^[0-9a-f]{40}$ ]]; then echo "$commit"; else echo "unknown"; fi
}

# Write the four additions into the image's partitions, in place
add_files() {
    local image="$1" package="$2" version="$3" info="$WORK_DIR/IMAGE" commands="$WORK_DIR/debugfs.commands" name
    name=$(basename "$package")
    {
        echo "Croom SD card image $version"
        echo "commit: $(image_commit)"
        echo "package: $name"
        echo "base: $BASE_NAME"
        echo "base file: $(basename "$BASE_URL")"
        echo "base sha256: $BASE_SUM"
    } > "$info"
    # The boot partition (FAT): the file that can name the room. -o: a file of that name from an earlier build is replaced.
    mcopy -o -i "$BOOT" "$IMAGE_DIR/files/croom.txt" ::croom.txt || fail "croom.txt could not be written to the boot partition"
    # The root file system (ext4), by debugfs. It answers 0 whatever happened: verify_image reads everything back.
    {
        echo "mkdir $IMAGE_LIB"
        echo "rm $IMAGE_LIB/croom-first-boot"
        echo "write $IMAGE_DIR/files/croom-first-boot $IMAGE_LIB/croom-first-boot"
        echo "rm $IMAGE_LIB/$name"
        echo "write $package $IMAGE_LIB/$name"
        echo "rm $IMAGE_LIB/IMAGE"
        echo "write $info $IMAGE_LIB/IMAGE"
        echo "rm $UNIT"
        echo "write $IMAGE_DIR/files/croom-first-boot.service $UNIT"
        echo "rm $WANTS"
        echo "symlink $WANTS $UNIT"
        echo "set_inode_field $IMAGE_LIB mode 040755"
        echo "set_inode_field $IMAGE_LIB/croom-first-boot mode 0100755"
        echo "set_inode_field $IMAGE_LIB/$name mode 0100644"
        echo "set_inode_field $IMAGE_LIB/IMAGE mode 0100644"
        echo "set_inode_field $UNIT mode 0100644"
        for path in "$IMAGE_LIB" "$IMAGE_LIB/croom-first-boot" "$IMAGE_LIB/$name" "$IMAGE_LIB/IMAGE" "$UNIT" "$WANTS"; do
            echo "set_inode_field $path uid 0"
            echo "set_inode_field $path gid 0"
        done
    } > "$commands"
    debugfs -w -f "$commands" "$ROOT" > "$WORK_DIR/debugfs.log" 2>&1 || { tail -n 20 "$WORK_DIR/debugfs.log" >&2; fail "debugfs could not write to the root file system"; }
}

# Every file that was added, read back from the image and compared with what was meant; the file system checked. Fails in words.
verify_image() {
    local package="$1" name back="$WORK_DIR/back" path source
    name=$(basename "$package")
    mkdir -p "$back"
    mcopy -o -i "$BOOT" ::croom.txt "$back/croom.txt" 2>/dev/null && cmp -s "$back/croom.txt" "$IMAGE_DIR/files/croom.txt" \
        || fail "croom.txt on the boot partition is not the one that was written"
    while read -r path source; do
        root_read "dump $path $back/file" >/dev/null
        cmp -s "$back/file" "$source" || fail "$path in the image is not $(basename "$source") as it was written"
        rm -f "$back/file"
    done << EOF
$IMAGE_LIB/croom-first-boot $IMAGE_DIR/files/croom-first-boot
$IMAGE_LIB/$name $package
$IMAGE_LIB/IMAGE $WORK_DIR/IMAGE
$UNIT $IMAGE_DIR/files/croom-first-boot.service
EOF
    [[ "$(root_stat "$IMAGE_LIB")" == "0755 0 0" ]] || fail "$IMAGE_LIB is not root's folder, mode 755: $(root_stat "$IMAGE_LIB")"
    [[ "$(root_stat "$IMAGE_LIB/croom-first-boot")" == "0755 0 0" ]] || fail "the first-start script is not root's, mode 755: $(root_stat "$IMAGE_LIB/croom-first-boot")"
    [[ "$(root_stat "$UNIT")" == "0644 0 0" ]] || fail "the unit is not root's, mode 644: $(root_stat "$UNIT")"
    unit_enabled || fail "the unit is not enabled: $WANTS does not lead to it"
    e2fsck -fn "$ROOT" > "$WORK_DIR/e2fsck.log" 2>&1 || { tail -n 20 "$WORK_DIR/e2fsck.log" >&2; fail "the root file system does not pass e2fsck after the files were added"; }
}

# Lines of text, indented, for inspect_image; nothing for no text
shown() {
    [[ -z "$1" ]] || sed 's/^/  /' <<< "$1"
}

# What an image is, read from the image itself: printed for a person, and failing when it is not a whole Croom image. A file that
# is not there, or a search that finds no line, is said in words and never ends the script: every search here ends in `|| true`.
inspect_image() {
    local image="$1" back="$WORK_DIR/inspect" package text path missing=0
    mkdir -p "$back"
    find_partitions "$image"
    echo "Image: $(basename "$image") ($(stat -c %s "$image") bytes)"
    echo "  partition 1 (boot, FAT, type $(partition_field "$image" 1 type)): from sector $(partition_field "$image" 1 start), $(( $(partition_field "$image" 1 size) / 2048 )) MiB"
    echo "  partition 2 (root, Linux, type $(partition_field "$image" 2 type)): from sector $(partition_field "$image" 2 start), $(( $(partition_field "$image" 2 size) / 2048 )) MiB"
    echo "What this image says it is ($IMAGE_LIB/IMAGE):"
    shown "$(root_read "cat $IMAGE_LIB/IMAGE" || true)"
    echo "The system it is built on (/usr/lib/os-release):"
    shown "$(root_read "cat /usr/lib/os-release" | grep -E "^(PRETTY_NAME|VERSION_CODENAME)=" || true)"
    echo "Added to the root file system:"
    shown "$(root_read "ls -l $IMAGE_LIB" | grep -v "^ *$" || true)"
    for path in "$IMAGE_LIB/croom-first-boot" "$IMAGE_LIB/IMAGE" "$UNIT"; do
        [[ -n "$(root_stat "$path")" ]] || { echo "  MISSING: $path"; missing=1; }
    done
    package=$(root_read "ls $IMAGE_LIB" | tr ' ' '\n' | grep -E "^croom_.*_all\.deb$" | head -n 1 || true)
    if [[ -n "$package" ]]; then
        root_read "dump $IMAGE_LIB/$package $back/$package" >/dev/null
        echo "The package on the card: $package (version $(dpkg-deb --field "$back/$package" Version), $(stat -c %s "$back/$package") bytes)"
        is_croom_package "$back/$package" || { echo "  MISSING: croom-setup in the package"; missing=1; }
    else
        echo "  MISSING: the croom package"; missing=1
    fi
    echo "The first-start unit ($UNIT):"
    shown "$(root_read "cat $UNIT" | grep -E "^(ExecStart|ConditionPathExists|WantedBy|Restart)=" || true)"
    if unit_enabled; then
        echo "  enabled: $WANTS"
    else
        echo "  NOT ENABLED: $WANTS is missing"; missing=1
    fi
    echo "On the boot partition (croom.txt, the room's name):"
    if text=$(mtype -i "$BOOT" ::croom.txt 2>/dev/null); then
        shown "$(grep -v "^#" <<< "$text" | grep -v "^[[:space:]]*$" || true)"
    else
        echo "  MISSING: croom.txt"; missing=1
    fi
    echo "The kernel's command line (cmdline.txt), as Raspberry Pi OS has it:"
    shown "$(mtype -i "$BOOT" ::cmdline.txt 2>/dev/null || true)"
    echo "The room's software (/opt/croom): $(if [[ -n "$(root_stat /opt/croom)" ]]; then echo "IN THE IMAGE"; else echo "not in the image: the card installs it at its first start"; fi)"
    if e2fsck -fn "$ROOT" > "$back/e2fsck.log" 2>&1; then
        echo "The root file system passes e2fsck."
    else
        echo "The root file system DOES NOT pass e2fsck:"; tail -n 10 "$back/e2fsck.log"; missing=1
    fi
    return $missing
}

# The image's bill of materials (docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md, 4.2), read from the image
# itself: the system its os-release names, the packages its dpkg status says are installed, and the files this build adds. The file
# is described as it is downloaded (the SHA-256 of the file given); .github/scripts/sbom.py writes the CycloneDX.
sbom_image() {
    local given="$1" out="$2" image back="$WORK_DIR/sbom" package version path
    image=$(plain_image "$given")
    mkdir -p "$back"
    find_partitions "$image"
    root_read "dump /var/lib/dpkg/status $back/status" >/dev/null
    [[ -s "$back/status" ]] || fail "the image has no dpkg status (/var/lib/dpkg/status): its packages cannot be listed"
    root_read "dump /usr/lib/os-release $back/os-release" >/dev/null
    [[ -s "$back/os-release" ]] || fail "the image has no /usr/lib/os-release"
    package=$(root_read "ls $IMAGE_LIB" | tr ' ' '\n' | grep -E "^croom_.*_all\.deb$" | head -n 1 || true)
    [[ -n "$package" ]] || fail "the croom package is not in the image: this is not a Croom image"
    for path in "$IMAGE_LIB/croom-first-boot" "$IMAGE_LIB/$package" "$IMAGE_LIB/IMAGE" "$UNIT"; do
        root_read "dump $path $back/$(basename "$path")" >/dev/null
        [[ -s "$back/$(basename "$path")" ]] || fail "$path is not in the image"
    done
    mtype -i "$BOOT" ::croom.txt > "$back/croom.txt" 2>/dev/null || fail "croom.txt is not on the boot partition"
    version=$(sed -n 's/^Croom SD card image //p' "$back/IMAGE" | head -n 1)
    [[ -n "$version" ]] || fail "$IMAGE_LIB/IMAGE does not say the image's version"
    python3 "$REPO/.github/scripts/sbom.py" image --image "$given" --version "$version" \
        --status "$back/status" --os-release "$back/os-release" \
        --added "/boot/firmware/croom.txt=$back/croom.txt" \
        --added "$IMAGE_LIB/croom-first-boot=$back/croom-first-boot" \
        --added "$IMAGE_LIB/$package=$back/$package" \
        --added "$IMAGE_LIB/IMAGE=$back/IMAGE" \
        --added "$UNIT=$back/$(basename "$UNIT")" \
        "$out"
}

# FILE.img, or FILE.img.xz unpacked into the work folder: the path of the plain image
plain_image() {
    local file="$1"
    if [[ "$file" == *.xz ]]; then
        xz -dc -T0 "$file" > "$WORK_DIR/inspect.img" || fail "$(basename "$file") could not be unpacked"
        echo "$WORK_DIR/inspect.img"
    else
        echo "$file"
    fi
}

build() {
    local version image name out
    need_tools
    mkdir -p "$WORK_DIR" "$OUTPUT_DIR"
    if [[ -z "$PACKAGE" ]]; then
        PACKAGE=$(bash "$REPO/packaging/build-deb.sh" "$WORK_DIR/package")
    fi
    [[ -f "$PACKAGE" ]] || fail "the package was not found: $PACKAGE"
    is_croom_package "$PACKAGE" || fail "$(basename "$PACKAGE") is not the croom package: it has no croom-setup"
    version=$(image_version "$PACKAGE")
    if [[ -z "$BASE_FILE" ]]; then
        BASE_FILE=$(fetch_base)
    fi
    [[ -f "$BASE_FILE" ]] || fail "the base image was not found: $BASE_FILE"
    check_sum "$BASE_FILE" "$BASE_SUM"
    image="$WORK_DIR/croom.img"
    echo "Unpacking $(basename "$BASE_FILE")..." >&2
    xz -dc -T0 "$BASE_FILE" > "$image"
    find_partitions "$image"
    add_files "$image" "$PACKAGE" "$version"
    verify_image "$PACKAGE"
    inspect_image "$image" >&2 || fail "the image that was built is not whole"
    name="croom-${version}-for-raspberry-pi-arm64.img"
    out="$OUTPUT_DIR/$name.xz"
    echo "Packing $name.xz (xz -$XZ_LEVEL)..." >&2
    xz -T0 "-$XZ_LEVEL" -c "$image" > "$out.part"
    mv "$out.part" "$out"
    rm -f "$image"
    (cd "$OUTPUT_DIR" && sha256sum "$name.xz" > "$name.xz.sha256")
    echo "$out"
}

run() {
    local made_work=""
    while [[ $# -gt 0 ]]; do
        case "$1" in
            --base) BASE_FILE="${2:-}"; shift 2 ;;
            --base-sha256) BASE_SUM="${2:-}"; shift 2 ;;
            --package) PACKAGE="${2:-}"; shift 2 ;;
            --work) WORK_DIR="${2:-}"; shift 2 ;;
            --inspect) INSPECT="${2:-}"; shift 2 ;;
            --sbom) SBOM="${2:-}"; shift 2 ;;
            --help) sed -n '2,26p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 0 ;;
            -*) fail "unknown option: $1" ;;
            *) OUTPUT_DIR="$1"; shift ;;
        esac
    done
    if [[ -z "$WORK_DIR" ]]; then
        WORK_DIR=$(mktemp -d)
        made_work=yes
    fi
    if [[ -n "$made_work" ]]; then
        # shellcheck disable=SC2064  # the folder's name is fixed now
        trap "rm -rf '$WORK_DIR'" EXIT
    fi
    if [[ -n "$SBOM" ]]; then
        need_tools
        mkdir -p "$WORK_DIR"
        [[ -f "$SBOM" ]] || fail "the image was not found: $SBOM"
        [[ "$OUTPUT_DIR" == *.cdx.json ]] || fail "--sbom writes a file named *.cdx.json: give its name after the image"
        sbom_image "$SBOM" "$OUTPUT_DIR"
        return
    fi
    if [[ -n "$INSPECT" ]]; then
        need_tools
        mkdir -p "$WORK_DIR"
        [[ -f "$INSPECT" ]] || fail "the image was not found: $INSPECT"
        inspect_image "$(plain_image "$INSPECT")"
        return
    fi
    build
}

# Run when executed; not when sourced by the tests
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    run "$@"
fi
