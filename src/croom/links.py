"""
Whose link is this?

A meeting link is recognised by the host it names, never by a name found somewhere in its text:
"https://example.org/?next=meet.google.com" is not a Google Meet link, and neither is
"https://meet.google.com.example.org/". Every place that sorts links by platform asks here.
"""

import re
from typing import Optional, Tuple
from urllib.parse import urlsplit
from urllib.parse import parse_qs, parse_qsl, quote, urlencode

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


# --- BigBlueButton (spec 2026-12-07): a self-hosted server has any name, so a link is BigBlueButton's only when its host is on the
# room's list (read as the Jitsi list is, by jitsi_domain) and it is in a form the room joins: a Greenlight 3 room, or a signed join link

# A Greenlight 3 room: /rooms/<id>/join (the public join page) or /rooms/<id> (its owner's page), under the path Greenlight is
# installed at (RELATIVE_URL_ROOT), if any
_GREENLIGHT_ROOM = re.compile(r"^(?P<root>(?:/[A-Za-z0-9._~-]+)*?)/rooms/(?P<id>[A-Za-z0-9_-]{1,100})(?:/join)?/?$")
# A call of the server's API that joins a meeting, signed with its secret: /bigbluebutton/api/join, or /api/join behind a balancer
_SIGNED_JOIN = re.compile(r"^(?:/[A-Za-z0-9._~-]+)*/api/join/?$")


class BigBlueButtonLink:
    """A link to a BigBlueButton meeting on one of the room's servers: the server (the list's entry), the kind ("greenlight", a
    Greenlight 3 room; "signed", a join link signed with the server's secret), the meeting (the room's ID or the meeting's ID), the
    address the room opens (https; for Greenlight its join page, for a signed link the link as written, since its signature covers
    the query), and for Greenlight the path it is installed under ("" at the root). A signed link's checksum lets anyone who reads it
    join as whom it names (a moderator's link, with a moderator's rights): `page`, the address the room's status shows, and `journal`,
    the words the journal writes, never hold it."""

    __slots__ = ("server", "kind", "meeting", "url", "root")

    def __init__(self, server: str, kind: str, meeting: str, url: str, root: str = ""):
        self.server, self.kind, self.meeting, self.url, self.root = server, kind, meeting, url, root

    @property
    def page(self) -> str:
        """The meeting's address without a signed link's query: Greenlight's join page, or the server's join call alone."""
        return self.url if self.kind == "greenlight" else self.url.split("?", 1)[0]

    @property
    def journal(self) -> str:
        """The meeting as the journal names it: Greenlight's room, or a signed link's meeting, and its server."""
        what = "room" if self.kind == "greenlight" else "meeting"
        return f"the BigBlueButton {what} {self.meeting} on {self.server}"

    def __repr__(self) -> str:
        return f"BigBlueButtonLink({self.server!r}, {self.kind!r}, {self.meeting!r})"


def link_bigbluebutton(url: str, domains) -> Optional[BigBlueButtonLink]:
    """
    The BigBlueButton meeting a link names on one of the room's servers, else None.

    The link's host (and port) must equal an entry of the list: a subdomain of a listed name is another server, and so is a listed
    name found in a link's path, its query or before an @. A Greenlight room's query and fragment are not read; a signed join link
    must carry its meetingID and its checksum, and is opened as written (over https), fragment aside. Greenlight 2's links (/b/...)
    and a client address with a sessionToken (one person's session, already made) are not meetings the room joins.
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
        return None
    server = host if port in (None, 443) else f"{host}:{port}"
    if server not in jitsi_domains(domains):
        return None
    room = _GREENLIGHT_ROOM.match(parts.path)
    if room:
        root = room.group("root")
        return BigBlueButtonLink(server, "greenlight", room.group("id"), f"https://{server}{root}/rooms/{room.group('id')}/join", root)
    if _SIGNED_JOIN.match(parts.path):
        query = parse_qs(parts.query, keep_blank_values=True)
        meeting = (query.get("meetingID") or [""])[0].strip()
        if meeting and (query.get("checksum") or [""])[0].strip():
            return BigBlueButtonLink(server, "signed", meeting[:100], f"https://{server}{parts.path}?{parts.query}")
    return None


def link_is_bigbluebutton(url: str, domains) -> bool:
    """True when the link is to a meeting on one of the room's BigBlueButton servers, in a form the room joins."""
    return link_bigbluebutton(url, domains) is not None


