# Signed releases and a bill of materials

**Date:** 2026-12-08. **Status:** phase 1, the spec, was written before any code. The owner answered section 11 on 2026-12-08:
every recommendation and every proposed choice was accepted. Phase 2 (section 8, CI only) is built from this spec; phase 3, the room's
own check (section 7), is not. Roadmap item `signed-releases` (the research note's item 6,
`../research/2026-12-07-integrations-and-alternatives.md`).
**Builds on:** `2026-11-29-system-package-design.md` (the `.deb` attached to a draft release on a tag `v*`),
`2026-11-29-sd-card-image-design.md` (the image attached to the same draft), and `2026-12-07-updates-from-a-mirror-design.md`, whose
threat model says "Commits are not signature-checked yet: that is the roadmap idea `signed-releases`". The reference says the same
today, in "Updates from a mirror of your own": "Commits are not signature-checked: the room trusts what the mirror serves over HTTPS."

## 1. The gap

An auditor, or an organization's own security team, asks two questions about a room: **what is in it**, and **is it what the project
published**. Today Croom answers neither in a form a tool can check.

- A tagged release carries files and a `.sha256` beside each (`.github/workflows/package.yml`, `.github/workflows/image.yml`). A checksum
  served by the same server as the file proves that the download was not cut short, not that the file is the project's: whoever can
  change one can change the other.
- There is no list of the components a release is made of.
- The door sign's APK is built by hand by whoever holds its Android release key and uploaded to a release `door-sign-<versionCode>`
  (`android/door-sign/README.md`, "Releases and the signing key"). Android's own signature is checked by the panel; nothing else is.
- No dashboard image is published: `deploy/kubernetes/croom-dashboard/values.yaml` says "No Croom dashboard image is published", and an
  operator builds one from `deploy/dashboard/Dockerfile`.

## 2. The hard question: a room installs commits, not release files

The task asks that "the room can check a release before installing it". What a room installs, and from where, decides what that can
mean:

| What | Who installs it | From where | Checked today |
|---|---|---|---|
| The TV Pi's room software | the root helper, from **Settings** | a commit of a branch: pip installs `git+<source>@<commit>` | the commit is on the branch (GitHub's API, or the mirror's clone) |
| Its libraries | pip, during that build | the Python package index, by version ranges (`pyproject.toml`) | pip's own checks; nothing of ours |
| The meeting browser | Playwright, during that build | Playwright's download host, or the one root names | Playwright's own checks |
| The table Pi's software | its agent, from **Settings** | a commit of its own clone's branch | the commit is on the branch |
| The door sign's APK | the TV Pi downloads it, the panel installs it | a GitHub release asset, or an organization's list of releases | size and SHA-256 as the same server states them, a zip; the panel: package, version, Android signing key |
| The `.deb` and the SD card image | a person | a GitHub release | the `.sha256` beside each, from the same server |
| The dashboard | an operator | their own build of the Dockerfile | nothing |

So there are two different things to sign, for two different readers:

1. **Release files** (the `.deb`, the image, the APK, the SBOMs, a dashboard image if one is published), checked by a **person** or an
   organization's tooling before they use them.
2. **The commit a room moves to**, checked by the **room itself** before it builds the version. A room on `main` moves to any commit of
   `main`, and most of them are not releases. A room can check a signature only on a version that was signed: in practice, a tag. So
   the room's check is a mode in which it installs **signed versions only**, and it pairs with T-107's hold, which already names a tag.

## 3. Signing

### 3.1 Two ways to sign, and the proposal

| | **Keyless, from GitHub Actions (proposed)** | **A key the owner holds (the alternative)** |
|---|---|---|
| What signs | the release workflow, with a short-lived certificate that Sigstore's Fulcio issues against the job's GitHub OIDC token (`id-token: write`, issuer `https://token.actions.githubusercontent.com`) | the owner, with `cosign sign-blob --key` (or any tool that makes an ECDSA P-256 signature) |
| What a verifier pins | an identity: the workflow file, the repository, the tag ref, and the commit, all inside the certificate | a public key, shipped in the room's software |
| A key to guard | none | one, for as long as rooms trust it; a lost key is a new key carried to every room |
| Who can sign | anyone who can make the workflow run on a tag `v*` (push access to tags), unless the signing job waits for the owner (3.4) | the key holder only |
| Signing a release | automatic, in the job that attaches the files | by hand at each release, after the drafts are made |
| What the verifier needs offline | the signature bundle and Sigstore's trusted root (3.6) | the public key |
| Code on the room | a Sigstore verifier (3.7): a new library or a binary | a few dozen lines with `cryptography`, which the room already depends on |
| Public record | each signature is written to Sigstore's public transparency log, Rekor: the repository, the workflow and the commit become public there (the repository is public already) | optional |

