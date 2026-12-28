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

The production build writes to `dist/`. Its postbuild step tests the treatment rules, assessment and version history, then checks generated pages, links, assets and anchors. CI builds from the domain root. A push to main also builds with the project prefix and deploys to GitHub Pages.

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

## Feedback and essay history

[First drafts](https://tcmadt.github.io/tobemadu/writing/drafts/) gathers local pieces marked `draft: true`. The drafts are public. The draft list, draft articles and permanent editions request no search indexing. Keep sensitive material out of the repository. Use `question` to give readers a specific prompt and `next` to recommend another local essay by slug.

The canonical address, `/writing/<slug>/`, always shows the latest copy. Each edition has a permanent address at `/writing/<slug>/versions/<number>/`. Version 1 uses the original posting date. The page shows an additional revised date when it falls on a different day. The history includes a summary of each change, and readers can compare changed paragraphs with the preceding version. The email link includes the exact version the reader saw.

To revise an existing local essay, start with its last published copy committed to Git. Run this once per edition from the repository root.

```sh
npm run revise -- income-and-net-worth "I added a counterexample about recurring income."
```

The command copies the committed Markdown to `src/content/versions/<slug>/<number>.md`, preserves edits in the working copy, increments its version and adds the summary and Eastern calendar date. Finish the essay in `src/content/writing/<slug>.md`. Keep the original date, leave previous editions intact and commit both files together. To promote a draft, remove `draft: true` from the new edition. Draft labels, descriptions and prompts are part of each edition. A clock change never creates a new version. The build uses files in the checkout and can run without Git history.

The original workflow note comes from 59af149 and the first wound study essay comes from 566f48f. Their earlier Markdown is preserved as published, including the wording later corrected in the wound example.

## Clinical data demo

[From clinical data to business decisions](https://tcmadt.github.io/tobemadu/projects/clinical-data/) uses one deterministic fictional relational EMR (20 centers, 240 patients, 300 wounds). The four reports are calculated from shared records: distinct clinical visits and stale feeds; documented product applications and uncoded usage; descriptive 12-week closure by observed index exposure and missing follow-up; recorded wound-attributable direct costs among complete cases. No uploads, real patient data, inference calls or clinical recommendations. The schema, data generator and reports are in `src/lib/healthcare-demo.mjs`; `tests/healthcare-demo.test.mjs` covers grain, joins, denominators and every facility selection. The original evidence assessment remains a separate RWE deep dive.

## Evidence assessment

The [review](https://tcmadt.github.io/tobemadu/evidence-review/) is a fictional planning exercise. Questions and dependencies live in `src/lib/review.mjs`. The checklist reports unconfirmed requirements, with permissions taking priority. The form has no upload or submission action. Its separate email link starts a conversation about a paid review.

## Treatment history example

The [interactive example](https://tcmadt.github.io/tobemadu/projects/treatment-history/) uses 18 fictional notes. The notes, fixed AI-assisted annotations and three counting rules live in `src/lib/treatments.mjs`. The page makes no inference calls and accepts no patient data. Tests cover the arithmetic and quotation spans. They do not estimate clinical accuracy.

## Deployment

For a domain-root deployment, set `SITE_URL` to the public origin and leave `BASE_PATH` unset. For GitHub Pages use the values in `.github/workflows/pages.yml`. Confirm the publishing domain and HTTPS before switching the live URL.
