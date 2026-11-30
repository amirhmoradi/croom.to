"""
Where a service's address is: "on this network" or "outside this network" (spec 2026-11-30 AI in the room, sections 3 and 7.4).

It is a claim about addresses, and nothing more: the room cannot know what the machine at an address does with what it receives.

- An address on this network is one in the private ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, and IPv6's fc00::/7), the
  link-local ranges (169.254.0.0/16, fe80::/10) or the loopback ranges (127.0.0.0/8, ::1), or a `.local` name, or `localhost`.
- Any other name is judged by the addresses it resolves to when the room is about to send: on this network only when every one of
  them is. A name that resolves to nothing is said to be not found, and nothing is sent.
- Everything else is outside this network. Such an address must be https://, and the room refuses it until Allow services outside
  this network is switched on. One on this network may be http://: what is sent then crosses the network unencrypted.

Settings checks what the address's text decides when it saves (an IP address, a .local name, the scheme) and, in the agent, what a
name resolves to; the room checks again before each sending, by what the name resolves to then.

Standard library only: the settings schema, which the root helper imports, uses it.
"""

import ipaddress
import socket
from dataclasses import dataclass
from typing import Callable, Optional, Tuple
from urllib.parse import urlsplit

ON = "on this network"
OUTSIDE = "outside this network"
NETWORKS = tuple(ipaddress.ip_network(n) for n in (
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "fc00::/7",      # private
    "169.254.0.0/16", "fe80::/10",                                     # link-local
    "127.0.0.0/8", "::1/128",                                          # loopback
))
SWITCH = "Allow services outside this network"
REFUSED_OUTSIDE = f"{{host}} is outside this network: switch on {SWITCH} to use it"
NOT_HTTPS = "{host} is outside this network, so its address must start with https://"


def split(address: str) -> Tuple[str, str]:
    """(scheme, host) of a service's address; ValueError, in words, when it is not an http:// or https:// address with a host."""
    try:
        parts = urlsplit((address or "").strip())
        host = parts.hostname or ""
    except ValueError:
        raise ValueError("This is not an http:// or https:// address") from None
    if parts.scheme not in ("http", "https") or not host:
        raise ValueError("This is not an http:// or https:// address")
    return parts.scheme, host.lower().rstrip(".")


def ip_on_network(text: str) -> bool:
    """Whether an IP address, as text, is in one of the ranges of this network."""
    ip = ipaddress.ip_address(text.split("%", 1)[0])          # an IPv6 zone (fe80::1%eth0) names an interface, not a place
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None:
        ip = ip.ipv4_mapped
    return any(ip in network for network in NETWORKS)


def by_text(host: str) -> Optional[bool]:
    """True when a host is on this network by what it says (an address in the ranges, a .local name, localhost), False when it is
    an address outside them, None for a name that only its addresses can place."""
    try:
        return ip_on_network(host)
    except ValueError:
        pass
    if host == "localhost" or host.endswith(".local"):
        return True
    return None


@dataclass(frozen=True)
class Destination:
    """Where an address sends to: its host, and on this network (True), outside it (False), or not found (None); `https` is whether
    the address is an https:// one, and `addresses` what a name resolved to."""
    host: str
    on_network: Optional[bool]
    https: bool
    addresses: Tuple[str, ...] = ()

    @property
    def words(self) -> str:
        """"whisper.lan, on this network", as Settings and later the table say it."""
        if self.on_network is None:
            return f"{self.host}, which this room cannot find on the network"
        return f"{self.host}, {ON if self.on_network else OUTSIDE}"


Resolver = Callable[[str], Tuple[str, ...]]


def resolve(host: str) -> Tuple[str, ...]:
    """The addresses a name resolves to now (empty when it resolves to none)."""
    try:
        found = socket.getaddrinfo(host, None, type=socket.SOCK_STREAM)
    except (OSError, UnicodeError):
        return ()
    return tuple(dict.fromkeys(str(info[4][0]) for info in found))


def where(address: str, resolver: Resolver = resolve) -> Destination:
    """Where `address` sends to. A name that its text does not place is resolved (it blocks: call it in a thread). ValueError when
    the address is not one."""
    scheme, host = split(address)
    placed = by_text(host)
    if placed is not None:
        return Destination(host, placed, scheme == "https")
    found = resolver(host)
    if not found:
        return Destination(host, None, scheme == "https")
    on_network = all(_on_network_quietly(ip) for ip in found)
    return Destination(host, on_network, scheme == "https", found)


def _on_network_quietly(ip: str) -> bool:
    try:
        return ip_on_network(ip)
    except ValueError:
        return False


def refusal(destination: Destination, allow_outside: bool) -> Optional[str]:
    """Why nothing may be sent to `destination`, in words; None when it may."""
    if destination.on_network is None:
        return f"{destination.host} cannot be found on the network: check the address"
    if destination.on_network:
        return None
    if not destination.https:
        return NOT_HTTPS.format(host=destination.host)
    if not allow_outside:
        return REFUSED_OUTSIDE.format(host=destination.host)
    return None


def text_problem(address: str, allow_outside: bool) -> Optional[str]:
    """What the address's text alone says is wrong with it (an address outside this network that is http://, or while the switch is
    off); None when its text says nothing against it. A name its text does not place is left to `where`."""
    try:
        scheme, host = split(address)
    except ValueError as e:
        return str(e)
    placed = by_text(host)
    if placed is not False:
        return None
    return refusal(Destination(host, False, scheme == "https"), allow_outside)
