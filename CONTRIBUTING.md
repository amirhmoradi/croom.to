# Contributing to Croom

Thank you for considering it. Bug reports, fixes, documentation, tests and reports from hardware we do not have are all
welcome. A report that says "I tried Croom on this TV, this camera, this PC, and here is what happened" is worth a great
deal: much of Croom is verified against stand-ins only, and the reference says exactly
[what is verified, and what is not](docs/reference.md#what-is-verified-and-what-is-not).

- [What is where](#what-is-where)
- [Set up to develop](#set-up-to-develop)
- [Rules that are easy to break](#rules-that-are-easy-to-break)
- [Tests](#tests)
- [What CI runs](#what-ci-runs)
- [Documentation](#documentation)
- [Reporting a bug, suggesting a feature](#reporting-a-bug-suggesting-a-feature)
- [Pull requests](#pull-requests)

Be respectful, be constructive, and be patient with people who are new. Security problems are reported privately, not in
an issue: see [SECURITY.md](SECURITY.md).

Questions, ideas and reports of what you installed Croom on go to [Discussions](https://github.com/amirhmoradi/croom.to/discussions); bugs go to [Issues](https://github.com/amirhmoradi/croom.to/issues). How we treat each other in both is in the [code of conduct](CODE_OF_CONDUCT.md).

## What is where

```
croom.to/
├── src/
│   ├── croom/                  # The room device's agent (Python)
│   │   ├── core/               # Agent, config, service framework
│   │   ├── control/            # The room page, the door sign, the TV page and their API
│   │   ├── meeting/            # Zoom (Meeting SDK), Google Meet, Jitsi Meet and Teams (ACS), the TV's browser page
│   │   ├── calendar/           # Google Calendar, a Microsoft 365 room mailbox, bookings made at the room
│   │   ├── tv/                 # TV control (one adapter per brand), the touchpad
│   │   ├── devices/            # Camera, speaker, microphone, Auto framing, counting people
│   │   ├── settings/           # Settings behind the PIN, check-in of the other devices
│   │   ├── admin/              # The root helper: config, restarts, updates, Wi-Fi
│   │   ├── laptop/, scores/    # Laptop mode; the door sign's football scores
│   │   ├── dashboard/client.py # The room's connection to the dashboard
│   │   └── ...                 # ai/, security/, provisioning/, monitoring/, installer/, ui/:
│   │                           # first-prototype code that nothing uses
│   ├── croom-ui/               # The first prototype's Qt touch UI: not used
│   └── croom-dashboard/        # The fleet dashboard
│       ├── backend/            # Node.js API and WebSocket
│       └── frontend/           # React app
├── android/door-sign/          # The door sign app for wall panels (Java)
├── tools/kiosk_agent/          # The table Pi's agent (standard library only)
├── installer/                  # install.sh (room), install-kiosk.sh (table), install-dashboard.sh
├── packaging/                  # The room's installer as a .deb: build-deb.sh, croom-setup, what apt remove does
├── image/                      # The SD card image for a Raspberry Pi: build-image.sh, the first-start script and unit
├── deploy/                     # Room configs, the dashboard under Docker Compose and Helm, Zoom review paperwork
├── docs/                       # Reference, quick start, guides, design specs; also the published website
├── site/                       # The croom.to website's source (it has its own AGENTS.md and README)
└── tests/                      # The test suite
```

Do not build on the first-prototype folders, do not describe them as features, and do not fix their tests in passing.
[AGENTS.md](AGENTS.md) says the same to coding agents, in one page.

## Set up to develop

### Prerequisites

- **Python 3.11+** installed
- **Build tools on Linux**: `sudo apt-get install -y python3-dev gcc libc6-dev` (`pip install -e ".[dev]"` compiles `evdev`, which makes the room Pi's
  virtual mouse and has no wheel: it needs Python's headers, a compiler and the C library's headers, which `gcc` only recommends. It is not
  installed on macOS or Windows)
- **Node.js 20.19 or newer**, for the dashboard
- **JDK 17 and the Android SDK**, only for the door sign app
- **Bun**, only for the website

### The room software

```bash
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]" pytest-xdist && .venv/bin/playwright install chromium
.venv/bin/croom -v -c ~/.config/croom/config.yaml     # the room page is then at http://localhost:8080/
```

A config to start from is `deploy/rooms/room-1.yaml`. On a machine without a screen, run the agent under `xvfb-run`: it
opens the TV's browser page when it starts. The table screen, the door sign and the TV page are plain web pages the
agent serves from `src/croom/control/static`: open `http://localhost:8080/`, `/sign` and `/tv`. There is nothing to
build.

### The dashboard

```bash
docker run -d --name croom_postgres -e POSTGRES_USER=croom -e POSTGRES_PASSWORD=croom -e POSTGRES_DB=croom \
  -p 127.0.0.1:5432:5432 -v croom_pgdata:/var/lib/postgresql/data --restart unless-stopped postgres:16-alpine
cd src/croom-dashboard/backend && npm install
echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env      # the backend does not start without a secret of 32 characters or more
npm run dev                                            # API and WebSocket on :3001
cd ../frontend && npm install && npm run dev           # web app on :3000
```

The reference has the rest: [Run the dashboard](docs/reference.md#run-the-dashboard).

### The door sign app, the website

```bash
(cd android/door-sign && ./gradlew testDebugUnitTest)                                   # android/door-sign/README.md has the rest
(cd site && bun install --frozen-lockfile && bun test && bun run build)                 # site/README.md and site/AGENTS.md first
```

## Rules that are easy to break

1. **Never let a test run a privileged command.** The room software restarts services, reboots and changes Wi-Fi
   through `sudo`, `systemctl` and `nmcli`. Every test fakes them. A test that reaches the real thing can restart the
   machine it runs on. Before you run the suite on a machine you keep, put refusing stand-ins for those commands first
   on `PATH`, as CI does:

   ```bash
   mkdir -p /tmp/refuse
   for command in sudo shutdown reboot poweroff halt systemctl apt-get nmcli; do
     printf '#!/bin/sh\necho "refused during tests: %s $*" >&2\nexit 97\n' "$command" > /tmp/refuse/$command
     chmod +x /tmp/refuse/$command
   done
   export PATH=/tmp/refuse:$PATH
   ```

2. **The documentation is tested.** `tests/unit/docs` holds `docs/reference.md`, the guides and `deploy/` to the code:
   sentences, numbers, routes, file names, and every relative link. Change a documented behaviour and its sentence
   together, and expect to update a test's needle to the new true sentence. Never delete a check to get past it.
3. **`tests/known_failures.txt` is the only list of tolerated failures.** Do not add to it to make a change pass.
   Delete a line when its test passes.
4. **Say what is true.** Zoom and Google Meet are supported, and Jitsi Meet on a server the room names (tested against a stand-in
   and a self-hosted server in containers, never in a real room). Teams is joined through the organization's own Azure
   Communication Services resource, tested against a stand-in for Microsoft's library and never in a real Teams meeting; Webex
   is not supported. The room's pages are open on the
   local network over plain HTTP, and HTTPS protects only a screen that trusts the room's own authority. Anything verified
   against a stand-in only says so where it is claimed. Do not write copy that promises more than
   `docs/reference.md` does.
5. **Every screen of the room page must fit 1280 by 800 without scrolling.** The page tests measure it.
6. **The name is Croom**, in text and in identifiers.
7. **Never commit a real token, key or secret**, and never a `core` file: rendering a guide or running the browser
   tests can leave one in the repository's root.

## Tests

```bash
# Everything, in one process: over an hour. One test stalls and is left out.
.venv/bin/pytest -q -p no:cacheprovider --deselect tests/unit/video/test_v4l2_camera.py::TestV4L2Camera::test_start

# What you usually want: the folder you changed, and the documentation's tests
.venv/bin/pytest -q -p no:cacheprovider tests/unit/settings tests/unit/docs

# The slow browser tests of the room page, in parallel
.venv/bin/pytest -q -n 4 tests/unit/control/test_page.py

# The dashboard, and the door sign app
(cd src/croom-dashboard/backend && npm ci && npm test && npm run build)
(cd src/croom-dashboard/frontend && npm ci && npm run build)
(cd android/door-sign && ./gradlew testDebugUnitTest)
```

Tests that open a browser need a screen: on a machine without one, put `xvfb-run -a` in front.

**Which tests must pass.** The room software's: `tests/unit/control`, `calendar`, `deploy`, `installer`, `image`, `settings`,
`admin`, `kiosk_agent`, `tv`, `meeting`, `devices`, `laptop`, `scores`, `core` and `docs`. Some tests written for the
project's first prototype (under `ai`, `audio`, `dashboard`, `monitoring` and a few others) still fail, because the
code they describe never ran; do not add to them. A few page tests depend on the machine's fonts.
`tests/known_failures.txt` lists every test that is known to fail and why; they are reported as expected failures, and
anything else that fails makes the run fail. The list should only get shorter.

**New work is built test-first**, against stand-ins for what a test cannot have: a TV, NetworkManager, systemd, GitHub,
Microsoft Graph. Say in the documentation what was run against the real thing and what was not.

**The installers** are run for real in containers, never on a machine you keep (the script refuses to run outside
one): `docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh`, with
`ubuntu:24.04` for Ubuntu, and `kiosk`, `quick` or `package` after the script's name for the table screen, the quick
start or the package (`packaging/`: built with `bash packaging/build-deb.sh`, which needs `dpkg-deb` only and installs
nothing; its `postrm` deletes folders as root, so it is only ever run in a container).

## What CI runs

`.github/workflows/ci.yml`, on every pull request and every push to `main`:

| Job | What it does |
|---|---|
| **Lint** | Syntax errors and undefined names in all Python (ruff `E9,F63,F7,F82`); all of pyflakes (ruff `F`) on the room software; `bash -n` and shellcheck (errors) on the installers and scripts. |
| **Room software**, five shards | The Python suite under `xvfb-run`, with refusing stand-ins for privileged commands: the room page's browser tests, the rest of `control`, `tv`, `meeting`, and everything else. A failed test is tried twice more before it counts. |
| **Room software (Python 3.11)** | Every module of the room software imports on the lowest Python it supports, and the tests that need no browser pass there. |
| **PC install**, four containers | `installer/install.sh` and `install-kiosk.sh` run for real: the room computer on Debian 13 and on Ubuntu 24.04, the table screen on Debian 13, the quick start on Debian 13. |
| **Dashboard** | Backend tests against a real PostgreSQL, the backend and frontend builds, and `npm audit` on what ships. |
| **Door sign app** | `./gradlew testDebugUnitTest`. |

Beside it: `package.yml` builds the room installer's `.deb` and installs, upgrades, removes and purges it in containers
(when a change touches the package or the installer, on demand, and on a tag `v*`, where it attaches the file to a draft
release); `image.yml` builds the SD card image from Raspberry Pi's own and inspects it (when a change touches `image/`, on
demand, and on a tag `v*`), without starting it; both also write the bills of materials of what they build (CycloneDX), and
on a tag their release jobs, in the `release` environment that waits for the owner's approval, sign every file with Sigstore
and verify each signature before they attach it (`docs/reference.md`, "Check a release"); `door-sign.yml` builds the door
sign's release APK and its bill of materials (when a change touches the app, and on a tag `door-sign-*`, where it signs the APK
with the Android key and with Sigstore); `sigstore-trusted-root.yml` proposes, every week, the Sigstore trusted root the room's
software carries; `site.yml` tests, builds and publishes the website; CodeQL scans the Python, the JavaScript and TypeScript,
and the Java; a dependency review runs on pull requests; Dependabot proposes updates.

The configured style tools (`black`, and ruff's wider rule set in `pyproject.toml`) are not enforced: much of the code
uses long lines. Match the file you are in.

## Documentation

| Document | What it is for |
|---|---|
| `README.md` | The front page: what Croom is, where each part stands, and which document to open. |
| `docs/quick-start.md` | One room, one command, the first call. |
| `docs/reference.md` | The single complete description: every screen, setting, route and file, what is verified, the known limitations. |
| `docs/guides/` | Step-by-step guides and manuals. Each is an `index.html` rendered to a PDF by its `build.py`; `docs/guides/confluence/` holds Markdown copies of the manuals and the employee guide, kept in step by hand. |
| `deploy/*/README.md` | The operator's notes for the room configs, the dashboard, the Helm chart and Zoom's review. |
| `docs/superpowers/` | One design spec, and for most one plan, per feature: why things are the way they are. |
| `docs/prd/`, `docs/roadmap/` | The first prototype's planning documents, kept as history. |

When you change how something works: change its sentence in the reference in the same commit, then the guide or manual
that walks through it, its Confluence copy, and the PDF (`.venv/bin/python docs/guides/<guide>/build.py`; look at the
pages you changed). Say a thing once, in the place a reader looks for it, and link to it from elsewhere. Write plain
words and short sentences; state every limit plainly; no marketing.

`docs/` also holds the published website (the folders and files listed in `docs/.site-files`). Do not edit those by
hand: they are built from `site/`.

## Reporting a bug, suggesting a feature

Open an issue on GitHub. For a bug, say which device it concerns (the room computer, a table screen, a door sign, the
dashboard), the commit it runs (**Settings**, then **Software** shows it), what you did, what you expected and what
happened, with the lines from the log (**Settings**, then **Logs**, or `sudo journalctl -u croom -n 100`). Take the
meeting link, names and keys out of what you paste.

For a feature, say what problem it solves in a room. The README's [What works today](README.md#what-works-today) and
the reference's [Known limitations](docs/reference.md#known-limitations) say where things stand; a design spec under
`docs/superpowers/specs/` is how larger work starts.

## Pull requests

1. Fork, and branch from `main`.
2. Make the change with its tests and its documentation.
3. Run the tests for what you touched, and `tests/unit/docs`.
4. Commit with [Conventional Commits](https://www.conventionalcommits.org/): `feat(scope): …`, `fix: …`, `docs: …`,
   `test: …`, `ci: …`, `chore: …`. The project's commit titles say what is now true ("fix(tv): a Sony's first key
   looks for its key service on a machine that has just started").
5. Open the pull request, and say what you ran it on: real hardware, a container, or stand-ins.

Maintainer: [@amirhmoradi](https://github.com/amirhmoradi). The people and projects Croom stands on are thanked in
[ACKNOWLEDGEMENTS.md](ACKNOWLEDGEMENTS.md).