**Proposal: keyless by default**, because it leaves no key to guard and signs exactly what the workflow built and checked, and because
the certificate names the commit the workflow ran on, which is what the room needs to tie a signature to a version (3.3). The owner-held
key is the stated alternative, and it is the simpler one offline: no trusted root, no time limits, no new library. The owner decides
(section 11, question 1). Everything below is written for keyless; 3.8 says what changes with a key.

### 3.2 What is signed

Each release file gets a Sigstore bundle beside it, `<file>.sigstore.json`, made with `cosign sign-blob --bundle` in the job that
attaches it to the draft release. Cosign 3 writes the bundle in Sigstore's protobuf bundle format by default (cosign 3.0 announcement,
2025-10-08). A bundle holds the certificate, the signature, the transparency log entry with its inclusion proof and checkpoint, and the
log's signed entry timestamp or an RFC 3161 timestamp, so that a verifier can tell the signing happened while the short-lived
certificate was valid (Sigstore, "Bundle format"; media type `application/vnd.dev.sigstore.bundle.v0.3+json`).

For the room, one more file per tag `v*`: **the release statement** `croom-<version>.release.json` and its bundle.

```json
{"croom_release": 1, "repository": "https://github.com/amirhmoradi/croom.to", "tag": "v2.4.0",
 "commit": "<40 hex>", "sboms": [{"file": "croom-2.4.0-room.cdx.json", "sha256": "<64 hex>"}]}
```

It is small, so a room fetches it in one request, and it names the commit in its body as well as in its certificate.

### 3.3 What a verifier checks

For a file: the bundle verifies against Sigstore's trusted root; the certificate's identity is
`https://github.com/amirhmoradi/croom.to/.github/workflows/<workflow>.yml@refs/tags/<tag>` with the issuer above (the form of an Actions
identity, as in Chainguard's examples); and the file's digest is the one signed. With cosign:

```bash
cosign verify-blob croom_2.4.0_all.deb --bundle croom_2.4.0_all.deb.sigstore.json \
    --certificate-identity https://github.com/amirhmoradi/croom.to/.github/workflows/package.yml@refs/tags/v2.4.0 \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

For the room, the release statement, and also: Fulcio's extensions in the certificate (Fulcio, "OID information") give the commit the
workflow ran on (Source Repository Digest, 1.3.6.1.4.1.57264.1.13), the ref (Source Repository Ref, 1.14) and the deployment environment
(1.23). The room requires the statement's `commit` to equal that digest **and** the commit it is about to install, its `tag` to equal
the ref's tag, and the repository to be Croom's. pip then installs that commit by its 40-character name, and git's object hashes bind
the content to the name (SHA-1 in today's repository, as the T-107 spec says).

### 3.4 Who can make a signature: the signing job waits for the owner

Keyless moves the trust from a key to "whoever can make this workflow run on a tag". Today the release jobs run on any tag `v*`, and the
owner publishes the draft by hand afterwards; but a signature made before the owner looks is valid whether or not the draft is ever
published. So the signing steps run in a **GitHub environment** named `release` with the owner as a required reviewer: the signature
exists only after the owner approves the run, and the certificate carries the environment's name (1.23), which the room requires. Each
workflow's release job waits for its own approval (two per tag today, `package.yml` and `image.yml`), unless phase 2 joins them. A tag
rule that lets only the owner create `v*` tags is a second fence. Both are repository settings the owner makes (question 2).

### 3.5 How the signatures travel

The room never asks Rekor, Fulcio or Sigstore's TUF repository anything: a bundle is verified from what it carries and a trusted root
file (3.6).

- **From GitHub.** The bundles are release assets beside the files. A room on GitHub fetches the release statement and its bundle from
  `https://github.com/amirhmoradi/croom.to/releases/download/<tag>/`, the hosts it already reaches for the door sign's APKs.
- **From a mirror (T-107).** A git mirror carries commits and tags, not release assets. Proposed: the organization serves a folder over
  HTTPS, as it serves the door sign's list of releases, and root names it with the update source (`--signatures <https URL>`, kept in
  `/etc/croom/update-source.json`); the room fetches `<URL>/<tag>/croom-<version>.release.json` and its bundle, with the same rules as the
  door sign list (`https://` only, a redirect only to `https://`). The other carrier considered: the release workflow pushes the statement
  and its bundle to a git ref (`refs/croom/signatures/<tag>`), so that a mirror that copies every ref carries them with no step of the
  organization's. Whether Forgejo, Gitea and GitLab pull mirrors copy refs outside `refs/heads` and `refs/tags` was not checked
  (section 10), so this is a question for the owner (question 10), not the proposal.
- **On a site with no route out.** The same folder, copied in by hand with the files, as Chainguard's guide for air-gapped verification
  does with an image and its trusted root ("Move the `transfer` directory and `trusted_root.json` across the air gap together").

