# ARC-01 notes

## How the chapters were made

Sources, in order of preference:

1. **TrFhKXyJJ7M** (Meetup #32) and **sK3kNVBrYjA** (Meetup #33): the video
   descriptions already carry an official chapter list. I used those timestamps
   and titles verbatim (light title tidying only), then spot-checked several
   offsets against the auto-caption transcript to confirm they land on the
   described segments.
2. **Kr3axtuRHrk** (Meetup #30): same situation, official chapters in the
   description, used as-is.
3. **1fEp7XSTx6M** (Meetup #35) and **jPoBdeOwM4Q** (July 2026): no chapters in
   the description. The July video says "timestamps are available in the pinned
   comment", but no pinned comment with timestamps was retrievable. For these
   two I read the full auto-caption transcript (json3, via yt-dlp) and placed
   chapters at topic transitions, cross-checking names against the video
   description (Meetup #35) where the speaker is named there.

## Uncertainties

- **jPoBdeOwM4Q**: the auto-captions are rough. Several chapter titles are
  deliberately generic ("AI roboticist guest talk", "Dorothy introduced")
  because I could not verify the speakers' full names from the title,
  description or captions. Per the task's notOk rules I did not guess spellings.
  "Dave from Okayama, Japan" comes from the caption "here from Okyama, Japan"
  plus repeated references to "Dave"; the caption spelling "Okyama" is likely
  a mis-transcription of "Okayama" but I kept the phrasing hedged.
- **1fEp7XSTx6M**: "Zoë Zaslow", "Carl Faia" and "Ashley Smith" are named in
  the video description and match the caption content at the chapter times.
  "Philippe" (1:16:07) appears in captions only with a first name; the chapter
  at 1:16:07 is titled neutrally.
- Chapter boundaries are at caption-segment granularity (roughly the second),
  so an offset can be a few seconds off from a clean cut.

## What I did not do

- No audio transcription was run; there is no local Whisper install and the
  GPU here is a 4 GB Quadro M2000. Official chapters plus captions were enough
  for three videos, and captions plus descriptions for the other two.