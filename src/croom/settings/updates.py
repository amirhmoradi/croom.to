"""
What a room installs, and from where (spec 2026-12-07 updates from a mirror, sections 3.4 and 3.5): the update source file chooses GitHub
(through its API, as always) or a git source of the organization's own (croom.settings.git_source), a branch, and maybe a hold. The
control service asks it what Settings › Software shows and what **Update** offers; the root helper asks it, in its own clone, whether a
commit may be installed (`check`).

- Without the file: GitHub, `main`, the newest commit; the helper asks GitHub one question, as it always did.
- A hold (a tag, resolved as a tag and never as a branch, or a commit) must name a commit on the branch; Update offers it and only it,
  whether newer or older than what a device runs, and the helper installs it and nothing else.
- When the file names a source or a hold, a commit that does not read the file (from before this change) is not installed: on it the
  room would ask GitHub again and the hold would not hold.
"""

import time
from pathlib import Path
from typing import Any, Callable, Dict, Optional, Tuple

from croom.settings.git_source import GitSource, run_git
from croom.settings.github import CANT_CHECK, GitHub, GitHubError, is_commit, short
from croom.settings.update_source import UpdateSource, UpdateSourceError, load

HELD_NOT_ON = "The version this room is held at, {hold}, is not on {on}"
HELD_ONLY = "This room is held at {hold} ({short}): it installs that version only"
NOT_ON = "That version is not on {on}"
BEFORE_FEATURE = "That version is from before updates from a mirror: it would update from GitHub again"


class PolicyError(Exception):
    """A version the update source does not allow, or a source that can't be used: the words for the person."""


