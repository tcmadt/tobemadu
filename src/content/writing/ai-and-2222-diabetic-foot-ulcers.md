---
title: What AI Could Have Changed in Our Study of 2,222 Diabetic Foot Ulcers
description: Two wounds can have the same number of recorded treatments and very different histories. How much of that difference could we recover today?
date: 2026-12-22
version: 2
updated: 2026-12-22
change: I fixed the third chart note so that searching for Dressing A really does return three hits. Only one confirms an application.
question: What would you ask a patient at the next visit?
kind: essay
topic: AI & Healthcare
featuredOrder: 1
---

Imagine two people who both had a dressing applied at a wound clinic twice. The first went on to use it at home for six weeks. The second stopped as soon as they left the clinic.

If you only counted the applications at the clinic, the two histories would look identical.

In 2021, I co-authored a [study comparing two wound dressings](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013592/). We looked at 2,222 diabetic foot ulcers and compared how long they took to close. We counted applications at wound care centers. As we explained in the methods, the analysis grouped wounds treated continuously with those where treatment stopped.

I’ve been thinking about what I’d do differently if we designed that study today.

## What does “treated” mean?

Take three lines from an imaginary chart.

> Monday. Dressing A ordered for the next visit.
>
> Thursday. Dressing A applied in clinic.
>
> Following Monday. Patient says the box of Dressing A never arrived.

A search for “Dressing A” would return three hits. Only Thursday’s note confirms an application. Now I want to know what the patient used at home while they waited for the box.

That’s where I’d start testing a language model. Give it the notes and ask it to build a timeline for each wound. For every entry, I’d want the date, the product, what happened, who reported it and the exact words that support the answer.

I’d pay particular attention to patients with more than one wound. A perfectly transcribed product name attached to the wrong foot is still a mistake.

## How I’d test it

I’d have two reviewers independently label a sample of records, settle disagreements and hold some clinics out of development. Then I’d compare the model with a simple keyword search on the same unseen records.

How often did it mistake a plan for an application? How many real applications did it miss? Did it know when to leave a gap? I’d also time the reviewers. If checking the output takes as long as reading the chart, the economics get a lot less interesting.

Only then would I look at how the study population changed under different definitions of treatment. A more detailed timeline would still leave us with questions. A clinician might switch dressings precisely because a wound was slow to heal. That makes it tricky to interpret a simple comparison between people who switched and people who stayed on treatment.

## The question I’d add at the next visit

Suppose the notes say nothing about what happened at home. There’s no clever way to read that silence.

I’d be tempted to spend some of the time saved on chart review asking one more question when the patient returns.

*What did you actually use on this wound between visits?*

That answer could be worth more to the next study than another pass through the entire database.

---

This is a proposal for a follow-up study. The original data have not been reanalyzed here. The accompanying interactive example uses fictional records.
