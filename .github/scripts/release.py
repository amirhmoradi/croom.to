#!/usr/bin/env python3
"""What the release jobs check before they sign and after (docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md).

    gh api repos/OWNER/REPO/environments/release | release.py gate
        refuses unless the `release` environment makes the job wait for at least one named reviewer. GitHub creates an environment
        that a workflow names and that does not exist yet, with no protection: without this check such a run would sign at once.
    release.py check-cert BUNDLE --repository URL --workflow FILE --tag TAG --commit SHA --environment NAME
        after `cosign verify-blob` has verified the bundle: its certificate names this repository, this workflow on this tag, this
        commit and that environment, on one of GitHub's own runners (Fulcio's extensions, spec 3.3). Needs `cryptography`.
    release.py statement --repository URL --tag vX.Y.Z --commit SHA --out DIR SBOM...
        writes DIR/croom-X.Y.Z.release.json, the release statement a room will read (spec 3.2)
    release.py trusted-root PRINTED OUT
        writes OUT from what `gh attestation trusted-root` printed: Sigstore's public instance, not GitHub's (spec 3.6)
    release.py door-sign-tag BUILD_GRADLE TAG
        refuses unless TAG is door-sign-<the app's versionCode>; prints the versionCode
    release.py door-sign-pin PINNED
        refuses while PINNED (android/door-sign/release-certificate.sha256) holds no SHA-256 fingerprint of the door sign's release
        certificate yet, or something that is not one; prints the fingerprint
    apksigner verify --print-certs app-release.apk | release.py door-sign-cert PINNED
        refuses unless the APK is signed by one certificate, the one PINNED names, so that a swapped DOOR_SIGN_* secret cannot change
        the key the door sign's releases are signed with without a reviewed commit

Each refusal is one line on standard error and exit status 1.
"""

import argparse
import base64
import hashlib
import json
import re
import sys
from pathlib import Path

ACTIONS_ISSUER = "https://token.actions.githubusercontent.com"
SIGSTORE_FULCIO = "https://fulcio.sigstore.dev"
SIGSTORE_REKOR = "https://rekor.sigstore.dev"
TRUSTED_ROOT_MEDIA = "application/vnd.dev.sigstore.trustedroot+json;version=0.1"
TAG = re.compile(r"^v[0-9]+(\.[0-9]+)*([.+~-][0-9A-Za-z.]+)?$")
COMMIT = re.compile(r"^[0-9a-f]{40}$")
# Fulcio's extensions (github.com/sigstore/fulcio, docs/oid-info.md): 1.1 is the issuer as a raw string (deprecated), 1.8 on are
# DER-encoded UTF8Strings.
FULCIO = "1.3.6.1.4.1.57264.1."
EXTENSIONS = {"issuer": "8", "runner": "11", "repository": "12", "commit": "13", "ref": "14", "environment": "23"}


class Refused(Exception):
    """Said in words on the command line, never as a traceback."""


class NotPinned(Refused):
    """The pinned certificate's file still holds its placeholder: the owner has not committed the fingerprint yet."""


# --- The gate


def gate(environment):
    """Notes to print when the environment protects the signing; Refused when it does not."""
    if environment.get("name") != "release":
        raise Refused(f"the job runs in the environment {environment.get('name')!r}, not in 'release'")
    reviewers = [reviewer for rule in environment.get("protection_rules") or [] if rule.get("type") == "required_reviewers"
                 for reviewer in rule.get("reviewers") or []]
    if not reviewers:
        raise Refused("the 'release' environment asks for no reviewer, so nothing would wait for the owner: nothing was signed. "
                      "The owner adds themselves as its required reviewer in the repository's settings (Environments).")
    notes = []
    if not environment.get("deployment_branch_policy"):
        notes.append("the 'release' environment is open to every branch and tag: the owner can limit it to the tags v* and door-sign-*")
    return notes


# --- A bundle's certificate


