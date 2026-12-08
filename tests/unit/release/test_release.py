"""
.github/scripts/release.py: what the release jobs check before they sign and after (spec 2026-12-08 signed releases, sections 3 and 11).

What the owner cares about: that no signature is made unless the `release` environment makes the job wait for a reviewer (GitHub
creates an environment a workflow names, unprotected, when it does not exist yet); that a bundle's certificate names this repository,
this workflow, this tag, this commit and that environment, on a runner of GitHub's, or the file is not attached; that the release
statement a room will read names the tag and the commit and the SHA-256 of each bill of materials; that the trusted root a room
carries is Sigstore's own, written byte for byte as the weekly refresh writes it; and that a door sign tag is the app's versionCode.

The certificates are real ones, issued by Sigstore's Fulcio to GitHub Actions runs of other public projects and published with
their packages on PyPI (python-tuf v7.0.1, in an environment `release`; sigstore-python v4.6.0, in none), and one Fulcio issued to a
Google account (cosign v3.1.6's release). A certificate made here stands in for the cases no real one shows (a self-hosted runner).
cosign's own verification of the signature and the chain is not run here: the release job runs it before this check.
"""

import base64
import datetime
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import pytest
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID

from tests.unit.release.scripts import FIXTURES, REPO, release

TUF = {"repository": "https://github.com/theupdateframework/python-tuf", "workflow": "cd.yml", "tag": "v7.0.1",
       "commit": "49eb1da48c58cf0cbb0f2e490f7ad39fbd8c1f15", "environment": "release"}
TRUSTED_ROOT = REPO / "src" / "croom" / "admin" / "sigstore-trusted-root.json"
SCRIPT = REPO / ".github" / "scripts" / "release.py"


def der(name):
    return x509.load_pem_x509_certificate((FIXTURES / name).read_bytes()).public_bytes(serialization.Encoding.DER)


def bundle(certificate_der, media="v0.3"):
    raw = base64.b64encode(certificate_der).decode()
    if media == "v0.3":
        material = {"certificate": {"rawBytes": raw}}
    else:
        material = {"x509CertificateChain": {"certificates": [{"rawBytes": raw}]}}
    return {"mediaType": f"application/vnd.dev.sigstore.bundle.{media}+json", "verificationMaterial": material,
            "messageSignature": {"messageDigest": {"algorithm": "SHA2_256", "digest": ""}, "signature": ""}}


def utf8_der(text):
    data = text.encode()
    assert len(data) < 128
    return bytes([0x0C, len(data)]) + data


def made_certificate(san, **extensions):
    """A certificate shaped as Fulcio's for an Actions run: the SAN, and extensions by their last OID number, DER-encoded as Fulcio
    encodes the ones from 1.8 on."""
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.ORGANIZATION_NAME, "sigstore.dev")])
    now = datetime.datetime.now(datetime.UTC)
    builder = (x509.CertificateBuilder().subject_name(x509.Name([])).issuer_name(name).public_key(key.public_key())
               .serial_number(x509.random_serial_number()).not_valid_before(now).not_valid_after(now + datetime.timedelta(minutes=10))
               .add_extension(x509.SubjectAlternativeName([x509.UniformResourceIdentifier(san)]), critical=True))
    for number, value in extensions.items():
        oid = x509.ObjectIdentifier(f"1.3.6.1.4.1.57264.1.{number.removeprefix('oid')}")
        builder = builder.add_extension(x509.UnrecognizedExtension(oid, utf8_der(value)), critical=False)
    return builder.sign(key, hashes.SHA256()).public_bytes(serialization.Encoding.DER)


def croom_certificate(**changes):
    claims = {"oid8": "https://token.actions.githubusercontent.com", "oid11": "github-hosted",
              "oid12": "https://github.com/amirhmoradi/croom.to", "oid13": "a" * 40, "oid14": "refs/tags/v2.4.0", "oid23": "release"}
    claims.update(changes)
    san = claims.pop("san", "https://github.com/amirhmoradi/croom.to/.github/workflows/package.yml@refs/tags/v2.4.0")
    return made_certificate(san, **{k: v for k, v in claims.items() if v is not None})


