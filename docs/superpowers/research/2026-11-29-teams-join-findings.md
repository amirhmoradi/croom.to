# Teams in a browser: what an outside fork found on a real room

Research note, 2026-11-29. This page records findings and their evidence. It is not a design, and nothing is built from it.
When it was written **Croom did not join Teams**; it now joins through Azure Communication Services, not through Teams' own web
page (spec `../specs/2026-11-29-teams-and-webex-design.md`), and what follows is kept as what driving that page met. At the time the room joined Zoom and Google Meet, and a Teams link in a booking was shown and not offered to join
(spec `2026-11-29-microsoft-365-calendar-design.md`).

Everything here is John MacFadyen's work ([johnmacfadyen](https://github.com/johnmacfadyen)), read from his fork's branch
`codex/microsoft-room-calendar` (head `14811d0cc8fe7ca1e0fe36049020491e06f89c33`, all of it dated 2026-09-15). His notes are in that
branch's `docs/guides/startup-fix-and-handoff.md` and say, entry by entry, what was tried on a real meeting and what on a local
fixture. Where this page says "he found", it is from those notes and that code. Nothing below was run again here: there is no
Teams tenant to try it on. His test counts are his.

**The short of it:** in the real attempts his notes record, the room got as far as Teams' waiting room once. It was never admitted
to a call, so nothing after the Join button (sound, picture, the in-call controls, leaving a call) has been seen working.

## 1. Where it comes from

| Commit | What it holds |
|---|---|
| `8c9116564e291cb0c4f91de1885daa224dec42c2` | The Microsoft 365 room calendar, and Teams controls that read the browser's state instead of flipping a flag of their own. |
| `e3fe77b6cf2a73bac73923f71969e051ada59cd9` | Waits for Teams' pre-join screen (up to 180 s), follows the launcher's "continue in this browser" choice, fills the room's name and checks it, reports the stage a join failed at, places the window on the TV and makes it fullscreen. |
| `2e814d723ad816bc1eb948352421c68850ba292b` | Reads Teams' camera and microphone switches as the native checkboxes they are, and prefers the mute switch over the microphone device picker. |
| `85f1ef45cb70e2c056e53682b020eac263b45e22` | Recognises "Someone will let you in when the meeting starts" as a waiting room, and keeps the window fullscreen for the browser's life. |
| `7e75d4586786019b496950df3681ccd8c0297d4b`, `12714c146f056e15be443b7e43a324667eaed216`, `5c29e86d7070c69dfaa0049afc8fd26f5001991e`, `14811d0cc8fe7ca1e0fe36049020491e06f89c33` | His notes on each of the above: what was diagnosed, what was verified and how. |

The code is `src/croom/meeting/providers/teams.py` on that branch, with `tests/unit/meeting/test_teams_controls.py`. It is built
on the first prototype, which opened a browser of its own for each platform. Today's Croom has one page on the TV, owned by the
agent, which a provider borrows (spec `2026-10-07-tv-screensaver-and-one-page-design.md`): none of his code fits as it is.

**His setup.** A Raspberry Pi with 2 GB of memory, a Logitech BRIO, a 4K TV on HDMI and an 800 by 480 touch display; Playwright's
Chromium, headed, launched with `--use-fake-ui-for-media-stream`, `--ozone-platform=x11` and no fixed viewport; the room joining
as a **guest** (a typed name, no Microsoft sign-in). The meeting was a Teams meeting booked in the room's Microsoft 365 calendar.

## 2. Getting to the pre-join screen

- **Teams' launcher page stays blank for a long time on a Pi.** His first real join failed with a generic error while the
  launcher was still blank; the guest pre-join screen appeared later. Short fixed waits were the cause. His fix polls every half
  second for up to **180 seconds**.
- **The launcher asks where to open the meeting.** He clicks, once, the first visible of
  `button:has-text("Continue on this browser")`, `button:has-text("Continue in this browser")`, `button:has-text("Join on the web")`
  and `[data-tid="joinOnWeb"]`.
- **The page navigates under the automation.** A redirect destroys the page's execution context while a query is in flight;
  Playwright raises, and the loop carries on until its deadline instead of failing.
