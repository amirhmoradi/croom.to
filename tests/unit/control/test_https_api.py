"""HTTPS on the room's pages (spec 2026-11-29): the room page served a second time over TLS with a certificate from the room's own
authority, beside plain HTTP as it was. Every handshake here is a real one, against the running listener.

- a screen that trusts the room's authority gets through, one that does not is refused, and so is one that trusts another room's;
- the address changing under a running room: the next handshake has the new name, with no restart;
- a room on the data of a version without HTTPS, a room whose port is taken, a room whose config turns it off;
- what the room says of its HTTPS, the authority's certificate for a screen to trust, and Settings' two controls behind the PIN.
"""

import asyncio
import json
import socket
import ssl
import warnings
from datetime import datetime, timezone

import aiohttp
import pytest
from cryptography import x509

from croom.control import authority
from croom.control.https import RoomHttps
from croom.control.service import ControlService
from croom.core.config import Config
from croom.settings.pin import PinStore
from tests.unit.control.test_service import StubKeyboard, client_factory, no_room_devices  # noqa: F401  (client_factory is a fixture)

SHOWN = {"url": "http://192.168.1.20:8080/", "name_url": "http://croom-room.local:8080/"}


class Names:
    def __init__(self, *addresses):
        self.addresses = list(addresses)

    def __call__(self):
        return self.addresses + ["croom-room.local", "127.0.0.1", "localhost"]


def room(tmp_path, names=None, https_port=0, pin=None, **config):
    """A room with HTTPS on a port the system chooses, its files under tmp_path as a room's are under its data directory."""
    names = names if names is not None else Names("192.168.1.20")
    settings = {"host": "127.0.0.1", "port": 0, "room_name": "Lab", "settings_file": str(tmp_path / "control-settings.json"),
                "https_port": https_port, "https_dir": str(tmp_path / "https")}
    settings.update(config)
    pins = PinStore(tmp_path / "settings-pin.json")
    if pin:
        pins.set_pin(pin)
    https = RoomHttps(tmp_path / "https", names=names, hostname="croom-room") if https_port is not None else None
    return ControlService(config=settings, pin_store=pins, find_devices=no_room_devices, keyboard=StubKeyboard(), https=https,
                          addresses=lambda port, host: dict(SHOWN))


@pytest.fixture
async def started():
    services = []

    async def start(service):
        await service.start()
        services.append(service)
        return service

    yield start
    for service in services:
        await service.stop()


def trusting(authority_file):
    """A client's TLS settings that trust this authority and no other."""
    return ssl.create_default_context(cafile=str(authority_file))


async def get(port, path, context, host="127.0.0.1", **more):
    async with aiohttp.ClientSession() as session:
        async with session.get(f"https://{host}:{port}{path}", ssl=context, **more) as response:
            return response.status, await response.read()


async def handshake(port, context, name="127.0.0.1"):
    """A new connection to the listener and a real TLS handshake as a screen that asks for the room by `name`: the TLS version and
    the names in the certificate the room handed over. ssl.SSLCertVerificationError when the screen's own check refuses it."""
    reader, writer = await asyncio.wait_for(asyncio.open_connection("127.0.0.1", port, ssl=context, server_hostname=name), 10)
    try:
        tls = writer.get_extra_info("ssl_object")
        cert = x509.load_der_x509_certificate(tls.getpeercert(binary_form=True))
        return tls.version(), [str(n.value) for n in cert.extensions.get_extension_for_class(x509.SubjectAlternativeName).value]
    finally:
        writer.close()


async def served_names(port, context=None):
    """The names in the certificate the listener hands a new connection."""
    return (await handshake(port, context or ssl._create_unverified_context()))[1]


# --- the two listeners


