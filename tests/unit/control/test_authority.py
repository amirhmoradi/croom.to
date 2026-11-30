"""The room's own certificate authority (spec 2026-11-29 HTTPS on the room's pages, section 3): what it is, what it may sign for, and
that a verifier which is not ours (OpenSSL, through Python's ssl) agrees, in a real handshake."""

import ipaddress
import socket
import ssl
import threading
from datetime import datetime, timedelta, timezone

import pytest
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

from croom.control import authority

NOW = datetime(2026, 11, 29, 12, 0, tzinfo=timezone.utc)
NAMES = ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"]


@pytest.fixture(scope="module")
def made():
    key, cert = authority.make_authority("croom-room", NOW)
    return key, cert


def extension(cert_pem, kind):
    return x509.load_pem_x509_certificate(cert_pem).extensions.get_extension_for_class(kind)


def test_the_authority_is_one_of_ten_years_that_started_yesterday(made):
    about = authority.describe(made[1])
    assert about["from"] == NOW - timedelta(days=1)                       # a table Pi's clock may be behind
    assert about["until"] == NOW + timedelta(days=3650)
    cert = x509.load_pem_x509_certificate(made[1])
    assert cert.subject == cert.issuer
    assert cert.subject.get_attributes_for_oid(NameOID.COMMON_NAME)[0].value == "Croom room authority (croom-room)"
    assert isinstance(cert.public_key(), ec.EllipticCurvePublicKey) and cert.public_key().curve.name == "secp256r1"
    assert isinstance(cert.signature_hash_algorithm, hashes.SHA256)


def test_the_authority_may_sign_one_level_and_only_servers(made):
    basic = extension(made[1], x509.BasicConstraints)
    assert basic.critical and basic.value.ca and basic.value.path_length == 0
    usage = extension(made[1], x509.KeyUsage)
    assert usage.critical and usage.value.key_cert_sign and not usage.value.digital_signature
    assert list(extension(made[1], x509.ExtendedKeyUsage).value) == [ExtendedKeyUsageOID.SERVER_AUTH]


def test_the_authority_says_itself_that_it_signs_for_local_names_only(made):
    constraints = extension(made[1], x509.NameConstraints)
    assert constraints.critical and constraints.value.excluded_subtrees is None
    permitted = constraints.value.permitted_subtrees
    assert [n.value for n in permitted if isinstance(n, x509.DNSName)] == ["local", "localhost"]
    networks = {str(n.value) for n in permitted if isinstance(n, x509.IPAddress)}
    assert networks == {"10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16", "100.64.0.0/10", "127.0.0.0/8",
                        "fc00::/7", "fe80::/10", "::1/128"}


@pytest.mark.parametrize("name", ["192.168.1.20", "10.0.0.5", "172.16.9.9", "172.31.255.254", "169.254.3.4", "100.100.1.2", "127.0.0.1",
                                  "croom-room.local", "a.b.local", "localhost", "fd00::1", "fe80::1", "::1"])
def test_local_names_are_allowed(name):
    assert authority.allowed(name)


@pytest.mark.parametrize("name", ["8.8.8.8", "172.32.0.1", "192.169.0.1", "100.128.0.1", "bank.example", "croom.to", "local.example",
                                  "notlocal", "evil.local.example", "2001:db8::1", "", "a b.local", "*.local", "-x.local"])
def test_every_other_name_is_not(name):
    assert not authority.allowed(name)


def test_a_certificate_names_the_allowed_names_and_leaves_the_others_out(made):
    kept, left_out = authority.split_names(NAMES + ["8.8.8.8", "Croom-Room.local", "", "room.example.com"])
    assert kept == ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"] and left_out == ["8.8.8.8", "room.example.com"]
    key, cert = authority.issue(*made, NAMES + ["8.8.8.8"], NOW)
    assert authority.names_of(cert) == ["192.168.1.20", "croom-room.local", "127.0.0.1", "localhost"]
    alternative = extension(cert, x509.SubjectAlternativeName).value
    assert alternative.get_values_for_type(x509.IPAddress) == [ipaddress.ip_address("192.168.1.20"), ipaddress.ip_address("127.0.0.1")]
    assert alternative.get_values_for_type(x509.DNSName) == ["croom-room.local", "localhost"]


