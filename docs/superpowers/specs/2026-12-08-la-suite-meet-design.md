# La Suite Meet, on servers the organization names

**Date:** 2026-12-08. **Status:** a roadmap item (`la-suite-meet`, from the integrations research of 2026-12-06); written before
the code.
**Builds on:** `2026-12-07-bigbluebutton-design.md` (a self-hosted call service whose own page the room drives, a list of servers,
a guard on the TV's page, the waits), `2026-11-29-jitsi-meet-design.md` (a list of servers read the same way),
`2026-10-07-tv-screensaver-and-one-page-design.md` (one browser page on the TV) and `2026-10-13-meeting-controls-and-dialogs-design.md`
(the control model the table draws from).

## 1. Intent

La Suite Meet is free video-call software built on LiveKit. Its repository says: "Code in this repository is published under the MIT
license by DINUM (Direction interministériel du numérique)" (read on 2026-12-08, `github.com/suitenumerique/meet`, README, at commit
`8a1b431` of 2026-12-07; its `publiccode.yml` names "Direction interministérielle du numérique (DINUM)"). Public bodies run it on
their own servers. A room that joins a call there keeps the call on the organization's machines, as it does on a Jitsi Meet or
BigBlueButton server. So: a room joins a La Suite Meet call from **Join now** (a booking whose link is on one of the organization's
La Suite Meet servers) and from a typed link, shows it on the TV, and gives the table the controls La Suite Meet's page lets it work
truthfully: the microphone, the camera, the hand and leaving.

## 2. What La Suite Meet gives, as its own sources say today

Read on 2026-12-08 from the repository, release 1.39.0 (2026-11-29) and `main` at `8a1b431`: the documents
`docs/overview/how-meet-works.md`, `docs/user/features-controls.md`, `docs/self-hosting/configuration/sso.md`,
`docs/reference/env-variables.md`; the frontend (`src/frontend/src/`: `routes.ts`, `features/rooms/utils/isRoomValid.ts`,
`features/rooms/routes/Room.tsx`, `components/Join.tsx`, `components/Lobby.tsx`, `components/Conference.tsx`, `hooks/useLobby.ts`,
`routes/Feedback.tsx`, `livekit/components/controls/` (`Device/ToggleDevice.tsx`, `HandToggle.tsx`, `LeaveButton.tsx`),
`livekit/components/IsIdleDisconnectModal.tsx`, `features/auth/api/fetchUser.ts`, `i18n/init.ts`, `stores/userChoices.ts`,
`stores/user.ts`, `locales/en/rooms.json`); the backend (`src/backend/core/api/viewsets.py` `join` and `request_entry`,
`core/services/lobby.py`, `core/urls.py`); and `DisconnectReason` in `@livekit/protocol` 1.56.0.

- **A meeting is a room code on the server's own address**: `https://<server>/abc-defg-hij`. The route takes three, four and three
  letters or digits, in any case, with or without the hyphens, and the page rewrites it to lower case with hyphens. There is no
  other link form, no password and no access code.
- **There is no interface for a page that embeds the meeting.** The repository's SDK (`src/sdk/`) is a button that creates rooms
  for another product; it says nothing of a person's microphone or camera. What there is, is the frontend in the browser.
- **The frontend carries no test markers** (`data-testid`) for the buttons the room needs. What it has: the name field
  `#input-name` (at most 50 characters), the join form's submit button, the analytics names `data-attr="controls-hand-raise"`,
  `controls-hand-lower` and `controls-leave`, and the microphone and camera toggles as React Aria toggle buttons, whose
  `aria-pressed` is true when the device is off and whose `aria-label` is a sentence in the page's language ("Disable microphone",
  "Enable microphone", "Disable camera", "Enable camera" in English, a keyboard shortcut sometimes added after it).
- **The page's language** is i18next's: the `i18nextLng` key of the origin's local storage first, then the browser's languages
  (English, French, Dutch, German, Spanish and Portuguese; French when none matches). The page writes it to `<html lang>`.
- **Joining asks the backend, then LiveKit.** The join screen shows a preview with the two toggles and the name field; **Join**
  sends `POST /api/v1.0/rooms/<code>/join/` with `{username}`. The answer carries a `livekit` object (the server's address, the room,
  a token) when the person may walk in. Without it, the person waits: the page sends `POST /api/v1.0/rooms/<code>/request-entry/`
  every 3 seconds, and the answer's `status` is `waiting`, `accepted` (with the `livekit` object), or `denied`. The page itself gives
  up after 10 minutes. A room deleted while one waits answers `410`.
