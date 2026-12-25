#!/usr/bin/env python3
"""Build loop.wav and sting.wav, the Games + AI start-screen theme.

Needs python3 only (standard library). Run it in this folder:

    python3 make_theme.py

An original chiptune: two pulse voices, a triangle bass and noise drums, all
computed here. No samples and no music tool. 120 beats a minute, 32 bars, 64 s.
The form is A A' B A'': the main tune twice, a calmer section in A minor, and
the main tune again with a harmony, ending on G so it leads back to the top.
"""
import array
import math
import random
import wave
from pathlib import Path

RATE = 44100
EIGHTH = RATE // 4          # samples in an eighth note at 120 beats a minute
BAR = EIGHTH * 8
TAU = 2 * math.pi
HERE = Path(__file__).resolve().parent
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

# Melody: note then length in eighths. "-" is a rest. Each line is one bar.
# It grows from the C to E step of the first draft.
A_BODY = [
    "C5 1 E5 3 G5 1 E5 1 D5 2",
    "B4 1 D5 3 E5 1 B4 1 G4 2",
    "A4 1 C5 3 E5 1 D5 1 C5 2",
    "A4 2 C5 2 F5 3 E5 1",
    "G5 3 E5 1 C5 2 E5 2",
    "F5 3 E5 1 C5 2 A4 2",
]
A_OPEN = ["D5 1 F5 3 A5 2 F5 2", "G5 3 D5 1 B4 2 G4 1 B4 1"]
A_CLOSE = ["D5 1 F5 2 E5 1 D5 2 B4 2", "C5 5 - 1 G4 1 B4 1"]
B_PART = [
    "C5 4 B4 2 A4 2", "A4 3 G4 1 F4 4", "G4 4 C5 2 D5 2", "D5 6 B4 2",
    "E5 4 D5 2 C5 2", "F5 3 E5 1 C5 4", "D5 2 F5 2 A5 4", "G5 4 G4 1 A4 1 B4 1 D5 1",
]
A_TURN = ["D5 1 F5 3 A5 2 G5 2", "G5 2 F5 1 D5 1 B4 2 G4 1 B4 1"]

A_CHORDS = ["C", "Em", "Am", "F", "C", "F"]
SONG = (
    list(zip("A" * 8, A_BODY + A_OPEN, A_CHORDS + ["Dm", "G"]))
    + list(zip("A" * 8, A_BODY + A_CLOSE, A_CHORDS + ["Dm/G", "C"]))
    + list(zip("B" * 8, B_PART, ["Am", "F", "C", "G", "Am", "F", "Dm", "G"]))
    + list(zip("H" * 8, A_BODY + A_TURN, A_CHORDS + ["Dm", "G"]))
)
TONES = {"C": "C4 E4 G4", "Em": "B3 E4 G4", "Am": "A3 C4 E4", "F": "A3 C4 F4",
         "G": "B3 D4 G4", "Dm": "A3 D4 F4"}
ROOT = {"C": "C3", "Em": "E3", "Am": "A2", "F": "F2", "G": "G2", "Dm": "D3"}


def midi(note):
    return NAMES[note[0]] + 12 * (int(note[-1]) + 1)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


SCALE = [m for m in range(36, 97) if m % 12 in NAMES.values()]


def pulse(duty):
    """Harmonics of a pulse wave, softened so it is bright but not harsh."""
    return lambda k: 2 / (k * math.pi) * math.sin(math.pi * k * duty) / (1 + (k / 9) ** 2)


def triangle(k):
    return 0.8 * math.sin(math.pi * k / 2) / (k * k) if k % 2 else 0.0


TABLES = {}


def table(name, shape, freq):
    """One cycle of the wave, with no harmonic above 15 kHz."""
    top = min(24, int(15000 / freq))
    if (name, top) not in TABLES:
        amps = [shape(k) for k in range(1, top + 1)]
        TABLES[name, top] = [sum(a * math.sin(TAU * (k + 1) * i / 2048)
                                 for k, a in enumerate(amps)) for i in range(2048)]
    return TABLES[name, top]


