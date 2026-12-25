#!/usr/bin/env python3
"""Build the three ART-05 Film Club bumpers.

Needs python3 (standard library only) and ffmpeg with libx264 and drawtext.

    python3 make_bumpers.py

Everything on screen is drawn here: text, a line, a soft light and two rows of
film perforations. No photos, film clips, samples or generated images.
"""
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS = 30
W, H = 1920, 1080
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
NAVY, LIME, WHITE = "0x091D39", "0xB8E567", "white"

# Each big line: text, size, y, colour, start time, travel in pixels.
# Positive travel rises into place, negative travel comes down into place.
BUMPERS = [
    dict(out="welcome.mp4", seconds=6, rule=(1.3, 560),
         big=[("welcome", 300, 285, WHITE, 0.3, 70)]),
    dict(out="phones-down-film-up.mp4", seconds=8, rule=(2.6, 900),
         big=[("PHONES DOWN", 200, 205, WHITE, 0.3, -90),
              ("FILM UP", 200, 425, LIME, 1.4, 90)]),
    dict(out="thanks-for-coming.mp4", seconds=7, rule=(1.6, 900),
         big=[("thanks", 200, 200, WHITE, 0.3, 70),
              ("for coming", 200, 400, WHITE, 0.8, 70)]),
]


def ease(t, a, d):
    """Ease out from 0 at time a to 1 at time a+d, as an ffmpeg expression."""
    return f"(1-pow(1-clip(({t}-{a})/{d},0,1),3))"


def text(line, size, y, colour, start, travel):
    # y_align=font keeps a line on one baseline whatever letters it has.
    return (f"drawtext=fontfile={FONT}:text='{line}':fontsize={size}:fontcolor={colour}"
            f":y_align=font:x=(w-tw)/2:y='{y}+{travel}*(1-{ease('t', start, 1.4)})'"
            f":alpha='{ease('t', start, 1.0)}'")


def build(b):
    n = b["seconds"]
    start, width = b["rule"]
    words = ",".join(text(*line) for line in b["big"])
    # A projector-like light crosses slowly behind the words.
    light = (f"nullsrc=s=240x135:r={FPS}:d={n},format=gray,"
             f"geq=lum='78*exp(-(pow((X-(45+{150 / n:.3f}*T))/70,2)+pow((Y-62)/52,2)))',"
             f"scale={W}:{H}:flags=bicubic")
    # One strip of perforations, drawn once and slid along the top and bottom.
    holes = (f"color=white@0:s={W + 120}x34:r={FPS}:d={n},format=rgba,"
             f"drawbox=x=0:y=0:w=iw:h=ih:color=white@0:t=fill:replace=1,"
             + ",".join(f"drawbox=x={x}:y=0:w=62:h=34:color=0x2C4769@1:t=fill:replace=1"
                        for x in range(0, W + 120, 120)))
    graph = f"""
{light}[l];
color=0x3F6FA8:s={W}x{H}:r={FPS}:d={n},format=rgba[tint];
[tint][l]alphamerge[glow];
color={NAVY}:s={W}x{H}:r={FPS}:d={n},format=rgba[bg];
[bg][glow]overlay=format=rgb[c0];
{holes},split[h1][h2];
[c0][h1]overlay=x='-120+mod(36*t,120)':y=34:format=rgb[c1];
[c1][h2]overlay=x='-120+mod(36*t,120)':y={H - 68}:format=rgb[c2];
color={LIME}:s={width}x8:r={FPS}:d={n}[bar];
color=black:s={width}x8:r={FPS}:d={n},format=gray,
 geq=lum='255*lte(abs(X-W/2+0.5),W/2*{ease('T', start, 1.2)})'[bm];
[bar][bm]alphamerge[rule];
[c2][rule]overlay=x=(W-w)/2:y=690:format=rgb[c3];
[c3]{words},{text('BC + AI', 100, 730, WHITE, start + 0.3, 30)},
 {text('FILM CLUB', 72, 855, LIME, start + 0.6, 30)},
 noise=alls=3:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[v]
"""
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-filter_complex", graph.replace("\n", ""),
         "-map", "[v]", "-t", str(n), "-r", str(FPS), "-c:v", "libx264", "-preset", "slow",
         "-crf", "23", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-movflags", "+faststart",
         str(HERE / b["out"])], check=True)
    print("wrote", b["out"])


if __name__ == "__main__":
    with ThreadPoolExecutor() as pool:
        list(pool.map(build, BUMPERS))
