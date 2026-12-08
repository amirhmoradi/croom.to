# Updates from a source you control, and a version you name

**Date:** 2026-12-07. **Status:** written before the code; revised after the keeper's review (12 items) with the lead's answers to
its open questions: the source is set by root only (the task's "Settings behind the PIN" is withdrawn). Roadmap item
`updates-from-your-mirror`.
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

### 3.1 The source is set by root, not from Settings

The root helper installs whatever the source serves, as root: pip builds the package (running its build code) and the new release's
helper then runs as root. Today the helper's only guard is that a commit is on `main` on GitHub. Its socket is root's and the room
group's, mode 660 (`src/croom/admin/server.py`), and the PIN is checked by the control service, which runs as the room's user: the
helper cannot tell a PIN-holder from that user. A source set from Settings would therefore reach the helper through the room's user,
and anyone who took over that user (through the meeting browser, for example) could name a source of their own and have root run it.
That would void the guard.

**So:** the source is a file only root writes, `/etc/croom/update-source.json`, set by a root command (section 4.1) or by the
installer. Settings › Software shows it, with the exact command to change it over SSH, and cannot change it; the fleet dashboard cannot
either. What this protects, and what it does not while the room's user has passwordless `sudo`, is in the threat model (section 6).

**What the helper requires before it reads the file:** `/etc/croom` is root's and writable by no one else (the installer makes it
root's, mode 755, `installer/install.sh`); the file is root's, a regular file (opened without following a link), and writable by no
one else. When the file is there and any of this is not so, the helper refuses every update ("The update source in
/etc/croom/update-source.json is not root's: fix it over SSH") and never falls back to GitHub. When the file is not there, the room
updates from GitHub and `main`, as today: deleting it is how root goes back to GitHub, and it drops the hold too (section 4.1 does it
with `--update-source github`). No helper job writes the file: `write_config` writes `config.yaml`, and `save_credential` writes only
the names in `CREDENTIAL_FILES` (`src/croom/admin/jobs.py`); a test holds that neither can write `update-source.json`.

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

### 3.3 URLs: HTTPS only, with the system's trusted authorities

- **The rules**, for `source`, `browser_download_host` and a `door_sign` URL alike: `https://` only. Refused: `http://`, `git://`,
  `ssh://`, `file://`, a URL with a user or password in it, a query or a fragment, more than 300 characters. Plain HTTP is refused
  because whoever is on the path would choose what root runs.
- **No sign-in.** The mirror must let the rooms read anonymously (most organizations limit it by network). A URL with credentials stays
  refused. If a sign-in is wanted later, it would be a root-only credentials file with a review of its own.
- **Authorities.** Croom ships no authority and changes no store. What each part trusts:
  - git (the helper's, the control service's, the table Pi agent's, and pip's `git+` clone) and Python's `urllib` (the door sign's
    manifest and APKs) check the system store (`/etc/ssl/certs`) on Debian and Raspberry Pi OS. A mirror under the organization's own
    authority works once root adds that authority to the system store (`/usr/local/share/ca-certificates/`, then
    `update-ca-certificates`).
  - **pip's HTTPS to the package index does not, by default**: it uses its own bundle (or, in some versions, the system's through
    `truststore`). The reference tells an organization with a private authority to put `cert = /etc/ssl/certs/ca-certificates.crt` in
    `/etc/pip.conf` beside its `index-url` (section 3.8).
  - **Playwright's download runs on Node**, which has its own list of authorities. When `browser_download_host` is set, the helper also
    sets `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt` for that step. The step runs as the room's user through
    `runuser -u <owner> -- env ...` (`src/croom/admin/update.py`), so both `PLAYWRIGHT_DOWNLOAD_HOST` and `NODE_EXTRA_CA_CERTS` go on
    that `env` line. Without `browser_download_host` the line is as it is today.
- **git's environment.** Every git command for a source, wherever it runs (the helper, the control service, pip's `git+` install, and
  the table Pi agent's fetch, `tools/kiosk_agent/croom_kiosk_agent.py`), runs with `GIT_ALLOW_PROTOCOL=https`,
  `GIT_TERMINAL_PROMPT=0` and `-c http.followRedirects=initial` (git's default, kept explicit), and the room's usual timeouts.
- **`branch`** follows git's own rules for a branch name, checked by a pattern (letters, digits, `.`, `_`, `/`, `-`; no `..`, no leading
  `-` or `/`, not ending in `.lock` or `/`; at most 100 characters), because it goes into a refspec. `hold`, when it is not a commit, is
  checked by the same pattern as a tag name.

