# Jitsi Meet, on a server the organization names

**Date:** 2026-11-29. **Status:** approved by the owner as a roadmap item ("Meetings on a service you host yourself"); written
before the code.
**Builds on:** `2026-09-25-zoom-meeting-sdk-design.md` (a page of the room's own on the loopback address, a bridge, one-time join
parameters), `2026-10-07-tv-screensaver-and-one-page-design.md` (one browser page on the TV),
`2026-10-13-meeting-controls-and-dialogs-design.md` (the control model the table draws from) and
`2026-10-29-room-settings-design.md` (the key files).

## 1. Intent

A room joins Zoom and Google Meet, whose calls run on their servers: the room is the organization's, the call is not. Jitsi Meet
is free software an organization can run on a server of its own. A room that joins a meeting there makes the call the
organization's too. So: a room joins a Jitsi Meet meeting from **Join now** (a booking whose link is on one of the organization's
Jitsi servers) and from a typed link, shows it on the TV, and gives the table the controls the other platforms have, as far as
Jitsi's own interface for embedders allows.

## 2. What Jitsi gives, as its documentation says today

Read on 2026-11-30 from Jitsi's handbook (`jitsi.github.io/handbook`, the IFrame API pages, the configuration page, the Docker
guide, the token pages), from `lib-jitsi-meet`'s token document, and from the source of `jitsi-meet` where the handbook is silent.

- **The IFrame API.** A page loads `https://<server>/external_api.js` and makes `new JitsiMeetExternalAPI(domain, options)`, which
  puts the server's own meeting page in an iframe (always over `https`) and gives the embedding page *commands*
  (`executeCommand`), *events* (`addListener`) and *functions* (`isAudioMuted()`, `getRoomsInfo()`). The options are the room's
  name, `userInfo.displayName`, `jwt`, and `configOverwrite`, which may set only the keys the server's page lets a link set.
- **Commands the room uses:** `toggleAudio`, `toggleVideo`, `toggleRaiseHand`, `setTileView`, `sendChatMessage`, `password`,
  `hangup`, and for a moderator `muteEveryone`, `muteRemoteParticipant`, `kickParticipant`. A command answers nothing: what it
  did is known from an event or from a function read afterwards.
- **Events the room uses:** `videoConferenceJoined`, `videoConferenceLeft`, `readyToClose`, `passwordRequired`, `errorOccurred`
  (with the coded name of the error, its kind and whether it is fatal), `audioMuteStatusChanged`, `videoMuteStatusChanged`,
  `raiseHandUpdated`, `tileViewChanged`, `participantJoined`, `participantLeft`, `participantKickedOut`, `participantMuted`,
  `participantRoleChanged`, `displayNameChange`, `incomingMessage`, `outgoingMessage`, `recordingStatusChanged`,
  `transcribingStatusChanged`.
- **There is no command for a reaction**, none that says whether the server can caption, none that hides the self view, and no
  event that says which person is pinned or that a person who knocked has gone away.
- **A lobby and a password.** A room that meets a lobby is told `errorOccurred` with the name
  `conference.connectionError.membersOnly`; with `lobby.autoKnock` it knocks by itself. A room that meets a password is told
  `passwordRequired` and answers with the `password` command; a wrong one is told `passwordRequired` again.
