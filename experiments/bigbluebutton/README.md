# BigBlueButton in containers

A throwaway BigBlueButton 4.0 with Greenlight 3, for checking the room's BigBlueButton provider against a real server
(`docs/superpowers/specs/2026-12-07-bigbluebutton-design.md`, section 8). Not part of the test suite, and nothing a room runs.

- `up.sh` runs the BigBlueButton community's Docker setup ([bigbluebutton/docker](https://github.com/bigbluebutton/docker)) at a
  fixed commit, with its prebuilt images (BigBlueButton v4.0.2, Greenlight v3.9.0.1, LiveKit v1.13.11), and changes it with
  `compose.override.yml`: no Let's Encrypt proxy, no TURN server and no office documents server; an nginx front of our own
  (`front.conf`) with a certificate authority made for the run, at `https://bbb-t016.test` on the containers' network only
  (10.7.7.60; no port is opened on the machine for it); LiveKit, which the setup runs on the host's network, on ports 18780 and
  18800-18899 (`livekit.yaml`, `livekit.nginx`, `webrtc-sfu.yml`). The shared secret and the other secrets are random, kept in the
  run's folder. Meetings may be recorded (so a server that asks each person to agree can be tried); no recording is processed.
- `rooms.rb` makes Greenlight rooms in Greenlight's own models (`rails runner`), with the room options Greenlight's room settings
  page sets.
- `real_join.py` joins through BigBlueButton's and Greenlight's own pages with the real provider and the room's TV display, in a
  headed Chromium with Chromium's made-up camera and microphone, told to send `bbb-t016.test` (and `elsewhere.test`, a host off the
  room's list) to the front. A second Chromium is a moderator in the same meetings and presses BigBlueButton's own buttons, by the
  `data-test` names its own browser tests use. BigBlueButton's API (`create`, `getMeetingInfo`, `end`), signed with the shared
  secret, makes the meetings and says what the server saw of the room. It prints one line a step, `ok` or `FAIL`, and never a
  secret. It needs a virtual X display: in a headless Chromium on a machine with no camera, the client's page never answers.

```sh
CROOM_BBB_DIR=/tmp/croom-bbb sh experiments/bigbluebutton/up.sh up
CROOM_BBB_DIR=/tmp/croom-bbb PYTHONPATH=src xvfb-run -a -s "-screen 0 1280x800x24" python experiments/bigbluebutton/real_join.py
CROOM_BBB_DIR=/tmp/croom-bbb sh experiments/bigbluebutton/up.sh down images
```

The images take about 9 GB; the first `up` pulls them, then BigBlueButton answers within a minute.

What the run of 2026-12-08 showed (28 steps, all as expected after the fixes it led to):

- A Greenlight room anyone may start: Greenlight's status call from its own page starts the meeting; the server has the room under
  its name in meetings, with the microphone joined (not listen only). The sound dialog of 4.0 with LiveKit is the local echo test,
  passed by the room with **Join audio**. Muted at join; unmuted and muted again, the camera on at join through its dialog and
  off, the hand up and down, all by the client's own buttons; after **Leave** the server no longer has the room.
- An access code asked of the table, a wrong one said, the right one let in. A meeting not started yet is the waiting room until
  its moderator starts it; the meeting ended for everyone puts the room back to idle. A signed link where the moderator lets each
  person in: waiting for the host, then let in; removed by the moderator, said; turned away, said. A signed moderator link joins as
  a moderator.
- A recording each person must agree to: BigBlueButton asks only once the recording runs (at the join when it starts with the
  meeting, or when the moderator starts it during the meeting), and the room leaves, saying why. Greenlight makes each new room
  with recording allowed (its rooms configuration, since 2023), and its join page then asks each person to tick that the session
  may be recorded: the room does not tick it, so it joins a Greenlight room only when the room's owner has turned recording off.
- A meeting not running, a link whose signature is wrong, and a refused join that bbb-web redirects to a host off the room's list
  (the link's `errorRedirectUrl`), whether the page there loads or not, are said in words.

What it found the stand-in had wrong, and the provider now does: BigBlueButton 4.0.2 drops a press of the microphone's button
within half a second of the one before; it answers a join of a meeting that is not running (never created, or ended) with
`meetingForciblyEnded`; a redirect to a page that does not load made the room repeat the signed link in its words.

What it cannot show: a real camera or microphone, a TV, sound and picture between two machines, a Raspberry Pi's browser, a server
on the internet behind a real certificate, BigBlueButton 2.7 or 3.0, FreeSWITCH's sound (this setup's 4.0 runs the sound through
LiveKit), Scalelite.
