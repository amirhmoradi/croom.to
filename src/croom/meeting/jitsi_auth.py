"""
The key of a secured Jitsi Meet server (spec 2026-11-29, decision 8): the credentials file, the not-configured rule, and the token
the room signs for a join.

A Jitsi Meet server that lets only its own people start or join meetings takes a JSON Web Token. The file names the one server
the key is for and holds either the application's ID and its secret, from which the room signs a token for each join (HS256, for
that meeting only, good for a few hours), or a token made elsewhere, which is sent as it is:

    {"domain": "meet.example.org", "app_id": "croom", "app_secret": "..."}
    {"domain": "meet.example.org", "token": "eyJ..."}

A signed token may also be told its audience (`audience`, when the server accepts another than the application's ID) and its
subject (`sub`: the server's XMPP domain or a tenant, when the server checks one; `*`, any, when the file says nothing).

The key goes to the server the file names and to no other (JitsiCredentials.for_server). Standard library only: the root helper
imports this module to check a key before it saves it.
"""

import base64
import hashlib
import hmac
import json
import os
import time
import unicodedata
from dataclasses import dataclass
from typing import Any, Dict, Optional
from urllib.parse import quote, unquote

from croom.links import jitsi_domain

PLACEHOLDER = "REPLACE"
SECRET_KEYS = ("app_id", "app_secret")
TOKEN_TTL_S = 3 * 3600   # a token signed for a join: longer than most meetings, and no use the next day
CLOCK_SKEW_S = 30        # nbf and iat are backdated, so that a room clock slightly ahead of the server's still passes
TOKEN_SHAPE_PARTS = 3    # a JSON Web Token is three base64url parts with dots between them


class JitsiAuthError(Exception):
    """A problem with the key of a Jitsi Meet server, worded for the person setting up the room."""


@dataclass(frozen=True)
class JitsiCredentials:
    domain: str            # the one server the key is for, as the room's list writes it (croom.links.jitsi_domain)
    app_id: str = ""
    app_secret: str = ""
    token: str = ""        # a token made elsewhere, sent as it is
    audience: str = ""     # `aud` of a signed token; the application's ID when blank
    sub: str = ""          # `sub` of a signed token; "*" when blank

    @property
    def signs(self) -> bool:
        """True when the room signs a token for each join (the file holds the application's ID and secret)."""
        return bool(self.app_id and self.app_secret)

    def for_server(self, server: str) -> bool:
        """Whether this key is for `server` (an entry of the room's list): a key never goes to any other server."""
        return bool(self.domain) and jitsi_domain(server) == self.domain


def _read_json_object(path: str) -> Optional[Dict[str, Any]]:
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return None
    return data if isinstance(data, dict) else None


def _blank(data: Dict[str, Any], key: str) -> bool:
    value = data.get(key)
    return not isinstance(value, str) or not value.strip() or value.strip().startswith(PLACEHOLDER)


def _token_shaped(value: str) -> bool:
    parts = value.split(".")
    return len(parts) == TOKEN_SHAPE_PARTS and all(part and all(ch.isalnum() or ch in "-_" for ch in part) for part in parts)


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a Jitsi key file's content, in one sentence that repeats nothing secret; None when it is a key."""
    if _blank(data, "domain"):
        return "it does not name its server (\"domain\": \"meet.example.org\")"
    if not jitsi_domain(data["domain"]):
        return "its domain is not a server's name (such as meet.example.org)"
    has_token = not _blank(data, "token")
    present = [key for key in SECRET_KEYS if not _blank(data, key)]
    if has_token and present:
        return "it holds both a token and an application's secret: one or the other"
    if has_token:
        return None if _token_shaped(data["token"].strip()) else "its token is not a JSON Web Token (three parts with dots between them)"
    if len(present) != len(SECRET_KEYS):
        missing = " and ".join(key for key in SECRET_KEYS if key not in present)
        return f"{missing} missing or still {PLACEHOLDER}: a key is the application's ID and secret, or a token"
    return None


def jitsi_not_configured_reason(path: str) -> Optional[str]:
    """Why the key of a secured Jitsi Meet server cannot be used, in words for the person setting up the room; None when it can."""
    if not path:
        return "no jitsi_credentials_path in the config"
    if not (os.path.isfile(path) and os.access(path, os.R_OK)):
        return f"credentials file not found or unreadable: {path}"
    data = _read_json_object(path)
    if data is None:
        return f"credentials file is not a JSON object: {path}"
    problem = problem_with(data)
    return f"{problem} ({path})" if problem else None


def load_jitsi_credentials(path: str) -> JitsiCredentials:
    """The credentials file as a dataclass; raises JitsiAuthError with the not-configured reason."""
    reason = jitsi_not_configured_reason(path)
    if reason:
        raise JitsiAuthError(reason)
    data = _read_json_object(path) or {}
    text = {key: str(data.get(key) or "").strip() for key in ("app_id", "app_secret", "token", "audience", "sub")}
    return JitsiCredentials(domain=jitsi_domain(data["domain"]), **text)


def _b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def token_room(meeting: str) -> str:
    """The `room` claim for a meeting as a link names it ("WeeklyReview", "sales/Team%20Sync"): the meeting's own name without its
    tenant, as Jitsi Meet writes a room's name for its server (decoded, lower case, encoded again in lower case)."""
    name = meeting.rsplit("/", 1)[-1]
    try:
        name = unquote(name, errors="strict")
    except UnicodeDecodeError:
        pass
    return quote(unicodedata.normalize("NFKC", name).lower(), safe="-_.!~*'()").lower()


def jitsi_token(credentials: JitsiCredentials, meeting: str, display_name: str,
                now: Optional[float] = None, ttl_seconds: int = TOKEN_TTL_S) -> str:
    """The token for one join on the credentials' server: the ready-made one as it is, or one signed here (HS256 with the
    application's secret) for this meeting only, valid ttl_seconds, carrying the room's name."""
    if credentials.token:
        return credentials.token
    if not credentials.signs:
        raise JitsiAuthError("the Jitsi key holds neither a token nor an application's ID and secret")
    issued = int(now if now is not None else time.time()) - CLOCK_SKEW_S
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "iss": credentials.app_id,
        "aud": credentials.audience or credentials.app_id,
        "sub": credentials.sub or "*",
        "room": token_room(meeting),
        "iat": issued,
        "nbf": issued,
        "exp": issued + ttl_seconds,
        "context": {"user": {"name": display_name}},
    }
    signing_input = (_b64url(json.dumps(header, separators=(",", ":")).encode())
                     + "." + _b64url(json.dumps(payload, separators=(",", ":")).encode()))
    signature = hmac.new(credentials.app_secret.encode(), signing_input.encode(), hashlib.sha256).digest()
    return signing_input + "." + _b64url(signature)
