# shingai.xyz

Source for [shingai.xyz](https://shingai.xyz), the personal site of Shingai Thornton. Static site built with Astro 5, plain CSS, no UI framework, and zero client-side JavaScript in production (dev-mode design lab only under `npm run dev`).

## Run it

Node 22 (`.nvmrc`); 20 or newer works.

```bash
npm install
npm run dev       # http://localhost:4321 (includes dev-mode design lab and /lab)
npm run verify    # everything CI checks: format, types, build, internal links
```

| Script | Does |
|---|---|
| `dev` | Local server with reload and dev-mode toolbar |
| `build` | Static site into `dist/` (fetches blyg RSS at build time) |
| `preview` | Serves `dist/` locally |
| `check` | `astro check`: TypeScript and Astro templates |
| `check:links` | Every internal `href` and `src` in `dist/` points at an existing file (run after `build`) |
| `format` / `format:check` | Prettier, with the Astro plugin |
| `verify` | `format:check`, `check`, `build`, `check:links` in CI's order |

## Pages

| Address | Shows | File |
|---|---|---|
| `/` | Interactive Mobus system diagram (`Mind`, `Society` -> `Theory` -> `Technology`), headline, and intro as set by `look` | `src/pages/index.astro` |
| `/theory` | Theory research area: guiding question, projects, writing & talks | `src/pages/theory.astro` |
| `/mind` | Mind research area: guiding question, projects, writing & talks | `src/pages/mind.astro` |
| `/society` | Society research area: guiding question, projects, writing & talks | `src/pages/society.astro` |
| `/technology` | Technology research area: guiding question, projects, writing & talks | `src/pages/technology.astro` |
| `/projects` | Projects with screenshots, zero-JS theme filter tabs (`All · Theory · Mind · Society · Technology`), upcoming items, and talks | `src/pages/projects.astro` |
| `/writing` | Essays and blyg field notes in one list, with zero-JS radio tabs | `src/pages/writing.astro` |
| `/archive/<slug>` | One essay | `src/pages/archive/[slug].astro` |
| `/about` | Bio, photo, CV and contact links | `src/pages/about.astro` |
| `/cv` | The CV | `src/pages/cv.astro` |
| `/talks/ccs-2026` | A talk with its abstract and materials | `src/pages/talks/ccs-2026.astro` |
| `/rss.xml` | RSS 2.0 feed for everything on `/writing` | `src/pages/rss.xml.ts` |
| `/archive` | Redirects to `/writing` | `astro.config.mjs` |
| anything else | Not found | `src/pages/404.astro` |
| `/lab` | The drawing library (dev mode only, never built) | `src/lab/Library.astro` |

## Architecture (front end and build/data layer)

There is no runtime backend or database. Every route is statically pre-rendered at build time into `dist/` and served from GitHub Pages.

- **Data layer (`src/data/`, `src/content/`):** TypeScript modules hold structured site copy, research areas, projects, and talks; `src/content/archive/` holds 32 markdown essays (2019-2023) validated by `src/content/config.ts`.
- **Single source of truth for research areas (`src/data/areas.ts`):** `areas.ts` defines the four themes (`theory`, `mind`, `society`, `technology`), resolves projects against `projects.ts` and talks against `talks.ts` via `projectRef()` / `talkRef()`, and drives `/theory`, `/mind`, `/society`, `/technology`, the homepage `areas` nav, and the filter tabs / theme tags on `/projects`.
- **Build-time external feed (`src/data/writing.ts`):** Fetches field notes from the blyg RSS feed ([blyg.shingai.xyz/feed.xml](https://blyg.shingai.xyz/feed.xml)) with an 8s timeout; if unreachable, the build continues cleanly without them. Both `/writing` and `/rss.xml` read from `writing()`.
- **Front-end interactivity without JS:**
  - The homepage clickable diagram (`src/art/MobusNav.astro`) uses native SVG `<a href="/...">` links, expanded hit targets (`>= 44px` on mobile), and CSS `:has()` flow highlighting.
  - `/projects` and `/writing` filter tabs use radio inputs (`<input type="radio">`) and CSS sibling selectors so filtering works from mouse, touch, and keyboard with zero client-side script.
- **Dev-only design lab (`src/lab/`):** Gated behind `import.meta.env.DEV` and an Astro `dev` route hook in `astro.config.mjs`, so production HTML emits zero `<script>` tags.

## Where things live

```
src/
├── data/
│   ├── site.ts        # name, claim, who, studying, aim, portrait, email, urls, `updated`, and `look`
│   ├── areas.ts       # four research themes (Theory, Mind, Society, Technology) + project/talk resolvers
│   ├── projects.ts    # projects with screenshots, typed, in display order
│   ├── talks.ts       # talks, typed, newest first
│   ├── writing.ts     # builds the writing list: essays + build-time blyg RSS notes (+ talks if asked)
│   └── ccs-2026-abstract.json
├── content/archive/   # 32 essays, 2019-2023, markdown (schema in src/content/config.ts)
├── art/               # drawing library: registry.ts (ids, notes, picks), MobusNav.astro (clickable home diagram),
│                      #   one .astro per lineage, Drawing.astro, geom.ts (arrows, arcs, ground), art.css (color roles)
├── lab/               # dev mode only: LabBar.astro (the toolbar) and Library.astro (/lab)
├── components/
│   ├── AreaPage.astro # shared layout for /theory, /mind, /society, /technology
│   ├── HomeArt.astro  # the first three drawings (one-color), kept in the library
│   └── Icons.astro    # X, GitHub, email, RSS icons
├── layouts/BaseLayout.astro   # head and social tags, header menu, <main>, footer
├── pages/             # one file per address (table above)
└── styles/global.css  # color tokens, header, footer, prose
public/
├── CNAME              # custom domain (shingai.xyz)
├── images/projects/   # project screenshots, 960×600
├── images/icon/       # headshot (photo and pixel)
├── images/archive/    # images inside the essays
└── talks/             # slide PDFs
scripts/
├── check-links.mjs    # internal link and asset check against dist/
└── ghost-import/      # one-off scripts that imported essays from Ghost (not part of the build)
.github/
├── workflows/deploy.yml   # builds, checks links, deploys to GitHub Pages on main push + daily cron
├── workflows/ci.yml       # runs `npm run verify` on PRs and non-main branches
└── dependabot.yml         # monthly dependency updates
```

### How writing works

`/writing` is a hub: it lists writing that lives in different places. Essays are markdown files in this repo. Field notes live on the blyg ([blyg.shingai.xyz](https://blyg.shingai.xyz)) and are read from its RSS feed when the site builds; if the blyg can't be reached, the build carries on without them. The site deploys daily (`17 11 * * *` UTC), so a new blyg entry appears within a day without a commit. The newsletter (Ideas) and the thesis are linked, not listed.

## Editing

| To | Do |
|---|---|
| Change the headline or the who sentence | `claim` and `who` in `src/data/site.ts` (`who` is also the default page description) |
| Change the sentence under the headline | `aim` in `site.ts`, shown by the `diagram`, `areas`, and `instruments` intros |
| Edit a research area (question, projects, writing) | `areas` in `src/data/areas.ts` (drives `/theory`, `/mind`, `/society`, `/technology` and `/projects` filters) |
| Add the theory of change | `theory` in `site.ts`; it shows under the intro on home when not empty |
| Add a project | add an entry in `src/data/projects.ts` (`blurb` shows on home, area pages, and Projects; `gap` only on Projects), add a 960×600 screenshot at `public/images/projects/<img>.jpg`, and reference it via `projectRef('<title>')` in `src/data/areas.ts` |
| Add an upcoming (no-screenshot) project | add an `AreaProject` entry without `href` (with optional `status: 'Coming soon'`) in `src/data/areas.ts`; it appears on its area page and in the upcoming list on `/projects` |
| Change the line under Projects | the `frame` paragraph in `src/pages/projects.astro` |
| Add a talk | add an entry at the top of `src/data/talks.ts` and reference it via `talkRef('<title>')` in `src/data/areas.ts`. For a page of its own, copy `src/pages/talks/ccs-2026.astro` and put slides in `public/talks/` |
| Add an essay | a markdown file in `src/content/archive/` with `title`, `permalink` and `date` |
| Change a link | `urls` in `src/data/site.ts` |
| Change the drawing, colors or intro | `look` in `src/data/site.ts`; try options first in dev mode (below) |
| Edit the interactive homepage diagram | `src/art/MobusNav.astro` (used when `look.intro === 'diagram'`) |
| Add a drawing | an entry in `src/art/registry.ts` and its SVG in the lineage's `.astro` file (320×240 frame, color classes from `art.css`) |
| Mark a pick | `rank: 'favorite'` or `'shortlist'` on its registry entry; the toolbar shows the shortlist by default |
| Mark a release | bump `updated` in `src/data/site.ts` (shown in the footer) |

## Dev mode

`npm run dev` turns on a design lab that production never contains (the build checks `import.meta.env.DEV`).

- **Toolbar** at the bottom of every page, marked *dev*: the drawing (‹ › or the arrow keys, through the shortlist or the whole library), the color palette (navy, frost, teal, plum), the drawing in color or one color, the heading color, and the intro (including `diagram` for the clickable Mobus diagram and `areas` for the text-link area row). Choices are kept in the browser, so every page follows them; *reset* goes back to `look`.
- **Library** at [`/lab`](http://localhost:4321/lab): every drawing, picks first, each with where its idea comes from. Click one to open it on home.
- **Making a choice permanent:** *copy look* puts a `look = { … }` line on the clipboard; paste it over `look` in `src/data/site.ts`. Production renders exactly `look` and only the chosen drawing/intro.

Dev mode is for trying things. Anything kept goes into `look`, the registry or the CSS tokens, and through `npm run verify` like any other change.

## Style rules

Light only. Pale gray-blue page (`--page`), white boxes, one accent and one highlight color (navy unless `look` picks another palette), with Frost and Aurora tokens for color in drawings and labels; every color is a token in `global.css`. Drawings use color roles (matter blue, energy orange, messages green, plus teal/purple for Mind/Technology), not ad hoc colors. Source Serif 4 for headings, IBM Plex Sans for reading, Plex Mono only for small machine bits (dates, kinds, counts). Borders only where a box means something (project screenshots). Corners 8px for boxes, 4px inside them. No shadows, no beige. Motion only where it says something, and never when the reader asks for reduced motion.

## Accessibility

A skip link, one `<main>` per page, `aria-current` on the menu and area switcher, visible focus rings, decorative images and static drawings hidden from screen readers, accessible `<title>`/`<desc>` and `>= 44px` hit targets on the interactive homepage diagram, and keyboard-operable radio tabs on `/projects` and `/writing` without script.

## Deployment

Pushing to `main` builds, checks internal links, and deploys to GitHub Pages (`.github/workflows/deploy.yml`). The same workflow runs daily at `11:17 UTC` to pick up new blyg entries, and supports manual `workflow_dispatch`. The custom domain is in `public/CNAME` (`shingai.xyz`). Pull requests and non-main pushes run `npm run verify` (`.github/workflows/ci.yml`). Dependabot opens monthly update pull requests. Ghost exports (`*.ghost.*.json`) are ignored and never committed.

## Agent guidance

Contributors and coding agents working in this repo should read [`AGENTS.md`](./AGENTS.md) before making changes.

## History

Earlier directions are in git, not side by side in `main`: the IM window and the Writing dropdown are in the history before the restructure commit (`git log -- src/components/Im.astro`), and the design explorations that led here were the `explore/*` branches. The drawing library replaced the one-off toggles those branches used.

## License

The code is MIT. The content (essays, images, slides, the talk abstract) is © Shingai Thornton, all rights reserved. Details and the exact paths in [`LICENSE.md`](./LICENSE.md).

## Contributing

It's Shingai's personal site, so changes come from him, but issues are welcome: a broken link, a typo, something unreadable on your screen.