def test_a_certificate_is_a_servers_for_397_days_with_a_key_of_its_own(made):
    key, cert = authority.issue(*made, NAMES, NOW)
    about = authority.describe(cert)
    assert about["from"] == NOW - timedelta(days=1) and about["until"] == NOW + timedelta(days=397)
    assert not extension(cert, x509.BasicConstraints).value.ca
    assert list(extension(cert, x509.ExtendedKeyUsage).value) == [ExtendedKeyUsageOID.SERVER_AUTH]
    assert authority.key_matches(key, cert) and not authority.key_matches(made[0], cert)
    assert authority.belongs(cert, made[1])
    other_key, other = authority.issue(*made, NAMES, NOW)
    assert other_key != key                                               # a new key each time: nothing is pinned to a certificate


def test_a_certificate_never_outlives_its_authority(made):
    late = NOW + timedelta(days=3650 - 100)
    _, cert = authority.issue(*made, NAMES, late)
    assert authority.describe(cert)["until"] == authority.describe(made[1])["until"]


def test_another_rooms_certificate_does_not_belong(made):
    other = authority.make_authority("croom-room", NOW)                  # the same name, another key
    _, cert = authority.issue(*other, NAMES, NOW)
    assert authority.belongs(cert, other[1]) and not authority.belongs(cert, made[1])


def test_no_certificate_without_a_name_or_with_a_key_that_is_not_the_authoritys(made):
    with pytest.raises(authority.AuthorityError, match="no name"):
        authority.issue(*made, ["8.8.8.8"], NOW)
    other_key, _ = authority.make_authority("other", NOW)
    with pytest.raises(authority.AuthorityError, match="not its certificate's"):
        authority.issue(other_key, made[1], NAMES, NOW)


def test_what_is_not_a_key_or_a_certificate_is_said_in_words(made):
    with pytest.raises(authority.AuthorityError, match="not a certificate"):
        authority.describe(b"-----BEGIN CERTIFICATE-----\nnot one\n-----END CERTIFICATE-----\n")
    with pytest.raises(authority.AuthorityError, match="not a private key"):
        authority.load_key(made[1])
    rsa_like = b"not a key at all"
    with pytest.raises(authority.AuthorityError):
        authority.key_matches(rsa_like, made[1])


def test_the_fingerprint_is_the_sha256_of_the_file_a_phone_installs(made):
    import hashlib
    shown = authority.fingerprint(made[1])
    groups = shown.split(" ")
    assert len(groups) == 16 and all(len(g) == 4 for g in groups)
    assert "".join(groups).lower() == hashlib.sha256(authority.der(made[1])).hexdigest()
    assert authority.der(made[1]) == x509.load_pem_x509_certificate(made[1]).public_bytes(serialization.Encoding.DER)


# --- a verifier that is not ours: OpenSSL, in a real handshake


class TlsServer:
    """A TLS server on the loopback that serves one certificate and answers "ok", as a web page, to whoever gets through."""

    def __init__(self, folder, key, cert):
        (folder / "key.pem").write_bytes(key)
        (folder / "cert.pem").write_bytes(cert)
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(str(folder / "cert.pem"), str(folder / "key.pem"))
        self._context = context
        self._socket = socket.create_server(("127.0.0.1", 0))
        self.port = self._socket.getsockname()[1]
        threading.Thread(target=self._serve, daemon=True).start()

    def _serve(self):
        while True:
            try:
                raw, _ = self._socket.accept()
            except OSError:
                return
            threading.Thread(target=self._answer, args=(raw,), daemon=True).start()

    def _answer(self, raw):
        """Answers, then reads until the client has closed. A socket closed with the client's request still unread is reset by
        the kernel, not closed, and a browser that has not yet read the answer then reports the reset instead of the page."""
        try:
            raw.settimeout(5)
            with self._context.wrap_socket(raw, server_side=True) as tls:
                tls.sendall(b"HTTP/1.0 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 2\r\n\r\nok")
                while tls.recv(4096):
                    pass
        except (ssl.SSLError, OSError):
            pass

    def close(self):
        self._socket.close()


