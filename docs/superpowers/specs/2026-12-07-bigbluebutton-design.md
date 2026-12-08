# BigBlueButton, on servers the organization names

**Date:** 2026-12-07. **Status:** a roadmap item (`bigbluebutton`, from the integrations research of 2026-12-06); written before
the code; amended 2026-12-08 after a run against a real BigBlueButton 4.0 with Greenlight 3 in containers (section 8).
**Builds on:** `2026-11-29-jitsi-meet-design.md` (a self-hosted call service, a list of servers, the passcode card, the waits),
`2026-10-07-tv-screensaver-and-one-page-design.md` (one browser page on the TV), `2026-10-13-meeting-controls-and-dialogs-design.md`
(the control model the table draws from) and `2026-10-07-google-meet-room-account-design.md` (driving a meeting service's own page).

## 1. Intent

BigBlueButton is free software for online classes and meetings that many universities, schools and public bodies run on their
own servers. A room that joins a meeting there keeps the call on the organization's machines, as it does on a Jitsi Meet server.
So: a room joins a BigBlueButton meeting from **Join now** (a booking whose link is on one of the organization's BigBlueButton
servers) and from a typed link, shows it on the TV, and gives the table the controls BigBlueButton's page lets it work truthfully:
the microphone, the camera, the hand and leaving.

## 2. What BigBlueButton gives, as its own sources say today

Read on 2026-12-07 from the BigBlueButton repository (`github.com/bigbluebutton/bigbluebutton`, branches `v2.7.x-release` and
`v4.0.x-release`, the latest release being v4.0.6): the HTML5 client's components (`bigbluebutton-html5/imports/ui/components/`:
`join-handler/guest-wait`, `meeting-ended`), the API server (`bigbluebutton-web/.../ApiController.groovy`, `bbb-common-web/.../
JoinMeeting.java`), and BigBlueButton's own browser tests (`bigbluebutton-tests/playwright/core/elements.ts`, `page.ts`,
`helpers.ts`, `user/guestPolicy.ts`, `user/raisedHands.ts`); and from Greenlight, BigBlueButton's own front end for rooms
(`github.com/bigbluebutton/greenlight`, release 3.9.2.1: `config/routes.rb`, `app/controllers/api/v1/meetings_controller.rb`,
`app/javascript/helpers/Axios.jsx`, `hooks/mutations/rooms/useRoomStatus.jsx`, `main.jsx`).

- **There is no interface for a page that embeds the client.** Jitsi has its IFrame API; BigBlueButton has none that says what a
  person's microphone or camera does. What it has is its HTML5 client, a page in the browser, whose buttons carry `data-test`
  names that BigBlueButton's own browser tests use and so keep from one version to the next. Between 2.7 and 4.0 the ones the
  room uses are the same, except leaving (below).
