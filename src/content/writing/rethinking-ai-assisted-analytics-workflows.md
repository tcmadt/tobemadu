---
title: I Automated the Wrong Workflow
description: We cut report turnaround from as long as seven months to about one. I still think we started in the wrong place.
date: 2026-12-22
version: 2
updated: 2026-12-22
change: I rewrote the argument around the cost of getting a report wrong and added an example of what a client can catch in a draft.
question: Which part of your workflow would you skip if the first draft took ten minutes?
kind: note
topic: AI & Healthcare
featuredOrder: 2
---

When we started using language models at Net Health, I copied our existing process for building reports. A client would raise a problem. We’d write a problem statement, an opportunity design document and an engineering design document. Then we’d build the report.

I put AI to work on each step. For custom reports, a process that could take as long as seven months came down to about a month.

What took me longer to see was why we wrote all those documents in the first place. Building the wrong report was expensive. Getting everyone to agree on a specification first was a reasonable way to avoid that expense.

But if I can put together a working draft in minutes, what’s the quickest way to find out whether I understood the client?

Today I’d start with the complaint and a rough version of the report. Give someone a chart and they’ll tell you almost immediately that the denominator is wrong, or that they need to see the numbers by clinic.

I’d still keep the documents. With each revision, I’d record what the client corrected, how the definition changed and which decisions we made. By the time we shipped, the documentation would explain why the report looked the way it did.

I had automated the handoffs before asking which ones we still needed.
