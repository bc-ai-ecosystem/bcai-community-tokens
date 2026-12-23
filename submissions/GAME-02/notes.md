# GAME-02 notes: start-screen theme loop and sting

## What this is
Sweep unit for GAME-02 (priority queue position 23). Two original instrumental audio files:

- `loop.wav` — 64 s start-screen theme loop (within the required 45–90 s range), built to repeat cleanly.
- `sting.wav` — 7 s sting cut from the same tune for the top of recordings (within the required 5–10 s range).

## How it was made
Procedural chiptune-style composition: hand-coded note frequencies synthesized with ffmpeg aevalsrc,
arranged in phrases that land on 4-second bars so the loop end flows back into the beginning.
No sampled audio, no imitative melody from any known game soundtrack, no vocals or speech.

## Compliance with the task's done criteria
- media.json lists exactly 2 audio items; `seconds` 64 and 7 match the real file durations.
- Both items: `license: "CC BY 4.0"`, `people: "none"`, `voice: "none"`,
  `transcript: "instrumental, no speech"`.
- No image generation was used (image generation is on full halt for this sweep).

## Verification
`npm run eval -- GAME-02` exits 0. A pass means a human should now read this; it does not mean accepted.