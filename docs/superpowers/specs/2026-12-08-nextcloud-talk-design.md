# Nextcloud Talk, on servers the organization names

**Date:** 2026-12-08. **Status:** approved by the owner as a roadmap item on 2026-12-08 (from the integrations research of
2026-12-07); written before the code. The owner decided the three questions of section 9 on 2026-12-08, each as recommended, and
the build followed.
**Builds on:** [`2026-11-29-jitsi-meet-design.md`](2026-11-29-jitsi-meet-design.md) (a self-hosted call service, a list of servers,
the passcode card, the waits), `2026-12-07-bigbluebutton-design.md` (on its pull request, #93: driving a call service's own page
on the TV, every page on the list, a recording consent the room does not give), `2026-10-07-tv-screensaver-and-one-page-design.md`
(one browser page on the TV) and `2026-10-13-meeting-controls-and-dialogs-design.md` (the control model the table draws from).

## 1. Intent

Nextcloud is a file, calendar and office suite that organizations run on their own servers, and Talk is its chat and call app.
A room that joins a Talk call keeps the call on the organization's machines, as it does on a Jitsi Meet or a BigBlueButton server,
and a booking in a Nextcloud calendar (which a room reads already, through CalDAV) can carry a Talk link. So: a room joins a Talk
call from **Join now** (a booking whose link is a Talk conversation on one of the organization's Nextcloud servers) and from a
typed link, **as a guest, by the conversation's public link**; shows it on the TV; and gives the table the controls Talk's page
lets it work truthfully: the microphone, the camera, and leaving.

## 2. What Talk gives, as its own sources say today

Read on 2026-12-08 from Talk's repository (`github.com/nextcloud/spreed`, tags `v25.0.8` for Nextcloud 35 and `v22.0.20` for
Nextcloud 32, the newest and the oldest release lines published in November 2026): the page controller
(`lib/Controller/PageController.php`), the client's router, views and components (`src/router/router.ts`, `src/App.vue`,
`src/components/GuestWelcomeWindow.vue`, `LobbyScreen.vue`, `TopBar/CallButton.vue`, `CallView/shared/LocalAudioControlButton.vue`,
`LocalVideoControlButton.vue`, `MediaSettings/MediaSettings.vue`, `src/PublicShareAuthForm.vue`), the default STUN server
(`lib/Config.php`); from Talk's developer documentation (`nextcloud-talk.readthedocs.io`: Conversation API, Participant API,
Webinar management, Constants, Scalability, User system requirements, Quick install); from the Nextcloud 35 user manual ("Join a
call or chat as guest") and the Nextcloud 32 user manual ("Advanced Talk features"); from Nextcloud's language choice
(`github.com/nextcloud/server`, `lib/private/L10N/Factory.php`, branches `stable31` to `stable35`); and from the high-performance
backend's images (`github.com/strukturag/nextcloud-spreed-signaling`, `docker/README.md`, release v2.2.0; `github.com/nextcloud/
all-in-one`, `Containers/talk/Dockerfile`). What is marked *probed* was also seen on 2026-12-08 against a throwaway Nextcloud
35.0.3 with Talk 25.0.8 in a container on a development machine, without a high-performance backend, with `curl` and a headless
Chromium (section 8).

- **A guest joins by the conversation's public link**, `https://<server>/call/<token>`, a route at the root of Nextcloud's web
  address ("hardcoded in the server", says the controller), or `https://<server>/index.php/call/<token>` where Nextcloud's
  addresses keep `index.php`; a Nextcloud installed under a path has that path first. The token is 4 to 30 lower-case letters and
  digits (`[a-z0-9]{4,30}`). *Probed:* both forms open the same conversation. "If you received a link to a chat conversation, you
  can open it in your browser to join the chat", and guests join "without a Nextcloud account" (user manual).
- **Only a conversation open to guests answers a guest** (a *public* conversation, type `3`, "Allow guests"). Any other token,
  a conversation for invited people only or none at all, is answered with a redirect to Nextcloud's login page
  (`/login?redirect_url=/call/<token>`), and the attempt is counted by Nextcloud's brute-force protection. *Probed:* `303` to the
  login page for a group conversation and for a made-up token alike: a guest cannot tell the two apart.
- **A browser is a whole participant.** The guest's page is Talk's full web client; no app is needed. Chrome or Chromium "latest"
  is recommended and version 49 or later supported (User system requirements). *Probed:* a headless Chromium as a guest reached the
  conversation, typed its name and saw **Start call**; it was not seen in a call (section 8).
- **The page cannot be framed.** *Probed:* Nextcloud sends `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`; Talk has no
  interface for a page that embeds it, as Jitsi's IFrame API is.
- **The guest's name.** A guest without a name is asked "Enter your name" with **Submit name and join**, but only while no call is
  going on (`showGuestWelcomeWindow`); otherwise the guest is "Guest" until renamed. The documented call
  `POST /ocs/v2.php/apps/spreed/api/v1/guest/{token}/name` with `displayName` renames a guest (`200`; `403` for one who is not a
  guest). *Probed:* from the guest's own browser session, with the header `OCS-APIRequest: true`, the moderator's list of
  participants then showed the guest by that name.
- **A password.** A public conversation may have one. The guest then gets a page of its own, "This conversation is
  password-protected.", a plain form that posts `password` to the same address (no request token needed). A wrong one is the same
  page with "The password is wrong. Try again."; the page's initial state (`talk-public-share-auth`) says so as `wrongpw: true`, in
  any language. Nextcloud slows repeated wrong attempts from one address ("your next attempt is throttled up to 30 seconds"). The
  right one is kept in the session. The server may instead send the guest to another address after a password check (the check's
  `url`); which apps do that was not looked for. *Probed:* the page, a wrong password (`wrongpw: true`), the right one, and the
  API's join without a password (`403`).
- **The lobby** is a state of the whole conversation: `0` none, `1` "Lobby for non moderators", with an optional time at which it
  ends by itself (`lobbyTimer`). A guest in it sees "You are currently waiting in the lobby" and, with a time, "This meeting is
  scheduled for {startTime}"; "Normal users can only join the room. They then pull the room endpoint regularly for an update"
  (Webinar management). A moderator lifts it for everyone, or gives one participant "Can ignore lobby" (permission `8`). There is
  no knock and no refusal as Jitsi's: a guest is let in, or removed, or left waiting. *Probed:* with the lobby on, the guest's
  `lobbyState` was `1` and `canStartCall` false.
- **Who may start a call** is the server's and the conversation's setting: everyone, people with an account, moderators, or no one.
  A guest who may not start one, with no call going on, sees "You will be able to join the call only after a moderator starts it."
  *Probed:* on Talk's defaults a guest may start a call (`canStartCall` true; permissions `502`: start and join a call, publish
  sound, video and a screen, chat, react; not "Can ignore lobby").
