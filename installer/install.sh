#!/bin/bash
#
# Croom Installer
#
# The room computer behind the TV, on one of two kinds of machine:
#   - a Raspberry Pi 4 or 5 with Raspberry Pi OS (64-bit, with the desktop; Bookworm or Trixie), whose desktop the room uses as it is;
#   - a PC (x86-64) with Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop: the installer adds the bare
#     desktop the TV's browser needs (LightDM signing the room's user in to labwc) and checks the machine before it changes anything.
# The Raspberry Pi's steps are the ones this installer always ran, in the same order; a PC has its own (main_pc).
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
CROOM_VERSION="2.0.0-dev"
INSTALL_DIR="/opt/croom"
CONFIG_DIR="/etc/croom"
DATA_DIR="/var/lib/croom"
# The root helper's own record (which release was kept before, restarts, updates): root's alone, never the room user's to write
ADMIN_DIR="${ADMIN_DIR:-/var/lib/croom-admin}"
LOG_DIR="/var/log/croom"
SYSTEMD_DIR="${SYSTEMD_DIR:-/etc/systemd/system}"
# The agent runs as the desktop user that invoked sudo, so Chromium can use the
# screen and audio of the signed-in session. Override the source with CROOM_REPO.
CROOM_USER="${SUDO_USER:-}"
CROOM_REPO_GIVEN="${CROOM_REPO:-}"
CROOM_REPO="${CROOM_REPO:-git+https://github.com/amirhmoradi/croom.to.git}"
# Updates from a mirror the organization controls (spec 2026-12-07): with CROOM_UPDATE_SOURCE (an https:// git address) the first
# release comes from it, and its own `python -m croom.admin --update-source` writes /etc/croom/update-source.json before the switch.
CROOM_UPDATE_SOURCE="${CROOM_UPDATE_SOURCE:-}"
CROOM_UPDATE_BRANCH="${CROOM_UPDATE_BRANCH:-}"
CROOM_UPDATE_HOLD="${CROOM_UPDATE_HOLD:-}"
CROOM_UPDATE_DOOR_SIGN="${CROOM_UPDATE_DOOR_SIGN:-}"
CROOM_UPDATE_BROWSER_DOWNLOAD_HOST="${CROOM_UPDATE_BROWSER_DOWNLOAD_HOST:-}"
DEFAULT_REPO="git+https://github.com/amirhmoradi/croom.to.git"
# The TV Pi's releases (room settings spec 2026-10-29, section 6): $INSTALL_DIR/releases/<commit>/venv, with $INSTALL_DIR/venv a link to
# the running one. They are root's (the root helper runs from them, and updates them), readable by all; the tests name their own user.
RELEASE_OWNER="${RELEASE_OWNER:-root:root}"
ROOM_CONFIG=""
# The quick start (docs/quick-start.md): with no --config on a machine that has no config yet, the installer writes one for a single
# room, named after the machine or by --name, and leaves the mark of a room on its first run (mark_first_run)
ROOM_NAME=""
FRESH_CONFIG=""     # "yes" once create_config has written the room's first config itself
CREDENTIALS_FILE=""
ZOOM_CREDENTIALS_FILE=""
# "yes" for --no-service: the room's software, config and desktop are installed, and no systemd unit is written, enabled or started
# (set_up_services). For a room that something else starts, or an install to look at before it runs.
NO_SERVICE=""
# Where the touchpad's virtual mouse is given to the input group, and where the module that makes it is set to load at boot
UDEV_RULES_DIR="${UDEV_RULES_DIR:-/etc/udev/rules.d}"
MODULES_LOAD_DIR="${MODULES_LOAD_DIR:-/etc/modules-load.d}"
JOURNALD_DIR="${JOURNALD_DIR:-/etc/systemd/journald.conf.d}"
# The room Pi's keyboard layout (Sign in to Google on the TV types US key codes): the system's, and labwc's for the desktop user
KEYBOARD_FILE="${KEYBOARD_FILE:-/etc/default/keyboard}"
# What tells a Raspberry Pi from a PC, and which system a PC runs (the tests name their own files)
MODEL_FILE="${MODEL_FILE:-/proc/device-tree/model}"
OS_RELEASE_FILE="${OS_RELEASE_FILE:-/etc/os-release}"
SYSTEMD_RUN_DIR="${SYSTEMD_RUN_DIR:-/run/systemd/system}"
# A PC's desktop: who is signed in at boot (LightDM), which display manager the system starts now, and Ubuntu's AppArmor profiles
LIGHTDM_CONF_DIR="${LIGHTDM_CONF_DIR:-/etc/lightdm/lightdm.conf.d}"
DISPLAY_MANAGER_FILE="${DISPLAY_MANAGER_FILE:-/etc/X11/default-display-manager}"
DISPLAY_MANAGER_UNIT="${DISPLAY_MANAGER_UNIT:-/etc/systemd/system/display-manager.service}"
APPARMOR_DIR="${APPARMOR_DIR:-/etc/apparmor.d}"
# Read from a pipe (curl ... | sudo bash), bash names no source file at the script's top level: known here, once, because inside a
# function it names one again
FROM_PIPE=""
if [[ -z "${BASH_SOURCE[0]:-}" ]]; then
    FROM_PIPE="yes"
fi
# "pi" or "pc", set by check_platform; and how far a PC's install has come, for the words said if it stops (pc_install_stopped)
ROOM_COMPUTER=""
PC_STAGE=""
# What a PC needs, most of which Raspberry Pi OS with the desktop already has. Installed without the packages apt only recommends, so
# this list is the whole of it (the meeting browser's own libraries and fonts come after it, from Playwright's list for the system):
#   python3-dev, gcc, libc6-dev   evdev (the virtual mouse) has no wheel: pip compiles it
#   lightdm ... libgl1-mesa-dri   the desktop: LightDM signs the room's user in to labwc (with Xwayland, for the TV's browser), kanshi
#                                 sets the TV's mode; xserver-xorg is for LightDM's own sign-in screen, seen only if the desktop ends
#   wlr-randr                     how croom.tv.keep_screen_mode reads the TV's mode (Raspberry Pi OS with the desktop has it already)
#   pipewire ... rtkit            the room's sound: PipeWire with its PulseAudio server (the browser's), wpctl and pw-dump (the volume)
#   v4l-utils, iputils-ping, kmod the camera's controls, the root helper's network check, modprobe for the virtual mouse
PC_PACKAGES=(
    python3 python3-venv python3-dev gcc libc6-dev git curl ca-certificates
    lightdm lightdm-gtk-greeter xserver-xorg labwc xwayland kanshi libgl1-mesa-dri wlr-randr
    pipewire pipewire-audio pipewire-bin wireplumber libpulse0 dbus-user-session rtkit
    v4l-utils iputils-ping kmod
)

# Log function
log() {
    echo -e "${GREEN}[Croom]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[Warning]${NC} $1"
}

error() {
    echo -e "${RED}[Error]${NC} $1"
    exit 1
}

# Check if running as root
check_root() {
    if [[ $EUID -ne 0 ]]; then
        error "This script must be run as root (use sudo)"
    fi
}

# The service needs a desktop session: refuse a bare root shell.
check_desktop_user() {
    if [[ -z "$CROOM_USER" || "$CROOM_USER" == "root" ]]; then
        error "Run this installer with sudo from the desktop user account, for example: sudo bash installer/install.sh (or, as root, name the room's user: bash installer/install.sh --user NAME)"
    fi
    if ! id "$CROOM_USER" &>/dev/null; then
        error "User '$CROOM_USER' does not exist"
    fi
    log "Croom will run as user $CROOM_USER"
}

# Check platform compatibility
check_platform() {
    log "Checking platform compatibility..."

    # Check architecture
    ARCH=$(uname -m)
    if [[ "$ARCH" != "aarch64" && "$ARCH" != "x86_64" ]]; then
        error "Unsupported architecture: $ARCH (need aarch64 or x86_64)"
    fi

    # Check OS
    if [[ -f "$OS_RELEASE_FILE" ]]; then
        # shellcheck disable=SC1090
        . "$OS_RELEASE_FILE"
        log "Detected: $PRETTY_NAME"

        case "$VERSION_CODENAME" in
            bookworm|trixie|jammy|noble)
                log "OS version supported"
                ;;
            *)
                warn "OS version '$VERSION_CODENAME' not officially supported"
                ;;
        esac
    else
        warn "Could not detect OS version"
    fi

    # Check if Raspberry Pi
    MODEL=""
    if [[ -f "$MODEL_FILE" ]]; then
        MODEL=$(tr -d '\0' < "$MODEL_FILE")
        log "Hardware: $MODEL"
    fi

    # A Raspberry Pi is installed as it always was. An x86-64 machine is a PC, with steps of its own (main_pc). Any other 64-bit ARM
    # board goes the Raspberry Pi's way, as it did before this installer knew a PC: it is not a supported room computer.
    ROOM_COMPUTER=$(room_computer "$ARCH" "$MODEL")
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        log "This is a PC (x86-64): it gets the room software and a desktop of its own for the TV"
    elif [[ "$MODEL" != *"Raspberry Pi"* ]]; then
        warn "This is not a Raspberry Pi: it is installed as one, and is not a supported room computer"
    fi
}

