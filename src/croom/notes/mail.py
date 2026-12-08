"""
The notes by mail to the organizer of the booking under way (spec 2026-11-30 AI in the room, decision 2 (b), phase 4), in addition to
the room's own encrypted copy, never instead of it.

**Off by default.** Settings' Meeting notes group: Mail the notes to the organizer (notes.mail_enabled), the relay (notes.mail_host,
notes.mail_port), how it is reached (notes.mail_security), a user name (notes.mail_user) and the sender's address (notes.mail_from).
The relay's password is the notes key file's third field, mail_password (croom.notes.keys): never in config.yaml, never logged, never
read back.

**Where the relay is** follows phase 1's rule (croom.notes.network): by its text, or by every address its name resolves to. A relay
outside this network is refused until Allow services outside this network is on, and must be reached with TLS: "tls" (from the first
byte) or "starttls", which the relay must offer: never an unencrypted session instead. The certificate and its name are verified
against the room computer's trusted authorities in both, for a relay on this network as well: there is no way to skip it. A relay on
this network may be reached with "none", and the notes then cross the network in the clear. The room judges the relay again at each
try and connects to the very address it judged.

**Who receives it**: the address the caller gives, which is the organizer of the one booking under way, as the room's calendar gives
it (croom.control.service): nobody else, never a copy. **What is mailed**: plain text, in the room's language from the room screens'
catalogs (as the call's chat message is); the notes, the words only when they are kept, the silent stretches, the line that a model
wrote them, and the hour the room's own copy is deleted. Never the notes link: the link is the key.

**Tries.** A failure that may pass (the relay cannot be reached, drops the connection, answers 4xx) is tried again after WAITS_S; a
refusal that will not pass ends the tries at once. The failure is said in the room's own words, never in what the relay answered
(which can repeat the recipient's address).

Standard library only: smtplib, in a thread.
"""

import asyncio
import logging
import re
import smtplib
import socket
import ssl
from dataclasses import dataclass
from datetime import datetime
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from typing import Any, Callable, Dict, List, Optional, Tuple

from croom.notes import network
from croom.notes.call import _catalog

logger = logging.getLogger(__name__)

SECURITY = ("starttls", "tls", "none")
TIMEOUT_S = 30.0
WAITS_S = (30.0, 90.0, 180.0)        # between the four tries: about five minutes in all
MAX_ADDRESS = 254
# An address as the room takes it from a calendar or from Settings: one mailbox, nothing that a header could be bent with
ADDRESS = re.compile(r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
                     r"(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+")
HOST = re.compile(r"[A-Za-z0-9](?:[A-Za-z0-9.-]{0,251}[A-Za-z0-9])?|\[?[0-9A-Fa-f:.]+\]?")

# Why a mail was not sent, by code: the English is the journal's and the API's (the table's and the notes page's catalogs word them).
# True: another try may mend it.
WHY: Dict[str, Tuple[str, bool]] = {
    "unreachable": ("{host} could not be reached", True),
    "dropped": ("{host} closed the connection before the mail was sent", True),
    "temporary": ("{host} asked the room to try again later", True),
    "no_starttls": ("{host} does not offer STARTTLS, so nothing was sent: the room never sends the notes unencrypted instead", False),
    "certificate": ("{host}'s certificate could not be verified, so nothing was sent", False),
    "tls": ("The encrypted connection to {host} could not be made, so nothing was sent", False),
    "login_refused": ("{host} refused the room's user name or password", False),
    "no_password": ("{host} asks for a sign-in and the room has no password for it: save it in Settings", False),
    "no_auth": ("{host} offers no sign-in, and Settings names a user", False),
    "recipient_refused": ("{host} refused the organizer's address", False),
    "sender_refused": ("{host} refused the sender's address", False),
    "refused": ("{host} refused the mail", False),
    "relay_outside": (network.REFUSED_OUTSIDE, False),
    "relay_clear": ("{host} is outside this network, so it must be reached with TLS: choose STARTTLS or TLS in Settings", False),
    "relay_not_found": ("{host} cannot be found on the network: check the relay in Settings", True),
    "error": ("The room had a problem of its own: its log says what", False),
}


