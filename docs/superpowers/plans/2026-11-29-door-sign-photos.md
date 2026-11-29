# Your own photographs on the door sign: implementation plan

**Goal:** the person who looks after a room adds the office's own photographs from **Settings**, then **Door sign pictures**, and
puts one behind the door sign, with no terminal.

**Architecture:** a new `croom.settings.sign_pictures` holds the checks of an upload (pure Python, on the bytes), the conversion
(OpenCV, in a process of its own) and the folder in the data directory; `ControlService` gets three routes behind the PIN and one
open one, `sign_pictures` in the status and a `sign_background` that may name one of the room's pictures; a new
`settings-pictures.js` draws the Settings page, `app.js` the small pictures under **Options**, then **Door sign**, and `sign.js`
loads a key that begins `own-` from the new open route under a slightly heavier overlay.

**Spec:** `docs/superpowers/specs/2026-11-29-door-sign-photos-design.md`

## Constraints

- Branch `feat/door-sign-photos`. Tests with the refusing stand-ins for `sudo`, `systemctl` and the rest first on `PATH`; the browser
  tests under `xvfb-run -a`.
- No new dependency: OpenCV and NumPy are the room software's already.
- The name of an uploaded file reaches neither a path nor a screen. What is kept is never the bytes that were sent.
- Every screen of the room page fits 1280 by 800 without the page scrolling, with twelve pictures.
- A Raspberry Pi's steps and a PC's in the installers are not touched: the folder is made by the room software when the first
  picture is added.

## Review focus

- No route that adds, lists or removes answers without the PIN, and none reads the body first.
- A file is refused before the decoder sees it unless its first bytes are a JPEG's, a PNG's or a WebP's and its header's size is
  within the limits.
- The open route serves two kinds of name and nothing else; a name never becomes a path by joining what was sent.
- The setting never names a picture that is gone: at a start, at a removal, at a choice.

---

### Task 1: the checks and the conversion (`src/croom/settings/sign_pictures.py`, `tests/unit/settings/test_sign_pictures.py`)

- `kind_of(data)`: `"jpeg"`, `"png"` or `"webp"` from the first bytes; `PictureError` in words otherwise, naming HEIC, GIF, PDF and
  SVG when it is one of those.
- `size_of(data, kind)`: width and height from the header alone (a JPEG's frame marker, a PNG's `IHDR`, a WebP's `VP8 `, `VP8L` or
  `VP8X` chunk); a moving WebP is refused.
- `check(data)`: the two above and the limits of the spec's section 3; what the route and the converter both call first.
- `convert(data)`: OpenCV's `imdecode` (reduced by 2, 4 or 8 for a large JPEG, never below 1920), resized with `INTER_AREA`, encoded
  as a progressive JPEG at quality 85, and the small one; gives the two files and the kept size.
- `python -m croom.settings.sign_pictures`: reads a file from standard input, writes a line of JSON and the two files to standard
  output; a refusal is exit status 3 with its words on standard error. One thread, `nice` 10.
- `convert_apart(data)`: runs it with the interpreter the room runs on, 60 seconds at most.

### Task 2: the folder (`SignPictures`, same files)

- `keys()`, `pictures()`, `has(key)`, `path(name)`, `add(data)` (async: check, the same file twice, the limit, the conversion, two
  writes each beside the folder's file and renamed into place), `remove(key)`.
- The folder is read at the start and kept in memory; what is in it that is not a picture's pair of files is left alone and not
  listed.

### Task 3: the routes (`src/croom/control/service.py`, `tests/unit/control/test_sign_pictures_api.py`)

- The routes of the spec's section 4, in the order PIN, kind of body, size, then the work.
- `sign_pictures_dir` in the service's config: `sign-pictures/` beside the settings file when the config names none; `from_config`
  names the data directory's.
- `sign_background`: a built-in key or one the folder has; at a start a key the folder lacks reads as the default.

### Task 4: the screens (`static/`, `tests/unit/control/test_sign_pictures_page.py`)

- `settings-pictures.js`, the thirteenth Settings page (`pictures`, icon `image`); `settings.js`'s list; `index.html`'s script.
- `app.js`: **Your pictures** under the built-in buttons, from the status's `sign_pictures`.
- `sign.js`: the address of a key that begins `own-`, and `body[data-own]`; `sign.css`: the overlay over it.

### Task 5: the documents

- `docs/reference.md` (the door sign's row, the settings table, the files, the routes, Settings' pages, what is verified, the specs'
  table), `README.md`, the room setup guide and the table screen's and the door sign's manuals with their PDFs and Markdown copies,
  the website's sentences in eleven languages, and the tests of `tests/unit/docs` that hold them.
