"""Where a person finds the room page (croom.control.addresses): the device's own address, and its .local name only when the system's
Avahi answers for it with one of the device's own addresses. Avahi is a stand-in here: a socket that speaks its one-line protocol."""

import socket
import threading

import pytest

from croom.control import addresses
from croom.control.addresses import interface_addresses, local_name, own_addresses, page_url, room_addresses, route_address


class Avahi:
    """A stand-in for avahi-daemon's socket: it answers each name it knows as Avahi does ("+ interface protocol name address"), and any
    other with Avahi's refusal ("-15 Timeout reached"); `silent` takes the question and never answers. `asked` keeps the lines it got."""

    def __init__(self, folder, known=None, silent=False):
        self.path = str(folder / "avahi.sock")
        self.known = known or {}
        self.silent = silent
        self.asked = []
        self._hold = threading.Event()
        self._server = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self._server.bind(self.path)
        self._server.listen(4)
        self._thread = threading.Thread(target=self._serve, daemon=True)
        self._thread.start()

    def _serve(self):
        while True:
            try:
                connection, _ = self._server.accept()
            except OSError:
                return
            with connection:
                line = connection.makefile("r").readline().strip()
                self.asked.append(line)
                if self.silent:
                    self._hold.wait(5)
                    continue
                name = line.split()[-1] if line else ""
                answer = f"+ 2 0 {name} {self.known[name]}\n" if name in self.known else "-15 Timeout reached\n"
                connection.sendall(answer.encode())

    def close(self):
        self._hold.set()
        self._server.close()


@pytest.fixture
def avahi(tmp_path):
    made = []

    def make(**kwargs):
        made.append(Avahi(tmp_path, **kwargs))
        return made[-1]

    yield make
    for one in made:
        one.close()


def test_the_local_name_is_given_when_avahi_resolves_it_to_this_device(avahi):
    daemon = avahi(known={"raspberrypi.local": "192.168.1.20"})
    assert local_name(["192.168.1.20"], socket_path=daemon.path, hostname="raspberrypi") == "raspberrypi.local"
    assert daemon.asked == ["RESOLVE-HOSTNAME-IPV4 raspberrypi.local"]      # one line, as nss-mdns asks it


def test_a_name_that_leads_to_another_device_is_not_given(avahi):
    """Avahi renames a device whose name another on the network has (raspberrypi-2): the plain name is then the other one's."""
    daemon = avahi(known={"raspberrypi.local": "192.168.1.77"})
    assert local_name(["192.168.1.20"], socket_path=daemon.path, hostname="raspberrypi") is None


def test_no_name_when_avahi_does_not_know_it(avahi):
    daemon = avahi()
    assert local_name(["192.168.1.20"], socket_path=daemon.path, hostname="raspberrypi") is None
    assert daemon.asked == ["RESOLVE-HOSTNAME-IPV4 raspberrypi.local"]


def test_no_name_when_avahi_takes_the_question_and_never_answers(avahi):
    daemon = avahi(silent=True)
    assert local_name(["192.168.1.20"], socket_path=daemon.path, hostname="raspberrypi", timeout=0.2) is None
    assert daemon.asked == ["RESOLVE-HOSTNAME-IPV4 raspberrypi.local"]


def test_no_name_on_a_system_without_avahi(tmp_path):
    """A PC installed without a desktop has no Avahi: there is no socket, and no name is promised."""
    assert local_name(["192.168.1.20"], socket_path=str(tmp_path / "no-such.sock"), hostname="room-pc") is None


def test_only_the_first_label_of_the_hostname_is_asked_for_and_an_odd_one_is_not_asked_at_all(avahi):
    daemon = avahi(known={"room-12.local": "10.0.0.5"})
    assert local_name(["10.0.0.5"], socket_path=daemon.path, hostname="room-12.example.com") == "room-12.local"
    for odd in ("", "-room", "room name", "room\nRESOLVE-ADDRESS 1.2.3.4", "a" * 64):
        assert local_name(["10.0.0.5"], socket_path=daemon.path, hostname=odd) is None, odd
    assert daemon.asked == ["RESOLVE-HOSTNAME-IPV4 room-12.local"]          # the odd names never reached the socket


def test_no_name_is_looked_for_when_the_device_has_no_address(avahi):
    daemon = avahi(known={"raspberrypi.local": "192.168.1.20"})
    assert local_name([], socket_path=daemon.path, hostname="raspberrypi") is None and daemon.asked == []


