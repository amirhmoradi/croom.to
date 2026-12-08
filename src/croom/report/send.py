"""
The four ways a report is sent (spec 2026-12-08 report a problem, sections 3.2, 3.6 and 3.7), one at a time, as Settings chooses, and
Settings' Check of each (section 3.10), which opens no ticket.

- **glpi**: GLPI's legacy REST API (apirest.php), with the remote access key of the rooms' account (`Authorization: user_token`) and
  the App-Token when its API client has one: initSession, POST Ticket (name, content as HTML, type 1 incident, urgency, the category
  when Settings names one, and the rooms' account as its requester, from the session's glpiID: GLPI's API, unlike its form, names no
  requester by itself, as GLPI 12.0.3 and 11.0.14 showed in containers), then killSession, also after a failure. The ticket's number
  is its id.
- **zammad**: POST /api/v1/tickets with the rooms' account's token (`Authorization: Token token=`): the title, the group, and a first
  article of type web from the Customer, not internal, in plain text, with croom-report.json attached. The ticket's number is its number.
- **mail**: a plain-text mail to the helpdesk's address, with croom-report.json attached, through the relay Settings names, by the
  transport the meeting notes' mail uses (croom.notes.mail: STARTTLS required and verified, TLS from the first byte, or no
  encryption on this network only; the address judged is the one connected to).
- **webhook**: POST of {"event": "problem_report", "report", "text"} with an optional bearer token.

**Where the helpdesk may be** is the meeting notes' rule (croom.notes.network): on this network it may be http://, and what is sent then
crosses the network unencrypted; any other must be https:// and needs Allow services outside this network (helpdesk.allow_outside, a
switch of its own). The room judges the name again just before it sends. Certificates are verified, always. Redirects are never
followed: a 3xx is a failure, which could otherwise carry the report and its key elsewhere.

**What is tried again**: a network error, a timeout, a 429 or a 5xx. A refusal (a wrong key, a missing right, any other 4xx, a
redirect) is not: trying again will not mend it. A retry can make a second ticket when the helpdesk made the first and its answer was
lost: neither GLPI's legacy API nor Zammad's takes a key that would make a repeat harmless.

The failure is said in the room's own words, never in what the helpdesk answered.
"""

import asyncio
import base64
import html
import json
import logging
import re
import smtplib
import ssl
from dataclasses import dataclass
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from typing import Any, Callable, Dict, Optional, TextIO, Tuple

import aiohttp

from croom.notes import mail as transport
from croom.notes import network
from croom.report.build import body, subject

logger = logging.getLogger(__name__)

TIMEOUT_S = 10.0
ATTACHMENT = "croom-report.json"
MAX_ANSWER = 64 * 1024
SESSION_MAX = 1024 * 1024    # what is read of GLPI's session (get_full_session), for the account's id
_SESSION_TOKEN = re.compile(rb'\s*\{\s*"session_token"\s*:\s*"([A-Za-z0-9_-]{1,128})"')

# Why a report was not sent, by code: the room's own words (the table words the codes in its language), and whether another try may
# mend it
WHY: Dict[str, Tuple[str, bool]] = {
    "unreachable": ("{host} could not be reached", True),
    "busy": ("{host} asked the room to try again later", True),
    "not_found": ("{host} cannot be found on the network: check the address in Settings", True),
    "outside": (network.REFUSED_OUTSIDE, False),
    "not_https": (network.NOT_HTTPS, False),
    "no_address": ("The helpdesk's address is not set: set it in Settings", False),
    "no_key": ("The helpdesk needs a key: save it in Settings", False),
    "redirect": ("{host} answered with a redirect, which the room never follows: check the address in Settings", False),
    "refused": ("{host} refused the report", False),
    "login": ("{host} refused the room's key: check the helpdesk key in Settings", False),
    "right": ("The rooms' account may not open tickets on {host}", False),
    "error": ("The room had a problem of its own: its log says what", False),
}
GLPI_WORDS = {
    "ERROR_LOGIN_WITH_TOKEN_DISABLED": "GLPI does not allow a sign-in with a key: switch on Enable login with external token under "
                                       "Setup, General, API",
    "ERROR_GLPI_LOGIN_USER_TOKEN": "GLPI refused the remote access key: check the helpdesk key in Settings",
    "ERROR_APP_TOKEN_PARAMETERS_MISSING": "GLPI's API client asks for an App-Token: add it to the helpdesk key in Settings",
    "ERROR_WRONG_APP_TOKEN_PARAMETER": "GLPI refused the App-Token: check the helpdesk key in Settings",
    "ERROR_NOT_ALLOWED_IP": "GLPI's API client does not allow this room computer's address: add it under Setup, General, API",
    "ERROR_RIGHT_MISSING": "The rooms' account may not open tickets in GLPI: give it the Self-Service profile",
    "ERROR_GLPI_ADD": "GLPI did not add the ticket",
}
GLPI_CODES = {"ERROR_LOGIN_WITH_TOKEN_DISABLED": "login", "ERROR_GLPI_LOGIN_USER_TOKEN": "login",
              "ERROR_APP_TOKEN_PARAMETERS_MISSING": "login", "ERROR_WRONG_APP_TOKEN_PARAMETER": "login",
              "ERROR_NOT_ALLOWED_IP": "login", "ERROR_RIGHT_MISSING": "right", "ERROR_GLPI_ADD": "refused"}