async def test_a_screen_that_trusts_the_rooms_authority_gets_the_room_page_over_https(tmp_path, started):
    service = await started(room(tmp_path))
    assert service.https_bound_port and service.https_bound_port != service.bound_port
    status, body = await get(service.https_bound_port, "/api/status", trusting(tmp_path / "https" / "authority.pem"))
    assert status == 200 and json.loads(body)["room"]["name"] == "Lab"
    for path in ("/", "/sign", "/tv", "/trust", "/static/app.js"):          # the same application, every page of it
        assert (await get(service.https_bound_port, path, trusting(tmp_path / "https" / "authority.pem")))[0] == 200, path


async def test_a_screen_that_does_not_trust_the_authority_is_refused_by_its_own_check(tmp_path, started):
    service = await started(room(tmp_path))
    with pytest.raises(aiohttp.ClientConnectorCertificateError, match="self-signed certificate in certificate chain|unable to get local issuer"):
        await get(service.https_bound_port, "/api/status", ssl.create_default_context())   # the system's authorities, as a new phone has


async def test_a_screen_that_trusts_another_rooms_authority_is_refused(tmp_path, started):
    (tmp_path / "a").mkdir()
    (tmp_path / "b").mkdir()
    ours = await started(room(tmp_path / "a"))
    await started(room(tmp_path / "b"))
    with pytest.raises(aiohttp.ClientConnectorCertificateError):
        await get(ours.https_bound_port, "/api/status", trusting(tmp_path / "b" / "https" / "authority.pem"))


async def test_plain_http_answers_as_it_did_and_does_not_redirect(tmp_path, started):
    service = await started(room(tmp_path))
    async with aiohttp.ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{service.bound_port}/", allow_redirects=False) as response:
            assert response.status == 200 and "Strict-Transport-Security" not in response.headers
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/status") as response:
            assert response.status == 200
    status, _ = await get(service.https_bound_port, "/", trusting(tmp_path / "https" / "authority.pem"), allow_redirects=False)
    assert status == 200


async def test_the_certificate_is_for_the_name_a_screen_asks_by(tmp_path, started):
    service = await started(room(tmp_path))
    context = trusting(tmp_path / "https" / "authority.pem")
    for name in ("192.168.1.20", "croom-room.local", "localhost"):
        assert (await handshake(service.https_bound_port, context, name))[0] in ("TLSv1.2", "TLSv1.3"), name
    with pytest.raises(ssl.SSLCertVerificationError):
        await handshake(service.https_bound_port, context, "192.168.1.99")


async def test_tls_older_than_1_2_is_refused(tmp_path, started):
    service = await started(room(tmp_path))
    old = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    old.check_hostname = False
    old.verify_mode = ssl.CERT_NONE
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", DeprecationWarning)             # Python says these versions are old: that is the point
            old.minimum_version = ssl.TLSVersion.TLSv1
            old.maximum_version = ssl.TLSVersion.TLSv1_1
    except (ValueError, ssl.SSLError):
        pytest.skip("this OpenSSL cannot speak TLS 1.1 at all")
    with pytest.raises((ssl.SSLError, OSError)):
        await handshake(service.https_bound_port, old)


async def test_the_address_changing_gives_the_next_handshake_the_new_name_with_no_restart(tmp_path, started):
    names = Names("192.168.1.20")
    service = await started(room(tmp_path, names=names))
    port = service.https_bound_port
    context = trusting(tmp_path / "https" / "authority.pem")
    assert await served_names(port, context) == ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"]
    names.addresses = ["192.168.1.31"]                                      # DHCP gave the room another address
    await service._look_at_https()                                          # the look the room takes every minute
    assert service.https_bound_port == port                                 # the same listener
    assert await served_names(port, context) == ["192.168.1.31", "croom-room.local", "127.0.0.1", "localhost"]
    await handshake(port, context, "192.168.1.31")                          # and the screen that trusted the authority still does
    with pytest.raises(ssl.SSLCertVerificationError):
        await handshake(port, context, "192.168.1.20")                      # the address the room no longer has is not vouched for


