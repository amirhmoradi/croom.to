#!/bin/bash
#
# Croom table screen (kiosk) installer for Raspberry Pi OS.
#
# Opens the room page full screen in Chromium's kiosk mode on a Raspberry Pi with a
# touch display: at every login, and from a "Room controls" icon on the desktop if
# the browser was ever closed. The page is opened with ?keyboard=1 so it shows its own
# on-screen keyboard, because the Pi's keyboard is hidden under a kiosk window.
#
# It also installs the touch Pi's agent (tools/kiosk_agent), which checks in with the room's
# TV Pi so that Settings there can update and reboot this Pi: a root systemd service run
# from a root-owned copy of this checkout's commit in /opt/croom-kiosk/releases. The Pi
# waits to join until Allow is tapped in Settings > Software on the room page.
#
# Usage: sudo bash installer/install-kiosk.sh --url http://<room device>:8080/
#
set -e

KIOSK_URL="${KIOSK_URL:-}"
KIOSK_USER="${KIOSK_USER:-${SUDO_USER:-}}"
BIN_DIR="${BIN_DIR:-/usr/local/bin}"
SKIP_PACKAGES="${SKIP_PACKAGES:-}"
SKIP_RASPI_CONFIG="${SKIP_RASPI_CONFIG:-}"
# The agent (room settings spec 2026-10-29, section 7)
SKIP_AGENT="${SKIP_AGENT:-}"
KIOSK_FROM_AGENT="${KIOSK_FROM_AGENT:-}"      # set by the agent when it runs this from a new release: the agent stays as it is
KIOSK_SOURCE="${KIOSK_SOURCE:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
KIOSK_REPO_URL="${KIOSK_REPO_URL:-https://github.com/amirhmoradi/croom.to.git}"
AGENT_DIR="${AGENT_DIR:-/opt/croom-kiosk}"
AGENT_STATE="${AGENT_STATE:-/var/lib/croom-kiosk}"
AGENT_PYTHON="${AGENT_PYTHON:-/usr/bin/python3}"
UNIT_DIR="${UNIT_DIR:-/etc/systemd/system}"
RELEASE_OWNER="${RELEASE_OWNER:-root:root}"
AGENT_UNIT="croom-kiosk-agent.service"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log() { echo -e "${GREEN}[kiosk]${NC} $1"; }
warn() { echo -e "${YELLOW}[kiosk]${NC} $1"; }
error() { echo -e "${RED}[kiosk]${NC} $1" >&2; exit 1; }

kiosk_home() {
    if [[ -n "${KIOSK_HOME:-}" ]]; then echo "$KIOSK_HOME"; else getent passwd "$KIOSK_USER" | cut -d: -f6; fi
}

check_root() {
    [[ $EUID -eq 0 ]] || error "Run with sudo: sudo bash $0 --url http://<room device>:8080/"
}

check_user() {
    if [[ -z "$KIOSK_USER" || "$KIOSK_USER" == "root" ]]; then
        error "Run with sudo from the desktop user's login, so the kiosk starts in that desktop"
    fi
    id "$KIOSK_USER" >/dev/null 2>&1 || error "User not found: $KIOSK_USER"
}

# The room page address with the keyboard flag, whether or not it already has a query.
page_url() {
    if [[ "$KIOSK_URL" == *\?* ]]; then echo "${KIOSK_URL}&keyboard=1"; else echo "${KIOSK_URL}?keyboard=1"; fi
}

install_packages() {
    [[ -n "$SKIP_PACKAGES" ]] && return 0
    if ! command -v chromium >/dev/null 2>&1 && ! command -v chromium-browser >/dev/null 2>&1; then
        log "Installing Chromium..."
        apt-get update -qq
        apt-get install -y -qq chromium curl
    fi
    command -v curl >/dev/null 2>&1 || apt-get install -y -qq curl
}