- **A secured server** takes a JSON Web Token: with a secret shared with the server (HS256: issuer, audience, `sub`, `room`,
  `exp`, and the participant's name under `context.user`), or signed by a key the server knows. Without one such a server
  answers `connection.passwordRequired`, or lets a guest wait for a moderator (`conference.authenticationRequired`).
- **A self-hosted server differs from `meet.jit.si` by its name only**: the script, the commands and the events are the same,
  as old or as new as the server's version of Jitsi Meet.
- **`meet.jit.si` itself** asks the first person in a meeting to sign in with a Google, GitHub or Facebook account (since
  August 2023), and its interface says of an embedded call: "Embedding is only meant for demo purposes, so this call will
  disconnect in {{timeout}} minutes." It is a public demonstration service, not a server of the organization's.

## 3. Decisions, each with its reason

1. **A page of the room's own embeds the IFrame API from the named server**, as the Zoom page embeds Zoom's SDK. *Compared with
   driving Jitsi's own page, as the room drives Google Meet's:* Meet has no interface for an embedder, so the room reads Meet's
   buttons by their labels and presses them, and every change of Meet's page can break a control. Jitsi publishes commands and
   events and keeps them stable across versions, so nothing has to be found on a page or pressed. What driving the page would add
   (reactions, the lobby's list, Jitsi's dialogs) is exactly the part that breaks, on a page that differs from one server's
   version to the next. The cost of the embedding: the meeting runs in an iframe of another origin, which the room's page cannot
   read, so Jitsi's own dialogs do not come to the table (section 6).
2. **A link is Jitsi's only when its host is on the room's list.** A self-hosted server has any name, so nothing in a link's
   shape says "Jitsi". `meeting.jitsi_domains` in the config, **Jitsi Meet servers** in **Settings**, then **Meetings**, is the
   list: each entry a host, with a port when the server has one (`meet.example.org`, `meet.example.org:8443`). The match is exact
   (after lower case and a final dot): a subdomain of a listed name is another server. The list is empty by default, and
   `meet.jit.si` is on it only when someone types it. *A link to a host that is not on the list is never opened*: not from a
   booking (it is not read as a meeting link at all), not typed (the join route answers "Unsupported meeting link"), and the
   page's own content security policy would refuse the script and the frame if the code were ever wrong (decision 9).
3. **`jitsi` is a platform like the others** (`meeting.platforms`, the **Platforms** setting), not a default: a room joins Jitsi
   when the platform is on and at least one server is named. With the platform on and no server the journal says so once.
4. **The meeting is the link's path**, one segment (`/WeeklyReview`) or two (`/tenant/WeeklyReview`). A link with no path names
   no meeting and is refused in words. **A link's query and fragment are dropped**: Jitsi reads settings from a link's fragment
   (`#config.…`), and a token from its query, and the room takes its settings from its own config and joins as itself. A link
   written with `http://` is joined over `https`, which is all the IFrame API speaks.
5. **The room's name in the meeting is the room's name** (`room.name`), given as `userInfo.displayName`. **Camera and
   microphone** start as **Camera on at join** and **Microphone on at join** say (`startWithVideoMuted`,
   `startWithAudioMuted`), and what the table shows afterwards is what Jitsi says it has, read once the room is in. The
   page before the meeting (`prejoinConfig.enabled`) is turned off: nobody is at the TV to press **Join meeting**.
6. **A password** is typed at the table, as a Zoom passcode is. The link has none, so the first join is made without one; when
   Jitsi asks, the join ends with "Jitsi needs the meeting password", the room page puts the link back with the passcode field,
   and **Join again** sends it. A wrong one is the same card again. A password is never read from an invitation's text.
7. **A lobby**: the room knocks by itself with its name (`lobby.autoKnock`), the table says "Waiting for the host to let the room
   in", and the wait is five minutes, as Zoom's waiting room. A moderator's refusal ends the join with "The meeting's moderator
   did not let the room in". A server that makes guests wait for a moderator to start the meeting is the same wait. **When it is
   not let in**, for any reason, the room says Jitsi's reason in plain words, closes the page and goes back to its screensaver:
   it never stays knocking unseen.
8. **A secured server: the room holds a key, kept like the other keys.** `/etc/croom/jitsi-credentials.json`, mode 600, the
   room's user's, saved by the root helper from **Settings**, then **Meetings** (**Upload** or **From USB stick**), never in
   `config.yaml`, never logged, never read back. It names the one server it is for and holds either the application's ID and
   secret, from which the room signs a token for each join (for that meeting only, good for three hours, carrying the room's
   name), or a token made elsewhere, sent as it is. *A token made for each join* is the better default: nothing long-lived
   leaves the room, and a token seen on the way opens one meeting for an afternoon. *A ready-made token* is for a server that
   checks tokens against a public key, where the room cannot sign. **The key goes to the server it names and to no other**: a
   join on any other listed server is made as a guest.
9. **The page's policy names one server.** The room's page is served on the loopback address, to the room's own browser only,
   with a content security policy made for the join: scripts from itself and `https://<server>`, frames from `https://<server>`,
   connections to itself, nothing else from anywhere. Camera, microphone, speaker choice, full screen and autoplay are delegated
   to that origin and to no other by a permissions policy; screen capture is not delegated, since a room shares nothing in this
   version. The server is asked not to make requests to third parties (`disableThirdPartyRequests`). **What this does not
   cover:** the meeting page inside the iframe is the server's, under the server's own policy. What it loads is the business of
   whoever runs the server, which is the point of naming it.
10. **The table's controls are the ones Jitsi confirms** (section 5). A control is offered only when the server's script lists
    its command, and is answered from the event or the read that follows it. A command that brings no confirmation in five
    seconds is a refusal in words ("Jitsi did not mute the microphone"), never a guess.
11. **No dialogs on the table, no dialog policy.** Jitsi draws its dialogs inside its own frame. A recording or a transcription
    is said under the meeting's title from `recordingStatusChanged` and `transcribingStatusChanged`, which is the part of the
    dialogs' work that matters most.
12. **A lost connection ends the meeting on the room's side.** Jitsi's page tries again by itself; a room that showed "connected"
    over a page that is reloading would lie, and one that showed an error while the page quietly joined again would leave a
    ghost in the meeting. On a fatal error the room closes the page and says what happened; **Join again** is one tap.

## 4. What is built

**Links** (`croom.links`): `jitsi_domain(text)` reads an entry of the list (a host, a port; a pasted address loses its scheme and
path), `link_jitsi_room(url, domains)` answers `(server, room)` for a link on a listed server, or `None`.

**Config** (`croom.core.config`): `meeting.jitsi_domains` (a list, empty; entries that are not a server's name are left out with
a warning) and `meeting.jitsi_credentials_path`. `DEFAULT_PLATFORMS` is unchanged.

**Calendar** (`croom.calendar.providers`): `MeetingPlatform.JITSI`; `detect_meeting_platform`, `extract_meeting_url` and
`extract_meeting_urls` take the room's Jitsi servers; the calendar service gives them to the Google and Microsoft 365 providers.
In Google Calendar a Jitsi link typed into an event wins over the Meet link Workspace attaches by itself, as a Zoom link does. In
Microsoft 365 a Jitsi link is joinable, as Zoom's and Meet's are.

**The key** (`croom.meeting.jitsi_auth`): the file's two shapes, `jitsi_not_configured_reason`, and `jitsi_token` (HS256 with the
standard library: `iss` and `aud` the application's ID unless the file says otherwise, `sub` `*` unless the file says otherwise,
`room` the meeting's name in lower case, `nbf`, `exp`, `context.user.name`).

```json
{"domain": "meet.example.org", "app_id": "croom", "app_secret": "REPLACE"}
{"domain": "meet.example.org", "token": "REPLACE"}
```

**The site** (`croom.meeting.providers.jitsi_site`): on `127.0.0.1`, an ephemeral port, the room's own browser only: `GET
/meeting?server=<server>` (the page, with the policies of decision 9; a server that is not on the list is `404`),
`/static/meeting.js`, and `/join/<token>` (the join's parameters, once, never cached: they may hold the token and the password).

**The page** (`jitsi_page/meeting.html`, `meeting.js`): loads the server's `external_api.js`, makes the API object, and is the
bridge `window.croomJitsi` (`read`, `setMuted`, `setCamera`, `control`, `leave`). It tells the provider what happens through
`croomJitsiEvent` (a name of its own: Zoom's bridge is exposed on the same browser page).

**The provider** (`croom.meeting.providers.jitsi.JitsiProvider`, platform `jitsi`, "Jitsi Meet"): joins, waits (90 seconds; five
minutes in a lobby), reads what Jitsi has, keeps the control model, the people and the chat, and leaves. `build_provider` makes
it from the config.

**The control service**: a link on a listed server is a `jitsi` link (`_platform_for`); a password for a Jitsi link may be any
one line of up to 64 characters (Zoom's keeps its own alphabet); nothing else changes. **Settings**: **Jitsi Meet** among the
**Platforms**, **Jitsi Meet servers**, **Jitsi server key** (a fourth kind of key file, `jitsi`). **The room page**: the
platform's name, and the passcode card for Jitsi's refusal.

## 5. The table's controls

| The table | Jitsi | Known from |
|---|---|---|
| **Mute**, **Unmute** | `toggleAudio`, only when `isAudioMuted()` differs from what was asked | `audioMuteStatusChanged` |
| **Turn camera off**, **on** | `toggleVideo`, only when `isVideoMuted()` differs | `videoMuteStatusChanged` |
| **Raise hand**, **Lower hand** | `toggleRaiseHand` | `raiseHandUpdated` for the room |
| **Gallery view**, **Speaker view** | `setTileView` | `tileViewChanged` |
| **Participants** (names, muted, video off, moderator) | `getRoomsInfo()` | read at each change of the roster |
| **Chat**: read, and **Send** | `incomingMessage`; `sendChatMessage` | `outgoingMessage` |
| **Leave** | `hangup`, then the page is closed | `videoConferenceLeft` |
| **Host**, when the room is a moderator: **Mute all**; **Mute** and **Remove** on a person | `muteEveryone`, `muteRemoteParticipant`, `kickParticipant` | `participantMuted`, `participantLeft` |
| "This meeting is being recorded.", "…transcribed." under the title | | `recordingStatusChanged`, `transcribingStatusChanged` |
| **Magnify** | the room's own browser | as for Zoom and Meet |

**Hidden, because Jitsi gives no way:** **Reactions** (no command); **Captions** (the command exists, but nothing says whether the
server has a transcriber, and without one it does nothing); **Hide self view**; **Pin** (no event says who is pinned, so the row
could not say **Unpin** truthfully); the lobby's list with **Admit** (an event says that someone knocks, none that they have left:
the list could not be kept true; the knock shows on the TV as Jitsi's own notice, where the touchpad answers it); **Start
recording**, **Lock meeting**, **End meeting for everyone** (each needs a part of the server that the API cannot ask about);
Jitsi's dialogs.

## 6. Not built

Sharing the room's screen. The camera's live picture on the table during a Jitsi meeting, and with it **Frame people** and Auto
framing in the call: the camera view's tap (spec 2026-11-01) looks at the top document of the call's page, where Zoom and Meet
open the camera, and Jitsi opens it inside its frame. Breakout rooms. End-to-end encryption keys. A token taken from a link. More than one secured server
(one key file, one server). A typed key (the file is uploaded). A check command. A password read from an invitation. Jitsi as a
Service (8x8): it is the same interface on a hosted service, it may work when its domain is listed and its token uploaded, and
nothing of it was tried. A PDF guide.

## 7. Testing, and what is verified

Test-first, against a stand-in: `tests/unit/meeting/jitsi_stub.py` is a script served in `external_api.js`'s place, in the venv's
Chromium, at a made-up server name that the browser's requests are routed for. It has the constructor, the commands, the events
and the functions of section 2 as the handbook documents them, and the behaviours that matter: a lobby, a password, a refusal, a
server that wants a token, a script too old to have a command, a command that brings no event. The provider's tests run the real
page, the real site and the real provider against it. Links, the config, the calendar providers, the key and the token, Settings,
the join route and the room page have tests of their own; `tests/unit/docs` holds the reference to the code.

One real join was tried against a throwaway self-hosted Jitsi (Jitsi's own `docker compose`) with a headless browser: section 8
says exactly what that showed.

**Never verified:** a real room with a camera, a microphone and a TV; sound and picture between two rooms; a Raspberry Pi's
Chromium; a server on the internet behind a real certificate; a server older than the one in the container; `meet.jit.si`; Jitsi
as a Service; a token checked against a public key.

## 8. The real join

Run by hand on 2026-11-30, on a development machine, with the two files in `experiments/jitsi/`. `up.sh` starts Jitsi's own
Docker setup (the release `stable-11509-1`: its web, Prosody, Jicofo and videobridge containers) with every port on the loopback
address and a self-signed certificate. `real_join.py` drives the room's real provider, loopback site and page in a headless
Chromium with a made-up camera and microphone (`--use-fake-device-for-media-stream`), told to accept the container's
certificate. A second headless browser is the other person: a page on the Jitsi server itself that uses the IFrame API as the
handbook shows, so that it can be the moderator. Afterwards the containers, their network, their config and their images were
removed.

**What it showed, 41 steps of 41 as expected on the last run:**

- Alone in a meeting it starts: the join; the script lists all ten commands the room uses; microphone off and camera on at the
  start, as asked; the roster holds the room, by its name; the first in a meeting on that server is its moderator; Jitsi says
  which view it shows at the join (`tileViewChanged`), so the view's button is there from the start; the meeting is in a frame
  of the named server; unmute, mute, camera off and on, raise and lower the hand, gallery and speaker view, a chat message
  sent; leaving.
- Beside a moderator: the roster of two, the other person seeing the room by its name; chat in both directions; the other
  person seeing the room's raised hand; the moderator's mute of the room reaching the table; the room removed, said at the
  table ("A moderator removed the room from the meeting"), and the TV's page given back.
- A lobby the moderator turns on: the table says waiting, the moderator is told the room knocks by its name, lets it in; and,
  in a second meeting, refuses it ("The meeting's moderator did not let the room in").
- A password the moderator sets: asked of the table; a wrong one said; the right one lets the room in.
- The room as moderator: **Mute** on a person, **Mute all**, **Remove**, and the other person removed.
- On the same server set to ask for a token (`up.sh up jwt`): a guest refused ("…asks for a sign-in: add the server's key in
  Settings, Meetings"); let in with a token the room signed; refused with a wrong secret ("…did not accept the room's key…").
  A signed token also opened meetings named `CroomExp-Weekly_Review…`, `Team%20Sync…` and `R%C3%A9union…`.

**What it changed.** The first run had three steps that did not go as expected, each a difference between the server and its
documentation or the stand-in, and each is now in the code and in the stand-in:

1. `isAudioMuted()` went on answering the old state for a moment after `audioMuteStatusChanged` had said the new one, so a
   reading taken at once put the old state back on the table. A control now answers only once the read agrees with the event,
   and every change is read once more a second later.
2. `getRoomsInfo()` lists the room itself with its role and without `audioMuted` and `videoMuted`. The room's own row is filled
   from the room's own state.
3. `participantMuted` names the person `id`; the handbook says `participantId`. Both are taken.

**What it did not show.** Sound or picture: nothing looked at either, and with two people on one machine the media never crossed
a network. A real camera, microphone, TV or Raspberry Pi. A certificate a browser trusts by itself. A meeting of more than two,
a recording, a transcription, a token checked against a public key, `meet.jit.si`, Jitsi as a Service.
