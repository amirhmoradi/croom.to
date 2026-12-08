"""
A room's versions from a git source that is not GitHub (spec 2026-12-07 updates from a mirror, section 3.4): what `GitHub` answers from
GitHub's API (the newest commit of the branch, the titles between, whether a commit is on the branch), answered by git itself in a bare
partial clone of the source's branch (commits only: `--filter=tree:0`; a server that allows no filter is fetched whole).

    clone once:  git clone --bare --filter=tree:0 --no-tags --single-branch --branch <branch> --origin source <url> <clone>
    then:        git fetch --no-tags source +refs/heads/<branch>:refs/remotes/source/<branch>

Every git command runs with GIT_ALLOW_PROTOCOL=https (no other protocol, also after a redirect, which git follows on its first request
only), GIT_TERMINAL_PROMPT=0 (never a question), and with hooks and fsmonitor off. The clone remembers the URL and branch it was made for
and is made again from nothing when either changes, so a commit of one source is never taken as on the branch of another.

`owner`: the helper's clone (root's, in its own folder) is checked before each command, the folder root's and mode 700 and every file in
the clone root's and writable by no one else, since git run as root in a repository someone else can write runs that person's commands;
a clone that is not so is made again. The control service's clone (the room's user's) is not checked.

Exit 128 of `merge-base --is-ancestor`: git may have fetched an absent commit from the source by itself (harmless: what comes back is
checked against its hash); 128 is "not on the branch" only when a presence check run with GIT_NO_LAZY_FETCH=1 says the commit is absent,
and only with a git that honours it (2.44 and later). With an older git (Debian bookworm's 2.39) the check may fetch too, the mirror
usually refuses an unknown commit, and the answer is "Can't check" rather than "not on the branch": the update is refused either way.
"""

import os
import shutil
import stat
import subprocess
import threading
import time
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

from croom.settings.github import CACHE_S, CANT_CHECK, FAILURE_CACHE_S, MAX_CHANGES, GitHub, GitHubError, is_commit, short
from croom.settings.update_source import FEATURE_PATH, host_of

Runner = Callable[[List[str]], Tuple[int, str]]
REMOTE = "source"
GIT_TIMEOUT_S = 60
FETCH_TIMEOUT_S = 10 * 60
NO_LAZY_FETCH_FROM = (2, 44)      # the first git that honours GIT_NO_LAZY_FETCH
SAFE = ["-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false", "-c", "http.followRedirects=initial",
        "-c", "protocol.allow=never", "-c", "protocol.https.allow=always"]
ENV = ["GIT_ALLOW_PROTOCOL=https", "GIT_TERMINAL_PROMPT=0"]