- **What a guest's page knows, the documented API says too, in no language.** `GET /ocs/v2.php/apps/spreed/api/v4/room/{token}`
  works for guests and answers `hasCall`, `canStartCall`, `lobbyState`, `lobbyTimer`, `hasPassword`, `participantFlags` (the
  session's own: `0` not in the call, `1` in it, `2` with sound, `4` with video), `callRecording` (`0` none, `1` video, `2` sound,
  `3` and `4` starting, `5` failed) and `recordingConsent` (`1`: consent is required before joining). `404` is a conversation the
  guest cannot find (gone, or no longer open to guests). A session that is no participant of a public conversation, because its
  page has not joined it yet or a moderator removed it, gets `200` with Talk's defaults instead: `attendeeId` `0`, `lobbyState`
  `0`, `canStartCall` false, `permissions` `1` (*checked* on Talk 25.0.8, 2026-12-08). The room reads an answer without an
  attendee as no answer before it is in the conversation, and as its removal after.
- **A recording may need each person's consent.** The administrator chooses: never, always, or per conversation by its moderators.
  Then "it is possible to ask participants for consent to be recorded before joining the call … If they do not give consent, they
  will not be allowed to join the call" (user manual, 32); the device dialog shows "Give consent to the recording of this call".
- **Joining the call goes through a device dialog**: "Join call" in the conversation, then a check of the camera and microphone
  (user manual, 35), whose own button joins.
