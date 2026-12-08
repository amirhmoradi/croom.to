# Signed releases and a bill of materials, phase 2: implementation plan

**Goal:** every release file signed keyless by the workflow that built it, in the `release` environment that waits for the
owner, each signature verified before anything is attached, and a CycloneDX bill of materials for each release file. CI only:
no room code.

**Spec:** `docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md` (sections 8 and 11; decided by the owner on
2026-12-08).

**Architecture:** two standard-library scripts the workflows call, `.github/scripts/sbom.py` (the CycloneDX files) and
`.github/scripts/release.py` (the gate, the certificate check, the release statement, the trusted root, the door sign's tag), and
one shell script, `.github/scripts/sign_release_files.sh`, that each release job runs to sign and verify. The trusted root a room
will verify with is a file of the package, `src/croom/admin/sigstore-trusted-root.json`, refreshed by a weekly workflow that pushes a branch and opens an issue.

## Global constraints

- Repository settings are the owner's (the `release` environment and its reviewer, the tag rules, the Android key's secrets,
  immutable releases): no workflow and no agent makes them. A release job refuses to sign when the
  environment asks for no reviewer, since GitHub creates a missing environment with no protection.
- Only the release job of each workflow may ask for an identity token (`id-token: write`), and only on a tag.
- The door sign's Android key reaches the door sign's release job alone, never a Gradle run.
- Nothing reaches a room: no new host, no new setting. The privacy page and README's privacy section do not change.
- Every document says what was tried: no release has been signed yet; the first tag is the first try.

## Tasks

- [x] **1. The owner's answers** in the spec's section 11, with the owner's steps.
- [x] **2. The scripts and their tests** (`tests/unit/release`): the package's, the image's and the joined bills of materials;
  the gate; the certificate check against real Fulcio certificates of other projects' runs; the release statement; the trusted
  root; the door sign's tag; the signing script against a stand-in for cosign.
- [x] **3. The trusted root** in the package data, and `sigstore-trusted-root.yml`, which proposes a new one every week.
- [x] **4. The image's bill of materials**: `image/build-image.sh --sbom`, read from the packed image, with its tests in
  `tests/unit/image/test_build_image.py`.
- [x] **5. The workflows.** `package.yml`: the package's, the room's (four platforms) and the dashboard's bills of materials,
  the release statement, and the signing release job. `image.yml`: the image's bill of materials and the signing release job.
  `door-sign.yml`: the APK built without a key with its bill of materials (the CycloneDX Gradle plugin), signed with the
  Android key and keyless in the release job.
- [x] **6. Documents.** `docs/reference.md` ("Check a release", the package's and the image's sections, the mirror's sentence,
  the verification table, this plan's row); `android/door-sign/README.md` (releases built in Actions); `CONTRIBUTING.md`.
- [x] **7. Run it.** The tests touched, the docs' tests, ruff, shellcheck, actionlint; the image's tests in a Debian 13
  container (mtools); the committed trusted root against a real bundle with sigstore-python, offline.
- [ ] **Phase 3, not in this plan:** the room's check (`--signed required`), sigstore-python in the room's dependencies, the
  table Pi's venv, the HTTPS folder for mirrors, the TV Pi checking the APK's bundle.
