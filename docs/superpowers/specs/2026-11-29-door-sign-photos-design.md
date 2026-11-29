# Your own photographs on the door sign

**Date:** 2026-11-29. **Status:** approved by the owner as an item of the public roadmap ("Your own photographs on the door sign.
Choosing the pictures behind the door sign yourself."); built on the branch `feat/door-sign-photos`.
**Builds on:** `2026-10-13-door-sign-design.md`, section 2.4 (the photograph under a navy overlay, `sign_background`) and
`2026-10-29-room-settings-design.md` (Settings behind the PIN).

## 1. The gap

The door sign shows a photograph under a navy overlay. The room ships eight, all of Austin, Texas, because that is where Croom's
first rooms were. A room anywhere else can choose **Plain**, or replace a file in the installed package over SSH, which the next
update undoes. The person who looks after a room should be able to put the office's own photographs there, from the room page, with
no terminal.

## 2. What it does, and what it does not

- **Settings**, then **Door sign pictures** (behind the PIN, as every Settings page): add photographs from a laptop or a phone, see
  them, remove them, and put one on the sign.
- **Options**, then **Door sign** (outside the PIN, where the background has always been chosen) offers the room's own pictures under
  the built-in ones, as small pictures to tap.
- One picture at a time, as before: `sign_background` names it. Every door sign of the room shows it within 5 seconds.
- Not in this work: a slide show of several pictures; cropping or moving a picture on the room page; pictures from a USB stick (the
  root helper reads a stick, and only its `.json` files: a picture from one would be a new job as root); photographs on the TV's
  screensaver (it has none: its four styles are drawn, not photographed, so only the door sign shows these pictures today); the
  dashboard sending pictures to many rooms (a natural next step: the room's routes below are what it would call).

## 3. Decisions

| Decision | Reason |
|---|---|
| **The pictures are kept in the room's data directory**, `/var/lib/croom/sign-pictures/`, written by the room software as its own user (`croom`). The root helper has no part in it. | Nothing here needs root: the data directory is the service user's. The package's own `static/backgrounds/` is root's on a room and is replaced by every update, so a picture there would be lost. |
| **A page of its own in Settings**, the thirteenth, and not a field of another page. | Adding and removing files is an action behind the PIN; choosing among what is there stays the everyday control it was. |
| **An upload is decoded and written again as a JPEG, or refused.** What the room keeps and serves is never the bytes that were sent. | An upload route on a page that is open on the local network must not become a way to store or serve anything but a picture. Writing the picture again also drops what a phone puts in the file beside the picture: where it was taken, when and with which phone. |
| **The kind of file is read from its first bytes**, never from its name or the type the browser states: JPEG, PNG or WebP. | A name is whatever the sender typed. Three kinds keep the decoders that an upload can reach to three. |
| **The name of the uploaded file is not used at all.** A picture's key is `own-` and the first 16 hex digits of the SHA-256 of what was sent; its files are `<key>.jpg` and `<key>-small.jpg`. | No text from the upload reaches a path or a screen, so a path in a name has nothing to act on. The same file sent twice is kept once. |
| **The size of the picture is read from the file's header before it is decoded**, and a picture of more than 50 megapixels is refused. | A small file can declare a huge picture; the decoder would ask for the memory. |
| **Decoding runs in a process of its own** (the module run as a script, section 8), one at a time, on one thread, at low priority, ended after 60 seconds. | A decoder that crashes or stalls on a damaged file ends that process, not the room in a call. |
| **OpenCV decodes and encodes**, a library the room software already has. | No new dependency. It turns a phone's sideways picture upright from the file's orientation mark. |
| **Limits:** 20 MB a file, 50 megapixels, at least 640 by 360 pixels, 12 pictures. The kept picture is at most 1920 pixels on its longer side (never enlarged), a progressive JPEG at quality 85; the small one at most 480 pixels. | 20 MB and 50 megapixels take a current phone's full-size photograph. 1920 pixels is what the built-in pictures are, and more than any sign shows. Twelve fit the two screens that list them without scrolling. |
| **Pictures are served without the PIN**, at `GET /api/sign/pictures/<key>.jpg`. Adding, listing with details and removing are behind it. | A door sign has no PIN, and what it shows hangs in a hallway. The built-in pictures are served the same way. |
| **The overlay is a shade heavier over the room's own pictures**: 62 % navy at the right edge, where the built-in pictures have 55 %. | The built-in pictures were each measured for the contrast of every word. Nobody measures an uploaded one, so the sign must read over any picture: over a white picture the 55 % overlay leaves one word a hair under 4.5 to 1 on a tall sign; at 62 % every word has at least 16 % to spare. Measured at 1280 by 800 and 800 by 1280. |
| **Removing the picture that is on the sign puts the sign back to Austin skyline**, the default. | A setting must never name a picture that is gone. |
| **On the table screen the page shows the pictures and no Add button**, and says to open the room page on a laptop or a phone. | A touch Pi has no photographs on it, and a file dialog on a kiosk is a way out of the kiosk. |
| **No picture is checked for what it shows or who owns it.** The page says the pictures are for everyone who passes the door. | The room cannot know. The person with the PIN is responsible, as for the room's name. |

## 4. The routes

Behind the PIN (`X-Croom-Unlock`, 401 without it, 423 while unlocking is locked out), like every route under `/api/settings/`:

| Route | Does |
|---|---|
| `GET /api/settings/sign-pictures` | `{"pictures": [{"key", "url", "small", "width", "height", "bytes"}], "limit": 12, "max_bytes": 20971520, "background": the room's sign_background}`, oldest first |
| `POST /api/settings/sign-pictures` | One picture as a form upload (`multipart/form-data`, the file in the field `file`). 201 with `{"picture", "pictures", "added": true}`; 200 with `"added": false` when the room has that very file already. |
| `POST /api/settings/sign-pictures/<key>/remove` | JSON. Removes the picture; `{"pictures", "settings"}`, where `settings` is every room setting after it (the background is `skyline` again when the picture removed was on the sign). 404 for a key the room does not have. |

Refusals of an upload, each in words: 415 when it is not a form upload; 413 over 20 MB (by the stated length before anything is
read, and by count while reading); 400 for no file, for a file that is not a JPEG, PNG or WebP by its content (an iPhone's HEIC is
named, with what to do), for a moving WebP, for a picture too small or over 50 megapixels, and for one that does not decode; 409 at
12 pictures; 503 when the room has no folder for them or the picture could not be made in 60 seconds; 500 when the disk refuses.

Open, as the sign's own page is:

| Route | Does |
|---|---|
| `GET /api/sign/pictures/<key>.jpg`, `<key>-small.jpg` | The picture, `image/jpeg`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-cache`. A name that is not exactly a key and one of the two endings is 404 before any file is looked for. |
| `GET /api/status` | gains `sign_pictures`: the keys of the room's own pictures, oldest first. |
| `POST /api/settings` | `sign_background` also takes the key of a picture the room has; one it does not have is refused with words. |

## 5. On the screens

- **Settings › Door sign pictures.** A line of what is taken and the limits; **Add pictures** (several at once; the page sends them
  one after another and says "Adding 2 of 5…"); the pictures as tiles, six to a row at 1280 by 800, each a button that puts it on
  the sign (the one on the sign is marked **On the sign**) with **Remove** under it (a second tap within 5 seconds: "Tap again to
  remove"). Twelve tiles fit 1280 by 800 without the page scrolling.
- **Options › Door sign.** Under the nine built-in buttons, **Your pictures**: one small picture per picture, the one in use
  outlined; absent while the room has none.
- **The sign.** A key that begins `own-` is loaded from `/api/sign/pictures/`; everything else is as section 2.4 of the door sign's
  spec says: shown once decoded, the last photograph kept until then, navy with the glow when it cannot be had. The picture fills the
  sign and is cropped from the centre where its shape differs from the sign's (a wide picture on a tall panel loses its sides).
- **A sign that is offline** keeps the picture it shows: the page holds the decoded picture, and a sign that cannot reach the room
  asks for nothing. A change made while it is away arrives with its first status after it is back, and a picture that failed to load
  is asked for once more then. A sign that is restarted while the room is away has no page at all, as before.
- **The door sign app** shows the room's `/sign` page, so it needs no new version.

## 6. Files

`src/croom/settings/sign_pictures.py` (new: the checks, the conversion and its process, the folder), `src/croom/control/service.py`
(the routes, `sign_pictures` in the status, the check of `sign_background`), `static/settings-pictures.js` (new), `settings.js` (the
page in the menu), `app.js` and `index.html` (Your pictures), `sign.js` and `sign.css` (the address and the overlay), `style.css`,
`icons.svg` (the `image` icon).

## 7. Testing

- `tests/unit/settings/test_sign_pictures.py`: each kind by its content, and what is not one; the size read from each kind's header;
  the limits; a sideways phone picture comes out upright; what a phone writes beside the picture is gone from what is kept; a large
  picture is brought down to 1920 and a small one is not enlarged; the folder: the same file twice, the limit of 12, removal, what
  is in the folder that is not a picture, a write that fails.
- `tests/unit/control/test_sign_pictures_api.py`: every route asks for the PIN first; an upload and what the status then says;
  refusals (too large by stated length and by count, not a picture, a script named `.jpg`, a path in the name, a moving WebP, too
  small, too many pixels, the thirteenth); the open route's names (a path, another ending); choosing, and removing the one in use.
- `tests/unit/control/test_sign_pictures_page.py` (a browser): the page in Settings from adding to removing; it fits 1280 by 800
  with twelve pictures; the table screen has no Add; Options › Door sign with twelve; the sign with an own picture at 1280 by 800 and
  800 by 1280, the heavier overlay read back over a white picture, and every word's contrast over it.
- Everything runs against the real converter (OpenCV) and a real folder in a temporary directory. **Not tried on a Raspberry Pi, on
  a wall panel, or with a phone's own browser**: the time a Pi takes over a 50-megapixel picture is not known.

## 8. As built

Built on `feat/door-sign-photos` as the plan's five tasks. What differs from the sections above, and what was found on the way:

- **The converter is this one file run by its path** (`python -I sign_pictures.py`), not `python -m croom.settings.sign_pictures`:
  importing the package loads the whole agent, and a picture does not need it. The file therefore imports nothing of Croom, and a
  test runs it and looks.
- **A refusal travels on standard output**, as a line of JSON with exit status 3. The libraries print their own warnings on standard
  error, so words read from there could not be trusted to be the room's.
- **A file that stated one size and held another, found by a second reading of this work.** The first JPEG header reader took the
  bytes FF 00 for a segment and stepped over it; libjpeg reads past them a byte at a time. A 63 KB file built on that difference put
  a small frame where only the reader looked, inside a comment: the check said 1920 by 1080, the decoder found 1,024 megapixels, and
  the converter took 5.9 GB. Three things now stand against it. The reader steps only where libjpeg steps, and refuses a file with
  FF 00, a marker from 02 to BF or stray bytes before its frame. OpenCV's own limit on what it decodes
  (`OPENCV_IO_MAX_IMAGE_PIXELS`, a thousand megapixels unless set) is set to the room's 50 in the converter's environment. And what
  was decoded is compared with what the header stated before anything is kept. The WebP reader was tried the same way and held
  (libwebp refuses a small canvas over a large picture); a PNG states its size at one fixed place, the one libpng reads.
- **No limit on the converter's address space.** It was considered and left out: NumPy and OpenCV reserve far more address space
  than they use, differently on each machine, and a limit that fits this one could stop every picture on a Raspberry Pi, where
  nothing was tried. The decoder's own limit, above, is what bounds its memory.
- **The header is searched in counted steps** (4,096): 20 MB of fill bytes or empty segments after a JPEG's first bytes would
  otherwise be read a byte at a time on the room's own loop.
- **The files are the room user's alone** (mode 600): the room software serves them, and nothing else on the machine reads them.
- **A removal the folder refuses half way** (the picture gone, its small one not) still takes the picture off the sign's setting,
  and the small one left behind goes at the next start.
- **The 62 % was found by measuring**, not chosen: over a white picture the built-in overlay (55 % at the right edge) left the
  room's location at 0.999 of the contrast WCAG AA asks for on a sign standing upright, and passed everywhere else. At 58 % the
  least margin is 8 %, at 60 % 13 %, at 62 % nearly 17 %, at 65 % 26 %. The test asks for a tenth to spare.
- **The page sends each file under the name `picture`.** The room never uses an upload's name, so the page does not send the real
  one either: a file's name can say whose it is or where it was taken, and it stays in the browser, where it is shown beside a
  refusal.
- **The background's position** is the picture's centre for a picture of the room's own; the built-in photographs keep `center
  40%`, chosen for them.
- **A sign told of a picture whose file was deleted by hand** under a running room shows navy with the glow until the room restarts
  (the room reads the folder once, at its start). At a start, a setting that names a picture the folder lacks reads as the default.
- **The status carries the keys only** (`sign_pictures`); sizes and addresses are behind the PIN with the rest.
- **Verified:** 92 tests of the module (the checks, the conversion, the converter as a process, the folder), 51 of the routes, 23 in
  a browser (the Settings page, the table screen's version and a phone's width, a refusal's words, Options › Door sign, the sign at
  four sizes, the overlay read back over a white picture, every word's contrast over it, a removal, an outage), and the documents'
  sentences held to the code. **Not
  verified:** anything on a Raspberry Pi, a wall panel or a phone; a real camera's or phone's files (the test pictures are made
  with OpenCV, with a phone's orientation mark written in by hand); how long a Pi takes; iOS turning HEIC into JPEG when a file is
  chosen, which is assumed nowhere.
