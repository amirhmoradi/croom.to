"""install-kiosk.sh with the room's HTTPS address (spec 2026-11-29 HTTPS on the room's pages, section 5.2): the table screen learns
the room's own certificate authority from the room, keeps it, and puts it where Chromium reads the authorities a user trusts.

The room is the real control service on a real HTTPS listener. Nothing here needs root, apt or a Pi; the steps that add the
authority to a certificate database need certutil (libnss3-tools) and are skipped on a machine without it."""

import json
import os
import shutil
import subprocess
from datetime import datetime, timezone

import pytest

from croom.control import authority
from tests.unit.control.https_room import RoomOnHttps
from tests.unit.control.test_page import PageServer, browser  # noqa: F401  (browser is a fixture)
from tests.unit.installer.test_install_kiosk_script import REPO, SCRIPT, me, run_bash

certutil = pytest.mark.skipif(shutil.which("certutil") is None, reason="certutil (libnss3-tools) is not on this machine")


@pytest.fixture
def room():
    with RoomOnHttps() as server:
        yield server


def url_of(room):
    return f"https://127.0.0.1:{room.https_port}/"


def fetch(room, tmp_path, fingerprint="", url=None):
    return run_bash(f"source {SCRIPT}; KIOSK_URL={url or url_of(room)}; AUTHORITY_DIR={tmp_path}/etc; "
                    f"AUTHORITY_FILE=$AUTHORITY_DIR/room-authority.pem; KIOSK_FINGERPRINT='{fingerprint}'; fetch_authority")


def test_the_installer_learns_the_rooms_authority_and_prints_its_fingerprint_to_compare(room, tmp_path):
    result = fetch(room, tmp_path)
    assert result.returncode == 0, result.stdout + result.stderr
    kept = tmp_path / "etc" / "room-authority.pem"
    assert kept.read_bytes() == room.authority_file.read_bytes()
    assert oct(kept.stat().st_mode & 0o777) == "0o644"                     # the kiosk's own user reads it (curl, in the kiosk command)
    shown = authority.fingerprint(room.authority_file.read_bytes())
    assert f"Its fingerprint: {shown}" in result.stdout
    assert "Compare it with the one the room itself shows (Options > Settings > Security on the room page" in result.stdout
    assert "PRIVATE" not in kept.read_text()


def test_with_the_fingerprint_given_the_rooms_authority_must_be_that_one(room, tmp_path):
    shown = authority.fingerprint(room.authority_file.read_bytes())
    for spelling in (shown, shown.replace(" ", ""), ":".join(shown.replace(" ", "")[i:i + 2] for i in range(0, 64, 2)).lower()):
        result = fetch(room, tmp_path, spelling)                           # as Settings shows it, without spaces, or as a phone does
        assert result.returncode == 0, result.stdout + result.stderr
        assert f"Its fingerprint is the one given with --fingerprint: {shown}" in result.stdout
    (tmp_path / "etc" / "room-authority.pem").unlink()
    wrong = "0000" + shown[4:]
    result = fetch(room, tmp_path, wrong)
    assert result.returncode == 1
    assert f"The room's authority has the fingerprint {shown}, which is not the one given with --fingerprint. Nothing was kept." in result.stderr
    assert not list((tmp_path / "etc").iterdir())                          # nothing kept, not even a half-written file


def test_an_address_the_rooms_certificate_does_not_name_is_refused_and_nothing_is_kept(room, tmp_path):
    """The authority is fetched, and then the room's own certificate must check against it for the address given: `localhost` is
    in this room's certificate; `127.1`, another spelling of the same machine, is not."""
    assert fetch(room, tmp_path, url=f"https://localhost:{room.https_port}/").returncode == 0
    (tmp_path / "etc" / "room-authority.pem").unlink()
    result = fetch(room, tmp_path, url=f"https://127.1:{room.https_port}/")
    assert result.returncode == 1
    assert "does not check against its own authority" in result.stderr and "Use an address the certificate names" in result.stderr
    assert not list((tmp_path / "etc").iterdir())


def test_a_room_with_no_https_is_said_in_words(tmp_path):
    with PageServer() as plain:                                            # nothing speaks TLS on this port
        result = run_bash(f"source {SCRIPT}; KIOSK_URL=https://127.0.0.1:{plain.port}/; AUTHORITY_DIR={tmp_path}/etc; "
                          "AUTHORITY_FILE=$AUTHORITY_DIR/room-authority.pem; fetch_authority")
    assert result.returncode == 1
    assert "The room did not give its certificate authority at" in result.stderr
    assert "could not be learnt from" in result.stderr