def address(text: Any) -> Optional[str]:
    """The address in `text` when it is one mailbox's address the room may write into a mail's header; None otherwise."""
    value = text.strip() if isinstance(text, str) else ""
    if len(value) > MAX_ADDRESS or not ADDRESS.fullmatch(value):
        return None
    return value


def host_of(text: Any) -> str:
    """The relay's host as the room compares it: no brackets around an IPv6 address, lower case, no final dot."""
    value = text.strip() if isinstance(text, str) else ""
    return value.strip("[]").lower().rstrip(".")


def offered(config) -> bool:
    """Whether mail may be offered at all: switched on, with a relay and a sender's address that is one."""
    return bool(config.mail_enabled and host_of(config.mail_host) and address(config.mail_from))


@dataclass(frozen=True)
class Refusal:
    code: str
    words: str
    host: str = ""


def refusal(destination: network.Destination, security: str, allow_outside: bool) -> Optional[Refusal]:
    """Why nothing may be sent to the relay at `destination` reached by `security`, or None when it may."""
    host = destination.host
    if destination.on_network is None:
        return Refusal("relay_not_found", WHY["relay_not_found"][0].format(host=host), host)
    if destination.on_network:
        return None
    if security not in ("starttls", "tls"):
        return Refusal("relay_clear", WHY["relay_clear"][0].format(host=host), host)
    if not allow_outside:
        return Refusal("relay_outside", WHY["relay_outside"][0].format(host=host), host)
    return None


def text_problem(host: Any, security: Any, allow_outside: bool) -> Optional[str]:
    """What the relay's text alone says is wrong with it (for Settings when it saves): an address outside this network while that is
    not allowed, or reached with no encryption. A name its text does not place is left to `place`."""
    name = host_of(host)
    if not name:
        return None
    placed = network.by_text(name)
    if placed is not False:
        return None
    found = refusal(network.Destination(name, False, security != "none"), str(security), allow_outside)
    return found.words if found else None


def place(host: str, security: str, resolver: network.Resolver = network.resolve) -> network.Destination:
    """Where the relay is (it blocks when a name must be resolved: call it in a thread)."""
    name = host_of(host)
    placed = network.by_text(name)
    if placed is not None:
        return network.Destination(name, placed, security != "none", (name,) if placed else ())
    found = resolver(name)
    if not found:
        return network.Destination(name, None, security != "none")
    on_network = all(_on_network(ip) for ip in found)
    return network.Destination(name, on_network, security != "none", found)


def _on_network(ip: str) -> bool:
    try:
        return network.ip_on_network(ip)
    except ValueError:
        return False


def words_of(code: str, host: str) -> str:
    return WHY.get(code, WHY["error"])[0].format(host=host)


class MailFailed(Exception):
    """A mail not sent: `code` of WHY, the room's own words as the message, and whether another try may mend it."""

    def __init__(self, code: str, host: str):
        super().__init__(words_of(code, host))
        self.code = code
        self.again = WHY.get(code, WHY["error"])[1]


# --- What is mailed


def _lookup(language: str):
    """The room screens' words in the room's language for a key, or the English (as a page does with a key its catalog lacks); a
    translation whose places are not the English's is not used."""
    words = _catalog(language)

    def lookup(key: str, english: str, **places: str) -> str:
        said = words.get(key)
        text = said if isinstance(said, str) and sorted(re.findall(r"\{(\w+)\}", said)) == sorted(re.findall(r"\{(\w+)\}", english)) \
            else english
        for name, value in places.items():
            text = text.replace("{" + name + "}", value)
        return text

    return lookup