class Track:
    """A buffer. Sounds that pass the end wrap to the start, so the loop has no join."""

    def __init__(self, samples):
        self.n = samples
        self.data = [0.0] * samples

    def tone(self, name, shape, m, start, length, level, decay, vibrato=False):
        freq = hz(m)
        wave_ = table(name, shape, freq)
        release = int(0.03 * RATE)
        step, phase = freq * 2048 / RATE, 0.0
        for i in range(length + release):
            t = i / RATE
            gain = level * min(1.0, t / 0.004) * (0.45 + 0.55 * math.exp(-decay * t))
            if i > length:
                gain *= 1 - (i - length) / release
            self.data[(start + i) % self.n] += gain * wave_[int(phase) % 2048]
            bend = 1 + 0.004 * min(1, (t - 0.25) * 4) * math.sin(TAU * 5.5 * t) if vibrato and t > 0.25 else 1
            phase += step * bend

    def drum(self, kind, start, level, rng):
        length = int({"kick": 0.16, "snare": 0.14, "hat": 0.04}[kind] * RATE)
        last = 0.0
        for i in range(length):
            t = i / RATE
            fade = 1 - i / length
            if kind == "kick":
                x = math.sin(TAU * (48 * t + 6.5 * (1 - math.exp(-28 * t)))) * fade
            else:
                noise = rng.uniform(-1, 1)
                x = (noise - last) * 0.5 * fade ** 3 if kind == "hat" else noise * 0.6 * fade ** 2
                last = noise
                if kind == "snare":
                    x += 0.5 * math.sin(TAU * 185 * t) * fade ** 3
            self.data[(start + i) % self.n] += level * x

    def echo(self, delay, amount):
        dry = self.data[:]
        for repeat in (1, 2):
            gain = amount ** repeat
            for i in range(self.n):
                self.data[i] += gain * dry[(i - delay * repeat) % self.n]


def notes(line):
    parts, at = line.split(), 0
    for name, length in zip(parts[::2], parts[1::2]):
        if name != "-":
            yield midi(name), at, int(length)
        at += int(length)
    assert at == 8, line


def render(song, samples, final_chord=False):
    lead, rest, rng = Track(samples), Track(samples), random.Random(2026)
    for b, (part, line, chord) in enumerate(song):
        start, last = b * BAR, final_chord and b == len(song) - 1
        calm = part == "B"
        halves = chord.split("/") if "/" in chord else [chord, chord]
        for m, at, length in ([(midi("C5"), 0, 7)] if last else notes(line)):
            shape = ("soft", triangle, 0.30) if calm else ("lead", pulse(0.25), 0.27)
            lead.tone(shape[0], shape[1], m, start + at * EIGHTH, int(length * EIGHTH * 0.93),
                      shape[2], 1.2 if calm else 2.2, vibrato=length >= 3)
            if part == "H":     # harmony a third below, in the scale
                lead.tone("harm", pulse(0.5), SCALE[SCALE.index(m) - 2], start + at * EIGHTH,
                          int(length * EIGHTH * 0.9), 0.09, 2.5)
        for step in range(16):  # chord notes: quick in the A parts, slow in B
            if calm and step % 2 or last and step > 2:
                continue
            tones = [midi(x) for x in TONES[halves[step // 8]].split()]
            pick = [0, 1, 2, 1][step // 2 % 4] if calm else [0, 1, 2, 1, 2, 0][step % 6]
            length = 7 * EIGHTH if last else int(EIGHTH * (0.9 if calm else 0.42))
            rest.tone("arp", pulse(0.125), tones[step if last else pick] + (0 if calm else 12),
                      start + step * EIGHTH // 2, length, 0.10 if calm else 0.085, 6)
        for e in ([0] if last else [0, 3, 4, 6] if calm else range(8)):
            root = midi(ROOT[halves[e // 4]])
            octave = 0 if calm or last or e % 2 == 0 else 12
            length = 7 if last else 1 if not calm else 2 if e in (0, 4) else 1
            rest.tone("bass", triangle, root + octave, start + e * EIGHTH,
                      int(length * EIGHTH * 0.85), 0.42, 3)
        for e in ([0] if last else range(8)):
            if e in ((0,) if calm or last else (0, 4)) or (not calm and e == 5):
                rest.drum("kick", start + e * EIGHTH, 0.55, rng)
            if e == 4 if calm else e in (2, 6):
                rest.drum("snare", start + e * EIGHTH, 0.20 if calm else 0.30, rng)
            if not calm or e % 2 == 0:
                rest.drum("hat", start + e * EIGHTH, 0.16 if e % 2 == 0 else 0.10, rng)
    lead.echo(EIGHTH * 3 // 2, 0.28)
    return [a + b for a, b in zip(lead.data, rest.data)]


def save(name, data, drive, peak_db):
    """Round off the tallest drum peaks (tanh), then set the peak level."""
    top = max(abs(x) for x in data)
    gain = 10 ** (peak_db / 20) / math.tanh(drive)
    out = array.array("h", (round(math.tanh(x / top * drive) * gain * 32767) for x in data))
    with wave.open(str(HERE / name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(out.tobytes())


def main():
    save("loop.wav", render(SONG, len(SONG) * BAR), 1.0, -2.0)
    # The sting is the opening phrase and the closing cadence: bars 1, 2, 15 and 16.
    # A spare bar of silence at the end keeps the echo from wrapping to the start.
    sting = render(SONG[0:2] + SONG[14:16], 5 * BAR, final_chord=True)[:4 * BAR]
    fade = RATE // 2
    for i in range(fade):
        sting[-1 - i] *= i / fade
    save("sting.wav", sting, 0.7, -2.0)


if __name__ == "__main__":
    main()
