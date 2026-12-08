# Element Call in containers

A throwaway self-hosted Element Call stack for checking the room's Element Call provider against real servers
(`docs/superpowers/specs/2026-12-08-element-call-design.md`, sections 8 and 11). Not part of the test suite, and nothing a room runs.

- `up.sh` starts Element Call, Synapse, lk-jwt-service and LiveKit at fixed releases, behind nginx (`front.conf`) with a
  certificate authority made for the run. Every port is on the loopback address only. Synapse takes `synapse-extra.yaml`, and
  Element Call takes `config.json`. It makes two accounts with random passwords and keeps them in the run's folder.
- `real_checks.py` checks the homeserver's answers the provider reads, the media server's authorization service, and the
  provider's own steps on the call server's page; then it stops Synapse, and then the front, to check what the room keeps of
  a session it could not sign out at its start, and that the next start signs it out. It prints one line a check, PASS or FAIL,
  and never a password, a token or an answer.
- `real_checks.py guest` checks the guest's way in (spec, section 12): the registration refused as `up` leaves it, the licence
  agreement read from the real `config.json`, then, with `up.sh guest on` (which it runs, and `up.sh guest off` after), the
  registration as Element Call's page makes it, the guest's display name, and the guest's session ended after a meeting and after
  a crash, its account deactivated each time (spec, section 13; read from Synapse's admin API, since Synapse answers a deactivated
  account's own password as a wrong one).
- `real_join.py` joins a call through Element Call's own page, as the room's account and then as a guest, with the real
  provider and the room's TV display, in a headed Chromium with Chromium's made-up camera and microphone. It needs a virtual X
  display: in a headless Chromium on a machine with no camera, the page waits forever on
  `navigator.mediaDevices.enumerateDevices()` and never draws. The room is alone in the call. After the guest's call it checks on
  Synapse that the guest's account is deactivated (not erased) and parted from the call's Matrix room; then a second guest leaves
  with Synapse stopped, is kept in the room's file with its password, and is deactivated by the room's next start.
- `CROOM_EC_NAME` names another prefix for the containers (`croomec` otherwise), and `CROOM_EC_DIR` another folder; the ports stay
  the same, so one stack runs at a time.

```sh
sh experiments/element-call/up.sh up
PYTHONPATH=src python experiments/element-call/real_checks.py
PYTHONPATH=src python experiments/element-call/real_checks.py guest
PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/element-call/real_join.py
sh experiments/element-call/up.sh down images
```

What it cannot show: a real camera or microphone, a TV, anyone else in the call, sound and picture between two rooms, a
Raspberry Pi's browser, or a server on the internet behind a real certificate.
