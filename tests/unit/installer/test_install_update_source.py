"""
installer/install.sh with CROOM_UPDATE_SOURCE (spec 2026-12-07 updates from a mirror, section 4.1), in both a Raspberry Pi's and a PC's
install (install_croom is theirs alike): the URL and branch checked first; CROOM_REPO set from the source, and both refused when they
disagree; the commit to build found with git ls-remote (the branch's newest, or the held tag's, peeled); the first release named by its
commit and built with git's safe environment; that release's own `python -m croom.admin --update-source` run before the switch, and the
release removed and the install stopped when it refuses. Without CROOM_UPDATE_SOURCE nothing of this runs (test_install_releases holds
that path). The commands are stand-ins on PATH, as in test_install_releases.
"""

import os
import subprocess

import pytest

from tests.unit.installer.test_install_releases import FAKE_PYTHON, SCRIPT, B, Device

MIRROR = "https://git.example.org/it/croom.to.git"
H = "e" * 40            # what the tag v2.4.0 names
TAG_OBJECT = "d" * 40   # the annotated tag's own object

RELEASE_PYTHON = FAKE_PYTHON.replace('''    echo "python3 -m venv $3" >> "$CALLS"''', '''    cat > "$3/bin/python" << 'PY'
#!/bin/bash
echo "release-python $*" >> "$CALLS"
exit "${ADMIN_EXIT:-0}"
PY
    chmod 755 "$3/bin/python"
    echo "python3 -m venv $3" >> "$CALLS"''')

FAKE_GIT = """#!/bin/bash
echo "git $* [GIT_ALLOW_PROTOCOL=${GIT_ALLOW_PROTOCOL:-} GIT_TERMINAL_PROMPT=${GIT_TERMINAL_PROMPT:-}]" >> "$CALLS"
if [[ "$1" == ls-remote ]]; then
    for ref in "${@:3}"; do
        case "$ref" in
            refs/heads/*) printf '%s\\t%s\\n' "$MAIN" "$ref" ;;
            refs/tags/v2.4.0) printf '%s\\t%s\\n' "TAG_OBJECT" "$ref" ;;
            'refs/tags/v2.4.0^{}') printf '%s\\t%s\\n' "HELD" "$ref" ;;
        esac
    done
fi
""".replace("TAG_OBJECT", TAG_OBJECT).replace("HELD", H)


class MirrorDevice(Device):
    def __init__(self, root):
        super().__init__(root)
        (self.bin / "python3").write_text(RELEASE_PYTHON)
        (self.bin / "git").write_text(FAKE_GIT)

    def attempt(self, function="install_croom", admin_exit=0, **variables):
        env = dict(os.environ, PATH=f"{self.bin}:{os.environ['PATH']}", CALLS=str(self.calls), MAIN=B, PIP_COMMIT="",
                   ADMIN_EXIT=str(admin_exit), **variables)
        snippet = (f"source {SCRIPT}; INSTALL_DIR={self.opt}; DATA_DIR={self.data}; ADMIN_DIR={self.admin}; CROOM_USER={self.user}; "
                   f"RELEASE_OWNER={self.user}:{self.group}; {function}")
        return subprocess.run(["bash", "-c", snippet], capture_output=True, text=True, env=env, cwd=SCRIPT.parents[1])


@pytest.fixture
def device(tmp_path):
    return MirrorDevice(tmp_path)


def test_the_first_release_comes_from_the_mirror_named_by_its_commit_and_the_source_is_set_before_the_switch(device):
    result = device.attempt(CROOM_UPDATE_SOURCE=MIRROR, CROOM_UPDATE_BRANCH="stable")
    assert result.returncode == 0, result.stdout + result.stderr
    assert device.releases() == [B] and device.link() == f"releases/{B}/venv"
    logged = device.logged()
    ls = next(line for line in logged if line.startswith("git ls-remote"))
    assert ls.startswith(f"git ls-remote {MIRROR} refs/heads/stable") and "GIT_ALLOW_PROTOCOL=https GIT_TERMINAL_PROMPT=0" in ls
    assert f"pip install git+{MIRROR}@{B}" in logged
    admin = next(line for line in logged if line.startswith("release-python"))
    assert admin == f"release-python -m croom.admin --update-source {MIRROR} --branch stable"
    assert logged.index(admin) > logged.index(f"pip install git+{MIRROR}@{B}")


