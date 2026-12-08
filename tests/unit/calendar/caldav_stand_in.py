"""
A CalDAV server for the tests (spec 2026-12-07 CalDAV, section 5), on aiohttp, over TLS with a certificate made for the run.

It answers what the room asks, in the shapes RFC 4791 and RFC 6764 give: PROPFIND of the well-known address (a redirect), the server's
root, a principal, a calendar home and its calendars; a calendar-query REPORT (every resource of the calendar, or each resource's
`expanded` text when the request asks for expand and the server is set to expand); GET, PUT with If-None-Match and If-Match, and
DELETE. It keeps what is written, and the requests it was sent.

It is not a CalDAV server: it filters nothing by time (a real server does; the room must cope with more than it asked for), and it
expands nothing itself (a test gives the expanded form of a resource when it wants the server to have expanded it).
"""

import base64
import datetime as dt
import ipaddress
import re
import ssl
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Dict, List, Optional
from xml.sax.saxutils import escape

from aiohttp import web
from aiohttp.test_utils import TestServer
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID

USER, PASSWORD = "room1", "app-password-1"
PRINCIPAL = f"/dav/principals/{USER}/"
HOME = f"/dav/calendars/{USER}/"


def make_certificate(folder: Path):
    """A self-signed certificate for 127.0.0.1 and localhost: (certificate file, key file)."""
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "CalDAV stand-in")])
    now = dt.datetime.now(dt.timezone.utc)
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(x509.random_serial_number()).not_valid_before(now - dt.timedelta(days=1))
            .not_valid_after(now + dt.timedelta(days=2))
            .add_extension(x509.SubjectAlternativeName([x509.DNSName("localhost"), x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]),
                           critical=False)
            .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
            .sign(key, hashes.SHA256()))
    cert_file, key_file = folder / "cert.pem", folder / "key.pem"
    cert_file.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    key_file.write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                                           serialization.NoEncryption()))
    return cert_file, key_file


@dataclass
class Resource:
    text: str
    etag: str
    expanded: Optional[str] = None


@dataclass
class Calendar:
    name: str
    components: tuple = ("VEVENT",)
    writable: bool = True
    resources: Dict[str, Resource] = field(default_factory=dict)


