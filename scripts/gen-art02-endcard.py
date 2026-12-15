from PIL import Image, ImageDraw, ImageFont
import glob, os

NAVY = (13, 27, 42)
cands = ['/usr/share/fonts/noto/NotoSans-Regular.ttf',
         '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf']
font = next((p for p in cands if os.path.exists(p)), None)
if font is None:
    c = glob.glob('/usr/share/fonts/**/*Sans*.ttf', recursive=True)
    font = c[0] if c else None
print("font:", font)

W, H = 1080, 1920
im = Image.new('RGB', (W, H), NAVY)
d = ImageDraw.Draw(im)
if font:
    f = ImageFont.truetype(font, 72)
    t = "vancouver ai · bc-ai.ca"
    bbox = d.textbbox((0, 0), t, font=f)
    d.text(((W - bbox[2]) // 2, H // 2 - bbox[3] // 2 - 40), t,
           fill=(243, 235, 220), font=f)
d.rectangle([W // 2 - 120, H // 2 + 60, W // 2 + 120, H // 2 + 72],
            fill=(182, 235, 0))
im.save('/home/dominic/Projects/bcai-community-tokens/submissions/ART-02/endcard.png')
print("endcard ok")