MAIL_AGAIN = {"unreachable", "dropped", "temporary", "relay_not_found"}


@dataclass(frozen=True)
class Outcome:
    """What became of one try: sent (with the helpdesk's ticket number, "" when it gives none), or why not, and whether another try
    may mend it."""
    sent: bool
    code: str = "sent"
    words: str = ""
    ticket: str = ""
    again: bool = False


def failed(code: str, host: str = "", words: str = "") -> Outcome:
    template, again = WHY.get(code, WHY["error"])
    return Outcome(False, code, words or template.format(host=host or "The helpdesk"), "", again)


def _answer_failure(status: int, host: str) -> Outcome:
    if 300 <= status < 400:
        return failed("redirect", host)
    if status == 429 or status >= 500:
        return failed("busy", host)
    if status == 401:
        return failed("login", host)
    if status == 403:
        return failed("right", host)
    return failed("refused", host, f"{host} refused the report (HTTP {status})")


def message(report: Dict[str, Any], sender: str, to: str) -> EmailMessage:
    """The mail: plain text, from `sender` to `to` alone, with the report as croom-report.json."""
    recipient, sender = transport.address(to), transport.address(sender)
    if recipient is None or sender is None:
        raise ValueError("not an address the room may write into a mail")
    mail = EmailMessage()
    mail["Subject"] = subject(report)
    mail["From"] = sender
    mail["To"] = recipient
    mail["Date"] = formatdate(localtime=True)
    mail["Message-ID"] = make_msgid(domain=sender.rsplit("@", 1)[1])
    mail["Auto-Submitted"] = "auto-generated"
    mail.set_content(body(report), charset="utf-8")
    mail.add_attachment(json.dumps(report, indent=2).encode("utf-8"), maintype="application", subtype="json", filename=ATTACHMENT)
    return mail


def glpi_content(report: Dict[str, Any]) -> str:
    """The body as GLPI shows a ticket's content: HTML-escaped, a <br> per line."""
    return "<br>".join(html.escape(line) for line in body(report).rstrip("\n").split("\n"))


def zammad_ticket(report: Dict[str, Any], group: str) -> Dict[str, Any]:
    data = base64.b64encode(json.dumps(report, indent=2).encode("utf-8")).decode("ascii")
    return {"title": subject(report), "group": group,
            "article": {"subject": subject(report), "body": body(report), "type": "web", "sender": "Customer", "internal": False,
                        "content_type": "text/plain",
                        "attachments": [{"filename": ATTACHMENT, "data": data, "mime-type": "application/json"}]}}