### 3.6 The trusted root, and where it comes from

Verifying a keyless bundle needs Sigstore's **trusted root** (`trusted_root.json`, about 7 KB: Fulcio's certificates, Rekor's and the
certificate transparency logs' keys, the timestamp authorities' certificates; Chainguard's guide). Sigstore publishes it through TUF.
Cosign takes it as a file with `--trusted-root` (and its `--offline` flag is deprecated: the file covers that case, per the same guide);
sigstore-python takes `--offline` or a full `--trust-config` file ("Offline verification" in its documentation).

**Proposed: the trusted root travels inside the room's software, never from the mirror.** A room builds a version from its commit
(pip installs `git+<source>@<commit>`), so a file only a workflow wrote would never reach it: the trusted root is a file in the
repository (`src/croom/admin/sigstore-trusted-root.json`, in the package data). A scheduled workflow fetches the current one through
Sigstore's TUF repository (the runner is online, and its TUF client checks the chain) and, when it changed, pushes it to a branch and
opens an issue that links it (the owner opens the pull request, so its checks run as on any other); the
release job verifies its own bundles against the committed file and attaches nothing that fails. So the version a room runs carries the
trusted root of its day, and the room verifies the next version with it. A mirror or a site with no route out never supplies one, so a
hostile mirror cannot swap it.

What follows, said plainly:

