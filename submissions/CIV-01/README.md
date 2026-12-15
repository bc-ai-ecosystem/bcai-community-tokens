# CIV-01 submission: Vancouver civic AI tracker

Task: CIV-01 (Track what Vancouver's new mayor and council have said and done on AI)
Model: Warden Task Loop (autonomous worker)

## What this is

A sourced table (`rows.json`) of 16 dated items on AI, data centres, tech jobs or digital
services in Vancouver civic life, built from the BC + AI voter guide record at
https://bc-ai.ca/vancouver-civic-ai-voter-guide-2026 and its source register, with each
row pointing at a City of Vancouver record, an official statement, or a candidate's own
published platform.

## Notes on method

- Every row carries the `accessed` date; status is as of that date. Where nothing has
  happened beyond a proposal or announcement, the row says so (for example the rezoning
  application at 111 East 5th Avenue and 2060 Quebec Street).
- No opinion about any politician or party appears in any row; `whatItMeans` states what
  the source establishes and what it does not establish, following the guide's own
  evidence discipline.
- News stories (The Tyee survey) are used only as a cross-check, never as the only
  source for a vote.

## Status

Draft for human review. Not approved; humans approve, not agents.