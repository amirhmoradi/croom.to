"""
The quick start (docs/quick-start.md), the README's lead to it and the reference's "A room's first run", held to the installer, the
room software and the pages: the one command, the option, the config the installer writes, the names on the screens, the routes, the
file, the numbers, and above all what is said to need an account and what is said not to have been tried.
"""

import re
from pathlib import Path

from croom.control import service
from croom.control import qr
from croom.control.addresses import AVAHI_SOCKET
from croom.settings.pin import PinStore

REPO = Path(__file__).resolve().parents[3]
QUICK = (REPO / "docs" / "quick-start.md").read_text(encoding="utf-8")
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
FRONT = (REPO / "README.md").read_text(encoding="utf-8")
INSTALL = (REPO / "installer" / "install.sh").read_text(encoding="utf-8")
CHECK = (REPO / ".github" / "scripts" / "pc_install_check.sh").read_text(encoding="utf-8")
CI = (REPO / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
STATIC = REPO / "src" / "croom" / "control" / "static"
SETUP_JS = (STATIC / "setup.js").read_text(encoding="utf-8")
TV_HTML = (STATIC / "tv.html").read_text(encoding="utf-8")
TV_JS = (STATIC / "tv.js").read_text(encoding="utf-8")
INDEX = (STATIC / "index.html").read_text(encoding="utf-8")
PAGES_JS = (STATIC / "settings-pages.js").read_text(encoding="utf-8")
ONE_LINE = "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash"


def squash(text):
    return re.sub(r"\s+", " ", text)


def section(title, text=REFERENCE):
    """A `## ` section of the reference, to its next `## ` heading."""
    start = text.index(f"\n## {title}\n")
    end = text.find("\n## ", start + 1)
    return squash(text[start:end if end != -1 else len(text)])


FIRST_RUN = section("A room's first run")
QUICK_FLAT = squash(QUICK)


def test_the_front_page_leads_to_the_quick_start_before_the_fleets_path():
    assert "### Quick start: one room" in FRONT and "### Several rooms" in FRONT
    assert FRONT.index("## Set up a room") < FRONT.index("### Quick start: one room") < FRONT.index("### Several rooms") < FRONT.index("Five guides take a room")
    assert "[Quick start](#quick-start-one-room)" in FRONT and "**[The quick start](docs/quick-start.md)**" in FRONT
    assert "- **[Quick start](docs/quick-start.md)**" in FRONT
    assert "sudo bash installer/install.sh --config ~/room.yaml" in FRONT             # the fleet's path is still there, as it was
    assert "[the quick start](quick-start.md)" in REFERENCE and "(#a-rooms-first-run)" in REFERENCE


def test_the_one_command_is_the_same_everywhere_and_installs_from_the_projects_own_repository():
    for name, text in (("quick start", QUICK), ("README", FRONT), ("reference", REFERENCE)):
        assert ONE_LINE in text, name
    assert 'DEFAULT_REPO="git+https://github.com/amirhmoradi/croom.to.git"' in INSTALL   # the script the address serves installs this repository
    assert (REPO / "installer" / "install.sh").is_file()                                 # and is at the path the address names
    for text in (QUICK, FRONT):
        assert f"{ONE_LINE}\nsudo reboot\n" in text                                      # one command and one reboot
    assert '| sudo bash -s -- --name "Board room"' in QUICK and '| sudo bash -s -- --name "Board room"' in FIRST_RUN


def test_the_installer_runs_when_it_is_read_from_a_pipe():
    """What the one command depends on (tests/unit/installer/test_install_quick.py runs it)."""
    assert 'if [[ "$FROM_PIPE" == "yes" || "${BASH_SOURCE[0]}" == "${0}" ]]; then' in INSTALL
    assert "The script knows it is read from a pipe, where bash names no source file." in FIRST_RUN


def test_the_options_named_are_the_installers():
    assert "--name)" in INSTALL and "--user)" in INSTALL
    assert "`--name NAME`" in REFERENCE and "bash installer/install.sh --user <name>" in QUICK
    assert "one line, 80 characters at most" in FIRST_RUN and "(( ${#name} > 80 ))" in INSTALL
    assert "`--name` with `--config` is refused, because the file names its own room" in FIRST_RUN
    assert "with --config the room's name is the file's own" in INSTALL
    assert "the first part of its hostname, or **Conference Room** when it has none" in FIRST_RUN
    assert 'name=${name%%.*}' in INSTALL and 'name="Conference Room"' in INSTALL


def test_the_config_described_is_the_one_the_installer_writes():
    stock = INSTALL.split("create_config() {", 1)[1].split("\n}\n", 1)[0]
    assert "`dashboard.enabled` is `false`" in FIRST_RUN and "dashboard:\n  enabled: false" in stock
    assert "`calendar.providers` is empty (no calendar)" in FIRST_RUN and "calendar:\n  providers: []" in stock
    assert "`tv.enabled` is `false`" in FIRST_RUN and "\ntv:" not in stock                # no tv section: the config's own default, off
    assert "`meeting.google_profile_dir` is `/var/lib/croom/meet-profile`" in FIRST_RUN and "google_profile_dir: /var/lib/croom/meet-profile" in stock
    assert service.DEFAULT_GOOGLE_PROFILE == "/var/lib/croom/meet-profile"
    assert "the platforms are Zoom and Google Meet" in FIRST_RUN and "platforms:\n    - zoom\n    - google_meet" in stock
    assert "Zoom keys given to the installer with `--zoom-credentials FILE` are the room's from that start too" in FIRST_RUN
    assert "(`/etc/croom/zoom-credentials.json`)" in FIRST_RUN and 'CONFIG_DIR="/etc/croom"' in INSTALL
    assert 'zoom_credentials_path: %s' in stock and '"$CONFIG_DIR/zoom-credentials.json"' in stock
    assert "one room, no dashboard, no calendar, no TV control" in QUICK_FLAT
    assert "Running it again later updates the software and keeps your settings." in QUICK_FLAT
    assert 'log "Configuration already exists, skipping"' in INSTALL


def test_the_mark_is_the_file_the_installer_leaves_and_the_room_software_reads():
    assert "`/var/lib/croom/first-run`" in FIRST_RUN and ': > "$DATA_DIR/first-run"' in INSTALL and 'DATA_DIR="/var/lib/croom"' in INSTALL
    assert '"first_run_file": str(data_dir / "first-run")' in (REPO / "src" / "croom" / "control" / "service.py").read_text(encoding="utf-8")
    assert "A room given its config with `--config`, a room that was installed before, and a second run of the installer are as they always were." in FIRST_RUN
    assert "`sudo -u <user> touch /var/lib/croom/first-run`, then `sudo systemctl restart croom`" in FIRST_RUN


def test_the_tvs_words_are_the_pages():
    for words in ("Set up this room",):
        assert f"**{words}**" in QUICK and f"**{words}**" in FIRST_RUN and f">{words}<" in TV_HTML, words
    assert '"This device has no network address yet"' in FIRST_RUN and 'const NO_ADDRESS = "This device has no network address yet.' in TV_JS
    assert "the TV asks every 10 seconds" in FIRST_RUN and "const SETUP_EVERY_MS = 10000;" in TV_JS
    assert f"(`{AVAHI_SOCKET}`)" in FIRST_RUN and AVAHI_SOCKET == "/run/avahi-daemon/socket"
    assert "Raspberry Pi OS runs Avahi. A PC installed without a desktop does not, and its TV shows the address alone." in FIRST_RUN
    assert "A PC installed without a desktop has no such name, and the TV shows the address alone." in QUICK_FLAT
    assert "avahi" not in INSTALL.lower()                                              # the installer adds no Avahi: the name is shown where the system has it


def test_the_qr_code_is_the_room_softwares_own_and_adds_no_library():
    assert "with the same address as a QR code beside it" in QUICK_FLAT and "point your phone's camera at the code" in QUICK_FLAT
    assert "the TV shows the address of the room page in large type, and as a QR code" in FRONT
    assert "the room software makes it itself (`croom.control.qr`, with no library added)" in FIRST_RUN
    assert "An address longer than 106 bytes has no code." in FIRST_RUN and qr.MAX_BYTES == 106
    assert "the tests read it back with OpenCV's reader" in FIRST_RUN
    assert "cv2.QRCodeDetector().detectAndDecode" in (REPO / "tests" / "unit" / "control" / "test_qr.py").read_text(encoding="utf-8")
    project = (REPO / "pyproject.toml").read_text(encoding="utf-8")
    assert '"opencv-python-headless>=4.8.0"' in project                                # the reader is a dependency the room software had already
    for library in ("qrcode", "segno", "pyqrcode", "zxing", "pyzbar"):
        assert library not in project, library
    assert 'id="first-run-qr"' in TV_HTML and "function drawCode(rows)" in TV_JS
    assert "`qr`, the code's rows of `1` and `0`" in FIRST_RUN


def test_get_starteds_rows_are_the_pages_in_its_order():
    rows = re.findall(r'\{ key: "(\w+)", title: "([^"]+)", why: "([^"]+)"', SETUP_JS)
    assert [key for key, _, _ in rows] == ["google", "zoom", "pin", "calendar", "tv"]
    table = QUICK.split("| Row | What it is for |", 1)[1].split("\n\n", 1)[0]
    assert re.findall(r"\| \*\*([^*]+)\*\* \| ([^|]+) \|", table) == [(title, why) for _, title, why in rows]
    for _, title, _ in rows:
        assert f"**{title}**" in FIRST_RUN, title
    assert ">Get started<" in INDEX and "**Get started**" in QUICK and "**Get started**" in FRONT and "Get started" in INSTALL
    assert ">Hide this list<" in INDEX and "**Hide this list** (two taps)" in QUICK_FLAT and "taps **Hide this list** twice" in FIRST_RUN
    assert "read from the room every 5 seconds" in FIRST_RUN and "const EVERY_MS = 5000;" in SETUP_JS


def test_the_steps_of_the_first_call_name_the_buttons_as_the_page_has_them():
    for words, where in (("Sign in to Google", PAGES_JS), ("Type the keys", PAGES_JS), ("Save the keys", PAGES_JS), ("Type on the TV", INDEX),
                         ("Done", INDEX), ("Join with a link", INDEX), ("Restart now", (STATIC / "settings-form.js").read_text(encoding="utf-8"))):
        assert f"**{words}**" in QUICK and words in where, words
    assert "a PIN of 4 to 8 digits" in QUICK and "4 to 8 digits" in (STATIC / "settings.js").read_text(encoding="utf-8")
    assert "`sudo rm /var/lib/croom/settings-pin.json`" in QUICK and PinStore is not None
    assert "`abc-defg-hij`" in QUICK and "Meet code" in INDEX


def test_a_failed_joins_first_words_are_the_room_softwares():
    for hint in (service.SIGN_IN_TO_GOOGLE_HINT, service.ADD_ZOOM_KEYS_HINT):
        assert f'"{hint}"' in FIRST_RUN, hint
    assert "A room past its first run is told the platform's words alone, as before." in FIRST_RUN


def test_the_routes_named_are_the_room_softwares():
    code = (REPO / "src" / "croom" / "control" / "service.py").read_text(encoding="utf-8")
    assert "`GET /api/setup`" in FIRST_RUN and 'add_get("/api/setup", self._handle_setup)' in code
    assert "`POST /api/setup/dismiss`" in FIRST_RUN and 'add_post("/api/setup/dismiss", self._handle_setup_dismiss)' in code
    assert '`setup`, `{"first_run": true}` or `false`' in FIRST_RUN and '"setup": {"first_run": self._first_run}' in code
    assert "`pin`, `google`, `zoom`, `calendar` and `tv`" in FIRST_RUN
    assert "tells no secret: not the Google address, not a key, not the PIN" in FIRST_RUN
    assert "`GET /api/setup` and `POST /api/setup/dismiss` are open on the LAN as the status is" in REFERENCE


def test_it_says_what_needs_an_account_and_promises_no_join_without_one():
    """AGENTS.md rule 5: say what is true. A new room joins nothing until it is signed in to Google or has Zoom keys."""
    assert "Without either, the room starts and shows its pages, but it joins no call." in QUICK_FLAT
    assert "Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client." in QUICK_FLAT
    assert "The project's rooms use a Google Workspace user. A personal Google account has not been tried." in QUICK_FLAT
    assert "They come from an app you create with a Zoom developer account" in QUICK_FLAT
    assert "Meetings hosted by another account also need Zoom's review of your app" in QUICK_FLAT
    assert "The first call needs one of two things: the room signed in to a Google account, to join Google Meet, or Zoom Meeting SDK keys, to join Zoom." in FRONT
    lead = FRONT.split("### Quick start: one room", 1)[1].split("### Several rooms", 1)[0]
    for text in (QUICK, lead):
        for promise in ("as a guest", "no account", "without an account", "no setup", "zero config", "Teams", "Webex"):
            assert promise not in text, promise


def test_it_says_what_has_not_been_tried():
    assert "has not been tried on real hardware by the project" in QUICK_FLAT
    assert "It is run in a Debian 13 container at every change" in QUICK_FLAT
    assert "On a PC nothing has been tried on real hardware yet." in QUICK_FLAT
    assert "The quick start itself has not been tried on real hardware by the project yet: it is run in a Debian 13 container at every change." in FRONT
    assert "**Not verified**: any of it on a Raspberry Pi or on real PC hardware, on a real TV, and a first call through it." in FIRST_RUN


def test_what_is_said_to_be_run_at_every_change_is_run_by_ci():
    assert "`.github/scripts/pc_install_check.sh quick`" in FIRST_RUN and "check_quick() {" in CHECK
    assert "mode: quick" in CI and "image: debian:trixie" in CI
    for proved in ("read from a pipe, the installer runs", "the config is a single room's", "the room's log says nothing of a dashboard or a calendar",
                   "the TV page says where the room page is, in type and as a QR code that reads back", "with Avahi running the room also gives its .local name",
                   "hiding the list ends the first run", "a second run finishes, keeps the config"):
        assert proved in CHECK, proved


def test_the_pages_open_on_the_network_are_said_to_be():
    assert "The room's pages are open on your network, over plain HTTP." in QUICK_FLAT
    assert "**Settings** is the one part behind the PIN." in QUICK_FLAT


def test_every_link_of_the_quick_start_leads_somewhere():
    targets = [t for t in re.findall(r"\]\(([^)\s]+)\)", QUICK) if not t.startswith(("#", "http://", "https://", "mailto:"))]
    assert len(targets) >= 10
    for target in targets:
        path, _, anchor = target.partition("#")
        file = (REPO / "docs" / path).resolve()
        assert file.exists(), target
        if anchor and file.suffix == ".md":
            headings = {re.sub(r"[^a-z0-9 -]", "", h.lower()).replace(" ", "-") for h in re.findall(r"^#{1,6} (.+)$", file.read_text(encoding="utf-8"), re.M)}
            assert anchor in headings, target
    for anchor in re.findall(r"\]\(#([^)]+)\)", QUICK):
        assert anchor in {re.sub(r"[^a-z0-9 -]", "", h.lower()).replace(" ", "-") for h in re.findall(r"^#{1,6} (.+)$", QUICK, re.M)}, anchor


def test_the_quick_start_is_one_page_of_short_lines():
    """One page: about a hundred lines of plain words, wrapped at 120 columns as the reference's newer sections are (a table's row and
    a command are as long as they are)."""
    lines = QUICK.splitlines()
    assert len(lines) <= 130, len(lines)
    for line in lines:
        if line.startswith(("|", "curl ", "  `", "    ")) or "](" in line:
            continue
        assert len(line) <= 122, line