- **The markers the room reads and presses** (2.7 and 4.0 alike unless said): `optionsButton` (the client is up), the audio
  dialog (`audioModal`, as `data-test` in 2.7 and `data-testid` in 4.0) with `microphoneBtn` and `listenOnlyBtn`; the echo test,
  either BigBlueButton's own through the server (`echoYesBtn`, `echoNoBtn`) or the local one in the browser (`stopHearingButton`,
  then `joinEchoTestButton`, which joins the sound); `joinAudio` (the sound is not joined), `leaveListenOnly` (the person only
  listens); `muteMicButton` and `unmuteMicButton` (the microphone is on, or off); `joinVideo` and `leaveVideo` (the camera is off,
  or on), the camera's dialog (`webcamSettingsModal`) and its `startSharingWebcam`; `raiseHandBtn` and `lowerHandBtn`; leaving by
  `optionsButton` then `logout` (2.7) or `optionsLogoutButton` (4.0), or `leaveMeetingDropdown` then `directLogoutButton` (4.0);
  `meetingEndedModal` (the meeting is over for this person, ended or removed); `guestMessage` (the guest's waiting page);
  `sessionDetailsModal` with `closeModal` (4.0 shows the meeting's details at the join); `recordingNotifyModal` with
  `recordingNotifyContinue` (a server that asks each person to agree to a recording).
- **A join link is either a signed call of the server's API or a front end's room.** `https://<server>/bigbluebutton/api/join?
  fullName=…&meetingID=…&password=…&checksum=…` (or `role=` in place of `password=`) is signed with the server's secret: its
  query cannot change without the signature failing, so the name in it is the person's the link was made for. bbb-web answers it
  with a redirect to `/html5client/join?sessionToken=…`; a refusal is a redirect to the meeting's logout address with
  `errors=[{"key": …, "message": …}]` added (keys `checksumError`, `invalidMeetingIdentifier` for a meeting not running,
  `maxParticipantsReached`, `guestDeniedAccess`; a real 4.0.2 answers `meetingForciblyEnded` for a meeting that is not running,
  never created or ended, and the room says that as not running). Greenlight 3's room link is `https://<host>/rooms/<id>/join` (and its owner's
  page `/rooms/<id>`): the person types a name, an access code when the room has one, and Greenlight's page asks
  `POST /api/v1/meetings/<id>/status.json` with `{name, access_code}` and the page's CSRF token (`<meta name="csrf-token">`, sent
  as `X-CSRF-TOKEN`). It answers `{"data": {"status": true, "joinUrl": …}}` for a running meeting (signed by Greenlight, with the
  name given), `{"data": {"status": false}}` while the meeting has not begun and the person may not start it (Greenlight's page
  then waits and asks again), `403` for a missing or wrong access code, `401` for a room that only signed-in users may join,
  `404` for no such room. A Greenlight installed under a path (`RELATIVE_URL_ROOT`) has that path before `/rooms/` and `/api/`.
- **Guests may have to wait.** A meeting whose guest policy asks the moderator sends the guest to a waiting page
  (`guestMessage`, and `positionInWaitingQueue` when shown); a refusal is a redirect to the logout address with
  `reasonCode=guest_deny_reason`. The meeting ending, or the person being removed, shows `meetingEndedModal` and may redirect to
  the logout address with `reasonCode=` (`user_requested_eject_reason`, `max_participants_reason`, `ENDED_FROM_API`, …).
- **The sound is joined in a dialog.** The client asks "Microphone" or "Listen only", then runs an echo test, unless the server
  skips it (`skipCheck`, `userdata-bbb_skip_check_audio`) or joins the sound by itself; with BigBlueButton 4.0's LiveKit there is
  no Microphone or Listen only choice. A `userdata-…` setting can be put on a join only by whoever signs it: not by the room.

## 3. Decisions, each with its reason

1. **The room drives BigBlueButton's own page on the TV**, as it drives Google Meet's: the TV's one page goes to the server's
   address, and the room reads and presses the markers of section 2. *Compared with a page of the room's own around it, as for
   Jitsi:* there is no interface to embed, and a page of another origin in a frame could not be read at all. The cost is the one
   Meet's provider pays: a version of the client that renames a marker breaks that control. The markers are the ones
   BigBlueButton's own tests depend on, which is why they last, and a control whose marker is not on the page is not offered.
