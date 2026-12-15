import json, random, math, os
from PIL import Image, ImageDraw

random.seed(42)
NAVY = (13, 27, 42); DEEP = (8, 18, 32); PAPER = (243, 235, 220)
WARM = (232, 220, 198); LIME = (182, 235, 0)

def navy_grad(w, h, c1=DEEP, c2=NAVY):
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h
        col = tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))
        d.line([(0, y), (w, y)], fill=col)
    return im

def paper_grad(w, h):
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h
        col = tuple(int(a + (b - a) * t) for a, b in zip(WARM, PAPER))
        d.line([(0, y), (w, y)], fill=col)
    return im

def grain(im, amt=8):
    px = im.load(); w, h = im.size
    for _ in range(w * h // 40):
        x = random.randrange(w); y = random.randrange(h)
        r, g, b = px[x, y]; n = random.randint(-amt, amt)
        px[x, y] = (max(0, min(255, r + n)), max(0, min(255, g + n)), max(0, min(255, b + n)))
    return im

def lime_dots(im, n):
    d = ImageDraw.Draw(im); w, h = im.size
    for _ in range(n):
        x = random.randrange(w); y = random.randrange(h)
        if 0.3 * h < y < 0.75 * h and 0.1 * w < x < 0.9 * w:
            r = random.choice([2, 2, 3])
            d.ellipse([x - r, y - r, x + r, y + r], fill=LIME)
    return im

os.makedirs('submissions/ART-01', exist_ok=True)
SIZES = [(1080, 1350)] * 6 + [(1920, 1080)] * 6
names = ['plate-01-navy-grain.png','plate-02-paper-texture.png','plate-03-navy-gradient.png',
         'plate-04-paper-warmth.png','plate-05-navy-dots.png','plate-06-deep-night.png',
         'plate-07-coastal-haze.png','plate-08-paper-field.png','plate-09-navy-ridge.png',
         'plate-10-paper-light.png','plate-11-navy-data.png','plate-12-lime-spark.png']

for (w, h), name in zip(SIZES, names):
    if 'paper-texture' in name:
        im = paper_grad(w, h); im = grain(im, 6)
    elif 'dots' in name:
        im = navy_grad(w, h); lime_dots(im, 40)
    elif 'night' in name:
        im = Image.new('RGB', (w, h), DEEP); im = grain(im, 10)
    elif 'coastal' in name:
        im = paper_grad(w, h); d = ImageDraw.Draw(im)
        for i in range(6):
            y = int(h * (0.55 + 0.07 * i)); col = (200 - i * 20, 210 - i * 15, 215 - i * 10)
            pts = [(x, y + int(12 * math.sin(x / w * 4 + i))) for x in range(0, w, 8)]
            d.line(pts, fill=col, width=3)
        im = grain(im, 5)
    elif 'ridge' in name:
        im = navy_grad(w, h); d = ImageDraw.Draw(im)
        pts = [(x, int(h * 0.6 + 40 * math.sin(x / w * 6))) for x in range(0, w, 6)]
        d.line(pts, fill=(90, 120, 150), width=4)
        pts2 = [(x, int(h * 0.7 + 25 * math.sin(x / w * 8 + 1))) for x in range(0, w, 6)]
        d.line(pts2, fill=(60, 85, 110), width=3)
    elif 'light' in name:
        im = paper_grad(w, h); d = ImageDraw.Draw(im)
        cx, cy = w // 2, int(h * 0.4)
        for r in range(min(w, h) // 2, 0, -8):
            a = max(0, 60 - r // 10)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, a))
        im = grain(im, 4)
    elif 'data' in name:
        im = navy_grad(w, h); d = ImageDraw.Draw(im)
        for i in range(18):
            x = random.randrange(int(w * 0.05), int(w * 0.9))
            y = random.randrange(int(h * 0.35), int(h * 0.7))
            ln = random.randint(20, 90)
            col = LIME if random.random() < 0.15 else (80, 110, 140)
            d.line([(x, y), (x + ln, y)], fill=col, width=2)
    elif 'spark' in name:
        im = navy_grad(w, h, (8, 18, 32), (20, 35, 55)); lime_dots(im, 60)
    else:
        im = navy_grad(w, h); im = grain(im, 7)
    im.save(f'submissions/ART-01/{name}', optimize=True)

print("done", len(names))