- **The pre-join screen is there** when a visible name field or both media switches (section 3) can be read.

## 3. The pre-join screen

**The name.** `input[placeholder*="name" i], input[aria-label*="name" i]`. He fills it and reads it back; a name that did not
take stops the join (the earlier code swallowed the failure and went on with an empty name). A signed-in pre-join page has no
name field, so a missing field is allowed and a failed fill is not.

**The camera and microphone switches.** This is the finding that cost him a real attempt: the name went in, and Join was never
clicked, because the old code could not find the switches. From a live inspection of the pre-join page he found:

- They are `input[type=checkbox][role=switch]` with `data-tid="toggle-video"` and `data-tid="toggle-mute"`.
- They carry a native `checked` property and a `title`, and **no `aria-checked` and no `aria-label`**. State has to be read from
  the live `checked` property (Playwright's `is_checked()`), not from the HTML attribute and not from ARIA.
- A selector that looks for "microphone" in a label finds **the microphone device picker first**
  (`selected-microphone-display`), which comes before the mute switch in the page. The switches have to be found by their own
  ids before any looser selector is tried.

His order of reading a switch: the exact ids above (and the older `[data-tid="prejoin-video-toggle"]` and
`[data-tid="prejoin-audio-toggle"]`); failing those, buttons by label (`button[aria-label*="turn" i][aria-label*="camera" i]`,
`[role="switch"][aria-label*="camera" i]`, `button[aria-label^="mute" i]`, `button[aria-label^="unmute" i]`,
`[role="switch"][aria-label*="mic" i]`). The state is the checkbox's `checked`; failing that `aria-checked`; failing that the
label's words ("unmute" means muted, "turn on" means off). **A switch whose state cannot be read stops the join**: the room never
goes into a meeting with a microphone or camera it could not confirm.

Setting a switch: click only if it differs from what is wanted, then read it again up to ten times, a tenth of a second apart,
and fail if it did not change.

**Join.** The first found of `button:has-text("Join now")`, `button:has-text("Join meeting")`,
`[data-tid="prejoin-join-button"]` and `button[aria-label*="Join" i]`, three seconds each.

## 4. The waiting room, and "waiting for the organiser"

On his next real attempt the name went in, the switches were set and Join was clicked. The TV then showed **"Someone will let you
in when the meeting starts"** over the camera preview. What he found:

- **This screen keeps the pre-join layout** and carries neither of the older waiting-room ids (`[data-tid="lobby-screen"]`,
  `[data-tid="lobby-message"]`). He detects it by those ids or, failing them, by that sentence being visible (a case-insensitive
  match on the English text).
- **A Leave button does not mean the room is in the call.** A waiting room has one too. Admission is proven only when
  `[data-tid="call-controls"]` and `[data-tid="toggle-mute"]` are both present **and visible**; hidden call controls do not count.
- **Waiting is not a timeout.** His connection wait is 300 seconds; while a waiting room is confirmed the deadline is pushed
  back each second and the state is `in_lobby`, with the touch screen told that the organiser must start the meeting or admit
  the room. If the waiting room goes away without the call controls appearing, the state returns to joining and the ordinary
  timeout applies again. Leave cancels the wait at any moment.
- Before this, the admission timeout could run out while Teams still waited, and the room reported an error with the real
  browser still sitting in the waiting room. His note for whoever comes next: "error" did not mean the browser was safe to close.

The room was **not admitted** in that attempt. What happens after admission is unseen.

## 5. Keeping the meeting fullscreen

- **The window opens small.** Playwright's new context makes its window after Chromium has processed its launch-time fullscreen
  and position flags, so Teams came up in a small window on the TV.
- **His fix** goes through Chromium's own window protocol on a CDP session for the page: `Browser.getWindowForTarget`, then
  `Browser.setWindowBounds` three times (state `normal`, then the TV's left, top, width and height, then state `fullscreen`).
- **Fullscreen is lost again later**, after the window is mapped or the page navigates. A task for the life of the browser looks
  every 5 seconds, leaves a window alone that is fullscreen at the right bounds, and puts back one that is not, without reloading
  or rejoining; it warns once when it cannot, and stops when the browser closes.
- Verified by him on the Pi with a local page: bounds of 3840 by 2160 at 800,0 after deliberately leaving fullscreen.

Today's Croom runs the TV's one browser in kiosk mode with no fixed viewport, so this problem may not arise in that form; it is
recorded because a provider that ever opened a window of its own would meet it.

## 6. Leaving, and what a failure says

- Leave clicks the first of `[aria-label*="hang up" i]`, `[aria-label*="leave" i]` and `[data-tid="hangup-main-btn"]`, then closes
  the browser. It also works before a page exists, so a join that failed at launch can be left and tried again. **Never run in a
  real call.**
- A failed join names its stage ("Teams could not load the Teams pre-join screen. Check the TV, then tap Leave before
  retrying.") and holds neither the exception's text nor the meeting's link. Nothing retries in the background: a person taps
  Join again.

## 7. What was verified, and how

| What | How he verified it |
|---|---|
| The launcher is slow, and the old waits were too short | A real join that failed while the page was blank. |
| The switches' ids, their type, the missing ARIA, the device picker in front | A live inspection of the real pre-join page. |
| Name entry, both switches off and then on, the Join click, fullscreen placement | A local page on the Pi built from the attributes he captured. **No real Join was clicked in these runs.** |
| The name, the media defaults and the Join click on real Teams | One real attempt, which reached the waiting room. |
| The waiting-room sentence | Seen on the TV in that attempt. |
| Waiting beyond the deadline, admission by visible call controls, fullscreen recovery | A local page on the Pi. In his words: "a local fixture, not a real Teams admission/media test". |
| His unit tests of all of the above | 159 "focused checks" at the last revision, against mocks of the browser. Not run here. |

## 8. What remained unverified

From his notes, and still so:

- **Admission to a real call.** The room has never been in a Teams call. A recheck on real Teams after the switch fix stayed
  blank until the 180-second deadline; his notes give no reason.
- **Everything in a call:** that others hear and see the room and the room them, mute and camera from the table (the same
  `toggle-mute` and `toggle-video` ids are assumed to hold inside a call), leaving.
- **The waiting room's end:** what the page does when the organiser admits the room, or refuses it.
- **Whether `call-controls` is what a connected call shows.** The room was never admitted, so this work never saw that id on a
  real connected call.
- **Any language but English.** The waiting room is recognised by an English sentence and the Join button partly by English words.
- **The signed-in pre-join page,** a meeting that needs a passcode or a sign-in, a meeting that refuses guests.
- **The Pi.** During the attempts it reported undervoltage and throttling (`0x50005`), all its swap was in use and the CPU was
  7 to 10 percent idle. He concluded that neither the fixes nor a local fixture show that Teams loads at a usable speed, or that
  call audio works, on that hardware.

Not in his notes, and open all the same: whether Teams lets an automated browser in as a guest at all over time (Google Meet
refuses them, which is why a Croom room signs in to Meet as its own user, and Zoom's web client blocks them, which is why Croom
uses Zoom's Meeting SDK); and how long any of these selectors lasts, since Teams' web client changes without notice.

## 9. What this means for Croom

Nothing is built. The selectors and the three lessons (read the native checkbox, never trust Leave as proof of admission, a
waiting room is not a timeout) are worth having if Teams is ever attempted, and would have to be confirmed again on the day.
Before any of it could be called support, a real room would have to be admitted to a real Teams call and heard in it. Until
then: Teams and Webex calls are run from a laptop, with [Laptop mode](../../reference.md#configure-a-room) lending it the room's
camera and the TV.

**Since then.** Croom joins Teams another way: Microsoft's calling library, through the organization's own Azure Communication
Services resource, in a page of the room's own ([spec](../specs/2026-11-29-teams-and-webex-design.md)). Two of the lessons above
hold there too, in the library's own terms: the lobby is a state of its own (`InLobby`) that extends the wait, and admission is
the call's `Connected` state, never a button on a page. That route has not been admitted to a real Teams call either.
