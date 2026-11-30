"""
The room's key to its organization's Azure Communication Services resource, and the tokens it makes with it (spec 2026-11-29 Teams,
decision 2): the credentials file, the not-configured rule, the request signature, and the Identity API.

The file is what the resource's **Keys** page shows, one of two ways:

    {"connection_string": "endpoint=https://<resource>.communication.azure.com/;accesskey=..."}
    {"endpoint": "https://<resource>.communication.azure.com/", "access_key": "..."}

For each join the room creates an identity with a `voip` token (POST {endpoint}/identities?api-version=2023-10-01), renews the token
while the meeting lasts (POST {endpoint}/identities/{id}/:issueAccessToken), and deletes the identity when it leaves, which revokes its
tokens. Every request is signed with the access key as Microsoft's HMAC-SHA256 scheme says ("Azure Communication Services
Authentication", and the HMAC header tutorial): the key never leaves the agent, and the page sees only tokens.

The file's checks use the standard library only: the root helper imports this module to check a key before it saves it. The Identity
API client imports aiohttp when it is first used.
"""

import base64
import binascii
import hashlib
import hmac
import json
import os
from dataclasses import dataclass
from datetime import datetime, timezone
from email.utils import format_datetime
from typing import Any, Dict, Optional, Tuple
from urllib.parse import quote, urlsplit

PLACEHOLDER = "REPLACE"
API_VERSION = "2023-10-01"
SCOPES = ["voip"]                  # what a room's token is for: calls, nothing else (no chat)
TOKEN_MINUTES = 60                 # the shortest a token may be (60 to 1,440); renewed while the meeting lasts
REQUEST_TIMEOUT_S = 20
KEY_REFUSED = "Azure Communication Services did not accept the room's key: check it in Settings, Meetings"


class TeamsAuthError(Exception):
    """A problem with the room's Azure Communication Services key or with a request made with it, in words for the person at the
    table or setting up the room. `refused` is True when the resource said the key was not good (401 or 403)."""

    def __init__(self, words: str, refused: bool = False):
        super().__init__(words)
        self.refused = refused


@dataclass(frozen=True)
class TeamsCredentials:
    endpoint: str          # https://<resource>.communication.azure.com, without a final slash
    access_key: str        # base64, as the Keys page shows it

    @property
    def host(self) -> str:
        return urlsplit(self.endpoint).netloc

    @property
    def resource(self) -> str:
        """The resource's name, for Settings ("Key for <resource>"): the first label of its host."""
        return (urlsplit(self.endpoint).hostname or "").split(".")[0]


def _read_json_object(path: str) -> Optional[Dict[str, Any]]:
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return None
    return data if isinstance(data, dict) else None


def _blank(value: Any) -> bool:
    return not isinstance(value, str) or not value.strip() or value.strip().startswith(PLACEHOLDER)


def parse_connection_string(text: str) -> Tuple[str, str]:
    """(endpoint, access key) from a connection string "endpoint=https://...;accesskey=...": the parts in any order, the names in
    any case. ("", "") for a part that is missing."""
    parts: Dict[str, str] = {}
    for piece in (text or "").split(";"):
        name, sep, value = piece.partition("=")
        if sep:
            parts[name.strip().lower()] = value.strip()
    return parts.get("endpoint", ""), parts.get("accesskey", "")


def _endpoint_and_key(data: Dict[str, Any]) -> Tuple[Any, Any]:
    if not _blank(data.get("connection_string")):
        return parse_connection_string(data["connection_string"])
    return data.get("endpoint"), data.get("access_key")


def _clean_endpoint(value: Any) -> str:
    """The endpoint as the room uses it ("https://name.communication.azure.com"), or "" when it is not an https address with a host
    and nothing after it but a slash."""
    if _blank(value):
        return ""
    try:
        parts = urlsplit(value.strip())
    except ValueError:
        return ""
    if parts.scheme.lower() != "https" or not parts.hostname or parts.path not in ("", "/") or parts.query or parts.fragment:
        return ""
    if parts.username or parts.password:
        return ""
    try:
        port = parts.port
    except ValueError:
        return ""
    # (the signature names the host as the request's Host header does: without :443)
    return f"https://{parts.hostname.lower()}" + (f":{port}" if port and port != 443 else "")