async def test_a_look_that_cannot_make_a_certificate_leaves_the_one_that_is_served(tmp_path, started, caplog):
    names = Names("192.168.1.20")
    service = await started(room(tmp_path, names=names))
    (tmp_path / "https" / "authority-key.pem").unlink()                    # the key is gone: no new certificate can be made
    names.addresses = ["192.168.1.31"]
    await service._look_at_https()
    assert "192.168.1.20" in await served_names(service.https_bound_port)   # still serving
    assert "make a new authority" in caplog.text


async def test_a_room_updated_from_a_version_without_https_gains_it_and_keeps_what_it_had(tmp_path, started):
    """The data directory of a room from before: its settings and its PIN, and no https/ folder."""
    (tmp_path / "control-settings.json").write_text(json.dumps({"screensaver": "quiet", "key_click": False}))
    PinStore(tmp_path / "settings-pin.json").set_pin("2468")
    before = (tmp_path / "settings-pin.json").read_bytes()
    assert not (tmp_path / "https").exists()
    service = await started(room(tmp_path))
    assert (tmp_path / "https" / "authority.pem").is_file() and service.https_bound_port
    async with aiohttp.ClientSession() as session:                          # the screens it had are on plain HTTP, and find it there
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/status") as response:
            status = await response.json()
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/settings/pin") as response:
            assert await response.json() == {"set": True, "locked_minutes": 0, "unlocked": False}
    assert status["settings"]["key_click"] is False and service.screensaver == "quiet"
    assert (tmp_path / "settings-pin.json").read_bytes() == before
    assert json.loads((tmp_path / "control-settings.json").read_text()) == {"screensaver": "quiet", "key_click": False}


async def test_a_restart_serves_the_same_authority(tmp_path, started):
    first = room(tmp_path)
    await first.start()
    fingerprint = first.https.status()["fingerprint"]
    await first.stop()
    assert first.https_bound_port is None
    second = await started(room(tmp_path))
    assert second.https.status()["fingerprint"] == fingerprint
    assert (await get(second.https_bound_port, "/api/status", trusting(tmp_path / "https" / "authority.pem")))[0] == 200


async def test_stopping_the_room_lets_go_of_the_https_port(tmp_path, started):
    """A restart of the room software must find its port free: the listener's socket is closed with the listener."""
    first = room(tmp_path)
    await first.start()
    port = first.https_bound_port
    await first.stop()
    with pytest.raises(OSError):
        await handshake(port, ssl._create_unverified_context())            # nothing listens there any more
    second = await started(room(tmp_path, https_port=port))                 # and the next start takes the very same port
    assert second.https_bound_port == port
    assert (await get(port, "/api/status", trusting(tmp_path / "https" / "authority.pem")))[0] == 200


async def test_a_taken_port_leaves_the_room_on_plain_http_and_is_tried_again(tmp_path, started, caplog):
    blocker = socket.create_server(("127.0.0.1", 0))
    port = blocker.getsockname()[1]
    try:
        service = await started(room(tmp_path, https_port=port))
        assert service.bound_port and service.https_bound_port is None       # the room started, on HTTP
        assert "plain HTTP only" in caplog.text and f"Port {port} cannot be opened" in caplog.text
        async with aiohttp.ClientSession() as session:
            async with session.get(f"http://127.0.0.1:{service.bound_port}/api/https") as response:
                answer = await response.json()
        assert answer["on"] is False and f"Port {port} cannot be opened" in answer["problem"]
    finally:
        blocker.close()
    await service._look_at_https()                                          # the port is free now: the next look opens it
    assert service.https_bound_port == port
    assert (await get(port, "/api/status", trusting(tmp_path / "https" / "authority.pem")))[0] == 200


async def test_a_folder_that_cannot_be_written_leaves_the_room_on_plain_http(tmp_path, started, caplog):
    (tmp_path / "https").write_text("a file where the folder should be")
    service = await started(room(tmp_path))
    assert service.bound_port and service.https_bound_port is None
    assert "plain HTTP only" in caplog.text
    async with aiohttp.ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/status") as response:
            assert response.status == 200


