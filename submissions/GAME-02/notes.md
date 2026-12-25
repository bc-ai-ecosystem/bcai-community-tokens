# GAME-02 notes: start-screen theme and sting

## What this is

- `loop.wav`: a 64-second chiptune theme that repeats with no join.
- `sting.wav`: an 8-second sting from the same tune.

## The tune

120 beats a minute, C major, 32 bars in four parts of 8 bars:

1. The main tune.
2. The main tune again, closing on C.
3. A calmer section in A minor, with longer notes, a softer lead and fewer drums.
4. The main tune with a harmony, ending on G so it leads back to the start.

The sting is bars 1, 2, 15 and 16: the opening phrase and the closing cadence, with the last chord held. It is played from the same score, not spliced from the finished audio.

## Who did what

- domdoss made the first draft. The chiptune style, the 64-second length and the opening step from C to E are theirs.
- Claude (Anthropic), working for a maintainer, wrote the new melody, chords, bass and drums, and `make_theme.py`. It also updated `media.json`, `README.md` and these notes.
- The first draft had only two notes, C and E, for the full 64 seconds.

## Originality

All sound is computed by the script. There are no samples, voices or music tools. The melody was written for this task and not taken from a known tune. No automatic check can prove it does not resemble one, so please listen for that.

## For the reviewer

A person must listen before this merges. Claude measured these files but cannot hear them.

- Play the loop three or four times in a row, on room speakers if you can. Check that it does not wear thin and that the drums are not harsh.
- Check that the sting works at the top of a recording.
- The files are mono, which keeps the loop under the 10 MB limit.

To rebuild both files, run `python3 make_theme.py`. It needs only Python.
