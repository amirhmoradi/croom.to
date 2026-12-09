# The croom.to website

This folder is the website at [croom.to](https://croom.to): what Croom is, how to set up a room, what hardware it
needs, and how it compares with other room systems. It is a static site in eleven languages. It sets no cookies,
has no analytics, and loads nothing from other sites.

It is built on the site shell of [Cachety](https://cachety.com): Next.js 16 (App Router, static export), React 19,
TypeScript, Tailwind CSS 4, and Bun.

## Commands

You need [Bun](https://bun.sh) 1.4 and Node.js 24.

```sh
cd site
bun install
bun run dev        # the site on http://localhost:3000, rebuilt as you edit
bun test           # unit tests, and the checks on the export if out/ exists
bun run build      # the static site, in out/
bun run preview    # out/ on http://127.0.0.1:4180, served as a static host does
bun run test:e2e   # the browser tests (needs a Chromium, see below)
```

`bun run build` runs three scripts after Next: `scripts/seo.ts` (structured data, `sitemap.xml`, `llms.txt`),
`scripts/redirects.ts` (the previous site's addresses) and `scripts/gen-headers.mjs` (the language of each page, the
security policy, and a copy of each page as `<name>/index.html`).

The browser tests and the picture scripts use `playwright-core`. Point them at a Chromium with `CHROMIUM_EXE`, or
install one with `bunx playwright-core install chromium`.

```sh
CHROMIUM_EXE=/path/to/chrome bun run test:e2e
CHROMIUM_EXE=/path/to/chrome bun run og           # the share images, public/og/<lang>.png and sovereignty-<lang>.png
CHROMIUM_EXE=/path/to/chrome bun run images       # four screenshots and the icons, from the repository's own files
../.venv/bin/python scripts/first_run_screens.py  # the two screenshots of a room's first run, from the room's own pages
CHROMIUM_EXE=/path/to/chrome bun run screenshot /tmp/shots   # full-page pictures of the built site
```

## Where things are

| Folder | What is in it |
|---|---|
| `app/` | The pages. `app/page.tsx` is the English home page at `/`; everything else is under `app/[lang]/`. |
| `components/` | The navigation, the footer, the home page, the device frames, the contact form, and the pictures that stand in for text (below). |
| `lib/locales/<lang>/` | Every word of the site: `site.ts` (the pages) and `meta.ts` (titles and descriptions). |
| `lib/works.ts`, `lib/tv-brands.ts`, `lib/compare/marks.ts` | Facts that are the same in every language: what works today, what each TV brand does, the marks of the comparison tables. |
| `lib/roadmap/<lang>.ts` | The roadmap page's text. |
| `lib/guides/`, `lib/compare/` | The guides and the comparisons, one file per language. |
| `scripts/` | What runs after the build, and the tools that draw pictures. |
| `public/` | Files copied as they are: icons, share images, screenshots, `CNAME`, `_headers`. |

## Widths

Three layout widths, set once in `app/globals.css`, all centered on the same line (inside them, a lead, a caption or a picture
may be narrower: `max-w-2xl` for a lead, the device frames' own sizes):

| Class | Width | For |
|---|---|---|
| `max-w-page` | 1280 px | The frame of every page: header, footer, the home page's bands. |
| `max-w-wide` | 1024 px | Tables, card grids, the calculator, the home page's sections. |
| `max-w-reading` | 768 px | Running text: about 75 characters of Lexend at 18 px, the upper end of a comfortable line. |

A reading page (hardware, cost, sovereignty, a comparison…) keeps its text in the reading column. A table or a card grid in it
takes the class `breakout`: it widens to 1024 px when the screen has room, centered on the column, so it lines up with the home
page's sections, and stays as wide as the column on a phone. Put `breakout` only on a block whose parent spans the whole column,
and never on a box that holds running text or on a two-column table, whose lines would grow too long or whose columns would
drift apart. It measures from the container `ContentPage` puts around the column, so a desktop scrollbar does not eat the gutter.

## Pictures in place of text

The site shows what it can instead of describing it. Each of these is a component with no text of its own: the
words come from the locale files, so each is translated with the rest, and each mirrors in Arabic and Persian.

| Component | What it shows | Where |
|---|---|---|
| `QuickStart.tsx` | One room in three steps: the command, the TV's first-run screen, the room page on a phone. | Home |
| `RoomDiagram.tsx` | What a room is made of: the room computer, what is plugged into it, what reaches it over the network. | Home |
| `CompatGrid.tsx` | What works today: meetings, calendars, room computers and TVs, each with a mark. | Home |
| `TvGrid.tsx` | The six kinds of TV and what the table can do with each. | Hardware, the TV guide |
| `Needs.tsx` | What one room needs, and what several rooms add. | Hardware |
| `Mark.tsx` | The marks themselves: works, partly, stand-in only, not yet, yes, no. Each has its own shape and its word, so none relies on color. | All of the above, and the comparison tables |

A mark is a claim. `lib/works.ts`, `lib/tv-brands.ts` and `lib/compare/marks.ts` hold them, and the repository's
`docs/reference.md` and `README.md` are what they must agree with: change a mark when the reference changes, and
never mark as working what the reference says was only tested against a stand-in.

The screenshots in `public/screens` are the product's own pages. `bun run images` makes four of them from the
pictures in `deploy/zoom-marketplace`. `scripts/first_run_screens.py` makes the other two (the TV of a new room, and
**Get started** on a phone) by running the room's pages with the stand-in services their own tests use. It needs
the repository's Python environment and its Chromium, and it makes no real device or privileged call.

## Translating

English is the source. Each of the other ten languages has three files to translate:
`lib/locales/<lang>/site.ts`, `lib/locales/<lang>/meta.ts` and `lib/roadmap/<lang>.ts`. A file that is still a copy of
the English text says so on its first line (`// TODO(translate): <lang>`); remove that line when the file is
translated. Keep the keys, the order and the number of items as they are: `bun test` compares every language with
English.

Guides and comparisons are separate. A language shows the English ones until `lib/guides/<lang>.ts` and
`lib/compare/<lang>.ts` exist and are named in `lib/guides/index.ts` and `lib/compare/index.ts`.

After the home page's title or pills are translated, run `bun run og home` again so that the share images match; after the
sovereignty page's title or `sharePoints` change, `bun run og sovereignty`.

## How it is deployed

GitHub Pages serves croom.to from the `docs/` folder of the `main` branch. That folder also holds the project's own
documentation, so the site is published into it file by file:

1. `bun run build` writes the static site to `site/out/`.
2. `bun run publish:docs` (`scripts/publish.ts`) copies it into `docs/`. It keeps the list of the files it put there
   in `docs/.site-files`, removes exactly those before copying the new export, and refuses to overwrite a file that
   is not its own. `docs/guides/`, `docs/reference.md`, `docs/superpowers/` and the rest are never touched.
3. The files in `docs/` are committed. Pages serves them as they are (`docs/.nojekyll` switches Jekyll off).

The workflow `.github/workflows/site.yml` does all of this on every push to `main` that touches `site/`: it installs,
audits the dependencies, runs the tests, builds, runs the browser tests, and then commits the tested export into
`docs/` as `github-actions[bot]`. So a change to the site needs only its source committed; the published copy
follows by itself a few minutes later. To publish by hand, run steps 1 and 2 and commit `docs/`.

The build is reproducible: the id Next gives a build is the hash of this folder's committed content
(`next.config.mjs`), so building the same commit twice gives the same files, and a publication that changes nothing
commits nothing. Build from a clean checkout: the id only follows what is committed.

The previous site's addresses keep working: the export answers `/features/`, `/why-croom/`, `/pricing/`,
`/hardware/`, `/contact/`, `/docs/` and `/viewer.html` with a small page that sends the visitor to the new place.

GitHub Pages cannot send HTTP headers of our choosing. The security policy is therefore written into every page as
a `<meta>` tag, with the hash of each inline script. The export also carries a `_headers` file with the same policy
and the usual security headers, for a host that reads it, such as Cloudflare Pages.

### The tidier way, when someone has a minute

Committing the export keeps deployment working with the repository's settings as they are, at the price of built
files in the history. The alternative needs one change only the repository's owner can make: Settings, then Pages,
then under "Build and deployment" set **Source** to **GitHub Actions**. After that, the `publish` job in `site.yml`
can upload `site/out` with `actions/upload-pages-artifact` and `actions/deploy-pages` instead of committing it, and
the published copy can be deleted from `docs/` (every file listed in `docs/.site-files`, and that list).

## License

The code in this folder is under the GNU Affero General Public License, version 3 only, because it is a modified
version of Cachety's website: see [LICENSE](LICENSE) and [NOTICE](NOTICE). That license covers `site/` only. Croom
itself, in the rest of the repository, is under the Apache License 2.0.
