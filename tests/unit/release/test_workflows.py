"""
The release workflows (spec 2026-12-08 signed releases, sections 3.4, 5, 6 and 8), read as files, and the signing script run
against a stand-in for cosign.

What the owner cares about: that only the job that waits in the `release` environment can make a signature (it alone may ask for an
identity token), that it asks GitHub whether the environment waits for a reviewer before anything else, and that it runs only on a
tag; that each bundle is verified against the identity and against the trusted root a room carries before anything is attached; that
the door sign's Android key reaches only that job; and that the weekly trusted root refresh can only propose, never merge.

Nothing here signs: keyless signing needs a GitHub Actions run. The real signing and verification happen in the workflows on a tag.
"""

import json
import os
import re
import stat
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

from tests.unit.release.scripts import REPO
from tests.unit.release.test_release import bundle, croom_certificate

WORKFLOWS = REPO / ".github" / "workflows"
SIGN = REPO / ".github" / "scripts" / "sign_release_files.sh"
TRUSTED_ROOT = "src/croom/admin/sigstore-trusted-root.json"
SIGNING = {"package.yml": "v", "image.yml": "v", "door-sign.yml": "door-sign-"}


def workflow(name):
    """The workflow as YAML 1.1 reads it: its `on:` key is the boolean True."""
    return yaml.safe_load((WORKFLOWS / name).read_text(encoding="utf-8"))


def text(name):
    return (WORKFLOWS / name).read_text(encoding="utf-8")


def steps_text(job):
    return [json.dumps(step) for step in job["steps"]]


@pytest.mark.parametrize("name", sorted(SIGNING))
def test_only_the_release_job_may_ask_for_an_identity_token_and_it_waits_in_the_release_environment(name):
    document = workflow(name)
    assert document["permissions"] == {"contents": "read"}
    with_token = [job_name for job_name, job in document["jobs"].items() if (job.get("permissions") or {}).get("id-token") == "write"]
    assert with_token == ["release"]
    release = document["jobs"]["release"]
    assert release["environment"] == "release"
    assert release["permissions"] == {"contents": "write", "id-token": "write", "actions": "read"}
    assert release["if"] == f"github.ref_type == 'tag' && startsWith(github.ref_name, '{SIGNING[name]}')"
    assert text(name).count("id-token: write") == 1 and text(name).count("contents: write") == 1


@pytest.mark.parametrize("name", sorted(SIGNING))
def test_the_release_job_asks_whether_the_environment_waits_for_a_reviewer_before_it_signs(name):
    steps = steps_text(workflow(name)["jobs"]["release"])
    gate = next(i for i, step in enumerate(steps) if "release.py gate" in step)
    assert 'gh api \\"repos/$GH_REPO/environments/release\\" | python3 .github/scripts/release.py gate' in steps[gate]
    signing = [i for i, step in enumerate(steps) if "cosign" in step or "sign_release_files.sh" in step or "apksigner" in step
               or "secrets." in step]
    assert signing and gate < min(signing)
    assert all("checkout" in steps[i] for i in range(gate))                               # nothing before it but the checkout


@pytest.mark.parametrize("name", sorted(SIGNING))
def test_every_file_attached_was_signed_and_checked_by_the_script(name):
    release = workflow(name)["jobs"]["release"]
    joined = "\n".join(steps_text(release))
    assert "bash ../.github/scripts/sign_release_files.sh" in joined
    assert "sigstore/cosign-installer@881c63bd87e38389154debd8331404ce7ca8a3ab" in joined
    assert release["env"]["WORKFLOW"] == name and release["env"]["COMMIT"] == "${{ github.sha }}"
    assert "gh release create" in joined and "--draft --verify-tag" in joined and ".sigstore.json" in joined
    assert "git tag" not in text(name) and "git push" not in text(name)


def test_the_package_workflow_states_the_release_with_its_three_bills_of_materials():
    joined = "\n".join(steps_text(workflow("package.yml")["jobs"]["release"]))
    assert "release.py statement" in joined
    for sbom in ("./croom-*-room.cdx.json", "./croom_*_all.cdx.json", "./croom-dashboard-*.cdx.json"):
        assert sbom in joined
    assert "sign_release_files.sh ./*.deb ./*.cdx.json ./*.release.json" in joined
    jobs = workflow("package.yml")["jobs"]
    assert jobs["release"]["needs"] == ["build", "check", "sbom"]
    assert {(m["python"], m["arch"]) for m in jobs["room-sbom"]["strategy"]["matrix"]["include"]} == {
        ("3.11", "amd64"), ("3.13", "amd64"), ("3.11", "arm64"), ("3.13", "arm64")}
    room = "\n".join(steps_text(jobs["room-sbom"]))
    assert "pip\\\" install --no-input --disable-pip-version-check ." in room and "cyclonedx-bom==9.0.2" in room
    assert "sbom.py playwright" in room