# "pc" for an x86-64 machine; "pi" for a Raspberry Pi (the device tree's model says so) and for any other ARM board
room_computer() {
    local arch="$1" model="$2"
    if [[ "$model" != *"Raspberry Pi"* && "$arch" == "x86_64" ]]; then echo pc; else echo pi; fi
}

# --- A PC (x86-64): Debian 13 or Ubuntu 24.04 LTS, installed without a desktop ---------------------------------------------------------
#
# Raspberry Pi OS with the desktop signs its user in at boot into labwc, and the room software has always used that desktop as it
# found it. A PC has none, so its install makes the same one: LightDM signs the room's user in to labwc, with Xwayland for the TV's
# browser and PipeWire for the room's sound. What a PC cannot have is left out: the laptop switch (a relay on a Raspberry Pi's GPIO
# header), the Start Croom desktop icon (a bare labwc has no desktop icons) and the first prototype's Qt touch UI.
#
# Everything that can refuse is asked first (check_pc), before anything is changed; then come the steps that depend on the network
# (packages, the room software, the meeting browser); and only when all of that is in place the steps that change how the machine
# starts (the user's groups, the desktop and who is signed in to it, the services). An install that stops half way has enabled nothing.

# The display manager this system starts now ("gdm3", "lightdm", ...), or nothing when it has none
display_manager() {
    local target=""
    if [[ -f "$DISPLAY_MANAGER_FILE" ]]; then
        target=$(head -n 1 "$DISPLAY_MANAGER_FILE")
    elif [[ -L "$DISPLAY_MANAGER_UNIT" ]]; then
        target=$(readlink "$DISPLAY_MANAGER_UNIT")
    fi
    target=${target##*/}
    echo "${target%.service}"
}

# The checks that need no network, each ending the install in words before anything is changed
check_pc_system() {
    local manager
    case "${ID:-}:${VERSION_CODENAME:-}" in
        debian:trixie|ubuntu:noble) ;;
        *) error "On a PC, Croom is installed on Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), 64-bit. This is ${PRETTY_NAME:-a system that does not say what it is}. Nothing was changed." ;;
    esac
    if ! command -v apt-get >/dev/null 2>&1; then
        error "apt-get was not found: this installer needs Debian's or Ubuntu's packages. Nothing was changed."
    fi
    if [[ ! -d "$SYSTEMD_RUN_DIR" ]]; then
        error "systemd is not running this system (a container, or WSL without systemd): the room software is started and restarted by systemd. Nothing was changed."
    fi
    manager=$(display_manager)
    if [[ -n "$manager" && "$manager" != "lightdm" ]]; then
        error "This PC already starts a desktop of its own ($manager). The room computer signs its user in to a bare desktop (LightDM and labwc) and does not replace another one: install Debian or Ubuntu without a desktop environment, or remove $manager, then run this again. Nothing was changed."
    fi
    if [[ "${ENABLE_UI:-}" == "yes" ]]; then
        error "--enable-ui is the first prototype's Qt touch UI, which a PC install leaves out: the table screen is the room page in a browser. Nothing was changed."
    fi
}

# Every package a PC needs can be installed: asked of apt before any is, so that a missing one (Ubuntu without its universe
# component, a mirror out of reach) ends the install before anything is changed
# apt-get update answers 0 when a mirror did not answer for some of its lists ("W: Failed to fetch", "Some index files failed to
# download. They have been ignored, or old ones used instead."): the packages of those lists then look as if they did not exist. So a
# read with such a warning is tried again, three times in all, a little later each time (APT_RETRY_WAIT_S seconds, then twice that).
APT_RETRY_WAIT_S=${APT_RETRY_WAIT_S:-10}
read_package_sources() {
    local try
    for try in 1 2 3; do
        if PC_APT_OUTPUT=$(apt-get update 2>&1) && ! grep -qE "^[WE]: (Failed to fetch|Some index files failed to download)" <<< "$PC_APT_OUTPUT"; then
            return 0
        fi
        [[ $try -lt 3 ]] && sleep $((try * APT_RETRY_WAIT_S))
    done
    return 1
}

check_pc_packages() {
    local output
    log "Checking that this system's packages can be installed..."
    if ! read_package_sources; then
        echo "$PC_APT_OUTPUT" | tail -n 5
        error "apt-get update failed (its last lines are above): this PC cannot read its package sources now. Try again in a few minutes. Nothing was changed."
    fi
    if ! output=$(apt-get install --simulate --no-install-recommends "${PC_PACKAGES[@]}" 2>&1); then
        echo "$output" | tail -n 8
        error "Some of the packages the room computer needs cannot be installed here (on Ubuntu several are in the universe component: sudo add-apt-repository universe). Nothing was changed."
    fi
}

check_pc() {
    log "Checking this PC before anything is changed..."
    check_pc_system
    check_pc_packages
}

install_pc_dependencies() {
    log "Installing system packages..."
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends "${PC_PACKAGES[@]}"
    log "Packages installed"
}

# The groups the room's user needs, of those this system has (a PC has no gpio group, and Debian has render where the Pi has none):
# the camera, the sound, the virtual mouse and keyboard, the GPU
join_pc_groups() {
    local group
    log "Preparing user $CROOM_USER..."
    for group in video audio input render dialout; do
        if getent group "$group" >/dev/null 2>&1; then
            usermod -aG "$group" "$CROOM_USER" || warn "Could not add $CROOM_USER to the $group group"
        fi
    done
}

# LightDM signs the room's user in at boot, straight into labwc: the desktop Raspberry Pi OS gives a Pi, and nothing else on it
write_autologin() {
    mkdir -p "$LIGHTDM_CONF_DIR"
    cat > "$LIGHTDM_CONF_DIR/50-croom.conf" << EOF
# Croom: the room's user is signed in at boot into labwc, the bare desktop the TV's browser opens on
[Seat:*]
autologin-user=$CROOM_USER
autologin-user-timeout=0
autologin-session=labwc
user-session=labwc
EOF
    chmod 644 "$LIGHTDM_CONF_DIR/50-croom.conf"
}

# kanshi sets the TV's mode (set_screen_mode writes its profile). Raspberry Pi OS starts kanshi with its desktop; on a PC labwc's
# autostart for the room's user does, before the line that parks the pointer. Running it again changes nothing.
start_kanshi_with_the_desktop() {
    local home labwc_dir autostart line="kanshi &"
    home=$(getent passwd "$CROOM_USER" | cut -d: -f6)
    labwc_dir="${LABWC_DIR:-$home/.config/labwc}"
    autostart="$labwc_dir/autostart"
    if [[ -z "${LABWC_DIR:-}" && ! -d "$home/.config" ]]; then
        mkdir -p "$home/.config"
        chown "$CROOM_USER:" "$home/.config" 2>/dev/null || true
    fi
    mkdir -p "$labwc_dir"
    touch "$autostart"
    grep -qxF "$line" "$autostart" || echo "$line" >> "$autostart"
    chown "$CROOM_USER:" "$labwc_dir" "$autostart" 2>/dev/null || true
}

# Ubuntu 24.04 lets a program make a user namespace only when an AppArmor profile says it may, and a browser's sandbox is one. The
# TV's browser runs without that sandbox (as on a Pi), but Sign in to Google opens the same browser plainly, with it: without this
# profile it would not start. Written only where AppArmor is (Ubuntu); Debian 13 has no such limit.
allow_browser_sandbox() {
    [[ "${ID:-}" == "ubuntu" && -d "$APPARMOR_DIR" ]] || return 0
    log "Letting the meeting browser use its sandbox (an AppArmor profile, as Ubuntu 24.04 asks)..."
    cat > "$APPARMOR_DIR/croom-chromium" << EOF
# Croom: the meeting browser may make the user namespace its sandbox needs (Ubuntu 24.04 refuses one without a profile)
abi <abi/4.0>,
include <tunables/global>

profile croom-chromium $INSTALL_DIR/browsers/chromium-*/chrome-linux*/chrome flags=(unconfined) {
  userns,

  include if exists <local/croom-chromium>
}
EOF
    chmod 644 "$APPARMOR_DIR/croom-chromium"
    if command -v apparmor_parser >/dev/null 2>&1; then
        apparmor_parser -r "$APPARMOR_DIR/croom-chromium" || warn "AppArmor did not load the profile now: it is read at the next boot"
    fi
}

# The desktop the TV's browser opens on: the room's user signed in at boot (LightDM) into labwc, with a US keyboard layout for
# typing on the TV, kanshi setting the TV's mode, and the pointer parked as the desktop starts. A PC's own keyboard setting
# (/etc/default/keyboard) is left as its owner set it: labwc's is the one the TV's browser gets.
set_up_pc_desktop() {
    log "Setting up the desktop the TV's browser opens on (LightDM signs $CROOM_USER in to labwc at boot)..."
    write_autologin
    set_labwc_keyboard_layout
    start_kanshi_with_the_desktop
    set_pointer_parking
    set_screen_mode
    allow_browser_sandbox
    systemctl set-default graphical.target >/dev/null || warn "Could not make the desktop this PC's default at boot: sudo systemctl set-default graphical.target"
}