async def test_whatever_goes_wrong_with_https_the_room_starts_and_says_what_it_was(tmp_path, started, caplog):
    """Not only the failures that were thought of: a library that raises something else must not stop the room either."""
    service = room(tmp_path)

    def broken():
        raise RuntimeError("the cryptography library could not make a key")
    service.https.ensure = broken
    await started(service)
    assert service.bound_port and service.https_bound_port is None
    assert "plain HTTP only: HTTPS could not be started: RuntimeError: the cryptography library could not make a key" in caplog.text
    async with aiohttp.ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/https") as response:
            assert "HTTPS could not be started" in (await response.json())["problem"]
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/status") as response:
            assert response.status == 200


async def test_a_room_whose_config_turns_https_off_has_one_listener(tmp_path, started):
    service = await started(room(tmp_path, https_port=None))
    assert service.https is None and service.https_bound_port is None and not (tmp_path / "https").exists()
    async with aiohttp.ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/https") as response:
            answer = await response.json()
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/https/authority.pem") as response:
            assert response.status == 404
    assert answer["on"] is False and "turned off in this room's config" in answer["problem"] and answer["fingerprint"] is None


def test_the_config_gives_the_room_port_8443_in_its_data_directory_and_0_turns_it_off(tmp_path):
    config = Config()
    config.data_dir = str(tmp_path)
    service = ControlService.from_config(config)
    assert service._https_port == 8443 and service.https.folder == tmp_path / "https"
    config.control.https_port = 0
    assert ControlService.from_config(config).https is None


@pytest.mark.parametrize("port", ["8443", -1, 70000, True, 8443.5])
def test_a_port_that_is_not_one_turns_https_off_and_is_said(tmp_path, port, caplog):
    service = room(tmp_path, https_port=port)
    assert service.https is None and "control.https_port must be a port number" in caplog.text


# --- what the room says, and the authority's certificate


async def test_the_room_says_where_its_https_is_and_tells_no_secret(tmp_path, started):
    service = await started(room(tmp_path))
    port = service.https_bound_port
    async with aiohttp.ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/https") as response:
            text = await response.text()
    answer = json.loads(text)
    assert answer["on"] is True and answer["port"] == port and answer["secure"] is False and answer["problem"] is None
    assert answer["urls"] == [f"https://192.168.1.20:{port}/", f"https://croom-room.local:{port}/"]
    assert answer["trust_url"] == "http://192.168.1.20:8080/trust"
    assert answer["names"] == ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"] and answer["left_out"] == []
    assert answer["fingerprint"] == authority.fingerprint((tmp_path / "https" / "authority.pem").read_bytes())
    assert answer["settings_only"] is False
    assert datetime.fromisoformat(answer["authority_until"]) > datetime.fromisoformat(answer["certificate_until"]) > datetime.now(timezone.utc)
    assert "PRIVATE" not in text
    status, body = await get(port, "/api/https", trusting(tmp_path / "https" / "authority.pem"))
    assert json.loads(body)["secure"] is True                                # this very request came over HTTPS


async def test_the_authoritys_certificate_is_offered_on_both_ports_and_its_key_never(tmp_path, started):
    service = await started(room(tmp_path))
    pem = (tmp_path / "https" / "authority.pem").read_bytes()
    async with aiohttp.ClientSession() as session:
        base = f"http://127.0.0.1:{service.bound_port}"
        async with session.get(f"{base}/api/https/authority.crt") as response:
            assert response.status == 200 and response.content_type == "application/x-x509-ca-cert"
            assert response.headers["Content-Disposition"] == 'attachment; filename="croom-room-authority.crt"'
            assert response.headers["X-Content-Type-Options"] == "nosniff"
            assert await response.read() == authority.der(pem)             # the file a phone installs; its SHA-256 is the fingerprint
        async with session.get(f"{base}/api/https/authority.pem") as response:
            assert response.status == 200 and await response.read() == pem
        for name in ("authority-key.pem", "server-key.pem", "server.pem", "authority.key", "..%2Fauthority-key.pem"):
            async with session.get(f"{base}/api/https/{name}") as response:
                assert response.status == 404, name
                assert b"PRIVATE" not in await response.read()
    status, body = await get(service.https_bound_port, "/api/https/authority.pem", ssl._create_unverified_context())
    assert status == 200 and body == pem                                    # a screen that does not trust the room yet can fetch it


