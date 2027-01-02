# AGENTS.md — shingai-site

Guidance for agents working on [shingai.xyz](https://shingai.xyz) (`github.com/rsthornton/shingai-site`). Read [`README.md`](./README.md) alongside this file before making edits.

## Architecture invariants

- **Static site, zero runtime backend:** Built with Astro 5 into `dist/` and deployed to GitHub Pages (`public/CNAME` -> `shingai.xyz`). Do not introduce a server runtime, database, UI framework, or client-side JavaScript bundles.
- **Zero production JS:** Production pages emit zero `<script>` tags. Interactive UI must stay pure HTML + CSS (e.g., radio-input filter tabs on `/projects` and `/writing`, SVG `<a>` links + CSS `:has()` hover coupling in `src/art/MobusNav.astro`). Dev-only scripts live strictly behind `import.meta.env.DEV` in `src/lab/`.
- **Single source of truth for data:**
  - `src/data/site.ts` owns site-wide copy, external `urls`, `updated`, and `look`.
  - `src/data/projects.ts` owns screenshot-backed projects.
  - `src/data/talks.ts` owns talks.
  - `src/data/areas.ts` owns the four research themes (`theory`, `mind`, `society`, `technology`) and resolves project/talk references against `projects.ts` and `talks.ts` via `projectRef()` / `talkRef()`. Never duplicate project titles, URLs, or blurbs across pages.
  - `src/data/writing.ts` merges local markdown essays (`src/content/archive/`) with the build-time blyg RSS feed (`blyg.shingai.xyz/feed.xml`, 8s timeout, fail-open).

## Copy and design constraints

- **Shingai's own words:** Do not rewrite copy marked as Shingai's words (`studying`, `aim` in `src/data/site.ts`; `gap` strings in `src/data/projects.ts`; research questions in `src/data/areas.ts`) without his explicit direction.
- **Visual tokens:** Use tokens in `src/styles/global.css` and `src/art/art.css` only. Light mode only, no shadows, no beige, `8px` outer corners / `4px` inner corners, `Source Serif 4` headings, `IBM Plex Sans` body, `IBM Plex Mono` small metadata.
- **Accessibility & motion:** Preserve skip link, single `<main>`, `aria-current`, visible `:focus-visible`, `>= 44px` interactive touch targets, and `@media (prefers-reduced-motion: reduce)` handling.
- **Release stamp:** Bump `updated` (`YYYY-MM-DD`) in `src/data/site.ts` when shipping visible site changes.

## Verification before committing or shipping

Run the full CI gate locally:

```bash
npm run verify
```

`npm run verify` runs `prettier --check .`, `astro check`, `astro build`, and `node scripts/check-links.mjs` in CI's exact order.

For layout, diagram, or CSS changes, also inspect built pages in `npm run preview` across narrow mobile (`320x568`, `375x812`) and desktop (`1280x800`) viewports for zero horizontal overflow, label/node collisions, and interactive filter/link behavior. Confirm production `dist/` HTML has zero `<script>` tags and no dev toolbar leakage.

## Git and deployment

- This is a **public** repository (`rsthornton/shingai-site`). Pushing to `main` triggers `.github/workflows/deploy.yml` and publishes directly to `https://shingai.xyz`.
- Never push to `main` or deploy publicly without Shingai's explicit go in the session.
- Never commit ignored local files (`*.ghost.*.json`, `reinsert_images.py`, `.env*`, `dist/`, `.astro/`, `node_modules/`).
- Do not modify `.github/workflows/deploy.yml` or `public/CNAME` unless asked.
