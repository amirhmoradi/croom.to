# Microsoft Teams through Azure Communication Services, and why not Webex yet

**Date:** 2026-11-29 (research and verification run on 2026-11-30). **Status:** approved by the owner as a roadmap item ("Microsoft
Teams and Webex"); written before the code.
**Update 2026-12-08:** the owner decided that Webex is not planned, so section 9's "next step" will not be taken: Webex's SDK
loads, but a room can join only as the guest of a Service App, which a developer of a paid Webex organization creates and its Full
Admin authorizes in Control Hub, and the project has no such organization to build or test it with.
**Builds on:** `2026-09-25-zoom-meeting-sdk-design.md` (a page of the room's own, a bridge, one-time join parameters),
`2026-11-29-jitsi-meet-design.md` (the newest platform: links recognised by rule, a key kept like the other keys, a page with a
strict content security policy, controls that answer from the vendor's events, a stand-in for tests),
`2026-10-07-tv-screensaver-and-one-page-design.md` (one browser page on the TV), `2026-10-13-meeting-controls-and-dialogs-design.md`
(the table's control model), `2026-10-29-room-settings-design.md` (the key files) and the research note
`../research/2026-11-29-teams-join-findings.md`.

## 1. The question, and the answer

The roadmap item asks for joining Teams and Webex meetings from the room itself. Every page says today, truthfully, that the room
does not, and that Laptop mode covers those calls. This document records what each vendor supports for software that joins its
meetings, what could be checked here without a Microsoft tenant, an Azure subscription or a Webex account, and what is therefore
built.

**The answer:**

- **Teams: built, opt-in, through Azure Communication Services (ACS).** A page of the room's own loads Microsoft's own calling
  library and joins a Teams meeting from its link as an external participant, which is how Microsoft says an application joins
  Teams meetings. The organization creates an ACS resource in its Azure subscription and pays its per-minute price; the room
  holds the resource's key. Verified against a stand-in for Microsoft's library written from that library's own type definitions,
  and by loading the real library in a headless browser with every address off the machine refused. **Never verified: a real
  Teams meeting.** Nobody has seen or heard a Croom room in a Teams call.
- **Webex: not built.** The same shape would work (Webex's browser SDK loads and can be inspected), but the only way in for a
  device without a person's account is a Service App's guest, which a developer of the organization creates and a Full Admin
  authorizes in Control Hub, and none of it could be tried here. Section 9 says what was found and what building it would take.
  Laptop mode stays the answer for Webex.

## 2. What Microsoft documents, read on 2026-11-30

Sources: Microsoft Learn's Azure Communication Services pages (Teams external users: overview, capabilities, Teams controls;
the Calling SDK overview; identity model; access tokens; the Identity REST API 2023-10-01; HMAC authentication; network
recommendations; troubleshooting codes; the retirement and breaking-changes guide of 2026-09-23), Microsoft's Teams limits
page (browsers), the Teams platform page on application-hosted media bots, the Azure retail price list, and the npm package
`@azure/communication-calling` 2.0.0 (published 2026-09-24): its licence, its type definitions and its behaviour in a browser.

### 2.1 The ways software can be in a Teams meeting

| Way | What Microsoft says | For a room |
|---|---|---|
| **ACS Calling SDK, Teams interoperability** | "Customers can join Teams meetings from within your applications or websites" as Teams external users; "No additional Teams licenses are required". Chrome on Ubuntu/Linux is a supported browser ("the most recent three major versions"). | **Chosen.** A supported interface: commands, events, call states, documented end reasons. |
| Teams' own web client as an anonymous guest | Teams on the web supports Chrome and Edge, "the latest version plus two previous versions". Microsoft publishes no interface for driving its web client. | Rejected. The research note's real attempts reached the waiting room once and were never admitted; selectors change without notice; Google Meet and Zoom both refuse automated guests, which is why Croom signs in to Meet and uses Zoom's SDK. |
| Graph application-hosted media bot | "Production application-hosted media bots must be deployed on a Windows Server guest Operating System (OS) in Azure", in C#/.NET. | Rejected: not a program for a room computer. |

### 2.2 What an organization creates

- **An Azure subscription and an ACS resource.** The resource's page shows its **Endpoint** and, under **Keys**, two access keys
  and their connection strings.
- **A user access token per participant.** Issued by the Identity API, signed with the resource's access key (HMAC-SHA256) or
  with a Microsoft Entra ID credential. `POST {endpoint}/identities?api-version=2023-10-01` with `createTokenWithScopes` creates an
  identity and its token in one call; `POST {endpoint}/identities/{id}/:issueAccessToken` issues another. A token is valid for 60
  to 1,440 minutes (`expiresInMinutes`; 24 hours by default); the scope that joins calls is `voip`. Identities are free.
  Microsoft says to "create and manage user access tokens through a trusted service and not create tokens in your client
  application", and that "rotation of access keys revokes all active access tokens".
- **On the Teams side, nothing to create.** The meeting's organizer's tenant decides whether an external user gets in:
  tenant-wide **Anonymous users can join a meeting** (`DisableAnonymousJoin`), per organizer **Let anonymous people join a
  meeting** (`AllowAnonymousUsersToJoinMeeting`, and `EnableAcsFederationAccess` in the external access policy), and
  `BlockedAnonymousJoinClientTypes`, which can name ACS alone. The lobby follows the organizer's **Automatically admit people**:
  unless it is "Everyone", an external user waits until someone admits it.
- **Meetings of other organizations** are joined the same way: there is no federation step between the ACS resource and the
  meeting's tenant. Whether the room gets in is that organization's setting.
- **Not joinable at all** (capabilities table): Teams for personal use (`teams.live.com`), end-to-end encrypted meetings,
  webinars, town halls and live events. Government clouds (GCC High, DoD) are separate clouds that a public-cloud resource does
  not reach.

### 2.3 What it costs

ACS bills "standard Azure Communication Services consumption"; "there's no additional fee for the interoperability capability
itself". The Azure retail price list (meter `A2AGroupCalling User InterOp Azure Minute`, product "Voice and Video Calling", read
2026-11-30) is **USD 0.004 per participant-minute**, the same in every region. A room is one participant: an hour's meeting is
about USD 0.24 per room. Nothing else is billed for the room's use (no chat, no recording, no phone numbers).

### 2.4 What the library exposes (type definitions of 2.0.0, and Microsoft's capability table)

- **Joining:** `callAgent.join({meetingLink})` (also `{meetingId, passcode}`); call states `None`, `Connecting`, `InLobby`,
  `Connected`, `Disconnecting`, `Disconnected`, and `callEndReason` `{code, subCode}` on the way out.
- **The room's own media:** `mute()`, `unmute()`, `isMuted` and `isMutedChanged`; `startVideo(LocalVideoStream)`, `stopVideo`,
  `isLocalVideoStarted`, `localVideoStreamsUpdated`.
- **People:** `remoteParticipants` (display name, `isMuted`, `isSpeaking`, `state`, `videoStreams` of type `Video` or
  `ScreenSharing`, each with `isAvailable`), `remoteParticipantsUpdated`, `Features.DominantSpeakers`.
- **Pictures:** none drawn by the library. `new VideoStreamRenderer(stream).createView()` gives one element per stream: the page
  lays the meeting out itself.
- **Features:** `RaiseHand` (raise, lower, events), `Reaction` (like, heart, laugh, applause, surprised), `Recording` and
  `Transcription` (`isRecordingActive`, `isTranscriptionActive`, change events), `Captions`, `Spotlight`, `Capabilities` (what
  the meeting lets this participant do: `unmuteMic`, `turnVideoOn`, `raiseHand`, `useReactions`, `removeParticipant`, …),
  `OptimalVideoCount`.
- **Documented end reasons used here:** `0/4097` the organizer ended the call for everyone; `0/5000` and `0/5300` removed by
  another participant; `0/5854` (in Microsoft's open-source UI library) access to the Teams meeting denied; `495/4507` and
  `401/10009` the token was not valid; `400/40210` "The provided Teams meeting link is invalid"; `400/40238` "Joining a Teams for
  life meeting is not supported".
- **Not for an external user** (capabilities table): breakout rooms, Teams recording controls, polls, Q&A, the large gallery,
  incoming Standout or Side-by-side screen sharing. Chat needs a second library, `@azure/communication-chat`.

### 2.5 The terms, and what changes in 2028

- **Licence.** The library's licence ("Microsoft Software License Terms ... Voice and Video Calling Client Library") lets it be
  used to build applications; distributing it requires that distributors and end users "agree to terms that protect it and
  Microsoft at least as much as this agreement" and that the distributor indemnify Microsoft. An open-source project cannot put
  that file in its repository or its packages. **So Croom does not ship it**: the room downloads the version it was built for
  from npm when the organization asks it to in Settings (section 4, decision 3).
- **Retirement.** On 2026-09-23 Microsoft announced the retirement of ACS "as a standalone offering, effective September 30,
  2028". **Teams Meeting Interoperability is one of the scenarios that stays supported**; the Calling SDK gets a "breaking
  change" (a new major version, "applicable Teams license"); **ACS Chat, including chat for Teams meeting interop, is retired**.
  Croom builds no chat on it, and the room will need the new major version before 2028-09-30.
- **Telemetry.** The library sends telemetry to Microsoft (`*.events.data.microsoft.com`); its licence says so (section 4,
  "Data").

## 3. What was checked here, and how

No account of any kind was created and no personal detail was sent anywhere. Everything below ran on a development machine, in
the venv's headless Chromium, with a page served on the loopback address.

**The real library, offline.** `experiments/teams/real_library.py` downloads `@azure/communication-calling` 2.0.0 from npm into a
temporary folder, serves its `dist/sdk.bundle.js` with the room's own companion script (decision 4) and a probe page under the
room's content security policy, and starts Chromium with **every host name but `localhost` and `127.0.0.1` unresolvable**
(`--host-resolver-rules`), a made-up camera and microphone, and a made-up token. What it showed, on 2026-11-30:

1. The library loads from a `<script>` tag with the room's companion script and exports `CallClient`, `Features` (35 features,
   among them the ones in 2.4), `LocalVideoStream`, `VideoStreamRenderer` and the rest.
2. **It refuses a page on `127.0.0.1`**: "ACS Web Calling SDK must be used through https, file:, or localhost". The room's page is
   therefore served as `http://localhost:<port>` (decision 9), still bound to the loopback address only.
3. `getDeviceManager()`, `askDevicePermission`, `getCameras()` and `createCallAgent(credential, {displayName})` work with a
   credential object of the room's own (it asked the credential for a token six times).
4. **The library checks a Teams link itself, before any request:** a `meetup-join` link without its `context` parameter, a
   Teams launcher link and a link on another host throw `400/40210`; a `teams.live.com` link throws `400/40238`. A `meetup-join`
   link with `context`, a `teams.microsoft.com/meet/<id>?p=<passcode>` link, the same two on `teams.cloud.microsoft`, and
   `{meetingId, passcode}` are accepted and start a call.
5. With nothing reachable, an accepted join goes `None`, `Connecting`, `Disconnecting`, `Disconnected` and ends with
   `410/3111` ("Call setup failed, unable to process media offer while connecting the call") within a few seconds.
6. Under the page's content security policy, enforced, there was no violation. The hosts it tried to reach were
   `ecs.communication.microsoft.com`, `edge.skype.com`, `go.trouter.communication.microsoft.com`, `ic3.events.data.microsoft.com`
   and `eu-ic3.events.data.microsoft.com`: all inside the domains Microsoft's network page lists (`*.skype.com`,
   `*.microsoft.com`, `*.azure.net`, `*.azure.com`, `*.office.com`).

7. **The room's own provider, site and page with the real library** (`experiments/teams/real_library.py`, run again once they
   were built): the room's download from npm passed the SHA-512 check (the first run caught a download read only in part, now
   fixed and tested); the page loaded the library under its policy with no violation, made the call client and agent with the
   room's credential, joined, and the provider said, when the library ended the call, "Teams ended the call (code 410/3111: Call
   setup failed, unable to process media offer while connecting the call.)" and gave the TV back.