async def test_the_tvs_first_run_screen_is_given_the_trust_page_and_the_fingerprint(tmp_path, started):
    service = await started(room(tmp_path))
    async with aiohttp.ClientSession() as session:
        async with session.get(f"http://127.0.0.1:{service.bound_port}/api/setup") as response:
            answer = await response.json()
    assert answer["addresses"]["url"] == "http://192.168.1.20:8080/"       # the address and its QR code stay the HTTP ones
    assert answer["https"] == {"trust_url": "http://192.168.1.20:8080/trust",
                               "fingerprint": authority.fingerprint((tmp_path / "https" / "authority.pem").read_bytes())}


# --- Settings: a new authority, and Settings over HTTPS only


def unlock(token):
    return {"X-Croom-Unlock": token}


async def test_a_new_authority_needs_the_pin_and_is_served_at_once(tmp_path, started):
    service = await started(room(tmp_path, pin="2468"))
    port = service.https_bound_port
    old = (tmp_path / "old-authority.pem")
    old.write_bytes((tmp_path / "https" / "authority.pem").read_bytes())
    async with aiohttp.ClientSession() as session:
        base = f"https://127.0.0.1:{port}"
        async with session.post(f"{base}/api/settings/https/authority", json={}, ssl=trusting(old)) as response:
            assert response.status == 401                                   # not without the PIN
        async with session.post(f"{base}/api/settings/unlock", json={"pin": "2468"}, ssl=trusting(old)) as response:
            token = (await response.json())["token"]
        async with session.post(f"{base}/api/settings/https/authority", data="x", headers=unlock(token), ssl=trusting(old)) as response:
            assert response.status == 415                                   # every POST is JSON
        async with session.post(f"{base}/api/settings/https/authority", json={}, headers=unlock(token), ssl=trusting(old)) as response:
            answer = await response.json()
            assert response.status == 200
    assert answer["on"] is True and answer["fingerprint"] != authority.fingerprint(old.read_bytes())
    assert answer["fingerprint"] == authority.fingerprint((tmp_path / "https" / "authority.pem").read_bytes())
    assert service.https_bound_port == port                                 # the same listener, with no restart
    with pytest.raises(aiohttp.ClientConnectorCertificateError):            # a screen that trusted the old one must trust again
        await get(port, "/api/status", trusting(old))
    assert (await get(port, "/api/status", trusting(tmp_path / "https" / "authority.pem")))[0] == 200


async def test_a_new_authority_brings_https_back_to_a_room_whose_authority_was_lost(tmp_path, started):
    first = room(tmp_path, pin="2468")
    await first.start()
    await first.stop()
    (tmp_path / "https" / "authority-key.pem").unlink()
    (tmp_path / "https" / "server.pem").unlink()
    service = await started(room(tmp_path))
    assert service.https_bound_port is None                                 # the room does not replace an authority by itself
    async with aiohttp.ClientSession() as session:
        base = f"http://127.0.0.1:{service.bound_port}"
        async with session.get(f"{base}/api/https") as response:
            assert "make a new authority" in (await response.json())["problem"]
        async with session.post(f"{base}/api/settings/unlock", json={"pin": "2468"}) as response:
            token = (await response.json())["token"]
        async with session.post(f"{base}/api/settings/https/authority", json={}, headers=unlock(token)) as response:
            answer = await response.json()
    assert answer["on"] is True and answer["problem"] is None and service.https_bound_port
    assert (await get(service.https_bound_port, "/api/status", trusting(tmp_path / "https" / "authority.pem")))[0] == 200


