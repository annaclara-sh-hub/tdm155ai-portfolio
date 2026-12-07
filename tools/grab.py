"""Grab one still per moment: python3 -I grab.py videos.json out_dir
videos.json: [{slug, youtube_id, moments:[{t:"m:ss"}]}]. Writes <slug>-<n>.jpg (1280 wide, JPEG) and prints a report.
Only single frames are saved; the stream is read, not downloaded."""
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor

videos = json.load(open(sys.argv[1])); out = sys.argv[2]
os.makedirs(out, exist_ok=True)

def secs(t):
    parts = [int(p) for p in str(t).split(":")]
    s = 0
    for p in parts: s = s * 60 + p
    return s

def one(v):
    res = []
    try:
        url = subprocess.run(["yt-dlp", "-q", "--no-warnings", "-g", "-f", "bv*[height<=720][ext=mp4]/bv*[height<=720]/b",
                              f"https://www.youtube.com/watch?v={v['youtube_id']}"], capture_output=True, text=True, timeout=90).stdout.split("\n")[0]
    except Exception as e:
        return [(v["slug"], None, f"no stream: {e}")]
    if not url.startswith("http"):
        return [(v["slug"], None, "no stream")]
    for i, m in enumerate(v["moments"], 1):
        f = f"{out}/{v['slug']}-{i}.jpg"
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(secs(m["t"])), "-i", url, "-frames:v", "1",
                            "-vf", "scale=1280:-2", "-q:v", "4", f], capture_output=True, text=True, timeout=120)
        res.append((v["slug"], m["t"], "ok" if os.path.exists(f) and os.path.getsize(f) > 2000 else "fail " + r.stderr[-200:]))
    return res

with ThreadPoolExecutor(4) as ex:
    for rows in ex.map(one, videos):
        for row in rows: print(*row)