def _key_bytes(value: Any) -> Optional[bytes]:
    if _blank(value):
        return None
    try:
        raw = base64.b64decode(value.strip(), validate=True)
    except (binascii.Error, ValueError):
        return None
    return raw or None


def problem_with(data: Dict[str, Any]) -> Optional[str]:
    """What is wrong with a Teams key file's content, in one sentence that repeats nothing secret; None when it is a key."""
    if _blank(data.get("connection_string")) and _blank(data.get("endpoint")) and _blank(data.get("access_key")):
        return ("it holds no connection string: copy it from the Azure Communication Services resource's Keys page "
                f"(\"connection_string\": \"endpoint=https://...;accesskey=...\"), or still says {PLACEHOLDER}")
    endpoint, key = _endpoint_and_key(data)
    if not _clean_endpoint(endpoint):
        return "its endpoint is not the resource's https address (such as https://name.communication.azure.com/)"
    if _key_bytes(key) is None:
        return "its access key is missing or is not the key the Keys page shows (base64)"
    return None


def teams_not_configured_reason(path: str) -> Optional[str]:
    """Why the room's Azure Communication Services key cannot be used, in words for the person setting up the room; None when it can."""
    if not path:
        return "no teams_credentials_path in the config"
    if not (os.path.isfile(path) and os.access(path, os.R_OK)):
        return f"credentials file not found or unreadable: {path}"
    data = _read_json_object(path)
    if data is None:
        return f"credentials file is not a JSON object: {path}"
    problem = problem_with(data)
    return f"{problem} ({path})" if problem else None


def credentials_from(data: Dict[str, Any]) -> TeamsCredentials:
    """The credentials in a key file's content that problem_with has passed."""
    endpoint, key = _endpoint_and_key(data)
    return TeamsCredentials(endpoint=_clean_endpoint(endpoint), access_key=key.strip())


def load_teams_credentials(path: str) -> TeamsCredentials:
    """The credentials file as a dataclass; raises TeamsAuthError with the not-configured reason."""
    reason = teams_not_configured_reason(path)
    if reason:
        raise TeamsAuthError(reason)
    return credentials_from(_read_json_object(path) or {})


def summary(data: Dict[str, Any]) -> str:
    """What Settings says of a good key: the resource it is for, never the key."""
    return f"Key for {credentials_from(data).resource}"


# ----- the signature


def content_hash(body: bytes) -> str:
    return base64.b64encode(hashlib.sha256(body).digest()).decode("ascii")


def http_date(now: Optional[datetime] = None) -> str:
    """The x-ms-date header: RFC 1123, in GMT, in English whatever the locale."""
    return format_datetime((now or datetime.now(timezone.utc)).astimezone(timezone.utc), usegmt=True)


def signed_headers(method: str, url: str, body: bytes, access_key: str, now: Optional[datetime] = None) -> Dict[str, str]:
    """The headers that sign one request with the resource's access key: x-ms-date, x-ms-content-sha256 and Authorization, over the
    string "VERB\\n<path and query>\\n<date>;<host>;<content hash>" (HMAC-SHA256 with the base64-decoded key, base64)."""
    parts = urlsplit(url)
    path_and_query = parts.path + (f"?{parts.query}" if parts.query else "")
    date = http_date(now)
    digest = content_hash(body)
    to_sign = f"{method.upper()}\n{path_and_query}\n{date};{parts.netloc};{digest}"
    signature = base64.b64encode(hmac.new(base64.b64decode(access_key), to_sign.encode("utf-8"), hashlib.sha256).digest()).decode("ascii")
    return {
        "x-ms-date": date,
        "x-ms-content-sha256": digest,
        "Authorization": f"HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature={signature}",
    }


