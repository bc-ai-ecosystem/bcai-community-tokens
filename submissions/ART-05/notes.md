# ART-05 notes: Film Club bumpers

## What this is

Three silent bumpers, 1920x1080 at 30 frames a second: `welcome.mp4` (6 s), `phones-down-film-up.mp4` (8 s) and `thanks-for-coming.mp4` (7 s).

They share one look: dark navy, white and lime text, a lime line, a soft light that crosses slowly, and rows of film perforations that drift. All three finish on "BC + AI FILM CLUB".

## Who did what

- domdoss made the first draft. The wording, colours, typeface, line and lengths are theirs.
- Claude (Anthropic), working for a maintainer, made the changes: the motion, the new text sizes, `make_bumpers.py`, `media.json` and these notes.
- The first draft was a still image in each clip, and "welcome" and "thanks for coming" were the smallest words on their cards. The key words are now the largest.

## Checks

- Freeze detection finds no still stretch of half a second or more, even with the film grain averaged out.
- Brightness changes gently from frame to frame. There are no flashes.
- No photos, film clips, generated images or sound are used.

## For the reviewer

Play them on the real projector in a dark room. Check that the text is easy to read from the back row and that the light looks smooth, with no visible bands.

To rebuild, run `python3 make_bumpers.py`. It needs ffmpeg and the DejaVu Sans Bold font.
