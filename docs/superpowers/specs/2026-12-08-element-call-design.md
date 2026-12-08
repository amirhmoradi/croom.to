# Element Call (Matrix), on servers the organization names

**Date:** 2026-12-08. **Status:** a roadmap idea (Element Call, from the integrations research of 2026-12-06), which the owner
approved for a design on 2026-12-08. This is the design, written before any code. The owner decided every question of section 10
on 2026-12-08, taking each recommendation and each decision of section 3 as proposed; building started the same day, with the room
account (decision 5, way (b)) first.
**Builds on:** `2026-11-29-jitsi-meet-design.md` (a self-hosted call service, a list of servers, the passcode card, the waits),
`2026-12-07-bigbluebutton-design.md` (driving a self-hosted service's own page on the TV, every host on the list, the markers of
the service's own browser tests; on its pull request, #93, when this was written), `2026-10-07-tv-screensaver-and-one-page-design.md`
(one browser page on the TV), `2026-10-07-google-meet-room-account-design.md` (a room that signs in to a service) and
`2026-10-29-room-settings-design.md` (the key files).

## 1. Intent

Element Call is the video call of Matrix, the open protocol for chat and calls that organizations can run on servers of their
own. An organization that runs a Matrix homeserver can run Element Call beside it, and the call then stays on its machines, as
a call on its own Jitsi Meet or BigBlueButton server does. So: a room joins an Element Call meeting from **Join now** (a booking
whose link is on one of the organization's Element Call servers) and from a typed link, shows it on the TV, and gives the table
the controls Element Call's page lets it work truthfully: the microphone, the camera, perhaps the hand, and leaving.

This is harder than Jitsi or BigBlueButton in one way that shapes the whole design: **a person in an Element Call meeting is
always a Matrix account.** What other services call a guest is, here, an account the call's page makes for the person on a
homeserver. Who the room is in a meeting (section 3, decision 5) is the first thing the owner has to decide.

## 2. What Element Call gives, as its own sources say today

Read on 2026-12-08, all from the projects' own repositories, none of it tried:

- Element Call (`github.com/element-hq/element-call`, branch `main` at `4708126545`, latest release v0.30.1 of 2026-12-07, AGPL-3.0
  or Element's commercial licence): `README.md`, `docs/embedded_standalone.md`, `docs/url_params.md`, `docs/controls.md`,
  `docs/self_hosting.md`, `docs/matrix_rtc_modes.md`, `config/config.sample.json`, `src/config/ConfigOptions.ts`, `src/UrlParams.ts`,
  `src/widget.ts`, `src/controls.ts`, `src/room/RoomPage.tsx`, `RoomAuthView.tsx`, `LobbyView.tsx`, `KnockLobbyView.tsx`,
  `useLoadGroupCall.ts`, `InCallView.tsx`, `CallEndedView.tsx`, `src/auth/useRegisterPasswordlessUser.ts`,
  `useInteractiveRegistration.ts`, `useInteractiveLogin.ts`, `LoginPage.tsx`, `src/components/CallFooter.tsx`,
  `MediaMenuButton.tsx`, `src/button/Button.tsx`, `ReactionToggleButton.tsx`, `locales/en/app.json`, and its own browser tests
  (`playwright/spa-helpers.ts`, `access.spec.ts`, `create-call.spec.ts`, `errors.spec.ts`), with `docker-compose-dev.yml` and
  `backend/dev_homeserver.yaml`.
- The MatrixRTC Authorization Service (`github.com/element-hq/lk-jwt-service`, `main` at `b3ecf0e931` and the release v0.10.0 of
  2026-11-12): `README.md`, `docs/security.md`, `docs/deployment.md`.
- Synapse (`github.com/element-hq/synapse`, release v1.166.0 of 2026-11-24): `docs/usage/configuration/config_documentation.md`
  (`enable_registration`, `enable_registration_without_verification`, `allow_guest_access`, `registration_requires_token`,
  `matrix_rtc`) and `synapse/config/experimental.py`.
- The Matrix Authentication Service (`github.com/element-hq/matrix-authentication-service`, `main`): `docs/setup/homeserver.md`.
- Element Web (`github.com/element-hq/element-web`, `develop`): `docs/config.md`, the `element_call` section.

What they say:

- **Three ways to run Element Call.** *Standalone*: the "full package", a static web app on a server of its own
  (`call.example.org`), that signs in to a homeserver itself and is the call; it is "recommended for standalone/guest access
  usage". *Widget*: inside a Matrix client (Element Web, Element X), which signs in and does the Matrix part, while Element Call
  does only the call; the two talk over the Matrix widget API (`postMessage`). *Component* (experimental): a React component that
  an application with its own Matrix client puts in its page (`@element-hq/element-call-component`).
- **A link to a call** (standalone only) is `https://<call server>/room/#/<name>?roomId=!id:server&password=…`, with
  `viaServers=` when the Matrix room is on another homeserver. Everything after `#` stays in the browser: the room's ID, and the
  password, which is the call's end-to-end encryption key when the call uses a shared secret. Parameters are read from the
  fragment first and from the query after, "for backwards compatibility". A name with no `roomId` is a room alias, completed
  with the default homeserver's name. `https://<call server>/<name>` is a **deprecated** form whose calls are unencrypted and
  shared by everyone who types the same name. Element Web gives links for guests only when its `element_call.guest_spa_url` is
  set, and only "for public video rooms".
- **Who joins a call.** Standalone Element Call needs a signed-in Matrix account. A person who is not signed in sees **Join as
  guest** (a display name, `joincall_displayName`, and **Continue**, `joincall_joincall`), or, when the link carries
  `displayName=`, nothing at all: the page makes a "passwordless user" by itself. Either way it **registers a real account** on
  the homeserver its own `config.json` names (`default_server_config`) through the Client-Server API's `/register`, with a random
  user name and a random password kept in the browser's storage; it accepts the server's terms by itself and answers a captcha
  only if a person solves it. That is not Matrix's own guest access (Synapse's `allow_guest_access`, off by default), which
  Element Call does not use. Its self-hosting guide says this needs "a homeserver with registration enabled without any 3pid or
  token requirements", and recommends "a new server where any user account created has not joined any normal rooms". Synapse
  calls such registration (`enable_registration_without_verification`) "a known vector for spam and abuse".
- **Signing in** is a user name and a password (`m.login.password`, the page `/login` with `login_username`, `login_password`,
  `login_login`). No other way to sign in was found in the files read, and no file in its source tree is named for single
  sign-on. The Matrix Authentication Service, which newer homeservers put
  in front of Synapse, keeps `/login`, `/logout` and `/refresh` for older clients in its "compatibility layer", and does not list
  `/register`.
- **Getting into the call's Matrix room.** The page asks the homeserver for a summary of the room (MSC3266) and then: joins a
  public room; for a room that asks to knock, shows **Request to join call** (`lobby_joinCall`, labelled so) and then "Request
  sent! Waiting for permission to join…", and joins by itself once a member lets it in; refuses a private room ("not joinable");
  says **Access denied** when the knock is refused, **Banned**, and **Call not found** for no such room. A room the account was
  invited to is joined.
- **The lobby.** Before the call the page shows a preview with the microphone and camera, and **Join call** (`lobby_joinCall`).
  `skipLobby` skips it, but then "the audio and video inputs will be muted by default".
- **The markers the room would read and press**, from Element Call's source and its own tests: `incall_mute` and
  `incall_videomute` (the microphone's and the camera's buttons, `role="switch"` with `aria-checked` saying whether each is on;
  with a choice of devices the camera's button is a split button whose marker was not found), `incall_leave` (**End call**),
  `incall_screenshare`, the reactions button whose menu holds **Raise hand** and **Lower hand** (labels, no `data-testid`),
  `videoTile`, `roomHeader_participants_count`, the reconnecting notice (`data-state="open"`), and the views that end a join:
  **Call ended** (removed), **Access denied**, **Banned**, **Call not found**, and the call-ended page
  ("…, your call has ended.").
- **The page's own interface on `window`** (`window.controls`) has picture-in-picture and the choice of the sound's output, and
  nothing that mutes or reads the microphone or the camera.
- **The widget API** can: join (`io.element.join`), hang up (`im.vector.hangup`), and set and read the microphone and camera
  (`io.element.device_mute`, which "will always" answer with the resulting state). But the host of a widget does the Matrix part
  for Element Call: it must grant and carry out a long list of capabilities, among them sending and reading room state, sending
  and receiving the call's encryption keys as to-device messages, delayed and sticky events, the transports and LiveKit token
  requests, all on a signed-in Matrix account.
- **What a server needs.** A homeserver with MSC3266 (room summary), MSC4140 (delayed events), MSC4222 (`state_after` in sync)
  and the MatrixRTC transports endpoint (MSC4143/MSC4519; Synapse's `matrix_rtc` option), a **LiveKit** SFU, and the **MatrixRTC
  Authorization Service** (`lk-jwt-service`), which checks that the person is in the Matrix room and gives a LiveKit token. The
  guide puts the SFU and the service behind one name (`matrix-rtc.example.com/livekit/sfu`, `/livekit/jwt`). For standalone use,
  the app is built from source or taken as a Docker image, with a `config.json` naming the homeserver.
- **Whose media server.** The first participant of a call names the SFU for everyone (`foci_preferred`). So a call started by
  someone of another homeserver, over Matrix federation, uses that homeserver's SFU. Whether users of other homeservers may send
  sound and picture through an SFU depends on the service's version: in v0.10.0 `LIVEKIT_REMOTE_CAN_PUBLISH_HOMESERVERS` defaults
  to `*` (all, when the service runs as an application service), and the `main` documentation says that unset means "remote users may only subscribe".
- **The backend is moving.** `lk-jwt-service`'s `main` says releases after 0.10.0 "only run as an application service", and its
  deployment guide asks for Synapse 1.167.0 or later and `lk-jwt-service` 0.11.0 or later. On 2026-12-08 neither was released
  (Synapse 1.167.0 was a release candidate of 2026-12-01; `lk-jwt-service`'s latest release was 0.10.0). Element Call itself is
  moving call memberships from room state to sticky events (MSC4354, `matrix_rtc_mode` `compatibility` or `matrix_2_0`).
- **What the page sends elsewhere.** The full package sends data "to the Posthog, Sentry and Open Telemetry targets specified by
  the administrator in the `config.json`", and the call's page opts in to analytics by default when nobody has chosen ("During the
  beta, opt into analytics by default"). **Join as guest** says "By clicking 'Join call now', you agree to our Software and
  Services License Agreement (SSLA)", linking `config.json`'s `ssla` (by default Element's own agreement); a join by
  `displayName=` never shows that page.

## 3. Decisions, each with its reason (proposed; confirmed by the owner on 2026-12-08)

1. **The room drives Element Call's own standalone page on the TV**, as it drives BigBlueButton's: the TV's one page goes to the
   call server's address, and the room reads and presses the markers of section 2. *Compared with being the widget's host:* the
   widget API's controls are the cleanest of any service (a mute that answers with the new state), but the room would have to be
   a Matrix client of its own, carrying out the capabilities listed in section 2 with the call's encryption keys among them. That
   is a larger body of code than the rest of the provider, in a part of Matrix that section 2 shows is still changing.
   *Compared with the component:* it is a React component and a new third-party package, under the AGPL, built into the room's
   own page; the owner decides new packages, and this design does not propose it. The cost of driving the page is BigBlueButton's:
   a version that renames a marker breaks that control, and a control whose marker is not on the page is not offered.
2. **A link is Element Call's only when its host is on the room's list, and every host the TV's page reaches is on the list.**
   `meeting.element_call_domains` in the config, **Element Call servers** in **Settings**, then **Meetings**, each entry a host
   with a port when it has one, read and matched as the Jitsi list is. The list holds the call server, the homeserver its
   `config.json` names and the host of the SFU and the authorization service (with the guide's layout: `call.example.org`,
   `matrix.example.org`, `matrix-rtc.example.org`). While the room has the page, it refuses every page load, request and
   WebSocket to a host off the list, and the join ends naming it ("Element Call went on to matrix-rtc.example.net, which is not
   one of the room's Element Call servers: add it in Settings, Meetings"). So **a call whose SFU is another organization's is not
   joined**, and analytics sent to a host off the list never leave. *What this does not cover:* the sound and picture travel over
   WebRTC to addresses the SFU gives, which the room's browser cannot filter by name. The list is empty by default.
3. **The links the room joins:** `https://<call server>/room/#/<name>?roomId=…` (with or without `password=` and `viaServers=`),
   the same with the parameters in the query, and `https://<call server>/room/#/<alias>`. **The fragment is kept**, since its
   `password` is the call's key; every parameter the room sets itself (decision 6) replaces the link's own, and the link's other
   display parameters are dropped, as a Jitsi link's settings are. The link is never written to the journal whole: the journal
   names the server and the room's name. *Not joined:* the deprecated `https://<call server>/<name>` (unencrypted, open to anyone
   who types the name), a widget's address (`widgetId=`), `matrix.to` links and Element Web's room links (they open a Matrix room,
   not a call).
4. **`element_call` is a platform like the others** (`meeting.platforms`, **Platforms**, "Element Call"): the room joins Element
   Call when the platform is on and at least one server is named. With the platform on and no server the journal says so once.
5. **Who the room is in the meeting: one of two ways, for the owner to choose (section 10, question 1).**
   - **(a) As a guest, with no key.** The room opens the link with `displayName=` set to its **Name in meetings**
     (`meeting.display_name`; blank is the room's name), and the page registers an account by itself (section 2). This works only
     where the organization's homeserver allows registration without verification, which Element Call itself advises on a
     homeserver kept for the purpose and Synapse calls a vector for abuse. The page keeps the account's random password and its
     access token in the TV browser's storage, which the room clears after every meeting ("Where the session lands", below): so **each meeting
     registers a new account** on the homeserver, which the room never removes. The documents would say so.
   - **(b) As a room account, held in a key file.** `/etc/croom/element-call-credentials.json`, mode 600, saved by the root
     helper from **Settings**, then **Meetings** (**Upload** or **From USB stick**), never in `config.yaml`, never logged, never
     read back: `{"homeserver": "matrix.example.org", "user": "@room-4:example.org", "password": "REPLACE"}`. The CalDAV and MQTT
     key files are `{"password": …}` and this one has a password too, so, as for those two, **the upload slot decides the kind**
     (`element_call`, a `Kind` in `croom.settings.credentials`), never the shape alone; the file is refused in that slot unless it
     has all three keys, and `ANY_KEY` and `what_it_is` name the new kind beside the others. When the page asks
     for a sign-in, the room types the account into Element Call's own `/login` page **on the call server whose `config.json`
     names that homeserver, and on no other**. The account is one the organization makes, like the room account Google Meet uses:
     it can be invited to a private Matrix room, so a private call can be joined, and as a user of the organization's own
     homeserver it may always send sound and picture through its SFU, as `lk-jwt-service`'s security notes say. It needs
     password sign-in: a homeserver that signs in only through single sign-on is not joined (section 6).
   - **Where the session lands, and when it goes.** After a sign-in (b) or a registration (a), Element Call keeps the Matrix
     session in the TV browser's own storage for the call server's origin: an access token, and for a guest its random password.
     On a room with the signed-in Google profile that storage is `/var/lib/croom/meet-profile`, the service user's folder (mode
     700, beside the Google session), not root-only as the key file is. So the room **signs out at the end of every meeting**
     (Element Call's own sign-out, which ends the access token on the homeserver, whether the room left, was removed or the join
     failed) and then **clears the call server's origin storage**; it clears it again before each join and when the TV's browser
     starts, for a meeting a crash or a power cut ended without a sign-out. Between meetings nothing of the Matrix session stays in
     the profile; only the key file keeps the secret. **The password never goes in a URL, the journal or a trace**: it is typed
     into the login page's field and nowhere else, never given as a link parameter, never in a log line or an error, and the
     login page is never captured (the Meet page capture, armed under **Settings**, then **Check**, never runs on an Element Call
     page).
   *My recommendation:* (b) first, because it works with an ordinary homeserver, joins private calls, and makes no account per
   meeting; (a) after it, for organizations that already run a homeserver for guests.
6. **The room's own parameters on the link**, each to be confirmed against the release in containers before it is used:
   `displayName` (way (a) only), `lang` (the room's language when Element Call has it; the controls are read by marker and
   `aria-checked`, not by their words), `confineToRoom=true` (no way from the call to the app's home page). Not `skipLobby`: it
   would start the call muted, so the room sets the microphone and camera in the lobby and presses **Join call**.
7. **Microphone and camera** are set in the lobby as **Microphone on at join** and **Camera on at join** say, and what the table
   shows afterwards is what the page shows (`aria-checked`). The markers of the lobby's own switches were not found in the sources
   read; phase 2 finds them, or sets the two right after the join with `incall_mute` and `incall_videomute`.
8. **Waiting.** A Matrix room that asks to knock: the room presses **Request to join call**, and it is the lobby state, five
   minutes long, as Zoom's waiting room and Jitsi's lobby ("Waiting for the host to let the room in."). **Access denied** ends the
   join with "The meeting's members did not let the room in"; nobody letting it in within five minutes ends it with "Nobody let
   the room in within 5 minutes". A private room the room's account was not invited to ends it with "The call's Matrix room is
   private: invite the room's account to it" (way (b)), or "…: Element Call lets only invited people in" (way (a)). **Call not
   found**, **Banned**, and a homeserver that refuses to register a guest (a captcha, an email, a token) each end the join with
   their reason in words. **When it is not let in**, for any reason, the room says why and the TV goes back to its screensaver.
9. **The table's controls are the ones the page confirms** (section 5). A tap presses Element Call's own button, and the table
   changes only once the page shows the other state; a press that changes nothing within five seconds is a refusal in words
   ("Element Call did not unmute the microphone"), never a guess.
10. **The meeting's end is read from the page**: **Call ended** (the room was removed), the call-ended page, an error view, or the
    reconnecting notice still open after thirty seconds (a number for phase 2 to check: Element Call tries again by itself, and a
    room that showed "connected" over a call that is not would lie, as Jitsi's decision 12 says). The room says what it can tell,
    closes the page and goes back to its screensaver. The call-ended page's feedback form and **Create account** are never
    pressed.
11. **Analytics: the room says no for the people in it.** Where the page asks, or holds the choice in its settings, the room turns
    analytics off before the join (how, phase 2 finds in the release). Decision 2 refuses an analytics host off the list in any
    case. A host the organization lists is the organization's choice.
12. **No other dialog of the page comes to the table.** The **Touchpad** reaches whatever stays on the TV.

## 4. What phase 2 would build

Built on 2026-12-08, way (b) only, as listed here; section 11 says where the build differs from this design.
The same parts as BigBlueButton, in the same places:

- **Links** (`croom.links`): `link_element_call(url, servers)` answers an `ElementCallLink` (the call server, the room's ID or
  alias, whether the link carries a key, the address the room opens), or `None`.
- **Config** (`croom.core.config`): `meeting.element_call_domains` (a list, empty) and, for way (b),
  `meeting.element_call_credentials_path`. `DEFAULT_PLATFORMS` unchanged.
- **Calendar** (`croom.calendar.providers`): `MeetingPlatform.ELEMENT_CALL`; link finding takes the room's Element Call servers
  beside its Jitsi and BigBlueButton ones.
- **The provider** (`croom.meeting.providers.element_call.ElementCallProvider`, platform `element_call`, "Element Call"): opens
  the link, signs in (or, with way (a), not built yet, lets the page register), knocks when asked, sets the microphone and camera in the lobby, joins (90 seconds
  to be in the call; five minutes waiting), reads the page every second, keeps the control model and leaves. A guard on the TV's
  page refuses every request addressed to a host off the list while the provider has the page (corrected 2026-12-08, T-009: the
  guard sees a request's first address only, so a request a listed server redirects elsewhere is followed, and a page it
  redirects elsewhere loads before the room reads it and ends the join).
- **The key** (way (b)): a key file kind `element_call` in `croom.settings.credentials`, with the shape of decision 5.
- **The control service**: an Element Call link on a listed server is an `element_call` link (`_platform_for`); no passcode card
  (a call's key travels in its link). **Settings**: **Element Call** among the **Platforms**, **Element Call servers**, and for way
  (b) **Element Call room account**. **The room page**: the platform's name, and the waiting and refusal sentences in eleven
  languages where new ones are needed.
- **Docs**, in the same PR as the code: a reference section and its row in "What is verified, and what is not", the config and
  Settings rows, README lines (what works; the privacy section: the room talks to the servers you list), the privacy page's "What
  a room talks to" and the sovereignty page in eleven languages where Jitsi Meet and BigBlueButton are named as self-hosted calls,
  and the TV Pi manual (the config key, the key file and its mode, the outbound hosts: HTML, PDF and Confluence copy).

## 5. The table's controls

| The table | Element Call's page | Known from |
|---|---|---|
| **Mute**, **Unmute** | `incall_mute` | its `aria-checked` |
| **Turn camera off**, **on** | `incall_videomute` | its `aria-checked` (the split button's marker to be found) |
| **Raise hand**, **Lower hand** | the reactions menu's **Raise hand**, **Lower hand** | offered only if phase 2 finds a way to read it that does not depend on words |
| **Leave** | `incall_leave`, then the page is closed whether it confirms or not | |
| **Magnify** | the room's own browser | as for the other platforms |

**Not offered:** **Participants** (only a count is marked), **Chat** (Element Call has none: the chat is the Matrix room's, in a
Matrix client), **Reactions**, sharing the screen, **Captions**, the view (**Adjust view**, then **Grid** or **Spotlight**, is a
candidate for later: Element Call's own tests press it by its labels), and the **Host** screen (removing a person is done in the
Matrix room, not in the call). Element Call has no recording to show.

## 6. Not built, in either phase

Being the widget's host, and the component (decision 1); single sign-on for the room account (Element Call's standalone page signs
in with a password only); a room account on more than one homeserver (one key file, one homeserver); joining a call whose SFU is
on a host off the list (decision 2); the deprecated unencrypted links; Element Web's and `matrix.to` room links; meeting notes of
an Element Call call (`croom.notes.call` allows notes only of a Jitsi Meet call); the camera's live picture on the table during
the call, and with it **Frame people**; sharing the room's screen; a PDF guide.

## 7. Testing, and what would be verified

**Test-first, against a stand-in.** `tests/unit/meeting/element_call_stub.py` would answer the browser's requests for made-up
names of a call server, a homeserver and an SFU in the venv's Chromium, as the Jitsi and BigBlueButton stand-ins do: a page that
imitates the markers and behaviour of section 2 (**Join as guest** and the registration it makes, a refused registration: way (a),
not built yet; the login page with a right and a wrong password, the lobby with its switches and **Join call**, **Request to join call** then the
wait, a knock let in, a knock refused, a private room, **Call not found**, **Banned**, the call with `incall_mute`,
`incall_videomute`, the reactions menu and `incall_leave`, a press the page ignores, **Call ended**, the reconnecting notice, the
call-ended page), plus a request and a WebSocket to a host off the list. The provider's tests would run the real provider in the
real `TvDisplay` against it. Links, the config, the calendar, the key, Settings, the join route and the room page would have
tests of their own; `tests/unit/docs` holds the reference to the code. A stand-in is only as true as the reading of section 2:
the documents would say "tested against a stand-in" and nothing more until section 8 is run.

**A real stack in containers** (section 8) looks feasible, unlike BigBlueButton's.

**Never verified, even after both:** a real room with a camera, a microphone and a TV; a Raspberry Pi's Chromium; a server on the
internet behind a real certificate; a call over Matrix federation; a homeserver behind the Matrix Authentication Service; a
calendar invitation from a real Element client.

## 8. A real stack

Run once in phase 2, on 2026-12-08: section 11 says what it checked and what it could not. Not tried in phase 1. Every part is published as a ready image: `ghcr.io/element-hq/element-call:v0.30.1` and
`ghcr.io/element-hq/lk-jwt-service:0.10.0` (both found in the registry on 2026-12-08), `livekit/livekit-server:v1.13.11` and
Synapse v1.166.0. Element Call's own `docker-compose-dev.yml` runs the same parts (two Synapse homeservers, two SFUs, two
authorization services, nginx with a local certificate authority for `*.m.localhost`) and is the model; it uses Synapse's
`develop` image and a published test secret, so phase 2 would write a smaller file of its own with released images, one site, no
federation, every port on the loopback address, and the certificate trusted by the test's browser only, as `experiments/jitsi/`
did. Because `lk-jwt-service` and Synapse are changing how they fit together (section 2), the stack would pin the released set
and say which. A run would check, in this order: a guest's registration with `displayName=` on a homeserver that allows it, and
its refusal on one that does not; the room account's sign-in; a public room, a room that asks to knock (let in, then refused), a
private room with the account invited; the lobby's switches and **Join call**; each control of section 5 against a second browser
in the call; a request off the list refused; leaving; removal. Then the containers, their network and images are removed.

## 9. What is not known

Answered by the build (section 11): the lobby's markers, the camera's, the hand, analytics, and which hosts the list needs with
lk-jwt-service 0.10.0. The rest stands.

- Whether a guest's registration works on a homeserver behind the Matrix Authentication Service (its compatibility layer does
  not list `/register`), and whether a room account's password sign-in works there (it lists `/login`): read, not tried.
- The markers of the lobby's microphone and camera, and of the camera's split button.
- Whether the hand can be read without words.
- How long Element Call keeps trying after the connection is lost, and what it shows when it gives up.
- Whether the page still asks for analytics consent in the release, and where the choice is kept.
- How `lk-jwt-service` releases after 0.10.0 and Synapse 1.167.0 change what a self-hosted stack needs: neither was released
  when this was written. In particular, `lk-jwt-service`'s `main` has the client ask its homeserver for the token, which passes
  the request on: with that backend the TV may never reach `/livekit/jwt` at all, only the SFU's WebSocket. Phase 2 checks, for
  the released set it pins, which hosts the list really needs, and the reference would say it per backend version.
- Whether the knock flow behaves as its source reads with Synapse's room summary, and what a call in `matrix_2_0` mode changes for
  the room, if anything.

## 10. Decided by the owner on 2026-12-08

The owner answered "all recommended": each recommendation below, and each decision of section 3 as it was proposed, is the decision.

1. **Who the room is**: the room account in a key file, way (b), first; a guest the page registers, way (a), after it, for
   organizations that already run a homeserver for guests. The first build makes way (b) only.
2. **The licence agreement**: the room keeps to way (b), so no guest join skips the page that says joining accepts the server's
   SSLA. When way (a) is built, the table shows the agreement's link (`config.json`'s `ssla`) before a guest join, so that a person
   accepts it, not the room.
3. **A call on another organization's SFU** stays refused (decision 2). Listing another organization's hosts in **Settings** is the
   one way to accept its calls: the decision stays the organization's, and the refusal names the host to add.
4. **The stack in containers** (section 8) is run in phase 2, before the documents claim anything beyond a stand-in, and the
   documents say exactly what it checked.

## 11. What was built, and what the stack showed (2026-12-08)

**Built:** way (b), the room account, in the parts of section 4. Not built: way (a), the guest, and with it the table's SSLA link.

**Answers from Element Call's source** (main `4708126545`, release v0.30.1), which the stand-in imitates:

- The lobby uses the call's own footer, so its microphone and camera are `incall_mute` and `incall_videomute` there too, and the
  camera's split button carries its `data-testid` as the microphone's does. `incall_leave` is in the lobby as well: the room is in
  the call when `lobby_joinCall` is gone and `incall_leave` is there. While a knock waits, `lobby_joinCall` stays, disabled.
- The session is localStorage `matrix-auth-store` (`user_id`, `device_id`, `access_token`, `passwordlessUser`); analytics consent is
  localStorage `matrix-setting-opt-in-analytics` (null is undecided), which the room sets to false before the page runs.
- The hand is reached only by its label in the reactions menu: not offered.
- The views that end a join carry no marker; the room reads their titles by the keys of the language file (below).

**Decision 6, the page's language.** The views that end a join carry no marker, so the room reads their titles by the keys of
Element Call's language file (`group_call_loader.*`, `error.*`, `call_ended_view.headline`, `common.reconnecting`): its page fetches
that file, and English's, from the call server as JSON (`src/initializer.tsx`, its `Backend`), and the room takes them as they
come. So the sign-in page and the call open with `lang=` the room's language when Element Call has it (release v0.30.1: French,
German, Spanish, Dutch, Japanese, Chinese as `zh-Hans`, Persian, Indonesian; Portuguese and Arabic rooms get English), and with
`lang=en` when the room saw no file in that language on the sign-in page. A page in another language whose file the room never saw
ends the join, saying so. (A first build opened every page in English; the keeper's review asked for the room's language, as
decision 6 says.)

**The session's lifecycle.** The room ends its session on the homeserver at the end of every meeting, however it ended (the
Client-Server API's logout, with the session's own token, from a page of the call server that runs nothing of Element Call: its
`config.json`), then clears the call server's and the homeserver's storage through the browser (CDP `Storage.clearDataForOrigin`).
Both happen again before each join. When the provider starts, a session a crash or a power cut left is ended the same way, with its
own token, from each listed server's config.json as after a meeting, then the storage is cleared and the screensaver comes back.
Two lighter ways failed: CDP's `DOMStorage.getDOMStorageItems` needs a frame of that origin, and a blank page the room serves itself
on that origin (a Playwright route) is in no address space, so Chromium refuses its requests to a homeserver on the loopback or the
local network (found against the stack in containers). A session the homeserver did not end, because it or the call server could
not be reached (task T-014, after the keeper's re-review), is read out of the storage (from the call server's config.json, or, when
that server is down, from a page Playwright answers on its origin, which reads local storage well enough) and kept in
`/var/lib/croom/element-call-sign-out.json`, mode 600, before the storage is cleared; the room tries again from a page of the
homeserver itself (`/_matrix/client/versions`, so the logout is same-origin) when it starts and before each join, says it in a
warning without the token, and lists it on Settings › Check › Element Call. A room with no Google profile keeps the TV's browser in a temporary folder that the display deletes
at start: there a crash leaves the session alive on the homeserver with no copy on the room, and the homeserver's administrator signs
it out. (Signing out every session of the account at each sign-in, `/logout/all`, would clear those too, but only when the account is
this room's alone: offered to the owner, not built.) WebSockets off the list are refused by a
script on the listed hosts' pages that wraps the page's `WebSocket`, because Playwright's WebSocket routes cannot be taken off a page.

**The stack in containers** (section 8), run once on the development machine, removed afterwards, and kept in
`experiments/element-call/` to be run again: Element Call v0.30.1 (its own
image, with a `config.json` of the test's), Synapse v1.166.0 (SQLite, `msc4143_enabled`, `matrix_rtc` naming the authorization
service), lk-jwt-service 0.10.0 and LiveKit v1.13.11, behind nginx with a certificate authority of the test's own, every port on the
loopback address (`call.localhost`, `matrix.localhost`, `rtc.localhost`). What it checked:

- The room account's password sign-in, as Element Call's page makes it (`m.login.password`, the full Matrix ID, a password with
  spaces): 200; a wrong password: 403 `M_FORBIDDEN`, which the room says as a refused account.
- The real provider in headless Chromium read the real `config.json`, took its homeserver, and refused an account on another
  homeserver and a homeserver off the list; it ended a real session stored as Element Call stores it (the homeserver then answered
  401 `M_UNKNOWN_TOKEN` to its token: the logout works across origins) and emptied the call server's storage; the guard refused a
  request to a host off the list.
- lk-jwt-service 0.10.0 gave the room's account a LiveKit token at `/livekit/jwt/sfu/get` and named the SFU on the same host. With
  that release the list needs the call server, the homeserver, and the host of the authorization service and the SFU.
- Synapse's answers to the room account: a knock, then a member's invite, let it join; a private room's summary is 404 and its join
  403 `M_FORBIDDEN`; an unknown room ID's summary is 400 and its join 404 `M_UNKNOWN`; a banned account's join is 403 `M_BAD_STATE`.
  Element Call shows **Call not found** only for `M_NOT_FOUND` and "is not joinable" only when the summary names another join rule
  (`RoomPage.tsx`, `useLoadGroupCall.ts`), so on this Synapse all three end in **Something went wrong**: the table now says the room
  could not open the call, and to check the link, the invitation and a ban.

What was not run: Element Call's own page. In that machine's headless Chromium (the headless shell, and full Chromium in its new
headless mode, with and without made-up devices), `navigator.mediaDevices.enumerateDevices()` never answers, and Element Call calls
it as it starts, so its page never drew. The sign-in through its page, the lobby, the join, the controls against a second browser,
leaving and removal were not tried against the real thing; they are tested against the stand-in only.

Two faults the stack found in the provider, fixed: a timeout's empty message made the journal line itself fail the join, and a
CDP session's detach on a page whose code hangs never returned.
