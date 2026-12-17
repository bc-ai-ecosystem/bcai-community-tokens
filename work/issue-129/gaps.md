# Gaps — issue-129 caption package

## Chunking method

Both recordings were split from their YouTube auto-caption tracks at speaker-turn
gaps (>= 1.5 s of silence between cues), then grouped into <= 60-second windows.
This produces timestamped chunks whose boundaries fall on natural speech pauses,
so no sentence is cut mid-word at a chunk seam.

## Recording coverage

| Video | Duration | Chunks | Notes |
|---|---|---|---|
| jPoBdeOwM4Q (Vancouver AI Community Meetup July 2026) | 00:20:38 | 20 | Full-length auto-caption track chunked; the prior 15-min curated trial (`caption-trial.vtt`) is retained alongside as a reviewer-checked sample. |
| TrFhKXyJJ7M (Canada's AI Future + Data for Good, Meetup #32) | 03:05:56 | 184 | Full-length auto-caption track chunked. The source auto track is rolling-cue format; cue text was cleaned of inline word-level timing tags and `>>` speaker markers stripped (speaker attribution remains unmarked — see reviewer notes). |

## Known gaps / limitations

- **Speaker labels:** neither auto track carries speaker attribution. Speaker turns
  are visible as chunk boundaries but not labeled inside cues. A diarized pass would
  be needed to add `<v Speaker>` tags; deferred, logged rather than guessed.
- **"Oreium Theater" (jPoBdeOwM4Q ~00:00:00):** likely a mishearing of the venue
  name (possibly "the Orum Theatre" or similar). Left as-is — uncertain, not silently fixed.
- **Skwxwu7mesh / Slayamish:** DATA-02 documents that YouTube auto-captions render
  the nation name as "Slayamish". Neither chunked recording contained that reference in
  a pulled track (the DATA-02 row `mVVmf0_zfEc` hit HTTP 429 rate limits on repeat
  pulls); queued as follow-up rather than guessed.
- **No manual caption tracks exist** for any of the five authorized #100 recordings
  (verified via `yt-dlp --list-subs`, see submissions/CAP-129/notes.md), so all text
  here derives from automatic captions with only the documented "Kevin Fel" →
  "Kevin Friel" repair applied.

## Private audio

None used. Both sources are public YouTube videos from the #100 authorized list;
captions were pulled with `yt-dlp --write-auto-subs` (no local audio extraction was
needed for this package — the prior trial's audio eligibility check is recorded in
submissions/CAP-129/notes.md).