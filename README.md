# Tobé Madu

[Live site](https://tcmadt.github.io/tobemadu/) · [Ordered backlog](https://github.com/tcmadt/tobemadu/issues/5) · [Launch PR](https://github.com/tcmadt/tobemadu/pull/4)

An Astro site for healthcare analytics, AI, digital assets and personal essays. Start with the first open issue on the roadmap. Reference the issue from its pull request and verify the deployed result.

## Local development

Use Node 22 or later. Install the locked dependencies with `npm ci`. To start a background server use `npm run dev -- --background`. Manage it with `npm run dev -- status`, `npm run dev -- logs` and `npm run dev -- stop`.

```sh
npm test
npm run build
SITE_URL=https://tcmadt.github.io BASE_PATH=/tobemadu npm run build
npm run preview
```

The production build writes to `dist/`. Its postbuild step runs the treatment tests and checks generated pages, links, assets and anchors. CI builds from the domain root. A push to main also builds with the project prefix and deploys to GitHub Pages.

## Publishing

Add a Markdown file in `src/content/writing/`. Keep its filename stable because it becomes the URL of a local article.

```yaml
---
title: Essay title
description: One sentence for the archive and link preview.
date: 2026-12-22
kind: essay
topic: AI & Healthcare
---
```

- Choose `essay`, `note` or `research`. Topics are `AI & Healthcare`, `Markets` and `Personal Essays`.
- For an off-site piece, add `externalUrl` and leave the body empty. It will link directly from the archive.
- Give a piece a unique positive `featuredOrder` to select it for the homepage. The first three ranked pieces appear. An unranked piece stays in the archive.
- Maintain the bibliography in `src/lib/publications.ts`, project descriptions in `src/pages/index.astro` and shared links in `src/lib/site.ts`. Use `withBase` for site links and assets.
- `public/tobe-madu.jpg` is the optimized site portrait. The source photograph is not stored here. To regenerate the social card, use `scripts/generate-brand-assets.py` with Pillow and the fonts listed in the script.

## Treatment history example

The [interactive example](https://tcmadt.github.io/tobemadu/projects/treatment-history/) uses 18 fictional notes. The notes, fixed AI-assisted annotations and three counting rules live in `src/lib/treatments.mjs`. The page makes no inference calls and accepts no patient data. Tests cover the arithmetic and quotation spans. They do not estimate clinical accuracy.

## Deployment

For a domain-root deployment, set `SITE_URL` to the public origin and leave `BASE_PATH` unset. For GitHub Pages use the values in `.github/workflows/pages.yml`. Confirm the publishing domain and HTTPS before switching the live URL.
