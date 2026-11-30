"""
Microsoft's calling library on the room (spec 2026-11-29 Teams, decision 3).

The room's Teams page needs `@azure/communication-calling`, whose licence does not let an open-source project ship it: distributing it
requires that everyone downstream agree to terms that protect Microsoft, and an indemnity. So Croom does not ship it. When the
organization asks in Settings (Meetings, Teams calling library, "Download from npm"), the agent downloads the one version Croom was
built and tested for from npm's registry, checks it against the SHA-512 npm publishes for that version (written here), and keeps two
files of it: `dist/sdk.bundle.js`, which the page loads, and `LICENSE`. Nothing else in the archive is written anywhere, and nothing is
downloaded without that request.

A new version is a change to Croom: the stand-in the tests use follows this version's type definitions.
"""

import base64
import hashlib
import io
import json
import logging
import os
import shutil
import tarfile
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)

PACKAGE = "@azure/communication-calling"
VERSION = "2.0.0"
TARBALL = "https://registry.npmjs.org/@azure/communication-calling/-/communication-calling-2.0.0.tgz"
# npm's dist.integrity for 2.0.0 (published 2026-09-24), as `npm view @azure/communication-calling@2.0.0 dist.integrity` gives it
INTEGRITY = "sha512-KnRWg3brTsLvKGb/jKXxki5jHV/QUG5Kavvu1Ne4pCSbcek2yT5m/7QbNnabFILUiCnLf/iHS8sGTwD5HqExbg=="
LICENCE_URL = "https://www.npmjs.com/package/@azure/communication-calling/v/2.0.0?activeTab=code"
MEMBERS = {"package/dist/sdk.bundle.js": "sdk.bundle.js", "package/LICENSE": "LICENSE"}
BUNDLE = "sdk.bundle.js"
MAX_DOWNLOAD = 32 * 1024 * 1024   # the archive is 3.6 MB
MAX_MEMBER = 24 * 1024 * 1024     # the bundle is 7.4 MB
DOWNLOAD_TIMEOUT_S = 120
SAVED = "saved.json"


class TeamsLibraryError(Exception):
    """A download refused or failed, in words for the person in Settings."""


def library_dir(data_dir: Path) -> Path:
    """Where the room keeps the library: <data dir>/teams-library/<version>."""
    return Path(data_dir) / "teams-library" / VERSION


def bundle_path(data_dir: Path) -> Optional[Path]:
    """The library's script when the room has it, else None."""
    path = library_dir(data_dir) / BUNDLE
    return path if path.is_file() else None


def library_state(data_dir: Path) -> Dict[str, Any]:
    """What Settings shows: {"installed", "version", "saved" (ISO time or None), "licence"}."""
    folder = library_dir(data_dir)
    saved = None
    try:
        saved = json.loads((folder / SAVED).read_text(encoding="utf-8")).get("saved")
    except (OSError, ValueError, AttributeError):
        saved = None
    return {"installed": bundle_path(data_dir) is not None, "version": VERSION, "package": PACKAGE, "saved": saved,
            "licence": LICENCE_URL}


def integrity_of(data: bytes) -> str:
    """npm's integrity string for a file: "sha512-" and the base64 of its SHA-512."""
    return "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode("ascii")


def unpack(archive: bytes, integrity: str = INTEGRITY) -> Dict[str, bytes]:
    """The two files the room keeps, from the package's archive, after its integrity is checked. Raises TeamsLibraryError."""
    if integrity_of(archive) != integrity:
        raise TeamsLibraryError(f"The file npm sent is not {PACKAGE} {VERSION} as npm published it: nothing was kept")
    found: Dict[str, bytes] = {}
    try:
        with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tar:
            for member in tar.getmembers():
                name = MEMBERS.get(member.name)
                if name is None or not member.isfile() or member.size > MAX_MEMBER:
                    continue
                extracted = tar.extractfile(member)
                if extracted is not None:
                    found[name] = extracted.read(MAX_MEMBER + 1)
    except (tarfile.TarError, OSError, EOFError) as e:
        raise TeamsLibraryError(f"The archive of {PACKAGE} could not be read: nothing was kept") from e
    if set(found) != set(MEMBERS.values()):
        raise TeamsLibraryError(f"The archive of {PACKAGE} {VERSION} does not hold the library: nothing was kept")
    return found


def keep(data_dir: Path, files: Dict[str, bytes], now: Optional[datetime] = None) -> Path:
    """Write the library's files where the room keeps them, all at once: a half-written library is never left in place."""
    folder = library_dir(data_dir)
    folder.parent.mkdir(parents=True, exist_ok=True)
    staging = Path(tempfile.mkdtemp(prefix=".download-", dir=folder.parent))
    try:
        for name, content in files.items():
            (staging / name).write_bytes(content)
        saved = (now or datetime.now(timezone.utc)).replace(microsecond=0).isoformat()
        (staging / SAVED).write_text(json.dumps({"package": PACKAGE, "version": VERSION, "saved": saved}), encoding="utf-8")
        # (the room's own agent serves the file to its own browser: nobody else on the machine needs to read it)
        for path in staging.iterdir():
            os.chmod(path, 0o600)
        os.chmod(staging, 0o700)
        if folder.exists():
            shutil.rmtree(folder)
        os.replace(staging, folder)
    finally:
        if staging.exists():
            shutil.rmtree(staging, ignore_errors=True)
    return folder


async def download(data_dir: Path, url: str = TARBALL, integrity: str = INTEGRITY) -> Dict[str, Any]:
    """Download the library from npm, check it and keep it. Answers library_state; raises TeamsLibraryError."""
    import aiohttp

    logger.info(f"Downloading {PACKAGE} {VERSION} from npm, as Settings asked")
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=DOWNLOAD_TIMEOUT_S)) as session:
            async with session.get(url) as response:
                if response.status != 200:
                    raise TeamsLibraryError(f"npm answered HTTP {response.status} for {PACKAGE} {VERSION}: nothing was kept")
                # (read to the end, a piece at a time: one read answers what has arrived so far, not the whole file)
                pieces, size = [], 0
                async for piece in response.content.iter_chunked(64 * 1024):
                    size += len(piece)
                    if size > MAX_DOWNLOAD:
                        raise TeamsLibraryError(f"npm sent more than {PACKAGE} {VERSION} weighs: nothing was kept")
                    pieces.append(piece)
    except (aiohttp.ClientError, TimeoutError, OSError) as e:
        raise TeamsLibraryError(f"The room could not reach npm's registry ({type(e).__name__}): check its internet connection") from e
    keep(data_dir, unpack(b"".join(pieces), integrity))
    logger.info(f"{PACKAGE} {VERSION} is on the room")
    return library_state(data_dir)