@pytest.fixture
def from_another_machine(monkeypatch):
    """The tests' requests come over the loopback, which the room takes as itself. This makes them another machine's."""
    monkeypatch.setattr(ControlService, "_from_this_machine", staticmethod(lambda request: False))


async def test_settings_over_https_only_is_turned_on_from_https_and_then_refuses_plain_http(tmp_path, started, from_another_machine):
    service = await started(room(tmp_path, pin="2468"))
    port, context = service.https_bound_port, trusting(tmp_path / "https" / "authority.pem")
    plain, secure = f"http://127.0.0.1:{service.bound_port}", f"https://127.0.0.1:{port}"
    async with aiohttp.ClientSession() as session:
        async with session.post(f"{plain}/api/settings/unlock", json={"pin": "2468"}) as response:
            plain_token = (await response.json())["token"]                  # plain HTTP unlocks, until someone says otherwise
        async with session.post(f"{plain}/api/settings/https/only", json={"on": True}, headers=unlock(plain_token)) as response:
            assert response.status == 409 and "from the room's HTTPS address" in (await response.json())["error"]
        async with session.post(f"{secure}/api/settings/https/only", json={"on": "yes"}, headers=unlock(plain_token), ssl=context) as response:
            assert response.status == 400
        async with session.post(f"{secure}/api/settings/https/only", json={"on": True}, headers=unlock(plain_token), ssl=context) as response:
            assert response.status == 200 and (await response.json())["settings_only"] is True
        assert json.loads((tmp_path / "control-settings.json").read_text())["settings_https_only"] is True

        # Plain HTTP from another machine: the pad is told before a digit is typed, and no PIN or token is taken
        where = f"https://127.0.0.1:{port}/"
        async with session.get(f"{plain}/api/settings/pin", headers=unlock(plain_token)) as response:
            assert await response.json() == {"set": True, "locked_minutes": 0, "unlocked": False, "https_only": where}
        for path, body in (("/api/settings/unlock", {"pin": "2468"}), ("/api/settings/pin/set", {"pin": "2468"}),
                           ("/api/settings/pin/change", {"old": "2468", "new": "1357"}), ("/api/settings/https/only", {"on": False}),
                           ("/api/settings/https/authority", {}), ("/api/settings/checks/calendar", {})):
            async with session.post(f"{plain}{path}", json=body, headers=unlock(plain_token)) as response:
                answer = await response.json()
                assert response.status == 403 and answer == {"error": f"Settings is open over HTTPS only in this room: open {where}",
                                                             "https": where}, path
        for path in ("/api/settings/config/room", "/api/settings/logs", "/api/settings/software", "/api/settings/devices"):
            async with session.get(f"{plain}{path}", headers=unlock(plain_token)) as response:
                assert response.status == 403, path
        async with session.post(f"{plain}/api/settings/unlock", json={"pin": "0000"}) as response:
            assert response.status == 403 and "HTTPS only" in (await response.json())["error"]   # not counted as a wrong PIN either
        assert service.pin_store.locked_minutes() == 0

        # The rest of the room page is on both ports, as before
        for path in ("/", "/sign", "/api/status", "/api/settings", "/api/https", "/trust"):
            async with session.get(f"{plain}{path}") as response:
                assert response.status == 200, path

        # Over HTTPS, Settings is as it was; and it is turned off there
        async with session.get(f"{secure}/api/settings/pin", ssl=context) as response:
            assert await response.json() == {"set": True, "locked_minutes": 0, "unlocked": False}
        async with session.post(f"{secure}/api/settings/unlock", json={"pin": "2468"}, ssl=context) as response:
            token = (await response.json())["token"]
        async with session.post(f"{secure}/api/settings/https/only", json={"on": False}, headers=unlock(token), ssl=context) as response:
            assert response.status == 200 and (await response.json())["settings_only"] is False
        async with session.post(f"{plain}/api/settings/unlock", json={"pin": "2468"}) as response:
            assert response.status == 200