def test_the_address_is_written_as_a_person_types_it():
    assert page_url("192.168.1.20", 8080) == "http://192.168.1.20:8080/"
    assert page_url("raspberrypi.local", 80) == "http://raspberrypi.local/"


def test_the_room_gives_its_first_address_and_its_name_when_it_has_one():
    found = room_addresses(8080, own=lambda: ["192.168.1.20", "10.8.0.2"], name_of=lambda own: "raspberrypi.local")
    assert found == {"url": "http://192.168.1.20:8080/", "name_url": "http://raspberrypi.local:8080/"}
    assert room_addresses(8080, own=lambda: ["192.168.1.20"], name_of=lambda own: None) == {"url": "http://192.168.1.20:8080/", "name_url": None}


def test_a_device_with_no_address_yet_gives_none_and_asks_for_no_name():
    asked = []
    assert room_addresses(8080, own=lambda: [], name_of=lambda own: asked.append(own)) == {"url": None, "name_url": None}
    assert asked == []


def test_a_page_that_listens_on_one_address_is_at_that_address():
    """control.host names one address: the page is there and nowhere else, whatever other addresses the device has."""
    seen = []
    found = room_addresses(9090, bound_host="10.0.0.9", own=lambda: ["192.168.1.20", "10.0.0.9"], name_of=lambda own: seen.append(own))
    assert found == {"url": "http://10.0.0.9:9090/", "name_url": None} and seen == [["10.0.0.9"]]
    # A page that listens on this device alone (a developer's) can be opened by no phone: no address is shown
    assert room_addresses(8080, bound_host="127.0.0.1", own=lambda: ["192.168.1.20"], name_of=lambda own: "x.local") == {"url": None, "name_url": None}


def test_a_look_that_fails_gives_no_address_and_does_not_raise(caplog):
    def broken():
        raise RuntimeError("no interfaces today")

    assert room_addresses(8080, own=broken) == {"url": None, "name_url": None}
    assert "Could not work out this device's address" in caplog.text


def test_the_default_routes_address_comes_first_and_a_self_given_one_last(monkeypatch):
    monkeypatch.setattr(addresses, "route_address", lambda: "192.168.1.20")
    monkeypatch.setattr(addresses, "interface_addresses", lambda: ["169.254.7.7", "172.17.0.1", "192.168.1.20"])
    assert own_addresses() == ["192.168.1.20", "172.17.0.1", "169.254.7.7"]
    monkeypatch.setattr(addresses, "route_address", lambda: None)             # no route yet: what the interfaces have
    assert own_addresses() == ["172.17.0.1", "192.168.1.20", "169.254.7.7"]


def test_the_route_look_sends_nothing_and_answers_none_without_a_route(monkeypatch):
    """A datagram socket's connect only asks the kernel for the route: the look opens no stream and sends no packet."""
    made = []

    class Datagram:
        def __init__(self, family, kind):
            made.append((family, kind))
            self.sent = False

        def __enter__(self):
            return self

        def __exit__(self, *exc):
            return False

        def connect(self, where):
            self.where = where

        def getsockname(self):
            return ("192.168.1.20", 50000)

        def sendto(self, *args):   # pragma: no cover - must not be reached
            raise AssertionError("the look sent a packet")

        send = sendall = sendto

    monkeypatch.setattr(addresses.socket, "socket", Datagram)
    assert route_address() == "192.168.1.20" and made == [(socket.AF_INET, socket.SOCK_DGRAM)]

    class NoRoute(Datagram):
        def connect(self, where):
            raise OSError(101, "Network is unreachable")

    monkeypatch.setattr(addresses.socket, "socket", NoRoute)
    assert route_address() is None

    class Loopback(Datagram):
        def getsockname(self):
            return ("127.0.0.1", 50000)

    monkeypatch.setattr(addresses.socket, "socket", Loopback)
    assert route_address() is None                                           # a phone cannot open the loopback's address


def test_this_machines_interfaces_are_read_without_the_loopback():
    """The real look, on whatever machine runs the tests: it answers a list of IPv4 addresses, never the loopback's, and does not raise."""
    found = interface_addresses()
    assert isinstance(found, list) and all(a.count(".") == 3 and not a.startswith("127.") for a in found), found
    assert len(found) == len(set(found))