def handshake(port, authority_file, name):
    """What a client that trusts only `authority_file` gets from the server when it asks for `name`."""
    context = ssl.create_default_context(cafile=str(authority_file))
    with socket.create_connection(("127.0.0.1", port), timeout=5) as raw, context.wrap_socket(raw, server_hostname=name) as tls:
        answer = b""
        while not answer.endswith(b"ok"):
            more = tls.recv(256)
            if not more:
                break
            answer += more
        return answer[-2:]


def today():
    return datetime.now(timezone.utc)


@pytest.fixture
def room(tmp_path):
    """An authority made at this machine's own time (a handshake checks dates against the real clock), its certificate in
    authority.pem: (its key, its certificate, the file a client trusts)."""
    key, cert = authority.make_authority("croom-room", today())
    (tmp_path / "authority.pem").write_bytes(cert)
    return key, cert, tmp_path / "authority.pem"


def test_openssl_accepts_the_rooms_certificate_for_each_of_its_names_and_no_other(room, tmp_path):
    server = TlsServer(tmp_path, *authority.issue(room[0], room[1], NAMES, today()))
    try:
        for name in NAMES:
            assert handshake(server.port, room[2], name) == b"ok", name
        with pytest.raises(ssl.SSLCertVerificationError, match="not valid for|mismatch"):
            handshake(server.port, room[2], "192.168.1.21")
    finally:
        server.close()


def test_openssl_refuses_a_certificate_of_another_authority(room, tmp_path):
    stranger = authority.make_authority("croom-room", today())
    server = TlsServer(tmp_path, *authority.issue(*stranger, NAMES, today()))
    try:
        with pytest.raises(ssl.SSLCertVerificationError):
            handshake(server.port, room[2], "127.0.0.1")
    finally:
        server.close()


def outside_certificate(authority_key_pem, authority_cert_pem, name):
    """A certificate for a name the authority may not sign for, signed with its key all the same: what someone who copied the key
    would make. authority.issue() refuses to, so it is built here by hand."""
    authority_key = authority.load_key(authority_key_pem)
    issuer = x509.load_pem_x509_certificate(authority_cert_pem)
    key = ec.generate_private_key(ec.SECP256R1())
    cert = (x509.CertificateBuilder()
            .subject_name(x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "a website")]))
            .issuer_name(issuer.subject).public_key(key.public_key()).serial_number(x509.random_serial_number())
            .not_valid_before(today() - timedelta(days=1)).not_valid_after(today() + timedelta(days=30))
            .add_extension(x509.SubjectAlternativeName([x509.DNSName(name), x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]), critical=False)
            .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
            .sign(authority_key, hashes.SHA256()))
    key_pem = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
    return key_pem, cert.public_bytes(serialization.Encoding.PEM)


def test_openssl_refuses_a_certificate_for_an_outside_name_even_from_the_rooms_own_key(room, tmp_path):
    """The name constraints at work: a copied key cannot vouch for a website to a phone that trusts the room. The certificate also
    names 127.0.0.1, which the client asks for, so the only thing wrong with it is the outside name beside it."""
    server = TlsServer(tmp_path, *outside_certificate(room[0], room[1], "bank.example"))
    try:
        with pytest.raises(ssl.SSLCertVerificationError, match="permitted subtree|name constraint"):
            handshake(server.port, room[2], "127.0.0.1")
        with pytest.raises(ssl.SSLCertVerificationError):
            handshake(server.port, room[2], "bank.example")
    finally:
        server.close()