2. **A link is BigBlueButton's only when its host is on the room's list** (`meeting.bigbluebutton_domains`, **BigBlueButton
   servers** in **Settings**, then **Meetings**), read as the Jitsi list is: a host, with a port when it has one, matched exactly.
   Named after `meeting.jitsi_domains`, so that the two lists read alike. **Every page the meeting goes through is on the list**:
   Greenlight's host and the host of the client it sends the room to (with a load balancer such as Scalelite, each server's
   name). The room watches every address the TV's page is sent to while it joins and while it is in the meeting, and **a page on
   a host that is not on the list ends the join**: a navigation the page starts there is refused, and one a server redirects
   there loads (the guard sees only a navigation's first address; corrected 2026-12-08, T-009), and the room ends the join or the
   meeting as soon as it reads it, naming the host ("The meeting went on to bbb3.example.org,
   which is not one of the room's BigBlueButton servers: add it in Settings, Meetings"). The list is empty by default.
3. **The links the room joins:** a Greenlight 3 room (`/rooms/<id>/join` or `/rooms/<id>`, under any path), and a signed join
   link (`…/bigbluebutton/api/join?…&checksum=…`), joined as it is written, over `https`. *Not joined:* Greenlight 2's links
   (`/b/…`, a version no longer maintained), a client address with a `sessionToken` (one person's session, already made), other
   front ends (Moodle, Nextcloud, ILIAS make a signed link when a person clicks in them: such a link, typed at the table, is
   joined).
4. **`bigbluebutton` is a platform like the others** (`meeting.platforms`, **Platforms**): the room joins BigBlueButton when the
   platform is on and at least one server is named. With the platform on and no server the journal says so once.
5. **The room's name in the meeting is its Name in meetings** (`meeting.display_name`; blank is the room's name), given to
   Greenlight as the name a person types. **A signed link carries its own name**, and the room cannot change it without breaking
   the signature: the meeting shows whoever the link was made for. The reference says so.
6. **The sound: the microphone, never listen only.** The room presses **Microphone**; where the server offers only **Listen
   only**, or joins the room listening only, the join ends with "The BigBlueButton server lets the room only listen": a
   conference room that cannot be heard is not in the meeting. **The echo test** is passed by the room itself: it presses
   **Yes** on the server's test, or **Join audio** after the local one, because nobody stands at the TV to listen. A server that
   skips the test joins straight away. Then the microphone and the camera are set as **Microphone on at join** and **Camera on
   at join** say, and what the table shows afterwards is what the page shows.
7. **An access code** is typed at the table, as a Zoom passcode or a Jitsi password. A Greenlight link carries none, so the first
   join is made without one; when Greenlight answers `403`, the join ends with "BigBlueButton needs the room's access code", the
   room page puts the link back with the passcode field, and **Join again** sends it. A wrong one is the same card again ("…: the
   one that was typed is not it").
8. **Waiting.** A meeting that has not started (Greenlight's `status: false`, asked again every five seconds) and a guest
   waiting for a moderator (the client's waiting page) are both the lobby state, five minutes long, as Zoom's waiting room and
   Jitsi's lobby. The table says which: "Waiting for the meeting to start." or "Waiting for the host to let the room in.". A
   refusal ends the join with "The meeting's moderator did not let the room in"; nobody letting the room in within five minutes
   ends it with "Nobody let the room in within 5 minutes". **When it is not let in**, for any reason, the room says why, and the
   TV goes back to its screensaver: it never stays waiting unseen.
9. **A recording the server asks each person to agree to is not agreed to by the room.** BigBlueButton can be set to ask each
   person to confirm that they accept being recorded. The room cannot ask the people at the table and answer for each of them, so
   it leaves, with "This meeting is recorded, and BigBlueButton asks each person to agree: the room does not agree for the people
   in it". BigBlueButton's own default is not to ask. *Seen on a real server (2026-12-08, section 8):* BigBlueButton 4.0 asks
   only once the recording runs (at the join when it starts with the meeting, or when a moderator starts it), and Greenlight 3.9
   makes each new room with recording allowed (its rooms configuration's `record` is `default_enabled`, since a data migration of
   2023), so its join page asks each person to tick "I acknowledge that this session may be recorded" in every room whose owner
   has not turned **Allow room to be recorded** off. The decision is unchanged, and so the room joins a Greenlight room only once
   its owner has turned that off, and says so in its own words, in the table's language (nothing is recorded yet, and it is
   Greenlight that asks): "This Greenlight room may be recorded, and its page asks each person to agree: the room does not agree
   for the people in it. Its owner can turn off Allow room to be recorded in the room's settings"; whether to tick Greenlight's acknowledgement (which says the session *may* be recorded, unlike
   BigBlueButton's question, which comes when it *is*) is a question for the owner (section 8).
10. **The table's controls are the ones the page confirms** (section 5). A tap presses BigBlueButton's own button, and the table
    changes only once the page shows the other state (**Unmute** becomes **Mute** when the client draws `muteMicButton`); a press
    that changes nothing within five seconds is a refusal in words ("BigBlueButton did not unmute the microphone"), never a guess.
    BigBlueButton 4.0's microphone button drops a press within 500 ms of the one before (`TOGGLE_MUTE_DEBOUNCE_TIME`, leading
    edge only; seen on a real server), so the room spaces its presses of that button by 0.7 seconds.
11. **The meeting's end is read from the page**: `meetingEndedModal`, an address with `reasonCode=` or `errors=`, or the client
    gone from the page. The room says what it can tell (removed, full, ended), closes the page and goes back to its screensaver.
12. **No dialog of the client comes to the table.** The room closes the meeting's details (`sessionDetailsModal`) at the join
    and answers the sound and camera dialogs as decisions 6 and 10 say; any other dialog stays on the TV, where the **Touchpad**
    reaches it.

## 4. What is built

**Links** (`croom.links`): `link_bigbluebutton(url, servers)` answers a `BigBlueButtonLink` (the server, the kind, `greenlight`
or `signed`, the room's ID or the meeting's ID, the address the room opens, and for Greenlight the path it is installed under),
or `None`. Server entries are read by `jitsi_domain`, which reads a host and a port whatever the service.

**Config** (`croom.core.config`): `meeting.bigbluebutton_domains` (a list, empty; entries that are not a server's name left out
with a warning). `DEFAULT_PLATFORMS` is unchanged.

**Calendar** (`croom.calendar.providers`): `MeetingPlatform.BIGBLUEBUTTON`; `detect_meeting_platform`, `extract_meeting_url(s)`
take the room's BigBlueButton servers beside its Jitsi ones; the Google and Microsoft 365 providers and the calendar check are
given them.

**The provider** (`croom.meeting.providers.bigbluebutton.BigBlueButtonProvider`, platform `bigbluebutton`, "BigBlueButton"):
joins (90 seconds to be in the client; five minutes waiting), joins the sound, sets the microphone and the camera, reads the
page every second, keeps the control model and leaves. A guard on the TV's page refuses every navigation to a host off the list
while the provider has the page, and a page that lands off the list all the same (a server's redirect) ends the join or the
meeting when the page is next read. `build_provider` makes it from the config.

**The control service:** a link on a listed server in a recognized form is a `bigbluebutton` link (`_platform_for`); an access
code is any one line of up to 64 characters, as a Jitsi password. **Settings**: **BigBlueButton** among the **Platforms**,
**BigBlueButton servers**. **The room page**: the platform's name, the passcode card for the access code, and "Waiting for the
meeting to start." in eleven languages (the meeting block's `waiting`, `start` or `host`).

No key file: Greenlight's links need none, and a signed link is signed already. The server's own secret, which could make any
join link, stays on the server.

## 5. The table's controls

| The table | BigBlueButton's page | Known from |
|---|---|---|
| **Mute**, **Unmute** | `muteMicButton`, `unmuteMicButton` | which of the two the page draws |
| **Turn camera off**, **on** | `leaveVideo`; `joinVideo`, then `startSharingWebcam` in the camera's dialog | which of `leaveVideo` and `joinVideo` it draws |
| **Raise hand**, **Lower hand** | `raiseHandBtn`, `lowerHandBtn` | which of the two it draws |
| **Leave** | the client's own Leave (decision 2's markers), then the page is closed whether it confirms or not | |
| **Magnify** | the room's own browser | as for the other platforms |

**Not offered**, because the room would have to read BigBlueButton's lists and menus, whose markers its tests do not hold stable
or which differ between 2.7 and 4.0: **Participants**, **Chat**, **Reactions**, **Captions**, the view, **Pin**, **Hide self
view**, and everything of the **Host** screen (a room joining as a viewer in most meetings). The recording indicator is not read.

## 6. Not built

Sharing the room's screen, the presentation and the whiteboard; breakout rooms; recording; BigBlueButton's own captions and
transcription; meeting notes of a BigBlueButton call (`croom.notes.call` allows notes only of a Jitsi Meet call); the camera's
live picture on the table during the call, and with it **Frame people** (the page opens the camera itself, as Meet's does, but
nothing of it was tried); Greenlight 2; a room signed in to Greenlight; a key with which the room would sign its own join links;
a PDF guide.

## 7. Testing, and what is verified

Test-first, against a stand-in: `tests/unit/meeting/bigbluebutton_stub.py` answers the browser's requests for a made-up server
name in the venv's Chromium: Greenlight's join page and its status call (CSRF checked, a meeting that starts later, an access
code, a room for signed-in users only, no such room), bbb-web's join (a redirect to the client or to the logout address with
`errors=`), and a page that imitates the HTML5 client's markers of section 2 and their behaviour: the guest's waiting page, a
refusal, the sound dialog with either echo test or none, listen only forced, the camera's dialog, a press the page ignores, the
meeting's details, the recording question, the meeting ending, the room removed, a redirect to a host off the list. The
provider's tests run the real provider in the real `TvDisplay` against it. Links, the config, the calendar, Settings, the join
route and the room page have tests of their own; `tests/unit/docs` holds the reference to the code.

**Verified against a real server** (section 8): BigBlueButton 4.0.2 with Greenlight 3.9 in containers, with a made-up camera
and microphone. **Never verified:** a real room with a camera, a microphone and a TV; a Raspberry Pi's Chromium; sound and
picture between two people; BigBlueButton 2.7 and 3.0 and FreeSWITCH's sound dialog on a real server; Scalelite.

## 8. A real server

*Written 2026-12-07:* not tried; the community's Docker setup was thought to build its images from source. *Tried 2026-12-08
(T-016):* the BigBlueButton community's Docker setup (`github.com/bigbluebutton/docker`) publishes prebuilt images, and
BigBlueButton 4.0.2 with Greenlight 3.9.0.1 ran on the development machine (`experiments/bigbluebutton/`: its sound and
pictures through LiveKit, an nginx front with a certificate authority of the run's own, no port opened on the machine but
LiveKit's). `real_join.py` drove the real provider and the room's TV display in a headed Chromium (headless Chromium never
answers the client's request for the camera and microphone) with Chromium's made-up devices, and a moderator in a second
Chromium; BigBlueButton's API (`getMeetingInfo`) said what the server saw. 28 steps, all as expected after three fixes:

- **As the stand-in said:** Greenlight's join page and its status call from that page (the CSRF token, the name, an access code
  asked for, wrong, right; a meeting not started answered `status: false` until its moderator started it); the signed join
  redirecting to `/html5client/`; the markers of section 2 that the room reads and presses: `optionsButton`, the sound dialog
  (`audioModal` as `data-testid`) with 4.0's local echo test (`stopHearingButton`, `joinEchoTestButton`; no Microphone or
  Listen only with LiveKit), `muteMicButton` and `unmuteMicButton`, `joinVideo`, `startSharingWebcam` and `leaveVideo`,
  `raiseHandBtn` and `lowerHandBtn`, `leaveMeetingDropdown` and `directLogoutButton`, `guestMessage` for a person waiting to be
  let in, `meetingEndedModal` with "You have been removed from the session" for a removal, and `recordingNotifyModal`. The
  server had the room under its name, with the microphone joined (not listen only) and its camera as the table said; a signed
  moderator link joined as a moderator; the meeting ended through the API put the room back to idle. `sessionDetailsModal` did
  not show.
- **Not as the stand-in said, now fixed, the stand-in answering as the real server does:** the microphone button drops a press
  within 500 ms of the one before, so the room's second tap in a row was lost and said as a refusal (decision 10); a join of a
  meeting that is not running is refused with `meetingForciblyEnded`, also for a meeting never created, and was said as "The
  meeting was ended" (section 2); a refused join that bbb-web redirected to a page that did not load (the link's
  `errorRedirectUrl`, a host off the list answering 403) made the room repeat the signed link in its words: it now keeps where a
  server's redirect went (a response listener beside the guard, which still does not stop that page loading) and says the
  refusal from its key.
- **Not as the spec assumed:** Greenlight's recording default (decision 9). BigBlueButton's recording question comes only once
  the recording runs. After **Leave**, the server's list kept the room for about 20 seconds, as it keeps a person who leaves in
  BigBlueButton's own page.

**A question for the owner:** Greenlight 3.9 asks every person to tick "I acknowledge that this session may be recorded" in each
room whose owner has not turned recording off, which is every room as Greenlight makes it. The room refuses (decision 9), so out
of the box it joins no Greenlight room. *Recommended:* keep refusing, and say plainly where the room is set up that a Greenlight
room the room joins needs **Allow room to be recorded** off; the acknowledgement is consent on behalf of the people at the table,
the same as BigBlueButton's own question.
