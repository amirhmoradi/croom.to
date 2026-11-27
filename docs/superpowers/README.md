# Design specs and implementation plans

One spec and, for most, one plan per feature of the room software, in the order
they were built. A **spec** holds the why and the contracts: what the feature
is for, what it must and must not do, the routes, the files, the numbers. A
**plan** holds the how, step by step with the code and the tests, written before
the work and followed test-first. `research/` holds what had to be found out
first; `mockups/` holds the door sign's design mockups.

The [reference](../reference.md#implementation-notes) lists every spec and plan
with a line on what it covers, and the decisions worth knowing before changing
things.

## Where these came from

Most of them were written by Ben ([ben-abeo](https://github.com/ben-abeo)) between
September and November 2026, while he ran Croom in his own organization's
conference rooms, and they came to this repository with that work. They are
kept as written, dates included, with three changes so that they read as this
project's documents:

- the name those rooms carried is replaced by **Croom**, in the text and in
  identifiers, so that code in a plan matches the code in the repository;
- that organization's name, domain and addresses are replaced by neutral ones
  ("your organization", "Example Company", `example.com`);
- host names and home folders of its machines are replaced by generic ones.

"Ben" in a spec is the person who asked for the feature and tried it in a room.
A few specs describe choices made for those first rooms that Croom keeps as
defaults or options: the navy and blue theme and the Lexend typeface, the door
sign's photographs of Austin, and the football scores for four schools (off
unless switched on).
