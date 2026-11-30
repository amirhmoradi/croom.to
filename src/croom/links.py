"""
Whose link is this?

A meeting link is recognised by the host it names, never by a name found somewhere in its text:
"https://example.org/?next=meet.google.com" is not a Google Meet link, and neither is
"https://meet.google.com.example.org/". Every place that sorts links by platform asks here.
"""

import re
from typing import Tuple
from urllib.parse import urlsplit
from urllib.parse import parse_qs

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


# Microsoft Teams (spec 2026-11-29 Teams, decision 6). Teams meeting links have no custom domains: a link is a Teams meeting by rule, and
# only in the forms Microsoft's calling library takes (it was tried offline on 2026-11-30): a meetup-join link with its `context`, or a
# /meet/ link with its number. teams.live.com is Teams for personal use, which the library refuses.
TEAMS_HOSTS = ("teams.microsoft.com", "teams.cloud.microsoft")
_TEAMS_MEETUP = re.compile(r"^/l/meetup-join/(?P<thread>[^/\s]+)/(?P<n>[^/\s]+)/?$")
_TEAMS_MEET = re.compile(r"^/meet/(?P<id>[0-9]{6,20})/?$")
TEAMS_PERSONAL = "This is a Teams meeting for personal use (teams.live.com), which a room cannot join: use Laptop mode"
TEAMS_INCOMPLETE = "This Teams link is incomplete: ask for the meeting's full invitation link"


def _teams_parts(url: str):
    text = (url or "").strip()
    if not _SCHEME.match(text):
        text = "https://" + text
    try:
        parts = urlsplit(text)
        host = (parts.hostname or "").lower().rstrip(".")
        port = parts.port
    except ValueError:
        return None
    if parts.scheme.lower() not in ("http", "https") or parts.username or parts.password or port not in (None, 443):
        return None
    return host, parts


def link_teams_meeting(url: str):
    """The meeting a Teams link names, as the room joins it: {"link": the https link the library is given, "id": a short name for
    the journal and the table}; None when the link is not a Teams meeting in a form the library takes. A link written with http:// is
    joined over https; its fragment is dropped."""
    found = _teams_parts(url)
    if found is None:
        return None
    host, parts = found
    if host not in TEAMS_HOSTS:
        return None
    query = parse_qs(parts.query, keep_blank_values=True)
    meetup = _TEAMS_MEETUP.match(parts.path)
    if meetup and (query.get("context") or [""])[0].strip():
        return {"link": f"https://{host}{parts.path}?{parts.query}", "id": "meetup-join " + meetup.group("thread")[:48]}
    meet = _TEAMS_MEET.match(parts.path)
    if meet:
        return {"link": f"https://{host}{parts.path}" + (f"?{parts.query}" if parts.query else ""), "id": meet.group("id")}
    return None


def teams_refusal(url: str) -> "Optional[str]":
    """The words for a Teams link the room recognises and cannot join (Teams for personal use, a meetup-join link that lost its
    `context`); None for any other link."""
    found = _teams_parts(url)
    if found is None:
        return None
    host, parts = found
    if host == "teams.live.com" and parts.path.startswith("/meet/"):
        return TEAMS_PERSONAL
    if host in TEAMS_HOSTS and _TEAMS_MEETUP.match(parts.path) and link_teams_meeting(url) is None:
        return TEAMS_INCOMPLETE
    return None


def link_is_google_meet(url: str) -> bool:
    """meet.google.com, or Google's short form g.co/meet/..."""
    host, path = link_host_and_path(url)
    return host == "meet.google.com" or (host == "g.co" and (path == "/meet" or path.startswith("/meet/")))
