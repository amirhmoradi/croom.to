# Updates from a source you control, and a version you name

**Date:** 2026-12-07. **Status:** written before the code; awaits review. Roadmap item `updates-from-your-mirror`.
**Builds on:** `2026-10-29-room-settings-design.md`, section 6 (versions are commits of `main` on GitHub; releases beside the running
one; the table Pi checks a commit itself rather than take the TV Pi's word), `2026-11-29-system-package-design.md` (the package owns
nothing under `/opt/croom`; the helper updates the releases).

## 1. Intent

Today a room's versions are the commits of `main` on GitHub (`amirhmoradi/croom.to`). Settings › Software asks GitHub's API for the
newest commit and the titles between, the TV Pi's root helper installs `git+https://github.com/amirhmoradi/croom.to.git@<commit>`
after GitHub's compare API says the commit is on `main`, the table Pi's agent fetches `main` from GitHub into its own clone, and the
door sign's APKs are GitHub release assets. Nothing is installed until someone presses **Update**.

An organization whose rooms may not reach GitHub runs a mirror of the repository on its own network (Forgejo, Gitea, GitLab, or a
plain git server over HTTPS). It needs to:

1. point its rooms at that mirror, and at a branch of it;
2. hold its rooms at a version it has looked at (a tag or a commit), so that **Update** offers that version and no other;
3. know what else an update still reaches, so it can mirror that too or allow it.

A room that changes nothing behaves exactly as it does today: GitHub, `main`, GitHub's API, the same words.

## 2. Where GitHub is wired in today (each takes the source)

| Place | Today |
|---|---|
| `src/croom/admin/update.py` | `REPO_URL` (GitHub); pip installs `git+REPO_URL@<commit>`; refuses "That version is not on main on GitHub" after `Host.github.on_branch` |
| `src/croom/settings/github.py` | `REPO`, `BRANCH = "main"`, `API`: newest commit, compare (titles between), releases, through GitHub's REST API without a sign-in |
| `src/croom/control/service.py` | `GET /api/settings/software` (summary per device), **Update** and **Update all** (to `newest`) |
| `src/croom/settings/apk.py` | the door sign's releases from GitHub's releases API; the APK from `github.com/<repo>/releases/download/<tag>/app-release.apk` |
| `tools/kiosk_agent/croom_kiosk_agent.py` | fetches `+refs/heads/main:refs/remotes/origin/main` from its clone's `origin`, then `merge-base --is-ancestor` |
| `installer/install-kiosk.sh` | sets that `origin` to `KIOSK_REPO_URL` (GitHub by default) |
| `installer/install.sh` | `CROOM_REPO` (any pip source; a release from a source other than GitHub is named `local-<seconds>`) |
| `src/croom/control/static/settings-software.js` | "Newest", the titles between, **Update**, **Update all** |

## 3. Decisions, each with its reason

### 3.1 The source is set by root, not from Settings (decision for the reviewer)

The task proposed Settings behind the PIN. This spec proposes otherwise, and asks the reviewer to choose.