CROOM = {"repository": "https://github.com/amirhmoradi/croom.to", "workflow": "package.yml", "tag": "v2.4.0", "commit": "a" * 40,
         "environment": "release"}


# --- The certificate of a bundle


def test_the_claims_of_a_real_certificate_of_an_actions_run_in_an_environment_are_read():
    claims = release.certificate_claims(bundle(der("python-tuf-v7.0.1.pem")))
    assert claims == {"issuer": "https://token.actions.githubusercontent.com",
                      "identity": "https://github.com/theupdateframework/python-tuf/.github/workflows/cd.yml@refs/tags/v7.0.1",
                      "repository": "https://github.com/theupdateframework/python-tuf", "commit": TUF["commit"],
                      "ref": "refs/tags/v7.0.1", "environment": "release", "runner": "github-hosted"}


def test_a_bundle_of_an_older_format_gives_its_certificate_from_its_chain():
    assert release.certificate_claims(bundle(der("python-tuf-v7.0.1.pem"), media="v0.1"))["environment"] == "release"


def test_a_real_certificate_that_names_the_run_it_was_issued_to_passes():
    release.check_claims(release.certificate_claims(bundle(der("python-tuf-v7.0.1.pem"))), **TUF)


@pytest.mark.parametrize(("change", "words"), [
    ({"repository": "https://github.com/amirhmoradi/croom.to"}, "repository"),
    ({"workflow": "release.yml"}, "workflow"),
    ({"tag": "v7.0.2"}, "tag"),
    ({"commit": "0" * 40}, "commit"),
    ({"environment": "production"}, "environment"),
])
def test_a_certificate_of_another_run_is_refused_in_words_naming_what_differs(change, words):
    with pytest.raises(release.Refused, match=words):
        release.check_claims(release.certificate_claims(bundle(der("python-tuf-v7.0.1.pem"))), **{**TUF, **change})


def test_a_real_certificate_of_a_run_in_no_environment_is_refused():
    claims = release.certificate_claims(bundle(der("sigstore-python-v4.6.0.pem")))
    assert claims["environment"] is None and claims["commit"] == "c2e3f93e0cbc27afdc2a52ed002e16a164c03c48"
    with pytest.raises(release.Refused, match="no environment"):
        release.check_claims(claims, repository="https://github.com/sigstore/sigstore-python", workflow="release.yml", tag="v4.6.0",
                             commit="c2e3f93e0cbc27afdc2a52ed002e16a164c03c48", environment="release")


def test_a_real_certificate_issued_to_a_person_or_an_account_and_not_to_an_actions_run_is_refused():
    claims = release.certificate_claims(bundle(der("cosign-v3.1.6-google.pem")))
    assert claims["issuer"] == "https://accounts.google.com" and claims["identity"] is None
    with pytest.raises(release.Refused, match="issuer"):
        release.check_claims(claims, **CROOM)


def test_croom_s_own_run_shape_passes_and_a_self_hosted_runner_is_refused():
    release.check_claims(release.certificate_claims(bundle(croom_certificate())), **CROOM)
    with pytest.raises(release.Refused, match="runner"):
        release.check_claims(release.certificate_claims(bundle(croom_certificate(oid11="self-hosted"))), **CROOM)


def test_a_certificate_without_the_commit_is_refused():
    with pytest.raises(release.Refused, match="commit"):
        release.check_claims(release.certificate_claims(bundle(croom_certificate(oid13=None))), **CROOM)


def test_a_tag_of_the_same_name_on_a_branch_ref_is_refused():
    certificate = croom_certificate(oid14="refs/heads/v2.4.0",
                                    san="https://github.com/amirhmoradi/croom.to/.github/workflows/package.yml@refs/heads/v2.4.0")
    with pytest.raises(release.Refused, match="workflow|tag"):
        release.check_claims(release.certificate_claims(bundle(certificate)), **CROOM)


def test_a_bundle_with_no_certificate_is_refused():
    with pytest.raises(release.Refused, match="no certificate"):
        release.certificate_claims({"mediaType": "application/vnd.dev.sigstore.bundle.v0.3+json",
                                    "verificationMaterial": {"publicKey": {"hint": "a key"}}})


# --- The gate: no signature without the owner's approval

