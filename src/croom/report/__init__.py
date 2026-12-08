"""
Report a problem from the table (spec 2026-12-08 report a problem): a person at the room's table screen says what is wrong, adds a note
if they want, and the room opens a ticket in the organization's own helpdesk, with the room's state attached. Off by default.

- `keys`: the key file /etc/croom/helpdesk-credentials.json, which the root helper saves from Settings (standard library only).
- `build`: the report, field by field, from the state the room page and Settings already draw from; its subject, body and JSON.
- `limits`: one report every 10 minutes and 12 a day, at most 3 kept for another try, and when each is tried again.
- `send`: the four ways (GLPI's legacy REST API, Zammad's API, mail through a relay, a webhook), and Settings' Check of each.
- `room`: the room's reporter, which the control service asks to send, and whose state goes in /api/status.

A picture or a sound is never part of a report, nor anything said, shown or named in a meeting, nor a line of the room's log.
`keys` and this file use the standard library only: the root helper and the settings schema import them.
"""
