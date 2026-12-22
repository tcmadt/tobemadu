---
title: Rethinking AI-Assisted Analytics Workflows
description: A short note on skipping legacy spec handoffs once a model can produce a working first draft.
date: 2026-12-22
kind: note
featured: true
---

When we started adopting LLMs at Net Health, I built our AI-assisted report generation by copying the human-gated process we already had. A client complaint turned into a problem definition statement, then an opportunity design document, then an engineering design document, and only after those four documents did the report get built.

Using AI at each step made us faster (turnaround went from as long as 7 months to about 1 month), but I had automated the handoffs instead of questioning them.

Today I'd go straight from the client complaint to a working first version of the solution and iterate on the final product. The interim documents would still exist, but as an output. Each round would show what changed in the problem definition and design, and that record would be part of the deliverable.

What changed my mind was seeing that the documents were there so humans could agree before expensive build work started. Once the model can produce a working draft in minutes, the draft is the quickest way to get that agreement, and clients react to a real report much better than to a spec.
