"""
installer/install.sh --no-service: everything a room computer needs is installed, and no systemd service is created. The option
was parsed and did nothing for a long time; it now does what its name says, on a Raspberry Pi and on a PC.

Every command the installer would run as root is a stand-in (see test_install_pc.py): nothing here needs root or systemd.
"""

import pytest

from tests.unit.installer.test_install_pc import PC_STEPS, PI_STEPS, SCRIPT, Pc, me, run_bash

SERVICE_STEPS = ["create_service", "install_desktop_launcher", "enable_services"]
UNITS = {"pi": ["croom-admin.service", "croom-ui.service", "croom.service"], "pc": ["croom-admin.service", "croom.service"]}


@pytest.fixture
def pc(tmp_path):
    return Pc(tmp_path)


def steps_of_main(pc, kind, no_service):
    """main() with every step a stand-in that says its name."""
    stubs = "; ".join(f"{name}() {{ echo step:{name}; }}" for name in sorted(set(PI_STEPS + PC_STEPS)) if name != "check_platform")
    flag = "NO_SERVICE=yes; " if no_service else ""
    result = pc.run(f"{flag}check_platform() {{ echo step:check_platform; ROOM_COMPUTER={kind}; }}; {stubs}; main")
    assert result.returncode == 0, result.stderr
    return [line.removeprefix("step:") for line in result.stdout.splitlines() if line.startswith("step:")], result


@pytest.mark.parametrize("kind", ["pi", "pc"])
def test_no_service_runs_every_step_but_the_ones_that_make_and_enable_the_services(pc, kind):
    usual, _ = steps_of_main(pc, kind, no_service=False)
    steps, result = steps_of_main(pc, kind, no_service=True)
    assert steps == [step for step in usual if step not in SERVICE_STEPS]
    assert set(usual) - set(steps) == set(SERVICE_STEPS if kind == "pi" else SERVICE_STEPS[::2])
    assert "No systemd service is created (--no-service)" in result.stdout
    assert steps[-1] == "print_completion"


@pytest.mark.parametrize("kind", ["pi", "pc"])
def test_no_service_writes_no_unit_asks_systemd_nothing_and_adds_no_desktop_icon(tmp_path, pc, kind):
    units, desktop, sudoers = tmp_path / "units", tmp_path / "Desktop", tmp_path / "sudoers.d"
    places = f"SYSTEMD_DIR={units}; DESKTOP_DIR={desktop}; SUDOERS_DIR={sudoers}; ROOM_COMPUTER={kind}"
    result = pc.run(f"{places}; NO_SERVICE=yes; set_up_services")
    assert result.returncode == 0, result.stderr
    assert not units.exists() and not desktop.exists() and not sudoers.exists()
    assert pc.asked() == []                                              # not one systemctl call: nothing enabled, started or reloaded
    assert "WARN" not in result.stdout + result.stderr                   # a clean machine has nothing to be warned of


@pytest.mark.parametrize("kind", ["pi", "pc"])
def test_without_the_option_the_same_step_writes_and_enables_the_services(tmp_path, pc, kind):
    units = tmp_path / "units"
    result = pc.run(f"SYSTEMD_DIR={units}; ROOM_COMPUTER={kind}; install_desktop_launcher() {{ echo the-icon; }}; "
                    "systemctl() { echo \"systemctl $*\" >> " + str(pc.calls) + "; [[ $1 != is-enabled ]]; }; set_up_services")
    assert result.returncode == 0, result.stderr
    assert sorted(p.name for p in units.iterdir()) == UNITS[kind]
    asked = pc.asked()
    assert asked[:3] == ["systemctl daemon-reload", "systemctl enable croom.service", "systemctl enable --now croom-admin.service"]
    assert ("the-icon" in result.stdout) is (kind == "pi")              # the Start Croom icon is a Raspberry Pi's


@pytest.mark.parametrize("kind", ["pi", "pc"])
def test_units_an_earlier_install_left_are_not_touched_and_are_named_with_the_way_to_stop_them(tmp_path, pc, kind):
    units = tmp_path / "units"
    assert pc.run(f"SYSTEMD_DIR={units}; ROOM_COMPUTER={kind}; write_units").returncode == 0
    before = {p.name: p.read_text() for p in units.iterdir()}
    (units / "croom.service").write_text(before["croom.service"] + "# changed by the room's owner\n")
    before = {p.name: p.read_text() for p in units.iterdir()}
    result = pc.run(f"SYSTEMD_DIR={units}; ROOM_COMPUTER={kind}; NO_SERVICE=yes; set_up_services")
    assert result.returncode == 0, result.stderr
    assert {p.name: p.read_text() for p in units.iterdir()} == before
    assert pc.asked() == []                                              # left running or stopped, enabled or not, as they were
    said = result.stdout + result.stderr
    for unit in UNITS[kind]:
        assert f"{unit} is there from an earlier install and was left as it is" in said
        assert f"sudo systemctl disable --now {unit}" in said
    if kind == "pc":
        assert "croom-ui" not in said