# --- La Suite Meet (spec 2026-12-08): a self-hosted server has any name too, so a link is La Suite Meet's only when its host is on the
# room's list (read by jitsi_domain, as the other lists are) and its path is a room code, the only form of a call's link there

# A room code as La Suite Meet's own route takes it (frontend features/rooms/utils/isRoomValid.ts, flexibleRoomIdPattern): three, four
# and three letters or figures, in any case, the hyphens optional
_LASUITE_CODE = re.compile(r"^/(?P<a>[A-Za-z0-9]{3})-?(?P<b>[A-Za-z0-9]{4})-?(?P<c>[A-Za-z0-9]{3})/?$")


class LaSuiteMeetLink:
    """A link to a La Suite Meet call on one of the room's servers: the server (the list's entry), the room code as the page writes it
    (lower case, with hyphens), and the address the room opens (https, the code, silent sign-in turned off)."""

    __slots__ = ("server", "code", "url")

    def __init__(self, server: str, code: str, url: str):
        self.server, self.code, self.url = server, code, url

    def __repr__(self) -> str:
        return f"LaSuiteMeetLink({self.server!r}, {self.code!r})"


def link_lasuite_meet(url: str, domains) -> Optional[LaSuiteMeetLink]:
    """
    The La Suite Meet call a link names on one of the room's servers, else None.

    The link's host (and port) must equal an entry of the list: a subdomain of a listed name is another server, and so is a listed
    name found in a link's path, its query or before an @. The path must be a room code; the link's own query and fragment are not
    read. The room opens the code as La Suite Meet's page writes it, with ?silentLogin=false, so the page never sends the TV to an
    identity provider to try a sign-in (frontend features/auth/api/fetchUser.ts).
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
        return None
    server = host if port in (None, 443) else f"{host}:{port}"
    if server not in jitsi_domains(domains):
        return None
    room = _LASUITE_CODE.match(parts.path)
    if not room:
        return None
    code = "-".join(room.group(part).lower() for part in ("a", "b", "c"))
    return LaSuiteMeetLink(server, code, f"https://{server}/{code}?silentLogin=false")


def link_is_lasuite_meet(url: str, domains) -> bool:
    """True when the link is to a call on one of the room's La Suite Meet servers."""
    return link_lasuite_meet(url, domains) is not None


# --- Nextcloud Talk (spec 2026-12-08 Nextcloud Talk): a Nextcloud server has any name too, so a link is a Talk conversation's only when
# its host is on the room's list (read by jitsi_domain, as the other lists are) and its path is a conversation's public link

# /call/<token>, a route at the root of Nextcloud's web address, or /index.php/call/<token> where its addresses keep index.php, under
# the path Nextcloud is installed at, if any; the token as Talk's route takes it (lib/Controller/PageController.php: [a-z0-9]{4,30})
_TALK_CALL = re.compile(r"^(?P<root>(?:/[A-Za-z0-9._~-]+)*?)(?P<index>/index\.php)?/call/(?P<token>[a-z0-9]{4,30})/?$")
# A personal invitation sent to one address, joined as that person (decision 4): not a link the room joins
_TALK_PERSONAL = ("email", "access")


