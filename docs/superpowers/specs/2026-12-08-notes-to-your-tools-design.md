# Meeting notes sent to the organization's own tools

**Date:** 2026-12-08. **Status:** decided by the owner on 2026-12-08 (section 8: the recommendation in each of the four); phase 2
built (task T-205). Roadmap item "Where the notes go", approved by the owner as an item on 2026-12-08.
**Changes a decision:** it adds a fourth place the notes go to decision 2 of `2026-11-30-ai-in-the-room-design.md` (which names (a) the
room's encrypted copy, (b) the mail to the organizer, never (c) the dashboard, and not (d) the call's chat): an addition to (a), never
instead of it, as phase 4 built (b). No other decision of that spec is changed.
**Builds on:** `2026-11-30-ai-in-the-room-design.md` (Meeting notes: decision 2, the three hands of decision 5, section 9 point 8 for
the mail of phase 4), `2026-10-29-room-settings-design.md` (Settings, key files, the root helper, Check) and the research note
`docs/superpowers/research/2026-12-07-integrations-and-alternatives.md` (item 7, "Where the notes go").
**The closest feature, followed throughout:** the mail to the organizer (`src/croom/notes/mail.py`, reference "The notes by mail to the
organizer").

## 1. Intent

Today the notes reach people two ways: the link on the table (the room's own encrypted copy, 24 hours by default) and, when ticked, a
mail to the booking's organizer. Organizations that keep their documents in their own tools ask for a third: the notes land where
their team already works. So: **an administrator names one destination in Settings; a person at the table sees it named on the card
before anyone starts, and ticks it for that one meeting; once the notes are written, the room sends them there**, in addition to its
own copy, never instead of it. This adds a destination to decision 2 of the AI spec, beside (a) the room's copy and (b) the mail, in
the same way as phase 4 added (b); (c), the dashboard, stays excluded.

What does not change: who may start notes (the three hands), which meetings allow notes (a meeting in the room, a call on the
organization's own Jitsi Meet server), what is recorded, how long the room keeps its own copy, and the mail.

**No sound ever leaves the room by this path.** The destination receives text only, and only after the notes are written: by then the
sound is gone (each piece is deleted as it becomes words, section 9 point 7 of the AI spec). Section 4.6 says how the tests hold it.

Out of scope: more than one destination per room; a destination chosen at the table; anything read back from the destination; sending
again later (the room lets go of the notes once the tries are over); the fleet dashboard.

## 2. What each candidate's interface says, as read on 2026-12-08

- **Nextcloud, over WebDAV.** Nextcloud's developer manual (version 36 on the day read): a user's files are "paths below
  `/remote.php/dav/files/{user}/...`"; "A file can be uploaded by sending a `PUT` request to the file"; "A folder can be created by
  sending a `MKCOL` request"; requests carry "a basic auth header", and an app password is the way when two-factor sign-in or an
  outside sign-in provider is used; "Any existing file will be overwritten by the request" (a PUT). Public shares are reached at
  `/public.php/dav/files/{share_token}` ("available since Nextcloud 29") with the user name `anonymous` and the share's password, and
  "For non-GET requests (e.g. PROPFIND, PUT) to `/public.php/dav`, the request must include the header `X-Requested-With:
  XMLHttpRequest`, unless outgoing server-to-server sharing is enabled on the instance. Without this header, the server will reject the
  request with a `401 Not Authenticated` response." **The room sends that header on every request to a file drop.**
  RFC 4918 (WebDAV) section 9.7.1: a PUT whose parent collection does not exist fails
  with 409 Conflict; section 11.5: 507 Insufficient Storage. App passwords: the user manual's "device-specific password", revocable one
  by one, and `occ user:auth-tokens:add` (with `user:add-app-password` a deprecated alias).
  **Tried on 2026-12-08** against the community `nextcloud:apache` image, Nextcloud 35.0.3, in a container on a development machine
  (curl, by hand; not the room's code, which does not exist yet):
  - with the account's app password: PUT into a folder that does not exist answers **404**, not RFC 4918's 409; PUT with
    `If-None-Match: *` answers 201 for a new name and **412** when the name exists; a plain PUT overwrites (204); a wrong password
    401; an account over its quota 507;
  - a folder of another account shared with the room's account with "create" only is stored with permission 5: **read always comes
    with a user share**, so the room's account could read every file in it;
  - a **file drop** (a public link with upload only and a password, at `/public.php/dav/files/<token>/`, user `anonymous`): PUT 201,
    while GET and PROPFIND answer **405**: the room can add a file and can neither read nor list the folder. A name that exists is not
    refused there: the server keeps both, as "name (2).md", "name (3).md". **These requests did not send `X-Requested-With`** and
    were still taken, perhaps because the image leaves outgoing server-to-server sharing on (the manual's exception; not checked).
    Phase 2 checks the file drop again with the header, with that sharing on and off.
- **A webhook signed by Standard Webhooks** (specification 1.0.0, `github.com/standard-webhooks/standard-webhooks`, file
  `spec/standard-webhooks.md`): headers `webhook-id`, `webhook-timestamp` (Unix seconds), `webhook-signature`; the signature is
  `v1,` and the base64 of HMAC-SHA256 over `msg_id.timestamp.payload`, with a secret written `whsec_` and base64 (24 to 64 random bytes);
  the id "remains the same no matter how many times a webhook that has failed is retried" and the timestamp is new at each try; any
  2xx is a success; a redirect is a failure and is not followed; 410 Gone means stop sending; a request timeout of 15 to 30 seconds; a
  JSON body with `type`, `timestamp` (ISO 8601) and `data`; payloads "usually smaller than 20kb".
- **Matrix** (client-server API v1.19, `spec.matrix.org`): `PUT /_matrix/client/v3/rooms/{roomId}/send/{eventType}/{txnId}`, the
  transaction id letting the homeserver tell "a new request from a retransmission", with `Authorization: Bearer` (the query string
  is deprecated); "The complete event MUST NOT be larger than 65536 bytes"; `m.notice` "is primarily intended for responses from
  automated clients". A room with `m.room.encryption` encrypts with Megolm, keys shared over Olm (end-to-end encryption module):
  Python's standard library cannot do it.
- **Mattermost incoming webhooks** (`docs.mattermost.com/developers/integrate/webhooks/incoming`): a POST of JSON `{"text": ...}` to
  `/hooks/<key>`; "Treat this endpoint as a secret": the address is the only key; text over 16,383 characters is split into
  consecutive posts; the answer is 200 `ok`.
- **Outline** (`getoutline.com/developers`, and its OpenAPI file `github.com/outline/openapi`, `spec3.yml`): `POST /api/documents.create`
  with an API key as `Authorization: Bearer` (keys start `ol_api_`, may be limited by scopes, and inherit the permissions of the user
  who made them); `text` is "The body of the document in markdown" (at most 1,536,000 characters), `collectionId` or `parentDocumentId`
  to publish; 429 with `Retry-After`.
- **BookStack** (`demo.bookstackapp.com/api/docs`): `POST /api/pages` with `Authorization: Token <id>:<secret>`, `book_id` or
  `chapter_id`, `name`, and `markdown` or `html`; 180 requests a minute by default.
- **La Suite Docs** (`github.com/suitenumerique/docs`): its README names "a server to server API"; the endpoint is found only in its
  code (`src/backend/core/api/viewsets.py`, `create_for_owner`, path `create-for-owner`, and `ServerCreateDocumentSerializer` in
  `serializers.py`, read at commit `0664ab3`): a Bearer token from the server's `SERVER_TO_SERVER_API_TOKENS` list, `title`, `content`
  in Markdown, and the owner's `sub` and `email`. No page documents it.

## 3. The first destinations, and why

**Two kinds, one destination at a time: a WebDAV folder (Nextcloud first), and a webhook signed by Standard Webhooks.**

1. **They need nothing new.** Both are an HTTP request the room already knows how to make (aiohttp, as the services' calls are; the
   signature is `hmac` and `hashlib`). Matrix in the rooms most organizations keep would need a Megolm library, a new dependency of the
   room that the owner decides; without it the room could post only into a room that is not end-to-end encrypted.
2. **A folder is the shape the notes already have.** A file of a meeting, kept by the organization's storage under its own
   permissions, backups and deletion. A **file drop** lets the room add files and nothing more (section 2): whoever copies the room's
   card, which holds the key file in the clear (`SECURITY.md`), can add files to that folder but read none of the earlier notes. No
   other candidate gives the room so little.
3. **The webhook reaches the rest without Croom carrying a client for each.** Mattermost, Outline, La Suite Docs, BookStack, a Matrix
   bot, a ticket system: an organization's own automation (n8n, Node-RED, a short script) receives one documented, signed, JSON body
   and puts it where it wants. The id that stays the same across tries lets the receiver keep one copy.
4. **A chat channel widens who reads the notes**: every member of a Mattermost or Matrix room, and anyone who joins it later. A
   folder's readers are the folder's; a webhook's are the receiver's to decide. That is a choice for the owner (section 8), not one to
   make by shipping a chat destination first.
5. **Later, each one file of its own behind the same tick:** Matrix (with the end-to-end question answered, and the notes cut under
   64 KiB), Mattermost (its address is its key, so it goes in the key file; 16,383 characters a post), Outline (Markdown, a collection),
   BookStack (a book), La Suite Docs (once its server-to-server interface is documented; it names an owner, which only a booked meeting
   has), and WebDAV servers other than Nextcloud. Each needs its own stand-in and its own run against the real server in a container.
   The fleet dashboard's alerts already post to Matrix and to Slack-style webhooks (`2026-12-07-dashboard-metrics-and-alerts-design.md`):
   that is a room's being offline, not a meeting's content, and its Matrix message is not end-to-end encrypted either.

## 4. Decisions

### 4.1 Settings and the key

**Settings**, **AI & dashboard**, group **Meeting notes**, after the mail's settings (English, as Settings is):

| Setting | Config (`notes:`) | What it is |
|---|---|---|
| **Send the notes to** | `send_kind` (`off`) | `off`, `webdav` (**A WebDAV folder (Nextcloud)**) or `webhook` (**A webhook**). Off until chosen. |
| **Address** | `send_address` | The folder's `https://` address (`https://cloud.example.org/public.php/dav/files/<token>/` for a file drop, `https://cloud.example.org/remote.php/dav/files/<user>/<folder>/` for an account's folder), or the webhook's. |
| **User name** | `send_user` | WebDAV only: `anonymous` for a file drop, the account's name otherwise. |
| **What the table calls it** | `send_name` | Up to 60 characters of plain text, such as "the Sales team's Nextcloud folder": the words the card shows. |

The secret goes in the services' key file the room has (`/etc/croom/notes-credentials.json`), as a fourth field beside
`mail_password`: `send_secret`, the folder's password (a file drop's password or the account's app password) or the webhook's
`whsec_...` secret. Saved by the root helper as the other keys are (`src/croom/settings/credentials.py`, kind `notes`;
`src/croom/admin/jobs.py` `_place`: written beside the target with mode 600 and the room's user as owner before a byte goes in, then renamed into place), typed, uploaded or from a
USB stick; never in `config.yaml`, never logged, never sent back to a page, which is told only that it is saved and since when. One file
rather than a new kind: one upload slot for Meeting notes, as the mail's password was added (phase 4), and its field name is no other
file's, so `what_it_is` stays unambiguous (the lesson of the CalDAV and MQTT `{"password"}` files does not arise). `FIELDS` in
`src/croom/notes/keys.py` gains `send_secret`, so that every path that reads or writes the file knows the field: `what_it_is` in
`settings/credentials.py`, `problem_with`, `typed`, `summary` and `read` in `notes/keys.py`, and `save_typed_notes` in `settings/credentials.py`
(Type the keys); upload and USB stick go through the same check.

- A webhook needs a secret: with none, Take notes says so, as for a service that needs a key. **The signature is the webhook's key,
  not its address**: the address is in `config.yaml` (mode 640, its five earlier versions kept beside it, shown in Settings), so Settings' help asks for
  an address with no token in its path or query (receivers such as n8n and Node-RED often put one there: the receiver should check the
  signature instead). A destination whose address is its key (Mattermost, later) keeps that address in the key file.
- A WebDAV folder needs a secret too, so a file
  drop must be made with a password (Nextcloud lets one be made without, by the administrator's sharing policy); Settings' help says
  why: without a password the address alone is the key, and the address is in `config.yaml`, which the room's user and Settings read.
- **The address is placed by the rule the services follow** (`croom.notes.network`): on this network or outside it, by its text or by
  every address its name resolves to; outside, it must be `https://` and is refused until **Allow services outside this network** is
  on. Settings refuses it when it saves; the room judges it again before each try.
- `http://` is allowed on this network only, and the card then says the notes cross the network in the clear. The certificate of an
  `https://` address is checked against the room computer's trusted authorities, on this network as well: no way to skip it.
- **The room connects to the address it judged**, not to a second lookup of the name (the mail does so through `smtplib`; here an
  aiohttp connector given a resolver that answers the judged address), with the certificate still checked against the name. No
  redirect is followed and no proxy is taken from the environment, as the providers do.
- **Check**: **Send a test** (a name in `settings/checks.py` `NAMES`, behind the PIN) sends a short file "Croom test, <room>, <date and
  time>.md" or a webhook of `type` `meeting_notes.test` with no notes, and says what came back, in the room's words. The help says a
  test file stays in the folder (a file drop cannot remove it).

### 4.2 Named at the table before anyone starts

- With `send_kind` set and the address placed and allowed, the ready card has a second tick under the mail's, **off each time the card
  opens** (decision 5 of the AI spec: a person chooses for each meeting): "Also send the notes to {name} ({host}, on this network)" or
  "(…, outside this network)". Under it: "A copy there is kept by {host}, and the room cannot delete it." With `http://`, also "The
  notes then cross this network in the clear."
- `{name}` is the administrator's words; `{host}` and "on this network" are the room's, so a misleading name still shows where the notes
  go. The name and the host are no one's personal data: every screen that shows the card shows them (unlike the organizer's address).
- Any meeting may be sent, booked or not: a destination needs no organizer.
- While notes are taken and written: "The notes will also be sent to {name}." After: sending, sent, or could not be sent and why, on the
  card and on the notes page, as for the mail (`_mailed`, kept by the file's name until the notes' hours are over).
- With mail and a destination both offered, the card has two ticks. **Every screen of the room page must fit 1280 by 800**: the page
  tests measure the ready card with both ticks in every room screen language, as the languages spec asks (German and French run a third
  longer than English).
- `POST /api/notes/start` takes `{"mail": bool, "send": bool}`; a `send` that is not offered is refused before anything is recorded, as
  `mail` is (`send_off`, `send_no_secret`, `send_outside`, `send_clear`, `send_not_found`).

### 4.3 What is sent

The same content the room keeps (`content` in `RoomNotes._write`): the notes, the stretches with no speech, the words only when **Keep the
words with the notes** is on, the line "Written by a language model from this room's recording. Check it against what you remember.",
and the day and hour the room deletes its own copy, in the room's language from the room screens' catalogs. **Never the notes link**
(the key to the room's copy), never the organizer's address, never the booking's title, never the call's address, never sound.

- **WebDAV:** one Markdown file, UTF-8, `Content-Type: text/markdown; charset=utf-8`, named "YYYY-MM-DD HH-MM <room>.md" (the room's
  name with `/`, `\` and control characters taken out, 80 characters at most). The room makes no folder: a folder that does not exist
  (404, or 409 by RFC 4918) is a refusal that says to make it.
- **Webhook:** `POST` of `{"type": "meeting_notes.written", "timestamp": "<ISO 8601>", "data": {"room", "language", "written_at",
  "room_copy_deleted_at", "notes", "silent": [...], "words": [...] or absent, "caution"}}`, signed as section 2 says, with a `webhook-id`
  of `msg_` and 128 random bits made once per meeting. With the words kept the body is larger than the 20 KB the specification
  recommends (an hour's meeting is about 9,000 words, the length Check's long text stands for); a receiver that refuses its size
  (413) ends the tries, and the reference says to turn the words off or raise the receiver's limit.
- A cap of 1 MiB for either. Three hours at that rate is about 27,000 words, which should fit under it; a test sends a three-hour
  transcript to hold it. A body over the cap is not sent, and the card says why.

### 4.4 Failures and tries

As the mail's (`WAITS_S` 30, 90 and 180 seconds: four tries, about five minutes), in a task of its own after the room's copy is saved,
the place judged again before each try. Each request is given 30 seconds.

| Answer | What the room does |
|---|---|
| Cannot connect, connection dropped, timeout, 408, 429, 500, 502, 503, 504 | Tries again (a `Retry-After` longer than the next wait is waited for, up to 5 minutes; past the last wait, the tries end). |
| 401, 403 | Ends: "{host} refused the room's password or secret". (A file drop also answers 401 to a write without `X-Requested-With`; the room always sends it, so a 401 there is the password.) |
| WebDAV 404 or 409 on the PUT | Ends: "The folder does not exist on {host}: make it, or check the address". |
| WebDAV 412 (`If-None-Match: *`, account folders) | At the first try, the name is taken: the room tries "… (2).md" up to "… (9).md". After a try with no answer, the file is taken to be the room's own from that try (the name holds the room and the minute): counted as sent, and the journal says so. |
| 507, 413 | Ends: no room, or too large, in words. |
| 410 (webhook) | Ends: "{host} says this webhook is gone". |
| A redirect, any other answer | Ends: "{host} answered in a way the room does not send to". |
| The place refused (outside while not allowed, `http://` outside, not found) | Ends at once, except "not found", which is tried again as the mail's relay is. |

A file drop keeps both files when a try's answer was lost and the next try lands (section 2); the reference says so. A stop of the room
software during the tries gives them up: the room keeps no notes in the clear to send later. The failure is said in the room's words,
never in what the server answered (which may repeat an address or a token).

### 4.5 What the journal learns

That notes were sent or not to the destination's kind and host, and why, by code. Never the address's path or query (a file drop's
token, a webhook's key), never the secret, never a word of the notes. The start line gains "; the notes will also be sent to <host>".

### 4.6 No sound leaves the room

Two guarantees, each held by a test. The sending code is given the `content` dictionary the store saves, which has no sound in it, and
is started only after the store has saved it and the recording folder has been emptied. Today the mail's task is created before
`empty(folder)`, which is harmless because the mail holds only text composed before the task exists and the takes and pieces are already
deleted; the sending starts after `empty` so that the test can assert an empty folder, and the test keeps that order.
And the stand-ins of section 6 record every byte they receive: a test with a recording
(`room-recording.wav`) asserts that no body begins with `RIFF` or holds the recording's bytes, and that the recording folder is empty by
the time the stand-in's request arrives.

## 5. What changes in the documents when it is built (phase 2, not with this spec)

`docs/reference.md`: a part "The notes sent to your own tools" beside "The notes by mail to the organizer", the rows of "What you set
up", the key file's fourth field in "The services' keys", the Settings table "The pages", the verification table "What is verified, and
what is not", and "What was verified of the services". README "Privacy and security, plainly" ("Keys stay on the device", and the
destination named). The privacy page (`privacy` in `site/lib/locales/<lang>/site.ts`, 11 languages, needles in
`site/lib/site-copy.test.ts`): "What a room talks to" gains "The folder or webhook you name for meeting notes, only when a person at
the table ticks it", and the keys sentence its secret; the paragraph on what is kept says that the copy there is the organization's and
not deleted by the room. `site/lib/sovereignty/<lang>.ts` "The keys". `SECURITY.md`: the key, and that an outside destination is
reached only with verified TLS. The TV Pi manual (`docs/guides/confluence/92-tv-pi-manual.md`, its HTML and PDF): the config keys, the
key file's field, the outbound host. The room screens' 11 catalogs (the tick, the lines, the reasons, the file's own lines). AGENTS.md
rule 5, which names where the notes go. The AI spec's decision 2 row (`2026-11-30-ai-in-the-room-design.md`, section 2) gains the
destination, as phase 4 added the mail to it. The reference's "Meeting notes" summary, which names the mail as the one other place the
notes may go, names the destination too. README's "Your meetings stay between the room and the meeting platform" names it among what a
room talks to, only when ticked. The roadmap item is the lead's to move.

## 6. How it will be verified

**In the unit tests (CI):**

- A stand-in WebDAV server and a stand-in webhook receiver (aiohttp, as `tests/unit/notes/stand_in.py`), with a certificate the tests
  make, that answer as section 2 found Nextcloud answering (201, 412, 404, 401, 507, a file drop's renaming), refuse with 401 a write to a
  file drop that lacks `X-Requested-With: XMLHttpRequest` (as the manual says Nextcloud does), and misbehave on request
  (timeout, dropped connection, 429 with `Retry-After`, 503, a redirect to another host, 410, 413).
- The signature held to a value made by Standard Webhooks' own reference library (Python package `standardwebhooks`), run once in a
  throwaway `python:3.12-slim` container; the package is not added to the room or its tests.
- The rule: an outside address refused while the switch is off, `http://` outside refused, the judged address the one connected to (a
  resolver that answers differently the second time), no redirect followed, no proxy from the environment.
- The key: never in a log, a page, an API answer or `config.yaml`; the root helper's real job on a temporary folder.
- Section 4.6's two tests; the link, the organizer's address and the booking's title in no body.
- The card with both ticks and the notes page in Chromium at 1280 by 800 (and 390 by 844 for the notes page), and the Settings group.

**Against real servers in containers, by hand, as Jitsi Meet was** (`experiments/notes-destinations/`, not in CI):

- **Nextcloud** (`nextcloud:apache`, SQLite, an account made with `occ user:add`, its app password with `occ user:auth-tokens:add`, a
  file drop made through the sharing API), behind a TLS proxy whose authority the test's trust store holds: the room's own sending code
  for every answer of section 4.4 that a real server can be made to give, and the file as Nextcloud shows it.
- **A webhook receiver** using the reference library's verification, in a container: the room's signed requests accepted, a changed
  byte refused, the same id across tries.
- The file drop run is made twice: with Nextcloud's outgoing server-to-server sharing on and off, and the room's header sent.
- **Nextcloud in CI is the lead's call**, not the owner's: a CI job if it runs within the existing jobs' time budget (the image is about
  2 GB and its install took about a minute here), otherwise by hand, with the run recorded in the reference as the Jitsi Meet run is.

**Never, and said so:** a real organization's Nextcloud, any receiver in production, a real room, a Raspberry Pi. Every document says
"tested against stand-ins, and against Nextcloud in a container" and no more.

## 7. Phases

| | What | Verified |
|---|---|---|
| 1 | This spec. | Read by the quality keeper. The Nextcloud answers of section 2 tried by hand in a container. |
| 2 | WebDAV and the webhook: settings, key field, Check, the tick, the sending and its tries, the notes page, the documents of section 5. One PR. | Section 6. |
| Later | One kind at a time from section 3, point 5, each with its own spec addendum, stand-in and container run. | |

## 8. Decided by the owner on 2026-12-08

**The recommendation in each of the four.** The questions below are kept as they were put to the owner, so that the reasons stay
beside the choices.

| | Decided |
|---|---|
| 1 | A WebDAV folder (Nextcloud) and a webhook signed by Standard Webhooks are the first two kinds; no chat destination among them. |
| 2 | The words follow **Keep the words with the notes**, as the mail does. |
| 3 | The file is named by the room and the time only, never by the booking's title. |
| 4 | The reference recommends a file drop with a password; an account's folder stays possible. |

### The questions as they were put

1. **The first two kinds.** A WebDAV folder (Nextcloud) and a signed webhook, as proposed; or a chat destination (Matrix or Mattermost)
   among the first, accepting that every member of the channel reads the notes and, for Matrix, that the room posts only into rooms
   without end-to-end encryption until a Megolm library is added as a dependency. **Recommended: WebDAV and the webhook**, because
   they need no new dependency and leave who reads the notes to the folder's or the receiver's own permissions.
2. **The words.** Sent beside the notes when **Keep the words with the notes** is on (as the mail does), or the notes alone to a
   destination, whatever that setting says, since the copy there outlives the room's 24 hours. **Recommended: follow Keep the words
   with the notes, as the mail does**, because notes written by a model can be wrong and the words are the only thing to check them
   against once the sound is gone (decision 3's reason), and a lasting copy needs that check most; an organization that wants the notes
   alone already has the setting.
3. **What names the file or document.** Proposed: the room and the time only. The booking's title would make the folder easier to read,
   and puts a meeting's subject into a file name that every reader of the folder and the server's logs see. **Recommended: the room
   and the time only**, because a booking's title can be confidential and a file name travels further than a file's content.
4. **A file drop as the recommended setup.** The reference would recommend a file drop with a password over an account's app password,
   because the room can then read nothing back; an account's folder stays possible. **Recommended: the file drop**, because whoever
   copies the room's card can then add files to the folder and read none of it.

Whether Nextcloud runs in CI is not for the owner: section 6 makes it the lead's call.

## 9. Sources (read 2026-12-08)

- Nextcloud developer manual, WebDAV basics: `docs.nextcloud.com/server/latest/developer_manual/client_apis/WebDAV/basic.html`
- Nextcloud administration manual, user commands (`user:add`, `user:auth-tokens:add`): `docs.nextcloud.com/server/latest/admin_manual/occ_users.html`
- Nextcloud user manual, device-specific passwords: `docs.nextcloud.com/server/latest/user_manual/en/session_management.html`
- Nextcloud's community Docker image: `github.com/nextcloud/docker`
- RFC 4918, HTTP Extensions for WebDAV, sections 9.3.1, 9.7.1, 11.5: `www.rfc-editor.org/rfc/rfc4918.html`
- Standard Webhooks 1.0.0: `github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md`
- Matrix client-server API v1.19: `spec.matrix.org/latest/client-server-api/`; its modules `instant_messaging.md` and
  `end_to_end_encryption.md`, and the `m.room.message$m.notice` and `m.room.encryption` schemas, in `github.com/matrix-org/matrix-spec`
- Mattermost incoming webhooks: `docs.mattermost.com/developers/integrate/webhooks/incoming`
- Outline API: `www.getoutline.com/developers`; OpenAPI: `github.com/outline/openapi` (`spec3.yml`, `/documents.create`)
- BookStack API: `demo.bookstackapp.com/api/docs`
- La Suite Docs: `github.com/suitenumerique/docs` (README; `src/backend/core/api/viewsets.py`, `serializers.py`,
  `src/backend/core/authentication/__init__.py`, at commit `0664ab3`)