- **Who walks in** (`docs/user/features-controls.md`, `lobby.py`): in an **Open** room (`public`) anyone with the link; in **Open to
  trusted people** (`trusted`) signed-in users; in **Restricted** people with a role on the room. Everyone else waits for a host to
  admit them. **A guest without an account can join**, directly or through the waiting room: no sign-in, ProConnect or other, is
  needed.
- **A room code nobody uses yet** opens a meeting open to anyone when the server's `ALLOW_UNREGISTERED_ROOMS` is true (the code's
  default); with it false, "as `env.d/production.dist/common` ships", the join answers `404` to a person who is not signed in.
- **Sign-in is tried silently.** When `/api/v1.0/users/me/` answers 401 and the server turns silent login on, the page goes to the
  server's `/authenticate/` and on to its identity provider. `?silentLogin=false` in the page's address turns that off.
- **What the page keeps in the origin's local storage**: the name typed (`app_user`), the microphone and camera choices and devices
  (`lk-user-choices`), the language, the time of the last silent login; the backend's session cookie for a signed-in person.
- **The meeting's end is a page of its own.** When LiveKit disconnects the person, the page goes to `/feedback` with the reason in
  `history.state.reason`: LiveKit's `DisconnectReason` number for a duplicate identity (2), a participant removed (4) or a room
  deleted (5), `connectionLost` or `connectionFailed` otherwise, and nothing for a person who left (`CLIENT_INITIATED`). A
  participant alone in a meeting may be shown a warning, when the server sets `FRONTEND_IDLE_DISCONNECT_WARNING_DELAY`, and is sent
  to `/feedback`, with no reason, two minutes later unless they answer. "Leaving never ends the meeting for the others: Meet has no
  'end for all'."