The root helper installs whatever the source serves, as root: pip builds the package (running its build code) and the new release's
helper then runs as root. Today the room's user (the account `croom.service` runs as, which also runs the meeting browser) can ask the
helper only for a commit that is on `main` on GitHub. If the source were a Settings setting, it would reach the helper through the room's
user (the PIN is checked by the control service, which runs as that user; the helper cannot tell a PIN-holder from the room's user). So
anyone who took over the room's user, through the meeting browser for example, could name a source of their own and have root run it.
That turns any weakness in the room software into root on the TV Pi and on the table Pi.

**Proposed:** the source is a file only root writes, `/etc/croom/update-source.json` (root:root, mode 644), set by a root command
(section 4.1) or by the installer. Settings › Software shows it and cannot change it. The helper uses the file only when it is root's,
a regular file, and writable by no one else; otherwise it refuses every update ("The update source in /etc/croom/update-source.json is
not root's: fix it over SSH") and never falls back to GitHub.

**The alternative**, if the reviewer prefers the convenience: a helper job `set_update_source`, called from Settings › Software
behind the PIN, writing the same file. Its cost is the escalation above, which the threat model (section 6) would then have to state.
(On a Raspberry Pi OS whose first user keeps its passwordless `sudo`, and the room runs as that user, the room's user is root already
and the difference is small; it matters on a computer whose administrator removed that.)

### 3.2 One file holds the whole update policy

```json
{
  "source": "https://git.example.org/it/croom.to.git",
  "branch": "main",
  "hold": "v2.4.0",
  "door_sign": "https://git.example.org/it/croom-door-sign/door-sign.json",
  "browser_download_host": "https://mirror.example.org/playwright"
}
```

Every key is optional; a missing file is today's behavior. `source` absent means GitHub (and its API, unchanged); `branch` absent means
`main`; `hold` absent means the newest commit of the branch; `door_sign` absent means GitHub's releases when the source is GitHub, and
`"none"` when a source is named (an organization that names a mirror does not want its door signs to reach GitHub behind its back);
`browser_download_host` absent means Playwright's own.

Why the hold lives here and not in `config.yaml`: the hold is the IT team's policy, as the source is, and set by the same people. Kept
in a root file, the helper can enforce it (section 3.5); kept in `config.yaml`, which the room's user writes, it would be a preference
the helper could not enforce, since that user can already ask the helper for any commit on the branch.

### 3.3 The source: a git URL over HTTPS, with the system's trusted authorities

- `https://` only. Refused: `http://`, `git://`, `ssh://`, `file://`, a URL with a user or password in it, a query or a fragment, more
  than 300 characters. Plain HTTP is refused because whoever is on the path would choose what root runs.
- Certificates are checked against the system's store (`/etc/ssl/certs`), which git and Python's `urllib` both use on Debian and
  Raspberry Pi OS. A mirror under the organization's own authority works once root adds that authority to the system store
  (`/usr/local/share/ca-certificates/`, then `update-ca-certificates`). Croom ships no authority and changes no store.
- No credentials in this version: the mirror must let the rooms read anonymously (most organizations limit it by network). Open
  question 2.
- Every git command for the source runs with `GIT_ALLOW_PROTOCOL=https`, `GIT_TERMINAL_PROMPT=0`, `-c http.followRedirects=initial`
  (git's default, kept explicit), `--no-tags`, and the room's usual timeouts. pip's `git+` install gets the same environment.
- `branch` follows git's own rules for a branch name, checked by a pattern (letters, digits, `.`, `_`, `/`, `-`; no `..`, no leading
  `-` or `/`, not ending in `.lock` or `/`; at most 100 characters), because it goes into a refspec.

### 3.4 "Newest", the titles between, and "on the branch", without GitHub's API

When a source is named, both the control service and the helper keep a bare clone of their own and ask git:

| Question | How |
|---|---|
| The newest commit | the clone is made once with `git clone --bare --filter=tree:0 --no-tags --single-branch --branch <branch> <source>` (its remote named `source`, a partial clone); then `git fetch source +refs/heads/<branch>:refs/remotes/source/<branch>` and `rev-parse` |
| Its title and date, and the titles between the running version and it | `git log --format=%H%x00%s%x00%cI <running>..<target>` (at most 50 and a count of the rest, as today) |
| Whether a commit is on the branch | `git merge-base --is-ancestor <commit> refs/remotes/source/<branch>` (exit 0 yes, 1 no; 128 for a commit the clone lacks, which is "no") |
| What a tag names | `git fetch source +refs/tags/<tag>:refs/tags/<tag>`, then `rev-parse <tag>^{commit}` |

`--filter=tree:0` fetches commits only (no files), which is all these questions need. A server that does not allow filters (a plain git
server without `uploadpack.allowFilter`) is fetched whole: git falls back by itself. (git takes `--filter` only from a remote set up
as a partial clone's, hence the clone made once rather than fetches from the bare URL.)

- The control service's clone is `/var/lib/croom/update-source.git` (the room's user's), for what Settings shows. Answers are kept 10
  minutes and a failure 1 minute, as GitHub's are; when the source does not answer the words stay "Can't check for updates right now".
- The helper's clone is `/var/lib/croom-admin/source.git` (root's, in its own folder). The helper never takes the control service's word
  about a commit: it fetches and checks in its own clone, as it asks GitHub itself today.
- Both clones are made again from nothing when the source or branch in the file changes (the clone remembers the URL it was made for),
  so a commit of one source is never taken as on the branch of another.
- A new class `GitSource` in `src/croom/settings/` gives the answers `GitHub` gives (`newest`, `compare`, `on_branch`, `summary`), so the
  control service and the helper choose one or the other from the file and nothing else changes. `GitHub` stays as it is.

### 3.5 A version you name (the hold)

`hold` is a tag (git's rules for a ref name, as for `branch`) or a full 40-character commit.

- **What it names.** A commit is itself; a tag is what the source says it names now. A tag that the source moves moves the hold:
  the file's comment in the reference says to hold a commit to stay exactly where you are.
- **It must be on the branch.** The commit the hold names must be on `branch` of `source`; if it is not, or the tag is not there,
  Settings says "The version this room is held at, v2.4.0, is not on main of git.example.org" and offers no **Update**.
- **What Update offers then.** The held commit, and only it, to every device not running it, whether it is newer or older than what the
  device runs. The TV Pi's card says "Held at v2.4.0 (abc1234)"; when the held commit is ahead, the titles between are listed as today;
  when it is behind, the card says "Older than the version this TV Pi runs" and the button reads **Move to v2.4.0**. **Update all**
  moves every device to the held commit. A device on it shows "Up to date".
- **The helper enforces it.** With a hold, the helper's `update` refuses any commit other than the one the hold names now, resolved in
  its own clone ("This room is held at v2.4.0 (abc1234): it installs that version only"). **Switch back to** stays allowed: it is the
  room's way back from a version that does not start, and the release was built under an earlier choice.
- **A hold works with GitHub too** (no `source`): the tag or commit is resolved with GitHub's API (`commits/<ref>`), and the same rules
  apply.
- **The table Pi takes any commit on its branch**, as today: the hold is held by the TV Pi's helper and by what the TV Pi offers. A TV
  Pi that someone took over could send the table Pi another commit on the branch; the table Pi checks only that it is on the branch, as
  it checks today that a commit is on `main`. (Giving the table Pi the hold too would need install-kiosk.sh to write it: open question 3.)

### 3.6 The table Pi's agent

- Its source is its own, set by `install-kiosk.sh`, as today: `KIOSK_REPO_URL` (the clone's `origin`) and a new `KIOSK_BRANCH` (default
  `main`) written into the agent's `config.json` as `branch`. The TV Pi never tells the table Pi where to fetch from: a TV Pi that
  someone took over must not be able to make the table Pi run their code as root, which is why the table Pi checks commits itself today.
- `install-kiosk.sh` refuses a `KIOSK_REPO_URL` that is not `https://` (the default is GitHub's, which is), and a branch that is not a
  branch name.
- The agent fetches `+refs/heads/<branch>:refs/remotes/origin/<branch>` and asks `merge-base --is-ancestor` against it. With the
  default it fetches `main` from GitHub and its words are today's ("Fetching main from GitHub", "Can't reach GitHub (...)", "That version
  is not on main on GitHub"); with another source they name its host and branch ("That version is not on stable of git.example.org").
- Its check-in tells the TV Pi its source's host and its branch (`"source": {"host", "branch"}`). When they are not the TV Pi's,
  the touch Pi's card says "The touch Pi updates from github.com, main; the TV Pi from git.example.org, main: run install-kiosk.sh on it
  with KIOSK_REPO_URL" and offers no **Update** for it. An agent from before this change says nothing, and is taken as GitHub and
  `main` (which it is).

### 3.7 The door sign's APKs

`door_sign` is `"github"`, `"none"`, or the HTTPS URL of a manifest the organization serves next to the APKs:

```json
{"releases": [{"version_code": 12, "title": "Door sign 12", "date": "2026-12-01", "file": "door-sign-12.apk",
               "size": 4183022, "sha256": "<64 hex>"}]}
```

- `file` is relative to the manifest's URL (an absolute `https://` URL on the same host is taken too). `size` and `sha256` are required
  (GitHub states a digest by itself; a manifest has to). The TV Pi checks size, SHA-256 and that it is a zip, as it does now, and the
  panel checks package, version and signing key, as it does now.
- `"none"`: the door sign's card says "Door sign updates are off: no source for them is named" and **Update all** leaves the signs.
- The manifest is cached and fails as GitHub's answers do. A small script to make the manifest from GitHub's releases, for the
  organization's mirroring job, is open question 4.

### 3.8 What an update still reaches (said, not hidden)

The source is where the room software comes from. Building a TV Pi release also reaches:

- **The Python package index** for the room software's libraries and the build tools (pip, setuptools, wheel). The helper's pip reads
  root's pip configuration (`/etc/pip.conf`), so an organization points it at its own index there (`index-url`). Croom does not write it.
- **Playwright's download host** for the meeting browser. With `browser_download_host`, the helper sets `PLAYWRIGHT_DOWNLOAD_HOST` for
  that step (Playwright's own setting for a mirror of its downloads).
- The table Pi's kiosk setup may install system packages (apt, from the system's own sources): out of scope.

The reference says this in the Software updates section, and the privacy page says "GitHub, or the mirror you name".

### 3.9 What stays as it is

With no `/etc/croom/update-source.json`: the same GitHub API calls, the same pip URL, the same words in the helper, the agent and the
page, the same door sign releases. The existing tests of `tests/unit/admin`, `tests/unit/kiosk_agent`, `tests/unit/settings` and the
docs are not changed; new tests sit beside them. The installer writes no file unless it is given `CROOM_UPDATE_SOURCE`; a Raspberry
Pi's and a PC's steps are otherwise as they were.

## 4. What is built

### 4.1 Setting the source

```bash
sudo /opt/croom/venv/bin/python -m croom.admin --update-source https://git.example.org/it/croom.to.git --branch main --hold v2.4.0 \
     --door-sign none --browser-download-host https://mirror.example.org/playwright
sudo /opt/croom/venv/bin/python -m croom.admin --update-source github    # back to GitHub and main: the file is removed
sudo /opt/croom/venv/bin/python -m croom.admin --update-source show
```

It checks every value (section 3.3), asks the source (`git ls-remote`) whether the branch is there and, with a hold, whether it names a
commit on the branch, refuses with the reason when it is not, and writes the file whole (temporary file, fsync, rename), root's, mode
644. The control service reads the file at each Software request (by its modification time): no restart. The installer runs the same
command when given `CROOM_UPDATE_SOURCE` (and `CROOM_UPDATE_BRANCH`, `CROOM_UPDATE_HOLD`), and then builds the first release from that
source at the branch's newest (or held) commit, named by its commit, instead of a `local-<seconds>` release.

### 4.2 Code

- `src/croom/settings/update_source.py`: reading and checking the file (`UpdateSource`: source, branch, hold, door_sign,
  browser_download_host; `is_default`), the root command's writing.
- `src/croom/settings/git_source.py`: `GitSource` (section 3.4), with the git runner injected as `GitHub`'s fetch is.
- `src/croom/admin/update.py`: the pip URL, the on-branch check, the hold and the words from the source; `PLAYWRIGHT_DOWNLOAD_HOST`.
- `src/croom/admin/jobs.py` and `src/croom/control/service.py`: choose `GitHub` or `GitSource` from the file; the target is the hold
  or the newest.
- `src/croom/settings/apk.py`: a manifest source beside GitHub's releases, and "none".
- `tools/kiosk_agent/croom_kiosk_agent.py`, `installer/install-kiosk.sh`: the branch, the words, the check-in's `source`.
- `src/croom/control/static/settings-software.js`: "Updates from git.example.org, main" under the cards; the hold; the source mismatch.

## 5. Testing, and what is verified

- Unit tests first, beside today's: the file's checks (each refused URL and branch, ownership and mode), the hold, the words, the door
  sign manifest, the agent's refspec and words with a fake runner.
- **A real git against a stand-in HTTPS git server:** a local bare repository served over HTTPS by `git http-backend` behind a small
  Python server with a test authority, in the test. `GitSource`, the helper's on-branch check and the agent's fetch are run with real
  git against it: newest, titles between, a commit on and off the branch, a moved tag, a force-pushed branch, a server that refuses
  filters (git's dumb HTTP protocol), and a plain `http://` URL refused before git runs. The test points git at the test authority
  with `GIT_SSL_CAINFO`; the system store itself is not exercised.
- The helper's pip install stays a fake command in the tests, as today; no test runs pip against the stand-in.
- One run by hand against Forgejo in a container (recorded in the task notes), as Jitsi was, if the reviewer wants it.
- Not verified: a real organization's mirror, GitLab, a private authority in a real system store, a Raspberry Pi. The reference's
  verification table says so.

## 6. Threat model

**Who can change the source and the hold:** root on the TV Pi (the command, or the installer), and nobody through the room page
(section 3.1). For the table Pi, root on the table Pi (`install-kiosk.sh`). The PIN holder can still press **Update**, to the newest
or held version only, and **Switch back to**.

**What a hostile or broken mirror could do** (or anyone who controls it, or the authority its certificate comes from):

- **Serve its own commit on the branch.** The TV Pi's helper and the table Pi's agent would install it as root: it runs as root. HTTPS
  stops anyone between the room and the mirror, not the mirror itself. This is today's trust in GitHub and in the project's account,
  moved to the mirror. **Commits are not signature-checked yet**: that is the roadmap idea `signed-releases`, out of scope here. Until
  then, the mirror is as trusted as root on every room that uses it.
- **Rewrite the branch** (force-push). The "on the branch" check is against what the mirror says now; nothing ties it to GitHub's
  history. The card says when the version a device runs is not on the branch any more ("The version this TV Pi runs is not on main of
  git.example.org"), so a person sees it.
- **Move a tag.** A tag hold follows it (section 3.5); a commit hold does not.
- **Withhold updates or lie about the newest.** The rooms stay where they are, or are offered an older commit of the branch; nothing is
  installed without **Update**.
- **Answer slowly or hugely.** Every git command has the room's timeouts; commit titles are cut to 200 characters and shown as text.
- **Serve a hostile door sign APK.** The panel installs only an APK signed with the key of the app it runs, newer than it: the mirror
  can offer only genuine releases or none. It can make the TV Pi download up to 200 MB, kept two at a time, as GitHub could.
- **Redirect to another protocol or host.** git is allowed HTTPS only, and follows a redirect only on its first request.

**What the room's user can do** (unchanged unless the alternative of 3.1 is chosen): ask the helper for a commit on the branch of the
source root named, or the held one, and switch back.

**Not covered:** the libraries from the package index and the meeting browser from Playwright's host are trusted as they are today;
the commit's content is bound to its name by git's object hashes (SHA-1 in today's repository).

## 7. Open questions for the reviewer

1. Section 3.1: the source and the hold set by root (proposed), or from Settings behind the PIN?
2. A mirror that needs a sign-in to read: left out (anonymous read only). Wanted now?
3. Should `install-kiosk.sh` also take the hold, so the table Pi enforces it itself?
4. A script that makes the door sign manifest from GitHub's releases, for the organization's mirroring job: in this task or later?
5. The Forgejo-in-a-container run by hand (section 5): wanted?