PROTECTED = {"name": "release", "protection_rules": [
    {"id": 1, "type": "required_reviewers", "prevent_self_review": False,
     "reviewers": [{"type": "User", "reviewer": {"login": "the-owner", "id": 1}}]},
    {"id": 2, "type": "branch_policy"}],
    "deployment_branch_policy": {"protected_branches": False, "custom_branch_policies": True}}


def test_an_environment_that_waits_for_a_reviewer_lets_the_job_sign():
    assert release.gate(PROTECTED) == []


def test_an_environment_that_github_made_by_itself_with_no_protection_is_refused():
    with pytest.raises(release.Refused, match="no reviewer"):
        release.gate({"name": "release", "protection_rules": [], "deployment_branch_policy": None})


@pytest.mark.parametrize("rules", [
    [{"type": "required_reviewers", "reviewers": []}],
    [{"type": "wait_timer", "wait_timer": 30}],
    [{"type": "branch_policy"}],
])
def test_an_environment_without_a_named_reviewer_is_refused(rules):
    with pytest.raises(release.Refused, match="no reviewer"):
        release.gate({"name": "release", "protection_rules": rules, "deployment_branch_policy": {"custom_branch_policies": True}})


def test_another_environment_is_refused():
    with pytest.raises(release.Refused, match="release"):
        release.gate({**PROTECTED, "name": "production"})


def test_an_environment_open_to_every_branch_signs_but_says_so():
    notes = release.gate({**PROTECTED, "deployment_branch_policy": None})
    assert notes and "every branch and tag" in notes[0]


# --- The release statement


def test_the_release_statement_names_the_repository_the_tag_the_commit_and_each_bill_of_materials(tmp_path):
    room = tmp_path / "croom-2.4.0-room.cdx.json"
    room.write_text('{"bomFormat": "CycloneDX"}')
    statement = release.statement("https://github.com/amirhmoradi/croom.to", "v2.4.0", "b" * 40, [room])
    assert statement == {"croom_release": 1, "repository": "https://github.com/amirhmoradi/croom.to", "tag": "v2.4.0", "commit": "b" * 40,
                         "sboms": [{"file": "croom-2.4.0-room.cdx.json", "sha256": hashlib.sha256(room.read_bytes()).hexdigest()}]}
    assert release.statement_name("v2.4.0") == "croom-2.4.0.release.json"


@pytest.mark.parametrize(("tag", "commit"), [
    ("2.4.0", "b" * 40), ("v2.4.0; rm -rf /", "b" * 40), ("main", "b" * 40), ("v2.4.0", "b" * 39), ("v2.4.0", "B" * 40),
])
def test_a_tag_that_is_not_a_version_or_a_commit_that_is_not_a_full_name_is_refused(tag, commit):
    with pytest.raises(release.Refused):
        release.statement("https://github.com/amirhmoradi/croom.to", tag, commit, [])