class NextcloudTalkLink:
    """A link to a Talk conversation on one of the room's Nextcloud servers: the server (the list's entry), the path Nextcloud is
    installed under ("" at the root), whether its addresses keep index.php, the conversation's token, and the address the room opens
    (https, the token, the page asked in English)."""

    __slots__ = ("server", "root", "index_php", "token", "url")

    def __init__(self, server: str, root: str, index_php: bool, token: str, url: str):
        self.server, self.root, self.index_php, self.token, self.url = server, root, index_php, token, url

    @property
    def base(self) -> str:
        """Nextcloud's own address on the server, under which its OCS API answers (never under index.php)."""
        return f"https://{self.server}{self.root}"

    def __repr__(self) -> str:
        return f"NextcloudTalkLink({self.server!r}, {self.token!r})"


def link_nextcloud_talk(url: str, domains) -> Optional[NextcloudTalkLink]:
    """
    The Talk conversation a link names on one of the room's Nextcloud servers, else None.

    The link's host (and port) must equal an entry of the list: a subdomain of a listed name is another server, and so is a listed
    name found in a link's path, its query or before an @. The path must be a conversation's public link; the link's own query and
    fragment are dropped, and a personal invitation (email= or access= in the query) is not joined. The room opens the conversation
    with ?forceLanguage=en, so that Nextcloud draws Talk's page in English whatever the browser's or the server's language (spec,
    decision 2).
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
        return None
    server = host if port in (None, 443) else f"{host}:{port}"
    if server not in jitsi_domains(domains):
        return None
    call = _TALK_CALL.match(parts.path)
    if not call:
        return None
    query = parse_qs(parts.query, keep_blank_values=True)
    if any(key in query for key in _TALK_PERSONAL):
        return None
    root, index_php, token = call.group("root"), bool(call.group("index")), call.group("token")
    page = f"https://{server}{root}{'/index.php' if index_php else ''}/call/{token}?forceLanguage=en"
    return NextcloudTalkLink(server, root, index_php, token, page)


def link_is_nextcloud_talk(url: str, domains) -> bool:
    """True when the link is to a conversation on one of the room's Nextcloud Talk servers."""
    return link_nextcloud_talk(url, domains) is not None


# --- Element Call (spec 2026-12-08 Element Call): a self-hosted server has any name too, so a link is Element Call's only when its host
# is on the room's list (read by jitsi_domain, as the other lists are) and it names a call in the standalone app's form: /room/, then
# the call's name in the fragment and its parameters (the room's ID, the call's key, the homeservers to go through), in the fragment or,
# as older versions wrote them, in the query (Element Call's src/UrlParams.ts reads the fragment first). Not a widget's address, not the
# deprecated /<name> form (unencrypted, shared by everyone who types the name), and not a Matrix room's link (matrix.to, Element Web).

_EC_NAME = re.compile(r"^[^\s/?#&]{1,200}$")
_EC_ROOM_ID = re.compile(r"^![^\s/?#&]{1,255}$")
# The parameters of the link the room keeps; every other one (display, analytics, a widget's) is dropped, and the room adds its own
_EC_KEPT = ("roomId", "password", "viaServers")
# The room's own: the page's language (English here; the provider asks for the room's when Element Call has it, ElementCallLink.url_in),
# and no way from the call to the app's home page (spec, decision 6)
_EC_OWN = (("lang", "en"), ("confineToRoom", "true"))
_EC_LANG = re.compile(r"^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$")


