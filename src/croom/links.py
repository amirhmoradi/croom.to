"""
Whose link is this?

A meeting link is recognised by the host it names, never by a name found somewhere in its text:
"https://example.org/?next=meet.google.com" is not a Google Meet link, and neither is
"https://meet.google.com.example.org/". Every place that sorts links by platform asks here.
"""

import re
from typing import Optional, Tuple
from urllib.parse import urlsplit

_SCHEME = re.compile(r"^[a-z][a-z0-9+.-]*://", re.IGNORECASE)


def link_host_and_path(url: str) -> Tuple[str, str]:
    """
    The host a link names (lowercase, no port, no trailing dot) and its path.

    A link typed without its scheme ("zoom.us/j/123") counts as one. Text that names no host gives ("", "").
    """
    text = (url or "").strip()
    if not _SCHEME.match(text):
        text = "//" + text
    try:
        parts = urlsplit(text)
        host = (parts.hostname or "").lower().rstrip(".")
    except ValueError:          # a bracketed host that is not an address, a port that is not a number
        return "", ""
    return host, parts.path


def link_is_on(url: str, *domains: str) -> bool:
    """True when the link's host is one of the domains, or a subdomain of one."""
    host, _ = link_host_and_path(url)
    return any(host == domain or host.endswith("." + domain) for domain in domains)


def link_is_google_meet(url: str) -> bool:
    """meet.google.com, or Google's short form g.co/meet/..."""
    host, path = link_host_and_path(url)
    return host == "meet.google.com" or (host == "g.co" and (path == "/meet" or path.startswith("/meet/")))


# --- Jitsi Meet (spec 2026-11-29): a self-hosted server has any name, so a link is Jitsi's only when its host is on the room's list

_HOST_LABEL = r"[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?"
_JITSI_DOMAIN = re.compile(rf"^{_HOST_LABEL}(\.{_HOST_LABEL})*(:[0-9]{{1,5}})?$")
# A meeting's name in a link's path: one segment, or a tenant and the meeting. Jitsi's own pages (static/, libs/, ...) are not meetings.
_JITSI_SEGMENT = re.compile(r"^[^/\s]{1,200}$")
_JITSI_OWN_PATHS = ("static", "libs", "css", "images", "sounds", "lang", "fonts", "config.js", "external_api.js", "interface_config.js")


def _ascii_host(host: str) -> str:
    """A host in the letters DNS uses: an international name becomes its xn-- form, so that the two ways of writing it are one."""
    host = host.strip().lower().rstrip(".")
    if host.isascii():
        return host
    try:
        return host.encode("idna").decode("ascii")
    except UnicodeError:
        return host


def jitsi_domain(text) -> str:
    """
    An entry of the room's list of Jitsi Meet servers as the room compares it: the host in lower case, with its port when it names
    one that is not 443 ("meet.example.org", "meet.example.org:8443"). An address pasted whole loses its scheme and its path.
    "" for anything that is not a server's name.
    """
    if not isinstance(text, str):
        return ""
    value = text.strip()
    if not value or any(ch.isspace() for ch in value):
        return ""
    if not _SCHEME.match(value):
        value = "//" + value
    try:
        parts = urlsplit(value)
        host = _ascii_host(parts.hostname or "")
        port = parts.port
    except ValueError:
        return ""
    if parts.username is not None or parts.password is not None:
        return ""                       # "name@host" is a sign-in, not a server's name
    domain = host if port in (None, 443) else f"{host}:{port}"
    return domain if host and _JITSI_DOMAIN.match(domain) and (port is None or 0 < port < 65536) else ""


def jitsi_domains(values) -> list:
    """The list as the room keeps it: each entry as jitsi_domain reads it, once, in the order given; what is not a server's name is left out."""
    if isinstance(values, str):
        values = [values]
    found = []
    for value in values or ():
        domain = jitsi_domain(value)
        if domain and domain not in found:
            found.append(domain)
    return found


def link_jitsi_room(url: str, domains) -> Optional[Tuple[str, str]]:
    """
    (server, meeting) for a link to a meeting on one of the room's Jitsi Meet servers, else None.

    The server is the entry of the list, which the link's host (and port) must equal: a subdomain of a listed name is another
    server, and so is a listed name found in a link's path, its query or before an @. The meeting is the link's path, one segment or
    a tenant and the meeting ("WeeklyReview", "sales/WeeklyReview"), still percent-encoded as the link wrote it. A link's query and
    fragment are not read: Jitsi takes settings and a token from them, and the room joins with its own.
    """
    text = (url or "").strip()
    if not text or any(ch.isspace() for ch in text):
        return None
    if not _SCHEME.match(text):
        text = "//" + text
    try:
        parts = urlsplit(text)
        host = _ascii_host(parts.hostname or "")
        port = parts.port
    except ValueError:
        return None
    if parts.scheme not in ("", "http", "https") or not host or parts.username is not None or parts.password is not None:
        return None                     # (a name before an @ is a sign-in: no meeting link has one)
    server = host if port in (None, 443) else f"{host}:{port}"
    if server not in jitsi_domains(domains):
        return None
    segments = [segment for segment in parts.path.split("/") if segment]
    if not 1 <= len(segments) <= 2 or segments[0].lower() in _JITSI_OWN_PATHS:
        return None
    if not all(_JITSI_SEGMENT.match(segment) for segment in segments):
        return None
    return server, "/".join(segments)


def link_is_jitsi(url: str, domains) -> bool:
    """True when the link is to a meeting on one of the room's Jitsi Meet servers."""
    return link_jitsi_room(url, domains) is not None