- **Rotation.** "A trust root you exported months ago can fail to verify a signature made after a rotation" (Chainguard's guide). A room
  that skipped releases across a Sigstore key rotation says so ("v2.6.0 is signed with keys this room does not know yet") and is moved
  by root over SSH, with a trusted root root copies in (`--trusted-root <file>`), as root sets the update source. GitHub's own guide for
  offline attestations notes that the key material "does not have a built-in expiration date", so what verified once keeps verifying.
- **Revocation is not seen.** "You will not know if key material has been revoked since you last generated the trusted root file"
  (GitHub, "Verifying attestations offline"); sigstore-python warns the same. The room does not run a TUF client and so never learns of a
  revocation until it runs a newer version.
- **Rekor v1 and v2.** Sigstore announced Rekor v2 as generally available, and later wrote that the public instance keeps v1 as its
  default for now; a bundle says which log it is in. The verifier must accept both; which ones the chosen verifier accepts
  is checked in phase 2.

### 3.7 The verifier on the room

| | sigstore-python (proposed) | the `cosign` binary | our own code |
|---|---|---|---|
| What | the `sigstore` package, 4.6.0 (2026-11-22), Python 3.11 or newer, as the room's own floor | Sigstore's Go command | X.509, certificate transparency, Merkle proofs and checkpoints written here |
| New on the room | the package and its 13 direct dependencies: `cryptography >= 47` (the room asks for 38.0.3 or newer today), `pydantic`, `tuf`, `securesystemslib`, `rfc3161-client`, `rfc8785`, `pyjwt`, `id`, `rich`, `urllib3`, `platformdirs`, `sigstore-models`, `sigstore-rekor-types` (its `pyproject.toml` on `main`). Their own dependencies come on top (`pydantic-core`, `annotated-types`, `markdown-it-py`, `pygments` and others): the whole tree is counted in phase 2, with unknown 3 | Debian 13 has cosign 2.5.0; Debian 12 (Raspberry Pi OS Bookworm's base) and Ubuntu 24.04 have none (Debian's madison, Launchpad): so a pinned download in the installer, in a Pi's steps and a PC's | nothing |
| Risk | a large dependency tree in the helper's venv | an installer change on both machines; a version per system | security-critical parsing that nobody has reviewed: refused |

**Proposed: sigstore-python, as a library, in the TV Pi's room software**, verifying with a trust configuration built from the shipped
trusted root, so that no call leaves the room. **The room builds its verifier from the committed file only**
(`src/croom/admin/sigstore-trusted-root.json`, 3.6): never with sigstore-python's offline mode and never with its default production
trust. Its offline guide says that `--offline` falls back to the latest cached trust root or, when there is none, to the trust root baked
into sigstore-python itself, so a cache in a user's home folder or the root baked into the package could stand in for the file the release
carries; the phase 2 tests hold that neither is read. A new third-party package needs the owner's yes (question 4). Whether its compiled
dependencies have wheels for arm64 on Python 3.11 and 3.13, and its size in a venv on a Pi, were not checked.

**The table Pi** is the hard case. Its agent is standard-library Python run from `/opt/croom-kiosk`, and since T-107 it checks a commit
itself rather than take the TV Pi's word. It cannot verify a Sigstore bundle with the standard library. The choices: a venv of its own
with sigstore-python, made by `install-kiosk.sh`; or, with the owner-held key, a tag signed with an SSH key and checked by
`git verify-tag` with an allowed-signers file (git 2.34 or newer, which the agent runs already, and `ssh-keygen`), which travels
through any git mirror inside the tag itself; or the table Pi stays unchecked, said so. Question 9.

### 3.8 With a key the owner holds

The bundles become cosign's key-based signatures (`cosign sign-blob --key`, the same bundle file); the release statement is the same.
The public key ships in the room's software and in the repository; the room verifies with `cryptography` alone and needs no trusted
root, so a mirror or a site with no route out needs only the signature files. A new key is announced by a release signed with the old
one; a lost key is a new key copied to every room by root. For the commit, a signed tag (SSH or OpenPGP) is the natural carrier, since it
travels through every git mirror; for the files, the bundles stay. The owner signs on a machine of their own after the drafts are made,
and the drafts wait for it.

## 4. The bill of materials

### 4.1 CycloneDX or SPDX

| | CycloneDX | SPDX |
|---|---|---|
| Standard | ECMA-424 (Ecma TC54; first edition June 2024, second December 2025); version 1.6, with 1.7 out | ISO/IEC 5962:2021 is SPDX 2.2.1; SPDX 3.0 (April 2024) was to be submitted to ISO, and whether it was approved was not found |
| Python | `cyclonedx-py` (CycloneDX project), from a venv | through Syft |
| Node (the dashboard) | `@cyclonedx/cyclonedx-npm`, from `package-lock.json` | through Syft |
| Gradle (the door sign) | the CycloneDX Gradle plugin (`org.cyclonedx.bom`) | no first-party plugin found |
| Images and file systems | Syft (`anchore/sbom-action`): `cyclonedx-json` 1.2 to 1.7 | Syft: `spdx-json` 2.2, 2.3 and 3.0 |
| Germany's BSI TR-03183-2 (v2.1.0, August 2025) | 1.6 or newer accepted | 3.0.1 or newer accepted (both from secondary sources: the BSI document itself was not read) |
| Signing with an image | `cosign attest --type cyclonedx` | `cosign attest --type spdxjson` |

**Proposed: CycloneDX 1.6, JSON**, because each of Croom's four ecosystems has a generator kept by the CycloneDX project itself, all of
which run in Actions, and Syft covers the image in the same format. If an auditor needs SPDX, Syft makes it from the image or the file
system (question 3); the release does not carry both by default, so as not to publish two lists that could disagree.

### 4.2 What each SBOM describes, and what it cannot

| SBOM | Made how (in the release job) | True of |
|---|---|---|
| `croom-<v>-room.cdx.json` | the tagged commit installed in a fresh venv on Python 3.11 and 3.13, on amd64 and arm64 runners, then `cyclonedx-py environment`; the Playwright version and the browser revision it downloads, as components | **the libraries pip chose on the day of the release.** A room that builds the version later may get newer ones: the room's dependencies are ranges. The file says so in its own metadata. |
| `croom_<v>_all.cdx.json` | the package's files and its `Depends` | the package (an installer script; the dependencies by name only) |
| `croom-<v>-for-raspberry-pi-arm64.cdx.json` | Raspberry Pi OS's package list read from the image (its dpkg status, read with `debugfs` as the build already reads the image) plus the files the image adds | the image as written to a card. That Syft reads a dpkg status outside a mounted system is to be tried in phase 2. |
| `door-sign-<n>.cdx.json` | the CycloneDX Gradle plugin on the release variant; the people model as a file component with its SHA-256 | the APK |
| `croom-dashboard-<v>.cdx.json` | `cyclonedx-npm` for the backend and the web app, and Syft over the image CI builds | an image built from the tag by CI on that day; an operator's own build pulls `node:20-bookworm-slim` on its own day |

**What a room actually runs** is not in any release SBOM: the TV Pi resolves its libraries when it builds, and its system packages come
from apt. An SBOM a room writes of itself (pip's `pip inspect` report of the running release, and dpkg's list) would answer "what is in
this room" exactly. It is not proposed for this task: it is a new feature with its own words on the Software page, so it is a question
for the owner (question 5). A lock file with hashes for the room's libraries would make the release SBOM true of every room; that
changes how every room is built, and is out of scope.

### 4.3 Where they go

Each SBOM is a release asset, signed like the other files (3.2). GitHub's artifact attestations (`actions/attest-sbom`) could hold them
too, stored by GitHub and written to the public log for a public repository (GitHub, "Artifact attestations"), and checked offline with
`gh attestation verify --bundle --custom-trusted-root`; they are not the primary place, because a mirror or a site with no route out would
have to fetch them from GitHub's API. Adding them is cheap if the owner wants both.

## 5. The door sign's APK

Today the key holder builds and uploads it by hand, so no workflow sees it being built. Three ways to sign it:

1. **Build it in Actions** (a workflow on a tag `door-sign-*`), with the Android release key as a repository secret in the `release`
   environment, then sign the APK keyless. The signature then says "built by this workflow from this commit". The Android key moves into
   GitHub's secrets: the owner decides (question 6).
2. **Keep building by hand, and sign by hand** with the owner-held cosign key (3.8).
3. **Keep building by hand, and have a workflow sign the uploaded APK keyless.** That proves only that the file in the release is the
   one the workflow saw, not how it was built. Not proposed; said here so that nobody mistakes it for the first.

On the room (phase 3): the TV Pi verifies the APK's bundle before it keeps the APK, from GitHub beside `app-release.apk`, or from the
organization's list, which gains an optional `"bundle"` per release (a file name, relative to the list, as `file` is). The panel goes on
checking Android's signing key, package and version as it does now: the bundle adds a check at the TV Pi, it does not replace the
panel's.

## 6. The dashboard image

No image is published today, and nothing here publishes one by default. Two ways, for the owner (question 7):

- **Keep it unpublished.** The release carries the dashboard's SBOM (4.2) and the digest of the image CI built from the tag, so an
  operator can compare their own build. Nothing else to sign.
- **Publish it** to the GitHub container registry on a tag `v*`, for amd64 and arm64, sign it by digest with `cosign sign` (keyless,
  in the `release` environment) and attach the SBOM with `cosign attest --type cyclonedx`. An organization with no route out moves the
  image and its signatures together with `cosign save` or `cosign copy` and verifies with `--trusted-root` (Chainguard's guide). This
  changes the chart's and the Compose file's documents ("No Croom dashboard image is published") and their tests, and admission
  policies in Kubernetes (Sigstore's policy controller, Kyverno) would be untested.

## 7. On the room: signed versions only (phase 3)

Planned, not built. Root sets it with the update source (`--signed required|off`, in `/etc/croom/update-source.json`), as T-107 decided
for every update policy: Settings shows it and cannot change it.

- **Off** (the default until signed releases exist): everything as today.
- **Required:** **Update** offers only tags on the branch whose release statement verifies (3.3); "Newest" is the newest such tag, and a
  hold must name one.
- **Where the list of tags comes from.** T-107's clones fetch no tags (`--no-tags --single-branch`) and take a tag only by its name, so
  the candidates come from elsewhere: from GitHub, the releases API the TV Pi already reads for the door sign (published releases whose
  tag is `v*` and that carry a release statement); from a mirror, `git ls-remote --tags <source> 'refs/tags/v*'`, one request that
  fetches no objects. The list is only a hint. Candidates are sorted by version, newest first; each one is fetched by name as T-107 does
  (`+refs/tags/<tag>:refs/tags/<tag>`), checked to be on the branch, and offered only once its statement has verified. A check fetches at
  most 5 statements and their bundles, newest first, and stops at the first that verifies; its answer is kept 10 minutes like the other
  update answers, and a statement that verified once for a tag and commit is kept on disk, so it is not fetched again.
- **The table Pi, until question 9 is answered.** Since T-107 the table Pi checks its commit itself, and it cannot check a signature
  (3.7). With **Required** on the TV Pi, the TV Pi offers the table Pi only a commit whose statement the TV Pi verified, and sends no
  other: the PIN holder can no longer move it to an unsigned commit. But the table Pi's agent would take any commit on its own branch
  from a TV Pi someone took over, so its card says so: "This touch Pi does not check signatures itself: it takes the versions the TV Pi
  checked". Before it builds, the helper fetches the statement and its bundle, verifies them with the trusted root of the
  version it runs, and checks the commit; any failure refuses the update and builds nothing. Planned words: "v2.4.0 is not signed by
  the Croom project: this room installs signed versions only"; "Can't check the signature of v2.4.0: its signature files were not found
  at git.example.org"; "The signature of v2.4.0 does not match its commit: not installed"; "v2.6.0 is signed with keys this room does not
  know yet: see the update source over SSH". **Switch back to** the release kept before is allowed: it was checked when it was installed.
- **What it changes for the project:** a room with **Required** moves only when the owner tags and approves a release. Rooms on `main`
  without it keep moving to every commit.

## 8. What phase 2 builds (CI only, no room code)

- `package.yml` and `image.yml`: the SBOM in the build job; in the release job, `id-token: write` for that job alone, cosign installed
  by an action pinned by commit SHA (the house rule), the bundles, the release statement (in `package.yml`), all in the `release`
  environment; then **a check in the same job**: each bundle verified with `cosign verify-blob` against the identity, and again with the
  trusted root file the release ships, so a release that would not verify on a room is not attached.
- A door sign workflow or the owner's signing steps, per question 6; the dashboard per question 7.
- The trusted root as a file in the repository, and the scheduled workflow that proposes its updates (3.6).
- Documents: `docs/reference.md` gains "Check a release" (the commands, for each file) and its row in "What is verified, and what is
  not"; the package's and the image's sections name the new files; `android/door-sign/README.md` its signing step. The privacy page and
  README change only if a room reaches a new host, which phase 2 does not: Sigstore's services are reached by the workflow, never by a room.

Phase 3 is the room's check (section 7, and the APK in section 5), after the owner's answers. It makes the TV Pi reach places it may
not reach today: the organization's signatures folder, and `github.com/amirhmoradi/croom.to/releases/download/` on a room with no door
sign. So phase 3 changes, together with the code:

- README "Privacy and security, plainly" (the hosts a room talks to);
- the privacy page, in its 11 languages (the `privacy` block of `site/lib/locales/<lang>/site.ts`, with its needles in
  `site/lib/site-copy.test.ts`);
- the TV Pi manual (`docs/guides/confluence/92-tv-pi-manual.md`, its HTML and its PDF): its outbound hosts, the new file
  `src/croom/admin/sigstore-trusted-root.json`, the new fields of `update-source.json`, the flags `--signed`, `--signatures` and
  `--trusted-root`, and the installer variables that match them, `CROOM_UPDATE_SIGNED` and `CROOM_UPDATE_SIGNATURES` (beside
  `CROOM_UPDATE_SOURCE` in its table of installer options);
- the touch Pi manual, for the card's sentence on the table Pi above, and the door sign manual, if the TV Pi checks the APK's bundle;
- `docs/reference.md`: "Updates from a mirror of your own" (the setting, its words, the sentence "Commits are not signature-checked"
  changed to say when they are) and its row in "What is verified, and what is not".

## 9. Threat model

**What signatures add.** With **Required**, a mirror, anyone who takes it over, or an authority that issues a certificate for it can no
longer make a room install a version the project did not sign: they can offer only signed versions, or none. A person who verifies a
`.deb`, an image or an APK knows it is the one the release workflow built, and the SBOM tells them what is in it.

**What they do not change.**

- **Who is trusted.** Keyless: GitHub (its Actions and its OIDC tokens), Sigstore's public services at signing time, and whoever can get
  a run of the release workflow approved (3.4). Key: whoever holds the key.
- **The libraries and the browser** a room downloads while it builds a version are trusted as they are today (section 2): the statement
  names a commit, not pip's choices.
- **Passwordless `sudo`.** As the T-107 spec says, while the room's user keeps passwordless `sudo` it is root already: it can turn
  **Required** off, or replace the trusted root. The setting is a boundary only once the administrator has removed that.
- **Freshness.** Offline there is no way to know a newer release exists: a mirror can withhold releases, or offer an older signed one.
  A hold names what root wants; nothing stops root holding an old version.
- **Revocation** is not seen offline (3.6).
- **A tag that moves** needs a new signature, made only by an approved run of the workflow for that tag; the statement binds a tag to
  one commit.

## 10. What is known, what is not

Looked up on 2026-12-08, from the projects' own pages unless said otherwise; nothing was run.

**Sources:**

- Cosign 3.0 announcement, `https://blog.sigstore.dev/cosign-3-0-available/` (2025-10-08): the bundle format, `--trusted-root` and the
  signing configuration on by default; `cosign trusted-root create`.
- Sigstore bundle format, `https://docs.sigstore.dev/about/bundle/`: what a bundle holds; the media type.
- Fulcio's certificate extensions, `https://github.com/sigstore/fulcio/blob/main/docs/oid-info.md`: the commit, ref and environment of
  an Actions run.
- Chainguard, "Verifying signatures in air-gapped environments",
  `https://www.chainguard.dev/docs/open-source/sigstore/cosign/verifying-in-air-gapped-environments`: the trusted root's contents and
  size, `--trusted-root`, `--offline` deprecated, rotation, `cosign save` and `cosign copy`, the Actions identity form.
- sigstore-python, `https://pypi.org/project/sigstore/` (4.6.0, 2026-11-22), its "Offline verification" guide
  (`https://sigstore.github.io/sigstore-python/advanced/offline/`) and its `pyproject.toml` on `main` (the dependencies).
- GitHub, "Verifying attestations offline",
  `https://docs.github.com/en/enterprise-cloud@latest/actions/how-tos/secure-your-work/use-artifact-attestations/verify-attestations-offline`:
  no built-in expiry, revocation unseen.
- GitHub, "Artifact attestations", `https://docs.github.com/en/actions/concepts/security/artifact-attestations`: the public instance for
  public repositories; SLSA Build Level 2 by themselves.
- GitHub, "Immutable releases", `https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases`, and
  "Verifying the integrity of a release": a published immutable release locks its assets and tag, and GitHub makes a release
  attestation naming the tag, the commit and the assets, checked with `gh release verify` and `gh release verify-asset`.
- Sigstore blog, "Rekor v2 GA", `https://blog.sigstore.dev/rekor-v2-ga/`, and its later change of plan for the public default.
- Ecma, ECMA-424, `https://ecma-international.org/publications-and-standards/standards/ecma-424/`; the Linux Foundation's SPDX 3.0
  announcement; Syft's output formats, `https://oss.anchore.com/docs/guides/sbom/formats/`.
- BSI TR-03183-2 v2.1.0: only secondary sources were read (FOSSA's and PwC Japan's summaries).
- Debian's madison for `cosign` (trixie 2.5.0, forky and sid 3.1.1, none in bookworm), Launchpad for Ubuntu (none listed for 24.04).

**Not known, to settle in phase 2 or by the owner:**

1. Which Sigstore instance signs GitHub's **release attestation** for an immutable release of a public repository, and with what identity
   and predicate: GitHub's pages do not say. If it is the public instance with a stable identity, it could stand in for our release
   statement from GitHub, though not from a mirror.
2. Whether Forgejo, Gitea and GitLab pull mirrors copy refs outside `refs/heads` and `refs/tags` (3.5).
3. Whether sigstore-python's compiled dependencies install from wheels on a Raspberry Pi (arm64, Python 3.11 and 3.13), and how large the
   venv grows.
4. Whether cosign 2.5.0 (Debian 13's) verifies a bundle cosign 3 made, with `--trusted-root`.
5. How often Sigstore rotates the keys in its trusted root.
6. Whether the public instance signs into Rekor v1 or v2 when phase 2 runs (the two posts disagree), and that the chosen verifier
   accepts both.
7. Whether Syft reads Raspberry Pi OS's dpkg status from outside a mounted system (4.2).
8. Whether a draft release's assets can be signed, attached and published with immutable releases turned on, as GitHub's own advice
   (a draft first, every asset attached, then publish) suggests.

## 11. Decided by the owner on 2026-12-08

The owner accepted every recommendation and every proposed choice ("all recommended").

1. **Keyless**, from GitHub Actions (3.1). No key of the owner's signs a release; 3.8 stays written as the alternative that was not taken.
2. **The `release` environment with the owner as required reviewer, and a tag rule for `v*`** (3.4). Both are repository settings, made
   by the owner and never by a workflow or an agent. Each signing job runs in the environment and **refuses to sign** unless the
   environment asks for at least one reviewer (it reads the environment's protection rules through GitHub's API first), because GitHub
   creates an environment that a workflow names and that does not exist yet, with no protection.
3. **CycloneDX only**, 1.6, JSON (4.1). No SPDX file is published.
4. **sigstore-python on the room** (3.7), for phase 3. Its whole tree, resolved on 2026-12-08 for Python 3.11 on arm64: 25 packages besides
   `sigstore` 4.6.0 (`annotated-types`, `cffi`, `cryptography`, `dnspython`, `email-validator`, `id`, `idna`, `markdown-it-py`, `mdurl`,
   `platformdirs`, `pycparser`, `pydantic`, `pydantic-core`, `pygments`, `pyjwt`, `rfc3161-client`, `rfc8785`, `rich`, `securesystemslib`,
   `sigstore-models`, `sigstore-rekor-types`, `tuf`, `typing-extensions`, `typing-inspection`, `urllib3`), some of which the room has
   already. The four that are compiled (`cffi`, `cryptography`, `pydantic-core`, `rfc3161-client`) have manylinux wheels for arm64 on
   Python 3.11 and 3.13 on the package index (unknown 3); this was read from the index, not installed on a Raspberry Pi. Installed alone
   in an empty venv on an amd64 machine with Python 3.11, the tree takes 46 MB. Phase 3 adds it to the room's dependencies.
5. **An SBOM the room writes of itself: later**, as a task of its own (4.2). It is a roadmap line, not built.
6. **The door sign's APK built in Actions** (section 5): a workflow on a tag `door-sign-*` builds the release APK with no key, and its
   release job, in the `release` environment, signs it with the Android release key held as environment secrets, then keyless.
7. **The dashboard image stays unpublished** (section 6). The release carries the dashboard's SBOM and the ID of the image CI built.
8. **Immutable releases**, turned on by the owner. The workflows attach every file to a draft and the owner publishes it, which is the
   order GitHub's own guide gives for immutable releases (unknown 8); not yet tried on this repository.
9. **The table Pi gets a venv of its own with sigstore-python**, made by `install-kiosk.sh`, in phase 3. Until then it takes only what the
   TV Pi checked, and its card says so (section 7).
10. **The carrier for mirrors: an HTTPS folder named by root** (3.5), in phase 3.
11. **Required stays off by default, and never turns on by itself** (section 7), in phase 3: root turns it on.
12. **The door sign's release certificate is pinned in the repository** (decided once phase 2 was built). The SHA-256 of the Android
    release key's certificate is a reviewed file, `android/door-sign/release-certificate.sha256`, and the door sign's release job refuses
    to sign while that file holds no fingerprint, and refuses to sign keyless or attach anything when `apksigner verify --print-certs`
    names another certificate (or two, or none it can read). So a swapped `DOOR_SIGN_*` secret cannot change the key the releases are
    signed with without a reviewed commit; the panels would refuse such an APK anyway (Android installs an update only with the same
    key), but the TV Pi would offer it. The fingerprint was not known when this was built: the file holds the placeholder line
    `PLACEHOLDER-NO-FINGERPRINT-YET` until the owner commits it (step 5 below), which the owner did on 2026-12-09.

### What phase 2 built

Plan: `../plans/2026-12-08-signed-releases.md`.

- `.github/scripts/sbom.py` writes the CycloneDX files with the standard library: the package's (its fields, every file with its
  SHA-256, its Depends by name), the image's (read from the packed image by `image/build-image.sh --sbom`: its os-release, the
  packages its dpkg status says are installed, the files added; so unknown 7 no longer matters: Syft does not read the image), the
  browser Playwright downloads, and the union of the lists the CycloneDX tools write (cyclonedx-py on four platforms, cyclonedx-npm
  on the dashboard's two lock files, Syft on the dashboard's image, the Gradle plugin on the door sign), each component once with
  the inputs it was found in.
- `.github/scripts/release.py`: the gate (3.4, decision 2), the certificate check (3.3), the release statement (3.2), the choice of
  Sigstore's public trusted root among what `gh attestation trusted-root` prints (3.6), the door sign's tag against `versionCode`.
- `.github/scripts/sign_release_files.sh`, run by each release job: `cosign sign-blob --bundle`, then `cosign verify-blob` against
  the identity, the repository and the commit, with today's trusted root and again with the committed one, then the certificate
  check. Nothing is attached when any of them fails.
- `package.yml` (package, room, dashboard, release statement), `image.yml` (image) and `door-sign.yml` (APK built with no key,
  signed with the Android key in the release job alone, then keyless): two approvals for a `v*` tag, one for a `door-sign-*` tag.
- `src/croom/admin/sigstore-trusted-root.json` in the package data (it holds the keys of Rekor v1's log and of a Rekor v2 log,
  `log2025-1.rekor.sigstore.dev`; which of the two the release jobs' signatures land in is seen at the first release, unknown 6),
  and `sigstore-trusted-root.yml`, which proposes a new one every week: it pushes the branch `sigstore-trusted-root` and opens an issue
  (or comments the open one) linking it, with no right on pull requests. It opens no pull request itself, since that needs the
  setting that lets every workflow's token approve pull requests; the owner opens it, and its checks run.

Tried: the scripts' tests; the image's tests in a Debian 13 container; sigstore-python 4.6.0 verifying a real keyless bundle
(cosign's own v3.1.6 release, Rekor v1) against the committed trusted root in a container with no network. Not tried: a signature
by a release job, which needs a tag and the owner's approval; unknowns 1, 2, 4, 5 and 8 stay open.

### The owner's steps (repository settings, and one commit)

None of these is made by a workflow or by an agent through GitHub's API.

1. **Environments › New environment `release`**: the owner as required reviewer; "Deployment branches and tags" limited to the tags
   `v*` and `door-sign-*`.
2. **Rules › Rulesets › New tag ruleset** for `v*` and `door-sign-*`: creation, update and deletion restricted, with the owner alone on
   the bypass list.
3. **The `release` environment's secrets** for the door sign: `DOOR_SIGN_KEYSTORE_BASE64` (the `.jks` file, `base64 -w0`),
   `DOOR_SIGN_KEYSTORE_PASSWORD`, `DOOR_SIGN_KEY_ALIAS`, `DOOR_SIGN_KEY_PASSWORD`.
4. **General › Releases › Enable release immutability.**
5. **The door sign's certificate, in a reviewed commit** (decision 12), before the first `door-sign-*` tag (done on 2026-12-09,
   with steps 1 to 4). Where the key is, run

   ```bash
   keytool -list -v -keystore door-sign-release.jks -alias door-sign | grep 'SHA256:'
   ```

   and put the line it prints in place of the line `PLACEHOLDER-NO-FINGERPRINT-YET` in `android/door-sign/release-certificate.sha256`
   (colons and capitals may stay), then merge it through a pull request. Until then the door sign's release job refuses before it
   reads the key; `v*` tags do not need it.

"Allow GitHub Actions to create and approve pull requests" stays off: it would let every workflow's token approve pull requests
across the repository. The weekly trusted root refresh needs no such right.
