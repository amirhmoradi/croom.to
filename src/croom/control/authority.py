"""
The room's own certificate authority (spec 2026-11-29 HTTPS on the room's pages, section 3): the cryptography and nothing else.

A room makes one authority, and the authority signs the certificate the room's HTTPS listener serves. No file, clock or network is
touched here: everything is PEM bytes in and out, and `now` is handed in.

The authority may only sign for local names. Its certificate says so itself, in critical name constraints: `.local` names,
`localhost`, and the private, link-local, shared and loopback address ranges. A person installs this authority on a phone or a laptop
so that the browser knows the room; a verifier that honours the constraints then refuses a certificate for any other website from it,
so a copied key is good for local names only. `allowed()` is the same rule, asked before a name is put in a certificate: a name
outside the constraints would make every verifier refuse the whole certificate.
"""

import hashlib
import ipaddress
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Iterable, List, Tuple

from cryptography import x509
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

AUTHORITY_DAYS = 3650          # ten years: longer than a room's devices live; nothing renews it (Settings makes a new one)
CERTIFICATE_DAYS = 397         # inside every browser's limit for a server's certificate
BACKDATED = timedelta(days=1)  # both start a day ago: a table Pi's clock can be behind until the network sets it
ORGANIZATION = "Croom"

# What the authority may sign for, and so what a room's certificate may name
PERMITTED_DNS = ("local", "localhost")
PERMITTED_NETWORKS = tuple(ipaddress.ip_network(n) for n in (
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",     # private (RFC 1918)
    "169.254.0.0/16",                                     # link-local: what an interface gives itself
    "100.64.0.0/10",                                      # shared address space (RFC 6598): carrier NAT and overlay networks
    "127.0.0.0/8",                                        # the loopback
    "fc00::/7", "fe80::/10", "::1/128",                   # the same for IPv6: unique local, link-local, the loopback
))
DNS_NAME = re.compile(r"^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$")


class AuthorityError(Exception):
    """An authority or a certificate that cannot be read, or that is not what it should be, in words."""


def _address(name: str):
    try:
        return ipaddress.ip_address(name)
    except ValueError:
        return None


def allowed(name: str) -> bool:
    """Whether the authority may sign for `name`: an address in one of the permitted ranges, `localhost`, or a `.local` name."""
    address = _address(name)
    if address is not None:
        return any(address.version == network.version and address in network for network in PERMITTED_NETWORKS)
    name = name.lower()
    if not DNS_NAME.match(name):
        return False
    return any(name == root or name.endswith("." + root) for root in PERMITTED_DNS)


def _new_key() -> ec.EllipticCurvePrivateKey:
    return ec.generate_private_key(ec.SECP256R1())


def _key_pem(key: ec.EllipticCurvePrivateKey) -> bytes:
    return key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())


def _cert_pem(cert: x509.Certificate) -> bytes:
    return cert.public_bytes(serialization.Encoding.PEM)


def _utc(now: datetime) -> datetime:
    return (now if now.tzinfo else now.replace(tzinfo=timezone.utc)).astimezone(timezone.utc).replace(microsecond=0)


def load_cert(pem: bytes) -> x509.Certificate:
    try:
        return x509.load_pem_x509_certificate(pem)
    except (ValueError, TypeError) as e:
        raise AuthorityError(f"not a certificate: {e}") from e


def load_key(pem: bytes) -> ec.EllipticCurvePrivateKey:
    try:
        key = serialization.load_pem_private_key(pem, password=None)
    except (ValueError, TypeError) as e:
        raise AuthorityError(f"not a private key: {e}") from e
    if not isinstance(key, ec.EllipticCurvePrivateKey):
        raise AuthorityError("not an elliptic-curve private key")
    return key


def _public_bytes(key: Any) -> bytes:
    return key.public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)


def key_matches(key_pem: bytes, cert_pem: bytes) -> bool:
    """Whether the private key is the certificate's own."""
    return _public_bytes(load_key(key_pem).public_key()) == _public_bytes(load_cert(cert_pem).public_key())


def make_authority(hostname: str, now: datetime) -> Tuple[bytes, bytes]:
    """A new authority: (its private key, its certificate), both PEM. `hostname` only names it, so that a person who looks at the
    certificates a phone trusts can tell which room this one is."""
    now = _utc(now)
    key = _new_key()
    label = re.sub(r"[^A-Za-z0-9-]", "", hostname.split(".")[0])[:40] or "room"
    name = x509.Name([
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, ORGANIZATION),
        x509.NameAttribute(NameOID.COMMON_NAME, f"Croom room authority ({label})"),
    ])
    permitted = [x509.DNSName(root) for root in PERMITTED_DNS] + [x509.IPAddress(network) for network in PERMITTED_NETWORKS]
    cert = (
        x509.CertificateBuilder()
        .subject_name(name).issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - BACKDATED)
        .not_valid_after(now + timedelta(days=AUTHORITY_DAYS))
        .add_extension(x509.BasicConstraints(ca=True, path_length=0), critical=True)
        .add_extension(x509.KeyUsage(digital_signature=False, content_commitment=False, key_encipherment=False, data_encipherment=False,
                                     key_agreement=False, key_cert_sign=True, crl_sign=True, encipher_only=False, decipher_only=False),
                       critical=True)
        .add_extension(x509.NameConstraints(permitted_subtrees=permitted, excluded_subtrees=None), critical=True)
        # Only for servers' certificates: the verifiers that read this on an authority refuse it for anything else (code, mail)
        .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
        .add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), critical=False)
        .sign(key, hashes.SHA256())
    )
    return _key_pem(key), _cert_pem(cert)


