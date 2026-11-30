"""
The notes on the room computer (spec 2026-11-30 AI in the room, section 9 point 8, phase 2).

One file per meeting in the notes folder (/var/lib/croom/notes on a room device), mode 600. Its name is the SHA-256 of the link's id;
its content is one plain line, the header, which says the hour the file is deleted, then the notes and the words encrypted with
AES-GCM under the link's key. The key is in the link and nowhere else: the room never writes it down, so the room's own user, a copy
of the card and a later bug in a route cannot read a meeting's notes; only a holder of the link can.

The link is `/notes/<id>/<key>`: the id is 96 random bits and the key 128, both from `secrets`, each written in URL-safe base64
(16 and 22 characters). Why that many: someone who guesses must guess the id first (every wrong one is the same 404), and 2^96 ids
at a million tries a second is about 2.5 × 10^15 years, against notes kept 168 hours at most. Whoever has the card has the files
and their names, and must find a 128-bit AES key: the work AES-128 is trusted for. The link stays short enough for a QR code a phone
reads off the table (croom.control.qr holds 106 characters).

Opening compares the id's hash with the name of every file the room holds, each in constant time (hmac.compare_digest), and on a
miss decrypts a dummy as a wrong key would be decrypted: a wrong id and a wrong key take the same steps and answer alike, so nothing
tells whether an id exists. The sweep deletes what is due (the header's hour, and anything in the folder that is not a notes file):
at each start and every minute, by a clock the caller gives.
"""

import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

logger = logging.getLogger(__name__)

MAGIC = b"CROOM-NOTES 1 "
ID_BYTES = 12                 # 96 bits
KEY_BYTES = 16                # 128 bits: AES-128-GCM
NONCE_BYTES = 12
NAME_LENGTH = 64              # a SHA-256 in hexadecimal
MAX_FILE = 32 * 1024 * 1024   # the words of three hours and the notes are far less
PARTIAL_KEPT_S = 60.0         # a file being written is left alone this long by the sweep
ID_LENGTH = len(base64.urlsafe_b64encode(bytes(ID_BYTES)).rstrip(b"="))     # 16
KEY_LENGTH = len(base64.urlsafe_b64encode(bytes(KEY_BYTES)).rstrip(b"="))   # 22
_URLSAFE = frozenset("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_")


def _text(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _raw(text: str, length: int, size: int) -> Optional[bytes]:
    """The bytes of an id or a key as the link writes them; None when the text is not one."""
    if not isinstance(text, str) or len(text) != length or not set(text) <= _URLSAFE:
        return None
    try:
        raw = base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))
    except (ValueError, TypeError):
        return None
    if len(raw) != size or _text(raw) != text:      # one text for each id and key: no second spelling of the same bytes
        return None
    return raw


def new_link() -> Tuple[str, str]:
    """A new link's (id, key), from the operating system's random source."""
    return _text(secrets.token_bytes(ID_BYTES)), _text(secrets.token_bytes(KEY_BYTES))


def name_of(link_id: str) -> str:
    """The file's name for a link's id: its SHA-256, in hexadecimal."""
    return hashlib.sha256(link_id.encode("ascii", "replace")).hexdigest()


def well_formed(link_id: str, key: str) -> bool:
    """Whether an id and a key are of the link's shape (a test of the text only: it says nothing of whether they open anything)."""
    return _raw(link_id, ID_LENGTH, ID_BYTES) is not None and _raw(key, KEY_LENGTH, KEY_BYTES) is not None


def key_check(key: str) -> str:
    """What the room may keep to know a key again without keeping it (for notes that could not be written): its SHA-256, with a
    word of its own so that it is never the same as a file's name."""
    return hashlib.sha256(b"croom-notes-key\0" + key.encode("ascii", "replace")).hexdigest()


