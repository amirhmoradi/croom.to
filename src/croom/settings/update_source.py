"""
Where a room's updates come from (spec 2026-12-07 updates from a mirror): /etc/croom/update-source.json, which only root writes (the
root command `python -m croom.admin --update-source`, or the installer). Settings › Software shows it and cannot change it.

    {"source": "https://git.example.org/it/croom.to.git", "branch": "main", "hold": "v2.4.0",
     "door_sign": "https://git.example.org/it/croom-door-sign/door-sign.json" | "github" | "none",
     "browser_download_host": "https://mirror.example.org/playwright"}

Every key is optional, and no file is today's room: GitHub (through its API), `main`, the newest commit, the door sign's releases on
GitHub, Playwright's own download host. A named source turns the door sign's GitHub releases off unless the file says "github".

The helper reads the file only when /etc/croom and the file are its own (root's) and writable by no one else, and the file is a regular
file (never a link it would follow): otherwise it refuses every update and never falls back to GitHub (`load(..., owner=geteuid())`).
The control service, which runs as the room's user, reads it to show it (`owner=None`): what is installed is the helper's to decide.

URLs (source, door_sign, browser_download_host) are https:// only, with no user or password, query or fragment, at most 300 characters:
whoever could choose them would choose what root runs. `branch` and a `hold` that is not a commit follow git's rules for a ref name, in
a narrower pattern, since they go into a refspec. This file's presence in a commit is how a version is known to read it (FEATURE_PATH).
"""

import contextlib
import json
import os
import re
import stat
import tempfile
import urllib.parse
from dataclasses import dataclass, fields
from pathlib import Path
from typing import Any, Dict, Optional

FILE_NAME = "update-source.json"
SHOWN_PATH = "/etc/croom/update-source.json"
GITHUB_URL = "https://github.com/amirhmoradi/croom.to.git"
DEFAULT_BRANCH = "main"
FEATURE_PATH = "src/croom/settings/update_source.py"   # a commit that has this file reads the update source
MAX_URL = 300
MAX_FILE = 64 * 1024
COMMIT = re.compile(r"[0-9a-f]{40}")
REF_NAME = re.compile(r"[A-Za-z0-9_][A-Za-z0-9._/-]{0,99}")
COMMAND = "sudo /opt/croom/venv/bin/python -m croom.admin --update-source"
NOT_ROOTS = f"The update source in {SHOWN_PATH} is not root's: fix it over SSH"
DIR_NOT_ROOTS = "/etc/croom is not root's alone, so the update source can't be trusted: fix it over SSH"


class UpdateSourceError(Exception):
    """The update source can't be used: the words for the person (the helper refuses every update with them)."""


def is_commit(value: Any) -> bool:
    return isinstance(value, str) and bool(COMMIT.fullmatch(value))


def is_ref_name(value: Any) -> bool:
    """A branch or tag name by git's rules, narrowed: letters, digits, `.`, `_`, `/`, `-`; no `..`, `//` or `/.`; not starting with
    `-`, `/` or `.`; not ending in `/` or `.lock`; at most 100 characters."""
    if not isinstance(value, str) or not REF_NAME.fullmatch(value):
        return False
    return not (".." in value or "//" in value or "/." in value or value.endswith(("/", ".lock", ".")))


def check_url(url: Any, what: str) -> str:
    """`url` when it follows the rules; UpdateSourceError in words otherwise."""
    if not isinstance(url, str) or not url.lower().startswith("https://"):
        raise UpdateSourceError(_unusable(f"its {what} must be an https:// address"))
    if len(url) > MAX_URL:
        raise UpdateSourceError(_unusable(f"its {what} is longer than {MAX_URL} characters"))
    if any(c.isspace() or ord(c) < 32 for c in url):
        raise UpdateSourceError(_unusable(f"its {what} has a space in it"))
    parts = urllib.parse.urlsplit(url)
    if parts.username is not None or parts.password is not None or "@" in parts.netloc:
        raise UpdateSourceError(_unusable(f"its {what} has a user or password in it (the rooms read it without a sign-in)"))
    if parts.query or parts.fragment or "?" in url or "#" in url:
        raise UpdateSourceError(_unusable(f"its {what} has a query or a fragment"))
    try:
        parts.port
    except ValueError as e:
        raise UpdateSourceError(_unusable(f"its {what} names no server")) from e
    if not parts.hostname:
        raise UpdateSourceError(_unusable(f"its {what} names no server"))
    return url


def normalized(url: str) -> str:
    """`url` as two that name the same repository compare: scheme and server in lower case, the default port dropped, a trailing `/`
    and a trailing `.git` dropped."""
    parts = urllib.parse.urlsplit(url.strip())
    host = (parts.hostname or "").lower()
    port = parts.port
    if port is not None and port != 443:
        host = f"{host}:{port}"
    path = parts.path.rstrip("/")
    if path.endswith(".git"):
        path = path[: -len(".git")]
    return f"{parts.scheme.lower()}://{host}{path.rstrip('/')}"


def host_of(url: str) -> str:
    return (urllib.parse.urlsplit(url).hostname or url).lower()


def _unusable(why: str) -> str:
    return f"The update source in {SHOWN_PATH} can't be used: {why}: fix it over SSH"