class UpdatePolicy:
    """
    Args:
        github: the GitHub client (the default source).
        config_dir: where update-source.json is (/etc/croom); None: no file, GitHub.
        clone: where a named source's bare clone is kept (the helper's own folder, or the room's data folder).
        owner: the helper's own user, which /etc/croom, the file and the clone must belong to; None for the control service.
        run, run_long, env, clock: for git (croom.settings.git_source.GitSource).
    """

    def __init__(self, github: GitHub, config_dir: Optional[Path], clone: Optional[Path], owner: Optional[int] = None,
                 run: Callable = run_git, run_long: Optional[Callable] = None, env: Optional[Dict[str, str]] = None,
                 clock: Callable[[], float] = time.monotonic):
        self._github = github
        self._config_dir = Path(config_dir) if config_dir is not None else None
        self._clone = Path(clone) if clone is not None else None
        self._owner = owner
        self._run, self._run_long, self._env, self._clock = run, run_long, env, clock
        self._sources: Dict[Tuple[str, str], Any] = {}

    @property
    def github(self) -> GitHub:
        return self._github

    def source(self) -> UpdateSource:
        """The update source file as it is now; UpdateSourceError when it can't be used."""
        if self._config_dir is None:
            return UpdateSource()
        return load(self._config_dir, self._owner)

    def vcs(self, source: UpdateSource):
        """The client that answers for `source`: the GitHub client (another of the same, for another branch), or a GitSource."""
        if source.github:
            if source.branch == getattr(self._github, "branch", "main"):
                return self._github
            key = ("github", source.branch)
            if key not in self._sources:
                self._sources[key] = GitHub(fetch=self._github._fetch, clock=self._github._clock, repo=self._github.repo,
                                            branch=source.branch)
            return self._sources[key]
        if self._clone is None:
            raise UpdateSourceError(CANT_CHECK)
        key = (source.url, source.branch)
        if key not in self._sources:
            self._sources.clear()
            self._sources[key] = GitSource(source.url, source.branch, self._clone, run=self._run, run_long=self._run_long,
                                           clock=self._clock, owner=self._owner, env=self._env)
        return self._sources[key]

    @staticmethod
    def held(source: UpdateSource, vcs) -> Optional[str]:
        """The commit the hold names now, when it is on the branch; None otherwise. GitHubError when the source can't say."""
        commit = source.hold if is_commit(source.hold) else vcs.tag(source.hold)
        if commit is None or not vcs.on_branch(commit):
            return None
        return commit

    def _source_and_vcs(self):
        try:
            source = self.source()
            return source, self.vcs(source)
        except UpdateSourceError as e:
            raise PolicyError(str(e)) from e

    def target(self) -> str:
        """The commit Update offers: the held one, or the newest of the branch. PolicyError or GitHubError otherwise."""
        source, vcs = self._source_and_vcs()
        if source.hold is None:
            return vcs.newest()["commit"]
        held = self.held(source, vcs)
        if held is None:
            raise PolicyError(HELD_NOT_ON.format(hold=source.hold, on=source.on_words))
        return held

    def check(self, commit: str) -> None:
        """The helper's question before it installs `commit`, answered afresh: PolicyError in words when the source does not allow it,
        GitHubError when the source can't say. Without the file this is today's one question (is it on main on GitHub)."""
        source, vcs = self._source_and_vcs()
        if hasattr(vcs, "refresh"):      # a named source: fetched now, whatever the cache says
            vcs.refresh()
        if source.hold is not None:
            held = self.held(source, vcs)
            if held is None:
                raise PolicyError(HELD_NOT_ON.format(hold=source.hold, on=source.on_words))
            if commit != held:
                raise PolicyError(HELD_ONLY.format(hold=source.hold, short=short(held)))
        if not vcs.on_branch(commit):
            raise PolicyError(NOT_ON.format(on=source.on_words))
        if source.names_policy and not vcs.has_feature(commit):
            raise PolicyError(BEFORE_FEATURE)

    def check_source(self, source: UpdateSource) -> Optional[str]:
        """The root command's checks of a source before it is written (spec 4.1), in the helper's own clone: the branch is there and
        answers, and a hold names a commit on it that reads the file. Answers the held commit (or None); PolicyError or GitHubError."""
        vcs = self.vcs(source)
        if hasattr(vcs, "refresh"):
            vcs.refresh()
        else:
            vcs.newest()
        if source.hold is None:
            return None
        held = self.held(source, vcs)
        if held is None:
            raise PolicyError(HELD_NOT_ON.format(hold=source.hold, on=source.on_words))
        if not vcs.has_feature(held):
            raise PolicyError(BEFORE_FEATURE)
        return held

    def has_feature(self, commit: str) -> bool:
        """Whether `commit` reads the update source (for what is offered to a table Pi on a branch other than main)."""
        _, vcs = self._source_and_vcs()
        return vcs.has_feature(commit)

    def summary(self, running: Optional[str]) -> Dict[str, Any]:
        """What Settings › Software shows of a device that runs `running`: GitHub's summary's keys ("newest", "running", "changes",
        "more", "up_to_date", "error"), and "source" (the file as shown, None when it can't be used); with a hold, "held" {"name",
        "commit", "short"} and "older" (the held version is older than the running one); with a named source, "off_branch" when the
        running version is not on the branch any more. Never raises."""
        answer: Dict[str, Any] = {"newest": None, "running": None, "changes": None, "more": 0, "up_to_date": None, "error": None}
        try:
            source = self.source()
            vcs = self.vcs(source)
        except UpdateSourceError as e:
            return dict(answer, error=str(e), source=None)
        if source.hold is None:
            answer = vcs.summary(running)
        else:
            answer = self._held_summary(source, vcs, running, answer)
        if not source.github and is_commit(running) and answer["error"] is None:
            try:
                if not vcs.on_branch(running):
                    answer["off_branch"] = True
            except GitHubError:
                pass
        answer["source"] = source.shown()
        return answer

    def _held_summary(self, source: UpdateSource, vcs, running: Optional[str], answer: Dict[str, Any]) -> Dict[str, Any]:
        answer["held"] = {"name": source.hold, "commit": None, "short": None}
        try:
            held = self.held(source, vcs)
            if held is not None:
                answer["newest"] = vcs.commit(held)
        except GitHubError:
            answer["error"] = CANT_CHECK
            return answer
        if held is None:
            answer["error"] = HELD_NOT_ON.format(hold=source.hold, on=source.on_words)
            return answer
        answer["held"].update(commit=held, short=short(held))
        if not is_commit(running):
            return answer
        answer["up_to_date"] = running == held
        try:
            between = vcs.compare(running, held)
        except GitHubError as e:
            if e.status != 404:
                answer["error"] = CANT_CHECK
            return answer
        answer.update(running=between["base"], changes=between["commits"], more=between["more"], older=between["status"] == "behind")
        return answer
