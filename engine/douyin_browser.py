"""Download a Douyin video by letting a real Edge page request it, then muxing DASH tracks.

Usage: python douyin_browser.py <video_id_or_url> <cookies.json> <outdir>
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request

from playwright.sync_api import sync_playwright

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
SAME_SITE = {"no_restriction": "None", "lax": "Lax", "strict": "Strict", "unspecified": "Lax", "None": "None"}
def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


FFMPEG = ffmpeg_exe()


def load_cookies(path):
    data = json.load(open(path, encoding="utf-8"))
    if isinstance(data, dict):
        data = data.get("cookies") or []
    out = []
    for c in data:
        domain = str(c.get("domain", "")).lower().lstrip(".")
        if not domain or not any(domain == d or domain.endswith("." + d)
                                 for d in ("douyin.com", "iesdouyin.com", "amemv.com")):
            continue
        item = {
            "name": c.get("name", ""),
            "value": str(c.get("value", "")),
            "domain": c["domain"],
            "path": c.get("path") or "/",
            "httpOnly": bool(c.get("httpOnly")),
            "secure": bool(c.get("secure")),
        }
        exp = c.get("expirationDate")
        item["expires"] = float(exp) if exp else -1
        ss = SAME_SITE.get(str(c.get("sameSite", "")).capitalize())
        if ss:
            item["sameSite"] = ss
        out.append(item)
    return out


def download(url, dst, cookie_header):
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Referer": "https://www.douyin.com/",
        "Cookie": cookie_header,
        "Accept": "*/*",
        "Range": "bytes=0-",
    })
    t = time.time()
    with urllib.request.urlopen(req, timeout=180) as r, open(dst, "wb") as f:
        n = 0
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
            n += len(chunk)
    print(f"  {os.path.basename(dst)}: {n/1e6:.1f} MB in {time.time()-t:.0f}s", flush=True)
    return n


def main():
    title_only = "--title-only" in sys.argv
    args = [a for a in sys.argv[1:] if a != "--title-only"]
    src = args[0] if args else ""
    cookie_json = args[1] if len(args) > 1 else ""
    outdir = args[2] if len(args) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "work", "tmp", "douyin-title")
    if src.startswith("http"):
        target = src
        vid = src.rstrip("/").split("/")[-1].split("?")[0]
    else:
        vid = src
        target = f"https://www.douyin.com/video/{vid}"
    os.makedirs(outdir, exist_ok=True)

    urls = {"video": [], "audio": []}

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(user_agent=UA, viewport={"width": 1280, "height": 800})
        cookies = load_cookies(cookie_json) if cookie_json and os.path.exists(cookie_json) else []
        ctx.add_cookies(cookies)
        page = ctx.new_page()

        def on_request(req):
            u = req.url
            if "douyinvod" not in u:
                return
            if "media-video" in u:
                urls["video"].append(u)
            elif "media-audio" in u:
                urls["audio"].append(u)

        page.on("request", on_request)
        page.goto(target, wait_until="domcontentloaded", timeout=20000 if title_only else 60000)
        page.wait_for_timeout(5000 if title_only else 6000)

        try:
            page_meta = page.evaluate("""() => {
              const pick = (sel) => {
                const n = document.querySelector(sel);
                return n ? (n.content || n.textContent || '') : '';
              };
              return {
                title: document.title || '',
                og: pick('meta[property="og:title"]'),
                desc: pick('meta[name="description"]'),
                h1: pick('h1'),
              };
            }""")
        except Exception:
            page_meta = {}

        if title_only:
            print(json.dumps(page_meta, ensure_ascii=False), flush=True)
            browser.close()
            return

        try:
            with open(os.path.join(outdir, "meta.json"), "w", encoding="utf-8") as fh:
                json.dump(page_meta, fh, ensure_ascii=False)
        except Exception:
            pass

        attempts = 0
        while not urls["video"] and attempts < 3:
            attempts += 1
            print(f"  nudge attempt {attempts}", flush=True)
            try:
                page.mouse.click(640, 400)
            except Exception:
                pass
            try:
                page.evaluate("document.querySelectorAll('video').forEach(v => { v.muted = true; v.play().catch(() => {}); })")
            except Exception:
                pass
            page.wait_for_timeout(6000)
            if not urls["video"]:
                page.reload(wait_until="domcontentloaded")
                page.wait_for_timeout(7000)

        cookie_header = "; ".join(f"{c['name']}={c['value']}" for c in cookies)
        browser.close()

    if not urls["video"]:
        print("no video stream captured")
        sys.exit(2)

    def br(u):
        m = re.search(r"[?&]br=(\d+)", u)
        return int(m.group(1)) if m else 0

    video = max(urls["video"], key=br)
    print("video stream br=%d, audio streams=%d" % (br(video), len(urls["audio"])), flush=True)

    vpath = os.path.join(outdir, "video.mp4")
    download(video, vpath, cookie_header)

    out = os.path.join(outdir, "douyin.mp4")
    if urls["audio"]:
        apath = os.path.join(outdir, "audio.mp4")
        download(urls["audio"][0], apath, cookie_header)
        subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
                        "-i", vpath, "-i", apath, "-c", "copy", out], check=True)
        print("muxed ->", out)
    else:
        os.replace(vpath, out)
        print("no audio track captured ->", out)


if __name__ == "__main__":
    main()