# Said when a PC's install ends before it has finished: what was changed so far, and that running it again is safe
pc_install_stopped() {
    local code=$?
    [[ $code -ne 0 && -n "$PC_STAGE" && "$PC_STAGE" != "done" ]] || return 0
    echo ""
    case "$PC_STAGE" in
        checks)
            echo -e "${RED}The install stopped at its checks: nothing on this PC was changed.${NC}" ;;
        software)
            echo -e "${RED}The install stopped while it was fetching the room's software.${NC}"
            echo "So far it has only added packages and files under $INSTALL_DIR, $CONFIG_DIR and $DATA_DIR: nothing was enabled, and this PC"
            echo "starts as it did before. Put right what is said above and run the installer again: it goes on from here." ;;
        *)
            echo -e "${RED}The install stopped while it was setting this PC up to start the room.${NC}"
            echo "The room's software is in place, but the desktop or the services may be half set up. Put right what is said above and"
            echo "run the installer again before you reboot: every step can be run twice." ;;
    esac
    echo ""
}

# A PC's whole install (see the note above check_pc for the order)
main_pc() {
    trap pc_install_stopped EXIT
    PC_STAGE="checks"
    check_pc

    PC_STAGE="software"
    install_pc_dependencies
    create_directories
    install_croom
    create_config
    mark_first_run
    keep_good_config
    install_credentials
    install_zoom_credentials

    PC_STAGE="setup"
    join_pc_groups
    install_virtual_mouse
    set_up_pc_desktop
    keep_journal
    set_up_services
    PC_STAGE="done"
    print_completion
}

# Install system dependencies
install_dependencies() {
    log "Installing system dependencies..."

    apt-get update

    # Chromium package name varies by OS (Bookworm: chromium-browser, Trixie: chromium)
    if apt-cache show chromium-browser &>/dev/null; then
        CHROMIUM_PKG=chromium-browser
    elif apt-cache show chromium &>/dev/null; then
        CHROMIUM_PKG=chromium
    else
        error "Chromium package not found (tried chromium-browser and chromium)"
    fi
    log "Using browser package: $CHROMIUM_PKG"

    # Core dependencies (python3-dev, gcc and libc6-dev: evdev, which makes the room Pi's virtual mouse, has no wheel: pip compiles it, and
    # its build reads the kernel's headers, which libc6-dev brings and gcc only recommends)
    apt-get install -y \
        python3 \
        python3-pip \
        python3-venv \
        python3-dev \
        gcc \
        libc6-dev \
        "$CHROMIUM_PKG" \
        pulseaudio \
        libpulse0 \
        v4l-utils \
        libcamera-apps \
        cec-utils \
        git \
        curl \
        wget

    # Qt dependencies for Touch UI
    apt-get install -y \
        python3-pyside6.qtcore \
        python3-pyside6.qtgui \
        python3-pyside6.qtwidgets \
        python3-pyside6.qtqml \
        python3-pyside6.qtquick \
        qml6-module-qtquick \
        qml6-module-qtquick-controls \
        qml6-module-qtquick-layouts \
        qml6-module-qtquick-window || warn "Some Qt packages not available, Touch UI may not work"

    # Optional: AI acceleration support
    if compgen -G "/dev/hailo*" > /dev/null || lsusb | grep -q "1a6e:089a\|18d1:9302"; then
        log "AI accelerator detected, installing support libraries..."
        # Hailo support would be installed via separate repo
        # Coral support via google-coral packages
    fi

    log "Dependencies installed"
}

# Give the desktop user access to cameras, audio and input devices
create_user() {
    log "Preparing user $CROOM_USER..."
    usermod -a -G video,audio,input,dialout,gpio "$CROOM_USER" 2>/dev/null || true
}

# The touchscreen's touchpad can move the room Pi's own mouse: the agent makes a virtual one on /dev/uinput (evdev). The device is the
# input group's to open, and the module that provides it is loaded at every boot.
write_uinput_rules() {
    mkdir -p "$UDEV_RULES_DIR" "$MODULES_LOAD_DIR"
    cat > "$UDEV_RULES_DIR/99-croom-uinput.rules" << 'EOF'
# Croom: the touchpad's virtual mouse on the room Pi is made on /dev/uinput, which the input group may use
KERNEL=="uinput", GROUP="input", MODE="0660"
EOF
    echo "uinput" > "$MODULES_LOAD_DIR/croom-uinput.conf"
}

# Set the virtual mouse up: the rule and the module at boot (write_uinput_rules), the agent's user in the input group, and the
# module loaded now with the rule in force, so that the touchpad works without a reboot
install_virtual_mouse() {
    log "Setting up the room Pi's virtual mouse..."
    write_uinput_rules
    # create_user adds this group too, but its one usermod fails as a whole, and silently, where any group it names does not exist
    # (a PC has no gpio group)
    usermod -aG input "$CROOM_USER" || warn "Could not add $CROOM_USER to the input group: the touchpad cannot move the room Pi's mouse"
    udevadm control --reload-rules || true
    modprobe uinput || warn "The uinput module could not be loaded now: the touchpad cannot move the room Pi's mouse until it is (it is set to load at boot)"
    udevadm trigger --subsystem-match=misc --sysname-match=uinput || true
}

# Raspberry Pi OS keeps the journal in memory only (/usr/lib/systemd/journald.conf.d/40-rpi-volatile-storage.conf), so what went wrong in a
# meeting is gone at the next restart. The room keeps it on disk, capped: drop-ins are read in the order of their names, the last one's
# setting kept, so 90-croom.conf comes after the Pi's.
write_journal_settings() {
    mkdir -p "$JOURNALD_DIR"
    cat > "$JOURNALD_DIR/90-croom.conf" << 'EOF'
# Croom: the room's log kept across restarts (Raspberry Pi OS keeps it in memory only), in at most 200 MB of the SD card
[Journal]
Storage=persistent
SystemMaxUse=200M
EOF
}

keep_journal() {
    log "Keeping the room's log across restarts..."
    write_journal_settings
    systemctl restart systemd-journald || warn "systemd-journald did not restart: the room's log is kept on disk from the next boot"
}

# Set KEY=value in a file of KEY=value lines: the line that sets KEY is replaced, or the line added; the rest of the file is kept.
# Running it again changes nothing.
set_key_line() {
    local file="$1" key="$2" value="$3" tmp
    mkdir -p "$(dirname "$file")"
    touch "$file"
    tmp=$(mktemp "$file.XXXXXX")
    grep -v "^[[:space:]]*$key=" "$file" > "$tmp" || true
    printf '%s=%s\n' "$key" "$value" >> "$tmp"
    chmod --reference="$file" "$tmp" 2>/dev/null || chmod 644 "$tmp"
    mv -f "$tmp" "$file"
}

# Remove the line that sets KEY from a file of KEY=value lines, when there is one; the rest of the file is kept.
remove_key_line() {
    local file="$1" key="$2" tmp
    [[ -f "$file" ]] || return 0
    grep -q "^[[:space:]]*$key=" "$file" || return 0
    tmp=$(mktemp "$file.XXXXXX")
    grep -v "^[[:space:]]*$key=" "$file" > "$tmp" || true
    chmod --reference="$file" "$tmp" 2>/dev/null || chmod 644 "$tmp"
    mv -f "$tmp" "$file"
}

# Sign in to Google on the TV types on the room Pi through a virtual keyboard that sends US key codes. Raspberry Pi OS starts with a GB
# layout, where Shift+2 is " and not @: no address could be typed. The room Pi's layout is set to US for the desktop session that shows
# the TV: the system's (/etc/default/keyboard, which X and the console read) and labwc's environment for the desktop user (Wayland),
# with no variant (a GB variant such as extd would not go with the US layout). It applies at the next start of the desktop (a reboot).
set_keyboard_layout() {
    log "Setting the room Pi's keyboard layout to US (for typing on the TV when signing in to Google)..."
    set_key_line "$KEYBOARD_FILE" XKBLAYOUT '"us"'
    set_key_line "$KEYBOARD_FILE" XKBVARIANT '""'
    set_labwc_keyboard_layout
}

# labwc's half of it, which is all a PC is given: the desktop user's labwc environment, US with no variant
set_labwc_keyboard_layout() {
    local home labwc_dir
    home=$(getent passwd "$CROOM_USER" | cut -d: -f6)
    labwc_dir="${LABWC_DIR:-$home/.config/labwc}"
    if [[ -z "${LABWC_DIR:-}" && ! -d "$home/.config" ]]; then
        mkdir -p "$home/.config"
        chown "$CROOM_USER:" "$home/.config" 2>/dev/null || true
    fi
    set_key_line "$labwc_dir/environment" XKB_DEFAULT_LAYOUT us
    remove_key_line "$labwc_dir/environment" XKB_DEFAULT_VARIANT
    chown "$CROOM_USER:" "$labwc_dir" "$labwc_dir/environment" 2>/dev/null || true
}

# The TV's pointer is hidden by its browser's pages, but the desktop shown before the browser is up has its own, in the middle of the
# screen. labwc's autostart for the desktop user parks it in the screen's corner as the desktop starts (croom.tv.park_pointer, through
# the touchpad's virtual mouse); the room agent parks it again whenever its browser starts. Running it again changes nothing.
set_pointer_parking() {
    local home labwc_dir autostart line
    log "Parking the TV's pointer in the screen's corner as the desktop starts..."
    home=$(getent passwd "$CROOM_USER" | cut -d: -f6)
    labwc_dir="${LABWC_DIR:-$home/.config/labwc}"
    autostart="$labwc_dir/autostart"
    line="$INSTALL_DIR/venv/bin/python -m croom.tv.park_pointer &"
    mkdir -p "$labwc_dir"
    touch "$autostart"
    grep -qxF "$line" "$autostart" || echo "$line" >> "$autostart"
    chown "$CROOM_USER:" "$labwc_dir" "$autostart" 2>/dev/null || true
}

