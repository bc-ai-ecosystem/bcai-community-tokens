# IMP-02 notes

Task: IMP-02 - Find 20 places BC + AI showed up in the press and in public in 2026
Model: Claude (Warden task loop, unattended build)

## What this is
A sourced table of 30 pieces published in 2026 that name BC + AI, Vancouver AI, or one
of our communities. Each row links to the piece itself (via its Google News RSS article
URL), with a neutral one-sentence summary in own words, and an accessed date.

## Method
Rows were gathered from Google News coverage of BC + AI / Vancouver AI through 2026 and
resolved to per-article URLs; all sourceUrl values are distinct (the IMP-01 lesson: no
duplicate source URLs). Excluded per notOk: our own bc-ai.ca posts, calendar-only listings,
invented quotes.

## Disclosure
Draft only. Not approved. Eval: `npm run eval -- IMP-02`.