### 3.4 "Newest", the titles between, and "on the branch", without GitHub's API

When a source is named, the control service and the helper each keep a bare clone of their own and ask git:

| Question | How |
|---|---|
| The newest commit | the clone is made once with `git clone --bare --filter=tree:0 --no-tags --single-branch --branch <branch> <source>` (its remote named `source`, a partial clone); then `git fetch source +refs/heads/<branch>:refs/remotes/source/<branch>` and `rev-parse` |
| Its title and date, and the titles between the running version and it | `git log --format=%H%x00%s%x00%cI <running>..<target>` (at most 50 and a count of the rest, as today) |
| Whether a commit is on the branch | `git merge-base --is-ancestor <commit> refs/remotes/source/<branch>`: exit 0 yes, 1 no; for 128, see below |
| What a tag names | `git fetch source +refs/tags/<tag>:refs/tags/<tag>`, then `rev-parse <tag>^{commit}`; a tag only, never a branch of that name |
| Whether a commit has this feature | `git cat-file -e <commit>:src/croom/settings/update_source.py` (section 3.5); with a filter of `tree:0` git fetches the trees it needs for that from the source |

`--filter=tree:0` fetches commits only (no files), which is all the first questions need. A server that does not allow filters (a plain
git server without `uploadpack.allowFilter`) is fetched whole: git falls back by itself. (git takes `--filter` only from a remote set up
as a partial clone's, hence the clone made once rather than fetches from the bare URL.)

**Exit 128 of `merge-base`.** In a partial clone, git asked about a commit it does not have may fetch it from the source by itself
(a lazy fetch). That is harmless: the answer is still computed from parents git checks against their hashes. But 128 then means either
"no such commit" or "the network or the repository failed". So the helper and the control service take 128 as "not on the branch" only
when a presence check says the commit is absent (`git cat-file -e <commit>^{commit}`, run with `GIT_NO_LAZY_FETCH=1`, which git 2.44 and
later honour; Debian bookworm has 2.39, where the check may fetch too, and a failure to fetch is then a failure, not an absence). Any
other 128 is "Can't check for updates right now".

**The clones, and git run as root.**

- The control service's clone is `/var/lib/croom/update-source.git`, in the room's user's data folder, run as that user, for what
  Settings shows. Answers are kept 10 minutes and a failure 1 minute, as GitHub's are; when the source does not answer the words stay
  "Can't check for updates right now".
- The helper's clone is `/var/lib/croom-admin/source.git`. git run as root in a repository someone else can write runs that person's
  commands (`core.fsmonitor`, `core.hooksPath`, hooks), so: `/var/lib/croom-admin` is root's, mode 700, as the installer makes it; before
  every git command the helper checks the folder and the clone as it checks a release (`_sealed` in `src/croom/admin/update.py`: root's,
  writable by no one else), and makes the clone again from nothing when it is not; and git runs with `-c core.hooksPath=/dev/null
  -c core.fsmonitor=false`. **The helper never runs git in `/var/lib/croom`**, which belongs to the room's user, and never takes the
  control service's word about a commit: it fetches and checks in its own clone, as it asks GitHub itself today.
- Both clones are made again from nothing when the source or branch in the file changes (the clone remembers the URL it was made for),
  so a commit of one source is never taken as on the branch of another.
- A new class `GitSource` in `src/croom/settings/` gives the answers `GitHub` gives (`newest`, `compare`, `on_branch`, `summary`), so the
  control service and the helper choose one or the other from the file and nothing else changes. `GitHub` stays as it is.

### 3.5 A version you name (the hold), and versions from before this change

`hold` is a tag or a full 40-character commit.

- **What it names.** A commit is itself; a tag is what the source says it names now, resolved as a tag and never as a branch (a branch
  can shadow a tag of the same name): in the clone as in 3.4, and with GitHub (no `source`) through GitHub's `git/ref/tags/<tag>`,
  following an annotated tag (`git/tags/<sha>`) to its commit. `commits/<ref>` is not used, since it also takes a branch name.
- **It must be on the branch.** The commit the hold names must be on `branch` of the source (GitHub's compare, as today, when there is
  no `source`); if it is not, or the tag is not there, Settings says "The version this room is held at, v2.4.0, is not on main of
  git.example.org" and offers no **Update**.
- **What Update offers then.** The held commit, and only it, to every TV Pi and table Pi not running it, whether it is newer or older
  than what the device runs. The TV Pi's card says "Held at v2.4.0 (abc1234)"; when the held commit is ahead, the titles between are
  listed as today; when it is behind, the card says "Older than the version this TV Pi runs" and the button reads **Move to v2.4.0**.
  **Update all** moves every TV Pi and table Pi to the held commit; it leaves the door signs to `door_sign`, which has versions of its
  own (version codes, not commits), as today. A device on the held commit shows "Up to date".
- **A tag that moves.** When the source moves a held tag, every device on the old commit is offered the new one and is no longer "Up to
  date"; nothing is installed until someone presses **Update**. A commit hold does not move: the reference says to hold a commit to stay
  exactly where you are.
- **The helper enforces it.** With a hold, the helper's `update` refuses any commit other than the one the hold names now, resolved in
  its own clone ("This room is held at v2.4.0 (abc1234): it installs that version only").
- **Versions from before this change.** A release built from a commit before this change has a helper, a control service and a kiosk
  agent that never read `/etc/croom/update-source.json`: on it, the hold is not enforced and the room asks GitHub again, so on a network
  without GitHub it could not update until someone reinstalled it over SSH. So, when the file names a source or a hold, the helper
  refuses a commit that lacks this feature (`git cat-file -e <commit>:src/croom/settings/update_source.py` in its own clone, or GitHub's
  `contents/src/croom/settings/update_source.py?ref=<commit>` when there is no `source`): "That version is from before updates from a
  mirror: it would update from GitHub again". The root command refuses such a `hold` the same way (4.1), and Settings does not offer one.
  The control service does the same for what it offers a table Pi when `branch` is not `main` (an older agent would fetch `main`). The
  feature lands in one change, so the one file stands for the helper, the control service and the agent together.
- **Switch back to** stays allowed, also with a hold: it is the room's way back from a version that does not start. When the release
  kept before is from before this change, switching back brings the room back to GitHub and `main`, until it is updated again from a
  helper that reads the file; the card says so before the button is pressed ("Switching back to 1a2b3c4 updates from GitHub again"), and
  the reference says so.
- **The table Pi takes any commit on its branch**, as today: the hold is held by the TV Pi's helper and by what the TV Pi offers. A TV
  Pi that someone took over could send the table Pi another commit on the branch; the table Pi checks only that it is on its own branch
  of its own source, which is today's guarantee. The reference says so. Giving the table Pi the hold too (`KIOSK_UPDATE_HOLD`) is later
  work, not this task.

### 3.6 The table Pi's agent

- Its source is its own, set by `install-kiosk.sh`, as today: `KIOSK_REPO_URL` (the clone's `origin`) and a new `KIOSK_BRANCH` (default
  `main`) written into the agent's `config.json` as `branch`. The TV Pi never tells the table Pi where to fetch from: a TV Pi that
  someone took over must not be able to make the table Pi run their code as root, which is why the table Pi checks commits itself today.
- `install-kiosk.sh` refuses a `KIOSK_REPO_URL` that does not follow the rules of 3.3 (the default is GitHub's, which does), and a
  branch that is not a branch name. Because an `origin` set by an older installer can be anything, **the agent checks too, at each
  update**: its `origin` (`git remote get-url origin`) must follow the rules of 3.3 and its `branch` must be a branch name, or it refuses
  ("This touch Pi's update source is not an https:// address: run install-kiosk.sh on it once more").
- The agent fetches `+refs/heads/<branch>:refs/remotes/origin/<branch>` with the environment of 3.3 (`GIT_ALLOW_PROTOCOL=https`,
  `GIT_TERMINAL_PROMPT=0`) and asks `merge-base --is-ancestor` against it. Its clone is a full one, as today: a fetch that fails is a failure
  ("Can't reach ..."), and after a fetch that worked, a commit the clone does not have is not on the branch. With the default it fetches `main` from GitHub and its words are today's ("Fetching main from
  GitHub", "Can't reach GitHub (...)", "That version is not on main on GitHub"); with another source they name its host and branch
  ("That version is not on stable of git.example.org").
- Its check-in tells the TV Pi its source URL and its branch (`"source": {"url", "branch"}`; a URL with credentials is refused, so it
  carries none). The TV Pi compares the whole URL, normalized (scheme and host in lower case, the default port dropped, a trailing `/`
  and a trailing `.git` dropped), with its own, and the branch: two repositories on one server do not match. When they do not, the
  touch Pi's card says "The touch Pi updates from https://github.com/amirhmoradi/croom.to, main; the TV Pi from
  https://git.example.org/it/croom.to, main: run install-kiosk.sh on it with KIOSK_REPO_URL" and offers no **Update** for it. An agent
  from before this change says nothing, and is taken as GitHub and `main`.

### 3.7 The door sign's APKs

`door_sign` is `"github"`, `"none"`, or the HTTPS URL of a manifest the organization serves next to the APKs. The format, with this
example, goes in the reference so an organization can write the file itself (a script that makes it from GitHub's releases is later
work):

```json
{"releases": [{"version_code": 12, "title": "Door sign 12", "date": "2026-12-01", "file": "door-sign-12.apk",
               "size": 4183022, "sha256": "<64 hex>"}]}
```

- `file` is relative to the manifest's URL (an absolute `https://` URL on the same host is taken too). `size` and `sha256` are required
  (GitHub states a digest by itself; a manifest has to). The TV Pi checks size, SHA-256 and that it is a zip, as it does now, and the
  panel checks package, version and signing key, as it does now.
- **Redirects.** Python's `urllib`, through its default opener (`download_url` in `src/croom/settings/apk.py`, `fetch_url` in
  `src/croom/settings/github.py`), follows a redirect from https to http. For the manifest and its APKs the TV Pi uses an opener that
  refuses a redirect to anything but `https://`. GitHub's path stays as it is.
- `"none"`: the door sign's card says "Door sign updates are off: no source for them is named" and **Update all** leaves the signs.
- The manifest is cached and fails as GitHub's answers do.

### 3.8 What an update still reaches (said, not hidden)

The source is where the room software comes from. Building a TV Pi release also reaches:

- **The Python package index** for the room software's libraries and the build tools (pip, setuptools, wheel). The helper's pip reads
  root's pip configuration (`/etc/pip.conf`), so an organization points it at its own index there (`index-url`), and, with a private
  authority, adds `cert = /etc/ssl/certs/ca-certificates.crt` (3.3). Croom does not write that file.
- **Playwright's download host** for the meeting browser. With `browser_download_host`, the helper sets `PLAYWRIGHT_DOWNLOAD_HOST`
  (Playwright's own setting for a mirror of its downloads) and `NODE_EXTRA_CA_CERTS` for that step (3.3).
- The table Pi's kiosk setup may install system packages (apt, from the system's own sources): out of scope.

The reference says this in the Software updates section, and the privacy page says "GitHub, or the mirror you name".

### 3.9 What stays as it is

With no `/etc/croom/update-source.json`: the same GitHub API calls, the same pip URL, the same words in the helper, the agent and the
page, the same door sign releases, the same `env` line for the browser step. The existing tests of `tests/unit/admin`,
`tests/unit/kiosk_agent`, `tests/unit/settings` and the docs are not changed; new tests sit beside them. Without
`CROOM_UPDATE_SOURCE`, the installer's steps, for a Raspberry Pi (`main`) and a PC (`main_pc`), stay byte-for-byte as they are.

## 4. What is built

### 4.1 Setting the source

```bash
sudo /opt/croom/venv/bin/python -m croom.admin --update-source https://git.example.org/it/croom.to.git --branch main --hold v2.4.0 \
     --door-sign none --browser-download-host https://mirror.example.org/playwright
sudo /opt/croom/venv/bin/python -m croom.admin --update-source github    # back to GitHub and main: the file is removed
sudo /opt/croom/venv/bin/python -m croom.admin --update-source show
```

The command checks every value (3.3), then uses **the helper's own clone and the same code as the update check**: the branch is there,
and with a hold, the hold names a commit (as a tag, 3.5) on the branch that has this feature. (`git ls-remote` alone cannot say whether a
commit is on a branch.) It refuses with the reason when anything is not so, and otherwise writes the file whole (temporary file, fsync,
rename in `/etc/croom`), root's, mode 644. The control service reads the file at each Software request (by its modification time): no
restart.

**The installer.** The command lives in the package, so the installer cannot run it before a release exists. With
`CROOM_UPDATE_SOURCE` (and `CROOM_UPDATE_BRANCH`, `CROOM_UPDATE_HOLD`, `CROOM_UPDATE_DOOR_SIGN`, `CROOM_UPDATE_BROWSER_DOWNLOAD_HOST`),
in both `main` and `main_pc`, in this order:

1. It checks the URL and the branch by the rules of 3.3 (in the shell), and settles `CROOM_REPO`: `CROOM_UPDATE_SOURCE` sets it to
   `git+<source>`; when both are given and `CROOM_REPO` is not `git+<source>`, it refuses both and stops before changing anything.
2. It finds the commit to build: the branch's newest from `git ls-remote <source> refs/heads/<branch>`, as it already does for GitHub
   (`main_commit` in `installer/install.sh`), or the hold's, from `git ls-remote <source> refs/tags/<hold> refs/tags/<hold>^{}` (the
   peeled one when there is one) or the hold itself when it is a commit.