def split_names(names: Iterable[str]) -> Tuple[List[str], List[str]]:
    """(the names a certificate may carry, the ones left out because the authority may not sign for them), each once, in order."""
    kept: List[str] = []
    left_out: List[str] = []
    for name in names:
        name = str(name).strip().lower()
        if not name or name in kept or name in left_out:
            continue
        (kept if allowed(name) else left_out).append(name)
    return kept, left_out


def issue(authority_key_pem: bytes, authority_cert_pem: bytes, names: Iterable[str], now: datetime) -> Tuple[bytes, bytes]:
    """A new certificate from the authority for the allowed names among `names`: (its private key, the certificate), both PEM, with a
    key of its own. AuthorityError when no name is left to put in it, or the authority's key is not its certificate's."""
    now = _utc(now)
    kept, _ = split_names(names)
    if not kept:
        raise AuthorityError("no name to make a certificate for")
    if not key_matches(authority_key_pem, authority_cert_pem):
        raise AuthorityError("the authority's key is not its certificate's")
    authority_key, authority = load_key(authority_key_pem), load_cert(authority_cert_pem)
    key = _new_key()
    alternative = [x509.IPAddress(_address(name)) if _address(name) is not None else x509.DNSName(name) for name in kept]
    cert = (
        x509.CertificateBuilder()
        # Words, not a host name: the names are in the alternative names, where every verifier reads them
        .subject_name(x509.Name([x509.NameAttribute(NameOID.ORGANIZATION_NAME, ORGANIZATION),
                                 x509.NameAttribute(NameOID.COMMON_NAME, "Croom room pages")]))
        .issuer_name(authority.subject)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - BACKDATED)
        .not_valid_after(min(now + timedelta(days=CERTIFICATE_DAYS), _until(authority)))
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
        .add_extension(x509.KeyUsage(digital_signature=True, content_commitment=False, key_encipherment=False, data_encipherment=False,
                                     key_agreement=False, key_cert_sign=False, crl_sign=False, encipher_only=False, decipher_only=False),
                       critical=True)
        .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
        .add_extension(x509.SubjectAlternativeName(alternative), critical=False)
        .add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), critical=False)
        .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(authority.public_key()), critical=False)
        .sign(authority_key, hashes.SHA256())
    )
    return _key_pem(key), _cert_pem(cert)


def _from(cert: x509.Certificate) -> datetime:
    moment = getattr(cert, "not_valid_before_utc", None)   # cryptography 42 and later
    return moment if moment is not None else cert.not_valid_before.replace(tzinfo=timezone.utc)


def _until(cert: x509.Certificate) -> datetime:
    moment = getattr(cert, "not_valid_after_utc", None)
    return moment if moment is not None else cert.not_valid_after.replace(tzinfo=timezone.utc)


def names_of(cert_pem: bytes) -> List[str]:
    """The names a certificate is for (its alternative names: host names and addresses), as text."""
    try:
        alternative = load_cert(cert_pem).extensions.get_extension_for_class(x509.SubjectAlternativeName).value
    except x509.ExtensionNotFound:
        return []
    return [str(name.value) for name in alternative if isinstance(name, (x509.DNSName, x509.IPAddress))]


def describe(cert_pem: bytes) -> Dict[str, Any]:
    """{"names", "from", "until" (datetimes, UTC), "fingerprint"} of a certificate."""
    cert = load_cert(cert_pem)
    return {"names": names_of(cert_pem), "from": _from(cert), "until": _until(cert), "fingerprint": fingerprint(cert_pem)}


def belongs(cert_pem: bytes, authority_cert_pem: bytes) -> bool:
    """Whether the certificate was signed by this authority (its name and its key)."""
    cert, authority = load_cert(cert_pem), load_cert(authority_cert_pem)
    if cert.issuer != authority.subject:
        return False
    try:
        authority.public_key().verify(cert.signature, cert.tbs_certificate_bytes, ec.ECDSA(cert.signature_hash_algorithm))
    except (InvalidSignature, TypeError, ValueError, AttributeError):
        return False
    return True


def der(cert_pem: bytes) -> bytes:
    """The certificate as the file a phone installs (DER)."""
    return load_cert(cert_pem).public_bytes(serialization.Encoding.DER)


def fingerprint(cert_pem: bytes) -> str:
    """The SHA-256 of the certificate, as 16 groups of four: what a phone or a browser shows for an installed certificate (there
    with a colon between every two digits), and what `sha256sum` gives for the `.crt` file."""
    digest = hashlib.sha256(der(cert_pem)).hexdigest().upper()
    return " ".join(digest[i:i + 4] for i in range(0, len(digest), 4))
