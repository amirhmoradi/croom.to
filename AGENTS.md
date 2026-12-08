# Notes for coding agents (and new contributors)

Croom is a conference room system on a Raspberry Pi (a PC can take the Pi's place). Read `README.md` first, then `docs/reference.md` for anything
about how a room behaves. `CONTRIBUTING.md` has the contributor's path and what CI runs.

## What is what

- `src/croom/` is the room device's agent (Python 3.11+). The parts in use are `core`, `control`, `meeting`,
  `calendar`, `tv`, `devices`, `settings`, `admin`, `laptop`, `scores` and `dashboard/client.py`.
- `src/croom/{ai,security,provisioning,monitoring,installer,ui}` and `src/croom-ui/` are code from the
  first prototype that nothing uses. Do not build on them, do not describe them as features, and do not "fix" their
  tests in passing.
- `src/croom-dashboard/` is the fleet dashboard (Node.js backend, React frontend).
- `android/door-sign/` is the door sign app (Java). `tools/kiosk_agent/` is the table Pi's agent (standard library only).
- `site/` is the website (Next.js static export, Bun). It has its own `AGENTS.md`: read it before touching the site.
- `docs/` holds the reference, the quick start, the guides and the design specs, and also the published website (see
  `site/README.md`). `docs/prd/` and `docs/roadmap/` are the first prototype's planning documents, kept as history.

## Commands

```bash
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]" pytest-xdist && .venv/bin/playwright install chromium
.venv/bin/pytest -q -p no:cacheprovider --deselect tests/unit/video/test_v4l2_camera.py::TestV4L2Camera::test_start
.venv/bin/pytest -q -n 4 tests/unit/control/test_page.py          # the slow browser tests, in parallel
.venv/bin/ruff check --select F src/croom/control src/croom/settings src/croom/admin src/croom/tv src/croom/devices src/croom/laptop src/croom/scores src/croom/meeting src/croom/calendar src/croom/core tools
(cd src/croom-dashboard/backend && npm ci && npm test && npm run build)
(cd src/croom-dashboard/frontend && npm ci && npm run build)
(cd site && bun install --frozen-lockfile && bun test && bun run build)
docker run --rm -v "$PWD":/src:ro debian:trixie bash /src/.github/scripts/pc_install_check.sh   # a PC's install, for real, in a container
```

The full Python suite takes over an hour in one process. CI runs it as five shards (`.github/workflows/ci.yml`); do
the same locally when you need all of it.

## Rules that are easy to break

1. **Never let a test run a privileged command.** The room software restarts services, reboots and changes Wi-Fi
   through `sudo`, `systemctl` and `nmcli`. Every test fakes them. A test that reaches the real thing can restart the
   machine it runs on. When in doubt, put refusing stand-ins for those commands first on `PATH`, as CI does.
2. **The documentation is tested.** `tests/unit/docs` holds `docs/reference.md`, the guides and `deploy/` to the code:
   sentences, numbers, routes, file names, and every relative link (`test_links.py`). Change a documented behavior and
   its sentence together, and expect to update a test needle. A guide is an `index.html`, its PDF and, for the manuals
   and the employee guide, a Markdown copy under `docs/guides/confluence/`: change all three.
3. **`tests/known_failures.txt` is the only list of tolerated failures.** Do not add to it to make a change pass.
   Delete a line when its test passes.
4. **The name is Croom**, in text and in identifiers. One old name remains on purpose: `sign.js` accepts
   `window.CrystalPanel` from door sign apps up to version 5.
5. **Say what is true.** Zoom and Google Meet are supported, and Jitsi Meet on a server the room names (tested against a stand-in
   and a self-hosted server in containers, never in a real room). Teams is joined through the organization's own Azure
   Communication Services resource, tested against a stand-in for Microsoft's library and never in a real Teams meeting; Webex
   is not supported. Meeting notes are taken of a meeting held in the room with no call, and of a call on a Jitsi Meet server the
   organization runs (told in the room's name and in the chat before anything is recorded), never of a Zoom, Google Meet or Teams
   call; the silence is cut out on the room computer before the sound is sent, and the notes may also be mailed to the booking's
   organizer, and sent to a WebDAV folder or signed webhook the organization names, when the person at the table ticks it; verified
   against stand-in services, a stand-in for `pw-record`, a stand-in mail server and a stand-in WebDAV server and receiver, the
   destinations once against Nextcloud and a webhook receiver in containers, and the telling of a call against a self-hosted Jitsi
   Meet in containers, never with a real microphone in a real room, a real mail relay, a real organization's Nextcloud or a
   Raspberry Pi. The room's pages are open on
   the local network over plain HTTP, and HTTPS protects only a screen that trusts the room's own authority. Do not write
   copy that promises more than `docs/reference.md` does.
6. **Every screen of the room page must fit 1280 by 800 without scrolling.** The page tests measure it.
7. **Rendering a guide or running browser tests can leave a `core` file** in the repository root. Delete it; never
   commit it.
8. **A Raspberry Pi and a PC are both room computers, and each has its own steps in the installers** (`main` and
   `main_pc` in `installer/install.sh`). A change for one must not change the other: the tests hold a Pi's steps,
   packages and words as they were. Never run an installer on your own machine to try it: the PC's install is run in a
   container by `.github/scripts/pc_install_check.sh` (also with `ubuntu:24.04`, and with `kiosk` for the table screen).
   Nothing about a PC has been tried on real hardware yet, and the documents say so; keep them saying what is true.
9. Commit messages follow Conventional Commits (`feat(scope): …`, `fix: …`, `docs: …`).

## Where decisions are written down

One spec and plan per feature in `docs/superpowers/`. Before changing how something works, read its spec: most odd
choices (one browser page on the TV, the Zoom Meeting SDK instead of the web client, a signed-in Google profile,
timed camera presets) are there with the reason.
