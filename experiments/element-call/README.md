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

```sh
sh experiments/element-call/up.sh up
PYTHONPATH=src python experiments/element-call/real_checks.py
sh experiments/element-call/up.sh down images
```

What it cannot show: Element Call's page drawing itself (in a headless Chromium on a machine with no camera, the page may wait
forever on `navigator.mediaDevices.enumerateDevices()`), a real camera or microphone, a TV, sound between two rooms, a Raspberry
Pi's browser, or a server on the internet behind a real certificate.