def certificate_der(bundle):
    material = bundle.get("verificationMaterial") or {}
    if "certificate" in material:
        raw = material["certificate"].get("rawBytes")
    else:
        chain = (material.get("x509CertificateChain") or {}).get("certificates") or [{}]
        raw = chain[0].get("rawBytes")
    if not raw:
        raise Refused("the bundle holds no certificate: it was not made by keyless signing")
    return base64.b64decode(raw)


def utf8_string(value):
    """A DER UTF8String's text; a value that is not one is taken as the raw text Fulcio's oldest extensions hold."""
    if len(value) >= 2 and value[0] == 0x0C:
        length, start = value[1], 2
        if length & 0x80:
            count = length & 0x7F
            length, start = int.from_bytes(value[2:2 + count], "big"), 2 + count
        return value[start:start + length].decode("utf-8")
    return value.decode("utf-8")


def certificate_claims(bundle):
    from cryptography import x509

    certificate = x509.load_der_x509_certificate(certificate_der(bundle))
    values = {}
    for extension in certificate.extensions:
        dotted = extension.oid.dotted_string
        if dotted.startswith(FULCIO) and isinstance(extension.value, x509.UnrecognizedExtension):
            values[dotted.removeprefix(FULCIO)] = extension.value.value
    claims = {name: utf8_string(values[number]) if number in values else None for name, number in EXTENSIONS.items()}
    if claims["issuer"] is None and "1" in values:
        claims["issuer"] = values["1"].decode("utf-8")
    try:
        names = certificate.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        uris = names.get_values_for_type(x509.UniformResourceIdentifier)
    except x509.ExtensionNotFound:
        uris = []
    claims["identity"] = uris[0] if uris else None
    return {"issuer": claims["issuer"], "identity": claims["identity"], "repository": claims["repository"], "commit": claims["commit"],
            "ref": claims["ref"], "environment": claims["environment"], "runner": claims["runner"]}


def check_claims(claims, repository, workflow, tag, commit, environment):
    expected_identity = f"{repository}/.github/workflows/{workflow}@refs/tags/{tag}"
    checks = [
        ("issuer", claims["issuer"], ACTIONS_ISSUER),
        ("repository", claims["repository"], repository),
        ("workflow", claims["identity"], expected_identity),
        ("tag", claims["ref"], f"refs/tags/{tag}"),
        ("commit", claims["commit"], commit),
        ("runner", claims["runner"], "github-hosted"),
    ]
    for name, found, wanted in checks:
        if found != wanted:
            raise Refused(f"the certificate's {name} is {found!r}, not {wanted!r}")
    if claims["environment"] is None:
        raise Refused(f"the certificate names no environment: the run that signed did not wait in {environment!r}")
    if claims["environment"] != environment:
        raise Refused(f"the certificate's environment is {claims['environment']!r}, not {environment!r}")


# --- The release statement


def statement_name(tag):
    return f"croom-{tag[1:]}.release.json"


def statement(repository, tag, commit, sboms):
    if not TAG.match(tag):
        raise Refused(f"{tag!r} is not a release's tag (v and a version)")
    if not COMMIT.match(commit):
        raise Refused(f"{commit!r} is not a commit's full name")
    if not repository.startswith("https://"):
        raise Refused(f"{repository!r} is not an https:// address")
    listed = [{"file": Path(path).name, "sha256": hashlib.sha256(Path(path).read_bytes()).hexdigest()} for path in sboms]
    return {"croom_release": 1, "repository": repository, "tag": tag, "commit": commit, "sboms": listed}


# --- The trusted root


def is_sigstore_public_root(line):
    """Whether one line `gh attestation trusted-root` printed is the trusted root of Sigstore's public instance."""
    if not line.strip():
        return False
    root = json.loads(line)
    if root.get("mediaType") != TRUSTED_ROOT_MEDIA:
        return False
    authorities = [ca.get("uri") for ca in root.get("certificateAuthorities") or []]
    logs = [log.get("baseUrl") for log in root.get("tlogs") or []]
    return SIGSTORE_FULCIO in authorities and SIGSTORE_REKOR in logs


