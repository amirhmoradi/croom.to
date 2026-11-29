"""
Where a person finds the room page: the address to open on a phone or laptop, as the TV says it on a room's first run
(docs/quick-start.md).

Two things are found out, and neither is assumed:

- the device's own IPv4 address on the network: the one its default route leaves by, or, with no route yet, the first one an
  interface has that is not the loopback's;
- its `.local` name, only when the system answers for it. Raspberry Pi OS runs Avahi, which does; a PC installed without a desktop
  has no such service, and then there is no name to show. Avahi itself is asked (its socket takes one line and answers one), and the
  name is kept only when it leads to one of this device's own addresses: a device Avahi had to rename, because another on the network
  has its name, is not sent to that other one.

Standard library only, and nothing here raises: what cannot be found is left out.
"""

import ipaddress
import logging
import re
import socket
import struct
from typing import Any, Callable, Dict, List, Optional

logger = logging.getLogger(__name__)

AVAHI_SOCKET = "/run/avahi-daemon/socket"
AVAHI_WAIT_S = 2.0                # Avahi answers for its own name at once: a daemon that takes longer is not waited for
ROUTE_PROBE = ("192.0.2.1", 9)    # an address kept for documentation (TEST-NET-1): the kernel only picks the route, nothing is sent
SIOCGIFADDR = 0x8915              # Linux: an interface's IPv4 address
HOST_LABEL = re.compile(r"^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", re.IGNORECASE)


def _usable(address: str) -> bool:
    """An IPv4 address another device on the network can open: not the loopback's, not 0.0.0.0."""
    try:
        ip = ipaddress.IPv4Address(address)
    except ValueError:
        return False
    return not (ip.is_loopback or ip.is_unspecified or ip.is_multicast)


def route_address() -> Optional[str]:
    """The address this device's default route leaves by, or None when it has no route (no network yet)."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(ROUTE_PROBE)   # a datagram socket's connect sends nothing
            address = s.getsockname()[0]
    except OSError:
        return None
    return address if _usable(address) else None


def interface_addresses() -> List[str]:
    """The IPv4 address of each network interface that has one, the loopback's left out, in the system's order."""
    try:
        import fcntl
        names = [name for _, name in socket.if_nameindex()]
    except (ImportError, OSError, AttributeError):
        return []
    found: List[str] = []
    try:
        probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    except OSError:
        return []
    with probe:
        for name in names:
            try:
                answer = fcntl.ioctl(probe.fileno(), SIOCGIFADDR, struct.pack("256s", name.encode()[:15]))
            except OSError:
                continue   # an interface with no IPv4 address
            address = socket.inet_ntoa(answer[20:24])
            if _usable(address) and address not in found:
                found.append(address)
    return found


def own_addresses() -> List[str]:
    """This device's IPv4 addresses, the one a phone on the same network should use first: the default route's, then the others
    (a link-local 169.254 address last: it is what an interface gives itself when nothing gave it one)."""
    first = route_address()
    others = sorted(interface_addresses(), key=lambda a: ipaddress.IPv4Address(a).is_link_local)   # stable: the system's order otherwise
    return ([first] if first else []) + [a for a in others if a != first]


def local_name(addresses: List[str], socket_path: str = AVAHI_SOCKET, hostname: Optional[str] = None,
               timeout: float = AVAHI_WAIT_S) -> Optional[str]:
    """`<hostname>.local` when Avahi on this device answers for that name with one of `addresses`; None otherwise (no Avahi, no
    answer in time, or the name is another device's)."""
    label = (hostname if hostname is not None else socket.gethostname()).split(".")[0]
    if not HOST_LABEL.match(label) or not addresses:
        return None
    name = f"{label}.local"
    try:
        with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            s.connect(socket_path)
            s.sendall(f"RESOLVE-HOSTNAME-IPV4 {name}\n".encode("ascii"))
            answer = b""
            while b"\n" not in answer and len(answer) < 1024:
                chunk = s.recv(256)
                if not chunk:
                    break
                answer += chunk
    except OSError:
        return None   # no Avahi on this system, or it did not answer in time
    # "+ <interface> <protocol> <name> <address>" when it resolves; "-<code> <words>" when it does not
    words = answer.decode("ascii", "replace").split()
    if len(words) >= 5 and words[0] == "+" and words[4] in addresses:
        return name
    return None


def page_url(host: str, port: int) -> str:
    """The room page's address as a person types it: no port when it is the web's own."""
    return f"http://{host}/" if port == 80 else f"http://{host}:{port}/"


def room_addresses(port: int, bound_host: str = "0.0.0.0", own: Callable[[], List[str]] = own_addresses,
                   name_of: Callable[[List[str]], Optional[str]] = local_name) -> Dict[str, Any]:
    """{"url": the room page by this device's address, or None when it has none yet, "name_url": the same by its .local name, or None
    when the system gives it none}. A page that listens on one address only (control.host) is at that address, and no other."""
    try:
        addresses = own()
        if bound_host not in ("", "0.0.0.0", "::"):
            addresses = [bound_host] if _usable(bound_host) else []
        name = name_of(addresses) if addresses else None
    except Exception as e:  # noqa: BLE001 - the first-run screen must still be drawn, with what was found
        logger.warning(f"Could not work out this device's address for the first-run screen: {type(e).__name__}: {e}")
        return {"url": None, "name_url": None}
    return {"url": page_url(addresses[0], port) if addresses else None, "name_url": page_url(name, port) if name else None}