# The command both the login autostart and the desktop icon run.
write_kiosk_command() {
    local url
    url=$(page_url)
    mkdir -p "$BIN_DIR"
    cat > "$BIN_DIR/croom-kiosk" << KIOSK_COMMAND
#!/bin/bash
# Croom room controls: the room page full screen in kiosk mode (written by install-kiosk.sh).
URL="$url"
# Already open: nothing to do.
if pgrep -f "chromium.*--kiosk" >/dev/null 2>&1; then exit 0; fi
# Wait for the room device to answer, so the browser never opens on an error page after a boot.
for _ in \$(seq 1 60); do
    curl -fs --max-time 2 "\$URL" >/dev/null 2>&1 && break
    sleep 2
done
BROWSER=\$(command -v chromium || command -v chromium-browser)
# 1.5x scale: the 1920x1200 touch panel lays the page out at 1280x800, buttons about 11 mm tall.
exec "\$BROWSER" --kiosk --force-device-scale-factor=1.5 --noerrdialogs --disable-infobars --disable-session-crashed-bubble \\
    --hide-crash-restore-bubble --check-for-update-interval=31536000 --password-store=basic \\
    --overscroll-history-navigation=0 --disable-pinch "\$URL"
KIOSK_COMMAND
    chmod 755 "$BIN_DIR/croom-kiosk"
    log "Kiosk command written: $BIN_DIR/croom-kiosk ($url)"
}

# Start the kiosk at every login of the desktop session (labwc, the current Raspberry Pi OS).
write_autostart() {
    local home autostart line
    home=$(kiosk_home)
    autostart="$home/.config/labwc/autostart"
    line="$BIN_DIR/croom-kiosk &"
    mkdir -p "$(dirname "$autostart")"
    touch "$autostart"
    grep -qxF "$line" "$autostart" || echo "$line" >> "$autostart"
    chown -R "$KIOSK_USER:$KIOSK_USER" "$home/.config/labwc" 2>/dev/null || true
    log "Autostart entry in place: $autostart"
}

# A "Room controls" icon on the desktop reopens the kiosk if it was closed.
write_desktop_icon() {
    local home icon_dir entry
    home=$(kiosk_home)
    icon_dir="$home/.local/share/icons"
    entry="$home/Desktop/room-controls.desktop"
    mkdir -p "$icon_dir" "$home/Desktop"
    cat > "$icon_dir/croom.svg" << 'ICON_SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#001636"/><stop offset="1" stop-color="#16244F"/></linearGradient></defs>
  <rect width="256" height="256" rx="56" fill="url(#g)"/>
  <g transform="translate(44 34) scale(0.35)">
    <path fill="#ffffff" d="M460,185 L460,170 A120,120 0 0 0 340,50 L140,50 A120,120 0 0 0 20,170 L20,370 A120,120 0 0 0 140,490 L340,490 A120,120 0 0 0 460,370 L460,355 L372,355 L372,370 A32,32 0 0 1 340,402 L140,402 A32,32 0 0 1 108,370 L108,170 A32,32 0 0 1 140,138 L340,138 A32,32 0 0 1 372,170 L372,185 Z"/>
    <circle fill="#1FA971" cx="416" cy="270" r="46"/>
  </g>
</svg>
ICON_SVG
    cat > "$entry" << DESKTOP_ENTRY
[Desktop Entry]
Type=Application
Name=Room controls
Comment=Open the Croom room page full screen
Exec=$BIN_DIR/croom-kiosk
Icon=$icon_dir/croom.svg
Terminal=false
Categories=Utility;
DESKTOP_ENTRY
    chmod 755 "$entry"
    chown "$KIOSK_USER:$KIOSK_USER" "$entry" "$icon_dir/croom.svg" 2>/dev/null || true
    log "Desktop icon in place: Room controls"
}

disable_blanking() {
    [[ -n "$SKIP_RASPI_CONFIG" ]] && return 0
    if command -v raspi-config >/dev/null 2>&1; then
        raspi-config nonint do_blanking 1 || warn "Could not turn off screen blanking; do it in Raspberry Pi Configuration"
        log "Screen blanking turned off"
    fi
}