class NotesStore:
    """The notes folder. `clock` gives the time in seconds since the epoch (time.time unless a test gives its own)."""

    def __init__(self, folder, clock: Callable[[], float] = time.time):
        self.folder = Path(folder)
        self._clock = clock
        self._dummy_key = AESGCM.generate_key(bit_length=KEY_BYTES * 8)
        self._dummy = b"\0" * NONCE_BYTES + AESGCM(self._dummy_key).encrypt(b"\0" * NONCE_BYTES, b"{}", b"")

    # --- writing

    def save(self, link_id: str, key: str, content: Dict[str, Any], delete_at: float) -> Path:
        """Encrypt `content` (the notes, the words, and what the page shows) under `key` and keep it until `delete_at`. The file is
        written beside its place and moved there, mode 600 from its first byte. Returns its path. OSError when it cannot be written."""
        raw_key = _raw(key, KEY_LENGTH, KEY_BYTES)
        if raw_key is None or _raw(link_id, ID_LENGTH, ID_BYTES) is None:
            raise ValueError("not a link of the room's own making")
        self.folder.mkdir(parents=True, exist_ok=True)
        os.chmod(self.folder, 0o700)
        name = name_of(link_id)
        header = MAGIC + json.dumps({"delete_at": round(float(delete_at), 3)}, separators=(",", ":")).encode() + b"\n"
        nonce = secrets.token_bytes(NONCE_BYTES)
        sealed = AESGCM(raw_key).encrypt(nonce, json.dumps(content, ensure_ascii=False).encode("utf-8"), header + name.encode())
        path = self.folder / name
        partial = self.folder / f".{name}.partial"
        descriptor = os.open(partial, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        try:
            with os.fdopen(descriptor, "wb") as f:
                f.write(header + nonce + sealed)
                f.flush()
                os.fsync(f.fileno())
            os.replace(partial, path)
        except BaseException:
            partial.unlink(missing_ok=True)
            raise
        return path

    # --- reading

    def _names(self) -> List[str]:
        try:
            return [entry.name for entry in os.scandir(self.folder) if len(entry.name) == NAME_LENGTH and entry.is_file()]
        except OSError:
            return []

    def _found(self, link_id: str) -> Optional[Path]:
        """The file of an id, found by comparing its hash with every name, each in constant time (all are compared, found or not)."""
        wanted = name_of(link_id).encode()
        found = None
        for name in self._names():
            if hmac.compare_digest(name.encode(), wanted):
                found = name
        return self.folder / found if found is not None else None

    @staticmethod
    def _split(blob: bytes) -> Optional[Tuple[bytes, Dict[str, Any], bytes]]:
        """(the header line, what it says, the rest) of a notes file; None when it is not one."""
        if not blob.startswith(MAGIC):
            return None
        end = blob.find(b"\n")
        if end < 0:
            return None
        try:
            about = json.loads(blob[len(MAGIC):end])
        except ValueError:
            return None
        if not isinstance(about, dict) or not isinstance(about.get("delete_at"), (int, float)):
            return None
        return blob[: end + 1], about, blob[end + 1:]

    def open(self, link_id: str, key: str) -> Optional[Dict[str, Any]]:
        """What the notes file of this link holds, with "delete_at" (its hour), or None for a link that opens nothing: a wrong id, a
        wrong key, notes that are due to go, and a file that is not one all answer None, after the same steps."""
        raw_key = _raw(key, KEY_LENGTH, KEY_BYTES)
        path = self._found(link_id) if _raw(link_id, ID_LENGTH, ID_BYTES) is not None else None
        blob = None
        if path is not None:
            try:
                with open(path, "rb") as f:
                    blob = f.read(MAX_FILE + 1)
            except OSError:
                blob = None
        parts = self._split(blob) if blob is not None and len(blob) <= MAX_FILE else None
        if parts is None or raw_key is None:
            try:   # the same work as a wrong key, so that a miss takes as long as a refusal
                AESGCM(self._dummy_key if raw_key is None else raw_key).decrypt(self._dummy[:NONCE_BYTES], self._dummy[NONCE_BYTES:],
                                                                                  b"miss")
            except InvalidTag:
                pass
            return None
        header, about, rest = parts
        try:
            plain = AESGCM(raw_key).decrypt(rest[:NONCE_BYTES], rest[NONCE_BYTES:], header + path.name.encode())
        except (InvalidTag, ValueError):
            return None
        if about["delete_at"] <= self._clock():
            return None
        try:
            content = json.loads(plain.decode("utf-8"))
        except ValueError:
            return None
        if not isinstance(content, dict):
            return None
        content["delete_at"] = about["delete_at"]
        return content

    def delete(self, link_id: str, key: str) -> bool:
        """Delete now: the file goes, if this link opens it (an id alone deletes nothing). Whether it did."""
        if self.open(link_id, key) is None:
            return False
        path = self._found(link_id)
        if path is None:
            return False
        try:
            path.unlink()
        except FileNotFoundError:
            return False
        return True

    # --- deleting on time

    def sweep(self) -> int:
        """Delete every notes file whose hour has come, every file that is not a notes file, and what a write cut off left. Returns
        how many notes files went. Never raises: what cannot be deleted now is tried at the next sweep, and said."""
        now = self._clock()
        gone = 0
        try:
            entries = list(os.scandir(self.folder))
        except FileNotFoundError:
            return 0
        except OSError as e:
            logger.warning(f"The notes folder {self.folder} cannot be read: {e}")
            return 0
        for entry in entries:
            path = Path(entry.path)
            try:
                if entry.is_dir(follow_symlinks=False):
                    continue
                due = True
                if entry.name.endswith(".partial") and entry.stat().st_mtime > time.time() - PARTIAL_KEPT_S:
                    continue                   # a save under way (one is written in well under a minute)
                if len(entry.name) == NAME_LENGTH:
                    with open(path, "rb") as f:
                        parts = self._split(f.read(4096))
                    due = parts is None or parts[1]["delete_at"] <= now
                    gone += 1 if due else 0
                if due:
                    path.unlink(missing_ok=True)
            except OSError as e:
                logger.warning(f"A notes file could not be deleted ({e}): it is tried again in a minute")
        return gone

    def count(self) -> int:
        """How many notes files the folder holds (for the tests and the journal: never which)."""
        return len(self._names())
