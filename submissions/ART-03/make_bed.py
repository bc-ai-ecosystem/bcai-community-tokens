#!/usr/bin/env python3
"""Build bed-loop.wav, the looping ART-03 music bed.

Needs python3 only (standard library). Run it in this folder:

    python3 make_bed.py

Every sound is a sum of sine waves made here. No samples, no music tool.
The track is written round a ring: whatever rings past the last sample is added
to the first samples, so the end already contains the start and there is no join.
"""
import array
import math
import wave
from pathlib import Path

RATE = 44100
SECONDS = 45
N = RATE * SECONDS
TAU = 2 * math.pi
PEAK_DB = -8.0      # measures about -20 LUFS, quieter than the stings, to sit under speech

NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(note):
    midi = NAMES[note[0]] + 12 * (int(note[-1]) + 1)
    return 440 * 2 ** ((midi - 69) / 12)


# The original progression, C - Am - C - F, one chord per 11.25 seconds.
# Common notes stay put, so each change moves only a few voices.
CHORDS = [
    ["C3", "G3", "C4", "E4", "G4"],
    ["A2", "E3", "C4", "E4", "A4"],
    ["C3", "G3", "C4", "E4", "G4"],
    ["F2", "C3", "C4", "F4", "A4"],
]
PAD_LEVEL = [1.0, 0.75, 0.55, 0.5, 0.3]

# Sparse high plucks: (seconds, note, level). C to E is the family's motif.
PLUCKS = [
    (1.0, "C5", 1.0), (1.75, "E5", 0.9), (4.75, "G5", 0.6), (8.0, "E5", 0.6),
    (12.5, "C5", 0.8), (13.25, "E5", 0.8), (16.25, "A5", 0.6), (19.5, "C5", 0.6),
    (23.5, "C5", 1.0), (24.25, "E5", 0.9), (27.25, "D5", 0.6), (30.5, "G5", 0.6),
    (34.75, "A4", 0.8), (35.5, "C5", 0.8), (38.5, "F5", 0.6), (41.75, "E5", 0.6),
    (43.25, "G4", 0.5),
]

ring = [0.0] * N


def add_pad(freq, start, length, fade, level, phase):
    """One sine voice with a cosine fade at each end.

    The slow pitch drift is added to the phase, so it stays the same size (about
    2 cents) for the whole note. It does not build up over time.
    """
    first, count, ramp = int(start * RATE), int(length * RATE), int(fade * RATE)
    step, drift = TAU * freq / RATE, TAU * 0.19 / RATE
    depth = freq * 0.0012 / 0.19
    for i in range(count):
        gain = level
        edge = min(i, count - i)
        if edge < ramp:
            gain *= math.sin(math.pi / 2 * edge / ramp)
        ring[(first + i) % N] += gain * math.sin(step * i + depth * math.sin(drift * i + phase) + phase)


def add_pluck(freq, start, level):
    first, count = int(start * RATE), int(3.5 * RATE)
    for i in range(count):
        t = i / RATE
        attack = min(1.0, t / 0.012)
        tail = min(1.0, (count - i) / (0.3 * RATE))
        body = (math.sin(TAU * freq * t) * math.exp(-1.6 * t)
                + 0.30 * math.sin(TAU * 2 * freq * t) * math.exp(-3.0 * t)
                + 0.10 * math.sin(TAU * 3 * freq * t) * math.exp(-5.0 * t))
        ring[(first + i) % N] += level * attack * tail * body


def main():
    section, fade = SECONDS / len(CHORDS), 3.5
    for c, chord in enumerate(CHORDS):
        for v, note in enumerate(chord):
            # A detuned pair, for warmth. Unequal levels keep the slow beating gentle.
            for side, (cents, share) in enumerate(((-3, 0.7), (3, 0.3))):
                freq = hz(note) * 2 ** (cents / 1200)
                add_pad(freq, c * section - fade / 2, section + fade, fade,
                        PAD_LEVEL[v] * share, c * 1.3 + v * 2.1 + side * 0.9)
    for start, note, level in PLUCKS:
        add_pluck(hz(note), start, level * 0.38)
    scale = 10 ** (PEAK_DB / 20) * 32767 / max(abs(x) for x in ring)
    out = array.array("h", (round(x * scale) for x in ring))
    with wave.open(str(Path(__file__).resolve().parent / "bed-loop.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(out.tobytes())


if __name__ == "__main__":
    main()
