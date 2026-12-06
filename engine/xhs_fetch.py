"""Fetch a 小红书 note's video URL using an exported Netscape cookie file, then download the audio.

Usage: python xhs_fetch.py <note_url> <outdir> --cookies-file <xhs.txt>
"""
import http.cookiejar
import json
import os
import re
import sys
import urllib.request
from html import unescape

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")


def fetch(url, jar):
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9",
        "Referer": "https://www.xiaohongshu.com/",
    })
    r = opener.open(req, timeout=40)
    return r.geturl(), r.read().decode("utf-8", "replace")


def pick_video_url(html):
    m = re.search(r"window\.__INITIAL_STATE__\s*=\s*(\{.*?\})\s*</script>", html, re.S)
    if m:
        raw = m.group(1).replace("undefined", "null")
        try:
            data = json.loads(raw)
        except Exception:
            data = None
        if data:
            for note in (data.get("note") or {}).get("noteDetailMap", {}).values():
                video = ((note or {}).get("note") or {}).get("video") or {}
                media = video.get("media") or {}
                for codec in ("h264", "h265", "av1"):
                    for item in media.get(codec) or []:
                        u = item.get("masterUrl") or (item.get("backupUrls") or [None])[0]
                        if u:
                            return u, (note.get("note") or {}).get("title", "")
    m = re.search(r'"masterUrl"\s*:\s*"([^"]+)"', html)
    if m:
        return m.group(1).replace("\\u002F", "/"), ""
    return None, ""


def download(url, dst):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": "https://www.xiaohongshu.com/"})
    with urllib.request.urlopen(req, timeout=120) as r, open(dst, "wb") as f:
        n = 0
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
            n += len(chunk)
    return n


def main():
    url = sys.argv[1]
    outdir = sys.argv[2]
    cookie_file = None
    if "--cookies-file" in sys.argv:
        cookie_file = sys.argv[sys.argv.index("--cookies-file") + 1]
    os.makedirs(outdir, exist_ok=True)

    if not cookie_file:
        print("ERR: 需要 --cookies-file <Netscape 文件>；公开版不会读取浏览器 cookie", flush=True)
        sys.exit(2)
    jar = http.cookiejar.MozillaCookieJar(cookie_file)
    try:
        jar.load(ignore_discard=True, ignore_expires=True)
    except Exception as error:
        print(f"ERR: 无法读取 cookie 文件：{error}", flush=True)
        sys.exit(2)
    print(f"cookies: {len(jar)} from exported file", flush=True)
    final, html = fetch(url, jar)
    print("final:", final[:100], "| bytes:", len(html), flush=True)
    if "/login" in final:
        print("ERR: redirected to login — 该浏览器未登录小红书")
        sys.exit(2)

    video_url, title = pick_video_url(html)
    if not video_url:
        print("ERR: 页面里没找到视频地址（可能是图文笔记，或页面结构变了）")
        sys.exit(3)
    if not title:
        match = re.search(r"<title>(.*?)</title>", html, re.S)
        if match:
            title = re.sub(r"\s*[-|｜]\s*小红书.*$", "", unescape(match.group(1))).strip()
    print("video:", video_url[:120], "| title:", title[:40], flush=True)

    dst = os.path.join(outdir, "xhs.mp4")
    size = download(video_url, dst)
    print(f"OK {size/1e6:.1f} MB -> {dst}")
    with open(os.path.join(outdir, "meta.json"), "w", encoding="utf-8") as f:
        json.dump({"title": title, "source": url}, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
