# Thanks and acknowledgements

**Thank you, Ben.** Most of what a Croom room does today was built by Ben ([ben-abeo](https://github.com/ben-abeo)) in
his fork, [ben-abeo/croom.to](https://github.com/ben-abeo/croom.to), while he ran Croom in real conference rooms:
close to five hundred commits in two months, each feature designed in a spec, built test-first, and tried in a room
before the next one began. This project had the idea and a prototype that did not start. His fork made it start, and
then made it something people can walk into a room and use.

What came to Croom from that fork:

- the room page for the table screen, with the meeting's controls, its own on-screen keyboard and room booking;
- the door sign, and the Android app that turns a wall panel into one, light bar and camera included;
- joining Zoom through the Meeting SDK and Google Meet as a signed-in room, in place of a disguised browser;
- TV control for LG and Samsung sets, the remote, the touchpad and the screensaver;
- camera framing, speaker and microphone control;
- **Settings** on the table screen, the root helper, software updates that roll back, and Wi-Fi changes that undo
  themselves;
- the dashboard's production setup on a Raspberry Pi;
- ten guides and manuals, the reference, more than five thousand tests, and a design spec for every feature in
  [docs/superpowers](docs/superpowers).

His history is kept in this repository commit by commit, under his name. The fork ran under the name his organization
gave its rooms; here the product is called Croom again, and nothing else of his work was changed in the merge.

Croom also stands on:

- **[PiMeet](https://github.com/pmansour/pimeet)** by Peter Mansour, which first showed that a Raspberry Pi could be
  a meeting-room appliance, and from which this project grew;
- **John MacFadyen** ([johnmacfadyen](https://github.com/johnmacfadyen)), whose fork read a Microsoft 365 room mailbox
  through Microsoft Graph and tried Teams in a real room. Croom's
  [Microsoft 365 calendar](docs/reference.md#read-a-microsoft-365-room-calendar) follows his design, built again on
  today's code, and what he found on Teams' pre-join screen is kept as
  [research](docs/superpowers/research/2026-11-29-teams-join-findings.md);
- **Raphaël Tiphonet** ([Raphitpt](https://github.com/Raphitpt)), whose fork first controlled a Fire TV over ADB and
  woke the TV before a meeting; Croom's Fire TV support follows his commands for power and for choosing an input;
- the projects whose reading of real TVs the TV adapters are built from:
  [samsung-tv-ws-api](https://github.com/xchwarze/samsung-tv-ws-api), [pybravia](https://github.com/Drafteed/pybravia),
  [python-rokuecp](https://github.com/ctalkington/python-rokuecp), [adb-shell](https://github.com/JeffLIrion/adb_shell)
  and [python-androidtv](https://github.com/JeffLIrion/python-androidtv), and the libraries that speak to an LG and to a
  Google TV, [aiowebostv](https://github.com/home-assistant-libs/aiowebostv) and
  [androidtvremote2](https://github.com/tronikos/androidtvremote2);
- **[Inflection-Space-Systems/croom.to](https://github.com/Inflection-Space-Systems/croom.to)** by Matt Hanley, the
  fork where the way a room proves itself to the dashboard was designed: a key of its own for every room, enrollment
  tokens that work once and are kept only as hashes, and commands that wait for the room's answer. It is rebuilt here
  on today's code;
- everyone who has opened an issue, sent a fix or tried Croom on hardware we do not have;
- [Lucide](https://lucide.dev) for the icons (ISC license), [Lexend](https://www.lexend.com) for the typeface (SIL
  Open Font License), and the photographers credited in
  [CREDITS.md](src/croom/control/static/backgrounds/CREDITS.md) for the door sign's backgrounds;
- [Silero VAD](https://github.com/snakers4/silero-vad) (MIT License), the model that tells speech from silence before
  meeting notes are sent ([CREDITS.md](src/croom/notes/models/CREDITS.md));
- [Cachety](https://github.com/cachety/cachety), whose website this project's website is built from.