# The TV is driven at 1920x1080, 60 times a second. Raspberry Pi OS gives a TV its preferred mode, and a TV can prefer 4K at 30 Hz (the
# Boardroom's Samsung): a call's video then judders on the TV, and the picture is no sharper, as the TV's browser draws at 1920x1080 under
# Xwayland either way (Ben, 2026-11-09). kanshi's profile for the desktop user names the mode for whichever screen is on; the profile it
# had is kept beside it, once, as config.before-croom. It applies when the desktop next starts (a reboot).
set_screen_mode() {
    local home kanshi_dir config profile labwc_dir autostart line
    log "Setting the TV's picture to 1920x1080 at 60 Hz..."
    home=$(getent passwd "$CROOM_USER" | cut -d: -f6)
    kanshi_dir="${KANSHI_DIR:-$home/.config/kanshi}"
    config="$kanshi_dir/config"
    profile=$'profile {\n\toutput * enable mode 1920x1080@60.000 scale 1.000000 position 0,0 transform normal\n}'
    mkdir -p "$kanshi_dir"
    if [[ -f "$config" && "$(cat "$config")" != "$profile" && ! -e "$config.before-croom" ]]; then
        cp -p "$config" "$config.before-croom"
    fi
    printf '%s\n' "$profile" > "$config"
    chown "$CROOM_USER:" "$kanshi_dir" "$config" 2>/dev/null || true
    # A TV switched off and on again comes back at the mode it prefers, and kanshi does not put its profile back: the desktop's autostart
    # keeps a watch that tells it to (croom.tv.keep_screen_mode; Ben, 2026-12-07). On a PC the line comes after the one that starts
    # kanshi (start_kanshi_with_the_desktop runs first); on a Pi, Raspberry Pi OS starts kanshi itself
    labwc_dir="${LABWC_DIR:-$home/.config/labwc}"
    autostart="$labwc_dir/autostart"
    line="$INSTALL_DIR/venv/bin/python -m croom.tv.keep_screen_mode &"
    mkdir -p "$labwc_dir"
    touch "$autostart"
    grep -qxF "$line" "$autostart" || echo "$line" >> "$autostart"
    chown "$CROOM_USER:" "$labwc_dir" "$autostart" 2>/dev/null || true
}

# Create directory structure
create_directories() {
    log "Creating directories..."

    mkdir -p "$INSTALL_DIR"
    mkdir -p "$CONFIG_DIR"
    mkdir -p "$DATA_DIR"
    mkdir -p "$LOG_DIR"
    mkdir -p "$INSTALL_DIR/models" "$INSTALL_DIR/browsers"
    # The room's signed-in Google Meet profile: the service user's alone (spec 2026-10-07, section 4.6)
    mkdir -p "$DATA_DIR/meet-profile"
    chmod 700 "$DATA_DIR/meet-profile"

    # The install folder holds the code root runs (the helper, from the venv link): root's, so that the room's user can't change it
    # (room settings spec 2026-10-29, section 6). What the room software keeps there (its models, the meeting browser) stays the user's.
    chown "$RELEASE_OWNER" "$INSTALL_DIR"
    chmod 755 "$INSTALL_DIR"
    chown -R "$CROOM_USER:$CROOM_USER" "$INSTALL_DIR/models" "$INSTALL_DIR/browsers"
    chown -R "$CROOM_USER:$CROOM_USER" "$DATA_DIR"
    make_admin_dir
    chown -R "$CROOM_USER:$CROOM_USER" "$LOG_DIR"
}

# --- The releases (room settings spec 2026-10-29, section 6). Settings > Software updates the TV Pi the same way (croom.admin.update):
# a release is built beside the running one and the venv link moved to it in one step.

# The commit a venv's croom was installed from, as pip recorded it (direct_url.json), or "unknown"
venv_commit() {
    local file commit
    file=$(ls "$1"/lib/python3*/site-packages/croom-*.dist-info/direct_url.json 2>/dev/null | head -n 1 || true)
    if [[ -n "$file" ]]; then
        commit=$(python3 -c 'import json, sys; print((json.load(open(sys.argv[1])).get("vcs_info") or {}).get("commit_id", ""))' "$file" 2>/dev/null || true)
    fi
    if [[ "${commit:-}" =~ ^[0-9a-f]{40}$ ]]; then echo "$commit"; else echo "unknown"; fi
}

# The release the venv link points at, or nothing (no link yet)
running_release() {
    local target
    target=$(readlink "$INSTALL_DIR/venv" 2>/dev/null || true)
    if [[ "$target" =~ ^releases/([^/]+)/venv$ ]]; then echo "${BASH_REMATCH[1]}"; fi
}

# The newest commit of main on GitHub when installing from it; "unknown" for any other source (or when GitHub does not answer)
main_commit() {
    local commit=""
    if [[ "$CROOM_REPO" == "$DEFAULT_REPO" ]]; then
        commit=$(git ls-remote "${CROOM_REPO#git+}" refs/heads/main 2>/dev/null | cut -f1 || true)
    fi
    if [[ "$commit" =~ ^[0-9a-f]{40}$ ]]; then echo "$commit"; else echo "unknown"; fi
}