- **While LiveKit connects, the call is already drawn** (seen on a real server, section 8): after **Join** the page shows the
  call's control bar at once, both toggles disabled (the participant has no permissions from LiveKit yet) and LiveKit's own
  connection toast (`@livekit/components-react` `ConnectionStateToast`, class `lk-toast-connection-state`, in English whatever the
  page's language: "Disconnected" with **Leave** disabled, then "Connecting" with **Leave** enabled). When LiveKit answers, the
  toast goes; when it cannot be reached, the page keeps that drawing for most of a minute, then goes to `/feedback` with
  `connectionFailed`. A connection lost in the call is tried again for `LIVEKIT_RECONNECT_GIVE_UP_AFTER_MS` (three minutes by
  default), the call still drawn, before the page goes to `/feedback` with `connectionLost`.
- **The media goes to LiveKit**, at the address the server's `/api/v1.0/config/` names (`livekit.url`), often a host of its own
  (`livekit.example.com` in the install script). The page may also load what the server's configuration names: its analytics
  (`FRONTEND_ANALYTICS`), its support form (`FRONTEND_SUPPORT`), a custom style sheet.
- **A host can keep participants from using their microphone or camera**; the toggle is then disabled.

## 3. Decisions, each with its reason

1. **The room drives La Suite Meet's own page on the TV**, as it drives BigBlueButton's: the TV's one page goes to the meeting's
   address on the server, and the room reads and presses what section 2 lists. *Compared with a page of the room's own around
   LiveKit's library:* the room would have to carry LiveKit's JavaScript client (a third-party package the owner has not approved)
   and redo the join, the waiting room and the layout that La Suite Meet's page already does; its own page stays what the people in
   the meeting expect to see. *Compared with SIP:* La Suite Meet lets meeting-room systems dial in over SIP (its Roomkit route), but
   the room has no SIP client, and a server's telephony is optional.
2. **A link is La Suite Meet's only when its host is on the room's list** (`meeting.lasuite_meet_domains`, **La Suite Meet servers**
   in **Settings**, then **Meetings**), read as the Jitsi and BigBlueButton lists are: a host, with a port when it has one, matched
   exactly. The name follows `meeting.jitsi_domains` and `meeting.bigbluebutton_domains`; `lasuite` is one word, as in the project's
   own names (`lasuite/meet-backend`, `@gouvfr-lasuite`). **While the room joins and is in the meeting, a page on a host that is
   not on the list ends the join** (the guard of BigBlueButton's spec, decision 2): a navigation the page starts there is refused,
   and one a server redirects there loads before the room reads it and ends the join, naming the host (corrected 2026-12-08,
   T-009: the guard sees only a navigation's first address). Nor does it open the listed server's own sign-in (`/api/v1.0/authenticate/`, where every sign-in starts,
   frontend `features/auth/utils/authUrl.ts`): that ends the join with words of its own, that the room joins only as a guest, and
   never "add it in Settings", since listing an identity provider would let the TV sign in. The list is empty by default. **The LiveKit server is not a page**:
   the TV reaches it, as La Suite Meet's page asks, and the documents name it as a host the TV talks to.
3. **The links the room joins:** `https://<server>/<code>`, the code in the route's form; the room opens it in lower case with
   hyphens, over `https`, with `?silentLogin=false`, and drops the link's own query and fragment. *Not joined:* any other path on a
   listed server (the home page, `/feedback`, `/sdk/…`, `/recording/…`).
4. **`lasuite_meet` is a platform like the others** (`meeting.platforms`, **Platforms**): the room joins La Suite Meet when the
   platform is on and at least one server is named. With the platform on and no server, the journal says so once. A host on both
   the Jitsi and the La Suite Meet list is read as Jitsi's, which is checked first; Settings does not stop it, and the reference
   says to name a server on one list.
5. **The room joins as a guest, every time.** Before the join, and again when it ends, the room clears everything the browser keeps
   for the server's origin (cookies, local storage, IndexedDB, caches): no session of a person who signed in on that profile, no name
   or device choice of an earlier join carries over, and nothing of the join stays. Silent sign-in is turned off in the address. The
   room never signs in: a meeting that lets only signed-in people in directly is joined through its waiting room, like any guest's.
6. **The page is in English on the TV.** Before opening the meeting, the room sets the origin's language to English (`i18nextLng`,
   on the server's `/api/v1.0/config/` page, the first address the frontend asks for itself), then reads the microphone and camera
   toggles by their English names, and checks `<html lang>`: a page that is not in English ends the join ("La Suite Meet's page on
   meet.example.org did not open in English, and the room reads its buttons in English"). The hand and **Leave** are read by their
   `data-attr` names, in any language. *The cost:* the TV shows La Suite Meet's own words in English, whatever the room's language;
   the people in the meeting see only the room's name.
7. **The room's name in the meeting is its Name in meetings** (`meeting.display_name`; blank is the room's name), typed in the name
   field. La Suite Meet keeps the first 50 characters.
8. **The microphone and the camera** are set on the join screen as **Microphone on at join** and **Camera on at join** say, by
   La Suite Meet's own toggles, then read again in the meeting: what the table shows is what the page shows. A host who keeps
   participants' microphones or cameras off disables the toggle: the control model marks it unavailable, a tap at the table is
   refused in words ("La Suite Meet's microphone button is disabled: the call's host does not let participants use theirs"), and the
   journal says so at the join.
9. **Waiting.** The room reads the answers La Suite Meet's own page gets from its backend (decision 1's page, its requests of
   section 2), not its words: a join answered without `livekit` is the lobby state, "Waiting for the host to let the room in.", five
   minutes long, as for the other platforms (La Suite Meet's own page waits ten). `denied` ends the join with "The meeting's host did
   not let the room in"; five minutes without an answer, with "Nobody let the room in within 5 minutes"; `404`, with "There is no
   meeting abc-defg-hij on meet.example.org, and that server lets only signed-in people open one"; `410`, with "The meeting
   abc-defg-hij on meet.example.org was deleted". **When it is not let in**, for any reason, the room says why, and the TV goes back
   to its screensaver.
10. **The table's controls are the ones the page confirms** (section 5). A tap presses La Suite Meet's own button, and the table
    changes only once the page shows the other state; a press that changes nothing within five seconds is a refusal in words ("La
    Suite Meet did not unmute the microphone"), never a guess.
11. **The meeting's end is read from the page**: `/feedback` and its reason, or the page gone. A call under LiveKit's connection
    toast is not the call yet while the room joins, and is still the call once the room is in it (LiveKit reconnecting): La Suite
    Meet's page ends it by itself if it gives up, and the room says the connection was lost after four minutes of it in any case
    (decision added after the real server, section 8). Being removed (4) and the meeting
    deleted (5) are said; so are a connection lost and a connection that never came up ("The TV could not reach the call's media
    server"); a room that left, or that the server let go after its idle warning, goes back to its screensaver without an error. The
    room does not answer the idle warning: a room alone in a call for that long is at a meeting that has ended or never began.
12. **No dialog of the page comes to the table.** Anything La Suite Meet shows on the TV (its sign-in hint for a trusted room, a
    device warning, the idle warning) stays there, where the **Touchpad** reaches it.

## 4. What is built

**Links** (`croom.links`): `link_lasuite_meet(url, servers)` answers a `LaSuiteMeetLink` (the server, the room code as the page
writes it, the address the room opens), or `None`. Server entries are read by `jitsi_domain`.

**Config** (`croom.core.config`): `meeting.lasuite_meet_domains` (a list, empty; entries that are not a server's name left out with a
warning). `DEFAULT_PLATFORMS` is unchanged.

**Calendar** (`croom.calendar.providers`): `MeetingPlatform.LASUITE_MEET`; `detect_meeting_platform`, `extract_meeting_url(s)` take
the room's La Suite Meet servers beside its Jitsi and BigBlueButton ones; the Google and Microsoft 365 providers, the calendar service
and the calendar check are given them.

**The provider** (`croom.meeting.providers.lasuite_meet.LaSuiteMeetProvider`, platform `lasuite_meet`, "La Suite Meet"): clears the
origin, sets the language, opens the meeting, sets the toggles and the name, presses **Join** (90 seconds to be in the meeting; five
minutes waiting), reads the page every second, keeps the control model and leaves. The guard of BigBlueButton's provider, on the
same terms. `build_provider` makes it from the config.

**The control service:** a link on a listed server in the form of decision 3 is a `lasuite_meet` link (`_platform_for`); a passcode
typed with one is not used. **Settings**: **La Suite Meet** among the **Platforms**, **La Suite Meet servers**. **The room page**:
the platform's name. No new words on the room's screens: waiting is the lobby's sentence every platform has.

No key file: a guest needs none.

## 5. The table's controls

| The table | La Suite Meet's page | Known from |
|---|---|---|
| **Mute**, **Unmute** | the microphone toggle ("Disable microphone", "Enable microphone") | its `aria-pressed`; refused in words while disabled |
| **Turn camera off**, **on** | the camera toggle ("Disable camera", "Enable camera") | its `aria-pressed`; refused in words while disabled |
| **Raise hand**, **Lower hand** | `controls-hand-raise`, `controls-hand-lower` | which of the two the page draws |
| **Leave** | `controls-leave`, then the page is closed whether La Suite Meet confirms or not | |
| **Magnify** | the room's own browser | as for the other platforms |

**Not offered**, because the room would have to read La Suite Meet's panels and menus by their words: **Participants**, **Chat**,
**Reactions**, **Captions** (La Suite Meet's subtitles), the views, **Pin**, **Hide self view**, and everything of the **Host** screen
(the room joins as a guest, which has no host rights). The recording indicator is not read.

## 6. Not built

Sharing the room's screen; La Suite Meet's recording, transcription, summaries and subtitles (they stay La Suite Meet's own); meeting
notes of a La Suite Meet call (`croom.notes.call` allows notes only of a Jitsi Meet call); a room signed in to La Suite Meet
(ProConnect or another identity provider), and with it host rights and walking straight into a trusted or restricted room; the
camera's live picture on the table during the call, and **Frame people**; SIP; end-to-end encryption (in the backend's models, not in
the frontend as read); a PDF guide.

## 7. Testing, and what is verified

Test-first, against a stand-in: `tests/unit/meeting/lasuite_meet_stub.py` answers the browser's requests for a made-up server name in
the venv's Chromium: `/api/v1.0/config/`, the room's page (a join screen with the name field, the two toggles and **Join**, then the
meeting's control bar, as section 2 names them, in English when `i18nextLng` says so and in French otherwise), the backend's `join/`
and `request-entry/` with each answer of section 2, and `/feedback` with each reason; plus the waiting room, a host who admits or
refuses, a host who disables the microphone, a press the page ignores, the idle warning's end, being removed, the meeting deleted,
a connection lost, a silent sign-in sent to another host. The provider's tests run the real provider in the real `TvDisplay` against
it. Links, the config, the calendar, Settings, the join route and the room page have tests of their own; `tests/unit/docs` holds the
reference to the code.

**Never verified:** a real room with a camera, a microphone and a TV; a Raspberry Pi's Chromium; ProConnect; whether people hear each
other, and a call between two machines; the same join used twice on a real server.

## 8. A real server

Tried on 2026-12-08 on the development machine: La Suite Meet 1.39.0's published backend and frontend images
(`lasuite/meet-backend`, `lasuite/meet-frontend`), LiveKit, PostgreSQL 16 and Redis 7 in containers, with `ALLOW_UNREGISTERED_ROOMS`
on, no identity provider and a self-signed certificate.

What it showed, through the server's own API:

- `POST /api/v1.0/rooms/<code>/join/` on a code nobody had opened answers with the room, `access_level` `public` and a `livekit`
  object (its server's address, the room and a token): the room walks in, as the provider reads it.
- On a room made `restricted`, `join/` answers without `livekit`, and `request-entry/` answers `status` `waiting` and `livekit` `null`:
  the room waits for a host, as the provider reads it.
- The backend must reach LiveKit's API itself (it fails with a server error while it cannot): a server's own concern, not the room's.

The real provider did not join through La Suite Meet's page in that first try: headless Chromium on this machine never answers a
request for a camera, a fake one included (`getUserMedia` with video and `enumerateDevices` both hang, on any page), and La Suite
Meet's page asks for the devices before it draws its name field.

**A second run**, the same day (T-017, `experiments/lasuite-meet/`): La Suite Meet 1.39.0's backend and frontend, LiveKit 1.13.11,
PostgreSQL 16, Redis 7 and Keycloak 26.4 as the identity provider, with the server's silent sign-in on, behind nginx with a
certificate authority made for the run, all on the loopback address. The real provider in the real TV display ran in a headed
Chromium on a virtual screen (`xvfb-run`), with Chromium's made-up camera and microphone, where La Suite Meet's page draws. A host
signed in through Keycloak in a browser of their own made each call with La Suite Meet's API and let the room in, refused it, removed
it and deleted a call with the same API, the one its page uses; LiveKit's own API said who was in each call and the state of their
tracks. What it showed, step by step (`real_join.py`, 35 steps as expected in the third run):

- The join as a guest through La Suite Meet's own page: the language set, the name typed, the toggles set, **Join**; the page in
  English; no request to the identity provider or to the server's sign-in, with silent sign-in on.
- An open call with the host in it: muted at join as asked (LiveKit had no microphone track of the room), **Unmute** (LiveKit then
  had it, not muted), the camera off (LiveKit's camera track muted) and on, the hand up and down, all confirmed on the page; the
  host's page showed the room's name and its picture; **Leave** took the room out of LiveKit's room, left the host in the call, and
  left no cookie of the server's origin.
- Removed by the host (`remove-participant`): `/feedback` with reason 4, said as a removal. A restricted call and a trusted one:
  the waiting room, the room's name on the host's list (`waiting-participants`); let in (`enter`), the room went in; refused, the
  join ended with decision 9's words. The call deleted by its host while the room was in it: reason 5, said; its link joined again:
  `410`, said as deleted.
- A host who keeps participants' microphones off (the room's `can_publish_sources` without the microphone): joined, the toggle
  disabled, **Mute** not offered, a tap refused in decision 8's words, and LiveKit had no microphone of the room.
- `ALLOW_UNREGISTERED_ROOMS` false: a code nobody had opened, `404`, said. The idle warning on (after 10 seconds alone): the page
  went to `/feedback` with no reason two minutes later, and the room went back to its screensaver without an error.
- A meeting address the server redirected to a host on no list: the page off the list loaded, and the join ended naming it.
- LiveKit stopped under a call: the page kept the call drawn, with no sign on it, for three minutes (186 seconds in a probe), then
  went to `/feedback` with `connectionLost`, said. A TV that cannot reach LiveKit while the server can: `connectionFailed`, said.

**What the stand-in had wrong.** A join while LiveKit was stopped: the server still answered the join with its `livekit` object,
and La Suite Meet's page drew the call while LiveKit tried to connect (section 2's new bullet). The room took **Leave** enabled for
the call, said it was connected, and wrote in its journal that the host kept its microphone and camera off; the page then gave up and
the room said the media server could not be reached. The stand-in had gone to `/feedback` without drawing the call. The provider now
reads LiveKit's connection toast (decision 11), and the stand-in draws the call that way, its toggles disabled, while it connects.

Not shown on the real server: the same join used twice (reason 2), nobody answering in the waiting room for five minutes, a press the
page ignores, a TURN server, ProConnect, another person on another machine, sound between people.