- **The controls carry no test markers.** Talk's web client has no `data-test` or `data-testid` attribute in `src/` (none in
  `v25.0.8`, none in `v22.0.20`), and Talk's own tests are PHP tests of the server: nothing upstream keeps a button's identity
  stable for a page that presses it. Buttons are known by their labels, which are translated: **Start call**, **Join call**,
  **Mute audio** and **Unmute audio** (with " (M)" while keyboard shortcuts are on), **Disable video** and **Enable video**,
  **Raise hand** and **Lower hand**, **Leave call**. These English labels are the same in 22 and 25, but the components holding
  them moved between the two: the hand from the bottom bar into the reactions menu, leaving from the call button into a button of
  its own, the password page from a server template into a client form.
- **The page's language.** Nextcloud picks, in this order: a `forceLanguage` parameter of the request, the server's
  `force_language`, a signed-in user's language, the browser's `Accept-Language`, the server's `default_language`, English
  (`Factory::findLanguage`; the parameter exists since Nextcloud 31). *Probed:* the same guest page in German with
  `Accept-Language: de-DE` ("Anruf starten"); in English with `?forceLanguage=en` added, both under `Accept-Language: de-DE` (the
  labels read in Chromium) and on a server set to `force_language: de` (the page's `lang`, read with `curl`).
- **Where the page connects.** *Probed* on Talk's defaults: the page's own policy allows connections to its server and to
  `stun.nextcloud.com:443`, and images from `*.tile.openstreetmap.org` (maps of locations shared in the chat). Talk's default STUN
  server is `stun.nextcloud.com:443`, run by Nextcloud GmbH, used unless the administrator names another or tells the server it has
  no internet connection (`lib/Config.php`). A server with a high-performance backend adds its signaling server, often on another
  host, and the administrator's TURN servers.
- **Calls without the high-performance backend are peer to peer**: "each participant sends an end-to-end encrypted stream to every
  other participant", about 1 Mbit/s per stream, so "a call with 5 participants" means sending and receiving about 4 Mbit/s each,
  and "Scaling beyond 5-20 users in a call" needs the backend (Scalability). The backend is "optional", and "already helpful in
  calls with three participants" (Quick install). It is free software: a signaling server
  (`strukturag/nextcloud-spreed-signaling`), the Janus media gateway and NATS; Nextcloud's own all-in-one image `nextcloud/aio-talk`
  bundles them with the eturnal TURN server.

## 3. Decisions, each with its reason

1. **The room drives Talk's own page on the TV, and reads its state from Talk's documented API.** The TV's one page goes to the
   conversation's link as a guest; what the room must *know* (in the call or not, a lobby, a call going on, who may start one, a
   password asked, a recording, a consent asked, removed) it reads from `GET …/room/{token}`, asked from the page itself with the
   page's own session, which says it in numbers in every language. What it must *do* (start or join the call, answer the device
   dialog, mute, the camera, leave) it does by pressing Talk's buttons, found by their English labels. *Compared with a page of the
   room's own around it, as for Jitsi:* Talk's page cannot be framed and has no embedding interface. *Compared with a call client
   of the room's own* speaking Talk's signaling and WebRTC: that would be a new call client to write and keep up with two
   signaling modes, far beyond a platform. The cost is the one Meet's provider pays, and more: Talk keeps no marker stable, so a
   version that renames or moves a button breaks that control. The room offers a control only when its button is on the page, and
   the first real run (section 8) is on the oldest and the newest release line.
2. **The page is asked in English.** The room adds `forceLanguage=en` to every address it loads on the server: the link (whose own
   query is dropped, decision 4), the password form it posts (decision 8), and any address the server sends the page on to within
   the listed hosts. The parameter comes before the server's own forced language. The room also sends `Accept-Language: en` with
   the join, so that the labels it reads are the ones above. When a button it needs is not found, the room reads the page's
   `<html lang>` and tells two causes apart. On a page that is not `en` (a Nextcloud older than 31, or a page in another language
   anyway) the join ends with "This Nextcloud server shows Talk in another language, and the room reads only its English page". On
   an `en` page it ends with "The room did not find Talk's {button} button: this Talk version may have changed it", the cost
   decision 1 accepts. The room never guesses.
