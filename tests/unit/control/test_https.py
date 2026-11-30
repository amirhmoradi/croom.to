"""The room's hold on its authority and its certificate (spec 2026-11-29 HTTPS on the room's pages, sections 3 and 4): the files in
the data directory, what is made when, and what is never made by itself."""

import os
import stat
from datetime import datetime, timedelta, timezone

import pytest

from croom.control import authority
from croom.control.https import HttpsProblem, RoomHttps, room_names

START = datetime(2026, 11, 29, 12, 0, tzinfo=timezone.utc)


class Clock:
    def __init__(self):
        self.now = START

    def __call__(self):
        return self.now

    def days(self, n):
        self.now += timedelta(days=n)


class Names:
    """The device's names, which a test changes as a network does."""

    def __init__(self, *addresses):
        self.addresses = list(addresses)

    def __call__(self):
        return self.addresses + ["croom-room.local", "127.0.0.1", "localhost"]


@pytest.fixture
def clock():
    return Clock()


@pytest.fixture
def names():
    return Names("192.168.1.20")


@pytest.fixture
def https(tmp_path, names, clock):
    return RoomHttps(tmp_path / "https", names=names, now=clock, hostname="croom-room")


def mode(path):
    return stat.S_IMODE(os.stat(path).st_mode)


def test_a_room_with_nothing_makes_its_authority_and_its_certificate(https, tmp_path):
    assert https.ensure() is True                                          # there is a certificate to load
    folder = tmp_path / "https"
    assert sorted(p.name for p in folder.iterdir()) == ["authority-key.pem", "authority.pem", "server-key.pem", "server.pem"]
    assert mode(folder) == 0o700
    for name in ("authority-key.pem", "server-key.pem", "authority.pem", "server.pem"):
        assert mode(folder / name) == 0o600, name                          # the room's user's alone, like its other keys
    assert authority.belongs((folder / "server.pem").read_bytes(), (folder / "authority.pem").read_bytes())
    assert authority.names_of((folder / "server.pem").read_bytes()) == ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"]
    assert https.problem is None


def test_a_second_look_changes_nothing(https, tmp_path):
    https.ensure()
    https.context()
    before = {p.name: p.read_bytes() for p in (tmp_path / "https").iterdir()}
    assert https.ensure() is False
    assert {p.name: p.read_bytes() for p in (tmp_path / "https").iterdir()} == before


def test_a_restart_keeps_the_authority_and_the_certificate(https, tmp_path, names, clock):
    https.ensure()
    before = {p.name: p.read_bytes() for p in (tmp_path / "https").iterdir()}
    again = RoomHttps(tmp_path / "https", names=names, now=clock, hostname="croom-room")
    assert again.ensure() is True                                          # nothing is loaded yet in this one: load what is there
    assert {p.name: p.read_bytes() for p in (tmp_path / "https").iterdir()} == before


def test_a_new_address_gets_a_new_certificate_from_the_same_authority(https, tmp_path, names):
    https.ensure()
    https.context()
    first = https.status()
    names.addresses = ["192.168.1.31"]                                     # DHCP gave the room another address
    assert https.ensure() is True
    https.reload()
    now = https.status()
    assert now["names"] == ["192.168.1.31", "croom-room.local", "127.0.0.1", "localhost"]   # the address it no longer has is dropped
    assert now["fingerprint"] == first["fingerprint"]                      # the authority is the one screens trust
    assert https.ensure() is False


def test_a_network_that_drops_for_a_moment_makes_no_new_certificate(https, names):
    https.ensure()
    https.context()
    names.addresses = []                                                   # no address now: nothing is missing from the certificate
    assert https.ensure() is False
    names.addresses = ["192.168.1.20"]
    assert https.ensure() is False


def test_the_certificate_is_made_again_when_thirty_days_are_left(https, clock):
    https.ensure()
    https.context()
    until = https.status()["certificate_until"]
    clock.days(397 - 31)
    assert https.ensure() is False
    clock.days(1)
    assert https.ensure() is True
    https.reload()
    assert https.status()["certificate_until"] > until
    assert datetime.fromisoformat(https.status()["certificate_until"]) == clock.now + timedelta(days=397)