def test_a_held_tag_is_built_peeled_and_handed_on(device):
    result = device.attempt(CROOM_UPDATE_SOURCE=MIRROR, CROOM_UPDATE_HOLD="v2.4.0", CROOM_UPDATE_DOOR_SIGN="none",
                            CROOM_UPDATE_BROWSER_DOWNLOAD_HOST="https://mirror.example.org/pw")
    assert result.returncode == 0, result.stdout + result.stderr
    assert device.releases() == [H]
    admin = next(line for line in device.logged() if line.startswith("release-python"))
    assert admin == (f"release-python -m croom.admin --update-source {MIRROR} --branch main --hold v2.4.0 --door-sign none "
                     "--browser-download-host https://mirror.example.org/pw")


def test_a_held_commit_is_built_as_it_is(device):
    result = device.attempt(CROOM_UPDATE_SOURCE=MIRROR, CROOM_UPDATE_HOLD="f" * 40)
    assert result.returncode == 0, result.stdout + result.stderr
    assert device.releases() == ["f" * 40]


def test_when_the_release_refuses_the_source_the_release_goes_and_nothing_is_switched(device):
    result = device.attempt(CROOM_UPDATE_SOURCE=MIRROR, admin_exit=1)
    assert result.returncode != 0
    assert not (device.opt / "releases" / B).exists() and not (device.opt / "venv").exists()


def test_a_refusal_on_the_release_the_room_runs_leaves_it_running(device):
    """Re-run with CROOM_UPDATE_SOURCE on a room at the mirror's tip already: a refusal (a hold not on the branch, the mirror away a
    moment) stops the install and never removes the release /opt/croom/venv points to."""
    device.release(B)
    (device.opt / "releases" / B / "venv" / "bin" / "python").write_text('#!/bin/bash\necho "release-python $*" >> "$CALLS"\nexit 1\n')
    (device.opt / "releases" / B / "venv" / "bin" / "python").chmod(0o755)
    (device.opt / "venv").symlink_to(f"releases/{B}/venv")
    result = device.attempt(CROOM_UPDATE_SOURCE=MIRROR)
    assert result.returncode != 0 and "The update source was refused" in result.stdout + result.stderr
    assert (device.opt / "releases" / B / "venv").is_dir() and device.link() == f"releases/{B}/venv"
    assert (device.opt / "venv").resolve() == (device.opt / "releases" / B / "venv").resolve()


@pytest.mark.parametrize("variables, words", [
    ({"CROOM_UPDATE_SOURCE": "http://git.example.org/x.git"}, "CROOM_UPDATE_SOURCE must be an https:// address"),
    ({"CROOM_UPDATE_SOURCE": "https://u:p@git.example.org/x.git"}, "CROOM_UPDATE_SOURCE must be an https:// address"),
    ({"CROOM_UPDATE_SOURCE": MIRROR, "CROOM_UPDATE_BRANCH": "../x"}, "CROOM_UPDATE_BRANCH must be a branch name"),
    ({"CROOM_UPDATE_SOURCE": MIRROR, "CROOM_REPO": "git+https://github.com/amirhmoradi/croom.to.git"},
     "CROOM_REPO and CROOM_UPDATE_SOURCE name different sources"),
    ({"CROOM_UPDATE_SOURCE": MIRROR, "CROOM_UPDATE_HOLD": "v9"}, "is not a tag on"),
])
def test_refusals_before_anything_is_built(device, variables, words):
    result = device.attempt(**variables)
    assert result.returncode != 0 and words in result.stdout + result.stderr
    assert not (device.opt / "releases").exists() or device.releases() == []
    assert not any(line.startswith("pip install git+") for line in device.logged())


def test_croom_repo_that_agrees_is_taken(device):
    result = device.attempt(CROOM_UPDATE_SOURCE=MIRROR, CROOM_REPO=f"git+{MIRROR}")
    assert result.returncode == 0, result.stdout + result.stderr


def test_the_pc_and_the_pi_both_reach_install_croom():
    text = SCRIPT.read_text()
    for function in ("main()", "main_pc()"):
        body = text[text.index(f"\n{function} {{"):]
        body = body[: body.index("\n}\n")]
        assert "install_croom" in body
