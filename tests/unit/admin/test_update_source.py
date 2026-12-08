"""The TV Pi's helper with an update source file (spec 2026-12-07 updates from a mirror): the commit it installs must be the hold's when
there is one, on the branch of the named source, and read the file; pip installs from the source with git's safe environment; the
meeting browser's step takes the mirror's download host and the system's authorities; no job writes the file; the root command
writes it after the same checks. The machine is test_update's fake one; the policy is a stand-in that answers as a source would (the
real one is tested against a stand-in mirror in tests/unit/settings)."""

import getpass
import json
import os

import pytest

from croom.admin.__main__ import main as admin_main
from croom.admin.jobs import CREDENTIAL_FILES, JobError
from croom.admin.update import NODE_CERTS
from croom.settings.github import CANT_CHECK, GitHubError
from croom.settings.update_source import FILE_NAME
from croom.settings.updates import BEFORE_FEATURE
from tests.unit.admin.test_update import A, B, P, Machine, layout, paths  # noqa: F401  (fixtures)

MIRROR = "https://git.example.org/it/croom.to.git"
C = "c" * 40


class FakeSource:
    """What a named source answers: on the branch, the tags, the commits that read the file."""

    def __init__(self, on=(B,), tags=None, featured=(B,), down=False):
        self.on, self.tags, self.featured, self.down = set(on), dict(tags or {}), set(featured), down
        self.refreshed = 0
        self.asked = []

    def refresh(self):
        self.refreshed += 1
        if self.down:
            raise GitHubError()

    def on_branch(self, commit, fresh=False):
        self.asked.append(("on", commit))
        return commit in self.on

    def tag(self, name):
        return self.tags.get(name)

    def has_feature(self, commit):
        self.asked.append(("feature", commit))
        return commit in self.featured


def write(paths, data, mode=0o644):  # noqa: F811
    path = paths.config_dir / FILE_NAME
    path.write_text(json.dumps(data))
    path.chmod(mode)
    paths.config_dir.chmod(0o755)


@pytest.fixture
def mirrored(layout, monkeypatch):  # noqa: F811
    source = FakeSource()
    from croom.settings import updates
    monkeypatch.setattr(updates, "GitSource", lambda *args, **kwargs: source)
    write(layout, {"source": MIRROR})
    layout.admin_dir.chmod(0o700)
    return layout, source


def pip_call(m):
    return next(c for c in m.runner.calls if any(a.endswith("/pip") for a in c))


def browser_call(m):
    return next(c for c in m.runner.calls if c[0] == "runuser")


def test_an_update_from_a_mirror_installs_from_it_with_gits_safe_environment(mirrored):
    layout, source = mirrored  # noqa: F811
    m = Machine(layout)
    assert m.job("update", commit=B) == {"updating": True}
    assert source.refreshed == 1 and ("on", B) in source.asked and ("feature", B) in source.asked
    assert m.github.asked == []                                   # GitHub is not asked
    pip = pip_call(m)
    assert pip[:3] == ["env", "GIT_ALLOW_PROTOCOL=https", "GIT_TERMINAL_PROMPT=0"] and pip[-1] == f"git+{MIRROR}@{B}"
    assert any("Installing bbbbbbb from git.example.org" in line for line in m.state()["update"]["lines"])
    assert m.running() == f"releases/{B}/venv"


def test_a_commit_off_the_mirrors_branch_is_refused(mirrored):
    layout, source = mirrored  # noqa: F811
    with pytest.raises(JobError, match="^That version is not on main of git.example.org$"):
        Machine(layout).job("update", commit=C)


def test_a_version_from_before_updates_from_a_mirror_is_refused(mirrored):
    layout, source = mirrored  # noqa: F811
    source.on.add(C)
    with pytest.raises(JobError) as e:
        Machine(layout).job("update", commit=C)
    assert str(e.value) == BEFORE_FEATURE


def test_a_mirror_that_does_not_answer_cant_check(mirrored):
    layout, source = mirrored  # noqa: F811
    source.down = True
    with pytest.raises(JobError, match=CANT_CHECK):
        Machine(layout).job("update", commit=B)


def test_the_hold_is_the_only_version_installed(mirrored):
    layout, source = mirrored  # noqa: F811
    write(layout, {"source": MIRROR, "hold": "v2.4.0"})
    source.tags = {"v2.4.0": B}
    source.on.add(C)
    source.featured.add(C)
    with pytest.raises(JobError, match=r"^This room is held at v2.4.0 \(bbbbbbb\): it installs that version only$"):
        Machine(layout).job("update", commit=C)
    assert Machine(layout).job("update", commit=B) == {"updating": True}


def test_a_hold_with_github_refuses_another_commit(layout):  # noqa: F811
    write(layout, {"hold": C})

    class GitHubHolding:
        branch = "main"
        asked = []

        def on_branch(self, commit):
            return True

        def has_feature(self, commit):
            return True

    m = Machine(layout, github=GitHubHolding())
    with pytest.raises(JobError, match=f"^This room is held at {C} \\(ccccccc\\): it installs that version only$"):
        m.job("update", commit=B)