**What this does not show:** a token Microsoft accepted, the lobby, being admitted, sound or pictures in either direction, any
control in a real call, any real end reason but `410/3111`, whether the policy holds once media and the library's WebAssembly
audio processing start, a Raspberry Pi's Chromium.

**The Identity API** is called by the room with the request and the signature Microsoft's REST reference and HMAC tutorial give;
the tests check the signature against the documented algorithm with a stand-in server. No request was ever sent to a real
resource.

## 4. Decisions, each with its reason

1. **A page of the room's own embeds Microsoft's library**, as the Zoom page embeds Zoom's SDK and the Jitsi page Jitsi's API.
   Driving Teams' web client was tried in a real room by others and never got past the waiting room (research note); it is no
   interface, and every change of the page would break a control. ACS is the interface Microsoft provides for this.
2. **The organization's own ACS resource, its own key.** The room keeps the resource's connection string (or endpoint and access
   key) in `/etc/croom/teams-credentials.json`, mode 600, the room's user's, saved by the root helper from **Settings**, then
   **Meetings** (**Upload** or **From USB stick**), never in `config.yaml`, never logged, never read back. For each join the
   agent creates a fresh identity with a `voip` token good for 60 minutes, renews it while the meeting lasts, and deletes the
   identity when the room leaves, which revokes its tokens. *Why the key on the room:* Microsoft wants tokens issued by "a
   trusted service"; the agent is a service on the organization's own device, and the browser page sees only tokens, never the
   key, as with Zoom's SDK secret. *What it costs in risk:* anyone who gets the room computer's root gets a key to the whole
   resource. So the guide says to make **a resource for the rooms alone**, with no phone numbers and nothing else on it, and to
   rotate its key if a room computer is lost. *Not built:* signing in with a Microsoft Entra ID application instead of the
   access key, or asking a token service of the organization's own.
