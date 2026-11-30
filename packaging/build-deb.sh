#!/bin/bash
#
# Build the Croom package: croom_<version>_all.deb
#
#   packaging/build-deb.sh [OUTPUT_DIR]        (default: dist/)
#
# The package is the room computer's installer and the command that runs it (croom-setup), with what the installer needs
# before it can ask apt for anything. It is NOT the room's software: that stays in the release folders under /opt/croom,
# which croom-setup builds and the room's Settings update and roll back (docs/superpowers/specs/2026-11-29-system-package-design.md).
# So one package serves every room computer the installer does: a Raspberry Pi (arm64) and a PC (amd64).
#
# It needs dpkg-deb only (no debhelper, no root): the files are staged in a temporary folder and packed as root's
# (--root-owner-group). Nothing is installed and nothing outside OUTPUT_DIR is written.
#
# The version: CROOM_PACKAGE_VERSION when it is set (the workflow sets it from a tag, v2.1.0 -> 2.1.0); otherwise the
# version in pyproject.toml, as a build that comes before it: 2.0.0~git20261129.abc0ea06 (the day and the commit).
# The commit: CROOM_PACKAGE_COMMIT, or the checkout's own; "unknown" outside a git checkout.

set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="${1:-$REPO/dist}"

# 2.0.0.dev0 -> 2.0.0: the version this tree is working towards
base_version() {
    sed -n 's/^version = "\([0-9][0-9.]*[0-9]\).*/\1/p' "$REPO/pyproject.toml" | head -n 1
}

package_commit() {
    local commit="${CROOM_PACKAGE_COMMIT:-}"
    if [[ -z "$commit" ]]; then
        commit=$(git -C "$REPO" rev-parse HEAD 2>/dev/null || true)
    fi
    if [[ "$commit" =~ ^[0-9a-f]{40}$ ]]; then echo "$commit"; else echo "unknown"; fi
}

# What a Debian version may be made of here: digits first, then digits, letters, dots, plus signs and tildes (no dash: the
# package has no Debian revision, and no colon: it has no epoch)
valid_version() {
    [[ "$1" =~ ^[0-9][0-9A-Za-z.+~]*$ ]]
}

package_version() {
    local commit="$1" day
    if [[ -n "${CROOM_PACKAGE_VERSION:-}" ]]; then
        echo "${CROOM_PACKAGE_VERSION#v}"
        return 0
    fi
    day=$(date -u -d "@${SOURCE_DATE_EPOCH:-$(date +%s)}" +%Y%m%d)
    if [[ "$commit" == "unknown" ]]; then
        echo "$(base_version)~git$day"
    else
        echo "$(base_version)~git$day.${commit:0:8}"
    fi
}

build() {
    local commit version stage deb size
    command -v dpkg-deb >/dev/null 2>&1 || { echo "dpkg-deb was not found: the package is built on Debian or Ubuntu" >&2; exit 1; }
    commit=$(package_commit)
    # The files' dates are the commit's, so that the same commit gives the same package
    if [[ -z "${SOURCE_DATE_EPOCH:-}" ]]; then
        SOURCE_DATE_EPOCH=$(git -C "$REPO" log -1 --format=%ct 2>/dev/null || date +%s)
    fi
    export SOURCE_DATE_EPOCH
    version=$(package_version "$commit")
    valid_version "$version" || { echo "'$version' cannot be a package's version (digits first, then digits, letters, . + ~)" >&2; exit 1; }

    stage=$(mktemp -d)
    # shellcheck disable=SC2064  # the folder's name is fixed now
    trap "rm -rf '$stage'" EXIT
    chmod 755 "$stage"          # the package's own top folder is / on the machine: never mktemp's 700
    install -d -m 755 "$stage/DEBIAN" "$stage/usr/sbin" "$stage/usr/share/croom/installer" "$stage/usr/share/doc/croom"
    install -m 755 "$REPO/packaging/debian/croom-setup" "$stage/usr/sbin/croom-setup"
    install -m 644 "$REPO/installer/install.sh" "$stage/usr/share/croom/installer/install.sh"
    printf '%s\n' "$commit" > "$stage/usr/share/croom/COMMIT"
    printf '%s\n' "$version" > "$stage/usr/share/croom/VERSION"
    chmod 644 "$stage/usr/share/croom/COMMIT" "$stage/usr/share/croom/VERSION"
    install -m 644 "$REPO/packaging/debian/copyright" "$stage/usr/share/doc/croom/copyright"
    install -m 644 "$REPO/packaging/debian/README.Debian" "$stage/usr/share/doc/croom/README.Debian"
    install -m 755 "$REPO/packaging/debian/postinst" "$stage/DEBIAN/postinst"
    install -m 755 "$REPO/packaging/debian/postrm" "$stage/DEBIAN/postrm"
    size=$(du -sk --exclude=DEBIAN "$stage" | cut -f1)
    sed -e "s/@VERSION@/$version/" -e "s/@INSTALLED_SIZE@/$size/" "$REPO/packaging/debian/control" > "$stage/DEBIAN/control"
    chmod 644 "$stage/DEBIAN/control"
    find "$stage" -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +

    mkdir -p "$OUTPUT_DIR"
    deb="$OUTPUT_DIR/croom_${version}_all.deb"
    dpkg-deb --root-owner-group -Zxz --build "$stage" "$deb" >/dev/null
    (cd "$OUTPUT_DIR" && sha256sum "$(basename "$deb")" > "$(basename "$deb").sha256")
    echo "$deb"
}

# Run when executed; not when sourced by the tests
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    build
fi
