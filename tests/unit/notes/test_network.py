"""On this network or outside it (spec 2026-11-30 AI in the room, sections 3 and 7.4): a claim about addresses. The private, link-local
and loopback ranges and a .local name are on this network; any other name is placed by the addresses it resolves to; an address outside
must be https:// and is refused until Allow services outside this network is on. No name is ever resolved by the system here."""

import pytest

from croom.notes import network
from croom.notes.network import Destination, refusal, text_problem, where


def resolver(table):
    return lambda host: table.get(host, ())


@pytest.mark.parametrize("address", [
    "http://10.1.2.3:8000/v1", "http://172.16.0.9/v1", "http://172.31.255.1/v1", "http://192.168.1.20:11434/v1",
    "http://127.0.0.1:8000/v1", "http://169.254.10.10/v1", "http://[::1]:8000/v1", "http://[fe80::1]/v1", "http://[fd12:3456::7]/v1",
    "http://[::ffff:192.168.1.2]/v1", "http://speech.local:8000/v1", "http://localhost:11434/v1", "http://LLM.LOCAL./v1",
])
def test_an_address_in_the_private_link_local_or_loopback_ranges_or_a_local_name_is_on_this_network(address):
    def no_resolving(host):
        raise AssertionError(f"{host} was resolved")
    destination = where(address, no_resolving)
    assert destination.on_network is True and destination.words.endswith(", on this network")
    assert refusal(destination, allow_outside=False) is None and text_problem(address, allow_outside=False) is None


@pytest.mark.parametrize("address", ["https://172.32.0.1/v1", "https://8.8.8.8/v1", "https://100.64.0.1/v1", "https://[2001:db8::1]/v1",
                                     "https://192.169.0.1/v1"])
def test_any_other_address_is_outside_this_network(address):
    destination = where(address, resolver({}))
    assert destination.on_network is False and destination.words.endswith(", outside this network")


def test_an_address_outside_is_refused_until_the_switch_is_on_and_must_be_https():
    assert text_problem("https://203.0.113.5/v1", allow_outside=False) == (
        "203.0.113.5 is outside this network: switch on Allow services outside this network to use it")
    assert text_problem("https://203.0.113.5/v1", allow_outside=True) is None
    assert text_problem("http://203.0.113.5/v1", allow_outside=True) == (
        "203.0.113.5 is outside this network, so its address must start with https://")
    assert text_problem("http://192.168.1.20:8000/v1", allow_outside=False) is None       # http:// on this network is allowed


def test_a_name_is_placed_by_what_it_resolves_to():
    table = {"whisper.lan": ("192.168.1.20",), "api.example.com": ("203.0.113.9",), "split.example.org": ("10.0.0.2", "198.51.100.1")}
    assert where("http://whisper.lan:8000/v1", resolver(table)) == Destination("whisper.lan", True, False, ("192.168.1.20",))
    assert where("http://whisper.lan:8000/v1", resolver(table)).words == "whisper.lan, on this network"
    outside = where("https://api.example.com/v1", resolver(table))
    assert outside.words == "api.example.com, outside this network"
    assert refusal(outside, allow_outside=False) == (
        "api.example.com is outside this network: switch on Allow services outside this network to use it")
    assert refusal(outside, allow_outside=True) is None
    assert where("https://split.example.org/v1", resolver(table)).on_network is False      # every address must be on the network
    assert text_problem("https://api.example.com/v1", allow_outside=False) is None         # its text alone does not say: left to `where`


def test_a_name_that_resolves_to_nothing_is_not_found_and_nothing_may_be_sent():
    destination = where("http://nowhere.lan/v1", resolver({}))
    assert destination.on_network is None and destination.words == "nowhere.lan, which this room cannot find on the network"
    assert refusal(destination, allow_outside=True) == "nowhere.lan cannot be found on the network: check the address"


@pytest.mark.parametrize("address", ["", "speech.lan:8000", "ftp://10.0.0.1/", "http://", "https:///v1"])
def test_what_is_not_an_address_is_said(address):
    with pytest.raises(ValueError, match="not an http:// or https:// address"):
        where(address, resolver({}))
    assert text_problem(address, allow_outside=True) == "This is not an http:// or https:// address"


def test_the_system_resolver_gives_addresses_and_nothing_for_a_name_that_is_none():
    assert "127.0.0.1" in network.resolve("localhost") or "::1" in network.resolve("localhost")
    assert network.resolve("no-such-name.invalid") == ()
