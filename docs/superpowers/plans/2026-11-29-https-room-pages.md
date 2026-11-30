# HTTPS on the room's pages: implementation plan

**Goal:** a room serves its pages over HTTPS on port 8443 with a certificate from an authority of its own, beside plain HTTP on
8080, and a table screen, a phone or a laptop can be made to trust that authority.

**Architecture:** `croom.control.authority` is the cryptography and nothing else (make an authority, issue a certificate, read
them back, the fingerprint, which names are allowed). `croom.control.https` is the room's hold on them: the files in the data
directory, the look every minute, the TLS context of the running listener. `ControlService` opens a second listener on the same
application, serves `/trust` and the open `/api/https` routes, and puts two controls behind the PIN. `install-kiosk.sh` and the
table Pi's agent learn an `https://` address. The door sign app is not touched.

**Spec:** `docs/superpowers/specs/2026-11-29-https-room-pages-design.md`

## Constraints

- Branch `feat/https-room-pages`. Tests with the refusing stand-ins for `sudo`, `systemctl` and the rest first on `PATH`; the
  browser tests under `xvfb-run -a`.
- No new Python dependency: `cryptography` is the room software's already. The table Pi's agent stays standard library only.
- Port 8080 answers every request as it did. No test of the HTTP page changes its expectation.
- `install-kiosk.sh` with an `http://` address does what it did, package for package and word for word, on a Raspberry Pi and on
  a PC. `install.sh` is not touched.
- Every screen of the room page fits 1280 by 800 without the page scrolling, **Security** with its new part included.
- `site/lib/roadmap/` is not edited.

## Review focus

- A room never fails to start, and never stops serving HTTP, because of HTTPS: every failure is caught, logged and shown.
- The authority's key and the server's key are never served, logged or put in an answer; their files are mode 600 from the first
  byte.
- No certificate is issued for a name outside the authority's own constraints.
- Nothing fetches or accepts an authority by itself after the first time: not the installer in the agent's mode, not the agent.
- With **Settings over HTTPS only** on, no route behind the PIN and none that takes a PIN answers plain HTTP from another machine.
- No sentence anywhere says more than section 2 of the spec.

---

### Task 1: the authority (`src/croom/control/authority.py`, `tests/unit/control/test_authority.py`)

- `make_authority(hostname, now)`: key and certificate (PEM), ten years, critical basic constraints (a CA, path length 0), key
  usage and name constraints.
- `issue(authority_key, authority_cert, names, now)`: a new P-256 key and a 397-day certificate for the allowed names among
  `names`; `allowed(name)` says which are.
- `fingerprint(cert_pem)`, `describe(cert_pem)` (names, from, until), `belongs(cert_pem, authority_pem)`.
- Tests: read back with `cryptography`; verified by OpenSSL through Python's `ssl` in a real handshake; an outside name refused.

### Task 2: the room's HTTPS (`src/croom/control/https.py`, `tests/unit/control/test_https.py`)

- `RoomHttps(folder, names, clock)`: `ensure()` makes what is missing and reissues what is due, `context()` is the listener's TLS
  context, `renew()` makes a new authority, `status()` is what `/api/https` answers.
- File modes, a damaged file set aside, a folder that cannot be written.

### Task 3: the listener and the routes (`src/croom/control/service.py`, `src/croom/core/config.py`, tests in `tests/unit/control/test_https_api.py`)

- `control.https_port` (8443; 0 is off). A second `TCPSite` with the TLS context; the look every minute.
- `/trust`, `/api/https`, the two certificate downloads, `/api/setup`'s `https`, `/api/settings/pin`'s `https_only`.
- Behind the PIN: a new authority, **Settings over HTTPS only**, the refusal of plain HTTP while it is on.
- Tests with a real listener and real handshakes: trusted, untrusted, another room's authority, the address changing, a port that
  is taken, data from a version without HTTPS.

### Task 4: the pages (`static/trust.html`, `trust.js`, `settings.js`, `tv.js`, `tv.html`, their CSS)

- `/trust`; **Security**'s HTTPS part; the PIN pad's words while Settings is HTTPS only; the TV's first-run line.
- Browser tests: the pages at 1280 by 800, and Chromium with and without the authority in its certificate database.

### Task 5: the check (`src/croom/settings/checks.py`)

- `https`: a real connection to the room's own port, in the check's words.

### Task 6: the table screen (`installer/install-kiosk.sh`, `tools/kiosk_agent/croom_kiosk_agent.py`)

- An `https://` address: fetch, fingerprint, prove, keep, `certutil`; the kiosk command's wait with `--cacert`; the agent's
  requests with the authority. `--fingerprint`.
- Tests against stand-ins, as the installer's and the agent's are; a real handshake for the agent's check-in.

### Task 7: the container check (`.github/scripts/pc_install_check.sh`)

- An installed room answers on 8443 with its authority and refuses a client without it.

### Task 8: the documents and the website

- `docs/reference.md`, `README.md` and the ten translated READMEs, `SECURITY.md`, `docs/quick-start.md`, the guides (HTML, PDF,
  Markdown copy), `deploy/dashboard/single-sign-on.md`, and the website in eleven languages. Each sentence says what is now true:
  HTTPS is there, a screen must trust the room's own authority, plain HTTP still answers, the door sign app is not on it, and none
  of it has been tried on real devices.