class ElementCallLink:
    """A link to an Element Call call on one of the room's servers: the server (the list's entry), the Matrix room's ID ("" for an
    alias alone), the call's name ("" when the link has none), whether it carries the call's key, the address the room opens (the key
    in its fragment, with the room's own parameters), the page without the key (`page`) and the words the journal writes (`journal`).
    Neither its repr nor its journal words hold the key."""

    __slots__ = ("server", "room_id", "name", "keyed", "url", "page", "journal")

    def __init__(self, server: str, room_id: str, name: str, keyed: bool, url: str, page: str):
        self.server, self.room_id, self.name, self.keyed, self.url, self.page = server, room_id, name, keyed, url, page
        self.journal = f"{name or room_id} on {server}"

    def __repr__(self) -> str:
        return f"ElementCallLink({self.server!r}, {self.name or self.room_id!r}, keyed={self.keyed})"

    def url_in(self, lang: str, display_name: str = "") -> str:
        """The address the room opens, with the page in the language `lang` names (a language tag such as fr or zh-Hans); English for
        anything else. With `display_name`, the guest's name (`displayName`): the page then registers a guest under it by itself (spec
        2026-12-08 Element Call, section 12)."""
        url = self.url
        if lang and _EC_LANG.match(lang) and lang != "en":
            url = url.replace("lang=en&confineToRoom=true", f"lang={lang}&confineToRoom=true")
        name = " ".join(str(display_name or "").split())
        return url + f"&displayName={quote(name, safe='')}" if name else url


def link_element_call(url: str, domains) -> Optional[ElementCallLink]:
    """
    The Element Call call a link names on one of the room's servers, else None.

    The link's host (and port) must equal an entry of the list: a subdomain of a listed name is another server, and so is a listed
    name found in a link's path, its query or before an @. Its path must be /room/ and it must name a call: a name in the fragment, a
    room's ID (`roomId`, which starts with "!"), or both. The call's key (`password`) and the homeservers to go through (`viaServers`)
    are kept, all in the fragment, which never goes to a server; the link's other parameters are dropped, and the room's own (English,
    confined to the call) added.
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
        return None
    server = host if port in (None, 443) else f"{host}:{port}"
    if server not in jitsi_domains(domains) or parts.path not in ("/room", "/room/"):
        return None
    fragment = parts.fragment
    route, _, fragment_query = fragment.partition("?")
    params = parse_qsl(fragment_query, keep_blank_values=True) + parse_qsl(parts.query, keep_blank_values=True)
    names = {key for key, _ in params}
    if "widgetId" in names or "parentUrl" in names:
        return None
    name = route.lstrip("#").lstrip("/")
    if name and not _EC_NAME.match(name):
        return None
    kept = []
    for key in _EC_KEPT:
        values = [value for k, value in params if k == key]
        if key != "viaServers":
            values = values[:1]          # the fragment's wins, as Element Call reads it
        kept += [(key, value) for value in values if value]
    room_id = next((value for key, value in kept if key == "roomId"), "")
    if room_id and not _EC_ROOM_ID.match(room_id):
        return None
    if not name and not room_id:
        return None
    keyed = any(key == "password" for key, _ in kept)

    def address(pairs) -> str:
        query = urlencode(pairs, quote_via=quote, safe="!:")
        return f"https://{server}/room/#" + (f"/{name}" if name else "") + (f"?{query}" if query else "")
    page = address([(key, value) for key, value in kept if key != "password"])
    return ElementCallLink(server, room_id, name, keyed, address(kept + list(_EC_OWN)), page)


def link_is_element_call(url: str, domains) -> bool:
    """True when the link is to a call on one of the room's Element Call servers."""
    return link_element_call(url, domains) is not None


def element_call_journal(url: str, domains) -> str:
    """A link as the journal may write it: an Element Call call by its name and server (its key never), any other link as it is."""
    found = link_element_call(url, domains)
    return found.journal if found is not None else str(url)


def join_journal(url: str, element_call_domains=(), bigbluebutton_domains=()) -> str:
    """A link to join as the journal may write it: an Element Call call by its name and server (its key never), a BigBlueButton
    meeting by its meeting and server (a signed link's checksum never), any other link that carries a checksum without its query, and
    any other link as it is."""
    found = link_bigbluebutton(url, bigbluebutton_domains)
    if found is not None:
        return found.journal
    if link_element_call(url, element_call_domains) is not None:
        return element_call_journal(url, element_call_domains)
    text = str(url)
    if "checksum=" in text.lower():
        return text.split("?", 1)[0].split("#", 1)[0]
    return text