def test_a_certificate_of_another_authority_is_replaced(https, tmp_path, clock):
    https.ensure()
    https.context()
    stranger = authority.make_authority("croom-room", clock.now)
    key, cert = authority.issue(*stranger, ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"], clock.now)
    (tmp_path / "https" / "server-key.pem").write_bytes(key)
    (tmp_path / "https" / "server.pem").write_bytes(cert)
    assert https.ensure() is True
    assert authority.belongs((tmp_path / "https" / "server.pem").read_bytes(), (tmp_path / "https" / "authority.pem").read_bytes())


def test_a_damaged_certificate_is_replaced(https, tmp_path):
    https.ensure()
    https.context()
    (tmp_path / "https" / "server.pem").write_text("not a certificate")
    assert https.ensure() is True
    https.reload()
    assert https.status()["names"]


def test_an_address_that_is_not_a_local_one_is_left_out_and_said(https, names):
    names.addresses = ["203.0.113.7", "192.168.1.20"]
    https.ensure()
    https.context()
    status = https.status()
    assert "203.0.113.7" not in status["names"] and status["left_out"] == ["203.0.113.7"]


def test_an_authority_whose_key_is_gone_is_not_replaced_by_itself(https, tmp_path, names, clock):
    """A new authority ends every screen's trust: that is a person's choice (Settings, then Security), never the room's."""
    https.ensure()
    fingerprint = https.status()["fingerprint"]
    (tmp_path / "https" / "authority-key.pem").unlink()
    (tmp_path / "https" / "server.pem").unlink()                           # and a certificate is wanted
    again = RoomHttps(tmp_path / "https", names=names, now=clock, hostname="croom-room")
    with pytest.raises(HttpsProblem, match="make a new authority"):
        again.ensure()
    assert "make a new authority" in again.problem
    assert again.status()["fingerprint"] == fingerprint                    # the certificate is still there, and still shown
    assert again.ensure(new_authority=True) is True                        # a person's choice
    assert again.problem is None and again.status()["fingerprint"] != fingerprint


def test_an_authority_that_cannot_be_read_as_one_is_not_replaced_by_itself(https, tmp_path):
    https.ensure()
    (tmp_path / "https" / "authority.pem").write_text("-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----\n")
    with pytest.raises(HttpsProblem, match="cannot be used"):
        https.ensure()


def test_a_key_whose_certificate_was_never_written_is_made_again(https, tmp_path):
    """The power went between the two files: nobody was ever shown that authority."""
    (tmp_path / "https").mkdir()
    key, _ = authority.make_authority("croom-room", START)
    (tmp_path / "https" / "authority-key.pem").write_bytes(key)
    assert https.ensure() is True
    assert authority.key_matches((tmp_path / "https" / "authority-key.pem").read_bytes(), (tmp_path / "https" / "authority.pem").read_bytes())
    assert (tmp_path / "https" / "authority-key.pem").read_bytes() != key


def test_a_new_authority_from_settings_replaces_both_at_once(https, tmp_path):
    https.ensure()
    https.context()
    before = https.status()["fingerprint"]
    assert https.ensure(new_authority=True) is True
    https.reload()
    assert https.status()["fingerprint"] != before
    assert authority.belongs((tmp_path / "https" / "server.pem").read_bytes(), (tmp_path / "https" / "authority.pem").read_bytes())


@pytest.mark.skipif(os.geteuid() == 0, reason="root writes anywhere")
def test_a_folder_that_cannot_be_written_is_a_problem_in_words_and_nothing_more(tmp_path, names, clock):
    locked = tmp_path / "locked"
    locked.mkdir()
    locked.chmod(0o500)
    try:
        https = RoomHttps(locked / "https", names=names, now=clock)
        with pytest.raises(HttpsProblem, match="cannot be written"):
            https.ensure()
        assert "cannot be written" in https.problem
        assert https.status()["fingerprint"] is None and https.authority_pem() is None
    finally:
        locked.chmod(0o700)


def test_what_the_room_says_of_its_https_holds_no_key(https, tmp_path):
    https.ensure()
    https.context()
    said = repr(https.status()) + (https.authority_pem() or b"").decode()
    assert "PRIVATE KEY" not in said
    for name in ("authority-key.pem", "server-key.pem"):
        body = (tmp_path / "https" / name).read_text()
        assert "PRIVATE KEY" in body and body.splitlines()[1] not in said


def test_the_devices_names_are_its_addresses_its_local_name_and_itself():
    assert room_names(own=lambda: ["192.168.1.20", "10.0.0.5"], hostname="Croom-Room-3.lan") == [
        "192.168.1.20", "10.0.0.5", "croom-room-3.local", "127.0.0.1", "localhost"]
    assert room_names(own=lambda: [], hostname="bad_name") == ["127.0.0.1", "localhost"]   # no .local name from a name that is not one