@certutil
def test_chromium_as_the_kiosks_user_then_opens_the_room_without_a_warning(room, tmp_path, browser):  # noqa: F811
    """The whole chain: the installer's two steps, then a Chromium started with that user's home opens the room over HTTPS."""
    home = tmp_path / "home"
    home.mkdir()
    steps = (f"source {SCRIPT}; KIOSK_URL={url_of(room)}; KIOSK_USER={me()}; KIOSK_HOME={home}; SKIP_PACKAGES=1; "
             f"AUTHORITY_DIR={tmp_path}/etc; AUTHORITY_FILE=$AUTHORITY_DIR/room-authority.pem; trust_room")
    result = run_bash(steps)
    assert result.returncode == 0, result.stdout + result.stderr
    assert f"Chromium, as {me()}, now trusts the room's certificate authority" in result.stdout
    listed = subprocess.run(["certutil", "-d", f"sql:{home}/.pki/nssdb", "-L"], capture_output=True, text=True).stdout
    assert "Croom room authority" in listed and "C,," in listed

    kiosk = browser.browser_type.launch(env={**os.environ, "HOME": str(home)})
    try:
        page = kiosk.new_page(viewport={"width": 1280, "height": 800})
        page.goto(url_of(room) + "?keyboard=1", wait_until="networkidle")   # as the kiosk command opens it
        page.wait_for_function("document.body.dataset.state === 'free'", timeout=5000)
        assert page.evaluate("window.isSecureContext") is True
    finally:
        kiosk.close()

    # Run again (a new address, or the same): one authority under that name, the newest
    assert run_bash(steps).returncode == 0
    listed = subprocess.run(["certutil", "-d", f"sql:{home}/.pki/nssdb", "-L"], capture_output=True, text=True).stdout
    assert listed.count("Croom room authority") == 1


@certutil
def test_an_update_keeps_the_authority_it_has_and_never_fetches_one(tmp_path):
    """Run by the agent from a new release (KIOSK_FROM_AGENT), with no room to ask: the authority kept is put in the browser again."""
    home = tmp_path / "home"
    home.mkdir()
    (tmp_path / "etc").mkdir()
    _, cert = authority.make_authority("croom-room", datetime.now(timezone.utc))
    (tmp_path / "etc" / "room-authority.pem").write_bytes(cert)
    steps = (f"source {SCRIPT}; KIOSK_URL=https://192.0.2.1:8443/; KIOSK_USER={me()}; KIOSK_HOME={home}; SKIP_PACKAGES=1; "
             f"KIOSK_FROM_AGENT=1; AUTHORITY_DIR={tmp_path}/etc; AUTHORITY_FILE=$AUTHORITY_DIR/room-authority.pem; trust_room")
    result = run_bash(steps)                                               # 192.0.2.1 answers nobody: a fetch would fail
    assert result.returncode == 0, result.stdout + result.stderr
    assert (tmp_path / "etc" / "room-authority.pem").read_bytes() == cert
    (tmp_path / "etc" / "room-authority.pem").unlink()
    result = run_bash(steps)
    assert result.returncode == 1 and "has no certificate authority for the room" in result.stderr


def test_the_kiosk_command_waits_for_an_https_room_with_the_rooms_authority(tmp_path):
    bin_dir = tmp_path / "bin"
    result = run_bash(f"source {SCRIPT}; BIN_DIR={bin_dir}; KIOSK_URL=https://192.168.1.20:8443/; write_kiosk_command")
    assert result.returncode == 0, result.stderr
    text = (bin_dir / "croom-kiosk").read_text()
    assert 'curl -fs --max-time 2 --cacert /etc/croom-kiosk/room-authority.pem "$URL" >/dev/null 2>&1 && break' in text
    assert 'URL="https://192.168.1.20:8443/?keyboard=1"' in text
    assert "--ignore-certificate-errors" not in text and "--allow-insecure" not in text   # the browser checks the room, as any site


def test_with_an_http_address_the_setup_is_the_one_it_always_was(tmp_path):
    """Word for word: the kiosk command, no authority, no certificate database, and an agent config with the two keys it had."""
    bin_dir, home, state = tmp_path / "bin", tmp_path / "home", tmp_path / "state"
    home.mkdir()
    result = run_bash(f"source {SCRIPT}; BIN_DIR={bin_dir}; KIOSK_URL=http://croom-room-3.local:8080/; KIOSK_USER={me()}; KIOSK_HOME={home}; "
                      f"AUTHORITY_DIR={tmp_path}/etc; AUTHORITY_FILE=$AUTHORITY_DIR/room-authority.pem; AGENT_STATE={state}; "
                      "trust_room && write_kiosk_command && write_agent_config")
    assert result.returncode == 0, result.stderr
    text = (bin_dir / "croom-kiosk").read_text()
    assert 'curl -fs --max-time 2 "$URL" >/dev/null 2>&1 && break' in text and "cacert" not in text
    assert not (tmp_path / "etc").exists() and not (home / ".pki").exists()
    assert json.loads((state / "config.json").read_text()) == {"url": "http://croom-room-3.local:8080/", "user": me()}


def test_the_agent_is_told_which_authority_to_check_the_room_against(tmp_path):
    state = tmp_path / "state"
    result = run_bash(f"source {SCRIPT}; KIOSK_URL=https://192.168.1.20:8443/; KIOSK_USER={me()}; AGENT_STATE={state}; write_agent_config")
    assert result.returncode == 0, result.stderr
    assert json.loads((state / "config.json").read_text()) == {
        "url": "https://192.168.1.20:8443/", "user": me(), "authority": "/etc/croom-kiosk/room-authority.pem"}


def test_the_fingerprint_option_goes_with_an_https_address_and_help_says_both():
    result = run_bash(f"bash {SCRIPT} --url http://10.0.0.7:8080/ --fingerprint ABCD")
    assert result.returncode == 1 and "--fingerprint goes with the room's HTTPS address" in result.stderr
    text = run_bash(f"bash {SCRIPT} --help").stdout
    assert "--fingerprint" in text and "https://<room device address>:8443/" in text
    assert (REPO / "installer" / "install-kiosk.sh").read_text().count("libnss3-tools") >= 2   # installed only on this path
