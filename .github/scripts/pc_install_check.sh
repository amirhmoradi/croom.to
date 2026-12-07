#!/bin/bash
#
# Install a room computer (or a table screen) on a PC, in a container, and check what the installer left.
#
#   pc_install_check.sh [room|kiosk|quick|package] [REPORT_DIR]
#
# Run it INSIDE a disposable container of a system a PC may run, as root, with the checkout mounted read-only at /src:
#
#   docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh
#   docker run --rm -v "$PWD":/src:ro -v "$PWD/report":/report ubuntu:24.04 bash /src/.github/scripts/pc_install_check.sh room /report
#   docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh kiosk
#   docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh quick
#   docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh package
#
# Never run it on a machine you keep: it runs installer/install.sh (or, for kiosk, installer/install-kiosk.sh) for real: packages,
# a user's groups, files under /etc.
#
# What it proves: the installer refuses a system it cannot set up before it changes anything; on a supported one the packages
# resolve and install, the room software installs from this checkout on the system's own Python, the files and units land where
# the system reads them and the units pass systemd-analyze verify, the agent's commands run, and the meeting browser starts. With
# labwc run headless (no screen, no GPU) it also starts the desktop and the agent as croom.service would, and waits for the room
# page to answer and for the TV's browser to open in kiosk mode on Xwayland.
#
# What it cannot prove: a container has no systemd as its first process (systemctl, udevadm and modprobe are stand-ins that only
# write down what they were asked), no screen, GPU, camera, microphone, speaker or /dev/uinput. LightDM signing the user in at boot,
# the picture on a real TV, sound, a real meeting and the virtual mouse are all still to be seen on a real PC.
#
# kiosk does the same for the table screen (Debian 13 only: on Ubuntu it checks that the setup is refused), up to Chromium opening
# the room page in kiosk mode on the headless desktop.
#
# quick is the quick start (docs/quick-start.md): the installer read from a pipe, as the one-line command reads it, with no config.
# It checks the config the installer writes for a single room (no dashboard, no calendar), that the room starts with it and says
# nothing in its log about a dashboard or a calendar it does not have, that the TV page says where the room page is and the room page
# shows Get started with where each thing stands, that the room's .local name is given once Avahi answers for it, that hiding the
# list ends the first run for good, and that a second run of the installer keeps the room as it is.
#
# package is the croom package (packaging/, spec 2026-11-29-system-package-design.md): the installer as a .deb. It is built from the
# checkout here, or given as PACKAGE (a path in the container: the very file a release would carry). On Debian 13 and Ubuntu 24.04
# it lives the package's whole life: apt installs it with its dependencies, which starts nothing and makes no room; croom-setup
# installs a single room, which starts; a newer package installed over it leaves the running room exactly as it was; apt remove
# takes the services and the software and keeps the settings; croom-setup brings the same room back; apt purge leaves nothing. On
# another release of the system (Debian 12) the package installs and croom-setup refuses the PC, as the installer does. On a
# processor that is not x86-64 (an arm64 container is Debian, not a Raspberry Pi with Raspberry Pi OS) the package is installed,
# read and purged, and croom-setup is asked for its help only: a Raspberry Pi's steps are not run in a container.
#
# With a folder as its argument it writes junit.xml there (one test case per check, for .github/scripts/name_failures.py) and the
# logs; with CHECK_SCREENSHOT=1 as well, tv.png: what the headless desktop shows (it installs grim for that).

set -u

MODE=room
if [[ "${1:-}" == "room" || "${1:-}" == "kiosk" || "${1:-}" == "quick" || "${1:-}" == "package" ]]; then
    MODE="$1"
    shift
fi
REPORT_DIR="${1:-}"
ROOM_USER=room
STUB_DIR=/opt/croom-check/stubs
STUB_LOG=/opt/croom-check/commands.log
SOURCE=/opt/croom-check/source
INSTALL_LOG=/opt/croom-check/install.log
CASES=()        # "name<TAB>ok|failed<TAB>message"
FAILED=0

say() { printf '\n=== %s\n' "$1"; }

# check NAME COMMAND...: run it, keep its output, and write the case down
check() {
    local name="$1" output code
    shift
    output=$("$@" 2>&1)
    code=$?
    if [[ $code -eq 0 ]]; then
        printf 'ok      %s\n' "$name"
        CASES+=("$name"$'\t'"ok"$'\t')
    else
        printf 'FAILED  %s\n' "$name"
        printf '%s\n' "$output" | tail -n 25 | sed 's/^/        /'
        CASES+=("$name"$'\t'"failed"$'\t'"$(printf '%s' "$output" | tail -n 25)")
        FAILED=$((FAILED + 1))
    fi
}