3. **A link is Talk's only when its host is on the room's list** (`meeting.nextcloud_talk_domains`, **Nextcloud Talk servers** in
   **Settings**, then **Meetings**), read as the Jitsi list is: a host, with a port when it has one, matched exactly; named so that
   the three lists read alike. The list is empty by default. **Every page the join goes through is on the list**: the room watches
   every address the TV's page is sent to while it joins and while it is in the call: a navigation the page starts to a host that
   is not listed is refused, and one a server redirects there loads before the room reads it and ends the join, naming the host
   (corrected 2026-12-08, T-009: the guard sees only a navigation's first address), as BigBlueButton's does. A link on a host on both the Jitsi and the Talk lists is
   Talk's when its path is a Talk call's (decision 4), and Jitsi's otherwise.
4. **The links the room joins:** `https://<server>[/<path>]/call/<token>` and `…/index.php/call/<token>`, the token as Talk
   allows it; a link written with `http://` is joined over `https`; its query and fragment are dropped. *Not joined:* a link
   with `email=` and `access=` (a personal invitation sent to one address, joined as that person), Talk's own app links, Talk's
   main page (`/apps/spreed`) and any other Nextcloud address.
5. **`nextcloud_talk` is a platform like the others** (`meeting.platforms`, **Platforms**, "Nextcloud Talk"): the room joins Talk
   when the platform is on and at least one server is named. With the platform on and no server, the journal says so once.
6. **The room joins as a guest, under its Name in meetings** (`meeting.display_name`, blank is the room's name). When Talk asks for
   a name, the room types it into the field and presses Enter; otherwise it renames itself with the documented call of section 2,
   from the page's session. A conversation not open to guests (the login page) ends the join with "This Talk conversation does not
   let guests in, or does not exist: its moderator can allow guests in its settings". The room never tries that join again by
   itself. Nextcloud counts each such attempt against the address it came from (brute-force protection, `talkRoomToken`), and, as
   with a wrong password (decision 8), one room's retries would slow everyone behind the same address. Only **Join again** at the
   table tries again. *Not built:* a room signed in to Nextcloud (section 6, section 9).
7. **Starting and joining the call.** With a call going on, the room presses **Join call**. With none, and Talk letting the room
   start one, it presses **Start call**: the room arrived for the meeting, as a person would, and Talk tells the conversation's
   members that a call has started, as it does for anyone. With none and no right to start one, the room waits (decision 9). In
   the device dialog the room sets the microphone and the camera as **Microphone on at join** and **Camera on at join** say, and
   presses the dialog's own button; afterwards, what the table shows is what the page shows.
8. **A password** is typed at the table, as a Zoom passcode or a Jitsi password. A link carries none, so the first join is made
   without one; when the password page comes, the join ends with "Nextcloud Talk needs the conversation's password", the room page
   puts the link back with the passcode field, and **Join again** posts it in the page's own form. A wrong one (`wrongpw`) is the
   same card again ("…: the one that was typed is not it"). The room makes no attempt by itself: Nextcloud slows repeated wrong
   attempts from one address, and a room that retried would slow everyone behind the same address.
9. **Waiting.** A lobby (`lobbyState` `1`) and a conversation where the room may not start the call while none is going on are
   both the lobby state, five minutes long, as for the other platforms, read as section 4 says. The table says which:
   "Waiting for the host to let the room in." or "Waiting for the meeting to start.". Nobody letting the room in within five minutes
   ends the join with "Nobody let the room in within 5 minutes", even when the lobby's own time is later: the room arrived when the
   booking began. **When it is not let in**, for any reason, the room says why, closes the page, and the TV goes back to its
   screensaver.
10. **A recording that needs each person's consent is not consented to by the room.** With `recordingConsent` `1` the room does not
    join the call: "This call may be recorded, and Nextcloud Talk asks each person to agree: the room does not agree for the people
    in it". A recording under way (`callRecording` `1` or `2`) is said under the meeting's title, "This meeting is being recorded.",
    as for Jitsi.
11. **The table's controls are the ones the page confirms** (section 5). A tap presses Talk's own button, and the table changes only
    once the page shows the other state (**Unmute** becomes **Mute** when the button's label becomes **Mute audio**); a press that
    changes nothing within five seconds is a refusal in words ("Nextcloud Talk did not unmute the microphone"), never a guess.
12. **The call's end is read from the API and the address**: the room's `participantFlags` falling to `0` (the call ended, or the
    room was dropped from it), the room API's `404` or its answer without an attendee once the room was one (removed, the
    conversation deleted or closed to guests), or the page sent to Talk's `/apps/spreed/not-found`, `/apps/spreed/forbidden` or
    `/apps/spreed/duplicate-session`, or to the login page. The room says what it can tell, closes the page and goes back to its
    screensaver.
13. **No dialog of Talk comes to the table.** The room answers the name and the device dialogs as decisions 6 and 7 say; any other
    dialog stays on the TV, where the **Touchpad** reaches it.
14. **The room limits the pages, not the page's connections.** The list of decision 3 holds every page load; the connections the
    Talk page makes from inside (its signaling server, STUN and TURN) are the server's configuration, which the room neither sees
    in advance nor limits. The same holds for the images the page's own policy allows from OpenStreetMap's tile servers
    (`*.tile.openstreetmap.org`). The page draws them as a map when someone shares a location in the chat and the chat is on the TV.
    The room does not block them: they are a page's images, not a page load. The documents name all of these: the Talk server, the
    signaling and TURN servers it names, Nextcloud GmbH's `stun.nextcloud.com` when the server keeps Talk's default (which then sees
    the room's public address), and OpenStreetMap's tile servers when a location is shared in the chat.
15. **Each join is a new guest, on a clean origin.** Cookies are not all Talk keeps. Its client keeps, in the origin's local storage
    (`@nextcloud/browser-storage`, prefix `talk`): `showMediaSettings`, which once `false` skips the device dialog that decision 7
    relies on (`src/stores/settings.ts`); `audioDisabled_<token>` and `videoDisabled_<token>`, which carry one meeting's mute into the
    next (`MediaSettings.vue`); and the guest's name (`src/stores/guestName.ts`). So before each join and after leaving, the room
    clears all of the server origin's data in the TV's browser (cookies, local and session storage, IndexedDB, cache storage),
    through the browser's own call for an origin's data (DevTools `Storage.clearDataForOrigin`). Doing it before each join also
    cleans after a call the room never left properly (a crash, a power cut). The TV's browser is one persistent context
    (`croom.meeting.display`): on a room with a Google profile (`meeting.google_profile_dir`, `/var/lib/croom/meet-profile` on a
    room device), Talk's data would otherwise outlive the meeting in that profile; on other rooms it is a throwaway folder
    (`croom-tv-…` in the temporary folder), which lasts as long as the browser.

## 4. What was built

Built on 2026-12-08 as written here; where the build settled a detail, the code's comments say so.

**Links** (`croom.links`): `link_nextcloud_talk(url, servers)` answers a `NextcloudTalkLink` (the server, the path Nextcloud is
installed under, whether its addresses keep `index.php`, the token, the address the room opens), or `None`. Server entries are read
by `jitsi_domain`, which reads a host and a port whatever the service.

**Config** (`croom.core.config`): `meeting.nextcloud_talk_domains` (a list, empty; entries that are not a server's name left out
with a warning). `DEFAULT_PLATFORMS` is unchanged.

**Calendar** (`croom.calendar.providers`): `MeetingPlatform.NEXTCLOUD_TALK`; `detect_meeting_platform`, `extract_meeting_url(s)`
take the room's Talk servers beside its Jitsi ones; the CalDAV, Google and Microsoft 365 providers and the calendar check are given
them.

**The provider** (`croom.meeting.providers.nextcloud_talk.NextcloudTalkProvider`, platform `nextcloud_talk`, "Nextcloud Talk"):
joins (90 seconds to be in the call; five minutes waiting), sets the microphone and the camera, keeps the control model and leaves.
It reads the room API every five seconds while it waits (decision 9) and every five seconds in the call (decision 12's end, the
recording). It reads the page every second, because the controls are known from the page (decision 11). A guard on the TV's page
refuses every page load on a host off the list while the provider has the page. `build_provider` makes it from the config.

**The control service:** a link on a listed server in a recognized form is a `nextcloud_talk` link (`_platform_for`); a password is
any one line of up to 64 characters, as a Jitsi password. **Settings**: **Nextcloud Talk** among the **Platforms**, **Nextcloud Talk
servers**. **The room page**: the platform's name, the passcode card for the password, the waiting lines in eleven languages.

No key file: a guest needs none.

**The documents, with the code:** `docs/reference.md` (a section, and its rows in the Settings table and in "What is verified, and
what is not"), the README's "Privacy and security, plainly" and the privacy page in eleven languages (a new place a room talks to:
the listed Talk servers, the servers they name, `stun.nextcloud.com`, OpenStreetMap's tile servers), the sovereignty page, and the
TV Pi manual's network section with its HTML and PDF.

## 5. The table's controls

| The table | Talk's page | Known from |
|---|---|---|
| **Mute**, **Unmute** | the button labelled **Mute audio** or **Unmute audio** | which of the two labels the button carries |
| **Turn camera off**, **on** | the button labelled **Disable video** or **Enable video** | which of the two it carries |
| **Leave** | **Leave call**, then the page is closed whether it confirms or not | |
| "This meeting is being recorded." under the title | | the room API's `callRecording` |
| **Magnify** | the room's own browser | as for the other platforms |

**Raise hand** is offered only if the first real run shows a way to read the hand's state without opening a menu: in Talk 25 the
button is inside the reactions menu, and a control the room presses blind is not offered. **Not offered**, because the room would
have to read Talk's lists and menus, which carry no marker: **Reactions**, **Captions**, the view, **Pin**, **Hide self view**, and
everything of the **Host** screen (a guest is not a moderator). **Participants** and **Chat** are not in the first build, though
Talk's documented participant and chat calls could give them later (section 6).

## 6. Not built

A room signed in to Nextcloud, which could join conversations for invited people only (section 9, question 1, says how it would
be kept and why it waits); personal invitations by mail (`email=`, `access=`); **Participants** and **Chat** on
the table; sharing the room's screen; breakout rooms (Talk has none in conversations open to guests); recording; Talk's live
transcription; meeting notes of a Talk call (`croom.notes.call` allows notes only of a Jitsi Meet call); the camera's live picture on
the table during the call, and with it **Frame people**; federated conversations; dialling in by phone; **Start call silently**; a
Nextcloud older than 31; a PDF guide.

## 7. Testing, and what would be verified

Test-first, against a stand-in: `tests/unit/meeting/nextcloud_talk_stub.py` answers the browser's requests for a made-up server name
in the venv's Chromium: `/call/<token>` and `/index.php/call/<token>` (the client page; the password page with its initial state;
the login redirect for a conversation not open to guests), the documented calls of section 2 (the room's state, the guest's name),
and a page that imitates Talk's client by the labels of section 2: the name dialog, **Start call** and **Join call**, the device
dialog with and without the consent box, the lobby, the controls in the call and a press the page ignores, a page in German, the
call ended, the room removed, a duplicate session, a redirect to a host off the list. The provider's tests run the real provider in
the real `TvDisplay` against it. Links, the config, the calendar, Settings, the join route and the room page have tests of their
own; `tests/unit/docs` holds the reference to the code.

**A real server, in containers, on a development machine** (section 8): Nextcloud's own image with Talk from Nextcloud's app store,
first without and then with the high-performance backend (`nextcloud/aio-talk`), a second headless browser signed in as the
conversation's moderator, and the room's real provider driving a headless Chromium with a made-up camera and microphone; once on
Nextcloud 35 with Talk 25 and once on Nextcloud 32 with Talk 22. The scripts would sit in `experiments/nextcloud-talk/`, as Jitsi's do.

**Never verified, and the reference will say so:** a real room with a camera, a microphone and a TV; a Raspberry Pi's Chromium, and
how many people a Pi can hold in a peer-to-peer call (each other person is one more stream to send); sound and picture between two
machines across a network; a server behind a real certificate on the internet; TURN through a real network's address translation;
`stun.nextcloud.com` from a room.

## 8. What was probed on 2026-12-08, and what the first real run should check

**Probed**, to check this spec's facts, not the room's code (there is none yet): a throwaway `nextcloud:apache` 35.0.3 container on
the loopback address, Talk 25.0.8 installed by `occ app:install spreed`, SQLite, no high-performance backend. Conversations made with
the documented API as the administrator: one open to guests, one with a password, one with a lobby, one for invited people only.
`curl` as a guest: the two link forms, the login redirect for the closed and the made-up conversation, the password page, a wrong and
a right password, the API's `403` without one, the guest's rename, the room state fields of section 2, the page's frame and content
policies, `forceLanguage=en` against the server's `force_language: de`. A headless Chromium as a guest: the name dialog, **Start
call** in English and **Anruf starten** in German, and the English page under a German browser with `forceLanguage=en`.

**Tried and not understood:** pressing **Start call** (a forced click, after the name was given) opened no device dialog and no
call within six seconds, and the lobby's page could not be read at all (the page's script did not answer within twenty seconds).
Headless Chromium on that machine is known to stall under load (it renders no frames), so neither says anything about Talk yet.

**Not probed:** the device dialog, the controls in a call and their labels after a press, the lobby's page, the call ending, a
removal, the high-performance backend, Talk 22. Those are the first real run's, in this order: the password page and the page
after it, both in English with `forceLanguage=en` on the form's post; **Start call** and the device dialog, on a machine whose
headless Chromium renders; **Mute audio** and **Disable video** before and
after a press; the hand; the lobby lifted by the moderator and the room removed by the moderator (what the room's API answers in
each); the consent box with `recording_consent` set; the call ended for everyone; the same on Talk 22; then the same with the
high-performance backend, whose signaling host is the one new connection.

**The first real run, on 2026-12-08** (`experiments/nextcloud-talk/up.sh` and `real_join.py`): the same Nextcloud 35.0.3 and Talk
25.0.8 behind nginx with a self-signed certificate on the loopback address, the server forcing German, and the room's real
provider in the real `TvDisplay`, in a headless Chromium with a made-up camera and microphone. What it showed:

- A conversation for invited people only: the server redirected the page to Nextcloud's login page, and the room ended the join
  with the words for it. The guard did not stop that page, because a redirect the server answers is not a request Playwright's
  route sees again; the room reads the page and ends the join. The same holds for a redirect to a host off the list.
- The password page, in English on a server that forces German (`forceLanguage=en`); no password, then a wrong one posted in
  the page's own form, each said as the room says them (`wrongpw` read from the page's initial state).
- The room API, read from Talk 25's source after the run: for a public conversation `getSingleRoom` answers 200 even to a session
  that is not a participant (`lib/Manager.php`), and `RoomFormatter` then returns its defaults (`lobbyState` 0, `canStartCall`
  false, `hasCall` false, `permissions` 1; `lib/Service/RoomFormatter.php`), which the provider reads as a call not yet started.
  That is the likely reason the lobby gave the line for a call not yet started. The stand-in answers 404 there instead, its own
  choice, so its tests cannot see it; and a removed guest of a public conversation probably gets the same 200, so the provider's
  removal read from the API may never come on a real server. Both are for a task of their own, with a real run.
- A conversation with a lobby: the room waited, but the table's line was the one for a call not yet started, not the one for a
  host (the room API as a guest's `curl` reads it says `lobbyState` 1 and `permissions` 502, which the code reads as a host's
  lobby; the page's own reading could not be looked at again, see below). Once the moderator lifted the lobby, **Start call**
  became pressable, the room typed its name in the name dialog, and pressed **Start call**.
- After that press the headless browser stopped answering any call from the room, even reading the page's address, as it did in
  the probe; a second browser on the same machine afterwards did not answer either. So the device check, being in the call, the
  controls, the recording, leaving and the call ending were not seen on a real server, and the next real run, on a machine whose
  headless Chromium renders, should start there.

**The second real run, later on 2026-12-08** (task T-011; the same containers and versions). Why the browser stopped: headless
Chromium on the development machine never answers `enumerateDevices` or `getUserMedia`, made-up devices or not, and Talk's page
asks for them in its lobby and at **Start call**; Chromium with a window, on a virtual screen (`xvfb-run`), answers them.
`real_join.py` now runs it that way. What the runs showed, and what was changed in the room's code for it:

- **The room API before the page joins.** Talk's page joins the conversation (`POST …/participants/active`) about a second after it
  loads, before its name dialog. Until then, and again once a moderator removes the guest, `GET …/room/{token}` answers `200` with
  Talk's defaults (`attendeeId` `0`, `actorType` empty, `lobbyState` `0`, `canStartCall` false, `permissions` `1`), not `404`;
  `404` comes only once the conversation is deleted (checked with a guest's `curl`: defaults, then `lobbyState` `1` and
  `permissions` `502` in a lobby, then defaults after the removal, then `404`). The room read the first defaults as a call not yet
  started, which is the line the first run showed in the lobby, and never saw a removal from the API. It now reads an answer
  without an attendee as no answer before it is in the conversation, and as its removal after (decision 12). The stand-in answers
  the same way, and its page joins a moment after it loads.
- **A lobby lifted.** Talk's page showed **Start call** about 20 seconds after the moderator lifted the lobby: without the
  high-performance backend its client looks at the conversation again every 30 seconds (`App.vue`, `setInterval` of 30,000 ms).
  The room called the button missing after 20 seconds; it now waits 30 seconds for Talk's page to catch up before it counts the 20.
- **A removal while waiting.** Talk's page went to the login page once the moderator removed the guest, before the room's next
  look at the API. A login page after the room was in the conversation is now said as a removal, not as a conversation closed to
  guests.
- With those changes, every step of `real_join.py` went as expected: the sign-in page of a closed conversation, the password page
  without a password and with a wrong one, the lobby's line ("Waiting for the host to let the room in."), the lobby lifted and the
  room in the call, removed while waiting, the right password and the call muted as asked, **Unmute** and **Turn camera off**
  confirmed on Talk's page, **Leave** (the guest's `inCall` back to `0`), and a public conversation with the name dialog, **Start
  call** and the device check.

Still not seen on a real server: another person in the call (sound and picture), the call ending for everyone, being removed
during a call or taken out of one, the recording and its consent, Talk 22, the high-performance backend.

## 9. Decided by the owner on 2026-12-08

The owner took the recommendation in each of the three, on 2026-12-08:

1. **Guests only.** The room joins only conversations open to guests, as decision 6 says; a room signed in to Nextcloud is not
   built (section 6).
2. **The room starts the call** when none is going on and Talk lets it, as decision 7 says; **Start call silently** is not built.
3. **The English page only.** The room asks Talk's page in English with `forceLanguage=en` and ends the join in words when the page
   is in another language, as decision 2 says.

The three questions are kept below as they were put to the owner.

1. **Guests only, or also a room signed in to Nextcloud?** As a guest the room joins only conversations open to guests. A Talk link
   that Nextcloud Calendar puts in a booking may be for a conversation of invited people, which a guest cannot join (decision 6). A
   signed-in room would join those too. It would hold one more key, kept as the room's keys are: a `Kind` in
   `src/croom/settings/credentials.py` `KINDS`, saved by the root helper under `/etc/croom/`, mode 600, owned by the room's user
   (`src/croom/admin/jobs.py` `_place`). Its `{"user", "password"}` shape would be told apart from the CalDAV and MQTT password files
   by the upload slot, and named in `ANY_KEY` and `what_it_is`. The password would never go in an address, a log or a trace. Three
   costs:
   - **A Nextcloud app password is not scoped to Talk.** It opens the whole account: its files, its calendars, its contacts.
     Reusing the CalDAV account would put the calendar account's whole session on the TV, so it should be an account of its own.
   - **How the page would get its session is unknown.** Nextcloud's web login form checks only the account's own password
     (`lib/private/Authentication/Login/UidLoginCommand.php`, `checkPasswordNoLogging`), not an app password. Whether a page loaded
     with an app password in HTTP Basic authentication gets a usable web session was not checked.
   - **The session would sit in the TV's browser.** That is the Google profile when the room has one (decision 15), and the
     **Touchpad** reaches every page of it during the meeting. The room would sign out (`/logout`, then decision 15's clearing) at
     each meeting's end.

   *Recommended:* guests only for the first build. A signed-in room puts a whole Nextcloud account on a TV page that anyone at the
   table can reach with the **Touchpad**.
2. **Start the call, or wait for a person?** Decision 7 has the room start the call when none is going on and Talk lets it, which
   makes Talk tell the conversation's members. The other choices are **Start call silently**, or waiting for someone else to start.
   *Recommended:* start the call (decision 7), as a person who arrives first would. Members expecting the meeting are told it has
   begun, and a silent start would leave them waiting for a call that is already going on.
3. **The English page.** Decision 2 asks Talk's page in English and refuses the join when it cannot get it. The other choice is to
   read the labels in each of Croom's room languages. *Recommended:* English only. Eleven sets of labels would multiply the breakage
   decision 1 already accepts, and `forceLanguage=en` gets the English page on every supported Nextcloud (31 and later).