3. **The library is downloaded by the room, at the organization's request, and checked.** **Settings**, then **Meetings**,
   **Teams calling library**: one button, "Download from npm", beside the sentence "Microsoft's calling library is not part of
   Croom. Downloading it accepts Microsoft's licence terms for your organization" and a link to them. The agent downloads exactly
   `@azure/communication-calling` **2.0.0** from `registry.npmjs.org`, checks the file against the SHA-512 written in Croom's code
   (the one npm publishes for that version), and keeps `dist/sdk.bundle.js` and `LICENSE` under
   `<data dir>/teams-library/2.0.0/`. Nothing else is taken from the archive, and nothing is downloaded without the button. *Why a
   pinned version:* the stand-in follows 2.0.0's type definitions; a newer library may differ, and a new version is a change to
   Croom, made and tested like any other.
4. **The library's two companions are the room's own.** Loaded by a `<script>` tag, the library reads `@azure/logger` and
   `@azure/communication-common` from two global names. Croom provides the parts it imports (a logger that keeps quiet below
   warnings, and the eight identifier functions, which follow `@azure/communication-common`'s MIT-licensed source and say so),
   in `teams_page/azure-globals.js`. This is what made the real library load in section 3.
5. **`teams` is a platform like the others, off by default.** **Microsoft Teams** among the **Platforms** in Settings; not in
   `DEFAULT_PLATFORMS`. With it on, a room joins Teams once it has both the key and the library; until then a Teams link is
   refused at once in words that name what is missing ("Teams needs the Azure Communication Services key: Settings, Meetings";
   "Teams needs Microsoft's calling library: Settings, Meetings"). `teams` leaves `UNSUPPORTED_PLATFORMS`, which keeps `webex`.
   The first prototype's Teams provider (pressing buttons in Teams' page) is removed.