3. It builds that commit as the first release, named by its commit (not `local-<seconds>`), with the environment of 3.3.
4. Before switching to it, it runs that release's `python -m croom.admin --update-source ...` with the same values, which makes all the
   checks above. If the command refuses, the installer removes the release, says the command's words, and stops: the room stays as it
   was (on a first install, there is no room yet).
5. It switches to the release, as it does today.

Without `CROOM_UPDATE_SOURCE` none of this runs, and a later run of the installer leaves an existing `/etc/croom/update-source.json`
as it is.

### 4.2 Code

- `src/croom/settings/update_source.py`: reading and checking the file and `/etc/croom` (`UpdateSource`: source, branch, hold,
  door_sign, browser_download_host; `is_default`), the URL and name rules, the URL normalization for comparing, the root command's
  writing. Its presence in a commit is the feature mark of 3.5.
- `src/croom/settings/git_source.py`: `GitSource` (3.4), with the git runner injected as `GitHub`'s fetch is; the 128 rule.
- `src/croom/settings/github.py`: a tag resolved as a tag (`git/ref/tags/...`), and the feature mark through `contents/...`, used only
  with a hold or a source; nothing else changes.
- `src/croom/admin/update.py`: the pip URL, the on-branch check, the hold, the feature mark and the words from the source; the clone's
  checks and git's `-c` options; the browser step's `env` line with a `browser_download_host`; the warning before **Switch back to**.