# CROOM_UPDATE_SOURCE's checks (spec 2026-12-07, 3.3 and 4.1), before anything is built: an https:// address with no user or
# password, query or fragment; a branch name; CROOM_REPO, when given, the same source. CROOM_REPO is then set from it.
settle_update_source() {
    local url="$CROOM_UPDATE_SOURCE" branch="${CROOM_UPDATE_BRANCH:-main}"
    if [[ ${#url} -gt 300 || ! "$url" =~ ^https://[^/@?#[:space:]]+(/[^?#[:space:]]*)?$ ]]; then
        error "CROOM_UPDATE_SOURCE must be an https:// address with no user, password, query or fragment: $url"
    fi
    if [[ ! "$branch" =~ ^[A-Za-z0-9_][A-Za-z0-9._/-]{0,99}$ || "$branch" == *..* || "$branch" == *//* || "$branch" == */.* \
          || "$branch" == */ || "$branch" == *.lock || "$branch" == *. ]]; then
        error "CROOM_UPDATE_BRANCH must be a branch name: $branch"
    fi
    if [[ -n "$CROOM_REPO_GIVEN" && "$CROOM_REPO_GIVEN" != "git+$url" ]]; then
        error "CROOM_REPO and CROOM_UPDATE_SOURCE name different sources: give one of them"
    fi
    CROOM_UPDATE_BRANCH="$branch"
    CROOM_REPO="git+$url"
}

# The commit to build from CROOM_UPDATE_SOURCE: the held commit, the held tag's (peeled, when it is an annotated tag), or the branch's
# newest; git asked over https:// only
source_commit() {
    local answer commit=""
    if [[ "$CROOM_UPDATE_HOLD" =~ ^[0-9a-f]{40}$ ]]; then
        echo "$CROOM_UPDATE_HOLD"
        return 0
    fi
    if [[ -n "$CROOM_UPDATE_HOLD" ]]; then
        answer=$(GIT_ALLOW_PROTOCOL=https GIT_TERMINAL_PROMPT=0 git ls-remote "$CROOM_UPDATE_SOURCE" "refs/tags/$CROOM_UPDATE_HOLD" \
                 "refs/tags/$CROOM_UPDATE_HOLD^{}" 2>/dev/null || true)
        commit=$(printf '%s\n' "$answer" | awk -v ref="refs/tags/$CROOM_UPDATE_HOLD^{}" '$2 == ref {print $1}')
        [[ -n "$commit" ]] || commit=$(printf '%s\n' "$answer" | awk -v ref="refs/tags/$CROOM_UPDATE_HOLD" '$2 == ref {print $1}')
        [[ "$commit" =~ ^[0-9a-f]{40}$ ]] || error "The hold $CROOM_UPDATE_HOLD is not a tag on $CROOM_UPDATE_SOURCE" >&2
    else
        commit=$(GIT_ALLOW_PROTOCOL=https GIT_TERMINAL_PROMPT=0 git ls-remote "$CROOM_UPDATE_SOURCE" "refs/heads/$CROOM_UPDATE_BRANCH" \
                 2>/dev/null | cut -f1 || true)
        [[ "$commit" =~ ^[0-9a-f]{40}$ ]] || error "Can't find the branch $CROOM_UPDATE_BRANCH on $CROOM_UPDATE_SOURCE" >&2
    fi
    echo "$commit"
}

# The new release's own helper writes /etc/croom/update-source.json, after asking the source in its own clone (the hold on the branch,
# a version that reads the file); when it refuses, the install stops before the switch, and the release is removed only when this run
# built it ("remove"): the release the room runs already ("keep") stays as it is
set_update_source() {
    local release="$INSTALL_DIR/releases/$1" built="$2" args
    args=(--update-source "$CROOM_UPDATE_SOURCE" --branch "$CROOM_UPDATE_BRANCH")
    [[ -z "$CROOM_UPDATE_HOLD" ]] || args+=(--hold "$CROOM_UPDATE_HOLD")
    [[ -z "$CROOM_UPDATE_DOOR_SIGN" ]] || args+=(--door-sign "$CROOM_UPDATE_DOOR_SIGN")
    [[ -z "$CROOM_UPDATE_BROWSER_DOWNLOAD_HOST" ]] || args+=(--browser-download-host "$CROOM_UPDATE_BROWSER_DOWNLOAD_HOST")
    make_admin_dir
    if ! "$release/venv/bin/python" -m croom.admin "${args[@]}"; then
        [[ "$built" != "remove" ]] || rm -rf "$release"
        error "The update source was refused (above): nothing was switched"
    fi
}

# A release folder is root's and readable by all: the room's user can read and run its code, and not change it
seal_release() {
    chown -R "$RELEASE_OWNER" "$1"
    chmod -R go-w,a+rX "$1"
}

# Point the venv link at releases/$1/venv in one step (a new link renamed over it), and copy its VERSION beside the link
switch_release() {
    local name="$1" tmp="$INSTALL_DIR/.venv-$1.$$"
    ln -sfn "releases/$name/venv" "$tmp"
    mv -Tf "$tmp" "$INSTALL_DIR/venv"
    cp "$INSTALL_DIR/releases/$name/VERSION" "$INSTALL_DIR/.VERSION.$$"
    chmod 644 "$INSTALL_DIR/.VERSION.$$"
    mv -f "$INSTALL_DIR/.VERSION.$$" "$INSTALL_DIR/VERSION"
}

# The root helper's own folder: root's, mode 700 (the helper acts on what its record says, so the room's user may not write it)
make_admin_dir() {
    mkdir -p "$ADMIN_DIR"
    chown "$RELEASE_OWNER" "$ADMIN_DIR"
    chmod 700 "$ADMIN_DIR"
}

# The helper's record of the release kept before the running one (Switch back goes to it, and an update never removes it), in the
# helper's own folder, mode 600
record_previous_release() {
    make_admin_dir
    python3 - "$ADMIN_DIR/admin-state.json" "$1" << 'PYTHON'
import json, os, sys
path, name = sys.argv[1], sys.argv[2]
try:
    with open(path) as f:
        state = json.load(f)
except (OSError, ValueError):
    state = {}
if not isinstance(state, dict):
    state = {}
state["previous_release"] = name
fd = os.open(path + ".installer", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    json.dump(state, f)
os.chmod(path + ".installer", 0o600)
os.replace(path + ".installer", path)
PYTHON
    chown "$RELEASE_OWNER" "$ADMIN_DIR/admin-state.json"
}

# A venv this installer made before releases (a folder, the room user's) becomes the first release, root's, under the commit pip
# recorded (or "unknown"), and the venv a link to it. The services' paths ($INSTALL_DIR/venv/bin/python) stay as they are.
migrate_venv() {
    local venv="$INSTALL_DIR/venv" name release
    if [[ ! -d "$venv" || -L "$venv" ]]; then
        return 0
    fi
    name=$(venv_commit "$venv")
    release="$INSTALL_DIR/releases/$name"
    log "Moving the installed venv into $release (the release folders Settings > Software updates)"
    mkdir -p "$INSTALL_DIR/releases"
    rm -rf "$release"
    mkdir -p "$release"
    mv "$venv" "$release/venv"
    echo "$name" > "$release/VERSION"
    seal_release "$release"
    switch_release "$name"
}

# Build release $1 (a commit of main, or a local- name for another source) beside the running one: a venv with that version installed
build_release() {
    local name="$1" release="$INSTALL_DIR/releases/$1" source="$CROOM_REPO" version="$1"
    if [[ "$name" =~ ^[0-9a-f]{40}$ ]]; then
        source="$CROOM_REPO@$name"
    fi
    rm -rf "$release"
    mkdir -p "$release"
    python3 -m venv "$release/venv"
    "$release/venv/bin/pip" install --upgrade pip
    log "Installing from $source"
    if [[ -n "$CROOM_UPDATE_SOURCE" ]]; then
        GIT_ALLOW_PROTOCOL=https GIT_TERMINAL_PROMPT=0 "$release/venv/bin/pip" install "$source"
    else
        "$release/venv/bin/pip" install "$source"
    fi
    if [[ ! "$name" =~ ^[0-9a-f]{40}$ ]]; then
        version=$(venv_commit "$release/venv")
    fi
    echo "$version" > "$release/VERSION"
    seal_release "$release"
}

# Keep two releases: the running one and $1, the one it replaced
prune_releases() {
    local keep="$1" running folder
    running=$(running_release)
    for folder in "$INSTALL_DIR"/releases/*; do
        [[ -e "$folder" ]] || continue
        case "$(basename "$folder")" in
            "$running"|"$keep") ;;
            *) rm -rf "$folder" ;;
        esac
    done
}

# Install Croom Python package: the newest of main as a release (unless it runs already), the venv link moved to it
install_croom() {
    local commit current
    log "Installing Croom..."
    mkdir -p "$INSTALL_DIR/releases"
    chown "$RELEASE_OWNER" "$INSTALL_DIR/releases"
    chmod 755 "$INSTALL_DIR/releases"
    migrate_venv

    if [[ -n "$CROOM_UPDATE_SOURCE" ]]; then
        settle_update_source
        commit=$(source_commit) || exit 1
    else
        commit=$(main_commit)
    fi
    if [[ "$commit" == "unknown" ]]; then
        commit="local-$(date +%s)"   # a source other than main on GitHub: a release of its own
    fi
    current=$(running_release)
    if [[ -n "$current" && "$current" == "$commit" ]]; then
        log "This device runs $commit already"
        [[ -z "$CROOM_UPDATE_SOURCE" ]] || set_update_source "$commit" keep
    else
        build_release "$commit"
        [[ -z "$CROOM_UPDATE_SOURCE" ]] || set_update_source "$commit" remove
        switch_release "$commit"
        if [[ -n "$current" ]]; then
            record_previous_release "$current"
            prune_releases "$current"
        fi
    fi
    # Every release root's and writable by root alone, the one moved in included: the helper runs only such a release
    seal_release "$INSTALL_DIR/releases"

    # Install the browser where the service user can find it: under sudo the
    # default would be root's ~/.cache, invisible to the desktop user at runtime.
    export PLAYWRIGHT_BROWSERS_PATH="$INSTALL_DIR/browsers"
    "$INSTALL_DIR/venv/bin/playwright" install chromium
    chown -R "$CROOM_USER:$CROOM_USER" "$INSTALL_DIR/browsers"
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        # A PC installed without a desktop has few of the libraries and fonts a browser needs: Playwright knows the list for this
        # system, and apt installs it. (Raspberry Pi OS with the desktop has them.)
        log "Installing the libraries and fonts the meeting browser needs..."
        DEBIAN_FRONTEND=noninteractive "$INSTALL_DIR/venv/bin/playwright" install-deps chromium
    fi

    log "Croom installed: $(cat "$INSTALL_DIR/VERSION")"
}

# What is wrong with a room's name given with --name, in words; nothing when it can be the room's name (the Room page of Settings
# takes the same: one line, 80 characters at most)
room_name_problem() {
    local name="$1"
    if [[ -z "${name//[[:space:]]/}" ]]; then
        echo "--name needs the room's name, for example: --name \"Board room\""
    elif [[ "$name" == *[[:cntrl:]]* ]]; then
        echo "The room's name is one line of plain text"
    elif (( ${#name} > 80 )); then
        echo "The room's name can be 80 characters at most"
    fi
}

# The name of a room nobody named: this machine's own (its hostname, as the network knows it), or Conference Room when it has none
default_room_name() {
    local name
    name=$(hostname 2>/dev/null || true)
    name=${name%%.*}
    if [[ -n "$(room_name_problem "$name")" ]]; then
        name="Conference Room"
    fi
    echo "$name"
}

# A text as a YAML string in double quotes: a backslash and a double quote are the two characters that need their backslash there
yaml_quoted() {
    local text="$1"
    text=${text//\\/\\\\}
    text=${text//\"/\\\"}
    printf '"%s"' "$text"
}

# Create default configuration
create_config() {
    local name
    log "Creating configuration..."
    mkdir -p "$CONFIG_DIR"

    if [[ -n "$ROOM_CONFIG" ]]; then
        cp "$ROOM_CONFIG" "$CONFIG_DIR/config.yaml"
        chown "$CROOM_USER:$CROOM_USER" "$CONFIG_DIR/config.yaml"
        chmod 640 "$CONFIG_DIR/config.yaml"
        log "Installed room configuration from $ROOM_CONFIG"
        return
    fi

    if [[ -f "$CONFIG_DIR/config.yaml" ]]; then
        log "Configuration already exists, skipping"
        if [[ -n "$ROOM_NAME" ]]; then
            warn "This room has a config already, so --name changed nothing: change its name on the room page, under Options, Settings, Room"
        fi
        return
    fi

    # The quick start (docs/quick-start.md): a single room that needs no file edited. It is named after the machine, or by --name;
    # it reports to no dashboard and reads no calendar until someone sets one up on the room page; and it has the folder its
    # Google sign-in is kept in, so that Sign in to Google (Settings, Meetings) works from the room's first start. Zoom keys given
    # with --zoom-credentials are the room's from that start too: the config names the file install_zoom_credentials puts them in.
    name=$(printf '%s\n' "${ROOM_NAME:-$(default_room_name)}" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')
    {
        cat << 'EOF'
# Croom room configuration (croom), as the installer writes it for a single room. Every setting here can be changed on the
# room page, under Options, then Settings.
version: 2

room:
EOF
        printf '  name: %s\n' "$(yaml_quoted "$name")"
        cat << 'EOF'
  location: ""
  # The organization's name beside the logo on the door sign; "" shows the logo alone.
  company: ""

meeting:
  platforms:
    - zoom
    - google_meet
  default_platform: auto
  join_early_minutes: 1
  auto_leave: true
  camera_default_on: true
  mic_default_on: true
  # Where the room's Google sign-in is kept (Settings, Meetings, Sign in to Google): Google Meet is joined signed in.
  google_profile_dir: /var/lib/croom/meet-profile
EOF
        if [[ -n "$ZOOM_CREDENTIALS_FILE" ]]; then
            printf '  # The Zoom Meeting SDK keys given to the installer (--zoom-credentials): Zoom is joined with them.\n'
            printf '  zoom_credentials_path: %s\n' "$(yaml_quoted "$CONFIG_DIR/zoom-credentials.json")"
        fi
        cat << 'EOF'
  # Dialogs Zoom draws over the TV: a notice with one button whose words match a phrase here is acknowledged at once and its words
  # shown on the table; every other dialog waits for a tap on the table. ask_everything: true makes them all wait.
  dialogs:
    acknowledge:
      - "is being recorded"
      - "is being transcribed"
      - "AI Companion"
      - "Zoom AI is on"
      - "has been muted"
      - "has been unmuted"
      - "recording has started"
      - "recording has stopped"
      - "others may see your video differently"
    ask_everything: false
  # The Reactions button offers these, by the names Zoom's reaction picker gives them.
  controls:
    reactions: ["Thumbs Up", "Clap", "Heart", "Joy", "Open Mouth", "Tada"]

# A single room reads no calendar. To add one: Settings, Calendar (Google Calendar, or a Microsoft 365 room mailbox).
calendar:
  providers: []
  sync_interval_seconds: 60

ai:
  enabled: false
  backend: auto
  person_detection: true
  noise_reduction: true
  echo_cancellation: true
  auto_framing: true
  occupancy_counting: true
  speaker_detection: false
  hand_raise_detection: false
  privacy_mode: false

audio:
  backend: auto
  input_device: auto
  output_device: auto
  noise_reduction_level: medium
  echo_cancellation: true

video:
  backend: auto
  device: auto
  resolution: 1080p
  framerate: 30

display:
  backend: auto
  power_on_boot: true
  power_off_shutdown: true
  touch_enabled: true

control:
  enabled: true
  host: "0.0.0.0"
  port: 8080

# A single room reports to no dashboard. To add one: Settings, AI & dashboard.
dashboard:
  enabled: false
  url: ""
  enrollment_token: ""
  heartbeat_interval_seconds: 30
  metrics_interval_seconds: 60

updates:
  auto_check: true
  auto_install: false
  check_interval_hours: 24
  channel: stable

security:
  admin_pin: ""
  ssh_enabled: true
  require_encryption: true
EOF
    } > "$CONFIG_DIR/config.yaml"

    chown "$CROOM_USER:$CROOM_USER" "$CONFIG_DIR/config.yaml"
    chmod 640 "$CONFIG_DIR/config.yaml"
    FRESH_CONFIG="yes"

    log "Configuration created at $CONFIG_DIR/config.yaml for a single room named $name"
}

# A room whose config the installer has just written itself has not been set up yet. The mark of it is an empty file, first-run,
# in the data directory: while it is there the TV says where the room page is and the room page shows Get started. The room
# software removes it, for good, when the room joins its first call or someone hides the list. It is never written for a room that
# has a config already (an update, a second run) or that was given one with --config.
mark_first_run() {
    [[ "$FRESH_CONFIG" == "yes" ]] || return 0
    mkdir -p "$DATA_DIR"
    : > "$DATA_DIR/first-run"
    chown "$CROOM_USER:$CROOM_USER" "$DATA_DIR/first-run" 2>/dev/null || true
    chmod 644 "$DATA_DIR/first-run"
    log "This room is on its first run: its TV will say where to open the room page"
}

# The config the room starts with, kept as config.yaml.good: the root helper puts it back when the room does not start with a change
# made in Settings (and keeps it up to date each time the room starts healthy). Owner the room user, mode 640, as config.yaml.
keep_good_config() {
    [[ -f "$CONFIG_DIR/config.yaml" ]] || return 0
    cp "$CONFIG_DIR/config.yaml" "$CONFIG_DIR/config.yaml.good.tmp"
    chown "$CROOM_USER:$CROOM_USER" "$CONFIG_DIR/config.yaml.good.tmp"
    chmod 640 "$CONFIG_DIR/config.yaml.good.tmp"
    mv -f "$CONFIG_DIR/config.yaml.good.tmp" "$CONFIG_DIR/config.yaml.good"
    log "The config the room starts with is kept as $CONFIG_DIR/config.yaml.good"
}

# Copy a secret file into place for the service user only (mode 600). A reinstall
# may name the already installed file itself; keep it and fix owner and mode.
install_private_file() {
    local source="$1" target="$2" label="$3"
    mkdir -p "$CONFIG_DIR"
    if [[ "$source" -ef "$target" ]]; then
        chown "$CROOM_USER:$CROOM_USER" "$target"
        chmod 600 "$target"
    else
        # install(1) creates the file with its final owner and mode, never world-readable
        install -o "$CROOM_USER" -g "$CROOM_USER" -m 600 "$source" "$target"
    fi
    log "Installed $label at $target"
}

# The Google service account key (calendar spec 4.5)
install_credentials() {
    if [[ -z "$CREDENTIALS_FILE" ]]; then
        return
    fi
    install_private_file "$CREDENTIALS_FILE" "$CONFIG_DIR/google-service-account.json" "Google Calendar credentials"
}

# The Zoom Meeting SDK credentials (Zoom spec 4.7)
install_zoom_credentials() {
    if [[ -z "$ZOOM_CREDENTIALS_FILE" ]]; then
        return
    fi
    install_private_file "$ZOOM_CREDENTIALS_FILE" "$CONFIG_DIR/zoom-credentials.json" "Zoom credentials"
}

# Write the systemd units (separate from create_service so tests can call it)
write_units() {
    mkdir -p "$SYSTEMD_DIR"
    local uid group
    uid=$(id -u "$CROOM_USER")
    group=$(id -gn "$CROOM_USER")   # the user's own primary group, whatever it is called: the helper's socket is that group's

    # The agent opens a headed browser, so it must start after the desktop
    # session exists: order after the display manager and wait for the X
    # display (up to two minutes, then systemd restarts the unit and it waits again).
    cat > "$SYSTEMD_DIR/croom.service" << EOF
[Unit]
Description=Croom room agent (croom)
After=display-manager.service network-online.target pulseaudio.service
Wants=network-online.target

[Service]
Type=simple
User=$CROOM_USER
Group=$group
WorkingDirectory=$INSTALL_DIR
ExecStartPre=/usr/bin/timeout 120 /bin/sh -c 'until [ -S /tmp/.X11-unix/X0 ]; do sleep 2; done'
ExecStart=$INSTALL_DIR/venv/bin/python -m croom.core.agent -c $CONFIG_DIR/config.yaml
Restart=always
RestartSec=10
Environment=DISPLAY=:0
Environment=XDG_RUNTIME_DIR=/run/user/$uid
Environment=PLAYWRIGHT_BROWSERS_PATH=$INSTALL_DIR/browsers

[Install]
WantedBy=multi-user.target
EOF

    # A PC has no Qt touch UI (the first prototype's; its packages are not installed there)
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        write_admin_unit "$group"
        return 0
    fi

    # Touch UI service (optional)
    cat > "$SYSTEMD_DIR/croom-ui.service" << EOF
[Unit]
Description=Croom touch UI (croom-ui)
After=croom.service
Wants=croom.service

[Service]
Type=simple
User=$CROOM_USER
Group=$group
WorkingDirectory=$INSTALL_DIR
ExecStart=$INSTALL_DIR/venv/bin/python -m croom_ui.main -c $CONFIG_DIR/config.yaml --fullscreen
Restart=always
RestartSec=10
Environment=DISPLAY=:0
Environment=XDG_RUNTIME_DIR=/run/user/$uid
Environment=PLAYWRIGHT_BROWSERS_PATH=$INSTALL_DIR/browsers
Environment=QT_QPA_PLATFORM=eglfs

[Install]
WantedBy=graphical.target
EOF

    write_admin_unit "$group"
}

# The root helper (room settings spec 2026-10-29, section 5): the fixed list of privileged jobs the room page's Settings ask for
# (the config, the keys, restart). It runs as root, so no User= line; what it writes is the service user's, and the service user's
# group ($1) is its socket's (/run/croom-admin.sock, mode 660), so that the room software, and only it and root, can ask.
write_admin_unit() {
    local group="$1"
    cat > "$SYSTEMD_DIR/croom-admin.service" << EOF
[Unit]
Description=Croom root helper (croom-admin)
After=network.target

[Service]
Type=simple
ExecStart=$INSTALL_DIR/venv/bin/python -m croom.admin --owner $CROOM_USER --group $group
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
}

# The names of the units this installer writes, for the computer this is (a PC has no Qt touch UI)
room_units() {
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        echo "croom.service croom-admin.service"
    else
        echo "croom.service croom-admin.service croom-ui.service"
    fi
}

# The room's systemd services: written and enabled (and, on a Raspberry Pi, the desktop icon that starts the room again), or with
# --no-service none of it. --no-service writes, enables, starts and stops nothing: units an earlier install left are still there,
# and are named with the way to stop them starting.
set_up_services() {
    local unit
    if [[ "$NO_SERVICE" != "yes" ]]; then
        create_service
        if [[ "$ROOM_COMPUTER" != "pc" ]]; then
            install_desktop_launcher
        fi
        enable_services
        return 0
    fi
    log "No systemd service is created (--no-service)"
    for unit in $(room_units); do
        if [[ -e "$SYSTEMD_DIR/$unit" ]]; then
            warn "$unit is there from an earlier install and was left as it is: 'sudo systemctl disable --now $unit' stops it, now and at boot"
        fi
    done
}

# Create systemd service
create_service() {
    log "Creating systemd service..."
    write_units
    systemctl daemon-reload
    log "Systemd services created"
}

# Enable and start services
enable_services() {
    log "Enabling services..."

    systemctl enable croom.service
    # Started now as well: it needs no desktop, and Settings can use it from the room's first start
    systemctl enable --now croom-admin.service

    # A PC has no touch UI service (write_units)
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        return 0
    fi

    # The first prototype's Qt touch UI is enabled when it is asked for, and never because a touchscreen is plugged in: the table
    # screen is the room page in a browser, and nothing in a room uses this service. One that an earlier install enabled (it did
    # so by itself on a Pi with a touchscreen) is left as it is and named, with the command that turns it off.
    if [[ "${ENABLE_UI:-}" == "yes" ]]; then
        systemctl enable croom-ui.service
        log "Touch UI service enabled"
    elif systemctl is-enabled --quiet croom-ui.service 2>/dev/null; then
        warn "croom-ui.service, the first prototype's Qt touch UI, is enabled from an earlier install and was left as it is. A room does not use it: turn it off with 'sudo systemctl disable --now croom-ui.service'"
    fi
}

# Print completion message
print_completion() {
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  Croom installation complete${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo "Version: $CROOM_VERSION"
    echo "Install directory: $INSTALL_DIR"
    echo "Configuration: $CONFIG_DIR/config.yaml"
    if [[ "$NO_SERVICE" == "yes" ]]; then
        print_no_service_completion
        return 0
    fi
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        print_pc_completion
        return 0
    fi
    echo "Room page: http://$(hostname).local:8080/  (or use this device's IP address)"
    echo ""
    echo "If the service ever stops, the Start Croom icon on this device's desktop (over VNC) starts it again."
    echo "The keyboard layout is now US (Sign in to Google on the TV types with it): reboot once for the desktop to use it."
    echo "The TV's picture is now 1920x1080 at 60 Hz (kanshi), which also needs that reboot."
    echo ""
    if [[ -n "$ROOM_CONFIG" ]]; then
        echo "Next steps:"
        echo "1. Start service: sudo systemctl start croom"
        echo "2. Check status: sudo systemctl status croom"
        echo "3. View logs: sudo journalctl -u croom -f"
    elif [[ "$FRESH_CONFIG" == "yes" ]]; then
        print_quick_start_steps "this device"
    else
        echo "Next steps:"
        echo "1. Edit configuration: sudo nano $CONFIG_DIR/config.yaml"
        echo "2. Start service: sudo systemctl start croom"
        echo "3. Check status: sudo systemctl status croom"
        echo "4. View logs: sudo journalctl -u croom -f"
        echo ""
        echo "To connect to the dashboard:"
        echo "1. Create an enrollment token on the dashboard's Provisioning page"
        echo "2. Add to config: dashboard.enrollment_token"
        echo "3. Restart: sudo systemctl restart croom"
    fi
    if [[ -n "$CREDENTIALS_FILE" ]]; then
        echo ""
        echo "Check the calendar: $INSTALL_DIR/venv/bin/croom --check-calendar -c $CONFIG_DIR/config.yaml"
    fi
    if [[ -n "$ZOOM_CREDENTIALS_FILE" ]]; then
        echo ""
        echo "Check Zoom: $INSTALL_DIR/venv/bin/croom --check-zoom -c $CONFIG_DIR/config.yaml"
    fi
    if [[ -n "$ROOM_CONFIG" ]] && grep -q "google_profile_dir" "$ROOM_CONFIG"; then
        echo ""
        echo "Sign the room in to Google Meet once (over VNC from a laptop, or with a keyboard here):"
        echo "  sudo systemctl stop croom"
        echo "  sudo -u $CROOM_USER DISPLAY=:0 $INSTALL_DIR/venv/bin/croom --sign-in-meet -c $CONFIG_DIR/config.yaml"
        echo "  sudo systemctl start croom"
    fi
    echo ""
}

# What a machine installed with --no-service is told: nothing starts the room, and the two commands that do. They are the units'
# own (write_units), so that a room started by hand runs as one that systemd starts.
print_no_service_completion() {
    local uid group address python="$INSTALL_DIR/venv/bin/python"
    uid=$(id -u "$CROOM_USER")
    group=$(id -gn "$CROOM_USER")
    address=$(hostname)
    if [[ "$ROOM_COMPUTER" != "pc" ]]; then
        address="$address.local"
    fi
    echo "Room page: http://$address:8080/  (or use this machine's IP address), once the room software runs"
    echo ""
    echo "No systemd service was created (--no-service): nothing starts the room, at boot or after it has stopped."
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        echo "Reboot this PC once first: sudo reboot. $CROOM_USER is then signed in by itself to a bare desktop (labwc) on the TV."
    else
        echo "Reboot once first: sudo reboot. The desktop then has the US keyboard layout and the TV's picture at 1920x1080 and 60 Hz."
    fi
    echo ""
    echo "To start the room by hand, once the desktop is on the TV:"
    echo "1. The root helper, which Settings saves through:"
    echo "   sudo $python -m croom.admin --owner $CROOM_USER --group $group"
    echo "2. The room software, as $CROOM_USER:"
    echo "   sudo -u $CROOM_USER env DISPLAY=:0 XDG_RUNTIME_DIR=/run/user/$uid PLAYWRIGHT_BROWSERS_PATH=$INSTALL_DIR/browsers $python -m croom.core.agent -c $CONFIG_DIR/config.yaml"
    echo ""
    echo "Settings restarts the room through systemd, so its Restart, and the restart after a saved change or an update, do not happen"
    echo "here: stop the room software and start it again by hand. To have systemd start both, run the installer again without"
    echo "--no-service."
    echo ""
}

# What a room the installer wrote the config for is told (the quick start): no file to edit, one reboot, and the TV says the rest
print_quick_start_steps() {
    echo "Next steps:"
    echo "1. Reboot $1: sudo reboot. The room starts by itself, and the TV says where to open the room page."
    echo "2. Open that address on a phone or laptop on the same network, and follow Get started there:"
    echo "   Sign in to Google to join Google Meet, or add Zoom keys to join Zoom. The rest is optional."
    echo "3. If the TV shows nothing after a few minutes: sudo systemctl status croom, and sudo journalctl -u croom -f for its log."
    echo ""
    echo "This room reports to no dashboard and reads no calendar. Both, and everything else, are on the room page under"
    echo "Options > Settings. The quick start has the whole path: docs/quick-start.md in the Croom repository."
}

# What a PC is told when its install is done: it has no desktop yet, so the room starts with the reboot that brings one
print_pc_completion() {
    echo "Room page: http://$(hostname):8080/  (or use this PC's IP address), once the room has started"
    echo ""
    if [[ "$FRESH_CONFIG" == "yes" ]]; then
        print_quick_start_steps "this PC"
        echo ""
        echo "After the reboot $CROOM_USER is signed in by itself to a bare desktop (labwc) on the TV, at 1920x1080 and 60 Hz."
    else
        echo "Next steps:"
        if [[ -z "$ROOM_CONFIG" ]]; then
            echo "- Edit the configuration: sudo nano $CONFIG_DIR/config.yaml (or do it later on the room page, under Options > Settings)"
        fi
        echo "- Reboot this PC: sudo reboot. $CROOM_USER is then signed in by itself to a bare desktop (labwc) on the TV, at 1920x1080 and"
        echo "  60 Hz, and the room software starts with it."
        echo "- Check it: sudo systemctl status croom, and sudo journalctl -u croom -f for its log"
        echo "- Everything else is on the room page, under Options > Settings: the keys, the Google sign-in, the TV, checks and updates."
        echo ""
    fi
    echo "A PC has no laptop switch (it is wired to a Raspberry Pi's GPIO header) and no Start Croom desktop icon: if the service"
    echo "ever stops, sudo systemctl start croom over SSH starts it."
    if [[ -n "$CREDENTIALS_FILE" ]]; then
        echo ""
        echo "Check the calendar: $INSTALL_DIR/venv/bin/croom --check-calendar -c $CONFIG_DIR/config.yaml"
    fi
    if [[ -n "$ZOOM_CREDENTIALS_FILE" ]]; then
        echo ""
        echo "Check Zoom: $INSTALL_DIR/venv/bin/croom --check-zoom -c $CONFIG_DIR/config.yaml"
    fi
    echo ""
}

# True when a sudoers fragment parses. Only root runs visudo here; anyone else (the tests, with
# SUDOERS_DIR in a scratch folder) cannot check and gets a pass.
sudoers_rule_valid() {
    if [[ $EUID -eq 0 ]] && command -v visudo >/dev/null 2>&1; then
        visudo -c -f "$1" >/dev/null 2>&1
    fi
}

# Desktop launcher: a "Start Croom" icon on the desktop (reachable over VNC) restarts
# the service when it has stopped; the desktop user gets sudo for exactly that command.
install_desktop_launcher() {
    local home desktop_dir sudoers_dir share_dir icon_source rule_tmp
    home=$(getent passwd "$CROOM_USER" | cut -d: -f6)
    desktop_dir="${DESKTOP_DIR:-$home/Desktop}"
    sudoers_dir="${SUDOERS_DIR:-/etc/sudoers.d}"
    share_dir="$INSTALL_DIR/share"
    icon_source="${ICON_SOURCE:-}"
    if [[ -z "$icon_source" && -x "$INSTALL_DIR/venv/bin/python" ]]; then
        icon_source=$("$INSTALL_DIR/venv/bin/python" -c "import pathlib, croom.control; print(pathlib.Path(croom.control.__file__).parent / 'static' / 'croom.svg')" 2>/dev/null || true)
    fi
    mkdir -p "$share_dir" "$desktop_dir" "$sudoers_dir"
    if [[ -n "$icon_source" && -f "$icon_source" ]]; then
        cp "$icon_source" "$share_dir/croom.svg"
        chown "$CROOM_USER:$CROOM_USER" "$share_dir/croom.svg" 2>/dev/null || true
    else
        warn "Launcher icon not found; the desktop launcher shows a generic icon"
    fi
    cat > "$desktop_dir/croom.desktop" << DESKTOP_ENTRY
[Desktop Entry]
Type=Application
Name=Start Croom
Comment=Start the room's Croom service if it has stopped
Exec=/usr/bin/sudo -n /usr/bin/systemctl restart croom
Icon=$share_dir/croom.svg
Terminal=false
Categories=Utility;
DESKTOP_ENTRY
    chmod 755 "$desktop_dir/croom.desktop"
    chown "$CROOM_USER:$CROOM_USER" "$desktop_dir/croom.desktop" 2>/dev/null || true
    # sudo reads every file in sudoers.d, so the rule is written beside it under a name with a dot (which
    # sudo skips), checked there, and moved into place only once it has passed, already at mode 440.
    rule_tmp=$(mktemp "$sudoers_dir/.croom.XXXXXX")
    printf '%s ALL=(root) NOPASSWD: /usr/bin/systemctl start croom, /usr/bin/systemctl restart croom\n' "$CROOM_USER" > "$rule_tmp"
    chmod 440 "$rule_tmp"
    if ! sudoers_rule_valid "$rule_tmp"; then
        rm -f "$rule_tmp"
        warn "The sudoers rule for the desktop launcher did not validate and was not installed: the Start Croom icon cannot start the service"
        return 0
    fi
    mv -f "$rule_tmp" "$sudoers_dir/croom"
    log "Desktop launcher installed: Start Croom"
}

# Main installation flow
main() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}  Croom installer v$CROOM_VERSION${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""

    check_root
    check_desktop_user
    check_platform
    if [[ "$ROOM_COMPUTER" == "pc" ]]; then
        main_pc
        return
    fi
    create_user
    install_virtual_mouse
    set_keyboard_layout
    set_pointer_parking
    set_screen_mode
    keep_journal
    create_directories
    install_dependencies
    install_croom
    create_config
    mark_first_run
    keep_good_config
    install_credentials
    install_zoom_credentials
    set_up_services
    print_completion
}

# Parse arguments and run only when executed, not when sourced by tests
run_installer() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --config)
                ROOM_CONFIG="$2"
                if [[ -z "$ROOM_CONFIG" || ! -f "$ROOM_CONFIG" ]]; then
                    error "Config file not found: ${ROOM_CONFIG:-<missing>}"
                fi
                shift 2
                ;;
            --credentials)
                CREDENTIALS_FILE="$2"
                if [[ -z "$CREDENTIALS_FILE" || ! -f "$CREDENTIALS_FILE" ]]; then
                    error "Credentials file not found: ${CREDENTIALS_FILE:-<missing>}"
                fi
                shift 2
                ;;
            --zoom-credentials)
                ZOOM_CREDENTIALS_FILE="$2"
                if [[ -z "$ZOOM_CREDENTIALS_FILE" || ! -f "$ZOOM_CREDENTIALS_FILE" ]]; then
                    error "Zoom credentials file not found: ${ZOOM_CREDENTIALS_FILE:-<missing>}"
                fi
                shift 2
                ;;
            --name)
                ROOM_NAME="${2:-}"
                if [[ -n "$(room_name_problem "$ROOM_NAME")" ]]; then
                    error "$(room_name_problem "$ROOM_NAME")"
                fi
                shift 2
                ;;
            --user)
                CROOM_USER="${2:-}"
                if [[ -z "$CROOM_USER" ]]; then
                    error "--user needs the name of the account the room runs as"
                fi
                shift 2
                ;;
            --enable-ui)
                ENABLE_UI="yes"
                shift
                ;;
            --no-service)
                NO_SERVICE="yes"
                shift
                ;;
            --help)
                if [[ "$FROM_PIPE" == "yes" ]]; then
                    echo "Usage: curl -fsSL <this script's address> | sudo bash -s -- [options]"
                else
                    # Run from the croom package, it is croom-setup that was typed (packaging/debian/croom-setup)
                    echo "Usage: ${CROOM_SETUP_COMMAND:-$0} [options]"
                fi
                echo ""
                echo "With no options, on a machine that has no room config yet, this sets up a single room that needs no file edited:"
                echo "named after the machine, with no dashboard and no calendar. After one reboot the TV says where to open the room"
                echo "page (docs/quick-start.md). On a room that is installed already it updates the software and keeps the config."
                echo ""
                echo "Options:"
                echo "  --name NAME     The room's name, for an install without --config (default: this machine's name)"
                echo "  --config FILE   Install a prepared room config as /etc/croom/config.yaml"
                echo "  --credentials FILE  Install a Google service account key as /etc/croom/google-service-account.json"
                echo "  --zoom-credentials FILE  Install Zoom Meeting SDK credentials as /etc/croom/zoom-credentials.json"
                echo "  --user NAME     The account the room runs as, when this is run as root without sudo (default: the user who ran sudo)"
                echo "  --enable-ui     Enable Touch UI service (a Raspberry Pi only)"
                echo "  --no-service    Install everything and create no systemd service: nothing starts the room, and the installer says how to"
                echo "  --help          Show this help"
                echo ""
                echo "Environment:"
                echo "  CROOM_REPO      pip source to install (default: the Croom repository on GitHub)"
                echo "  CROOM_UPDATE_SOURCE  an https:// git mirror the room installs and updates from (with CROOM_UPDATE_BRANCH,"
                echo "                  CROOM_UPDATE_HOLD, CROOM_UPDATE_DOOR_SIGN, CROOM_UPDATE_BROWSER_DOWNLOAD_HOST)"
                echo ""
                echo "A Raspberry Pi (Raspberry Pi OS 64-bit with the desktop) is installed onto the desktop it has. A PC (x86-64, Debian 13 or"
                echo "Ubuntu 24.04 LTS, installed without a desktop) is checked first, and nothing is changed on one the installer cannot"
                echo "set up; it then gets a desktop of its own for the TV: LightDM signs the room's user in to labwc at boot."
                echo ""
                echo "Every install also sets up the room Pi's virtual mouse for the table's touchpad (it needs python3-dev, gcc and libc6-dev, which the install adds):"
                echo "  a udev rule that gives /dev/uinput to the input group, the uinput module at boot, and the desktop user in the input group."
                echo "  To redo only that step on a device that is already installed: sudo bash -c 'source installer/install.sh && install_virtual_mouse'"
                echo ""
                echo "Checks to run afterwards, as the desktop user the service runs as:"
                echo "  $INSTALL_DIR/venv/bin/croom --check-calendar -c $CONFIG_DIR/config.yaml   the room's Google Calendar"
                echo "  $INSTALL_DIR/venv/bin/croom --check-zoom -c $CONFIG_DIR/config.yaml       the Zoom credentials"
                echo "  $INSTALL_DIR/venv/bin/croom --check-tv -c $CONFIG_DIR/config.yaml         the room's LG TV (with none set up, the LG TVs on the network)"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                ;;
        esac
    done
    if [[ "$NO_SERVICE" == "yes" && "${ENABLE_UI:-}" == "yes" ]]; then
        error "--enable-ui enables a systemd service, and --no-service creates none. Use one of the two."
    fi
    if [[ -n "$ROOM_NAME" && -n "$ROOM_CONFIG" ]]; then
        error "--name names the room in the config the installer writes; with --config the room's name is the file's own (room: name:). Use one of the two."
    fi
    main
}

# Run when executed (bash installer/install.sh) and when read from a pipe (curl ... | sudo bash: bash then names no source file, and
# without this case the whole script was read and nothing was run); not when sourced by the tests.
if [[ "$FROM_PIPE" == "yes" || "${BASH_SOURCE[0]}" == "${0}" ]]; then
    run_installer "$@"
fi
