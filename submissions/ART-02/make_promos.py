#!/usr/bin/env python3
"""Build the three ART-02 promo clips from real Vancouver AI posters.

Needs python3 (standard library only) and ffmpeg with libx264 and drawtext.

    python3 make_promos.py <folder with the poster files>

The posters are not stored here. Download each one from POSTERS below, save it
under the given name, and the script checks it is the same file by SHA-256.
The poster picture is only scaled, moved and lit. It is never redrawn.
"""
import hashlib
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS = 30
W, H = 1080, 1920
S = 3                    # work at 3x so slow moves do not step
SIDE, TOP = 1040, 250    # poster size and top edge in the final frame
MAIN, CARD, FADE = 12.4, 3.2, 0.6   # 12.4 + 3.2 - 0.6 = 15 seconds
BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
REGULAR = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"

# start = zoom and the point on the poster (0 to 1) the clip opens on.
POSTERS = [
    dict(out="promo-2026-08.mp4", file="poster-2026-08.webp",
         url="https://bc-ai.ca/images/events/august-ai-2026/poster.webp",
         sha="6c414d4bdd0159e05d59ee8b72d45594bea59985f7d718ecea67297915fc92c5",
         start=(2.35, 0.50, 0.46), accent="0xFFE14D",
         lines=["Vancouver AI Meetup #32", "August 26, 2026",
                "H.R. MacMillan Space Centre, Vancouver"]),
    dict(out="promo-2026-09.mp4", file="poster-2026-09.webp",
         url="https://bc-ai.ca/images/events/september-ai-2026/campaign-cover.webp",
         sha="93ac1f3c0807ed42c3ce2053cf68cef08f8b7354e1bd099dbf97519c9c5623d3",
         start=(2.35, 0.74, 0.45), accent="0xEEF2E6",
         lines=["Vancouver AI Meetup #33", "September 30, 2026",
                "H.R. MacMillan Space Centre, Vancouver"]),
    dict(out="promo-2026-12.mp4", file="poster-2026-12.webp",
         url="https://bc-ai.ca/images/events/vancouver-ai-december-2026/05-The-Squatchy-Awards.webp",
         sha="94fa45058214bd79f4510d57a1dc20804d1c210b231dc50212f66971657c8914",
         start=(2.25, 0.735, 0.47), accent="0xF2B632",
         lines=["Vancouver AI Meetup #36", "December 16, 2026",
                "H.R. MacMillan Space Centre, Vancouver"]),
]


def ease(t, a, b):
    """Smoothstep from 0 at time a to 1 at time b, as an ffmpeg expression."""
    p = f"clip(({t}-{a})/{b - a},0,1)"
    return f"({p}*{p}*(3-2*{p}))"


def text(line, font, size, y, colour, start):
    e = ease("t", start, start + 0.8)
    line = line.replace(":", "\\:").replace("#", "\\#")
    return (f"drawtext=fontfile={font}:text='{line}':fontsize={size}:fontcolor={colour}"
            f":x=(w-tw)/2:y='{y}+40*(1-{e})':alpha='{e}'")


def motes(colour):
    """Small lights drifting up behind the poster."""
    out = []
    for i in range(16):
        x, y = (i * 397 + 60) % W, (i * 653) % H
        speed, size = 24 + (i * 7) % 22, 18 + (i * 11) % 26
        out.append(f"drawtext=fontfile={BOLD}:text='•':fontsize={size}:fontcolor={colour}"
                   f":x='{x}+18*sin(t*0.6+{i})':y='mod({y}-{speed}*t+{H * 2},{H})'"
                   f":alpha='0.28+0.22*sin(t*1.1+{i * 1.7:.1f})'")
    return ",".join(out)


def build(p, folder):
    src = folder / p["file"]
    if hashlib.sha256(src.read_bytes()).hexdigest() != p["sha"]:
        sys.exit(f"{src} is not the poster this clip was made from ({p['url']})")
    z0, fx, fy = p["start"]
    t = f"on/{FPS}"
    pull = ease(t, 3.2, 5.8)
    # Hold close and drift, pull back to the whole poster, then breathe in slowly.
    zoom = f"({z0}-0.05*{t})*(1-{pull})+(1+0.0045*max({t}-5.8,0))*{pull}"
    cx = f"(({(W - SIDE) / 2 + SIDE * fx}+4*{t})*(1-{pull})+{W / 2}*{pull})*{S}"
    # Zoom about the middle of the poster, which sits above the middle of the frame.
    mid = TOP + SIDE / 2
    cy_far = f"({mid}+({H / 2}-{mid})/zoom)"
    cy = f"(({TOP + SIDE * fy}-3*{t})*(1-{pull})+{cy_far}*{pull})*{S}"
    n = round(MAIN * FPS)
    graph = f"""
[0:v]format=rgb24,split[a][b];
[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},gblur=sigma=46,
 lutrgb=r=val*0.42:g=val*0.42:b=val*0.42,scale={W * 2}:{H * 2},
 zoompan=z='1.36-0.018*{t}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s={W}x{H}:fps={FPS},
 format=rgb24,{motes(p['accent'])}[back];
[b]scale={SIDE * S}:{SIDE * S}:flags=lanczos,format=rgba,
 pad={W * S}:{H * S}:{(W - SIDE) // 2 * S}:{TOP * S}:color=black@0,
 zoompan=z='{zoom}':x='{cx}-iw/zoom/2':y='{cy}-ih/zoom/2':d={n}:s={W}x{H}:fps={FPS},
 format=rgba[front];
[2:v]format=gray,geq=lum='70*exp(-pow((X+Y*0.35-440)/42,2))',scale={W}:{H},
 loop=loop=-1:size=1,setpts=N/{FPS}/TB[mask];
[3:v]format=rgb24[white];[white][mask]alphamerge=shortest=1[beam];
[back][front]overlay=shortest=1:format=rgb[c0];
[c0][beam]overlay=x='-{W}+{2 * W}*{ease('t', 6.0, 8.6)}':y=0:enable='between(t,6.0,8.6)':format=rgb[c1];
[c1]{text(p['lines'][0], BOLD, 68, 1366, 'white', 5.2)},
 {text(p['lines'][1], BOLD, 58, 1462, p['accent'], 5.5)},
 {text(p['lines'][2], REGULAR, 45, 1548, 'white', 5.8)},
 scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,settb=1/{FPS}[main];
[1:v]scale={W}:{H}:out_color_matrix=bt709:out_range=tv,fps={FPS},format=yuv420p,setsar=1,settb=1/{FPS}[card];
[main][card]xfade=transition=fade:duration={FADE}:offset={MAIN - FADE}[v]
"""
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(src),
         "-loop", "1", "-t", str(CARD), "-i", str(HERE / "endcard.png"),
         "-f", "lavfi", "-i", f"color=black:s=540x960:r={FPS}:d={1 / FPS}",
         "-f", "lavfi", "-t", str(MAIN), "-i", f"color=white:s={W}x{H}:r={FPS}",
         "-filter_complex", graph.replace("\n", ""), "-map", "[v]", "-t", "15",
         "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "4500k",
         "-bufsize", "9000k", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-movflags", "+faststart",
         str(HERE / p["out"])], check=True)
    print("wrote", p["out"])


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    with ThreadPoolExecutor() as pool:
        list(pool.map(lambda p: build(p, Path(sys.argv[1])), POSTERS))