class CalDAVStandIn:
    def __init__(self):
        self.calendars: Dict[str, Calendar] = {f"{HOME}personal/": Calendar("Room 1")}
        self.expands = True
        self.requests: List[dict] = []
        self.well_known_to: Optional[str] = "/dav/"
        self.sends_etags = True         # a GET answers with the resource's ETag (RFC 4791 servers do)
        self.root_answers = True        # the server's root names the principal (Radicale's does; Nextcloud's does not)
        self.before_put: Optional[Callable[[str], None]] = None   # called with the path before a PUT is judged (a change meanwhile)
        self._etag = 0
        self._folder = tempfile.TemporaryDirectory()
        self.cert_file, key_file = make_certificate(Path(self._folder.name))
        self._server_ssl = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
        self._server_ssl.load_cert_chain(self.cert_file, key_file)
        app = web.Application()
        app.router.add_route("*", "/{tail:.*}", self._handle)
        self.server = TestServer(app, host="127.0.0.1")

    async def start(self):
        await self.server.start_server(ssl=self._server_ssl)
        return self

    async def close(self):
        await self.server.close()
        self._folder.cleanup()

    @property
    def base(self) -> str:
        return f"https://127.0.0.1:{self.server.port}"

    @property
    def calendar_url(self) -> str:
        return self.base + f"{HOME}personal/"

    def client_ssl(self) -> ssl.SSLContext:
        """What a room that trusts this server's certificate uses (as an organization's authority in the system store)."""
        return ssl.create_default_context(cafile=str(self.cert_file))

    def personal(self) -> Calendar:
        return self.calendars[f"{HOME}personal/"]

    def put(self, name: str, text: str, expanded: Optional[str] = None, calendar: Optional[str] = None) -> Resource:
        self._etag += 1
        resource = Resource(text, f'"e{self._etag}"', expanded)
        self.calendars[calendar or f"{HOME}personal/"].resources[name] = resource
        return resource

    # -- the server

    def _authorized(self, request: web.Request) -> bool:
        header = request.headers.get("Authorization", "")
        if not header.startswith("Basic "):
            return False
        try:
            user, _, password = base64.b64decode(header[6:]).decode("utf-8").partition(":")
        except ValueError:
            return False
        return (user, password) == (USER, PASSWORD)

    async def _handle(self, request: web.Request) -> web.Response:
        body = await request.text()
        self.requests.append({"method": request.method, "path": request.path, "headers": dict(request.headers), "body": body})
        if request.path == "/.well-known/caldav" and self.well_known_to:
            return web.Response(status=301, headers={"Location": self.well_known_to})
        if not self._authorized(request):
            return web.Response(status=401, headers={"WWW-Authenticate": 'Basic realm="stand-in"'}, text="Who are you?")
        if request.method == "PROPFIND":
            return self._propfind(request.path, request.headers.get("Depth", "1"))
        if request.method == "REPORT":
            return self._report(request.path, body)
        folder, _, name = request.path.rpartition("/")
        calendar = self.calendars.get(folder + "/")
        if calendar is None:
            return web.Response(status=404)
        if request.method == "GET":
            resource = calendar.resources.get(name)
            if resource is None:
                return web.Response(status=404)
            return web.Response(text=resource.text, content_type="text/calendar", headers={"ETag": resource.etag} if self.sends_etags else {})
        if request.method == "PUT":
            if self.before_put is not None:
                self.before_put(request.path)
            if not calendar.writable:
                return web.Response(status=403, text="<error>read only</error>")
            existing = calendar.resources.get(name)
            if request.headers.get("If-None-Match") == "*" and existing is not None:
                return web.Response(status=412)
            if "If-Match" in request.headers and (existing is None or existing.etag != request.headers["If-Match"]):
                return web.Response(status=412)
            resource = self.put(name, body, calendar=folder + "/")
            return web.Response(status=204 if existing else 201, headers={"ETag": resource.etag})
        if request.method == "DELETE":
            if not calendar.writable:
                return web.Response(status=403)
            if calendar.resources.pop(name, None) is None:
                return web.Response(status=404)
            return web.Response(status=204)
        return web.Response(status=405)

    def _multistatus(self, responses: List[str]) -> web.Response:
        text = ('<?xml version="1.0" encoding="utf-8"?><d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">'
                + "".join(responses) + "</d:multistatus>")
        return web.Response(status=207, text=text, content_type="application/xml")

    @staticmethod
    def _response(href: str, props: str, missing: str = "") -> str:
        out = f"<d:response><d:href>{escape(href)}</d:href><d:propstat><d:prop>{props}</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat>"
        if missing:
            out += f"<d:propstat><d:prop>{missing}</d:prop><d:status>HTTP/1.1 404 Not Found</d:status></d:propstat>"
        return out + "</d:response>"

    def _calendar_props(self, calendar: Calendar) -> str:
        comps = "".join(f'<c:comp name="{c}"/>' for c in calendar.components)
        rights = "<d:privilege><d:read/></d:privilege>" + ("<d:privilege><d:write/></d:privilege>" if calendar.writable else "")
        return (f"<d:resourcetype><d:collection/><c:calendar/></d:resourcetype><d:displayname>{escape(calendar.name)}</d:displayname>"
                f"<c:supported-calendar-component-set>{comps}</c:supported-calendar-component-set>"
                f"<d:current-user-privilege-set>{rights}</d:current-user-privilege-set>")

    def _propfind(self, path: str, depth: str) -> web.Response:
        principal = f"<d:current-user-principal><d:href>{PRINCIPAL}</d:href></d:current-user-principal>"
        if path == "/" and not self.root_answers:
            return web.Response(status=405)
        if path in ("/", "/dav/", "/dav"):
            return self._multistatus([self._response(path, "<d:resourcetype><d:collection/></d:resourcetype>" + principal)])
        if path == PRINCIPAL:
            return self._multistatus([self._response(path, f"<c:calendar-home-set><d:href>{HOME}</d:href></c:calendar-home-set>"
                                                     + principal)])
        if path == HOME:
            responses = [self._response(path, "<d:resourcetype><d:collection/></d:resourcetype>" + principal)]
            if depth == "1":
                responses += [self._response(href, self._calendar_props(cal)) for href, cal in self.calendars.items()]
                responses.append(self._response(HOME + "inbox/", "<d:resourcetype><d:collection/><c:schedule-inbox/></d:resourcetype>"))
            return self._multistatus(responses)
        calendar = self.calendars.get(path if path.endswith("/") else path + "/")
        if calendar is not None:
            return self._multistatus([self._response(path, self._calendar_props(calendar) + principal)])
        return web.Response(status=404)

    def _report(self, path: str, body: str) -> web.Response:
        calendar = self.calendars.get(path)
        if calendar is None:
            return web.Response(status=404)
        if "calendar-query" not in body or not re.search(r'time-range start="\d{8}T\d{6}Z" end="\d{8}T\d{6}Z"', body):
            return web.Response(status=400)
        expand = self.expands and "expand" in body
        responses = []
        for name, resource in calendar.resources.items():
            text = resource.expanded if expand and resource.expanded is not None else resource.text
            responses.append(self._response(path + name, f"<d:getetag>{escape(resource.etag)}</d:getetag>"
                                                         f"<c:calendar-data>{escape(text)}</c:calendar-data>"))
        return self._multistatus(responses)
