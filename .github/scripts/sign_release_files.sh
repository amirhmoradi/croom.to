#!/bin/bash
#
# Sign each release file keyless, then check it as a person and as a room would, before anything is attached
# (docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md, 3.2 to 3.4).
#
#   WORKFLOW=package.yml TAG=v2.4.0 COMMIT=<40 hex> GH_REPO=owner/repo .github/scripts/sign_release_files.sh FILE...
#
# Run only by a release job in the `release` environment, with `id-token: write`, after `release.py gate` has seen that the
# environment waits for the owner. For each file:
#
#   cosign sign-blob    writes FILE.sigstore.json: Sigstore's bundle (the short-lived certificate Fulcio issued against this job's
#                       GitHub token, the signature, and the transparency log's entry)
#   cosign verify-blob  checks the bundle against this workflow on this tag, this repository and this commit: once with the trusted
#                       root Sigstore publishes today, and once with the one this commit carries
#                       (src/croom/admin/sigstore-trusted-root.json), which is the one a room will verify with
#   release.py          checks the certificate's environment, tag, commit and runner (Fulcio's extensions)
#
# Any failure stops the job before it attaches anything.

set -euo pipefail

: "${WORKFLOW:?the workflow file that signs, e.g. package.yml}" "${TAG:?the tag}" "${COMMIT:?the commit}" "${GH_REPO:?owner/repo}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TRUSTED_ROOT="$(cd "$HERE/../.." && pwd)/src/croom/admin/sigstore-trusted-root.json"
ENVIRONMENT="${ENVIRONMENT:-release}"
ISSUER="https://token.actions.githubusercontent.com"
IDENTITY="https://github.com/$GH_REPO/.github/workflows/$WORKFLOW@refs/tags/$TAG"

[[ $# -gt 0 ]] || { echo "sign: no file to sign" >&2; exit 1; }
[[ -f "$TRUSTED_ROOT" ]] || { echo "sign: the trusted root a room verifies with is missing: $TRUSTED_ROOT" >&2; exit 1; }

for file in "$@"; do
    [[ -f "$file" ]] || { echo "sign: $file is not a file" >&2; exit 1; }
    cosign sign-blob --yes --bundle "$file.sigstore.json" "$file" > /dev/null
    echo "Signed $(basename "$file")"
done

for file in "$@"; do
    expected=(--bundle "$file.sigstore.json" --certificate-identity "$IDENTITY" --certificate-oidc-issuer "$ISSUER"
              --certificate-github-workflow-repository "$GH_REPO" --certificate-github-workflow-sha "$COMMIT")
    cosign verify-blob "${expected[@]}" "$file"
    cosign verify-blob "${expected[@]}" --trusted-root "$TRUSTED_ROOT" "$file"
    python3 "$HERE/release.py" check-cert "$file.sigstore.json" --repository "https://github.com/$GH_REPO" --workflow "$WORKFLOW" \
        --tag "$TAG" --commit "$COMMIT" --environment "$ENVIRONMENT"
done