def test_the_dashboard_image_is_built_and_listed_and_not_published():
    joined = "\n".join(steps_text(workflow("package.yml")["jobs"]["dashboard-sbom"]))
    assert "docker build -f deploy/dashboard/Dockerfile" in joined and "image-id" in joined
    assert "anchore/sbom-action@dfcb83b97731532d72be422cbc51ee64adb6fd56" in joined
    assert "docker push" not in text("package.yml") and "ghcr.io" not in text("package.yml")
    assert '"upload-release-assets": false' in joined


def test_the_image_workflow_writes_the_images_bill_of_materials_from_the_packed_image():
    joined = "\n".join(steps_text(workflow("image.yml")["jobs"]["build"]))
    assert 'bash image/build-image.sh --sbom \\"$image\\"' in joined
    assert "sign_release_files.sh ./*.img.xz ./*.cdx.json" in "\n".join(steps_text(workflow("image.yml")["jobs"]["release"]))


def test_the_door_sign_key_reaches_only_the_release_job_and_never_gradle():
    document = workflow("door-sign.yml")
    for name, job in document["jobs"].items():
        mentions = "secrets." in json.dumps(job) or "DOOR_SIGN_KEY" in json.dumps(job)
        assert mentions == (name == "release"), name
    build = "\n".join(steps_text(document["jobs"]["build"]))
    assert "assembleRelease" in build and "app-release-unsigned.apk" in build and "zipalign\\\" -c -P 16 4" in build
    assert "release.py door-sign-tag" in build and "--file android/door-sign/app/src/main/assets/people.tflite" in build
    release = "\n".join(steps_text(document["jobs"]["release"]))
    assert "gradlew" not in release
    assert "--out dist/app-release.apk" in release and "apksigner\\\" verify --print-certs" in release
    assert "umask 077" in release and "trap 'rm -f \\\"$keystore\\\"' EXIT" in release
    assert "SHA-256: $sum" in release                                                # what the TV Pi reads when GitHub states no digest
    assert document[True]["push"] == {"tags": ["door-sign-*"]}


def test_the_door_sign_release_job_refuses_unless_the_certificate_is_the_one_the_repository_pins():
    steps = workflow("door-sign.yml")["jobs"]["release"]["steps"]
    texts = [json.dumps(step) for step in steps]
    gate = next(i for i, step in enumerate(texts) if "release.py gate" in step)
    pin = next(i for i, step in enumerate(texts) if "release.py door-sign-pin" in step)
    key = next(i for i, step in enumerate(texts) if "secrets." in step)
    cert = next(i for i, step in enumerate(texts) if "release.py door-sign-cert" in step)
    keyless = next(i for i, step in enumerate(texts) if "cosign-installer" in step or "sign_release_files.sh" in step)
    attach = next(i for i, step in enumerate(texts) if "gh release" in step)
    # The pin is read before the key is decoded, the APK's certificate is compared to it before Sigstore signs or anything is attached.
    assert gate < pin < key < cert < keyless < attach
    assert "android/door-sign/release-certificate.sha256" in steps[pin]["run"] and "secrets." not in texts[pin]
    run = steps[cert]["run"]
    assert '"${tools}apksigner" verify --print-certs dist/app-release.apk > "$RUNNER_TEMP/apksigner-certs.txt"' in run
    assert ('python3 .github/scripts/release.py door-sign-cert android/door-sign/release-certificate.sha256 < "$RUNNER_TEMP/apksigner-certs.txt"'
            in run)
    assert "secrets." not in texts[cert]


def test_the_door_sign_build_tries_the_certificate_check_on_apksigners_real_output_with_a_throwaway_key():
    build = workflow("door-sign.yml")["jobs"]["build"]
    step = next(s for s in build["steps"] if "door-sign-cert" in s.get("run", ""))
    run = step["run"]
    assert "keytool -genkeypair" in run and "-dname CN=throwaway" in run and "grep 'SHA256:'" in run
    assert '"${tools}apksigner" sign --ks "$throwaway/key.jks"' in run and '"${tools}apksigner" verify --print-certs' in run
    assert 'release.py door-sign-cert "$throwaway/pin.sha256"' in run
    # and the pinned file never takes the throwaway key's APK
    assert "python3 .github/scripts/release.py door-sign-cert android/door-sign/release-certificate.sha256" in run
    assert "secrets." not in json.dumps(build) and "dist/app-release.apk" not in run


