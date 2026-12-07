"""
Where the MQTT broker is, and whether the room may reach it as Settings says (spec 2026-12-07 building systems, decision 6): with TLS
anywhere; with no encryption only on this network, by croom.notes.network's rule.

Standard library and the room's own constants only: the settings schema, which the root helper imports, uses it.
"""

from typing import Any, Optional

from croom.notes import network

CLEAR_OUTSIDE = "{host} is outside this network, so it must be reached with TLS: choose TLS in Settings"
NOT_FOUND = "{host} cannot be found on the network: check the broker in Settings"


def host_of(text: Any) -> str:
    value = text.strip() if isinstance(text, str) else ""
    return value.strip("[]").lower().rstrip(".")


def text_problem(host: Any, security: Any) -> Optional[str]:
    """What the broker's text alone says is wrong (for Settings when it saves): an address outside this network with no encryption."""
    name = host_of(host)
    if name and security == "none" and network.by_text(name) is False:
        return CLEAR_OUTSIDE.format(host=name)
    return None


def place(host: str, resolver: network.Resolver = network.resolve) -> network.Destination:
    """Where the broker is, and the addresses to connect to (it blocks when a name must be resolved: call it in a thread)."""
    name = host_of(host)
    placed = network.by_text(name)
    if placed is not None:
        return network.Destination(name, placed, True, (name,))
    found = resolver(name)
    if not found:
        return network.Destination(name, None, True)
    on_network = True
    for ip in found:
        try:
            on_network = on_network and network.ip_on_network(ip)
        except ValueError:
            on_network = False
    return network.Destination(name, on_network, True, found)


def refusal(destination: network.Destination, security: str) -> Optional[str]:
    """Why the room may not connect to the broker at `destination`, in words; None when it may."""
    if destination.on_network is None:
        return NOT_FOUND.format(host=destination.host)
    if security != "tls" and not destination.on_network:
        return CLEAR_OUTSIDE.format(host=destination.host)
    return None