def test_a_file_that_is_not_roots_refuses_every_update(mirrored):
    layout, _ = mirrored  # noqa: F811
    (layout.config_dir / FILE_NAME).chmod(0o666)
    with pytest.raises(JobError, match="is not root's: fix it over SSH"):
        Machine(layout).job("update", commit=B)


def test_the_browser_step_takes_the_download_host_and_the_systems_authorities(mirrored):
    layout, _ = mirrored  # noqa: F811
    write(layout, {"source": MIRROR, "browser_download_host": "https://mirror.example.org/playwright"})
    m = Machine(layout)
    m.job("update", commit=B)
    browser = browser_call(m)
    assert browser[:5] == ["runuser", "-u", getpass.getuser(), "--", "env"]
    assert "PLAYWRIGHT_DOWNLOAD_HOST=https://mirror.example.org/playwright" in browser
    assert f"NODE_EXTRA_CA_CERTS={NODE_CERTS}" in browser
    assert browser[-3:] == [str(layout.releases / B / "venv" / "bin" / "playwright"), "install", "chromium"]


def test_without_a_download_host_the_browser_step_is_todays(mirrored):
    layout, _ = mirrored  # noqa: F811
    m = Machine(layout)
    m.job("update", commit=B)
    assert not any(a.startswith(("PLAYWRIGHT_DOWNLOAD_HOST", "NODE_EXTRA_CA_CERTS")) for a in browser_call(m))


def test_the_version_job_warns_when_the_release_before_would_update_from_github(mirrored):
    layout, _ = mirrored  # noqa: F811
    assert Machine(layout).job("version")["previous_from_github"] is True       # P has no update_source.py
    site = layout.releases / P / "venv" / "lib" / "python3.11" / "site-packages" / "croom" / "settings"
    site.mkdir(parents=True)
    (site / "update_source.py").write_text("")
    assert "previous_from_github" not in Machine(layout).job("version")


def test_without_the_file_the_version_job_is_as_it_was(layout):  # noqa: F811
    assert "previous_from_github" not in Machine(layout).job("version")


# --- no job writes the file


def test_no_credential_kind_is_the_update_source_file():
    assert FILE_NAME not in CREDENTIAL_FILES.values()


def test_a_config_write_never_touches_the_update_source_file(mirrored):
    layout, _ = mirrored  # noqa: F811
    before = (layout.config_dir / FILE_NAME).read_text()
    m = Machine(layout)
    with pytest.raises(JobError):
        m.job("save_credential", kind="update-source", content="{}")
    try:
        m.job("write_config", yaml="room:\n  name: Conference B\n")
    except JobError:
        pass
    assert (layout.config_dir / FILE_NAME).read_text() == before


# --- the root command


class RootCommandSource(FakeSource):
    pass


def run_command(monkeypatch, layout, argv, source):  # noqa: F811
    from croom.admin import __main__ as entry
    from croom.settings import updates
    monkeypatch.setattr(updates, "GitSource", lambda *args, **kwargs: source)
    monkeypatch.setattr(entry, "Paths", lambda: layout)
    return admin_main(argv)


def test_the_root_command_writes_the_file_after_the_checks(layout, monkeypatch, capsys):  # noqa: F811
    layout.admin_dir.chmod(0o700)
    source = FakeSource(on=(B,), tags={"v2.4.0": B}, featured=(B,))
    run_command(monkeypatch, layout, ["--update-source", MIRROR, "--branch", "main", "--hold", "v2.4.0", "--door-sign", "none"], source)
    data = json.loads((layout.config_dir / FILE_NAME).read_text())
    assert data == {"source": MIRROR, "hold": "v2.4.0", "door_sign": "none"}
    assert oct(os.stat(layout.config_dir / FILE_NAME).st_mode & 0o777) == "0o644"
    assert "git.example.org" in capsys.readouterr().out


def test_the_root_command_refuses_a_hold_from_before_this_change_and_writes_nothing(layout, monkeypatch):  # noqa: F811
    layout.admin_dir.chmod(0o700)
    source = FakeSource(on=(C,), tags={"v1": C}, featured=())
    with pytest.raises(SystemExit) as e:
        run_command(monkeypatch, layout, ["--update-source", MIRROR, "--hold", "v1"], source)
    assert e.value.code != 0
    assert not (layout.config_dir / FILE_NAME).exists()


def test_the_root_command_refuses_plain_http(layout, monkeypatch, capsys):  # noqa: F811
    with pytest.raises(SystemExit):
        run_command(monkeypatch, layout, ["--update-source", "http://git.example.org/x.git"], FakeSource())
    assert "https://" in capsys.readouterr().err
    assert not (layout.config_dir / FILE_NAME).exists()


def test_the_root_command_goes_back_to_github(layout, monkeypatch):  # noqa: F811
    write(layout, {"source": MIRROR})
    run_command(monkeypatch, layout, ["--update-source", "github"], FakeSource())
    assert not (layout.config_dir / FILE_NAME).exists()


def test_the_root_command_shows_the_source(layout, monkeypatch, capsys):  # noqa: F811
    write(layout, {"source": MIRROR, "branch": "stable"})
    run_command(monkeypatch, layout, ["--update-source", "show"], FakeSource())
    out = capsys.readouterr().out
    assert MIRROR in out and "stable" in out