def refusal_block():
    """The build step's lines that require the pinned file to refuse the throwaway key's APK, from `status=0` to their `fi`."""
    run = next(s for s in workflow("door-sign.yml")["jobs"]["build"]["steps"] if "door-sign-cert" in s.get("run", ""))["run"]
    lines = run.splitlines()
    start = lines.index("status=0")
    return "\n".join(lines[start:lines.index("fi", start) + 1])


@pytest.mark.parametrize("script, passes", [
    ('echo "release: the APK is signed by the certificate x, not the one the repository pins" >&2; exit 1', True),   # a refusal
    ('echo "release: the APK is signed by the pinned certificate" ; exit 0', False),                                  # accepted
    ('echo "Traceback (most recent call last):" >&2; echo "IndexError" >&2; exit 1', False),                         # a crash
    ('echo "release: broken" >&2; exit 2', False),                                                                    # argparse's exit
])
def test_only_a_refusal_in_words_counts_as_the_pinned_file_refusing_the_throwaway_apk(tmp_path, script, passes):
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    python = bin_dir / "python3"
    python.write_text(f"#!/bin/bash\ncat > /dev/null\n{script}\n")
    python.chmod(0o755)
    (tmp_path / "throwaway").mkdir()
    (tmp_path / "throwaway" / "printed.txt").write_text("V3.0 Signer: certificate SHA-256 digest: " + "ab" * 32 + "\n")
    result = subprocess.run(["bash", "-e", "-c", refusal_block()], capture_output=True, text=True, cwd=tmp_path,
                            env={"PATH": f"{bin_dir}:/usr/bin:/bin", "throwaway": str(tmp_path / "throwaway")})
    assert (result.returncode == 0) == passes, result.stderr


def test_the_door_sign_app_lists_its_release_libraries_with_the_cyclonedx_plugin():
    gradle = (REPO / "android" / "door-sign" / "app" / "build.gradle").read_text(encoding="utf-8")
    assert 'id "org.cyclonedx.bom" version "3.6.1"' in gradle
    assert 'includeConfigs = ["releaseRuntimeClasspath"]' in gradle


def test_the_trusted_root_refresh_only_proposes():
    document = workflow("sigstore-trusted-root.yml")
    job = document["jobs"]["refresh"]
    # It pushes its own branch and tells the owner in an issue; the owner opens the pull request, which runs every check. It never
    # opens one itself: that would need the setting that lets every workflow's token approve pull requests.
    assert job["permissions"] == {"contents": "write", "issues": "write"}
    assert "id-token" not in text("sigstore-trusted-root.yml") and "pull-requests" not in text("sigstore-trusted-root.yml")
    joined = "\n".join(steps_text(job))
    assert "gh attestation trusted-root" in joined and "release.py trusted-root" in joined
    assert job["env"]["FILE"] == TRUSTED_ROOT
    assert 'git commit -m' in joined and '-- \\"$FILE\\"' in joined                      # it commits that one file
    assert "gh issue create" in joined and "gh issue comment" in joined and "/compare/main...$BRANCH" in joined
    assert "gh pr " not in joined
    assert "refs/heads/$BRANCH" in joined and job["env"]["BRANCH"] == "sigstore-trusted-root"
    assert document[True]["schedule"] and "workflow_dispatch" in document[True]


def test_no_workflow_runs_a_fork_s_pull_request_with_the_repository_s_rights():
    for path in sorted(WORKFLOWS.glob("*.yml")):
        document = workflow(path.name)
        triggers = document[True]
        names = triggers if isinstance(triggers, (list, str)) else list(triggers)
        assert "pull_request_target" not in names and "workflow_run" not in names, path.name
        if "pull_request" not in names:
            continue
        for job_name, job in document["jobs"].items():
            named = set(re.findall(r"secrets\.(\w+)", json.dumps(job))) - {"GITHUB_TOKEN"}
            if named:                                                                    # only a job a pull request never runs
                assert str(job.get("if", "")).startswith("github.ref_type == 'tag'"), (path.name, job_name)
                assert job.get("environment") == "release", (path.name, job_name)


def test_every_action_in_every_workflow_is_pinned_by_its_commit():
    for path in sorted(WORKFLOWS.glob("*.yml")):
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith(("uses:", "- uses:")):
                assert re.search(r"@[0-9a-f]{40} # v\d", line), (path.name, line)


