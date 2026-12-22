# Tobe Madu

Personal site for [Tobe Madu](https://github.com/tcmadt). Editorial home base for analytics leadership, selected work, research, and notes.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

The static output is written to `dist/`.

## Adding an essay

1. Create a Markdown file in `src/content/writing/`, for example `src/content/writing/my-essay.md`.
2. Add frontmatter:

```md
---
title: Essay title
description: One-sentence summary for the writing index.
date: 2026-12-22
kind: essay
featured: true
---

Write the essay in Markdown below the frontmatter.
```

3. Internal pieces become pages at `/writing/<filename-without-extension>`.
4. To list an off-site piece instead, add `externalUrl: https://example.com/piece` and leave the body empty.

`kind` can be `essay`, `note`, `research`, or `link`. Set `featured: false` to keep a piece on `/writing` without listing it on the homepage.

## Deploy

- **Vercel:** import the repo. Build command `npm run build`, output `dist`. Leave `BASE_PATH` unset so the site is served from `/`.
- **GitHub Pages:** the workflow in `.github/workflows/pages.yml` builds with `BASE_PATH=/tobemadu` for a project site at `https://tcmadt.github.io/tobemadu/`. Enable Pages with GitHub Actions as the source. For a user site or custom domain, set `BASE_PATH=/` and `SITE_URL` to the public origin.

Brand images in `public/` can be regenerated with `python3 scripts/generate-brand-assets.py` (Pillow required).