def run_git(args: List[str], timeout: float = GIT_TIMEOUT_S) -> Tuple[int, str]:
    """Run a command (an argument list, never a shell): (exit code, its output, or its errors when it failed); a timeout is 124."""
    try:
        done = subprocess.run(args, capture_output=True, text=True, timeout=timeout, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        return 124, f"{args[0]} timed out after {timeout:g} s"
    except OSError as e:
        return 127, str(e)
    return done.returncode, done.stdout if done.returncode == 0 else (done.stderr or done.stdout)


def run_git_long(args: List[str]) -> Tuple[int, str]:
    return run_git(args, FETCH_TIMEOUT_S)


def git_env(extra: Optional[Dict[str, str]] = None) -> List[str]:
    """The `env ...` that goes before a git command (and before pip, whose git+ install runs git)."""
    return ["env", *ENV, *[f"{key}={value}" for key, value in (extra or {}).items()]]


class GitSource:
    """
    Args:
        url, branch: the source (https://) and its branch.
        clone: the bare clone's folder (made here).
        run, run_long: the command runner for local git and for clone and fetch (run_git unless a test stands in for it).
        clock: monotonic seconds, for the cache.
        owner: the user the clone must belong to (the helper's own); None checks nothing.
        env: more environment for git (the tests' authority, GIT_SSL_CAINFO).
    """

    def __init__(self, url: str, branch: str, clone: Path, run: Runner = run_git, run_long: Optional[Runner] = None,
                 clock: Callable[[], float] = time.monotonic, owner: Optional[int] = None, env: Optional[Dict[str, str]] = None):
        self.url = url
        self.branch = branch
        self.clone = Path(clone)
        self._run = run
        self._run_long = run_long or (run_git_long if run is run_git else run)
        self._clock = clock
        self._owner = owner
        self._env = dict(env or {})
        self._fetched_until = 0.0
        self._failure_until = 0.0
        self._version: Optional[Tuple[int, int]] = None
        self._infos: Dict[str, Dict[str, str]] = {}
        self._tags: Dict[str, Tuple[float, Optional[str]]] = {}   # tag -> (until, the commit it names or None), kept as fetches are
        self._lock = threading.RLock()

    # --- words

    @property
    def where(self) -> str:
        return host_of(self.url)

    @property
    def on_words(self) -> str:
        return f"{self.branch} of {self.where}"

    @property
    def tracking(self) -> str:
        return f"refs/remotes/{REMOTE}/{self.branch}"

    # --- git

    def _command(self, args: List[str], lazy: bool = True, in_clone: bool = True) -> List[str]:
        env = dict(self._env)
        if not lazy:
            env["GIT_NO_LAZY_FETCH"] = "1"
        return [*git_env(env), "git", *(["-C", str(self.clone)] if in_clone else []), *SAFE, *args]

    def _git(self, *args: str, lazy: bool = True, long: bool = False) -> Tuple[int, str]:
        self._check()
        return (self._run_long if long else self._run)(self._command(list(args), lazy=lazy))

    def _git_version(self) -> Tuple[int, int]:
        if self._version is None:
            code, out = self._run(["git", "--version"])
            try:
                numbers = out.split()[2].split(".") if code == 0 else []
                self._version = (int(numbers[0]), int(numbers[1]))
            except (IndexError, ValueError):
                self._version = (0, 0)
        return self._version

    # --- the clone

    def _sealed(self, path: str, directory: bool) -> bool:
        try:
            info = os.lstat(path)
        except OSError:
            return False
        if info.st_uid != self._owner or stat.S_ISLNK(info.st_mode):
            return False
        if directory and not stat.S_ISDIR(info.st_mode):
            return False
        return not info.st_mode & 0o022

    def _check(self) -> None:
        """For the helper's clone: its folder root's and mode 700, and every file of the clone root's and writable by no one else; a
        clone that is not so is removed (it is made again). A folder that is not so: GitHubError (nothing is run)."""
        if self._owner is None:
            return
        parent = str(self.clone.parent)
        if not self._sealed(parent, True) or os.lstat(parent).st_mode & 0o077:
            raise GitHubError(f"The helper's folder {parent} is not root's alone: run the installer once more")
        if not os.path.lexists(self.clone):
            return
        whole = self._sealed(str(self.clone), True)
        if whole:
            for root, dirs, files in os.walk(self.clone):
                for name in dirs:
                    whole = whole and self._sealed(os.path.join(root, name), True)
                for name in files:
                    whole = whole and self._sealed(os.path.join(root, name), False)
                if not whole:
                    break
        if not whole:
            self._remove()

    def _remove(self) -> None:
        if os.path.islink(self.clone) or self.clone.is_file():
            self.clone.unlink()
        elif self.clone.exists():
            shutil.rmtree(self.clone)

    def _config(self, key: str) -> Optional[str]:
        code, out = self._git("config", "--get", key)
        return out.strip() if code == 0 else None

    def _ensure(self) -> None:
        """The clone, made once for this URL and branch (made again when it was made for another)."""
        self._check()
        if self.clone.exists() and (self._config(f"remote.{REMOTE}.url") != self.url or self._config("croom.branch") != self.branch):
            self._remove()
        if self.clone.exists():
            return
        self.clone.parent.mkdir(parents=True, exist_ok=True)
        code, out = self._run_long(self._command(["clone", "--quiet", "--bare", "--filter=tree:0", "--no-tags", "--single-branch",
                                                  "--branch", self.branch, "--origin", REMOTE, self.url, str(self.clone)],
                                                 in_clone=False))
        if code != 0:
            if self.clone.exists():
                self._remove()
            raise GitHubError(f"{CANT_CHECK} ({_last(out)})" if out.strip() else CANT_CHECK)
        self._git("config", "croom.branch", self.branch)

    def _refresh(self, force: bool = False) -> None:
        """Fetch the branch, at most every CACHE_S (a failure is kept FAILURE_CACHE_S)."""
        with self._lock:
            now = self._clock()
            if not force and now < self._fetched_until:
                return
            if not force and now < self._failure_until:
                raise GitHubError()
            try:
                self._ensure()
                code, out = self._git("fetch", "--quiet", "--no-tags", REMOTE, f"+refs/heads/{self.branch}:{self.tracking}", long=True)
                if code != 0:
                    raise GitHubError()
            except GitHubError:
                self._failure_until = self._clock() + FAILURE_CACHE_S
                self._fetched_until = 0.0
                raise
            self._fetched_until = self._clock() + CACHE_S

    def refresh(self) -> None:
        """Fetch now, whatever the cache says (the helper, before it decides about a commit); tags are asked again too."""
        self._tags.clear()
        self._refresh(force=True)

    # --- what GitHub's client answers

    def _present(self, commit: str) -> bool:
        """Whether the clone has `commit`, asked without fetching it; GitHubError when that can't be told (an older git may fetch, and a
        fetch that fails is not an absence)."""
        code, _ = self._git("cat-file", "-e", f"{commit}^{{commit}}", lazy=False)
        if code == 0:
            return True
        if self._git_version() >= NO_LAZY_FETCH_FROM:
            return False
        raise GitHubError()

    def commit(self, sha: str) -> Dict[str, str]:
        """{"commit", "short", "title", "date"} of a commit the clone has; GitHubError(status 404) when it has not."""
        if sha in self._infos:
            return self._infos[sha]
        if not self._present(sha):
            raise GitHubError(status=404)
        code, out = self._git("log", "-1", "--format=%H%x00%s%x00%cI", sha, lazy=False)
        if code != 0:
            raise GitHubError()
        info = _info(out.strip())
        self._infos[sha] = info
        return info

    def newest(self) -> Dict[str, str]:
        self._refresh()
        code, out = self._git("rev-parse", "--verify", "--quiet", f"{self.tracking}^{{commit}}")
        if code != 0 or not is_commit(out.strip()):
            raise GitHubError()
        return self.commit(out.strip())

    def _ancestor(self, older: str, newer: str) -> Optional[bool]:
        """Whether `older` is in `newer`'s history: True, False, or None when git could not say (exit 128)."""
        code, _ = self._git("merge-base", "--is-ancestor", older, newer, lazy=False)
        return True if code == 0 else False if code == 1 else None

    def compare(self, base: str, head: str) -> Dict[str, Any]:
        """As GitHub.compare: {"status": ahead, identical, behind or diverged, "base", "commits" (newest first, at most MAX_CHANGES),
        "more"}; GitHubError(status 404) for a base the source does not have."""
        self._refresh()
        if not self._present(base) or not self._present(head):
            raise GitHubError(status=404)
        if base == head:
            status = "identical"
        elif self._ancestor(base, head):
            status = "ahead"
        elif self._ancestor(head, base):
            status = "behind"
        else:
            status = "diverged"
        code, out = self._git("log", f"-n{MAX_CHANGES}", "--format=%H%x00%s%x00%cI", f"{base}..{head}", lazy=False)
        counted, total = self._git("rev-list", "--count", f"{base}..{head}", lazy=False)
        if code != 0 or counted != 0 or not total.strip().isdigit():
            raise GitHubError()
        commits = [_info(line) for line in out.splitlines() if line.strip()]
        return {"status": status, "base": self.commit(base), "commits": commits,
                "more": max(0, int(total.strip()) - len(commits))}

    def on_branch(self, commit: str, fresh: bool = False) -> bool:
        """Whether `commit` is in the branch's history; GitHubError when the source or git can't say."""
        if not is_commit(commit):
            return False
        self._refresh(force=fresh)
        answer = self._ancestor(commit, self.tracking)
        if answer is not None:
            return answer
        if not self._present(commit):
            return False
        raise GitHubError()

    def tag(self, name: str) -> Optional[str]:
        """The commit tag `name` names on the source now (as a tag, never a branch of that name); None when there is no such tag;
        GitHubError when the source does not answer. The answer is kept CACHE_S, as the branch's."""
        kept = self._tags.get(name)
        if kept is not None and self._clock() < kept[0]:
            return kept[1]
        commit = self._tag(name)
        self._tags[name] = (self._clock() + CACHE_S, commit)
        return commit

    def _tag(self, name: str) -> Optional[str]:
        self._ensure()
        code, out = self._git("ls-remote", "--tags", REMOTE, f"refs/tags/{name}", long=True)
        if code != 0:
            raise GitHubError()
        if not any(line.split("\t")[-1] == f"refs/tags/{name}" for line in out.splitlines()):
            return None
        code, _ = self._git("fetch", "--quiet", "--no-tags", REMOTE, f"+refs/tags/{name}:refs/tags/{name}", long=True)
        if code != 0:
            raise GitHubError()
        code, out = self._git("rev-parse", "--verify", "--quiet", f"refs/tags/{name}^{{commit}}")
        if code != 0 or not is_commit(out.strip()):
            return None
        return out.strip()

    def has_feature(self, commit: str) -> bool:
        """Whether `commit` reads the update source (it has FEATURE_PATH); git fetches the trees it needs for that from the source."""
        self._ensure()
        code, out = self._git("ls-tree", "--name-only", commit, "--", FEATURE_PATH, long=True)
        if code != 0:
            raise GitHubError()
        return out.strip() == FEATURE_PATH

    summary = GitHub.summary


def _info(line: str) -> Dict[str, str]:
    sha, _, rest = line.partition("\x00")
    title, _, date = rest.partition("\x00")
    if not is_commit(sha):
        raise GitHubError()
    return {"commit": sha, "short": short(sha), "title": title.strip()[:200], "date": date.strip()}


def _last(output: str) -> str:
    lines = [line.strip() for line in output.strip().splitlines() if line.strip()]
    return lines[-1][-200:] if lines else ""
