"""
Whose link is this?

A meeting link is recognised by the host it names, never by a name found somewhere in its text:
"https://example.org/?next=meet.google.com" is not a Google Meet link, and neither is
"https://meet.google.com.example.org/". Every place that sorts links by platform asks here.
"""

import re
from typing import Tuple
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
