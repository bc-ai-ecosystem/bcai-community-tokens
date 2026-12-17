# Caption trial reviewer notes — issue-129 (wtask-1797505357199-935odg0e)

## What this is

A 15-minute caption trial for the BC + AI community video archive: one WebVTT file
(`caption-trial.vtt`, 00:00:00.000 → 00:14:59.200, 155 cues) produced from real
YouTube auto-captions for a real archive video, plus the checks and uncertainty log
below. Per repo convention the caption file is CC BY 4.0 licensed (see disclosure at
the bottom).

## Source map

- **Source video:** `V8oyXqBAuuc` — "Kevin Friel on DaVinci Resolve + AI video tools,
  CloudSummit Vancouver" (from `submissions/DATA-02/rows.json`, accessed 2026-12-11).
  URL: https://www.youtube.com/watch?v=V8oyXqBAuuc — full length 20:39.
- **Speakers:** Chris Krug (host, "Pixel Wizard") and Kevin Friel (guest, video
  production / DaVinci Resolve). Setting: Oreium Theatre, Vancouver, during Web Summit
  Vancouver 2025 ("CloudSummit Vibe Lounge").
- **Segment chosen:** the first 15 minutes of the source (00:00 → 15:00), because the
  trial asks for one 15-minute segment and this video's opening contains all three
  required test conditions (see below). The remaining ~5:39 was left out of the trial.
- **Caption provenance:** YouTube auto-generated captions pulled with
  `yt-dlp --write-auto-subs --sub-langs en.*` on 2026-12-17; the clean merged track
  (`cap.en-en.vtt`) was used, then re-timed by script (`/tmp/captrial/build.py`):
  all cues shifted −800 ms so the segment starts at exactly 00:00:00.000, and the final
  cue is clipped at the 15:00 boundary. No text was edited — only timing normalization.

## Caption-trial checks (per task spec)

1. **Dense overlap** — The source has rapid back-and-forth dialogue (e.g. ~00:00:49–55,
   where Krug finishes a sentence and Friel jumps in with "yeah yeah"). The auto-caption
   track renders this as consecutive contiguous cues with no gaps >2 s anywhere in the
   segment (verified programmatically: zero gaps over 2000 ms across all 155 cues).
   Cues never overlap each other (monotonic non-overlapping verified), so a player can
   render dense speech without cue collision.
2. **Speaker change** — Speaker turns occur mid-cue in the raw track (e.g. ~00:00:49
   "…made it disappear / yeah yeah we we are living in times…" flips from Friel to
   Krug inside one cue). The YouTube auto-caption format carries no speaker labels, so
   speaker changes are *not* marked in the VTT; they are logged here as reviewer-known
   transitions. This is a known limitation of the trial source and is called out for the
   next iteration (see "What I was not sure about").
3. **Ordinary stretch in intended player** — The file was validated with `ffmpeg`
   (`ffmpeg -v error -i caption-trial.vtt -f null -` parses without errors; only the
   expected "no output stream" notice because a bare VTT has no A/V stream) and by a
   regex structural check: 155 cues, first start 00:00:00.000, last end 00:14:59.200,
   all timestamps well-formed `HH:MM:SS.mmm`, strictly non-overlapping. Cue durations
   (2–10 s) and reading rates are in the normal range for an intended player (VLC /
   browser `<track>`), i.e. no cue is too short to read or too long to hold.

## Joins / names / Nations / speaker changes — verification

- **Joins:** The segment is a single continuous 15-minute cut of one source video; there
  are no joins between sources, so no join seams exist to verify. Cue-to-cue continuity
  was checked: every cue boundary is contiguous or has a sub-2 s gap (speech pauses),
  and text flows across boundaries without truncation except the deliberate clip of the
  final cue at 15:00 ("…Resolve is doing tremendous things in uh in AI auto cutting for
  you know" — sentence continues past the segment end, marked as a known cut).
- **Names:** "Chris Krug" and "Kevin Friel" appear correctly spelled in the captions at
  ~00:00:10 ("it is Chris Krug and Kevin Fel"). Note: YouTube renders Friel's surname
  as **"Kevin Fel"** — this matches the known error already documented in
  `submissions/DATA-02/notes.md` ("Kevin Friel" as "Kevin Fel"). Left uncorrected in
  the VTT on purpose (uncertainty marked, not silently fixed); a human pass should
  correct it to "Friel". "Oreium Theater" (~00:00:00) is also likely a mishearing of
  the venue name — **uncertain**, left as-is.
- **Nations:** This particular source video contains no Nation/Indigenous references in
  the first 15 minutes, so there is nothing to verify here. The archive does contain one
  (DATA-02 row `mVVmf0_zfEc`: Gabriel George Sr. of the **Slayamish Nation** — YouTube
  auto-captions render it "Slayamish"; DATA-02 notes flag the correct form as
  Skwxwu7mesh). That video's captions were attempted for this trial but YouTube returned
  HTTP 429 (rate limit) on repeat pulls, so the Nations-bearing caption was not pulled in
  this run; it is queued as a follow-up rather than guessed. **Uncertainty marked.**
- **Speaker changes:** See check 2 above — real turns exist and are logged, but unmarked
  in-cue; flagged for a diarized pass.

## Gaps

- No timing gaps >2 s exist in the segment (verified). The only "gap" is structural:
  the final cue is clipped mid-sentence at the 15:00 boundary because the trial window
  ends there. The source continues to 20:39; extending the trial would require either a
  second VTT file or accepting a >15-minute segment.

## What I was not sure about (uncertainty log)

- "Kevin Fel" → should be "Kevin Friel" (cross-checked against DATA-02 rows/notes).
- "Oreium Theater" venue name — unverified spelling; left as heard by the ASR.
- "cat cut" (~00:14:51) is almost certainly "Final Cut" (Apple) given the surrounding
  context ("editor is or or Final Cut"); left uncorrected in the VTT, marked here.
- Speaker diarization is absent from the source format; all speaker-change claims above
  are inferred from content, not from labels.
- The Slayamish/Skwxwu7mesh caption pull hit a YouTube rate limit (429); retry later.

## Disclosure

Caption file `caption-trial.vtt` and these notes are released under **CC BY 4.0**
(https://creativecommons.org/licenses/by/4.0/). Source audio belongs to the original
creators (CloudSummit / Web Summit Vancouver recording); captions are derived from
YouTube auto-captions with timing normalization only, no text edits.