# Raspberry Pi's screen settings write the touch panel into labwc's rc.xml with mouseEmulation="yes": the browser then gets a
# mouse, and a finger's drag selects text instead of scrolling. Touches go to the browser as touches; labwc reloads its
# settings on a hangup, so the kiosk need not restart.
# ponytail: only the desktop user's rc.xml; a Pi touch display listed in /etc/xdg/labwc/rc.xml would need an entry of its own here.
touch_as_touch() {
    local rc
    rc="$(kiosk_home)/.config/labwc/rc.xml"
    [[ -f "$rc" ]] && grep -q 'mouseEmulation="yes"' "$rc" || return 0
    sed -i 's/mouseEmulation="yes"/mouseEmulation="no"/g' "$rc"
    pkill -HUP -u "$KIOSK_USER" -x labwc 2>/dev/null || true
    log "Touches reach the browser as touches, so a drag scrolls: $rc"
}

# --- The touch Pi's agent ---------------------------------------------------------------

# git on this checkout, which belongs to the desktop user while this runs as root.
source_git() {
    git -c safe.directory="$KIOSK_SOURCE" -c safe.directory="$KIOSK_SOURCE/.git" -C "$KIOSK_SOURCE" "$@"
}

# releases/<commit>: the commit's files, root's and read-only to the others, VERSION written last,
# then renamed into place (a folder without VERSION is unfinished, and the agent removes it).
build_agent_release() {
    local commit="$1" release partial tarball
    release="$AGENT_DIR/releases/$commit"
    if [[ -f "$release/VERSION" && "$(cat "$release/VERSION")" == "$commit" ]]; then
        chown -R "$RELEASE_OWNER" "$release"
        chmod -R go-w,a+rX "$release"
        return 0
    fi
    partial="$AGENT_DIR/releases/.partial-$commit"
    tarball="$AGENT_DIR/.$commit.tar"
    rm -rf "$partial"
    mkdir -p "$partial"
    source_git archive --format=tar -o "$tarball" "$commit"
    tar -xf "$tarball" -C "$partial" --no-same-owner --no-same-permissions
    rm -f "$tarball"
    echo "$commit" > "$partial/VERSION"
    chown -R "$RELEASE_OWNER" "$partial"
    chmod -R go-w,a+rX "$partial"
    sync
    rm -rf "$release"
    mv "$partial" "$release"
}

# A link in AGENT_DIR pointed at releases/<commit> in one step.
point_agent_link() {
    local name="$1" commit="$2"
    ln -sfn "releases/$commit" "$AGENT_DIR/.$name-new"
    mv -Tf "$AGENT_DIR/.$name-new" "$AGENT_DIR/$name"
}