def _expires_ms(text: Any) -> int:
    """An expiresOn as the Identity API writes it ("2023-10-10T21:39:39.3244584+00:00") in milliseconds since 1970. Python reads at most
    six digits of a fraction, so the rest is dropped."""
    value = str(text or "").strip().replace("Z", "+00:00")
    if "." in value:
        head, _, tail = value.partition(".")
        digits = "".join(ch for ch in tail if ch.isdigit())
        zone = tail[len(digits):]
        value = f"{head}.{digits[:6]}{zone}"
    try:
        when = datetime.fromisoformat(value)
    except ValueError as e:
        raise TeamsAuthError("Azure Communication Services answered with a token whose expiry the room cannot read") from e
    if when.tzinfo is None:
        when = when.replace(tzinfo=timezone.utc)
    return int(when.timestamp() * 1000)


class TeamsIdentity:
    """The Identity API of the room's resource: an identity and a token for each join, a token renewed, the identity deleted."""

    def __init__(self, credentials: TeamsCredentials, timeout: float = REQUEST_TIMEOUT_S):
        self.credentials = credentials
        self.timeout = timeout

    async def _send(self, method: str, path: str, payload: Optional[Dict[str, Any]]) -> Tuple[int, Any]:
        import aiohttp   # (the root helper imports this module for the key's checks, and has no use for aiohttp)
        from yarl import URL

        url = f"{self.credentials.endpoint}{path}{'&' if '?' in path else '?'}api-version={API_VERSION}"
        body = json.dumps(payload, separators=(",", ":")).encode("utf-8") if payload is not None else b""
        headers = signed_headers(method, url, body, self.credentials.access_key)
        if payload is not None:
            headers["Content-Type"] = "application/json"
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=self.timeout)) as session:
                # (sent as written: the identity's colons stay %3A, as they were signed)
                async with session.request(method, URL(url, encoded=True), data=body if payload is not None else None,
                                           headers=headers) as response:
                    text = await response.text()
                    try:
                        data = json.loads(text) if text else None
                    except ValueError:
                        data = None
                    return response.status, data
        except (aiohttp.ClientError, TimeoutError, OSError) as e:
            raise TeamsAuthError(f"The room could not reach its Azure Communication Services resource ({self.credentials.host}): "
                                 f"{type(e).__name__}") from e

    @staticmethod
    def _refusal(status: int, data: Any, doing: str) -> TeamsAuthError:
        if status in (401, 403):
            return TeamsAuthError(KEY_REFUSED, refused=True)
        error = data.get("error") if isinstance(data, dict) and isinstance(data.get("error"), dict) else {}
        said = str(error.get("message") or "").strip()[:160]
        return TeamsAuthError(f"Azure Communication Services did not {doing} (HTTP {status}{': ' + said if said else ''})")

    @staticmethod
    def _token(data: Any) -> Dict[str, Any]:
        if not isinstance(data, dict) or not isinstance(data.get("token"), str) or not data["token"]:
            raise TeamsAuthError("Azure Communication Services answered without a token")
        return {"token": data["token"], "expiresOn": _expires_ms(data.get("expiresOn"))}

    async def create(self, minutes: int = TOKEN_MINUTES) -> Tuple[str, Dict[str, Any]]:
        """A new identity and its token: (identity id, {"token", "expiresOn" in ms})."""
        status, data = await self._send("POST", "/identities", {"createTokenWithScopes": SCOPES, "expiresInMinutes": minutes})
        if status not in (200, 201):
            raise self._refusal(status, data, "make an identity for the room")
        identity = data.get("identity") if isinstance(data, dict) else None
        if not isinstance(identity, dict) or not isinstance(identity.get("id"), str) or not identity["id"]:
            raise TeamsAuthError("Azure Communication Services answered without an identity")
        return identity["id"], self._token(data.get("accessToken"))

    async def issue(self, identity: str, minutes: int = TOKEN_MINUTES) -> Dict[str, Any]:
        """A new token for an identity made by create()."""
        status, data = await self._send("POST", f"/identities/{quote(identity, safe='')}/:issueAccessToken",
                                        {"scopes": SCOPES, "expiresInMinutes": minutes})
        if status != 200:
            raise self._refusal(status, data, "renew the room's token")
        return self._token(data)

    async def delete(self, identity: str) -> None:
        """Delete an identity, which revokes its tokens."""
        status, data = await self._send("DELETE", f"/identities/{quote(identity, safe='')}", None)
        if status not in (200, 204, 404):
            raise self._refusal(status, data, "delete the room's identity")
