# ART-03 notes: BC + AI sting family

## What this is

Five instrumental files for the podcast and videos: two intros (8 s, 5 s), two outros (10 s, 6 s) and one 45-second bed that loops.

## The shared identity

All five are in C major and use a rising major third, C to E. The intros play it plucked and bright. The outros settle into a soft C chord. The bed holds slow chords (C, Am, C, F) with a few high plucks, so speech can sit on top.

## Who did what

- domdoss composed the family and made the four stings. Those four files are unchanged. The bed's chords, length and plucked motif follow their first version.
- Claude (Anthropic), working for a maintainer, rebuilt `bed-loop.wav`, wrote `make_bed.py` and updated these notes and `media.json`.

## What changed in the bed

- The first bed faded to silence at both ends, so it dipped at every repeat. The new one is written round a ring: notes that ring past the end carry on at the start.
- The first bed's low notes also slid off pitch as it played, by more than a semitone in places. The new one stays in tune.
- It is quieter: about -20 LUFS, down from -13. The stings measure -15 to -18, so the bed now sits below them.

## Scripts

`make_bed.py` rebuilds the bed and needs only Python. The script for the four stings is **not here**. The first notes pointed to a file on the contributor's own computer (`/tmp/art03_gen.py`). Only domdoss can add it, so the four stings cannot be rebuilt from this folder yet.

## Licensing

No music tool or paid plan was used, so there is no plan to name. All sound is computed by code, with no samples. It is shared under CC BY 4.0. There is no voice in any file.

## For the reviewer

A person must listen before this merges. Claude measured these files but cannot hear them.

- Play the bed on repeat for a few minutes, alone and under speech.
- Decide whether the set sounds "West Coast, warm, a bit curious".
- The stings have some silence. `intro-short.wav` goes quiet at 3.4 of 5 seconds, `outro-short.wav` at 4.3 of 6 seconds, and `outro-main.wav` has a 0.7-second gap at 2.7 seconds. Check that these feel deliberate.