def compose(*, room: str, sender: str, organizer: str, notes: str, words: List[Dict[str, Any]], silent: List[Dict[str, Any]],
            delete_at: float, written_at: float, language: str = "en", transcribed_by: str = "") -> EmailMessage:
    """The mail: plain text, from `sender` to `organizer` alone. `words` are given only when they are kept (Keep the words with the
    notes); the notes link is never in it. `transcribed_by`: the Jitsi server whose own transcription the words came from (spec
    2026-12-08), said in place of "this room's recording"."""
    to, sender = address(organizer), address(sender)
    if to is None or sender is None:
        raise ValueError("not an address the room may write into a mail")
    T = _lookup(language)
    room = " ".join(str(room or "").split())[:120]
    day = datetime.fromtimestamp(written_at).astimezone()
    gone = datetime.fromtimestamp(delete_at).astimezone()
    lines = [T("notes.mail.sent_by", "Sent by the room {room}, because a person at its table asked for these notes to be mailed to the meeting's organizer.", room=room), "",
             (T("notes_page.caution_server", "Written by a language model from the transcription made by {server}. Check it against what you remember.",
                server=transcribed_by) if transcribed_by
              else T("notes_page.caution", "Written by a language model from this room's recording. Check it against what you remember.")), "",
             notes.strip(), ""]
    for s in silent:
        if s.get("where") == "On the call":
            lines.append(T("notes_page.silent_call", "From {from} to {to} no speech was heard on the call, so nothing of it was sent.", **{"from": s["at"], "to": s["until"]}))
        else:
            lines.append(T("notes_page.silent_room", "From {from} to {to} no speech was heard in the room, so nothing of it was sent.", **{"from": s["at"], "to": s["until"]}))
    if silent:
        lines.append("")
    if words:
        lines += [T("notes_page.what_was_said", "What was said"), ""]
        for w in words:
            mark = (T("notes_page.on_the_call", "On the call") if w.get("where") == "On the call"
                    else T("notes_page.in_the_room", "In the room"))
            who = f", {w['who']}" if w.get("who") else ""     # spec 2026-12-08: the name typed in the call
            lines.append(f"{w.get('at', '')} {mark}{who}: {w.get('text', '')}")
        lines.append("")
    lines.append(T("notes.mail.deleted", "The room deletes its own copy of these notes on {day} at {time}. This mail is a copy the room cannot delete.",
                   day=gone.strftime("%Y-%m-%d"), time=gone.strftime("%H:%M")))
    message = EmailMessage()
    message["Subject"] = T("notes.mail.subject", "Notes of the meeting in {room}, {date}", room=room, date=day.strftime("%Y-%m-%d"))
    message["From"] = sender
    message["To"] = to
    message["Date"] = formatdate(written_at, localtime=True)
    message["Message-ID"] = make_msgid(domain=sender.rsplit("@", 1)[1])
    message["Auto-Submitted"] = "auto-generated"
    message.set_content("\n".join(lines) + "\n", charset="utf-8")
    return message


# --- Sending


Dial = Callable[[str, int, float], socket.socket]


def dial(address_: str, port: int, timeout: float) -> socket.socket:
    return socket.create_connection((address_, port), timeout)


def trusted() -> ssl.SSLContext:
    """The room computer's trusted authorities, with the relay's name checked: never anything less."""
    context = ssl.create_default_context()
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    return context


class _Plain(smtplib.SMTP):
    """smtplib's SMTP, connected to the address the room judged rather than to a second lookup of the name; STARTTLS still checks the
    certificate against the relay's name."""

    def __init__(self, at: str, dialer: Dial, name: str, **kwargs):
        self._at, self._dialer = at, dialer
        super().__init__(**kwargs)
        self._host = name               # what the certificate is checked against: smtplib keeps it only from a connecting __init__

    def _get_socket(self, host, port, timeout):
        return self._dialer(self._at, port, timeout)


class _Implicit(smtplib.SMTP_SSL):
    """smtplib's SMTP_SSL, connected the same way, with the certificate checked against the relay's name."""

    def __init__(self, at: str, dialer: Dial, name: str, **kwargs):
        self._at, self._dialer = at, dialer
        super().__init__(**kwargs)
        self._host = name               # what the certificate is checked against: smtplib keeps it only from a connecting __init__

    def _get_socket(self, host, port, timeout):
        return self.context.wrap_socket(self._dialer(self._at, port, timeout), server_hostname=self._host)