class Sender:
    """Sends one report, and runs Settings' Check. `resolver` (names to addresses), `ssl_context` (the TLS context's maker),
    `mailer` (the mail transport's dial and TLS context) and `session` (aiohttp's) are the tests' own when they give them."""

    def __init__(self, resolver: network.Resolver = network.resolve, ssl_context: Optional[Callable[[], ssl.SSLContext]] = None,
                 dialer: transport.Dial = transport.dial, mail_context: Callable[[], ssl.SSLContext] = transport.trusted,
                 timeout: float = TIMEOUT_S):
        self._resolver = resolver
        self._ssl = ssl_context
        self._dialer = dialer
        self._mail_context = mail_context
        self._timeout = timeout

    # --- where the helpdesk is

    async def _judge(self, url: str, allow_outside: bool) -> Tuple[Optional[Outcome], str]:
        """(a refusal or None, the host) for an http(s) address, judged now by what its name resolves to."""
        refused, host, _ = await self._place(url, allow_outside)
        return refused, host

    async def _place(self, url: str, allow_outside: bool) -> Tuple[Optional[Outcome], str, Optional[network.Destination]]:
        if not url:
            return failed("no_address"), "", None
        try:
            destination = await asyncio.to_thread(network.where, url, self._resolver)
        except ValueError:
            return failed("no_address", words="The helpdesk's address is not an http:// or https:// address: check it in Settings"), "", None
        refused, host = self._refusal(destination, allow_outside)
        return refused, host, destination

    @staticmethod
    def _refusal(destination: network.Destination, allow_outside: bool) -> Tuple[Optional[Outcome], str]:
        host = destination.host
        if destination.on_network is None:
            return failed("not_found", host), host
        if destination.on_network:
            return None, host
        if not destination.https:
            return failed("not_https", host), host
        if not allow_outside:
            return failed("outside", host), host
        return None, host

    def _session(self) -> aiohttp.ClientSession:
        connector = aiohttp.TCPConnector(ssl=self._ssl()) if self._ssl is not None else None
        return aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=self._timeout), connector=connector)

    @staticmethod
    async def _read(response: aiohttp.ClientResponse, limit: int) -> bytes:
        """The answer's body, up to limit + 1 bytes (one more says it is longer): read until it ends, as one read may give less."""
        raw = b""
        while len(raw) <= limit:
            chunk = await response.content.read(limit + 1 - len(raw))
            if not chunk:
                break
            raw += chunk
        return raw

    @staticmethod
    def _parse(raw: bytes, limit: int) -> Any:
        if len(raw) > limit:
            return None
        try:
            return json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            return None

    async def _json(self, response: aiohttp.ClientResponse) -> Any:
        return self._parse(await self._read(response, MAX_ANSWER), MAX_ANSWER)

    # --- one try

    async def send(self, report: Dict[str, Any], config, keys: Dict[str, str]) -> Outcome:
        """One try of `report` the way `config` (a HelpdeskConfig) says, with `keys` (croom.report.keys.read's)."""
        try:
            if config.kind == "mail":
                return await self._mail(report, config, keys.get("mail_password", ""))
            refused, host = await self._judge(config.url, config.allow_outside)
            if refused is not None:
                return refused
            if config.kind in ("glpi", "zammad") and not keys.get("token"):
                return failed("no_key")
            try:
                async with self._session() as session:
                    if config.kind == "glpi":
                        return await self._glpi(session, report, config, keys, host)
                    if config.kind == "zammad":
                        return await self._zammad(session, report, config, keys, host)
                    return await self._webhook(session, report, config, keys, host)
            except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as e:
                logger.info(f"A report could not reach {host}: {type(e).__name__}")
                return failed("unreachable", host)
        except Exception as e:  # noqa: BLE001 - whatever it is, the report is not sent, and the table says so
            logger.exception(f"A report could not be sent: {type(e).__name__}")
            return failed("error")

    def _glpi_headers(self, keys: Dict[str, str], session_token: str = "") -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if session_token:
            headers["Session-Token"] = session_token
        else:
            headers["Authorization"] = f"user_token {keys.get('token', '')}"
        if keys.get("app_token"):
            headers["App-Token"] = keys["app_token"]
        return headers

    async def _glpi_session(self, session: aiohttp.ClientSession, base: str, keys: Dict[str, str],
                            host: str) -> Tuple[Optional[str], int, Optional[Outcome]]:
        """(the session token, the account's id or 0 when the session does not say it, a refusal or None). The session is asked for
        (get_full_session) for the account's id alone: GLPI's API gives a ticket no requester unless the input names one. A session
        is about 4 KB for a Self-Service account, far more for a central profile over many entities: up to SESSION_MAX of it is
        read; past that the token is taken from the answer's start, with no requester; and a 200 with no token the room can find
        signs in again without asking for the session, as the room did before it named the requester."""
        async with session.get(f"{base}/initSession/?get_full_session=true", headers=self._glpi_headers(keys),
                               allow_redirects=False) as response:
            raw = await self._read(response, SESSION_MAX)
            answer = self._parse(raw, SESSION_MAX)
            if response.status != 200:
                return None, 0, self._glpi_failure(response.status, answer, host)
            if isinstance(answer, dict) and isinstance(answer.get("session_token"), str):
                found = answer.get("session")
                account = found.get("glpiID") if isinstance(found, dict) else None
                account = account if isinstance(account, int) and not isinstance(account, bool) and account > 0 else 0
                return answer["session_token"], account, None
            start = _SESSION_TOKEN.match(raw[:1024])
            if start:
                logger.info("GLPI's session was too large to read whole: the ticket names no requester")
                return start.group(1).decode("ascii"), 0, None
        logger.info("GLPI's session could not be read: signing in again without it, and the ticket names no requester")
        async with session.get(f"{base}/initSession/", headers=self._glpi_headers(keys), allow_redirects=False) as response:
            answer = await self._json(response)
            if response.status == 200 and isinstance(answer, dict) and isinstance(answer.get("session_token"), str):
                return answer["session_token"], 0, None
            return None, 0, self._glpi_failure(response.status, answer, host)

    def _glpi_failure(self, status: int, answer: Any, host: str) -> Outcome:
        if isinstance(answer, list) and answer and isinstance(answer[0], str) and answer[0] in GLPI_WORDS and 400 <= status < 500:
            return failed(GLPI_CODES[answer[0]], host, GLPI_WORDS[answer[0]])
        return _answer_failure(status, host)

    async def _glpi_end(self, session: aiohttp.ClientSession, base: str, keys: Dict[str, str], token: str) -> None:
        try:
            async with session.get(f"{base}/killSession/", headers=self._glpi_headers(keys, token), allow_redirects=False):
                pass
        except (aiohttp.ClientError, asyncio.TimeoutError, OSError):
            logger.info("GLPI's session could not be ended: it ends by itself")

    async def _glpi(self, session, report, config, keys, host) -> Outcome:
        base = config.url.rstrip("/")
        token, account, refused = await self._glpi_session(session, base, keys, host)
        if refused is not None:
            return refused
        try:
            ticket: Dict[str, Any] = {"name": subject(report), "content": glpi_content(report), "type": 1, "urgency": int(config.glpi_urgency)}
            if config.glpi_category:
                ticket["itilcategories_id"] = int(config.glpi_category)
            if account:
                ticket["_users_id_requester"] = account
            async with session.post(f"{base}/Ticket/", headers=self._glpi_headers(keys, token), json={"input": ticket},
                                    allow_redirects=False) as response:
                answer = await self._json(response)
                if response.status == 201 and isinstance(answer, dict) and answer.get("id"):
                    return Outcome(True, ticket=str(answer["id"]))
                if response.status == 207 and isinstance(answer, list) and answer and isinstance(answer[0], dict) and answer[0].get("id"):
                    return Outcome(True, ticket=str(answer[0]["id"]))
                if response.status == 207:
                    return failed("refused", host, GLPI_WORDS["ERROR_GLPI_ADD"])
                return self._glpi_failure(response.status, answer, host)
        finally:
            await self._glpi_end(session, base, keys, token)

    async def _zammad(self, session, report, config, keys, host) -> Outcome:
        url = config.url.rstrip("/") + "/api/v1/tickets"
        headers = {"Authorization": f"Token token={keys['token']}", "Content-Type": "application/json"}
        async with session.post(url, headers=headers, json=zammad_ticket(report, config.zammad_group), allow_redirects=False) as response:
            answer = await self._json(response)
            if response.status in (200, 201) and isinstance(answer, dict) and answer.get("id"):
                return Outcome(True, ticket=str(answer.get("number") or answer["id"]))
            if response.status == 422:
                return failed("refused", host, f"{host} did not take the ticket: check the Zammad group in Settings, and that the "
                                               "rooms' account may file tickets in it")
            return _answer_failure(response.status, host)

    async def _webhook(self, session, report, config, keys, host) -> Outcome:
        headers = {"Content-Type": "application/json"}
        if keys.get("token"):
            headers["Authorization"] = f"Bearer {keys['token']}"
        payload = {"event": "problem_report", "report": report, "text": body(report)}
        async with session.post(config.url, headers=headers, json=payload, allow_redirects=False) as response:
            await response.content.read(MAX_ANSWER)
            if 200 <= response.status < 300:
                return Outcome(True)
            return _answer_failure(response.status, host)

    async def _mail(self, report, config, password: str) -> Outcome:
        host = transport.host_of(config.mail_host)
        if not host or transport.address(config.mail_to) is None or transport.address(config.mail_from) is None:
            return failed("no_address", words="The helpdesk's address, the relay or the sender's address is not set: set them in Settings")
        destination = await asyncio.to_thread(transport.place, host, config.mail_security, self._resolver)
        refused = transport.refusal(destination, config.mail_security, config.allow_outside)
        if refused is not None:
            return failed("not_found", host) if refused.code == "relay_not_found" else \
                Outcome(False, refused.code, refused.words, "", False)
        mail = message(report, config.mail_from, config.mail_to)
        try:
            await asyncio.to_thread(transport.send_once, mail, host=host, port=int(config.mail_port), security=config.mail_security,
                                    user=config.mail_user, password=password or "", at=destination.addresses[0],
                                    context=self._mail_context(), dialer=self._dialer)
        except transport.MailFailed as e:
            logger.info(f"A report was not handed to {host} ({e.code})")
            words = str(e).replace("the room never sends the notes unencrypted instead", "the room never sends it unencrypted instead") \
                .replace("refused the organizer's address", "refused the helpdesk's address")
            return Outcome(False, e.code, words, "", e.code in MAIL_AGAIN)
        return Outcome(True)

    # --- Settings' Check (it opens no ticket)

    async def check(self, config, keys: Dict[str, str], out: TextIO) -> int:
        """Settings › Check › Report a problem: 0 when the helpdesk can be reached as Settings has it, words on `out` either way."""
        if not config.enabled:
            print("Report a problem is off: switch it on in Settings, AI & dashboard, Report a problem.", file=out)
            return 1
        try:
            if config.kind == "mail":
                return await self._check_mail(config, keys.get("mail_password", ""), out)
            refused, host, destination = await self._place(config.url, config.allow_outside)
            if refused is not None:
                print(refused.words + ".", file=out)
                return 1
            if config.kind in ("glpi", "zammad") and not keys.get("token"):
                print(WHY["no_key"][0] + ".", file=out)
                return 1
            print(f"The helpdesk: {destination.words}.", file=out)
            try:
                async with self._session() as session:
                    if config.kind == "glpi":
                        return await self._check_glpi(session, config, keys, host, out)
                    if config.kind == "zammad":
                        return await self._check_zammad(session, config, keys, host, out)
                    return await self._check_webhook(session, config, keys, host, out)
            except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as e:
                print(f"{host} could not be reached ({type(e).__name__}).", file=out)
                return 1
        except Exception as e:  # noqa: BLE001 - the check says it stopped
            logger.exception("Settings › Check › Report a problem stopped")
            print(f"The check stopped: {type(e).__name__}.", file=out)
            return 1

    async def _check_glpi(self, session, config, keys, host, out) -> int:
        base = config.url.rstrip("/")
        token, _, refused = await self._glpi_session(session, base, keys, host)
        if refused is not None:
            print(refused.words + ".", file=out)
            return 1
        try:
            async with session.get(f"{base}/getActiveProfile/", headers=self._glpi_headers(keys, token), allow_redirects=False) as response:
                answer = await self._json(response)
            profile = answer.get("active_profile") if isinstance(answer, dict) else None
            if response.status != 200 or not isinstance(profile, dict):
                print("GLPI took the key, but did not say the account's profile.", file=out)
                return 1
            name, interface = str(profile.get("name") or "?"), str(profile.get("interface") or "?")
            print(f"GLPI took the key: the rooms' account's profile is {name} ({interface} interface). No ticket was opened.", file=out)
            if interface == "central":
                print("Warning: this profile has GLPI's central interface, and can do more than open tickets and follow its own. "
                      "Give the rooms' account the Self-Service profile alone.", file=out)
            return 0
        finally:
            await self._glpi_end(session, base, keys, token)

    async def _check_zammad(self, session, config, keys, host, out) -> int:
        url = config.url.rstrip("/") + "/api/v1/users/me?expand=true"
        async with session.get(url, headers={"Authorization": f"Token token={keys['token']}"}, allow_redirects=False) as response:
            answer = await self._json(response)
        if response.status != 200 or not isinstance(answer, dict):
            print(_answer_failure(response.status, host).words + ".", file=out)
            return 1
        roles = [str(r) for r in answer.get("roles") or [] if isinstance(r, (str, int))]
        permissions = [str(p) for p in answer.get("permissions") or [] if isinstance(p, str)]
        print(f"Zammad took the token: the rooms' account has the roles {', '.join(roles) or '(none said)'}. No ticket was opened.",
              file=out)
        if any(p == "ticket.agent" or p == "admin" or p.startswith("admin.") for p in permissions) or \
                any(r.lower() in ("agent", "admin") for r in roles):
            print("Warning: this account is an agent or an administrator, and can do more than open tickets and read its own. "
                  "Give the rooms' account the Customer role alone.", file=out)
        return 0

    async def _check_webhook(self, session, config, keys, host, out) -> int:
        headers = {"Content-Type": "application/json"}
        if keys.get("token"):
            headers["Authorization"] = f"Bearer {keys['token']}"
        async with session.post(config.url, headers=headers, json={"event": "check"}, allow_redirects=False) as response:
            await response.content.read(MAX_ANSWER)
            status = response.status
        if 200 <= status < 300:
            print(f"{host} took the check (HTTP {status}). It was sent {{\"event\": \"check\"}} and nothing of the room.", file=out)
            return 0
        print(_answer_failure(status, host).words + ".", file=out)
        return 1

    async def _check_mail(self, config, password: str, out: TextIO) -> int:
        host = transport.host_of(config.mail_host)
        if not host:
            print("The mail relay is not set: set it in Settings.", file=out)
            return 1
        destination = await asyncio.to_thread(transport.place, host, config.mail_security, self._resolver)
        refused = transport.refusal(destination, config.mail_security, config.allow_outside)
        if refused is not None:
            print(refused.words + ".", file=out)
            return 1
        print(f"The relay: {destination.words}.", file=out)
        try:
            await asyncio.to_thread(sign_in, host=host, port=int(config.mail_port), security=config.mail_security, user=config.mail_user,
                                    password=password or "", at=destination.addresses[0], context=self._mail_context(),
                                    dialer=self._dialer)
        except transport.MailFailed as e:
            print(str(e).replace("the room never sends the notes unencrypted instead", "the room never sends a report unencrypted instead")
                  + ".", file=out)
            return 1
        print(f"{host} took the connection{' and the sign-in' if config.mail_user else ''}. No mail was sent.", file=out)
        if transport.address(config.mail_to) is None or transport.address(config.mail_from) is None:
            print("The helpdesk's address or the sender's address is not set: set them in Settings.", file=out)
            return 1
        return 0


