---
title: What If a Wound Is the Wrong Unit of Analysis?
description: Two wounds become one. One becomes three. Which one healed?
date: 2026-12-22
kind: research
topic: AI & Healthcare
question: When two wounds merge, what happens to their IDs in your system?
next: ai-and-2222-diabetic-foot-ulcers
---

## The missing wound

Imagine I send you a spreadsheet. On Monday a patient has two open wounds on her leg. On Friday she has one. How confident are you that she’s getting better?

I left out a detail. The strip of intact skin between the two wounds broke down.

I keep coming back to that strip of skin. It’s the one place we know things got worse. In a table with one row per wound, it might never get a row of its own.

## Borrowing an idea from maps

Say two lakes overflow their banks and meet. If I own a house between them, I have very little interest in which lake gets to keep its name. I want to know how long my living room was underwater.

The [US Geological Survey](https://www.usgs.gov/data/collection-2-dynamic-surface-water-extent-dswe-proportions-conus-annual-proportions-1984) uses repeated satellite observations to estimate how often water covers a location. I’d like to try something similar with skin.

Think of a wildfire moving across a hillside. You can follow the fire line or pick a spot and ask when the fire reached it. In fluid mechanics, watching what passes a fixed point is called the Eulerian perspective. My version would anchor the grid to the leg so it travels with the patient.

## What the total misses

One square centimetre open for six days and six square centimetres open for one day both give me six square centimetre-days. I can get that total from a series of area measurements. I only need the map when I want to know **where those days accumulated**.

Try day 60 above. Every square is closed. Switch to the map, then advance to day 90. Did the skin break down where it had been open longest? That’s a question I’d like to ask across thousands of visits.

## Where the analogy breaks

Skin stretches. A swollen leg changes shape. As a wound contracts, its edges move. A square that looks closed in the next photograph may reflect tissue movement, new epithelial coverage or a camera pointed at a slightly different spot. Even perfect location matching wouldn’t tell me why the skin broke down again.

One [approach to 3D wound registration](https://www.aemjournal.org/index.php/AEM/article/view/4179) uses the surrounding skin to align scans. I’d start by asking how far off that alignment can be before my answer changes.

## The first test I’d run

I’d start with repeat photographs of the same leg taken minutes apart, with the camera and leg repositioned. Any apparent healing between those pictures would tell me something about measurement error. I’d use that error to choose the smallest grid size I could defend.

Then I’d ask two clinicians to independently trace the open areas and assign wound IDs across a series of visits. I’d compare their agreement on time to closure, location of breakdown and cumulative open area. I’d keep unobserved skin separate from closed skin and report the interval between the last open and first closed observation.

If the maps disagree as much as the IDs do, I’ve built a more expensive way to be uncertain. If they agree, I’d keep both. The clinician still needs to record depth, drainage and treatment. I want the researcher to be able to find that strip of skin.