def send_once(message: EmailMessage, *, host: str, port: int, security: str, user: str, password: str, at: str,
              context: ssl.SSLContext, dialer: Dial = dial, local_name: str = "croom") -> None:
    """One try: connect to `at` (the address judged for `host`), secure the session as `security` says, sign in when there is a user,
    and hand the mail over for its one recipient. MailFailed, in the room's own words, when it is not handed over. Blocks."""
    recipient, sender = message["To"], message["From"]
    smtp = None
    try:
        if security == "tls":
            smtp = _Implicit(at, dialer, host, local_hostname=local_name, timeout=TIMEOUT_S, context=context)
        else:
            smtp = _Plain(at, dialer, host, local_hostname=local_name, timeout=TIMEOUT_S)
        code, _ = smtp.connect(host, port)
        if code != 220:
            raise MailFailed("temporary" if 400 <= code < 500 else "refused", host)
        smtp.ehlo()
        if security == "starttls":
            if not smtp.has_extn("starttls"):
                raise MailFailed("no_starttls", host)
            code, _ = smtp.starttls(context=context)
            if code != 220:
                raise MailFailed("no_starttls", host)
            smtp.ehlo()
        if user:
            if not password:
                raise MailFailed("no_password", host)
            if not smtp.has_extn("auth"):
                raise MailFailed("no_auth", host)
            smtp.login(user, password)
        smtp.send_message(message, from_addr=sender, to_addrs=[recipient])
        try:
            smtp.quit()
        except (smtplib.SMTPException, OSError):
            pass
        smtp = None
    except MailFailed:
        raise
    except ssl.SSLCertVerificationError:
        raise MailFailed("certificate", host) from None
    except ssl.SSLError:
        raise MailFailed("tls", host) from None
    except smtplib.SMTPNotSupportedError:
        raise MailFailed("no_starttls", host) from None
    except smtplib.SMTPAuthenticationError:
        raise MailFailed("login_refused", host) from None
    except smtplib.SMTPRecipientsRefused as e:
        codes = [answer[0] for answer in e.recipients.values()]
        raise MailFailed("temporary" if codes and all(400 <= c < 500 for c in codes) else "recipient_refused", host) from None
    except smtplib.SMTPSenderRefused as e:
        raise MailFailed("temporary" if 400 <= e.smtp_code < 500 else "sender_refused", host) from None
    except smtplib.SMTPServerDisconnected:
        raise MailFailed("dropped", host) from None
    except smtplib.SMTPResponseException as e:
        raise MailFailed("temporary" if 400 <= e.smtp_code < 500 else "refused", host) from None
    except smtplib.SMTPException:
        raise MailFailed("refused", host) from None
    except (OSError, EOFError):
        raise MailFailed("unreachable", host) from None
    finally:
        if smtp is not None:
            try:
                smtp.close()
            except OSError:
                pass


@dataclass
class Mailer:
    """Sends one meeting's mail with its tries. `resolver`, `context` (the TLS context's maker), `dialer` and `sleep` are the tests'
    own when they give them."""
    resolver: network.Resolver = network.resolve
    context: Callable[[], ssl.SSLContext] = trusted
    dialer: Dial = dial
    sleep: Callable[[float], Any] = asyncio.sleep
    waits: Tuple[float, ...] = WAITS_S

    async def deliver(self, message: EmailMessage, config, password: str) -> Tuple[bool, str, str]:
        """(sent, code, host): the mail handed to the relay, or why not after the tries. Judges the relay again before each try."""
        host = host_of(config.mail_host)
        code = "error"
        for attempt in range(len(self.waits) + 1):
            if attempt:
                await self.sleep(self.waits[attempt - 1])
            destination = await asyncio.to_thread(place, host, config.mail_security, self.resolver)
            refused = refusal(destination, config.mail_security, config.allow_outside)
            if refused is not None:
                code = refused.code
                if refused.code != "relay_not_found":
                    return False, code, host
                continue
            try:
                await asyncio.to_thread(send_once, message, host=host, port=int(config.mail_port), security=config.mail_security,
                                        user=config.mail_user, password=password or "", at=destination.addresses[0],
                                        context=self.context(), dialer=self.dialer)
                return True, "sent", host
            except MailFailed as e:
                code = e.code
                logger.info(f"A mail of meeting notes was not handed to {host} ({e.code}): "
                            f"{'it is tried again' if e.again and attempt < len(self.waits) else 'it is not tried again'}")
                if not e.again:
                    return False, code, host
            except Exception as e:  # noqa: BLE001 - whatever it is, the mail is not sent and the notes stay as they are
                logger.exception(f"A mail of meeting notes could not be sent: {type(e).__name__}")
                return False, "error", host
        return False, code, host
