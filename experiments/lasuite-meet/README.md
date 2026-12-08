# La Suite Meet in containers

A throwaway La Suite Meet for checking the room's La Suite Meet provider against a real server
(`docs/superpowers/specs/2026-12-08-la-suite-meet-design.md`, section 8). Not part of the test suite, and nothing a room runs.

- `up.sh` starts La Suite Meet 1.39.0's published backend and frontend (`lasuite/meet-backend`, `lasuite/meet-frontend`), LiveKit,
  PostgreSQL, Redis and Keycloak as the identity provider, with docker compose (`compose.yml`), behind nginx (`front.conf`) with a
  certificate authority made for the run. Every port is on the loopback address only. The backend's keys, LiveKit's key, the identity
  provider's client secret and the password of its one account (`host`, a person who runs meetings, from `realm.json`) are random and
  kept in the run's folder. The backend runs as La Suite Meet ships it, except that a code nobody has opened yet opens a meeting
  (`ALLOW_UNREGISTERED_ROOMS`, the code's default); `up.sh strict on` turns that off, as the production settings ship, and shows a
  person alone in a call the idle warning after 10 seconds.
- `real_join.py` signs the host in through Keycloak in a browser of their own, makes the meetings with La Suite Meet's own API as
  that person, and admits, refuses, removes and deletes with the same API, the one La Suite Meet's page uses. It runs the real
  provider in the room's TV display through La Suite Meet's own page, in a headed Chromium with Chromium's made-up camera and
  microphone, and reads LiveKit's own list of who is in each call and the state of their tracks. It prints one line a step, with
  what the room read on the page at each change, and never a password or a key. It needs a virtual X display: in a headless Chromium
  on a machine with no camera, the page waits forever on `navigator.mediaDevices.enumerateDevices()` and never draws.

```sh
sh experiments/lasuite-meet/up.sh up
PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/lasuite-meet/real_join.py
sh experiments/lasuite-meet/up.sh down images
```

The steps: a meeting address the server redirects to a host on no list; an open meeting the host is in (muted at join, unmute, the
camera off and on, the hand, Leave, and the host's page showing the room's name and picture); removed by the host; a restricted
meeting, let in and refused; a meeting for signed-in people, waited for as a guest, let in, then deleted under the room, and its link
joined again; a meeting whose host keeps microphones off; LiveKit stopped under a call, and a join while it is stopped; a TV that
cannot reach LiveKit while the server can; then, with `strict on`, a code nobody has opened, and a room left alone in a call until
the server lets it go.

What it cannot show: a real camera or microphone, a TV, sound between two machines, a Raspberry Pi's browser, a server on the
internet behind a real certificate, ProConnect, a TURN server.
