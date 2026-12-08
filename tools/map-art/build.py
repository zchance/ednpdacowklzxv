"""Shrink the checked pictures into the app: <raw_dir>/<id>.png -> games/img/map/<id>.webp
Also writes games/js/map/pics.js, the list the app uses to save every picture for offline play.
Usage: python build.py <raw_dir> <games_dir> [id ...]"""
import sys, os, json
from PIL import Image
raw, games, only = sys.argv[1], sys.argv[2], sys.argv[3:]
out = os.path.join(games, "img", "map"); os.makedirs(out, exist_ok=True)
SIZE = [("map_", 1280), ("L", 768), ("p_", 384), ("ic_", 256), ("i_", 256), ("", 512)]
total = 0
for f in sorted(os.listdir(raw)):
    k = f[:-4]
    if not f.endswith(".png") or (only and k not in only): continue
    w = next(v for p, v in SIZE if k.startswith(p)); im = Image.open(os.path.join(raw, f)).convert("RGB")
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); dst = os.path.join(out, k + ".webp"); im.save(dst, "WEBP", quality=80, method=6); total += os.path.getsize(dst)
ids = sorted(f[:-5] for f in os.listdir(out) if f.endswith(".webp"))
head = "/* made by tools/map-art/build.py: every painted picture in img/map/, so the app can save them for offline play */"
with open(os.path.join(games, "js", "map", "pics.js"), "w", encoding="utf-8", newline=chr(10)) as fh:
    fh.write(head + chr(10) + "(function (LG) { LG.mapPics = " + json.dumps(ids) + "; })(window.LG = window.LG || {});" + chr(10))
print("built", len(ids), "files,", round(total / 1024), "KB this run")