- `src/croom/admin/jobs.py` and `src/croom/control/service.py`: choose `GitHub` or `GitSource` from the file; the target is the hold
  or the newest; the source comparison for the table Pi.
- `src/croom/settings/apk.py`: a manifest source beside GitHub's releases, with its https-only redirects, and "none".
- `tools/kiosk_agent/croom_kiosk_agent.py`, `installer/install-kiosk.sh`: the branch, the `origin` check at each update, git's
  environment, the words, the check-in's `source`.
- `installer/install.sh`: section 4.1's steps, in `main` and `main_pc`, only with `CROOM_UPDATE_SOURCE`.
- `src/croom/control/static/settings-software.js`: "Updates from git.example.org, main" under the cards, with the command to change it
  over SSH; the hold; the source mismatch; the warning before **Switch back to**.

## 5. Testing, and what is verified

- Unit tests first, beside today's: the file's checks (each refused URL and branch, the file's and `/etc/croom`'s owner and mode, a
  link), that no helper job (`write_config`, `save_credential` with each name of `CREDENTIAL_FILES`) can write `update-source.json`, the
  hold (resolved as a tag, never a branch; a moved tag), the feature mark (an older commit refused as a target and as a hold), the 128
  rule, the helper's clone checks and git's `-c` options, the browser step's `env` line, the door sign manifest and its redirects, the
  agent's refspec, `origin` check, environment and words with a fake runner, the URL normalization.