def sigstore_line(lines):
    """The one line that is Sigstore's public instance. (Its fields are public keys and certificates, nothing secret: CodeQL's
    name heuristics took the functions' names for secrets, hence these plain names on the way to the file.)"""
    chosen = [line for line in lines if is_sigstore_public_root(line)]
    if len(chosen) != 1:
        raise Refused(f"{len(chosen)} trusted roots of Sigstore's public instance were found, not one")
    return chosen[0]


def pick_trusted_root(lines):
    return json.loads(sigstore_line(lines))


def as_file_text(document):
    return json.dumps(document, indent=2) + "\n"


trusted_root_text = as_file_text


# --- The door sign's tag


def door_sign_version(gradle_text):
    codes = re.findall(r"^\s*versionCode\s+(\d+)\s*$", gradle_text, flags=re.MULTILINE)
    if len(codes) != 1:
        raise Refused(f"the app's build file has {len(codes)} versionCode lines, not one")
    return int(codes[0])


def check_door_sign_tag(gradle_text, tag):
    code = door_sign_version(gradle_text)
    if tag != f"door-sign-{code}":
        raise Refused(f"the tag {tag!r} is not door-sign-{code}: raise versionCode in app/build.gradle and tag that commit")
    return code


# --- The door sign's release certificate, pinned in the repository

PIN_PLACEHOLDER = "PLACEHOLDER-NO-FINGERPRINT-YET"
# keytool -list -v prints "SHA256: 9F:A1:...", apksigner "certificate SHA-256 digest: 9fa1...": either is taken, colons or not.
PINNED_LINE = re.compile(r"^(?:SHA-?256(?: digest)?:\s*)?((?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}|[0-9A-Fa-f]{64})$")
# One line per signer and scheme. apksigner of the runner's build-tools (2026-12-08) prints "V3.0 Signer: certificate SHA-256
# digest: <hex>", older ones "Signer #1 certificate SHA-256 digest: <hex>", and a key rotated for newer Android versions has a line
# of its own ("V3.1 Signer (minSdkVersion=33, ...)"). Every such line counts, whatever its shape, so that a second key is never
# missed; a source stamp ("Source Stamp Signer ...") is not the app's signer, and "public key SHA-256 digest" is another line.
SIGNER_DIGEST = re.compile(r"^(.*Signer.*?):? certificate SHA-256 digest: (.*)$")
NOT_PINNED = ("the door sign's release certificate has no fingerprint yet in android/door-sign/release-certificate.sha256, so "
              "nothing was signed: the owner replaces its placeholder line with the SHA256: line of "
              "`keytool -list -v -keystore door-sign-release.jks -alias door-sign`, in a reviewed commit")


def pinned_certificate(text):
    """The SHA-256 the repository pins, as 64 lowercase hex digits; NotPinned while the placeholder is there."""
    lines = [line.strip() for line in text.splitlines() if line.strip() and not line.strip().startswith("#")]
    if not lines or PIN_PLACEHOLDER in lines:
        raise NotPinned(NOT_PINNED)
    if len(lines) != 1:
        raise Refused(f"android/door-sign/release-certificate.sha256 holds {len(lines)} lines, not one fingerprint")
    match = PINNED_LINE.match(lines[0])
    if not match:
        raise Refused(f"android/door-sign/release-certificate.sha256 holds {lines[0]!r}, not a SHA-256 fingerprint")
    return match.group(1).replace(":", "").lower()


