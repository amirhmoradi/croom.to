#!/bin/bash
#
# Croom table screen (kiosk) installer for Raspberry Pi OS, and for a PC with Debian 13.
#
# Opens the room page full screen in Chromium's kiosk mode on a Raspberry Pi with a
# touch display: at every login, and from a "Room controls" icon on the desktop if
# the browser was ever closed. The page is opened with ?keyboard=1 so it shows its own
# on-screen keyboard, because the Pi's keyboard is hidden under a kiosk window.
#
# On a PC (x86-64, Debian 13 installed without a desktop) it first checks the machine,
# changing nothing on one it cannot set up, and then adds what Raspberry Pi OS has
# already: a bare desktop (LightDM signing the user in to labwc at boot) and Chromium.
# A Raspberry Pi's setup is the one it always was.
#
# It also installs the touch Pi's agent (tools/kiosk_agent), which checks in with the room's
# TV Pi so that Settings there can update and reboot this Pi: a root systemd service run
# from a root-owned copy of this checkout's commit in /opt/croom-kiosk/releases. The Pi
# waits to join until Allow is tapped in Settings > Software on the room page.
#
# Usage: sudo bash installer/install-kiosk.sh --url http://<room device>:8080/
#
# With the room's HTTPS address (--url https://<room device>:8443/) it also makes this table screen
# trust the room's own certificate authority: it fetches the authority's certificate from the room,
# prints its fingerprint to compare with Settings > Security on the room page (or stops unless it
# equals --fingerprint), keeps it in /etc/croom-kiosk and adds it to the desktop user's certificate
# database, where Chromium reads the authorities a user trusts. With an http:// address none of
# that happens: the setup is the one it always was.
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
KIOSK_BRANCH="${KIOSK_BRANCH:-main}"          # the branch the agent updates from (spec 2026-12-07 updates from a mirror)
AGENT_DIR="${AGENT_DIR:-/opt/croom-kiosk}"
AGENT_STATE="${AGENT_STATE:-/var/lib/croom-kiosk}"
AGENT_PYTHON="${AGENT_PYTHON:-/usr/bin/python3}"
UNIT_DIR="${UNIT_DIR:-/etc/systemd/system}"
RELEASE_OWNER="${RELEASE_OWNER:-root:root}"
AGENT_UNIT="croom-kiosk-agent.service"
# The room's own certificate authority, for an https:// room page (spec 2026-11-29 HTTPS on the room's pages, section 5.2)
KIOSK_FINGERPRINT="${KIOSK_FINGERPRINT:-}"    # --fingerprint: the authority's fingerprint as Settings > Security shows it
AUTHORITY_DIR="${AUTHORITY_DIR:-/etc/croom-kiosk}"
AUTHORITY_FILE="$AUTHORITY_DIR/room-authority.pem"
AUTHORITY_NAME="Croom room authority"         # its name in the desktop user's certificate database
# What tells a Raspberry Pi from a PC, which system a PC runs, and its desktop (the tests name their own files)
MODEL_FILE="${MODEL_FILE:-/proc/device-tree/model}"
OS_RELEASE_FILE="${OS_RELEASE_FILE:-/etc/os-release}"
SYSTEMD_RUN_DIR="${SYSTEMD_RUN_DIR:-/run/systemd/system}"
LIGHTDM_CONF_DIR="${LIGHTDM_CONF_DIR:-/etc/lightdm/lightdm.conf.d}"
DISPLAY_MANAGER_FILE="${DISPLAY_MANAGER_FILE:-/etc/X11/default-display-manager}"
DISPLAY_MANAGER_UNIT="${DISPLAY_MANAGER_UNIT:-/etc/systemd/system/display-manager.service}"
KIOSK_COMPUTER=""            # "pi" or "pc", set by check_computer
# What a PC needs that Raspberry Pi OS with the desktop has: the desktop (LightDM signs the user in to labwc; xserver-xorg is for
# LightDM's own sign-in screen, seen only if the desktop ends), Chromium with its sandbox helper and a font, and what the agent
# runs (git, python3). Installed without the packages apt only recommends, so this list is the whole of it.
PC_PACKAGES=(lightdm lightdm-gtk-greeter xserver-xorg labwc xwayland libgl1-mesa-dri chromium chromium-sandbox fonts-liberation curl git python3 ca-certificates)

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

