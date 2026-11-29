# Getting a Zoom Meeting SDK app through Zoom's review

Croom joins Zoom meetings through Zoom's Meeting SDK. Meetings on your own Zoom
account need nothing more than the SDK app's keys. Meetings hosted by **another**
account need your SDK app approved by Zoom's review, even though the app stays
unlisted and only your own rooms use it. The guide
[Connect Croom rooms to Zoom](../../docs/guides/croom-zoom.pdf) walks through the
whole setup; this folder is the paperwork for the review.

Every organization that runs Croom files its **own** app: Zoom approves an app
for the account that owns it, so there is no shared Croom app to reuse. What is
here is a complete, worked submission to copy and fill in. It was written for
the first organization that submitted Croom to Zoom's review, and the company in
it has been replaced by "Example Company" and `example.com`. Joining a meeting
hosted by another account is not yet verified against a live outside-hosted
meeting: the first one a room joins after the approval is the proof.

| File | What it is |
|---|---|
| `listing.md` | The text for every field of the Marketplace listing, in the order Zoom asks for it, with the answers to the security questions. |
| `test-plan.md` | The plan a Zoom reviewer follows to see the integration work. |
| `review-response.md` | Answers to the points Zoom raised when it first sent the submission back, and a checklist for whoever files it. |
| `docs/` | Three pages Zoom requires on a domain you own and have verified: the documentation, a privacy policy and terms of use. The policy and the terms are **drafts with `[TO CONFIRM]` gaps**: have them reviewed before you publish them. |
| `render_assets.py`, `render_gallery.py`, `render_diagram.py` | Draw the icon, the cover, the gallery screenshots and the architecture diagram the listing needs, from the room's real pages. |
| `*.png`, `architecture.pdf` | What those scripts drew. |

Before you submit, replace throughout: the company name ("Example Company"),
`example.com` and its addresses, the app names if you choose others, and every
`[TO CONFIRM]`. Where the room computer is a PC, say so in place of "Raspberry Pi".

What Zoom's review asked for, in short:

- A domain you own, verified in the Marketplace, hosting the documentation,
  privacy and terms pages. A link to a GitHub page was refused.
- "Request to publish" unlocks the listing form; choose the audience
  "External Zoom users", then set the app **Unlisted**.
- The EU Digital Services Act trader fields can be waived for an app nobody is
  offered: `listing.md` has the email to send.
- A demo video or a live session of a room joining a meeting.
