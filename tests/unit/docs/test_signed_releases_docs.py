"""
The documents of signed releases (docs/reference.md "Check a release", android/door-sign/README.md, the door sign manual's three
copies, CONTRIBUTING.md), held to the workflows and scripts they describe, and to what was tried: no release has been signed yet,
and no room checks a signature.
"""

import re
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parents[3]
REFERENCE = (REPO / "docs" / "reference.md").read_text(encoding="utf-8")
SECTION = REFERENCE[REFERENCE.index("\n## Check a release\n"):REFERENCE.index("\n## A PC as the room computer\n")]
WORKFLOWS = REPO / ".github" / "workflows"
DOOR_README = (REPO / "android" / "door-sign" / "README.md").read_text(encoding="utf-8")
MANUAL_MD = (REPO / "docs" / "guides" / "confluence" / "93-door-sign-manual.md").read_text(encoding="utf-8")
MANUAL_HTML = (REPO / "docs" / "guides" / "croom-door-sign-manual" / "index.html").read_text(encoding="utf-8")
SPEC = (REPO / "docs" / "superpowers" / "specs" / "2026-12-08-signed-releases-and-sbom-design.md").read_text(encoding="utf-8")


def flat(text):
    return re.sub(r"\s+", " ", text)


def test_the_reference_says_no_release_is_signed_yet_and_no_room_checks_a_signature():
    text = flat(SECTION)
    assert "**No release has been signed yet**" in text and "**A room does not check signatures yet**" in text
    assert "the first release will be the first try. No room checks a signature." in text
    assert "Commits are not signature-checked: the room trusts what the mirror serves over HTTPS." in flat(REFERENCE)
    assert "which a room does not check yet." in flat(REFERENCE)
    assert "- [Check a release](#check-a-release)" in REFERENCE


def test_each_file_the_reference_names_is_one_a_workflow_writes():
    package, image, door = (WORKFLOWS / "package.yml").read_text(), (WORKFLOWS / "image.yml").read_text(), (WORKFLOWS / "door-sign.yml").read_text()
    for name, workflow in (("croom-$VERSION-room.cdx.json", package), ("croom-dashboard-$VERSION.cdx.json", package),
                           ('croom_${version}_all.cdx.json', package), ('"${image%.img.xz}.cdx.json"', image),
                           ('door-sign-$CODE.cdx.json', door), ("release.py statement", package)):
        assert name in workflow, name
    for name in ("`croom_<version>_all.cdx.json`", "`croom-<version>-room.cdx.json`", "`croom-dashboard-<version>.cdx.json`",
                 "`croom-<version>-for-raspberry-pi-arm64.cdx.json`", "`croom-<version>.release.json`", "`door-sign-<versionCode>.cdx.json`",
                 "`<file>.sigstore.json`"):
        assert name in SECTION, name
    assert "CycloneDX 1.6 (JSON)" in flat(SECTION)


def test_the_command_to_check_a_file_names_the_identity_the_release_job_signs_with():
    script = (REPO / ".github" / "scripts" / "sign_release_files.sh").read_text(encoding="utf-8")
    assert 'IDENTITY="https://github.com/$GH_REPO/.github/workflows/$WORKFLOW@refs/tags/$TAG"' in script
    assert ("--certificate-identity https://github.com/amirhmoradi/croom.to/.github/workflows/package.yml@refs/tags/v2.4.0" in SECTION
            and "--certificate-oidc-issuer https://token.actions.githubusercontent.com" in SECTION)
    assert "`src/croom/admin/sigstore-trusted-root.json`" in SECTION and (REPO / "src/croom/admin/sigstore-trusted-root.json").is_file()
    assert "python3 .github/scripts/release.py check-cert croom_2.4.0_all.deb.sigstore.json" in SECTION
    assert "`door-sign.yml@refs/tags/door-sign-<versionCode>`" in SECTION


def test_the_package_and_image_sections_name_their_signature_and_bill_of_materials():
    package = REFERENCE[REFERENCE.index("## Install from the package"):REFERENCE.index("### What install, upgrade, remove and purge do")]
    image = REFERENCE[REFERENCE.index("## Start from the SD card image"):REFERENCE.index("### Write the card and start the room")]
    assert "`croom_<version>_all.deb.sigstore.json`" in package and "`croom_<version>_all.cdx.json`" in package
    assert "`croom-<version>-for-raspberry-pi-arm64.cdx.json`" in image
    assert "([Check a release](#check-a-release))" in package and "([Check a release](#check-a-release))" in image


def test_the_verification_table_and_the_specs_table_say_what_was_built_and_tried():
    assert ("| Signed releases and their bills of materials | The release jobs and their scripts are tested against a stand-in for cosign"
            in REFERENCE)
    specs = REFERENCE[REFERENCE.index("### Specs and plans"):REFERENCE.index("### What is verified, and what is not")]
    rows = [line for line in specs.splitlines() if line.startswith("| ")]
    assert "docs/superpowers/plans/2026-12-08-signed-releases.md" in rows[-1]                       # the last row of its table
    assert "Nothing has been signed by a real release yet. Phase 3, a room that installs signed versions only, is not built" in rows[-1]