xml() { sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' -e 's/"/\&quot;/g' | tr -d '\000-\010\013\014\016-\037'; }

write_report() {
    [[ -n "$REPORT_DIR" ]] || return 0
    local case name state message
    {
        echo '<?xml version="1.0" encoding="utf-8"?>'
        echo "<testsuite name=\"pc-install\" tests=\"${#CASES[@]}\" failures=\"$FAILED\">"
        for case in "${CASES[@]}"; do
            IFS=$'\t' read -r -d '' name state message <<< "$case" || true
            printf '  <testcase classname="pc-install.%s" name="%s"' "$MODE.$(. /etc/os-release; echo "$ID-$VERSION_ID")" "$(printf '%s' "$name" | xml)"
            if [[ "$state" == "ok" ]]; then
                echo '/>'
            else
                printf '><failure message="%s"/></testcase>\n' "$(printf '%s' "$message" | tail -n 3 | tr '\n' ' ' | xml)"
            fi
        done
        echo '</testsuite>'
    } > "$REPORT_DIR/junit.xml"
}

finish() {
    write_report
    echo ""
    if [[ $FAILED -eq 0 ]]; then
        echo "All ${#CASES[@]} checks passed on $(. /etc/os-release; echo "$PRETTY_NAME")."
        exit 0
    fi
    echo "$FAILED of ${#CASES[@]} checks failed on $(. /etc/os-release; echo "$PRETTY_NAME")."
    exit 1
}

# ---------------------------------------------------------------------------------------------------------------------------------

[[ $EUID -eq 0 && -f /src/installer/install.sh ]] || { echo "Run this as root in a container with the checkout at /src (see the top of this file)"; exit 2; }
[[ -f /.dockerenv || -f /run/.containerenv ]] || { echo "This is not a container: the check installs a room computer for real, and is not for a machine you keep"; exit 2; }

say "A clean machine: the room's user, a copy of the checkout, and stand-ins for what a container lacks"
mkdir -p "$STUB_DIR" "$SOURCE"
: > "$STUB_LOG"
for command in systemctl udevadm modprobe; do
    printf '#!/bin/sh\necho "%s $*" >> %s\n' "$command" "$STUB_LOG" > "$STUB_DIR/$command"
    chmod +x "$STUB_DIR/$command"
done
export PATH="$STUB_DIR:$PATH" DEBIAN_FRONTEND=noninteractive
# Where the check runs may have a mirror of Ubuntu's archive nearer than Ubuntu's own (GitHub's runners do). UBUNTU_MIRROR names
# it; the image's sources are pointed there before anything asks apt. This is the check's doing and not the installer's: a day on
# which archive.ubuntu.com does not answer would otherwise fail every change, whatever the change.
if [[ -n "${UBUNTU_MIRROR:-}" && -f /etc/apt/sources.list.d/ubuntu.sources ]]; then
    sed -i -E "s#https?://(archive|security)\.ubuntu\.com/ubuntu/?#${UBUNTU_MIRROR%/}/#g" /etc/apt/sources.list.d/ubuntu.sources
fi
useradd --create-home --shell /bin/bash "$ROOM_USER"
# The room software as pip installs it, without the website, the apps and anyone's virtual environment
(cd /src && cp -a pyproject.toml README.md LICENSE installer deploy tools "$SOURCE/" && mkdir -p "$SOURCE/src" && cp -a src/croom "$SOURCE/src/")
cp "$SOURCE/deploy/rooms/room-1.yaml" /root/room.yaml

snapshot() {
    find /etc /opt/croom /opt/croom-kiosk /var/lib/croom /var/lib/croom-admin /var/lib/croom-kiosk /home/$ROOM_USER /usr/bin /usr/local/bin \
        -xdev 2>/dev/null | sort
}

# The desktop and the agent, as croom.service starts them: labwc without a screen, then the unit's own wait and command line as the
# room's user, and the root helper. Four checks: the X display, the room page, the TV's browser.
start_the_room() {
    local home unit runtime start_pre start
    local -a user_env unit_env
    say "The desktop and the agent, as croom.service starts them (labwc without a screen)"
    home=$(getent passwd "$ROOM_USER" | cut -d: -f6)
    unit=/etc/systemd/system/croom.service
    runtime="/run/user/$(id -u "$ROOM_USER")"
    mkdir -p "$runtime" /tmp/.X11-unix
    chmod 1777 /tmp/.X11-unix
    chown "$ROOM_USER:" "$runtime"
    chmod 700 "$runtime"
    # HOME, USER and the rest as a signed-in user's programs have them: LightDM gives them to the desktop, systemd to a unit with User=
    user_env=(HOME="$home" USER="$ROOM_USER" LOGNAME="$ROOM_USER" SHELL=/bin/bash XDG_RUNTIME_DIR="$runtime")
    (cd "$home" && runuser -u "$ROOM_USER" -- env "${user_env[@]}" WLR_BACKENDS=headless WLR_LIBINPUT_NO_DEVICES=1 WLR_RENDERER=pixman \
        labwc > /opt/croom-check/labwc.log 2>&1 &)
    mapfile -t unit_env < <(sed -n 's/^Environment=//p' "$unit")
    start_pre=$(sed -n 's/^ExecStartPre=//p' "$unit")
    start=$(sed -n 's/^ExecStart=//p' "$unit")
    check "the desktop's X display appears, as the unit's own wait sees it" runuser -u "$ROOM_USER" -- env "${user_env[@]}" "${unit_env[@]}" sh -c "$start_pre"
    # shellcheck disable=SC2086  # the unit's command line, split as systemd splits it
    (cd /opt/croom && runuser -u "$ROOM_USER" -- env "${user_env[@]}" "${unit_env[@]}" $start > /opt/croom-check/agent.log 2>&1 &)
    /opt/croom/venv/bin/python -m croom.admin --owner "$ROOM_USER" --group "$ROOM_USER" > /opt/croom-check/admin.log 2>&1 &
    room_page_answers() {
        local _
        for _ in $(seq 1 60); do
            curl -fs --max-time 2 http://127.0.0.1:8080/api/status > /opt/croom-check/status.json && return 0
            sleep 2
        done
        tail -n 30 /opt/croom-check/agent.log
        return 1
    }
    check "the agent starts and the room page answers on port 8080" room_page_answers
    tv_browser_opens() {
        local _
        for _ in $(seq 1 30); do
            pgrep -u "$ROOM_USER" -f -- "--kiosk" > /dev/null && return 0
            sleep 2
        done
        tail -n 30 /opt/croom-check/agent.log
        return 1
    }
    check "the TV's browser opens in kiosk mode on the desktop" tv_browser_opens
}

# What the headless desktop shows (the TV), as a picture in the report folder, when one was asked for
screenshot_the_tv() {
    [[ -n "$REPORT_DIR" && -n "${CHECK_SCREENSHOT:-}" ]] || return 0
    apt-get install -y -qq --no-install-recommends grim > /dev/null 2>&1
    sleep 5
    runuser -u "$ROOM_USER" -- env XDG_RUNTIME_DIR="/run/user/$(id -u "$ROOM_USER")" WAYLAND_DISPLAY=wayland-0 grim /tmp/tv.png && cp /tmp/tv.png "$REPORT_DIR/${1:-tv}.png"
}

# One field of a JSON answer, by a Python expression on `d` (the room software's own Python: the system may have no jq)
json_of() { /opt/croom/venv/bin/python -c 'import json, sys; d = json.load(open(sys.argv[1])); print(eval(sys.argv[2]))' "$1" "$2"; }

# =================================================================================================================================
# The room computer (installer/install.sh)
# =================================================================================================================================
check_room() {

# refused WORDS ENV...: the installer, run with ENV, must end with exit code 1, say WORDS and leave every file as it was
refused() {
    local words="$1" before after output code
    shift
    before=$(snapshot)
    output=$(env "$@" bash "$SOURCE/installer/install.sh" --user "$ROOM_USER" --config /root/room.yaml 2>&1)
    code=$?
    after=$(snapshot)
    [[ $code -eq 1 ]] || { echo "exit code $code, not 1"; echo "$output" | tail -n 5; return 1; }
    grep -qF "$words" <<< "$output" || { echo "it did not say: $words"; echo "$output" | tail -n 5; return 1; }
    grep -qF "Nothing was changed" <<< "$output" || { echo "it did not say that nothing was changed"; return 1; }
    grep -qF "nothing on this PC was changed" <<< "$output" || { echo "its last words did not say that nothing was changed"; return 1; }
    [[ "$before" == "$after" ]] || { echo "files appeared or went:"; diff <(echo "$before") <(echo "$after") | head -n 10; return 1; }
}

say "A system the installer cannot set up is refused before anything is changed"
printf 'ID=debian\nVERSION_CODENAME=bookworm\nPRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\n' > /opt/croom-check/os-bookworm
printf '/usr/sbin/gdm3\n' > /opt/croom-check/gdm3
check "a system without systemd is refused" refused "systemd is not running this system"
mkdir -p /run/systemd/system          # from here on the container passes for a machine systemd runs
check "another release of the system is refused" refused "Debian 13 (trixie) or Ubuntu 24.04 LTS" OS_RELEASE_FILE=/opt/croom-check/os-bookworm
check "a PC with a desktop of its own is refused" refused "already starts a desktop of its own (gdm3)" DISPLAY_MANAGER_FILE=/opt/croom-check/gdm3
check "the commands a container lacks were not asked for anything yet" test ! -s "$STUB_LOG"

say "The install (several minutes: packages, the room software, the meeting browser)"
# The install fetches from package mirrors, PyPI and the browser's host. One of them that stops answering would hold the job until CI
# cancels it, with nothing said: it is given twelve minutes (it takes two to four), and what it last printed is shown when it does
# not finish, so that a stalled download reads as one.
INSTALL_LIMIT_S=${INSTALL_LIMIT_S:-720}
install_room() {
    local code=0
    CROOM_REPO="$SOURCE" timeout "$INSTALL_LIMIT_S" bash "$SOURCE/installer/install.sh" --user "$ROOM_USER" --config /root/room.yaml > "$INSTALL_LOG" 2>&1 || code=$?
    if [[ $code -eq 124 ]]; then
        echo "The install did not finish within $INSTALL_LIMIT_S seconds. Its last lines:"
        tail -n 40 "$INSTALL_LOG"
        return 1
    fi
    if [[ $code -ne 0 ]]; then
        tail -n 40 "$INSTALL_LOG"
        return 1
    fi
    grep -q "Croom installation complete" "$INSTALL_LOG"
}
check "the installer finishes" install_room
if [[ $FAILED -ne 0 ]]; then
    finish
fi

say "What it left"
home=$(getent passwd "$ROOM_USER" | cut -d: -f6)
release_is_linked() {
    local target
    target=$(readlink /opt/croom/venv) && [[ "$target" =~ ^releases/[^/]+/venv$ ]] && [[ -x /opt/croom/venv/bin/python ]] && [[ -s /opt/croom/VERSION ]]
}
check "the room software is a release, with /opt/croom/venv a link to it" release_is_linked
check "the releases are root's and not writable by the room's user" bash -c '[[ "$(stat -c %U /opt/croom/releases)" == root ]] && ! runuser -u '"$ROOM_USER"' -- test -w /opt/croom/venv/bin/python'
check "the room's config is installed for the room's user, with the copy the helper restores" bash -c 'cmp -s /root/room.yaml /etc/croom/config.yaml && cmp -s /etc/croom/config.yaml /etc/croom/config.yaml.good && [[ "$(stat -c %U:%a /etc/croom/config.yaml)" == '"$ROOM_USER"':640 ]]'
check "a room given its config is not marked as on its first run" test ! -e /var/lib/croom/first-run
check "the Google profile folder is the room user's alone" bash -c '[[ "$(stat -c %U:%a /var/lib/croom/meet-profile)" == '"$ROOM_USER"':700 ]]'
check "the helper's own folder is root's alone" bash -c '[[ "$(stat -c %U:%a /var/lib/croom-admin)" == root:700 ]]'
check "croom.service and croom-admin.service are written, and no croom-ui.service" bash -c 'test -f /etc/systemd/system/croom.service -a -f /etc/systemd/system/croom-admin.service -a ! -e /etc/systemd/system/croom-ui.service'
check "the units pass systemd-analyze verify" bash -c 'out=$(systemd-analyze verify /etc/systemd/system/croom.service /etc/systemd/system/croom-admin.service 2>&1); echo "$out"; ! grep -E "croom(-admin)?\.service" <<< "$out"'
check "LightDM signs the room's user in to labwc" bash -c 'f=/etc/lightdm/lightdm.conf.d/50-croom.conf; grep -qx "autologin-user='"$ROOM_USER"'" $f && grep -qx "autologin-session=labwc" $f && test -f /usr/share/wayland-sessions/labwc.desktop && test -x /usr/sbin/lightdm'
check "LightDM is the display manager the system starts" bash -c '[[ "$(basename "$(cat /etc/X11/default-display-manager)")" == lightdm ]] && [[ "$(basename "$(readlink -f /etc/systemd/system/display-manager.service)")" == lightdm.service ]]'
check "LightDM itself reads the sign-in it was given (lightdm --show-config)" bash -c 'out=$(lightdm --show-config 2>&1); echo "$out"; grep -q "autologin-user='"$ROOM_USER"'" <<< "$out" && grep -q "autologin-session=labwc" <<< "$out"'
check "labwc starts kanshi and parks the pointer, with a US layout" bash -c 'a='"$home"'/.config/labwc/autostart; [[ "$(grep -cxF "kanshi &" $a)" == 1 ]] && [[ "$(grep -c "croom.tv.park_pointer" $a)" == 1 ]] && grep -qx "XKB_DEFAULT_LAYOUT=us" '"$home"'/.config/labwc/environment && [[ "$(stat -c %U $a)" == '"$ROOM_USER"' ]] && command -v kanshi labwc Xwayland >/dev/null'
check "kanshi drives the TV at 1920x1080 and 60 Hz" grep -q "mode 1920x1080@60.000" "$home/.config/kanshi/config"
# The watch that has kanshi put that mode back after the TV is switched off and on: started once, after kanshi, and wlr-randr, which it
# reads the screen with, installed
screen_mode_watch_starts() {
    local a="$home/.config/labwc/autostart" kanshi watch
    kanshi=$(grep -nxF "kanshi &" "$a" | cut -d: -f1)
    watch=$(grep -nxF "/opt/croom/venv/bin/python -m croom.tv.keep_screen_mode &" "$a" | cut -d: -f1)
    [[ "$(grep -c "croom.tv.keep_screen_mode" "$a")" == 1 && -n "$kanshi" && -n "$watch" && "$watch" -gt "$kanshi" ]] || { cat "$a"; return 1; }
    dpkg -s wlr-randr > /dev/null 2>&1 && command -v wlr-randr > /dev/null
}
check "labwc starts the watch on the TV's mode once, after kanshi, and wlr-randr is installed" screen_mode_watch_starts
check "what was made under the user's home is the user's own" bash -c 'for d in .config .config/labwc .config/kanshi; do [[ "$(stat -c %U '"$home"'/$d)" == '"$ROOM_USER"' ]] || { echo "$d is $(stat -c %U '"$home"'/$d)'"'"'s"; exit 1; }; done'
check "a PC's own keyboard setting is left alone (only labwc's is set)" bash -c '! grep -q "keyboard layout to US" '"$INSTALL_LOG"
check "the virtual mouse's rule and module are in place" bash -c 'grep -q "KERNEL==\"uinput\", GROUP=\"input\"" /etc/udev/rules.d/99-croom-uinput.rules && [[ "$(cat /etc/modules-load.d/croom-uinput.conf)" == uinput ]]'
check "the journal is kept across restarts" grep -qx "Storage=persistent" /etc/systemd/journald.conf.d/90-croom.conf
check "the room's user is in the groups of the camera, the sound and the virtual mouse" bash -c 'g=" $(id -nG '"$ROOM_USER"') "; [[ $g == *" video "* && $g == *" audio "* && $g == *" input "* ]]'
check "no Start Croom icon and no sudoers rule on a PC" bash -c 'test ! -e '"$home"'/Desktop/croom.desktop -a ! -e /etc/sudoers.d/croom'
check "the services were enabled, the helper started, and the desktop made the default" bash -c 'grep -qx "systemctl enable croom.service" '"$STUB_LOG"' && grep -qx "systemctl enable --now croom-admin.service" '"$STUB_LOG"' && grep -qx "systemctl set-default graphical.target" '"$STUB_LOG"' && ! grep -q "croom-ui" '"$STUB_LOG"
check "the sound's commands are installed (pw-dump, wpctl) with PipeWire's PulseAudio server" bash -c 'command -v pw-dump wpctl >/dev/null && dpkg -s pipewire-pulse wireplumber >/dev/null 2>&1'
if [[ "$(. /etc/os-release; echo "$ID")" == "ubuntu" ]]; then
    # Ubuntu's own parser reads the profile (the container's kernel is not asked to load it): installed here, for this check alone
    apt-get install -y -qq --no-install-recommends apparmor > /dev/null 2>&1
    check "the browser's AppArmor profile is written, and Ubuntu's parser accepts it" bash -c 'test -f /etc/apparmor.d/croom-chromium && /usr/sbin/apparmor_parser --skip-kernel-load --skip-cache /etc/apparmor.d/croom-chromium'
else
    check "no AppArmor profile is written on Debian" test ! -e /etc/apparmor.d/croom-chromium
fi

say "The room software runs on this system's Python ($(python3 --version 2>&1))"
as_room() { runuser -u "$ROOM_USER" -- env PLAYWRIGHT_BROWSERS_PATH=/opt/croom/browsers "$@"; }
check "croom --help" as_room /opt/croom/venv/bin/croom --help
check "every module of the room software imports" as_room /opt/croom/venv/bin/python -c '
import importlib, pkgutil
failed = []
for name in ("core", "control", "settings", "admin", "tv", "devices", "laptop", "scores", "meeting", "calendar", "notes"):
    package = importlib.import_module(f"croom.{name}")
    for module in pkgutil.walk_packages(package.__path__, package.__name__ + "."):
        try:
            importlib.import_module(module.name)
        except Exception as error:
            failed.append(f"{module.name}: {error!r}")
print("\n".join(failed) or "all modules import")
raise SystemExit(1 if failed else 0)'
check "the root helper's own check passes (python -m croom.admin --check)" /opt/croom/venv/bin/python -m croom.admin --check
check "the Google TV library is installed with the room software, and is the one the adapter is held to" as_room /opt/croom/venv/bin/python -c '
from importlib.metadata import version
import androidtvremote2
from androidtvremote2.remotemessage_pb2 import RemoteKeyCode
from croom.tv.androidtv import _library
assert _library() is androidtvremote2 and RemoteKeyCode.Name(26) == "KEYCODE_POWER"
print("androidtvremote2", version("androidtvremote2"))'
check "Anthropic's Python package is installed with the room software, and is the one the meeting notes provider uses, with the recording Check sends" as_room /opt/croom/venv/bin/python -c '
from importlib.metadata import version
import wave
import anthropic
from croom.notes.check import RECORDING
from croom.notes.providers.anthropic import _library
assert _library() is anthropic and hasattr(anthropic, "AsyncAnthropic")
with wave.open(str(RECORDING)) as recording:
    assert recording.getframerate() == 16000 and recording.getnchannels() == 1
print("anthropic", version("anthropic"), "and", RECORDING.name)'
check "the model that cuts the silence out of meeting notes is installed with the room software, is the one its credits name, and runs with the room's onnxruntime" as_room /opt/croom/venv/bin/python -c '
import hashlib
import numpy as np
import onnxruntime
from croom.notes.silence import MODEL, Measure
assert hashlib.sha256(MODEL.read_bytes()).hexdigest() == "f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31"
assert (MODEL.parent / "CREDITS.md").is_file()
chances = Measure().chances(np.zeros(16000, dtype="<i2"))
assert len(chances) == 31 and float(chances.max()) < 0.5, chances.max()
print("Silero VAD", MODEL.name, "with onnxruntime", onnxruntime.__version__)'
check "the meeting pages of Zoom, Jitsi Meet and Teams are installed with the room software" as_room /opt/croom/venv/bin/python -c '
from pathlib import Path
import croom.meeting.providers as providers
folder = Path(providers.__file__).parent
for name in ("zoom_sdk_page", "jitsi_page", "teams_page"):
    assert (folder / name / "meeting.html").is_file() and (folder / name / "meeting.js").is_file(), name
print("the meeting pages of", len(list(folder.glob("*_page"))), "platforms")'
check "croom --check-zoom answers in words (no credentials here, so it must say so and exit 1)" bash -c 'out=$(runuser -u '"$ROOM_USER"' -- /opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml 2>&1); code=$?; echo "$out"; [[ $code -eq 1 ]] && ! grep -q Traceback <<< "$out"'
check "croom --check-calendar answers in words (no key here)" bash -c 'out=$(runuser -u '"$ROOM_USER"' -- /opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml 2>&1); code=$?; echo "$out"; [[ $code -ne 0 ]] && ! grep -q Traceback <<< "$out"'
check "croom --check-laptop says a PC has no header for the switch" bash -c 'out=$(runuser -u '"$ROOM_USER"' -- /opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml 2>&1); code=$?; echo "$out"; [[ $code -eq 1 ]] && grep -q "The switch cannot be pressed" <<< "$out" && ! grep -q Traceback <<< "$out"'
check "the meeting browser starts as the room's user, with every library it needs" as_room /opt/croom/venv/bin/python -c '
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
    page = browser.new_page()
    page.set_content("<h1>Croom</h1>")
    assert page.inner_text("h1") == "Croom"
    print(browser.version)
    browser.close()'

start_the_room
check "the room page, the door sign and the TV page are served" bash -c 'for path in / /sign /tv; do curl -fs --max-time 5 -o /dev/null http://127.0.0.1:8080$path || { echo "$path"; exit 1; }; done'
# HTTPS on the room's pages (docs/reference.md, "HTTPS on the room's pages"): the room made its own authority at its first start
# and serves the same pages on port 8443 with a certificate from it. curl stands for a screen: one that trusts the room's authority
# gets the page, one that does not is refused by its own check (curl's exit status 60: the certificate's issuer is not known).
https_with_the_rooms_authority() {
    local authority=/var/lib/croom/https/authority.pem path code
    [[ -s "$authority" ]] || { echo "no $authority"; ls -la /var/lib/croom /var/lib/croom/https 2>&1; tail -n 20 /opt/croom-check/agent.log; return 1; }
    for path in / /sign /api/status /trust; do
        curl -fsS --max-time 5 --cacert "$authority" -o /dev/null "https://127.0.0.1:8443$path" || { echo "$path"; return 1; }
    done
    curl -fsS --max-time 5 --cacert "$authority" -o /dev/null https://localhost:8443/api/status || { echo "by the name localhost"; return 1; }
    curl -fs --max-time 5 -o /dev/null https://127.0.0.1:8443/api/status
    code=$?
    [[ $code -eq 60 ]] || { echo "a client that does not trust the room's authority got exit status $code, not 60"; return 1; }
    cmp -s <(curl -fs --max-time 5 http://127.0.0.1:8080/api/https/authority.pem) "$authority" || { echo "the authority the room hands out is not the one it keeps"; return 1; }
}
check "the same pages answer over HTTPS on port 8443 with a certificate of the room's own authority, and a client that does not trust it refuses them" https_with_the_rooms_authority
check "the authority's key and the certificate's key are the room user's alone" bash -c 'for f in /var/lib/croom/https /var/lib/croom/https/authority-key.pem /var/lib/croom/https/server-key.pem; do stat -c "%n %U:%a" "$f"; done | tee /dev/stderr | awk -v user='"$ROOM_USER"' '\''NR == 1 && $2 != user ":700" { bad = 1 } NR > 1 && $2 != user ":600" { bad = 1 } END { exit bad }'\'''
check "the root helper listens on its socket, for the room user's group" bash -c 'for _ in $(seq 1 15); do test -S /run/croom-admin.sock && break; sleep 1; done; [[ "$(stat -c %G:%a /run/croom-admin.sock)" == '"$ROOM_USER"':660 ]]'
not_on_its_first_run() { [[ "$(json_of /opt/croom-check/status.json 'd["setup"]["first_run"]')" == "False" ]]; }
check "a room given its config says it is not on its first run: no first-run screen, no Get started" not_on_its_first_run
# The watch on the TV's mode runs on the desktop. labwc's headless output lists one mode, 1280x720 with no refresh rate, which kanshi
# cannot change to 1920x1080 at 60 Hz (it says "doesn't support mode" as it starts): the real wlr-randr's answer is read as nothing to
# put right, the watch names the output once, and kanshi is never signalled (it says "reloading config" when it is). What kanshi and
# the watch say lands in labwc's log.
screen_mode_watch_runs() {
    local randr
    sleep 12                                                    # the watch looks every 5 seconds
    pgrep -u "$ROOM_USER" -f "croom.tv.keep_screen_mode" > /dev/null || { echo "the watch is not running"; tail -n 20 /opt/croom-check/labwc.log; return 1; }
    pgrep -u "$ROOM_USER" -x kanshi > /dev/null || { echo "kanshi is not running"; tail -n 20 /opt/croom-check/labwc.log; return 1; }
    randr=$(runuser -u "$ROOM_USER" -- env XDG_RUNTIME_DIR="/run/user/$(id -u "$ROOM_USER")" WAYLAND_DISPLAY=wayland-0 wlr-randr) || { echo "wlr-randr did not answer"; return 1; }
    echo "$randr"
    grep -q "Enabled: yes" <<< "$randr" || { echo "no enabled output"; return 1; }
    /opt/croom/venv/bin/python -c 'import sys; from croom.tv.keep_screen_mode import is_wanted, read_outputs; r = sys.stdin.read(); print(read_outputs(r)); sys.exit(0 if is_wanted(r) else 1)' <<< "$randr" || { echo "the headless output was judged another picture"; return 1; }
    grep -q "doesn't support mode" /opt/croom-check/labwc.log || { echo "kanshi said nothing in labwc's log, so its silence proves nothing"; tail -n 30 /opt/croom-check/labwc.log; return 1; }
    grep -q "offers no 1920x1080 mode at 60 Hz" /opt/croom-check/labwc.log || { echo "the watch did not name the output"; tail -n 30 /opt/croom-check/labwc.log; return 1; }
    ! grep -q "reloading config" /opt/croom-check/labwc.log || { echo "kanshi was signalled"; grep -i "kanshi\|profile\|picture\|mode" /opt/croom-check/labwc.log; return 1; }
    ! grep -q "picture is not kept\|could not be told\|after kanshi was told" /opt/croom-check/labwc.log || { grep "picture\|kanshi" /opt/croom-check/labwc.log; return 1; }
}
check "the watch on the TV's mode runs on the desktop, reads the headless output as nothing to put right, and leaves kanshi alone" screen_mode_watch_runs
screenshot_the_tv tv
if [[ -n "$REPORT_DIR" ]]; then
    cp /opt/croom-check/*.log "$REPORT_DIR/" 2>/dev/null
fi
pkill -u "$ROOM_USER" > /dev/null 2>&1
pkill -f "croom.admin --owner" > /dev/null 2>&1
sleep 2

say "Running the installer again changes nothing it should not"
second_run() {
    CROOM_REPO="$SOURCE" bash "$SOURCE/installer/install.sh" --user "$ROOM_USER" --config /root/room.yaml > /opt/croom-check/install-2.log 2>&1 || { tail -n 30 /opt/croom-check/install-2.log; return 1; }
    [[ "$(grep -cxF "kanshi &" "$home/.config/labwc/autostart")" == 1 ]] || { echo "kanshi is started twice"; return 1; }
    [[ "$(grep -c "croom.tv.park_pointer" "$home/.config/labwc/autostart")" == 1 ]] || { echo "the pointer is parked twice"; return 1; }
    [[ "$(grep -c "croom.tv.keep_screen_mode" "$home/.config/labwc/autostart")" == 1 ]] || { echo "the TV's mode is watched twice"; return 1; }
    [[ "$(find /opt/croom/releases -mindepth 1 -maxdepth 1 -type d | wc -l)" == 2 ]] || { echo "not two releases kept:"; ls /opt/croom/releases; return 1; }
    [[ -x /opt/croom/venv/bin/python ]]
}
check "a second run finishes, keeps two releases and adds no line twice" second_run

say "With --no-service the installer creates no service"
# Over the install above, so the units of the first run are there: they must be left as they were, and systemd asked nothing about
# them. (A clean machine's path, where no unit is written at all, is held by tests/unit/installer/test_install_no_service.py.)
no_service_run() {
    local log=/opt/croom-check/install-3.log asked units=/etc/systemd/system before helper
    asked=$(wc -l < "$STUB_LOG")
    before=$(sha256sum "$units/croom.service" "$units/croom-admin.service")
    CROOM_REPO="$SOURCE" bash "$SOURCE/installer/install.sh" --user "$ROOM_USER" --config /root/room.yaml --no-service > "$log" 2>&1 || { tail -n 30 "$log"; return 1; }
    if tail -n "+$((asked + 1))" "$STUB_LOG" | grep -E "croom|daemon-reload"; then echo "systemd was asked about the room's services"; return 1; fi
    [[ "$(sha256sum "$units/croom.service" "$units/croom-admin.service")" == "$before" ]] || { echo "a unit was rewritten"; return 1; }
    grep -q "No systemd service was created (--no-service)" "$log" || { echo "the installer did not say so"; tail -n 30 "$log"; return 1; }
    grep -q "croom.service is there from an earlier install and was left as it is" "$log" || { echo "the earlier unit was not named"; return 1; }
    # The commands it ends with are the units' own: the ones start_the_room ran above
    helper=$(sed -n 's/^ExecStart=//p' "$units/croom-admin.service")
    grep -qF "sudo $helper" "$log" && grep -qF "$(sed -n 's/^ExecStart=//p' "$units/croom.service")" "$log" || { echo "the commands to start the room by hand are not the units' own"; return 1; }
    [[ -x /opt/croom/venv/bin/python ]]
}
check "with --no-service a run finishes, asks systemd nothing about the room's services and leaves the units as they were" no_service_run
}

# =================================================================================================================================
# The table screen (installer/install-kiosk.sh)
# =================================================================================================================================
KIOSK_URL=http://127.0.0.1:8080/

# kiosk_refused WORDS ENV...: the table screen's setup, run with ENV, must end with exit code 1, say WORDS and leave every file as it was
kiosk_refused() {
    local words="$1" before after output code
    shift
    before=$(snapshot)
    output=$(env KIOSK_USER="$ROOM_USER" "$@" bash "$SOURCE/installer/install-kiosk.sh" --url "$KIOSK_URL" 2>&1)
    code=$?
    after=$(snapshot)
    [[ $code -eq 1 ]] || { echo "exit code $code, not 1"; echo "$output" | tail -n 5; return 1; }
    grep -qF "$words" <<< "$output" || { echo "it did not say: $words"; echo "$output" | tail -n 5; return 1; }
    grep -qF "Nothing was changed" <<< "$output" || { echo "it did not say that nothing was changed"; return 1; }
    [[ "$before" == "$after" ]] || { echo "files appeared or went:"; diff <(echo "$before") <(echo "$after") | head -n 10; return 1; }
}

check_kiosk() {
    local home commit runtime
    home=$(getent passwd "$ROOM_USER" | cut -d: -f6)
    printf '/usr/sbin/gdm3\n' > /opt/croom-check/gdm3

    say "A PC the table screen cannot be set up on is refused before anything is changed"
    if [[ "$(. /etc/os-release; echo "$ID")" != "debian" ]]; then
        mkdir -p /run/systemd/system
        check "the table screen is refused on a system other than Debian 13" kiosk_refused "the table screen is set up on Debian 13 (trixie), 64-bit"
        return 0
    fi
    check "a system without systemd is refused" kiosk_refused "systemd is not running this system"
    mkdir -p /run/systemd/system          # from here on the container passes for a machine systemd runs
    check "a PC with a desktop of its own is refused" kiosk_refused "already starts a desktop of its own (gdm3)" DISPLAY_MANAGER_FILE=/opt/croom-check/gdm3
    check "the commands a container lacks were not asked for anything yet" test ! -s "$STUB_LOG"

    say "A clone of the repository, as whoever sets the table screen up has one"
    apt-get update -qq > /dev/null 2>&1
    apt-get install -y -qq --no-install-recommends git ca-certificates > /dev/null 2>&1
    (cd "$SOURCE" && git init -q -b main && git -c user.email=check@example.com -c user.name=check add -A \
        && git -c user.email=check@example.com -c user.name=check commit -q -m "the checkout") || { echo "could not make the clone"; exit 2; }
    commit=$(git -C "$SOURCE" rev-parse HEAD)

    say "The setup (a few minutes: the desktop and Chromium)"
    set_up_kiosk() {
        KIOSK_USER="$ROOM_USER" bash "$SOURCE/installer/install-kiosk.sh" --url "$KIOSK_URL" > "$INSTALL_LOG" 2>&1 || { tail -n 40 "$INSTALL_LOG"; return 1; }
        grep -q "Croom table screen set up" "$INSTALL_LOG"
    }
    check "the table screen's setup finishes" set_up_kiosk
    if [[ $FAILED -ne 0 ]]; then
        finish
    fi

    say "What it left"
    check "the kiosk command opens the room page full screen with its keyboard" bash -c 'f=/usr/local/bin/croom-kiosk; test -x $f && bash -n $f && grep -q -- "--kiosk" $f && grep -qF "URL=\"'"$KIOSK_URL"'?keyboard=1\"" $f'
    check "Chromium is installed and runs" runuser -u "$ROOM_USER" -- chromium --version
    check "LightDM signs the user in to labwc" bash -c 'f=/etc/lightdm/lightdm.conf.d/50-croom-kiosk.conf; grep -qx "autologin-user='"$ROOM_USER"'" $f && grep -qx "autologin-session=labwc" $f && test -f /usr/share/wayland-sessions/labwc.desktop && test -x /usr/sbin/lightdm'
    check "LightDM is the display manager the system starts" bash -c '[[ "$(basename "$(cat /etc/X11/default-display-manager)")" == lightdm ]] && [[ "$(basename "$(readlink -f /etc/systemd/system/display-manager.service)")" == lightdm.service ]]'
    check "LightDM itself reads the sign-in it was given (lightdm --show-config)" bash -c 'out=$(lightdm --show-config 2>&1); echo "$out"; grep -q "autologin-user='"$ROOM_USER"'" <<< "$out" && grep -q "autologin-session=labwc" <<< "$out"'
    check "labwc opens the kiosk as the desktop starts, and there is no desktop icon" bash -c 'a='"$home"'/.config/labwc/autostart; [[ "$(cat $a)" == "/usr/local/bin/croom-kiosk &" ]] && [[ "$(stat -c %U $a)" == '"$ROOM_USER"' ]] && test ! -e '"$home"'/Desktop'
    check "what was made under the user's home is the user's own (Chromium keeps its profile there)" bash -c 'for d in .config .config/labwc; do [[ "$(stat -c %U '"$home"'/$d)" == '"$ROOM_USER"' ]] || { echo "$d is $(stat -c %U '"$home"'/$d)'"'"'s"; exit 1; }; done'
    check "the agent is a root-owned copy of this commit, with its unit" bash -c '[[ "$(readlink /opt/croom-kiosk/good)" == releases/'"$commit"' ]] && [[ "$(stat -c %U /opt/croom-kiosk/releases/'"$commit"')" == root ]] && [[ "$(stat -c %a /var/lib/croom-kiosk/config.json)" == 600 ]] && test -f /etc/systemd/system/croom-kiosk-agent.service'
    check "the agent's unit passes systemd-analyze verify" bash -c 'out=$(systemd-analyze verify /etc/systemd/system/croom-kiosk-agent.service 2>&1); echo "$out"; ! grep -q "croom-kiosk-agent.service" <<< "$out"'
    check "the agent runs on this system's Python ($(python3 --version 2>&1))" /usr/bin/python3 /opt/croom-kiosk/good/tools/kiosk_agent/croom_kiosk_agent.py --help
    check "the desktop was made the default and the agent enabled and started" bash -c 'grep -qx "systemctl set-default graphical.target" '"$STUB_LOG"' && grep -qx "systemctl enable croom-kiosk-agent.service" '"$STUB_LOG"' && grep -qx "systemctl restart croom-kiosk-agent.service" '"$STUB_LOG"

    say "The desktop, as LightDM starts it (labwc without a screen), with a stand-in for the room page"
    mkdir -p /opt/croom-check/page
    echo "<h1>Croom room page (a stand-in)</h1>" > /opt/croom-check/page/index.html
    (cd /opt/croom-check/page && python3 -m http.server 8080 --bind 127.0.0.1 > /opt/croom-check/page.log 2>&1 &)
    runtime="/run/user/$(id -u "$ROOM_USER")"
    mkdir -p "$runtime" /tmp/.X11-unix
    chmod 1777 /tmp/.X11-unix
    chown "$ROOM_USER:" "$runtime"
    chmod 700 "$runtime"
    # One thing here is not as on a PC: a container may not make the namespaces Chromium's sandbox is built on ("No usable
    # sandbox!"), so Chromium is told to do without it, in the folder of flags Debian's launcher reads. The kiosk command itself
    # is run as the setup wrote it.
    echo 'export CHROMIUM_FLAGS="$CHROMIUM_FLAGS --no-sandbox"   # a container cannot make the sandbox (pc_install_check.sh)' > /etc/chromium.d/croom-check-no-sandbox
    # HOME, USER and the rest as LightDM gives them to the desktop (Chromium keeps its profile under HOME)
    (cd "$home" && runuser -u "$ROOM_USER" -- env HOME="$home" USER="$ROOM_USER" LOGNAME="$ROOM_USER" SHELL=/bin/bash XDG_RUNTIME_DIR="$runtime" \
        WLR_BACKENDS=headless WLR_LIBINPUT_NO_DEVICES=1 WLR_RENDERER=pixman labwc > /opt/croom-check/labwc.log 2>&1 &)
    # The kiosk command asks for the page once itself (curl, to wait for the room): the second request is the browser's
    kiosk_opens() {
        local _
        for _ in $(seq 1 45); do
            if pgrep -u "$ROOM_USER" -f "chromium.*--kiosk" > /dev/null && [[ "$(grep -c "GET /?keyboard=1" /opt/croom-check/page.log)" -ge 2 ]]; then
                return 0
            fi
            sleep 2
        done
        cat /opt/croom-check/labwc.log /opt/croom-check/page.log | tail -n 30
        return 1
    }
    check "the desktop's autostart opens Chromium in kiosk mode, and it asks for the room page with its keyboard" kiosk_opens
    if [[ -n "$REPORT_DIR" && -n "${CHECK_SCREENSHOT:-}" ]]; then
        apt-get install -y -qq --no-install-recommends grim > /dev/null 2>&1
        sleep 5
        runuser -u "$ROOM_USER" -- env XDG_RUNTIME_DIR="$runtime" WAYLAND_DISPLAY=wayland-0 grim /tmp/kiosk.png && cp /tmp/kiosk.png "$REPORT_DIR/kiosk.png"
    fi
    if [[ -n "$REPORT_DIR" ]]; then
        cp /opt/croom-check/*.log "$REPORT_DIR/" 2>/dev/null
    fi
    pkill -u "$ROOM_USER" > /dev/null 2>&1
    sleep 2

    say "Running the setup again, and as the agent runs it for an update"
    again() {
        KIOSK_USER="$ROOM_USER" bash "$SOURCE/installer/install-kiosk.sh" --url "$KIOSK_URL" > /opt/croom-check/install-2.log 2>&1 || { tail -n 30 /opt/croom-check/install-2.log; return 1; }
        KIOSK_USER="$ROOM_USER" KIOSK_FROM_AGENT=1 PATH="$STUB_DIR:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" \
            bash "/opt/croom-kiosk/good/installer/install-kiosk.sh" --url "$KIOSK_URL" > /opt/croom-check/install-3.log 2>&1 || { tail -n 30 /opt/croom-check/install-3.log; return 1; }
        [[ "$(cat "$home/.config/labwc/autostart")" == "/usr/local/bin/croom-kiosk &" ]] || { echo "the autostart line is there twice"; return 1; }
        ! grep -q "Installing the desktop" /opt/croom-check/install-2.log /opt/croom-check/install-3.log || { echo "apt was asked again for packages that are installed"; return 1; }
    }
    check "a second run and an agent's run finish, add no line twice and ask apt for nothing" again

    # HTTPS on the room's pages (docs/reference.md, "HTTPS on the room's pages"): the table screen given the room's HTTPS address.
    # The room is a stand-in: a page served over TLS with a certificate from an authority of its own, made here with openssl in
    # the shape the room software makes its own (name constraints, a server's certificate for 127.0.0.1). What is real is
    # everything on the table screen's side: the installer learning the authority, certutil, Debian's own Chromium.
    say "The table screen on the room's HTTPS address (a stand-in room with an authority of its own)"
    local room=/opt/croom-check/https-room
    make_https_room() {
        mkdir -p "$room" && cd "$room" || return 1
        cat > authority.cnf << 'AUTHORITY'
[req]
distinguished_name = dn
x509_extensions = ca
prompt = no
[dn]
O = Croom
CN = Croom room authority (check)
[ca]
basicConstraints = critical,CA:TRUE,pathlen:0
keyUsage = critical,keyCertSign,cRLSign
nameConstraints = critical,permitted;DNS:local,permitted;DNS:localhost,permitted;IP:10.0.0.0/255.0.0.0,permitted;IP:172.16.0.0/255.240.0.0,permitted;IP:192.168.0.0/255.255.0.0,permitted;IP:127.0.0.0/255.0.0.0
extendedKeyUsage = serverAuth
subjectKeyIdentifier = hash
AUTHORITY
        printf 'subjectAltName=IP:127.0.0.1,DNS:localhost\nbasicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=serverAuth\n' > server.ext
        openssl ecparam -name prime256v1 -genkey -noout -out authority-key.pem \
            && openssl req -x509 -new -key authority-key.pem -sha256 -days 3650 -config authority.cnf -out authority.pem \
            && openssl ecparam -name prime256v1 -genkey -noout -out server-key.pem \
            && openssl req -new -key server-key.pem -subj "/O=Croom/CN=Croom room pages" -out server.csr \
            && openssl x509 -req -in server.csr -CA authority.pem -CAkey authority-key.pem -CAcreateserial -days 397 -sha256 -extfile server.ext -out server.pem \
            || return 1
        cat > serve.py << 'SERVE'
import http.server, ssl, sys

class Room(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/api/https/authority.pem":
            body, kind = open("authority.pem", "rb").read(), "application/x-pem-file"
        elif self.path == "/api/status":
            body, kind = b"{}", "application/json"
        else:
            body, kind = b"<h1>Croom room page over HTTPS (a stand-in)</h1>", "text/html"
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

server = http.server.ThreadingHTTPServer(("127.0.0.1", 8443), Room)
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain("server.pem", "server-key.pem")
server.socket = context.wrap_socket(server.socket, server_side=True)
server.serve_forever()
SERVE
        (python3 "$room/serve.py" > /opt/croom-check/page-https.log 2>&1 &)
        local _
        for _ in $(seq 1 15); do
            curl -fs --max-time 2 --cacert authority.pem -o /dev/null https://127.0.0.1:8443/api/status && return 0
            sleep 1
        done
        cat /opt/croom-check/page-https.log
        return 1
    }
    check "a stand-in room serves its page over HTTPS with a certificate from an authority of its own" make_https_room
    wrong_fingerprint_stops() {
        local output code
        output=$(KIOSK_USER="$ROOM_USER" bash "$SOURCE/installer/install-kiosk.sh" --url https://127.0.0.1:8443/ --fingerprint "$(printf '00%.0s' $(seq 1 32))" 2>&1)
        code=$?
        [[ $code -eq 1 ]] || { echo "exit code $code, not 1"; echo "$output" | tail -n 5; return 1; }
        grep -qF "which is not the one given with --fingerprint. Nothing was kept." <<< "$output" || { echo "$output" | tail -n 8; return 1; }
        test ! -e /etc/croom-kiosk/room-authority.pem || { echo "an authority was kept"; return 1; }
        grep -qF 'URL="'"$KIOSK_URL"'?keyboard=1"' /usr/local/bin/croom-kiosk || { echo "the kiosk command was changed"; return 1; }
    }
    check "with another fingerprint than the room's the setup stops, keeps no authority and leaves the kiosk as it was" wrong_fingerprint_stops
    set_up_on_https() {
        local fingerprint
        fingerprint=$(openssl x509 -in "$room/authority.pem" -noout -fingerprint -sha256 | cut -d= -f2)
        KIOSK_USER="$ROOM_USER" bash "$SOURCE/installer/install-kiosk.sh" --url https://127.0.0.1:8443/ --fingerprint "$fingerprint" > /opt/croom-check/install-https.log 2>&1 \
            || { tail -n 40 /opt/croom-check/install-https.log; return 1; }
        cmp -s /etc/croom-kiosk/room-authority.pem "$room/authority.pem" || { echo "the authority kept is not the room's"; return 1; }
        [[ "$(stat -c %a /etc/croom-kiosk/room-authority.pem)" == 644 ]] || { echo "the kiosk's user cannot read the authority"; return 1; }
        grep -qF "Its fingerprint is the one given with --fingerprint" /opt/croom-check/install-https.log || { tail -n 20 /opt/croom-check/install-https.log; return 1; }
        runuser -u "$ROOM_USER" -- certutil -d "sql:$home/.pki/nssdb" -L | grep -q "Croom room authority" || { echo "the authority is not in $ROOM_USER's certificate database"; return 1; }
        [[ "$(stat -c %U "$home/.pki/nssdb/cert9.db")" == "$ROOM_USER" ]] || { echo "the certificate database is not the user's own"; return 1; }
        grep -qF -- '--cacert /etc/croom-kiosk/room-authority.pem "$URL"' /usr/local/bin/croom-kiosk || { echo "the kiosk command does not wait with the room's authority"; return 1; }
        ! grep -q -- "ignore-certificate-errors" /usr/local/bin/croom-kiosk || { echo "the kiosk command tells Chromium to ignore certificates"; return 1; }
        python3 -c 'import json; c = json.load(open("/var/lib/croom-kiosk/config.json")); assert c["url"] == "https://127.0.0.1:8443/" and c["authority"] == "/etc/croom-kiosk/room-authority.pem", c'
    }
    check "the setup with the HTTPS address learns the room's authority, keeps it and puts it in the user's certificate database (certutil)" set_up_on_https
    agent_over_https() {
        PYTHONPATH=/opt/croom-kiosk/good/tools/kiosk_agent python3 -c '
import croom_kiosk_agent as agent
assert agent.room_answers("https://127.0.0.1:8443/", "/etc/croom-kiosk/room-authority.pem") is True
assert agent.room_answers("https://127.0.0.1:8443/", None) is False        # the system'"'"'s authorities do not know a room
status, _ = agent.http_post("https://127.0.0.1:8443/api/devices/checkin", b"{}", {}, authority="/etc/croom-kiosk/room-authority.pem")
print("the agent reached the room over HTTPS:", status)'
    }
    check "the table screen's agent reaches the room over HTTPS with that authority, and not without it" agent_over_https
    (cd "$home" && runuser -u "$ROOM_USER" -- env HOME="$home" USER="$ROOM_USER" LOGNAME="$ROOM_USER" SHELL=/bin/bash XDG_RUNTIME_DIR="$runtime" \
        WLR_BACKENDS=headless WLR_LIBINPUT_NO_DEVICES=1 WLR_RENDERER=pixman labwc > /opt/croom-check/labwc-https.log 2>&1 &)
    # The kiosk command asks for the page once itself (curl, with the room's authority). The second request is Chromium's, which
    # asks a server for a page only once it has accepted its certificate: a certificate it refused shows a warning and asks nothing.
    kiosk_opens_over_https() {
        local _
        for _ in $(seq 1 45); do
            if pgrep -u "$ROOM_USER" -f "chromium.*--kiosk" > /dev/null && [[ "$(grep -c "GET /?keyboard=1" /opt/croom-check/page-https.log)" -ge 2 ]]; then
                return 0
            fi
            sleep 2
        done
        cat /opt/croom-check/labwc-https.log /opt/croom-check/page-https.log | tail -n 30
        return 1
    }
    check "Chromium, in kiosk mode, accepts the room's certificate and asks for the room page over HTTPS" kiosk_opens_over_https
    if [[ -n "$REPORT_DIR" ]]; then
        cp /opt/croom-check/*.log "$REPORT_DIR/" 2>/dev/null
    fi
    pkill -u "$ROOM_USER" > /dev/null 2>&1
    pkill -f "$room/serve.py" > /dev/null 2>&1
}

# =================================================================================================================================
# The quick start (installer/install.sh with no config, read from a pipe as the one-line command reads it)
# =================================================================================================================================
check_quick() {
    local installer="$SOURCE/installer/install.sh" address

    # quick_refused WORDS OPTIONS...: the installer, read from a pipe with OPTIONS, must end with exit code 1, say WORDS and leave every
    # file as it was
    quick_refused() {
        local words="$1" before after output code
        shift
        before=$(snapshot)
        output=$(bash -s -- --user "$ROOM_USER" "$@" < "$installer" 2>&1)
        code=$?
        after=$(snapshot)
        [[ $code -eq 1 ]] || { echo "exit code $code, not 1"; echo "$output" | tail -n 5; return 1; }
        grep -qF -- "$words" <<< "$output" || { echo "it did not say: $words"; echo "$output" | tail -n 5; return 1; }
        [[ "$before" == "$after" ]] || { echo "files appeared or went:"; diff <(echo "$before") <(echo "$after") | head -n 10; return 1; }
    }

    say "The one-line command: the installer read from a pipe"
    mkdir -p /run/systemd/system          # the container passes for a machine systemd runs
    piped_help() { bash -s -- --help < "$installer" | grep -q -- "--name NAME"; }
    check "read from a pipe, the installer runs and takes its options (--help)" piped_help
    check "a name that cannot be a room's is refused before anything is changed" quick_refused "--name needs the room's name" --name "  "
    check "--name with --config is refused before anything is changed" quick_refused "Use one of the two" --name "Board room" --config /root/room.yaml
    check "the commands a container lacks were not asked for anything yet" test ! -s "$STUB_LOG"

    say "The install with no config (several minutes: packages, the room software, the meeting browser)"
    install_quick() {
        CROOM_REPO="$SOURCE" bash -s -- --user "$ROOM_USER" --name "Board room" < "$installer" > "$INSTALL_LOG" 2>&1 || { tail -n 40 "$INSTALL_LOG"; return 1; }
        grep -q "Croom installation complete" "$INSTALL_LOG"
    }
    check "the installer finishes, with no config given and no file edited" install_quick
    if [[ $FAILED -ne 0 ]]; then
        finish
    fi

    say "What it left"
    the_config_is_a_single_rooms() {
        runuser -u "$ROOM_USER" -- /opt/croom/venv/bin/python -c '
import logging, yaml
from croom.core.config import load_config
seen = []
logging.getLogger("croom.core.config").addHandler(type("Keep", (logging.Handler,), {"emit": lambda self, record: seen.append(record.getMessage())})())
config = load_config("/etc/croom/config.yaml")
found = (config.room.name, config.dashboard.enabled, config.calendar.providers, config.meeting.google_profile_dir, config.meeting.platforms, config.tv.enabled, config.control.port)
print(found, seen)
assert found == ("Board room", False, [], "/var/lib/croom/meet-profile", ["zoom", "google_meet"], False, 8080), found
assert not seen, seen
assert yaml.safe_load(open("/etc/croom/config.yaml"))["room"]["name"] == "Board room"'
    }
    check "the config is a single room's: its name, no dashboard, no calendar, no TV control, and it loads without a word" the_config_is_a_single_rooms
    check "the config is the room user's, with the copy the helper restores" bash -c 'cmp -s /etc/croom/config.yaml /etc/croom/config.yaml.good && [[ "$(stat -c %U:%a /etc/croom/config.yaml)" == '"$ROOM_USER"':640 ]]'
    check "the room is marked as on its first run, by a file its own user can remove" bash -c '[[ "$(stat -c %U:%s /var/lib/croom/first-run)" == '"$ROOM_USER"':0 ]] && runuser -u '"$ROOM_USER"' -- test -w /var/lib/croom'
    check "the Google profile folder is the room user's alone" bash -c '[[ "$(stat -c %U:%a /var/lib/croom/meet-profile)" == '"$ROOM_USER"':700 ]]'
    check "the installer's last words are a reboot and the TV, and no file to edit" bash -c 'grep -q "Reboot this PC: sudo reboot" '"$INSTALL_LOG"' && grep -q "the TV says where to open the room page" '"$INSTALL_LOG"' && ! grep -qi "edit the configuration\|Edit configuration\|enrollment token" '"$INSTALL_LOG"
    check "croom.service and croom-admin.service are written and enabled" bash -c 'test -f /etc/systemd/system/croom.service -a -f /etc/systemd/system/croom-admin.service && grep -qx "systemctl enable croom.service" '"$STUB_LOG"' && grep -qx "systemctl enable --now croom-admin.service" '"$STUB_LOG"

    start_the_room

    say "The room on its first run"
    address=$(hostname -I | awk '{print $1}')
    curl -fs --max-time 5 http://127.0.0.1:8080/api/setup > /opt/croom-check/setup.json
    on_its_first_run() { [[ "$(json_of /opt/croom-check/status.json 'd["setup"]["first_run"], d["room"]["name"], d["calendar"]["connected"], d["platforms"]')" == "(True, 'Board room', False, ['zoom', 'google_meet'])" ]]; }
    check "the room says it is on its first run, under its name, with no calendar and both platforms" on_its_first_run
    where_the_page_is() { [[ "$(json_of /opt/croom-check/setup.json 'd["addresses"]["url"], d["addresses"]["name_url"], len(d["addresses"]["qr"])')" == "('http://$address:8080/', None, 25)" ]] || { cat /opt/croom-check/setup.json; return 1; }; }
    check "the room gives its own address and port ($address:8080) with its QR code, and no .local name on a system without Avahi" where_the_page_is
    nothing_is_set_up() { [[ "$(json_of /opt/croom-check/setup.json 'd["items"]')" == "{'pin': False, 'google': False, 'zoom': False, 'calendar': False, 'tv': False}" ]] || { cat /opt/croom-check/setup.json; return 1; }; }
    check "Get started reads the room: no PIN, not signed in to Google, no Zoom keys, no calendar, no TV" nothing_is_set_up
    # The two pages, in the room's own meeting browser without a window: what a phone and the TV draw from this room
    # The pictures are taken by the room's user, who cannot write in the report folder (it is the runner's): they go to a folder of
    # that user's own, and are copied to the report afterwards, whether the check passed or not.
    the_pages_show_it() {
        local pictures="" code=0
        if [[ -n "$REPORT_DIR" ]]; then
            pictures=$(runuser -u "$ROOM_USER" -- mktemp -d)
        fi
        look_at_the_pages "$pictures" || code=$?
        if [[ -n "$pictures" ]]; then
            cp "$pictures"/*.png "$REPORT_DIR/" 2>/dev/null
        fi
        return $code
    }
    look_at_the_pages() {
        runuser -u "$ROOM_USER" -- env PLAYWRIGHT_BROWSERS_PATH=/opt/croom/browsers /opt/croom/venv/bin/python - "$address" "$1" << 'PYTHON'
import sys
from playwright.sync_api import sync_playwright
address, report = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
    tv = browser.new_page(viewport={"width": 1920, "height": 1080})
    tv.goto("http://127.0.0.1:8080/tv", wait_until="networkidle")
    tv.wait_for_selector("#first-run:not([hidden])", timeout=15000)
    tv.wait_for_function("document.getElementById('first-run-url').innerText.includes(':8080')", timeout=15000)
    shown = tv.inner_text("#first-run-url")
    assert shown == f"http://{address}:8080", shown
    assert tv.inner_text("#first-run-room") == "Board room" and not tv.is_visible("#headline") and not tv.is_visible("#first-run-name")
    # The QR code beside it, read by OpenCV's own reader from a picture of what the page drew
    import cv2, numpy
    code = cv2.imdecode(numpy.frombuffer(tv.locator("#first-run-qr").screenshot(), numpy.uint8), cv2.IMREAD_GRAYSCALE)
    scanned = cv2.QRCodeDetector().detectAndDecode(code)[0]
    assert scanned == f"http://{address}:8080/", scanned
    assert tv.evaluate("document.documentElement.scrollWidth <= innerWidth && document.getElementById('first-run').getBoundingClientRect().bottom <= innerHeight")
    if report:
        tv.screenshot(path=f"{report}/first-run-tv.png")
    for width, height, name in ((1280, 800, "table"), (390, 844, "phone")):
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto("http://127.0.0.1:8080/", wait_until="networkidle")
        page.wait_for_selector("#setup:not([hidden])", timeout=15000)
        rows = page.eval_on_selector_all(".setup-row:not([hidden]) .setup-item", "rows => rows.map(r => [r.dataset.item, r.dataset.done, r.querySelector('.setup-state').innerText])")
        assert rows == [["google", "false", "Not signed in"], ["zoom", "false", "Not added"], ["pin", "false", "Not chosen"],
                        ["calendar", "false", "Not connected"], ["tv", "false", "Not paired"]], rows
        assert "cannot join a call yet" in page.inner_text("#setup-lead")
        assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
        if width == 1280:
            assert page.evaluate("document.documentElement.scrollHeight <= document.documentElement.clientHeight && document.querySelector('main').scrollHeight <= document.querySelector('main').clientHeight")
        if report:
            page.screenshot(path=f"{report}/get-started-{name}.png", full_page=True)
    print(shown, rows)
    browser.close()
PYTHON
    }
    check "the TV page says where the room page is, in type and as a QR code that reads back, and the room page shows Get started (1280 by 800, and a phone)" the_pages_show_it
    screenshot_the_tv first-run-desktop

    say "A join before anything is set up says what the room lacks (a Meet code nobody has: Google is asked once)"
    told_what_it_lacks() {
        local _ state=""
        curl -fs --max-time 10 -H 'Content-Type: application/json' -d '{"url": "abc-defg-hij"}' http://127.0.0.1:8080/api/meeting/join > /dev/null || return 1
        for _ in $(seq 1 60); do
            sleep 2
            curl -fs --max-time 3 http://127.0.0.1:8080/api/status > /opt/croom-check/status-join.json || continue
            state=$(json_of /opt/croom-check/status-join.json 'd["meeting"]["state"]')
            [[ "$state" == "error" ]] && break
        done
        json_of /opt/croom-check/status-join.json 'd["meeting"]["error"]'
        [[ "$state" == "error" ]] && json_of /opt/croom-check/status-join.json 'd["meeting"]["error"]' | grep -q "^The room is not signed in to Google, which Google Meet needs: open Options, Settings, Meetings, then Sign in to Google\." \
            && [[ "$(json_of /opt/croom-check/status-join.json 'd["setup"]["first_run"]')" == "True" ]] && test -e /var/lib/croom/first-run
    }
    if [[ -n "${CHECK_ONLINE_JOIN:-}" ]]; then
        check "a Google Meet join on a room that is not signed in fails with what to do first, and the room is still on its first run" told_what_it_lacks
        curl -fs --max-time 10 -H 'Content-Type: application/json' -d '{}' http://127.0.0.1:8080/api/meeting/leave > /dev/null
        sleep 3
    fi

    say "The log of a room with no dashboard, no calendar and no TV control"
    cp /opt/croom-check/agent.log /opt/croom-check/agent-at-start.log
    quiet_about_what_it_lacks() {
        ! grep -iE "dashboard|calendar" /opt/croom-check/agent-at-start.log || { echo "the log speaks of a dashboard or a calendar the room does not have"; return 1; }
        ! grep -E " - (ERROR|CRITICAL) - " /opt/croom-check/agent-at-start.log | grep -v "Join failed\|Failed to join" || { echo "the log has errors"; return 1; }
    }
    check "the room's log says nothing of a dashboard or a calendar, and has no error" quiet_about_what_it_lacks

    say "The room's .local name, once the system answers for it (Avahi, as Raspberry Pi OS runs it)"
    with_avahi() {
        local name _ found=""
        name="$(hostname).local"
        apt-get install -y -qq --no-install-recommends avahi-daemon > /opt/croom-check/avahi-install.log 2>&1 || { tail -n 5 /opt/croom-check/avahi-install.log; return 1; }
        mkdir -p /run/avahi-daemon
        sed -i 's/^#\?enable-dbus=.*/enable-dbus=no/' /etc/avahi/avahi-daemon.conf
        avahi-daemon --daemonize --no-chroot > /opt/croom-check/avahi.log 2>&1 || { cat /opt/croom-check/avahi.log; return 1; }
        for _ in $(seq 1 30); do          # Avahi takes a few seconds to claim its name; the room keeps an address 15 seconds
            sleep 2
            curl -fs --max-time 5 http://127.0.0.1:8080/api/setup > /opt/croom-check/setup-avahi.json || continue
            found=$(json_of /opt/croom-check/setup-avahi.json 'd["addresses"]["name_url"]')
            [[ "$found" == "http://$name:8080/" ]] && return 0
        done
        echo "the room gave $found, not http://$name:8080/"
        cat /opt/croom-check/setup-avahi.json
        return 1
    }
    check "with Avahi running the room also gives its .local name, which Avahi itself resolves to this device" with_avahi

    say "Hiding Get started ends the first run, for good"
    hidden_for_good() {
        [[ "$(curl -fs --max-time 5 -H 'Content-Type: application/json' -d '{}' http://127.0.0.1:8080/api/setup/dismiss)" == '{"first_run": false}' ]] || return 1
        curl -fs --max-time 5 http://127.0.0.1:8080/api/status > /opt/croom-check/status-hidden.json
        [[ "$(json_of /opt/croom-check/status-hidden.json 'd["setup"]["first_run"]')" == "False" ]] && test ! -e /var/lib/croom/first-run
    }
    check "hiding the list ends the first run at the room and removes the mark" hidden_for_good
    quiet_since_the_start() {
        local lines
        lines=$(grep -vc "Join failed\|Failed to join\|Meet pre-join" /opt/croom-check/agent.log)
        [[ "$lines" -le "$(grep -vc "Join failed\|Failed to join\|Meet pre-join" /opt/croom-check/agent-at-start.log)" ]] || { echo "the log grew while the room was idle:"; tail -n 10 /opt/croom-check/agent.log; return 1; }
    }
    check "the log did not grow while the room sat idle: nothing is retried" quiet_since_the_start
    if [[ -n "$REPORT_DIR" ]]; then
        cp /opt/croom-check/*.log /opt/croom-check/*.json /etc/croom/config.yaml "$REPORT_DIR/" 2>/dev/null
    fi
    pkill -u "$ROOM_USER" > /dev/null 2>&1
    pkill -f "croom.admin --owner" > /dev/null 2>&1
    pkill avahi-daemon > /dev/null 2>&1
    sleep 2

    say "Running the installer again keeps the room as it is"
    cp /etc/croom/config.yaml /opt/croom-check/config-before.yaml
    second_quick_run() {
        CROOM_REPO="$SOURCE" bash -s -- --user "$ROOM_USER" < "$installer" > /opt/croom-check/install-2.log 2>&1 || { tail -n 30 /opt/croom-check/install-2.log; return 1; }
        cmp -s /opt/croom-check/config-before.yaml /etc/croom/config.yaml || { echo "the config was changed"; return 1; }
        test ! -e /var/lib/croom/first-run || { echo "the first run came back"; return 1; }
        grep -q "Configuration already exists, skipping" /opt/croom-check/install-2.log || { echo "it did not say the config was kept"; return 1; }
        ! grep -q "follow Get started there" /opt/croom-check/install-2.log || { echo "it spoke of a first run"; return 1; }
        [[ "$(find /opt/croom/releases -mindepth 1 -maxdepth 1 -type d | wc -l)" == 2 ]] || { echo "not two releases kept:"; ls /opt/croom/releases; return 1; }
    }
    check "a second run finishes, keeps the config and two releases, and does not bring the first run back" second_quick_run
}

# =================================================================================================================================
# The package (packaging/build-deb.sh): the installer as a .deb, through apt install, croom-setup, a newer package, remove and purge
# =================================================================================================================================
check_package() {
    local dist=/opt/croom-check/dist package="${PACKAGE:-}" newer version home system
    home=$(getent passwd "$ROOM_USER" | cut -d: -f6)
    system="$(uname -m):$(. /etc/os-release; echo "$ID:$VERSION_CODENAME")"

    say "The package"
    mkdir -p "$dist"
    # apt runs a package's scripts with a PATH of its own, whatever its caller's: DPkg::Path, which is /usr/sbin:/usr/bin:/sbin:/bin
    # on Debian 12, Debian 13 and Ubuntu 24.04 (apt-config dump DPkg::Path). The stand-ins for what a container lacks are first on
    # the caller's PATH only, so the package's scripts would never reach them. Here apt is given the same PATH with the stand-ins'
    # folder in front: what postrm asks of systemd is then written down, as what the installer asks is.
    apt_get() { apt-get -o DPkg::Path="$STUB_DIR:/usr/sbin:/usr/bin:/sbin:/bin" "$@"; }
    if [[ -z "$package" ]]; then
        package=$(CROOM_PACKAGE_VERSION="${CROOM_PACKAGE_VERSION:-0.0.1~check}" bash /src/packaging/build-deb.sh "$dist") || { echo "the package could not be built"; exit 2; }
    else
        cp "$package" "$dist/" || { echo "the package given as PACKAGE could not be read: $package"; exit 2; }
        package="$dist/$(basename "$package")"
    fi
    version=$(dpkg-deb --field "$package" Version)
    echo "$package (version $version)"
    # A later build of the same checkout, for the upgrade: a version apt must read as newer than the first
    newer=$(CROOM_PACKAGE_VERSION="$version+later" bash /src/packaging/build-deb.sh "$dist/newer") || { echo "the later package could not be built"; exit 2; }

    say "apt installs it (its dependencies come with it)"
    apt_installs() {
        local try
        for try in 1 2 3; do
            apt-get update > /opt/croom-check/apt-update.log 2>&1 && break
            sleep $((try * 10))
        done
        apt_get install -y "$package" > /opt/croom-check/apt-install.log 2>&1 || { tail -n 30 /opt/croom-check/apt-install.log; return 1; }
        [[ "$(dpkg-query -W -f='${db:Status-Abbrev}${Version}' croom)" == "ii $version" ]]
    }
    check "apt installs the package with what it depends on" apt_installs
    if [[ $FAILED -ne 0 ]]; then
        finish
    fi
    check "the installer in it is this checkout's, byte for byte, and croom-setup is a command" bash -c 'cmp /usr/share/croom/installer/install.sh /src/installer/install.sh && [[ "$(command -v croom-setup)" == /usr/sbin/croom-setup ]]'
    check "it came with a Python that makes a venv, a compiler with the kernel's headers, git and curl" bash -c 'python3 -c "import sys, venv, ensurepip; assert sys.version_info >= (3, 11)" && command -v gcc git curl >/dev/null && test -f /usr/include/linux/input.h'
    check "it brought no desktop, no browser and no sound: those are the installer's to add, after its checks" bash -c 'for p in lightdm labwc kanshi pipewire chromium pulseaudio; do ! dpkg -s $p >/dev/null 2>&1 || { echo "$p was installed"; exit 1; }; done'
    check "installing it made no room and asked systemd nothing" bash -c 'test ! -e /opt/croom -a ! -e /etc/croom -a ! -e /var/lib/croom -a ! -e /etc/systemd/system/croom.service && test ! -s '"$STUB_LOG"
    check "dpkg lists no file where a room keeps its software, its settings or its data" bash -c '! dpkg -L croom | grep -E "^/(opt|etc|var|lib/systemd|usr/lib/systemd)"'
    check "it says what to run next: sudo croom-setup" grep -q "croom: the installer is in place. This machine is not a room yet" /opt/croom-check/apt-install.log
    check "croom-setup --help is the installer's, under the name that was typed" bash -c 'out=$(croom-setup --help); grep -q "^Usage: croom-setup \[options\]" <<< "$out" && grep -q -- "--name NAME" <<< "$out"'

    case "$system" in
        x86_64:debian:trixie|x86_64:ubuntu:noble)
            package_whole_life "$newer" "$version" "$home" ;;
        x86_64:*)
            package_on_a_system_the_installer_refuses ;;
        *)
            say "Not a PC ($system): a Raspberry Pi's steps are not run in a container"
            check "croom-setup's installer takes this machine for a Raspberry Pi's kind, not a PC's" bash -c 'source /usr/share/croom/installer/install.sh; [[ "$(room_computer "$(uname -m)" "")" == pi ]]' ;;
    esac

    say "apt purge leaves nothing of the package or of a room"
    purged() {
        local path
        apt_get purge -y croom > /opt/croom-check/apt-purge.log 2>&1 || { tail -n 20 /opt/croom-check/apt-purge.log; return 1; }
        ! dpkg-query -W -f='${db:Status-Abbrev}' croom 2>/dev/null | grep -q . || { echo "dpkg still knows the package: $(dpkg-query -W -f='${db:Status-Abbrev}' croom)"; return 1; }
        for path in /usr/sbin/croom-setup /usr/share/croom /usr/share/doc/croom /opt/croom /etc/croom /var/lib/croom /var/lib/croom-admin /var/log/croom \
            /etc/systemd/system/croom.service /etc/systemd/system/croom-admin.service /etc/udev/rules.d/99-croom-uinput.rules \
            /etc/modules-load.d/croom-uinput.conf /etc/systemd/journald.conf.d/90-croom.conf /etc/lightdm/lightdm.conf.d/50-croom.conf \
            /etc/apparmor.d/croom-chromium; do
            [[ ! -e "$path" && ! -L "$path" ]] || { echo "$path is still there"; return 1; }
        done
    }
    check "after apt purge: no command, no installer, no software, no settings, no data, no unit, none of the installer's small system files" purged
    if [[ -n "$REPORT_DIR" ]]; then
        cp /opt/croom-check/*.log "$REPORT_DIR/" 2>/dev/null
    fi
}

# Debian 12, or any release the installer does not set a PC up on: the package installs, and croom-setup refuses before it changes anything
package_on_a_system_the_installer_refuses() {
    say "A system the installer cannot set up: croom-setup refuses it, as the installer does"
    mkdir -p /run/systemd/system
    setup_refused() {
        local before after output code
        before=$(snapshot)
        output=$(croom-setup --user "$ROOM_USER" 2>&1)
        code=$?
        after=$(snapshot)
        [[ $code -eq 1 ]] || { echo "exit code $code, not 1"; echo "$output" | tail -n 5; return 1; }
        grep -qF "Debian 13 (trixie) or Ubuntu 24.04 LTS" <<< "$output" || { echo "$output" | tail -n 5; return 1; }
        grep -qF "nothing on this PC was changed" <<< "$output" || { echo "its last words did not say that nothing was changed"; return 1; }
        [[ "$before" == "$after" ]] || { echo "files appeared or went:"; diff <(echo "$before") <(echo "$after") | head -n 10; return 1; }
    }
    check "croom-setup refuses this system and leaves every file as it was" setup_refused
    check "the commands a container lacks were asked for nothing" test ! -s "$STUB_LOG"
}

# Debian 13 and Ubuntu 24.04: croom-setup, the room, a newer package, remove, the room again
package_whole_life() {
    local newer="$1" version="$2" home="$3"

    say "croom-setup refuses before anything is changed, as the installer does"
    setup_refused_without_systemd() {
        local before after output code
        before=$(snapshot)
        output=$(croom-setup --user "$ROOM_USER" 2>&1)
        code=$?
        after=$(snapshot)
        [[ $code -eq 1 ]] && grep -qF "systemd is not running this system" <<< "$output" && grep -qF "nothing on this PC was changed" <<< "$output" || { echo "exit code $code"; echo "$output" | tail -n 5; return 1; }
        [[ "$before" == "$after" ]] || { echo "files appeared or went:"; diff <(echo "$before") <(echo "$after") | head -n 10; return 1; }
    }
    check "a system without systemd is refused by croom-setup, and every file is as it was" setup_refused_without_systemd
    mkdir -p /run/systemd/system          # from here on the container passes for a machine systemd runs

    say "croom-setup (several minutes: packages, the room software, the meeting browser)"
    INSTALL_LIMIT_S=${INSTALL_LIMIT_S:-720}
    set_up() {
        local code=0 log="$1"
        shift
        CROOM_REPO="$SOURCE" timeout "$INSTALL_LIMIT_S" croom-setup --user "$ROOM_USER" "$@" > "$log" 2>&1 || code=$?
        if [[ $code -ne 0 ]]; then
            [[ $code -eq 124 ]] && echo "croom-setup did not finish within $INSTALL_LIMIT_S seconds. Its last lines:"
            tail -n 40 "$log"
            return 1
        fi
        grep -q "Croom installation complete" "$log"
    }
    check "croom-setup finishes, with no config given and no file edited" set_up "$INSTALL_LOG" --name "Board room"
    if [[ $FAILED -ne 0 ]]; then
        finish
    fi
    release_is_linked() {
        local target
        target=$(readlink /opt/croom/venv) && [[ "$target" =~ ^releases/[^/]+/venv$ ]] && [[ -x /opt/croom/venv/bin/python ]] && [[ -s /opt/croom/VERSION ]]
    }
    check "the room software is a release, with /opt/croom/venv a link to it, as the installer leaves it" release_is_linked
    check "the releases are root's, and dpkg owns none of them" bash -c '[[ "$(stat -c %U /opt/croom/releases)" == root ]] && ! dpkg -S /opt/croom/venv /opt/croom/releases /etc/croom/config.yaml 2>/dev/null | grep -q .'
    check "the room's config is a single room's, marked as on its first run" bash -c 'grep -q "name: \"Board room\"" /etc/croom/config.yaml && test -e /var/lib/croom/first-run && cmp -s /etc/croom/config.yaml /etc/croom/config.yaml.good'
    check "croom.service and croom-admin.service are written and enabled" bash -c 'test -f /etc/systemd/system/croom.service -a -f /etc/systemd/system/croom-admin.service && grep -qx "systemctl enable croom.service" '"$STUB_LOG"' && grep -qx "systemctl enable --now croom-admin.service" '"$STUB_LOG"
    echo "the room's software and its browser take $(du -sh /opt/croom 2>/dev/null | cut -f1) under /opt/croom"

    start_the_room
    on_its_first_run() { [[ "$(json_of /opt/croom-check/status.json 'd["setup"]["first_run"], d["room"]["name"]')" == "(True, 'Board room')" ]]; }
    check "the room croom-setup installed says it is on its first run, under its name" on_its_first_run
    if [[ -n "$REPORT_DIR" ]]; then
        cp /opt/croom-check/*.log "$REPORT_DIR/" 2>/dev/null
    fi

    say "A newer package, installed over it while the room runs"
    # What an upgrade must not touch: the release the link names, the folders of the room's software, its units, its config
    room_as_it_is() {
        readlink /opt/croom/venv
        cat /opt/croom/VERSION
        find /opt/croom/releases -maxdepth 2 | sort
        sha256sum /etc/systemd/system/croom.service /etc/systemd/system/croom-admin.service /etc/croom/config.yaml /etc/croom/config.yaml.good
        stat -c '%n %U %a %Y' /opt/croom/venv/bin/python /etc/croom/config.yaml /var/lib/croom/first-run
    }
    upgraded() {
        local before asked pid
        before=$(room_as_it_is)
        asked=$(wc -l < "$STUB_LOG")
        pid=$(pgrep -u "$ROOM_USER" -f "croom.core.agent" | head -n 1)
        [[ -n "$pid" ]] || { echo "the room was not running before the upgrade"; return 1; }
        apt_get install -y "$newer" > /opt/croom-check/apt-upgrade.log 2>&1 || { tail -n 20 /opt/croom-check/apt-upgrade.log; return 1; }
        [[ "$(dpkg-query -W -f='${Version}' croom)" == "$version+later" ]] || { echo "apt did not take the later build as newer: $(dpkg-query -W -f='${Version}' croom)"; return 1; }
        [[ "$(room_as_it_is)" == "$before" ]] || { echo "the room was changed:"; diff <(echo "$before") <(room_as_it_is); return 1; }
        [[ "$(wc -l < "$STUB_LOG")" == "$asked" ]] || { echo "systemd was asked:"; tail -n "+$((asked + 1))" "$STUB_LOG"; return 1; }
        kill -0 "$pid" 2>/dev/null || { echo "the room software was stopped"; return 1; }
        curl -fs --max-time 5 -o /dev/null http://127.0.0.1:8080/api/status || { echo "the room page no longer answers"; return 1; }
        grep -q "this machine is a room already, and its software was not changed or restarted" /opt/croom-check/apt-upgrade.log || { echo "it did not say the room was left alone"; tail -n 8 /opt/croom-check/apt-upgrade.log; return 1; }
    }
    check "the newer package replaces the installer and leaves the running room as it was: its release, its units, its config, its process; systemd is asked nothing" upgraded

    say "apt remove: the machine stops being a room, and keeps the room's settings"
    # The room is still running: remove is asked of a live room, as it would be. The stand-in for systemctl stops nothing, so the
    # room is ended here afterwards, as systemd would have ended it.
    removed() {
        local asked
        asked=$(wc -l < "$STUB_LOG")
        apt_get remove -y croom > /opt/croom-check/apt-remove.log 2>&1 || { tail -n 20 /opt/croom-check/apt-remove.log; return 1; }
        [[ "$(dpkg-query -W -f='${db:Status-Abbrev}' croom)" == "rc " ]] || { echo "dpkg says: $(dpkg-query -W -f='${db:Status-Abbrev}' croom)"; return 1; }
        test ! -e /opt/croom -a ! -e /usr/sbin/croom-setup -a ! -e /etc/systemd/system/croom.service -a ! -e /etc/systemd/system/croom-admin.service -a ! -e /etc/apparmor.d/croom-chromium \
            || { echo "something of the room's software is still there"; ls -d /opt/croom /usr/sbin/croom-setup /etc/systemd/system/croom* /etc/apparmor.d/croom-chromium 2>/dev/null; return 1; }
        tail -n "+$((asked + 1))" "$STUB_LOG" > /opt/croom-check/asked-at-remove.log
        [[ "$(cat /opt/croom-check/asked-at-remove.log)" == $'systemctl disable --now croom.service\nsystemctl disable --now croom-admin.service\nsystemctl daemon-reload' ]] \
            || { echo "systemd was asked:"; cat /opt/croom-check/asked-at-remove.log; return 1; }
        grep -q "name: \"Board room\"" /etc/croom/config.yaml && test -d /var/lib/croom/meet-profile -a -d /var/lib/croom-admin || { echo "the room's settings or data went"; return 1; }
        ! grep -q "croom.tv.park_pointer\|croom.tv.keep_screen_mode" "$home/.config/labwc/autostart" && [[ "$(grep -cxF "kanshi &" "$home/.config/labwc/autostart")" == 1 ]] || { echo "the desktop's autostart:"; cat "$home/.config/labwc/autostart"; return 1; }
        test -f /etc/lightdm/lightdm.conf.d/50-croom.conf -a -f /etc/udev/rules.d/99-croom-uinput.rules && dpkg -s lightdm labwc >/dev/null 2>&1 || { echo "remove took more than the room's software"; return 1; }
        grep -q "were kept (/etc/croom, /var/lib/croom): sudo apt purge croom removes them too" /opt/croom-check/apt-remove.log
    }
    check "apt remove asks systemd to stop and disable the services, deletes them and /opt/croom, and keeps the settings, the Google sign-in's folder and the desktop" removed
    pkill -u "$ROOM_USER" > /dev/null 2>&1
    pkill -f "croom.admin --owner" > /dev/null 2>&1
    sleep 2

    say "The package and croom-setup again: the same room comes back"
    cp /etc/croom/config.yaml /opt/croom-check/config-before.yaml
    comes_back() {
        apt_get install -y "$newer" > /opt/croom-check/apt-install-2.log 2>&1 || { tail -n 20 /opt/croom-check/apt-install-2.log; return 1; }
        grep -q "This machine is not a room yet" /opt/croom-check/apt-install-2.log || { echo "it did not say the machine is not a room"; return 1; }
        set_up /opt/croom-check/install-2.log || return 1
        cmp -s /opt/croom-check/config-before.yaml /etc/croom/config.yaml || { echo "the config was changed"; return 1; }
        grep -q "Configuration already exists, skipping" /opt/croom-check/install-2.log || { echo "it did not say the config was kept"; return 1; }
        release_is_linked && test -f /etc/systemd/system/croom.service -a -f /etc/systemd/system/croom-admin.service || { echo "the room is not whole"; return 1; }
        [[ "$(grep -c "croom.tv.park_pointer" "$home/.config/labwc/autostart")" == 1 ]] || { echo "the pointer is not parked once"; return 1; }
        [[ "$(grep -c "croom.tv.keep_screen_mode" "$home/.config/labwc/autostart")" == 1 ]] || { echo "the TV's mode is not watched once"; return 1; }
        /opt/croom/venv/bin/python -m croom.admin --check
    }
    check "installed again and set up again, the room is back with the config it had, and its helper's own check passes" comes_back
}

case "$MODE" in
    kiosk) check_kiosk ;;
    quick) check_quick ;;
    package) check_package ;;
    *) check_room ;;
esac
finish