6. **A link is Teams' by rule, and only the forms the library takes.** Teams meeting links have no custom domains, so no list of
   the organization's own is needed. A link is a Teams meeting when its host is exactly `teams.microsoft.com` or
   `teams.cloud.microsoft` (after lower case and a final dot), over `https` (an `http` link is read as `https`), and its path is
   `/l/meetup-join/<thread>/<n>` with a `context` parameter, or `/meet/<digits>` (its `p` parameter is the passcode, kept with the
   link). Recognised to be refused in words: `teams.live.com` ("a Teams meeting for personal use, which a room cannot join"), and a
   `meetup-join` link that lost its `context` ("this Teams link is incomplete: ask for the full invitation link"). Anything else
   with a Teams host (a launcher page, a channel, a chat) is not a meeting link.
7. **The join, from a booking and from a typed link.** In Microsoft 365 the Teams link Outlook attaches (`onlineMeeting.joinUrl`)
   becomes the booking's joinable link when the room joins Teams; a Zoom, Meet or Jitsi link typed into the invitation still wins,
   as today. In Google Calendar a Teams link in the event's text is joinable the same way. Typed: the join route accepts a Teams
   link when the platform is on. In both cases the room joins as **its own name** (`room.name`, the identity's display name),
   with **Camera on at join** and **Microphone on at join** applied before the call starts.
8. **What the person at the table sees.**
   - Joining: "Joining Teams".
   - **A lobby** (`InLobby`): "Waiting for someone in the meeting to let the room in". The wait is five minutes, as for Zoom and
     Jitsi; Leave ends it at any moment; when nobody has let the room in, it says so and leaves.
   - **Refused at the lobby** (`5854`): "Someone in the meeting did not let the room in".
   - **A meeting that does not let external participants in, or needs a sign-in** (its organization's settings): Microsoft
     documents no single end reason for it, so the room says Teams' code and the likely cause: "Teams did not let the room in
     (code 403/…). The meeting's organization may not let guests join: use Laptop mode for this meeting".
   - **The key refused** (`495/4507`, `401/10009`, or the Identity API answering 401/403): "Azure Communication Services did not
     accept the room's key: check it in Settings, Meetings".
   - **Removed** (`5000`, `5300`): "Someone removed the room from the meeting". **Ended for everyone** (`4097`): the room goes
     back to its screensaver without an error.
   - **A lost connection or any other end**: the room says Teams' words and code, closes the page and returns to the screensaver;
     **Join again** is one tap. Nothing retries in the background.
   - In every case the TV is never left on a call, or knocking at one, behind the screensaver.
9. **The page and its policy.** Served by the agent on the loopback address only, addressed as `http://localhost:<port>` (the
   library refuses `127.0.0.1`), to the room's own browser only. Its content security policy: scripts from itself only (the
   library is served by the room); `worker-src 'self' blob:` (the library starts workers from blobs); `connect-src 'self'` and
   `https:`/`wss:` to `*.skype.com`, `*.microsoft.com`, `*.azure.net`, `*.azure.com`, `*.office.com` (Microsoft's documented
   list); `media-src 'self' blob:`; nothing framed, no form, no base. A permissions policy gives the page the camera, the
   microphone, speaker choice, autoplay and full screen, and withholds the rest (screen capture included: the room shares
   nothing in this version). The join's parameters are fetched once and never cached, and the token travels only between the
   agent and the page.
10. **The TV's picture is the page's own layout.** ACS gives one video element per stream and no layout. The page shows: a
    shared screen, when someone shares, large, with the speaker beside it; otherwise **Speaker view** (the dominant speaker large,
    up to four others in a strip) or **Gallery view** (a grid of up to nine, fewer when `OptimalVideoCount` says so). Each tile
    carries the person's name and a muted mark; the room's own picture is a small corner tile, which **Hide self view** removes.
    Remote sound is played by the library itself.
11. **The table's controls are the ones the library confirms** (section 5). A control is offered only when `Capabilities` says
    the meeting lets the room use it, and answered from the event that follows; one that brings no event in five seconds is a
    refusal in words ("Teams did not mute the microphone"), never a guess.
12. **A recording or transcription is said under the meeting's title** from `Recording.isRecordingActive` and
    `Transcription.isTranscriptionActive`. The library also asks some participants for explicit consent to a recording
    (`isTeamsConsentRequired`, `grantTeamsConsent()`): the room never consents on its own; it says "This meeting asks for
    consent to be recorded" and offers nothing else, as a Teams client would wait for a person.
13. **Laptop mode stays the answer** wherever the room cannot join: Webex; Teams meetings for personal use, end-to-end encrypted
    meetings, webinars and town halls; meetings whose organization does not let external participants in; government clouds;
    and any room without the ACS setup. The documents say so in those words.

## 5. The table's controls

| The table | ACS | Known from | Offered when |
|---|---|---|---|
| **Mute**, **Unmute** | `mute()`, `unmute()` | `isMutedChanged` | always; Unmute when `unmuteMic` is capable |
| **Turn camera off**, **on** | `stopVideo`, `startVideo` with the room's camera | `isLocalVideoStartedChanged` | always; on when `turnVideoOn` is capable |
| **Raise hand**, **Lower hand** | `RaiseHand.raiseHand()`, `lowerHand()` | `raisedHandEvent`, `loweredHandEvent` for the room | `raiseHand` capable |
| **Reactions** (like, heart, laugh, applause, surprised) | `Reaction.sendReaction` | the `reaction` event for the room | `useReactions` capable |
| **Gallery view**, **Speaker view** | the page's own layout | the page | always |
| **Hide self view** | the page's own layout | the page | always |
| **Participants** (names, muted, speaking, hand) | `remoteParticipants`, `RaiseHand.getRaisedHands()` | the update events | always |
| **Leave** | `hangUp()`, then the page is closed and the identity deleted | `Disconnected` | always |
| "This meeting is being recorded.", "…transcribed." | | `isRecordingActiveChanged`, `isTranscriptionActiveChanged` | |
| **Magnify** | the room's own browser | as for the other platforms | always |

**Hidden:** **Chat** (a second Microsoft library, retired in 2028); **Captions** (the library has them, but drawing them on the TV is
a design of its own; left for later); **Pin** and the spotlight; **Host** controls (a room joins as an external participant, which
Teams makes an attendee by default: mute others, remove, admit from the lobby are left out rather than offered and refused);
**Start recording**, **Lock meeting**, **End meeting for everyone**; sharing the room's screen; breakout rooms.

## 6. What is built

- **Links** (`croom.links`): `link_teams_meeting(url)` answers the meeting link the library is given (`https`, the host, the path,
  the `context` or `p` parameter) or `None`; `teams_refusal(url)` gives the words for the two forms recognised to be refused.
- **Config** (`croom.core.config`): `meeting.teams_credentials_path`. `DEFAULT_PLATFORMS` unchanged; `UNSUPPORTED_PLATFORMS` is
  `("webex",)`.
- **Calendar**: a Teams link is joinable when the room joins Teams (the calendar service tells the providers); otherwise it is
  shown, as today, as "Teams link (the room does not join Teams)".
- **The key** (`croom.meeting.teams_auth`): the file's two shapes, `teams_not_configured_reason`, the HMAC signature, and an
  asynchronous client of the Identity API (create an identity with a token, issue a token, delete the identity).

  ```json
  {"connection_string": "endpoint=https://<resource>.communication.azure.com/;accesskey=REPLACE"}
  {"endpoint": "https://<resource>.communication.azure.com/", "access_key": "REPLACE"}
  ```

- **The library** (`croom.meeting.teams_library`): the pinned version and its SHA-512, the download and check, where it is kept,
  whether it is there. The agent's Settings route runs it; no root is needed.
- **The site** (`croom.meeting.providers.teams_site`): on `127.0.0.1`, an ephemeral port, the room's own browser only: `GET
  /meeting` (the page, with the policies of decision 9), `/static/meeting.js`, `/static/azure-globals.js`, `/static/acs.js` (the
  downloaded library), `/join/<token>` (the join's parameters, once, never cached).
- **The page** (`teams_page/meeting.html`, `meeting.js`, `azure-globals.js`): makes the call client and agent with a credential
  that asks the agent for tokens (`croomTeamsToken`), joins, lays out the meeting, and is the bridge `window.croomTeams` (`read`,
  `setMuted`, `setCamera`, `control`, `leave`). It tells the provider what happens through `croomTeamsEvent`.
- **The provider** (`croom.meeting.providers.teams.TeamsProvider`, platform `teams`, "Microsoft Teams"): joins, waits (90 seconds;
  five minutes in a lobby), reads, keeps the control model and the people, renews tokens, leaves. `build_provider` makes it from
  the config.
- **The control service**: a Teams link is a `teams` link when the platform is on (`_platform_for`), refused with the words of
  decision 6 otherwise. **Settings**: **Microsoft Teams** among the **Platforms**, **Teams key** (a key file of kind `teams`),
  **Teams calling library** (its state and the download button). **The room page**: the platform's name.

## 7. Not built

Webex (section 9). Chat, captions, host controls, pinning and the spotlight, sharing the room's screen, breakout rooms. Joining by
a typed meeting ID and passcode (the table takes links; a `/meet/` link carries both). A Microsoft Entra ID application instead of
the access key. A token service of the organization's own. More than one ACS resource. A library version chosen in Settings. The
table's live camera picture during a Teams call (the camera is opened by the library inside the page, as Jitsi's is in its frame).
Government clouds. A PDF guide.

## 8. Testing, and what is verified

Test-first, against a stand-in: `tests/unit/meeting/acs_stub.py` gives the script served at `/static/acs.js` in the real library's place, in the
venv's Chromium. It implements, under the same names and shapes as the 2.0.0 type definitions, the part the page uses:
`CallClient`, `createCallAgent`, `getDeviceManager`, `askDevicePermission`, `getCameras`, `LocalVideoStream`,
`VideoStreamRenderer` (a coloured element per stream), `callAgent.join`, the call's states and events, `callEndReason`, the
features of section 5 and `Capabilities`. A test's script can make it do what a meeting does: a lobby and an admission, a
refusal (`5854`), a removal (`5300`), an end for everyone (`4097`), a key refused (`4507`), a link it throws on (`40210`,
`40238`), people joining and sharing, a capability withheld, a control that brings no event. It checks the link the same way the
real library did in section 3. The provider's tests run the real page, the real site and the real provider against it; the
Identity API client runs against a stand-in server that checks the HMAC signature by Microsoft's documented algorithm; links,
config, the calendar, the library download (against a local registry), Settings, the join route and the room page have tests of
their own; `tests/unit/docs` holds the reference to the code.

`experiments/teams/real_library.py` (with `probe.js`) is the check of section 3 against the real library. It downloads from npm and is not run by CI.

**Never verified:** a real Teams meeting; a token issued by a real ACS resource; the lobby, admission, refusal or removal by a real
organizer; sound and pictures between the room and anyone; a Raspberry Pi's Chromium with the library (its WebAssembly audio
processing on ARM); a meeting of another organization; the page's layout with real streams; Microsoft's telemetry under the
room's policy once a call is live.

## 9. Webex: what was found, and why it is not built

Sources: Webex for Developers (the Meetings SDK for the web: introduction and quick start; Service Apps; Service App Guests; Guest
Issuer, marked deprecated; Guest-to-Guest meetings), read on 2026-11-30 through a headless browser (the pages are drawn by
script), and the npm package `webex` 3.13.1.

- **The SDK** is published on npm and, by Cisco's own instructions, through unpkg and jsdelivr (`webex/umd/meetings.min.js`,
  3.5 MB). Its licence is "Cisco's General Terms" / the Cisco EULA. Loaded here the same way as Microsoft's library (offline, under a
  strict policy), it exposes `Webex.init`, `webex.meetings.register()` and `create(destination)`, and a meeting object with
  `join`, `addMedia`, `admit`, `leave` and the rest; with a made-up token `register()` answered "the provided token is not a
  valid format". It tried to reach `ds.ciscospark.com` and `api.ciscospark.com`. So an honest stand-in could be written.
- **The identity is the obstacle.** A Webex meeting is joined with an access token. For a device without a person's account, the
  documented way is a **guest**: "Guest Issuer app creation has been removed"; guests are now made by a **Service App** with the
  `guest-issuer:write` and `guest-issuer:read` scopes, created in My Webex Apps by a developer of the organization, "approved by
  an admin in Control Hub" (a Full Admin), whose access and refresh tokens are copied from the developer portal; "Only paid Webex
  subscribers may create guests". `POST /v1/guests/token` then gives a guest token (about 18 hours; "A refresh token is not
  provided"). Guests "are always created in their own independent organization", so the meeting's host sees an outsider, and
  whether it may join and must wait in the lobby is the host site's setting.
- **What building it would take:** the same shape as Teams (a page of the room's own loading the SDK; the room holding the
  Service App's client ID, secret and refresh token, refreshing them and making a guest token per day; links by rule on
  `*.webex.com` plus the organization's own list for custom domains; a stand-in), and an organization able to create and
  authorize a Service App.
- **Why not now:** nothing of it could be tried here, not even a token; it would be a second platform whose every part is known
  only from documents, added in the same change as the first; and the shape it shares with Teams is itself not yet seen on a real
  meeting. When a Croom room has been in a real Teams call, the same work for Webex is the next step. Until then the room does not
  join Webex, and Laptop mode lends the room's camera and the TV to a laptop that does.