def test_every_job_of_the_new_workflows_has_a_time_limit_and_checks_out_without_credentials():
    for name in ("door-sign.yml", "sigstore-trusted-root.yml", "package.yml", "image.yml"):
        for job_name, job in workflow(name)["jobs"].items():
            assert job.get("timeout-minutes"), (name, job_name)
            for step in job["steps"]:
                if str(step.get("uses", "")).startswith("actions/checkout@"):
                    assert step["with"]["persist-credentials"] is False, (name, job_name)


# --- The signing script, against a stand-in for cosign


@pytest.fixture
def stand_ins(tmp_path):
    """A cosign that records its arguments and, for sign-blob, writes the bundle the test chose; a python3 that is this one."""
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    log = tmp_path / "cosign.log"
    cosign = bin_dir / "cosign"
    cosign.write_text(f"""#!/bin/bash
echo "$*" >> {log}
if [[ "$1" == sign-blob ]]; then
    while [[ $# -gt 0 ]]; do [[ "$1" == --bundle ]] && cp "$BUNDLE_SOURCE" "$2"; shift; done
fi
exit "${{COSIGN_EXIT:-0}}"
""")
    python = bin_dir / "python3"
    python.write_text(f"#!/bin/sh\nexec {sys.executable} \"$@\"\n")
    for script in (cosign, python):
        script.chmod(script.stat().st_mode | stat.S_IXUSR)
    return bin_dir, log


def sign(tmp_path, stand_ins, files, certificate=None, **env):
    bin_dir, _ = stand_ins
    source = tmp_path / "bundle.json"
    source.write_text(json.dumps(bundle(certificate or croom_certificate())))
    return subprocess.run(["bash", str(SIGN), *map(str, files)], capture_output=True, text=True, cwd=tmp_path,
                          env={"PATH": f"{bin_dir}:/usr/bin:/bin", "BUNDLE_SOURCE": str(source), "WORKFLOW": "package.yml",
                               "TAG": "v2.4.0", "COMMIT": "a" * 40, "GH_REPO": "amirhmoradi/croom.to", **env})


def release_files(tmp_path):
    files = [tmp_path / "croom_2.4.0_all.deb", tmp_path / "croom-2.4.0.release.json"]
    for file in files:
        file.write_bytes(b"content")
    return files


def test_each_file_is_signed_then_verified_against_the_identity_and_again_against_the_rooms_trusted_root(tmp_path, stand_ins):
    files = release_files(tmp_path)
    result = sign(tmp_path, stand_ins, files)
    assert result.returncode == 0, result.stdout + result.stderr
    calls = stand_ins[1].read_text().splitlines()
    identity = "https://github.com/amirhmoradi/croom.to/.github/workflows/package.yml@refs/tags/v2.4.0"
    assert [c.split()[0] for c in calls] == ["sign-blob", "sign-blob", "verify-blob", "verify-blob", "verify-blob", "verify-blob"]
    assert calls[0] == f"sign-blob --yes --bundle {files[0]}.sigstore.json {files[0]}"
    for call in calls[2:]:
        assert f"--certificate-identity {identity}" in call and "--certificate-oidc-issuer https://token.actions.githubusercontent.com" in call
        assert "--certificate-github-workflow-repository amirhmoradi/croom.to" in call and f"--certificate-github-workflow-sha {'a' * 40}" in call
    assert f"--trusted-root {REPO / TRUSTED_ROOT}" in calls[3] and "--trusted-root" not in calls[2]
    assert all((Path(f"{file}.sigstore.json")).is_file() for file in files)
    assert "signed by package.yml on v2.4.0" in result.stdout


def test_a_bundle_made_in_another_environment_stops_the_script(tmp_path, stand_ins):
    result = sign(tmp_path, stand_ins, release_files(tmp_path), certificate=croom_certificate(oid23="production"))
    assert result.returncode == 1 and "environment" in result.stderr


def test_a_signature_cosign_does_not_verify_stops_the_script(tmp_path, stand_ins):
    result = sign(tmp_path, stand_ins, release_files(tmp_path), COSIGN_EXIT="1")
    assert result.returncode != 0


def test_the_script_refuses_without_its_settings_or_its_files(tmp_path, stand_ins):
    assert sign(tmp_path, stand_ins, []).returncode == 1
    result = sign(tmp_path, stand_ins, [tmp_path / "missing.deb"])
    assert result.returncode == 1 and "is not a file" in result.stderr
    env = {k: v for k, v in os.environ.items() if k != "TAG"}
    result = subprocess.run(["bash", str(SIGN), "x"], capture_output=True, text=True, env={"PATH": env["PATH"], "WORKFLOW": "package.yml"})
    assert result.returncode != 0