def test_the_command_line_writes_the_statement_beside_the_files(tmp_path):
    room = tmp_path / "croom-2.4.0-room.cdx.json"
    room.write_text("{}")
    result = subprocess.run([sys.executable, str(SCRIPT), "statement", "--repository", "https://github.com/amirhmoradi/croom.to", "--tag", "v2.4.0",
                             "--commit", "c" * 40, "--out", str(tmp_path), str(room)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    written = tmp_path / "croom-2.4.0.release.json"
    assert result.stdout.strip() == str(written) and json.loads(written.read_text())["commit"] == "c" * 40


# --- The trusted root a room carries


def roots_line(fulcio, rekor):
    return json.dumps({"mediaType": "application/vnd.dev.sigstore.trustedroot+json;version=0.1",
                       "tlogs": [{"baseUrl": rekor}], "certificateAuthorities": [{"uri": fulcio}], "ctlogs": []})


def test_sigstore_s_own_trusted_root_is_chosen_among_the_ones_gh_prints():
    lines = [roots_line("https://fulcio.sigstore.dev", "https://rekor.sigstore.dev"), roots_line("fulcio.githubapp.com", "")]
    assert release.pick_trusted_root(lines)["certificateAuthorities"] == [{"uri": "https://fulcio.sigstore.dev"}]


@pytest.mark.parametrize("lines", [
    [roots_line("fulcio.githubapp.com", "")],
    [roots_line("https://fulcio.sigstore.dev", "https://rekor.sigstore.dev")] * 2,
    [json.dumps({"mediaType": "something else", "certificateAuthorities": [{"uri": "https://fulcio.sigstore.dev"}],
                 "tlogs": [{"baseUrl": "https://rekor.sigstore.dev"}]})],
])
def test_no_trusted_root_or_two_of_them_or_another_kind_of_file_is_refused(lines):
    with pytest.raises(release.Refused):
        release.pick_trusted_root(lines)


def test_the_trusted_root_in_the_package_is_sigstore_s_public_instance():
    root = json.loads(TRUSTED_ROOT.read_text())
    assert root["mediaType"] == "application/vnd.dev.sigstore.trustedroot+json;version=0.1"
    assert "https://fulcio.sigstore.dev" in [ca["uri"] for ca in root["certificateAuthorities"]]
    assert "https://rekor.sigstore.dev" in [log["baseUrl"] for log in root["tlogs"]]
    assert root["ctlogs"] and root["timestampAuthorities"]
    for ca in root["certificateAuthorities"]:                       # every certificate in it is one
        for certificate in ca["certChain"]["certificates"]:
            x509.load_der_x509_certificate(base64.b64decode(certificate["rawBytes"]))


def test_the_trusted_root_is_written_as_the_weekly_refresh_writes_it():
    text = TRUSTED_ROOT.read_text()
    assert release.trusted_root_text(release.pick_trusted_root([json.dumps(json.loads(text))])) == text


def test_the_command_line_writes_the_trusted_root_from_what_gh_printed(tmp_path):
    printed = tmp_path / "roots.jsonl"
    printed.write_text(json.dumps(json.loads(TRUSTED_ROOT.read_text())) + "\n" + roots_line("fulcio.githubapp.com", "") + "\n")
    out = tmp_path / "sigstore-trusted-root.json"
    result = subprocess.run([sys.executable, str(SCRIPT), "trusted-root", str(printed), str(out)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    assert out.read_text() == TRUSTED_ROOT.read_text()


# --- The door sign's tag


def test_a_door_sign_tag_is_the_apps_version_code():
    gradle = (REPO / "android" / "door-sign" / "app" / "build.gradle").read_text()
    code = release.door_sign_version(gradle)
    assert release.check_door_sign_tag(gradle, f"door-sign-{code}") == code
    for tag in (f"door-sign-{code + 1}", f"door-sign-{code}x", f"v{code}", "door-sign-"):
        with pytest.raises(release.Refused):
            release.check_door_sign_tag(gradle, tag)


def test_a_build_file_without_one_version_code_is_refused():
    with pytest.raises(release.Refused):
        release.door_sign_version("android { defaultConfig { versionName \"5.0\" } }")


# --- The command line, as the release jobs run it


def test_the_gate_reads_the_environment_from_githubs_answer_and_refuses_in_words():
    result = subprocess.run([sys.executable, str(SCRIPT), "gate"], input=json.dumps({"name": "release", "protection_rules": []}),
                            capture_output=True, text=True)
    assert result.returncode == 1 and "release:" in result.stderr and "no reviewer" in result.stderr
    assert "Traceback" not in result.stderr
    result = subprocess.run([sys.executable, str(SCRIPT), "gate"], input=json.dumps(PROTECTED), capture_output=True, text=True)
    assert result.returncode == 0, result.stderr


def test_the_check_of_a_bundle_runs_from_its_file(tmp_path):
    path = tmp_path / "croom_2.4.0_all.deb.sigstore.json"
    path.write_text(json.dumps(bundle(croom_certificate())))
    arguments = ["--repository", CROOM["repository"], "--workflow", "package.yml", "--tag", "v2.4.0", "--commit", "a" * 40,
                 "--environment", "release"]
    result = subprocess.run([sys.executable, str(SCRIPT), "check-cert", str(path), *arguments], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    path.write_text(json.dumps(bundle(croom_certificate(oid23="production"))))
    result = subprocess.run([sys.executable, str(SCRIPT), "check-cert", str(path), *arguments], capture_output=True, text=True)
    assert result.returncode == 1 and "environment" in result.stderr