# What the agent needs to know: the room page, and the desktop user the kiosk setup is for.
write_agent_config() {
    install -d -m 700 "$AGENT_STATE"
    python3 - "$AGENT_STATE/config.json" "$KIOSK_URL" "$KIOSK_USER" << 'AGENT_CONFIG'
import json, os, sys
path, url, user = sys.argv[1:4]
fd = os.open(path + ".new", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    json.dump({"url": url, "user": user}, f)
os.replace(path + ".new", path)
AGENT_CONFIG
}

# The agent's unit runs it from the good release (the last one that checked in), as root.
write_agent_unit() {
    mkdir -p "$UNIT_DIR"
    cat > "$UNIT_DIR/$AGENT_UNIT" << AGENT_UNIT_FILE
[Unit]
Description=Croom table screen agent: checks in with the room's TV Pi for updates and reboots
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=$AGENT_PYTHON $AGENT_DIR/good/tools/kiosk_agent/croom_kiosk_agent.py --base $AGENT_DIR --state $AGENT_STATE
Restart=always
RestartSec=5
UMask=0022

[Install]
WantedBy=multi-user.target
AGENT_UNIT_FILE
    chmod 644 "$UNIT_DIR/$AGENT_UNIT"
}

install_agent() {
    [[ -n "$SKIP_AGENT" ]] && return 0
    if [[ -n "$KIOSK_FROM_AGENT" ]]; then
        # Run by the agent from a new release: its unit is brought up to date, and the agent is not restarted (it reboots next)
        write_agent_unit
        systemctl daemon-reload || warn "systemctl daemon-reload failed"
        systemctl enable "$AGENT_UNIT" >/dev/null 2>&1 || warn "Could not enable $AGENT_UNIT"
        return 0
    fi
    if [[ -z "$SKIP_PACKAGES" ]] && ! command -v git >/dev/null 2>&1; then
        apt-get install -y -qq git
    fi
    local commit
    commit=$(source_git rev-parse HEAD 2>/dev/null) || error "Run this from a clone of the repository (git clone https://github.com/amirhmoradi/croom.to.git)"
    [[ "$commit" =~ ^[0-9a-f]{40}$ ]] || error "Could not tell which version this clone is: $commit"
    log "Installing the touch Pi agent (version ${commit:0:7})..."
    install -d -m 755 "$AGENT_DIR" "$AGENT_DIR/releases"
    chown "$RELEASE_OWNER" "$AGENT_DIR" "$AGENT_DIR/releases"
    if [[ ! -d "$AGENT_DIR/repo.git" ]]; then
        git -c safe.directory="$KIOSK_SOURCE" -c safe.directory="$KIOSK_SOURCE/.git" clone --quiet --bare "$KIOSK_SOURCE" "$AGENT_DIR/repo.git"
    fi
    git -C "$AGENT_DIR/repo.git" remote set-url origin "$KIOSK_REPO_URL"
    chown -R "$RELEASE_OWNER" "$AGENT_DIR/repo.git"
    build_agent_release "$commit"
    point_agent_link current "$commit"
    point_agent_link good "$commit"
    write_agent_config
    rm -f "$AGENT_STATE/update.json" "$AGENT_STATE/trial-ok"   # this run is the version now: no update of before is under way
    write_agent_unit
    systemctl daemon-reload
    systemctl enable "$AGENT_UNIT" >/dev/null 2>&1
    systemctl restart "$AGENT_UNIT"
    log "Agent running: open Settings > Software on the room page and tap Allow under Devices waiting to join"
}

print_completion() {
    echo ""
    echo -e "${GREEN}Croom table screen set up.${NC}"
    echo "Room page: $(page_url)"
    echo "It opens full screen at every login; the Room controls icon on the desktop reopens it."
    echo "Open it now:  sudo -u $KIOSK_USER $BIN_DIR/croom-kiosk &"
    echo "To change the address later, run this installer again with the new --url."
    if [[ -z "$SKIP_AGENT" && -z "$KIOSK_FROM_AGENT" ]]; then
        echo "This Pi now asks to join the room: on the room page open Options > Settings > Software and tap Allow"
        echo "under Devices waiting to join. From then on Settings updates and reboots it."
    fi
    echo ""
}

main() {
    check_root
    check_user
    install_packages
    write_kiosk_command
    write_autostart
    write_desktop_icon
    disable_blanking
    touch_as_touch
    install_agent
    print_completion
}

run_installer() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --url)
                KIOSK_URL="${2:-}"
                [[ -n "$KIOSK_URL" ]] || error "--url needs the room page address, for example --url http://croom-room-3.local:8080/"
                shift 2
                ;;
            --help)
                echo "Usage: sudo bash $0 --url http://<room device>:8080/"
                echo ""
                echo "Sets up this Raspberry Pi as the room's table screen: the room page opens full"
                echo "screen in Chromium's kiosk mode at every login, with its own on-screen keyboard,"
                echo "and a Room controls icon on the desktop reopens it if it is closed."
                echo ""
                echo "Options:"
                echo "  --url ADDRESS   The room page, http://<room device address>:8080/ (required)"
                exit 0
                ;;
            *)
                error "Unknown option: $1 (see --help)"
                ;;
        esac
    done
    [[ -n "$KIOSK_URL" ]] || error "Say which room page to show: --url http://<room device>:8080/"
    main
}

if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    run_installer "$@"
fi