- **A real git against a stand-in HTTPS git server:** a local bare repository served over HTTPS by `git http-backend` behind a small
  Python server with a test authority, in the test. `GitSource`, the helper's on-branch check and the agent's fetch are run with real
  git against it: newest, titles between, a commit on and off the branch, a commit the clone lacks, a moved tag, a tag and a branch of
  the same name, a force-pushed branch, a server that refuses filters (git's dumb HTTP protocol), a redirect to `http://`, and a plain
  `http://` URL refused before git runs. The test points git at the test authority with `GIT_SSL_CAINFO`; the system store itself is
  not exercised.
- The installer's steps are tested as its other steps are (functions run in a scratch folder with stand-ins), including the
  `CROOM_REPO` disagreement and a refused `--update-source`; the default path's tests stay as they are.
- The helper's pip install stays a fake command in the tests, as today; no test runs pip against the stand-in.
- **A run by hand against Forgejo in a container** (phase 2), recorded in the task notes: smart HTTP with filters, tags, a branch, a
  redirect, on a real forge. The verification table may then say "tested against a stand-in and Forgejo in a container".
- Not verified: a real organization's mirror, GitLab, a private authority in a real system store, pip or Playwright through an
  organization's mirror, a Raspberry Pi. The reference's verification table says so.

## 6. Threat model

**Who can change the source and the hold:** root on the TV Pi (the command, or the installer), and nobody through the room page or the
fleet dashboard (3.1). For the table Pi, root on the table Pi (`install-kiosk.sh`). The PIN holder can still press **Update**, to the
newest or held version only, and **Switch back to**.

**The room's user and `sudo`: the file protects nothing while that user has passwordless `sudo`.** Croom runs as the user who ran the
installer with `sudo` (`CROOM_USER="${SUDO_USER}"`, `installer/install.sh`). On Raspberry Pi OS that user usually keeps passwordless
`sudo` (`/etc/sudoers.d/010_pi-nopasswd`): then the room's user is root already, and anyone who takes it over can rewrite the file, or
do anything else as root. The root-only file is a boundary only once the administrator has removed that `sudo`. The reference says
this in so many words, beside the file, and no copy may imply more.

**What the room's user can do** (when it has no `sudo`): ask the helper for a commit on the branch of the source root named, or the
held one, with this feature, and switch back to the release kept before (which may be from before this change: 3.5).

**What a hostile or broken mirror could do** (or anyone who controls it, or the authority its certificate comes from):

- **Serve its own commit on the branch.** The TV Pi's helper and the table Pi's agent would install it as root: it runs as root. HTTPS
  stops anyone between the room and the mirror, not the mirror itself. This is today's trust in GitHub and in the project's account,
  moved to the mirror. **Commits are not signature-checked yet**: that is the roadmap idea `signed-releases`, out of scope here. Until
  then, the mirror is as trusted as root on every room that uses it.
- **Rewrite the branch** (force-push). The "on the branch" check is against what the mirror says now; nothing ties it to GitHub's
  history. The card says when the version a device runs is not on the branch any more ("The version this TV Pi runs is not on main of
  git.example.org"), so a person sees it.
- **Move a tag.** A tag hold follows it, and the devices are offered the new commit (3.5); a commit hold does not move.
- **Withhold updates or lie about the newest.** The rooms stay where they are, or are offered an older commit of the branch; nothing is
  installed without **Update**.
- **Answer slowly or hugely.** Every git command has the room's timeouts; commit titles are cut to 200 characters and shown as text.
- **Answer a lazy fetch** (3.4). The helper's partial clone may ask the mirror for a commit; what comes back is checked against its
  hash, and a failure is "Can't check", never "not on the branch".
- **Serve a hostile door sign APK.** The panel installs only an APK signed with the key of the app it runs, newer than it: the mirror
  can offer only genuine releases or none. It can make the TV Pi download up to 200 MB, kept two at a time, as GitHub could.
- **Redirect to another protocol or host.** git is allowed HTTPS only, and follows a redirect only on its first request; the door sign's
  manifest and APKs follow a redirect only to `https://`.

**Git run as root** (3.4): only in the helper's own folder, root's and mode 700, checked before each command, with hooks and
`fsmonitor` off; never in a folder the room's user can write.

**Not covered:** the libraries from the package index and the meeting browser from Playwright's host are trusted as they are today;
the commit's content is bound to its name by git's object hashes (SHA-1 in today's repository).

## 7. What the reference will say (planned sentences, phase 2)

- The source, branch and hold are set by root over SSH with `python -m croom.admin --update-source`, kept in
  `/etc/croom/update-source.json`; Settings shows them and cannot change them.
- "Croom runs as the user who ran the installer with `sudo`. On Raspberry Pi OS that user usually keeps passwordless `sudo`: then the
  room's user is root already, and the update source file protects nothing until the administrator removes that."
- **Switch back to** a release from before this change brings the room back to GitHub and `main`.
- The table Pi takes any commit on its own branch of its own source; the hold is held by the TV Pi.
- With a hold, **Update all** leaves the door signs to `door_sign`; a held tag that moves is offered again.
- The door sign manifest's format, with its example; what an update still reaches (the package index, with `/etc/pip.conf`'s
  `index-url` and `cert`; Playwright's host); the verification row.

## 8. Answers to the review's questions (2026-12-07)

1. The source and the hold are set by root only (3.1), approved by the lead; the task's "Settings behind the PIN" is withdrawn.
2. A mirror that needs a sign-in: left out; anonymous read, limited by network (3.3).
3. The hold on the table Pi: later work (`KIOSK_UPDATE_HOLD`), not this task (3.5).
4. A script that makes the door sign manifest: later; the format goes in the reference (3.7).
5. The run by hand against Forgejo in a container: yes, in phase 2 (5).