# The packages of PC_PACKAGES that are not installed yet
missing_pc_packages() {
    local package
    for package in "${PC_PACKAGES[@]}"; do
        dpkg-query -W -f='${Status}' "$package" 2>/dev/null | grep -q "install ok installed" || echo "$package"
    done
}

# A PC is checked before anything is changed: the system it runs, that systemd runs it, that it has no desktop of its own, and
# that the packages it lacks can be installed. Ubuntu is refused: its Chromium is a snap, which this setup was not made for.
check_pc() {
    local manager output
    local -a missing
    ID="" VERSION_CODENAME="" PRETTY_NAME=""
    # shellcheck disable=SC1090
    [[ -f "$OS_RELEASE_FILE" ]] && . "$OS_RELEASE_FILE"
    if [[ "$ID:$VERSION_CODENAME" != "debian:trixie" ]]; then
        error "On a PC, the table screen is set up on Debian 13 (trixie), 64-bit. This is ${PRETTY_NAME:-a system that does not say what it is} (on Ubuntu, Chromium is a snap, which this setup was not made for). Nothing was changed."
    fi
    if [[ ! -d "$SYSTEMD_RUN_DIR" ]]; then
        error "systemd is not running this system (a container, or WSL without systemd): the table screen's agent is started by systemd. Nothing was changed."
    fi
    manager=$(display_manager)
    if [[ -n "$manager" && "$manager" != "lightdm" ]]; then
        error "This PC already starts a desktop of its own ($manager). The table screen signs its user in to a bare desktop (LightDM and labwc) and does not replace another one: install Debian without a desktop environment, or remove $manager, then run this again. Nothing was changed."
    fi
    [[ -n "$SKIP_PACKAGES" ]] && return 0
    mapfile -t missing < <(missing_pc_packages)
    [[ ${#missing[@]} -gt 0 ]] || return 0
    log "Checking that this system's packages can be installed..."
    if ! output=$(apt-get update 2>&1); then
        echo "$output" | tail -n 5
        error "apt-get update failed (its last lines are above): this PC cannot read its package sources now. Nothing was changed."
    fi
    if ! output=$(apt-get install --simulate --no-install-recommends "${missing[@]}" 2>&1); then
        echo "$output" | tail -n 8
        error "Some of the packages the table screen needs cannot be installed here. Nothing was changed."
    fi
}

# Which kind of computer this is: a Raspberry Pi (the device tree's model says so; any other ARM board goes its way, as before)
# or a PC (x86-64), which is checked here, before anything is changed.
check_computer() {
    local model=""
    [[ -f "$MODEL_FILE" ]] && model=$(tr -d '\0' < "$MODEL_FILE")
    if [[ "$model" != *"Raspberry Pi"* && "$(uname -m)" == "x86_64" ]]; then
        KIOSK_COMPUTER="pc"
        log "This is a PC (x86-64): checking it before anything is changed..."
        check_pc
    else
        KIOSK_COMPUTER="pi"
    fi
}

# The room page address with the keyboard flag, whether or not it already has a query.
page_url() {
    if [[ "$KIOSK_URL" == *\?* ]]; then echo "${KIOSK_URL}&keyboard=1"; else echo "${KIOSK_URL}?keyboard=1"; fi
}

install_packages() {
    [[ -n "$SKIP_PACKAGES" ]] && return 0
    if [[ "$KIOSK_COMPUTER" == "pc" ]]; then
        install_pc_packages
        return 0
    fi
    if ! command -v chromium >/dev/null 2>&1 && ! command -v chromium-browser >/dev/null 2>&1; then
        log "Installing Chromium..."
        apt-get update -qq
        apt-get install -y -qq chromium curl
    fi
    command -v curl >/dev/null 2>&1 || apt-get install -y -qq curl
}

# A PC's packages: the desktop, Chromium, and what the agent runs. Only those it lacks, so that an update of the table screen
# (which runs this setup again) asks nothing of apt once they are there.
install_pc_packages() {
    local -a missing
    mapfile -t missing < <(missing_pc_packages)
    [[ ${#missing[@]} -gt 0 ]] || return 0
    log "Installing the desktop and Chromium..."
    DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "${missing[@]}"
}

# A PC's desktop: LightDM signs the user in at boot, straight into labwc (the desktop Raspberry Pi OS gives a Pi), whose
# autostart opens the kiosk (write_autostart).
set_up_pc_desktop() {
    [[ "$KIOSK_COMPUTER" == "pc" ]] || return 0
    mkdir -p "$LIGHTDM_CONF_DIR"
    cat > "$LIGHTDM_CONF_DIR/50-croom-kiosk.conf" << AUTOLOGIN
# Croom table screen: the user is signed in at boot into labwc, which opens the room page full screen
[Seat:*]
autologin-user=$KIOSK_USER
autologin-user-timeout=0
autologin-session=labwc
user-session=labwc
AUTOLOGIN
    chmod 644 "$LIGHTDM_CONF_DIR/50-croom-kiosk.conf"
    systemctl set-default graphical.target >/dev/null || warn "Could not make the desktop this PC's default at boot: sudo systemctl set-default graphical.target"
    log "LightDM signs $KIOSK_USER in to labwc at boot"
}

# Whether the room page's address is an HTTPS one.
over_https() {
    [[ "$KIOSK_URL" == https://* ]]
}

# Fetch the room's authority from the room and keep it as AUTHORITY_FILE. The first fetch is trust on first use: the certificate
# is taken as the room hands it over, its fingerprint is printed to compare with the one the room's own screens show, and with
# --fingerprint it is refused unless it is that one. Then the room's own certificate must check against it for the address
# given, or nothing is kept.
fetch_authority() {
    local fingerprint
    install -d -m 755 "$AUTHORITY_DIR"
    fingerprint=$(python3 - "$KIOSK_URL" "$AUTHORITY_FILE.new" "$KIOSK_FINGERPRINT" << 'FETCH_AUTHORITY'
import hashlib, re, ssl, sys, urllib.parse, urllib.request

url, target, wanted = sys.argv[1:4]
origin = "{0.scheme}://{0.netloc}".format(urllib.parse.urlsplit(url))


def stop(words):
    print(words, file=sys.stderr)
    sys.exit(1)


unchecked = ssl.create_default_context()
unchecked.check_hostname = False
unchecked.verify_mode = ssl.CERT_NONE      # the authority is not known yet: this fetch is the moment it becomes known
try:
    with urllib.request.urlopen(origin + "/api/https/authority.pem", timeout=15, context=unchecked) as answer:
        pem = answer.read(65536).decode("ascii")
except (OSError, ValueError) as e:
    stop(f"The room did not give its certificate authority at {origin}/api/https/authority.pem: {e}")
if len(re.findall("-----BEGIN CERTIFICATE-----", pem)) != 1:
    stop(f"What {origin}/api/https/authority.pem answered is not one certificate")
try:
    fingerprint = hashlib.sha256(ssl.PEM_cert_to_DER_cert(pem.strip())).hexdigest().upper()
except ValueError as e:
    stop(f"What {origin}/api/https/authority.pem answered is not a certificate: {e}")
shown = " ".join(fingerprint[i:i + 4] for i in range(0, 64, 4))
if wanted and re.sub(r"[^0-9A-Fa-f]", "", wanted).upper() != fingerprint:
    stop(f"The room's authority has the fingerprint {shown}, which is not the one given with --fingerprint. Nothing was kept.")
with open(target, "w", encoding="ascii") as out:
    out.write(pem)
try:
    checked = ssl.create_default_context(cafile=target)
    with urllib.request.urlopen(origin + "/api/status", timeout=15, context=checked) as answer:
        answer.read(1)
except (OSError, ValueError) as e:
    stop(f"The room's certificate does not check against its own authority for {origin}: {e}. Use an address the certificate "
         "names (Settings > Security on the room page lists them). Nothing was kept.")
print(shown)
FETCH_AUTHORITY
    ) || { rm -f "$AUTHORITY_FILE.new"; error "The room's certificate authority could not be learnt from $KIOSK_URL (see above)"; }
    chmod 644 "$AUTHORITY_FILE.new"
    mv -f "$AUTHORITY_FILE.new" "$AUTHORITY_FILE"
    log "The room's certificate authority is kept in $AUTHORITY_FILE"
    if [[ -n "$KIOSK_FINGERPRINT" ]]; then
        log "Its fingerprint is the one given with --fingerprint: $fingerprint"
    else
        warn "Its fingerprint: $fingerprint"
        warn "Compare it with the one the room itself shows (Options > Settings > Security on the room page, or the TV on a room's"
        warn "first run). If they differ, someone was between this screen and the room: run this again with --fingerprint."
    fi
}

# Put the room's authority into the desktop user's certificate database (~/.pki/nssdb), where Chromium on Linux reads the
# authorities a user trusts, in place of any this setup put there before.
trust_in_browser() {
    local home database
    home=$(kiosk_home)
    database="$home/.pki/nssdb"
    command -v certutil >/dev/null 2>&1 || error "certutil is missing (the package libnss3-tools): the browser cannot be made to trust the room's authority"
    mkdir -p "$database"
    [[ -f "$database/cert9.db" ]] || certutil -d "sql:$database" -N --empty-password
    certutil -d "sql:$database" -D -n "$AUTHORITY_NAME" >/dev/null 2>&1 || true
    certutil -d "sql:$database" -A -t "C,," -n "$AUTHORITY_NAME" -i "$AUTHORITY_FILE"
    chown -R "$KIOSK_USER": "$home/.pki" 2>/dev/null || true
    log "Chromium, as $KIOSK_USER, now trusts the room's certificate authority"
}

# An HTTPS room page: this table screen comes to trust the room's own authority. Run by the agent from a new release, it keeps
# the authority it has and never fetches one: only a person at this screen decides whom it trusts.
trust_room() {
    over_https || return 0
    if [[ -z "$SKIP_PACKAGES" ]] && ! command -v certutil >/dev/null 2>&1; then
        log "Installing certutil (libnss3-tools)..."
        apt-get install -y -qq libnss3-tools
    fi
    if [[ -n "$KIOSK_FROM_AGENT" ]]; then
        [[ -s "$AUTHORITY_FILE" ]] || error "This table screen has no certificate authority for the room in $AUTHORITY_FILE: run installer/install-kiosk.sh again by hand with the room's address"
    else
        fetch_authority
    fi
    trust_in_browser
}

# The command both the login autostart and the desktop icon run.
write_kiosk_command() {
    local url wait_for="curl -fs --max-time 2"
    url=$(page_url)
    # An HTTPS room page is waited for with the room's own authority: the browser opens once the room answers and its
    # certificate checks (a table Pi whose clock is not set yet waits here, for up to two minutes, before any certificate warning)
    if over_https; then wait_for="curl -fs --max-time 2 --cacert $AUTHORITY_FILE"; fi
    mkdir -p "$BIN_DIR"
    cat > "$BIN_DIR/croom-kiosk" << KIOSK_COMMAND
#!/bin/bash
# Croom room controls: the room page full screen in kiosk mode (written by install-kiosk.sh).
URL="$url"
# Already open: nothing to do.
if pgrep -f "chromium.*--kiosk" >/dev/null 2>&1; then exit 0; fi
# Wait for the room device to answer, so the browser never opens on an error page after a boot.
for _ in \$(seq 1 60); do
    $wait_for "\$URL" >/dev/null 2>&1 && break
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
    # A user who has never signed in to a desktop (a PC installed without one) has no ~/.config yet. Made here by root it would be
    # root's, and Chromium, which keeps its profile under it, would not start: it is made the user's own.
    if [[ ! -d "$home/.config" ]]; then
        mkdir -p "$home/.config"
        chown "$KIOSK_USER:" "$home/.config" 2>/dev/null || true
    fi
    mkdir -p "$(dirname "$autostart")"
    touch "$autostart"
    grep -qxF "$line" "$autostart" || echo "$line" >> "$autostart"
    chown -R "$KIOSK_USER:$KIOSK_USER" "$home/.config/labwc" 2>/dev/null || true
    log "Autostart entry in place: $autostart"
}

# A "Room controls" icon on the desktop reopens the kiosk if it was closed.
write_desktop_icon() {
    [[ "$KIOSK_COMPUTER" == "pc" ]] && return 0      # a bare labwc has no desktop icons: the kiosk opens at login, and after a reboot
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
# Where the agent updates from (spec 2026-12-07 updates from a mirror, 3.3 and 3.6): an https:// address with no user or password,
# query or fragment, and a branch name. Whoever could choose them would choose what root runs on this Pi.
check_update_source() {
    local url="$KIOSK_REPO_URL" branch="$KIOSK_BRANCH"
    if [[ ${#url} -gt 300 || ! "$url" =~ ^https://[^/@?#[:space:]]+(/[^?#[:space:]]*)?$ ]]; then
        error "KIOSK_REPO_URL must be an https:// address with no user, password, query or fragment: $url"
    fi
    if [[ ! "$branch" =~ ^[A-Za-z0-9_][A-Za-z0-9._/-]{0,99}$ || "$branch" == *..* || "$branch" == *//* || "$branch" == */.* \
          || "$branch" == */ || "$branch" == *.lock || "$branch" == *. ]]; then
        error "KIOSK_BRANCH must be a branch name: $branch"
    fi
}

write_agent_config() {
    install -d -m 700 "$AGENT_STATE"
    local authority=""
    if over_https; then authority="$AUTHORITY_FILE"; fi     # the agent checks in with the room's own authority and no other
    python3 - "$AGENT_STATE/config.json" "$KIOSK_URL" "$KIOSK_USER" "$authority" "$KIOSK_BRANCH" << 'AGENT_CONFIG'
import json, os, sys
path, url, user, authority, branch = sys.argv[1:6]
config = {"url": url, "user": user}
if authority:
    config["authority"] = authority
if branch and branch != "main":
    config["branch"] = branch
fd = os.open(path + ".new", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    json.dump(config, f)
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
    check_update_source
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
    if [[ "$KIOSK_COMPUTER" == "pc" ]]; then
        echo "Reboot this PC (sudo reboot): $KIOSK_USER is then signed in by itself to a bare desktop (labwc), and the room page"
        echo "opens full screen. If the browser is ever closed, a reboot opens it again."
    else
        echo "It opens full screen at every login; the Room controls icon on the desktop reopens it."
        echo "Open it now:  sudo -u $KIOSK_USER $BIN_DIR/croom-kiosk &"
    fi
    echo "To change the address later, run this installer again with the new --url."
    if [[ -z "$SKIP_AGENT" && -z "$KIOSK_FROM_AGENT" ]]; then
        echo "This $([[ "$KIOSK_COMPUTER" == "pc" ]] && echo PC || echo Pi) now asks to join the room: on the room page open Options > Settings > Software and tap Allow"
        echo "under Devices waiting to join. From then on Settings updates and reboots it."
    fi
    echo ""
}

main() {
    check_root
    check_user
    check_computer
    install_packages
    trust_room
    write_kiosk_command
    write_autostart
    write_desktop_icon
    set_up_pc_desktop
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
            --fingerprint)
                KIOSK_FINGERPRINT="${2:-}"
                [[ -n "$KIOSK_FINGERPRINT" ]] || error "--fingerprint needs the fingerprint of the room's authority, as Settings > Security on the room page shows it"
                shift 2
                ;;
            --help)
                echo "Usage: sudo bash $0 --url http://<room device>:8080/"
                echo ""
                echo "Sets up this Raspberry Pi as the room's table screen: the room page opens full"
                echo "screen in Chromium's kiosk mode at every login, with its own on-screen keyboard,"
                echo "and a Room controls icon on the desktop reopens it if it is closed."
                echo ""
                echo "A PC (x86-64, Debian 13 installed without a desktop) is checked first, and nothing is"
                echo "changed on one this cannot set up; it then gets a bare desktop (LightDM signs the user"
                echo "in to labwc at boot) and Chromium, and the room page opens after a reboot."
                echo ""
                echo "Options:"
                echo "  --url ADDRESS   The room page, http://<room device address>:8080/ (required)"
                echo "                  With the room's HTTPS address (https://<room device address>:8443/) this screen"
                echo "                  is also made to trust the room's own certificate authority, fetched from the room."
                echo "  --fingerprint F The authority's fingerprint, as Settings > Security on the room page shows it:"
                echo "                  the setup stops unless the room's authority is that one. Without it the"
                echo "                  fingerprint is printed, for you to compare."
                echo ""
                echo "Environment:"
                echo "  KIOSK_REPO_URL  Where the agent's updates come from (default GitHub): an https:// address"
                echo "  KIOSK_BRANCH    Its branch (default main)"
                exit 0
                ;;
            *)
                error "Unknown option: $1 (see --help)"
                ;;
        esac
    done
    [[ -n "$KIOSK_URL" ]] || error "Say which room page to show: --url http://<room device>:8080/"
    [[ -z "$KIOSK_FINGERPRINT" ]] || over_https || error "--fingerprint goes with the room's HTTPS address (--url https://<room device>:8443/)"
    main
}

if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    run_installer "$@"
fi