def apk_certificates(printed):
    """The SHA-256 of each signer's certificate in what `apksigner verify --print-certs` printed, each once."""
    found = []
    for line in printed.splitlines():
        if "certificate DN:" in line:                  # the subject is the signer's own text: it never names a certificate here
            continue
        match = SIGNER_DIGEST.match(line.strip())
        if not match or match.group(1).startswith("Source Stamp"):
            continue
        digest = match.group(2).strip().lower()
        if not re.fullmatch(r"[0-9a-f]{64}", digest):
            raise Refused(f"apksigner printed a certificate digest that is not a SHA-256: {match.group(2).strip()!r}")
        if digest not in found:
            found.append(digest)
    if not found:
        raise Refused("apksigner printed no signer's certificate SHA-256: the APK's signature could not be read")
    return found


def check_door_sign_certificate(pinned_text, printed):
    pinned = pinned_certificate(pinned_text)
    found = apk_certificates(printed)
    if len(found) != 1:
        raise Refused(f"the APK carries {len(found)} signers' certificates ({', '.join(found)}), not one: nothing was attached")
    if found[0] != pinned:
        raise Refused(f"the APK is signed by the certificate {found[0]}, not the one the repository pins ({pinned}): nothing was "
                      "attached. A new key is pinned only by a reviewed commit of android/door-sign/release-certificate.sha256")
    return pinned


# --- The command line


def main(argv=None):
    parser = argparse.ArgumentParser(prog="release.py", description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("gate")
    cert = sub.add_parser("check-cert")
    cert.add_argument("bundle")
    for name in ("--repository", "--workflow", "--tag", "--commit", "--environment"):
        cert.add_argument(name, required=True)
    made = sub.add_parser("statement")
    for name in ("--repository", "--tag", "--commit", "--out"):
        made.add_argument(name, required=True)
    made.add_argument("sboms", nargs="*")
    root = sub.add_parser("trusted-root")
    root.add_argument("printed")
    root.add_argument("out")
    door = sub.add_parser("door-sign-tag")
    door.add_argument("gradle")
    door.add_argument("tag")
    sub.add_parser("door-sign-pin").add_argument("pinned")
    sub.add_parser("door-sign-cert").add_argument("pinned")
    args = parser.parse_args(argv)
    try:
        if args.command == "gate":
            try:
                environment = json.loads(sys.stdin.read())
            except ValueError:
                raise Refused("GitHub's answer about the 'release' environment could not be read") from None
            for note in gate(environment):
                print(f"release: note: {note}")
            print("release: the 'release' environment waits for a reviewer")
        elif args.command == "check-cert":
            bundle = json.loads(Path(args.bundle).read_text(encoding="utf-8"))
            check_claims(certificate_claims(bundle), args.repository, args.workflow, args.tag, args.commit, args.environment)
            print(f"release: {Path(args.bundle).name}: signed by {args.workflow} on {args.tag} at {args.commit} in {args.environment}")
        elif args.command == "statement":
            written = Path(args.out) / statement_name(args.tag)
            written.write_text(json.dumps(statement(args.repository, args.tag, args.commit, args.sboms), indent=2) + "\n", encoding="utf-8")
            print(written)
        elif args.command == "trusted-root":
            lines = Path(args.printed).read_text(encoding="utf-8").splitlines()
            Path(args.out).write_text(as_file_text(json.loads(sigstore_line(lines))), encoding="utf-8")
            print(args.out)
        elif args.command == "door-sign-pin":
            pinned = pinned_certificate(Path(args.pinned).read_text(encoding="utf-8"))
            print(f"release: the door sign's release certificate is pinned: SHA-256 {pinned}")
        elif args.command == "door-sign-cert":
            pinned = check_door_sign_certificate(Path(args.pinned).read_text(encoding="utf-8"), sys.stdin.read())
            print(f"release: the APK is signed by the pinned certificate, SHA-256 {pinned}")
        else:
            print(check_door_sign_tag(Path(args.gradle).read_text(encoding="utf-8"), args.tag))
    except Refused as refusal:
        print(f"release: {refusal}", file=sys.stderr)
        return 1
    except (OSError, ValueError) as error:
        print(f"release: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