@dataclass(frozen=True)
class UpdateSource:
    source: Optional[str] = None
    branch: str = DEFAULT_BRANCH
    hold: Optional[str] = None
    door_sign: Optional[str] = None
    browser_download_host: Optional[str] = None

    @property
    def github(self) -> bool:
        """Whether the versions come from GitHub (through its API), as they always did."""
        return self.source is None

    @property
    def names_policy(self) -> bool:
        """Whether the file names a source or a hold: then a version that does not read this file is not installed."""
        return self.source is not None or self.hold is not None

    @property
    def url(self) -> str:
        return self.source or GITHUB_URL

    @property
    def where(self) -> str:
        return "GitHub" if self.github else host_of(self.source)

    @property
    def on_words(self) -> str:
        """"main on GitHub" (today's words), or "stable of git.example.org"."""
        return f"{self.branch} on GitHub" if self.github else f"{self.branch} of {self.where}"

    @property
    def door_sign_mode(self) -> str:
        """"github", "none", or the URL of the door sign's manifest."""
        if self.door_sign is not None:
            return self.door_sign
        return "github" if self.github else "none"

    def to_json(self) -> Dict[str, Any]:
        """The file's content: the keys that differ from their default."""
        data = {item.name: getattr(self, item.name) for item in fields(self) if getattr(self, item.name) is not None}
        if data["branch"] == DEFAULT_BRANCH:
            del data["branch"]
        return data

    def shown(self) -> Dict[str, Any]:
        """What Settings › Software shows of it: where, the branch, the hold, the door sign's source, and the command to change it."""
        return {"github": self.github, "url": self.url, "where": self.where, "branch": self.branch, "hold": self.hold,
                "door_sign": self.door_sign_mode, "file": SHOWN_PATH, "command": COMMAND}


def from_json(data: Any) -> UpdateSource:
    """The file's content as an UpdateSource; UpdateSourceError in words when a key or a value breaks the rules."""
    if not isinstance(data, dict):
        raise UpdateSourceError(_unusable("it is not a JSON object"))
    known = {item.name for item in fields(UpdateSource)}
    extra = sorted(str(key) for key in data if key not in known)
    if extra:
        raise UpdateSourceError(_unusable(f"it has keys Croom does not know ({', '.join(extra)})"))
    source = data.get("source")
    if source is not None:
        check_url(source, "source")
    branch = data.get("branch", DEFAULT_BRANCH)
    if not is_ref_name(branch):
        raise UpdateSourceError(_unusable("its branch is not a branch name"))
    hold = data.get("hold")
    if hold is not None and not (is_commit(hold) or is_ref_name(hold)):
        raise UpdateSourceError(_unusable("its hold is neither a tag nor a commit (40 characters, 0 to 9 and a to f)"))
    door_sign = data.get("door_sign")
    if door_sign is not None and door_sign not in ("github", "none"):
        check_url(door_sign, "door sign source")
    host = data.get("browser_download_host")
    if host is not None:
        check_url(host, "browser download host")
    return UpdateSource(source=source, branch=branch, hold=hold, door_sign=door_sign, browser_download_host=host)


def _sealed(info: os.stat_result, owner: int) -> bool:
    return info.st_uid == owner and not info.st_mode & 0o022


def load(config_dir: Path, owner: Optional[int]) -> UpdateSource:
    """The update source in `config_dir` (/etc/croom). With `owner` (the helper's own user), /etc/croom must be that user's and writable
    by no one else, and so must the file, a regular file opened without following a link: UpdateSourceError otherwise. No file is
    today's room (UpdateSource())."""
    config_dir = Path(config_dir)
    if owner is not None:
        try:
            info = os.lstat(config_dir)
        except OSError as e:
            raise UpdateSourceError(DIR_NOT_ROOTS) from e
        if not stat.S_ISDIR(info.st_mode) or not _sealed(info, owner):
            raise UpdateSourceError(DIR_NOT_ROOTS)
    path = config_dir / FILE_NAME
    try:
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | getattr(os, "O_NONBLOCK", 0))
    except FileNotFoundError:
        return UpdateSource()
    except OSError as e:
        if owner is None and not os.path.islink(path):
            raise UpdateSourceError(_unusable(f"it can't be read ({e.strerror})")) from e
        raise UpdateSourceError(NOT_ROOTS) from e
    try:
        info = os.fstat(fd)
        if not stat.S_ISREG(info.st_mode) or (owner is not None and not _sealed(info, owner)):
            raise UpdateSourceError(NOT_ROOTS)
        raw = os.read(fd, MAX_FILE + 1)
    finally:
        os.close(fd)
    if len(raw) > MAX_FILE:
        raise UpdateSourceError(_unusable("it is larger than an update source can be"))
    try:
        data = json.loads(raw.decode("utf-8"))
    except ValueError as e:
        raise UpdateSourceError(f"The update source in {SHOWN_PATH} can't be read (it is not JSON): fix it over SSH") from e
    return from_json(data)


def save(config_dir: Path, source: Optional[UpdateSource]) -> None:
    """Write `source` as the file, whole (a temporary file beside it, fsync, rename), mode 644, as the user running this (root); None
    removes the file (back to GitHub and main, with no hold)."""
    path = Path(config_dir) / FILE_NAME
    if source is None:
        with contextlib.suppress(FileNotFoundError):
            path.unlink()
        return
    content = (json.dumps(source.to_json(), indent=2) + "\n").encode("utf-8")
    fd, temp = tempfile.mkstemp(dir=str(config_dir), prefix=f".{FILE_NAME}.")
    try:
        os.fchmod(fd, 0o644)
        with os.fdopen(fd, "wb") as f:
            fd = -1
            f.write(content)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temp, path)
    except BaseException:
        if fd >= 0:
            os.close(fd)
        with contextlib.suppress(FileNotFoundError):
            os.unlink(temp)
        raise