def test_the_door_signs_documents_name_the_secrets_the_release_job_reads():
    job = yaml.safe_load((WORKFLOWS / "door-sign.yml").read_text())["jobs"]["release"]
    step = next(s for s in job["steps"] if s.get("name", "").startswith("Sign the APK"))
    secrets = sorted(step["env"])
    assert secrets == ["DOOR_SIGN_KEYSTORE_BASE64", "DOOR_SIGN_KEYSTORE_PASSWORD", "DOOR_SIGN_KEY_ALIAS", "DOOR_SIGN_KEY_PASSWORD"]
    for document in (DOOR_README, MANUAL_MD, MANUAL_HTML, SPEC):
        for secret in secrets:
            assert secret in document, secret
    assert "### Build a release" in DOOR_README and "`.github/workflows/door-sign.yml`" in DOOR_README
    assert "The release job has not run yet" in flat(DOOR_README)
    for manual in (MANUAL_MD, MANUAL_HTML):
        assert "The release job has not run yet: the first door sign release made this way is its first try." in manual
        assert "Build on your own machine" in manual and "Drafts and pre-releases are ignored." in manual


def test_the_spec_records_the_owners_answers_and_their_steps():
    decided = SPEC[SPEC.index("## 11. Decided by the owner on 2026-12-08"):]
    for needle in ("**Keyless**", "**CycloneDX only**", "**sigstore-python on the room**", "**The dashboard image stays unpublished**",
                   "**Immutable releases**", "### The owner's steps (repository settings, and one commit)", "Enable release immutability",
                   "opens an issue", "### What phase 2 built"):
        assert needle in decided, needle
    assert "## 11. Decisions the owner makes" not in SPEC
    steps = decided[decided.index("### The owner's steps (repository settings, and one commit)"):]
    assert "4. **General › Releases › Enable release immutability.**" in steps and "\n6. " not in steps
    assert "5. **The door sign's certificate, in a reviewed commit** (decision 12)" in steps
    assert '"Allow GitHub Actions to create and approve pull requests" stays off' in steps  # it would let every workflow approve


def test_reference_says_which_key_is_kept_and_where():
    who = flat(REFERENCE[REFERENCE.index("**Who signs.**"):])[:1500]
    assert "No key is kept anywhere" not in REFERENCE
    assert "No key signs the Sigstore signatures" in who
    assert "the door sign's Android key, kept in the `release` environment's secrets" in who
    assert "refreshed by a weekly workflow that proposes a new one in an issue" in who


PIN_COMMAND = "keytool -list -v -keystore door-sign-release.jks -alias door-sign | grep 'SHA256:'"


def test_the_documents_give_the_owners_one_command_to_pin_the_door_signs_certificate():
    pinned = (REPO / "android" / "door-sign" / "release-certificate.sha256").read_text(encoding="utf-8")
    release = (REPO / ".github" / "scripts" / "release.py").read_text(encoding="utf-8")
    assert 'PIN_PLACEHOLDER = "PLACEHOLDER-NO-FINGERPRINT-YET"' in release
    door = (WORKFLOWS / "door-sign.yml").read_text(encoding="utf-8")
    assert "release.py door-sign-pin android/door-sign/release-certificate.sha256" in door
    assert "release.py door-sign-cert android/door-sign/release-certificate.sha256" in door
    decided = SPEC[SPEC.index("## 11. Decided by the owner on 2026-12-08"):]
    for document in (pinned, SECTION, DOOR_README, MANUAL_MD, MANUAL_HTML.replace("&#39;", "'"), decided):
        assert PIN_COMMAND in document
    for document in (SECTION, DOOR_README, decided):
        assert "`PLACEHOLDER-NO-FINGERPRINT-YET`" in document
    text = flat(SECTION)
    assert "**The door sign's certificate is pinned.**" in text and "`android/door-sign/release-certificate.sha256`" in text
    # What is said while the placeholder is there: the owner's pinning commit changes this sentence with the file.
    if "PLACEHOLDER-NO-FINGERPRINT-YET" in pinned.splitlines():
        assert "**The file holds a placeholder until the owner commits the fingerprint**, so no door sign release can be made yet." in text
    else:
        assert "placeholder until" not in text
        assert "**The owner committed the fingerprint on 2026-12-09**, before the first `door-sign-*` tag; no door sign release has been made with it yet." in text
    for manual in (MANUAL_MD, MANUAL_HTML):
        assert "refuses unless the APK's certificate is the one" in flat(manual) and "release-certificate.sha256" in manual