def sign_in(*, host: str, port: int, security: str, user: str, password: str, at: str, context: ssl.SSLContext,
            dialer: transport.Dial = transport.dial) -> None:
    """Connect to the relay as croom.notes.mail.send_once does, secure the session, sign in when there is a user, and quit: no mail.
    MailFailed, in the room's own words, when that cannot be done. Blocks."""
    smtp = None
    try:
        if security == "tls":
            smtp = transport._Implicit(at, dialer, host, local_hostname="croom", timeout=transport.TIMEOUT_S, context=context)
        else:
            smtp = transport._Plain(at, dialer, host, local_hostname="croom", timeout=transport.TIMEOUT_S)
        code, _ = smtp.connect(host, port)
        if code != 220:
            raise transport.MailFailed("temporary" if 400 <= code < 500 else "refused", host)
        smtp.ehlo()
        if security == "starttls":
            if not smtp.has_extn("starttls"):
                raise transport.MailFailed("no_starttls", host)
            code, _ = smtp.starttls(context=context)
            if code != 220:
                raise transport.MailFailed("no_starttls", host)
            smtp.ehlo()
        if user:
            if not password:
                raise transport.MailFailed("no_password", host)
            if not smtp.has_extn("auth"):
                raise transport.MailFailed("no_auth", host)
            smtp.login(user, password)
        try:
            smtp.quit()
        except (smtplib.SMTPException, OSError):
            pass
        smtp = None
    except transport.MailFailed:
        raise
    except ssl.SSLCertVerificationError:
        raise transport.MailFailed("certificate", host) from None
    except ssl.SSLError:
        raise transport.MailFailed("tls", host) from None
    except smtplib.SMTPAuthenticationError:
        raise transport.MailFailed("login_refused", host) from None
    except smtplib.SMTPServerDisconnected:
        raise transport.MailFailed("dropped", host) from None
    except smtplib.SMTPResponseException as e:
        raise transport.MailFailed("temporary" if 400 <= e.smtp_code < 500 else "refused", host) from None
    except smtplib.SMTPException:
        raise transport.MailFailed("refused", host) from None
    except (OSError, EOFError):
        raise transport.MailFailed("unreachable", host) from None
    finally:
        if smtp is not None:
            try:
                smtp.close()
            except OSError:
                pass