async def test_the_choice_is_kept_across_a_restart_and_the_room_device_itself_is_never_refused(tmp_path, started):
    (tmp_path / "control-settings.json").write_text(json.dumps({"settings_https_only": True}))
    service = await started(room(tmp_path, pin="2468"))
    async with aiohttp.ClientSession() as session:                          # from the loopback: the room device itself
        base = f"http://127.0.0.1:{service.bound_port}"
        async with session.get(f"{base}/api/https") as response:
            assert (await response.json())["settings_only"] is True
        async with session.get(f"{base}/api/settings") as response:
            assert "settings_https_only" not in await response.text()       # not one of the page's open settings
        async with session.post(f"{base}/api/settings/unlock", json={"pin": "2468"}) as response:
            assert response.status == 200
            token = (await response.json())["token"]
        async with session.post(f"{base}/api/settings/https/only", json={"on": False}, headers=unlock(token)) as response:
            assert response.status == 200                                   # and it can be turned off there, when HTTPS is lost to a screen


async def test_settings_is_not_shut_behind_an_https_the_room_does_not_have(tmp_path, started, from_another_machine):
    (tmp_path / "control-settings.json").write_text(json.dumps({"settings_https_only": True}))
    (tmp_path / "https").write_text("a file where the folder should be")   # this room cannot have HTTPS
    service = await started(room(tmp_path, pin="2468"))
    assert service.https_bound_port is None
    async with aiohttp.ClientSession() as session:
        base = f"http://127.0.0.1:{service.bound_port}"
        async with session.post(f"{base}/api/settings/unlock", json={"pin": "2468"}) as response:
            assert response.status == 200                                   # plain HTTP is all there is: Settings stays open on it
            token = (await response.json())["token"]
        async with session.post(f"{base}/api/settings/https/only", json={"on": True}, headers=unlock(token)) as response:
            assert response.status == 409 and "has no HTTPS now" in (await response.json())["error"]


async def test_without_https_the_routes_of_before_answer_exactly_as_before(client_factory, tmp_path):  # noqa: F811
    """A room built as every other test builds one (no https_port): nothing of HTTPS is in its answers."""
    service = ControlService(config={"host": "127.0.0.1", "port": 0, "settings_file": str(tmp_path / "control-settings.json")},
                             find_devices=no_room_devices, keyboard=StubKeyboard(), addresses=lambda port, host: dict(SHOWN))
    client = await client_factory(service)
    assert "https" not in await (await client.get("/api/setup")).json()
    assert await (await client.get("/api/settings/pin")).json() == {"set": False, "locked_minutes": 0, "unlocked": False}


# --- Settings › Check › HTTPS, on the running room


async def test_the_rooms_own_check_passes_on_its_own_listener(tmp_path, started):
    service = await started(room(tmp_path, pin="2468"))
    async with aiohttp.ClientSession() as session:
        base = f"http://127.0.0.1:{service.bound_port}"
        async with session.post(f"{base}/api/settings/checks/https", json={}) as response:
            assert response.status == 401                                   # behind the PIN, as every check
        async with session.post(f"{base}/api/settings/unlock", json={"pin": "2468"}) as response:
            token = (await response.json())["token"]
        async with session.post(f"{base}/api/settings/checks/https", json={}, headers=unlock(token)) as response:
            answer = await response.json()
    assert answer["ok"] is True, answer
    assert answer["text"].startswith(f"HTTPS is on, port {service.https_bound_port} (TLSv1.3): the room's certificate checks against its own authority.")
    assert "The certificate names 192.168.1.20, croom-room.local." in answer["text"]
    assert "PRIVATE" not in answer["text"]
