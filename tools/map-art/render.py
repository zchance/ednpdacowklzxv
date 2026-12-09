"""Render the Adventure Map pictures with local FLUX (ComfyUI at 127.0.0.1:8188).
Usage: python render.py <list.json> <out_dir> [id ...] [--seed-bump N] [--cand]
--cand saves each as <id>__<N>.png (a candidate to pick from by eye) and leaves <id>.png alone.
Each picture: prompt = its description + the list's _style; size from _size by id prefix; seed from the id
(stable), plus --seed-bump to try again. A list may give "_style_<prefix>" for the ids that start with that prefix. Skips pictures already in out_dir unless ids are named."""
import json, sys, os, time, zlib, urllib.request, shutil
SERVER = "http://127.0.0.1:8188"
OUT_ROOT = r"E:\ComfyUI_windows_portable\ComfyUI\output"
def wf(prompt, w, h, seed, prefix):
    return {"3": {"class_type": "KSampler", "inputs": {"seed": seed, "steps": 4, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0, "model": ["4", 0], "positive": ["6", 0], "negative": ["7", 0], "latent_image": ["5", 0]}},
            "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "flux1-schnell-fp8.safetensors"}},
            "5": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
            "6": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["4", 1]}},
            "7": {"class_type": "CLIPTextEncode", "inputs": {"text": "", "clip": ["4", 1]}},
            "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
            "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": prefix, "images": ["8", 0]}}}
def post(path, payload):
    r = urllib.request.Request(SERVER + path, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(r).read())
def get(path): return json.loads(urllib.request.urlopen(SERVER + path).read())
def main():
    a = sys.argv[1:]; bump = 0
    if "--seed-bump" in a: i = a.index("--seed-bump"); bump = int(a[i + 1]); del a[i:i + 2]
    tag = ("__%d" % bump) if "--cand" in a else ""
    if tag: a.remove("--cand")
    spec = json.load(open(a[0], encoding="utf-8")); out = a[1]; only = a[2:]; os.makedirs(out, exist_ok=True)
    style, sizes = spec["_style"], spec["_size"]
    for k, desc in spec.items():
        if k.startswith("_") or (only and k not in only): continue
        dst = os.path.join(out, k + tag + ".png")
        if not only and os.path.exists(dst): continue
        w, h = next((v for p, v in sizes.items() if p != "_" and k.startswith(p)), sizes["_"])
        seed = (zlib.crc32(k.encode()) + bump * 7919) % (2**31)
        pid = post("/prompt", {"prompt": wf(desc + ", " + next((v for p, v in spec.items() if p.startswith("_style_") and k.startswith(p[7:])), style), w, h, seed, "OlliesPlayground/map/" + k)})["prompt_id"]
        t = time.time()
        while True:
            hst = get("/history/" + pid)
            if pid in hst: break
            if time.time() - t > 300: raise SystemExit("timeout " + k)
            time.sleep(0.5)
        img = next(i for o in hst[pid]["outputs"].values() for i in o.get("images", []))
        shutil.copy(os.path.join(OUT_ROOT, img["subfolder"], img["filename"]), dst)
        print(k, w, h, seed, flush=True)
main()
