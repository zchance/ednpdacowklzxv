"""Contact sheets for checking pictures by eye. Usage: python sheet.py <raw_dir> <out_dir> [prefix ...]
Each sheet holds up to 12 pictures (4 x 3) with the id under each; set SHEET_COLS=3 SHEET_N=6 for a closer look. Sheets are for choosing between tries only: a picture is passed one at a time at full size (QA-3)."""
import sys, os
from PIL import Image, ImageDraw
raw, out, pre = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out, exist_ok=True)
names = sorted(f[:-4] for f in os.listdir(raw) if f.endswith(".png") and (not pre or any(f.startswith(p) for p in pre)))
C = int(os.environ.get("SHEET_COLS", 4)); N = int(os.environ.get("SHEET_N", 12)); W = 1600 // C; H = int(W * 0.82)   # SHEET_COLS=3 SHEET_N=6 for a close look
for s in range(0, len(names), N):
    part = names[s:s + N]; sheet = Image.new("RGB", (W * C, H * ((len(part) + C - 1) // C)), "white"); d = ImageDraw.Draw(sheet)
    for i, n in enumerate(part):
        im = Image.open(os.path.join(raw, n + ".png")).convert("RGB"); im.thumbnail((W - 8, H - 30))
        x, y = (i % C) * W, (i // C) * H; sheet.paste(im, (x + (W - im.width) // 2, y + 2)); d.text((x + 8, y + H - 24), n, fill="black")
    p = os.path.join(out, "sheet_%s_%02d.jpg" % ("_".join(pre) or "all", s // N)); sheet.save(p, quality=88); print(p)