def completion(pc, kind, more=""):
    result = pc.run(f"ROOM_COMPUTER={kind}; NO_SERVICE=yes; {more} hostname() {{ echo room-3; }}; print_completion")
    assert result.returncode == 0, result.stderr
    return result.stdout


@pytest.mark.parametrize("kind", ["pi", "pc"])
def test_the_installer_ends_with_the_two_commands_that_start_the_room_and_they_are_the_units_own(tmp_path, pc, kind):
    """What is printed is what systemd would have run: the helper's command line, and the agent's with the unit's user and
    environment, so that a room started by hand runs as one the service starts."""
    out = completion(pc, kind)
    units = tmp_path / "units"
    assert pc.run(f"SYSTEMD_DIR={units}; ROOM_COMPUTER={kind}; write_units").returncode == 0
    agent, helper = (units / "croom.service").read_text(), (units / "croom-admin.service").read_text()

    def lines(unit, key):
        return [line.split("=", 1)[1] for line in unit.splitlines() if line.startswith(key + "=")]
    assert f"   sudo {lines(helper, 'ExecStart')[0]}\n" in out
    room = f"   sudo -u {lines(agent, 'User')[0]} env {' '.join(lines(agent, 'Environment'))} {lines(agent, 'ExecStart')[0]}\n"
    assert room in out
    assert "DISPLAY=:0" in room and "PLAYWRIGHT_BROWSERS_PATH=/opt/croom/browsers" in room and "-c /etc/croom/config.yaml" in room
    assert "Croom installation complete" in out
    assert "No systemd service was created (--no-service): nothing starts the room, at boot or after it has stopped." in out
    assert "run the installer again without" in out and "--no-service." in out
    assert "Settings restarts the room through systemd" in out and "by hand" in out
    assert ("http://room-3:8080/" if kind == "pc" else "http://room-3.local:8080/") in out
    assert ("Reboot this PC once first: sudo reboot." in out) is (kind == "pc")
    assert ("Reboot once first: sudo reboot." in out) is (kind == "pi")


@pytest.mark.parametrize("kind", ["pi", "pc"])
@pytest.mark.parametrize("more", ["", "FRESH_CONFIG=yes;", "ROOM_CONFIG=room.yaml;"])
def test_nothing_is_said_that_only_a_room_with_services_can_do(pc, kind, more):
    out = completion(pc, kind, more)
    for untrue in ("systemctl start croom", "systemctl status croom", "journalctl -u croom", "The room starts by itself",
                   "Start Croom icon", "the room software starts with it", "If the service ever stops"):
        assert untrue not in out, untrue


def test_the_option_sets_it_and_cannot_be_combined_with_the_touch_ui():
    result = run_bash(f"source {SCRIPT}; main() {{ echo no_service=$NO_SERVICE; }}; run_installer --no-service", env={"SUDO_USER": me()})
    assert result.returncode == 0 and result.stdout.strip() == "no_service=yes"
    result = run_bash(f"source {SCRIPT}; main() {{ echo no_service=$NO_SERVICE; }}; run_installer", env={"SUDO_USER": me()})
    assert result.returncode == 0 and result.stdout.strip() == "no_service="
    # Not taken from the environment by accident: only the option turns the services off
    result = run_bash(f"source {SCRIPT}; main() {{ echo no_service=$NO_SERVICE; }}; run_installer", env={"SUDO_USER": me(), "NO_SERVICE": "yes"})
    assert result.stdout.strip() == "no_service="
    for options in ("--enable-ui --no-service", "--no-service --enable-ui"):
        result = run_bash(f"source {SCRIPT}; main() {{ echo ran; }}; run_installer {options}", env={"SUDO_USER": me()})
        assert result.returncode == 1 and "ran" not in result.stdout
        assert "--enable-ui enables a systemd service, and --no-service creates none. Use one of the two." in result.stdout


def test_help_says_what_the_option_does():
    out = run_bash(f"bash {SCRIPT} --help").stdout
    assert "  --no-service    Install everything and create no systemd service: nothing starts the room, and the installer says how to" in out
    assert "it does nothing" not in out and "Accepted for old scripts" not in out
