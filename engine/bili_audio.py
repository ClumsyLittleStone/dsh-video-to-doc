"""Download the audio track of one Bilibili part using the wbi-signed playurl API."""
import http.cookiejar
import json
import subprocess
import sys
import time
import urllib.parse
import urllib.request

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
REFERER = "https://www.bilibili.com/"
_JAR = http.cookiejar.CookieJar()
_OPENER = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(_JAR))
_SEEDED = False
MIXIN_KEY_ENC_TAB = [
    46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
    33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
    61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
    36, 20, 34, 44, 52,
]


def fetch(url, referer=REFERER):
    global _SEEDED
    if not _SEEDED:
        req = urllib.request.Request("https://www.bilibili.com/", headers={"User-Agent": UA})
        try:
            _OPENER.open(req, timeout=30).read(1024)
        except Exception:
            pass
        _SEEDED = True
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Referer": referer,
        "Accept": "*/*",
        "Accept-Language": "zh-CN,zh;q=0.9",
    })
    return _OPENER.open(req, timeout=60)


def get_json(url):
    return json.loads(fetch(url).read())


def wbi_key():
    nav = get_json("https://api.bilibili.com/x/web-interface/nav")
    wbi = nav["data"]["wbi_img"]
    img = wbi["img_url"].rsplit("/", 1)[-1].split(".")[0]
    sub = wbi["sub_url"].rsplit("/", 1)[-1].split(".")[0]
    raw = img + sub
    return "".join(raw[i] for i in MIXIN_KEY_ENC_TAB)[:32]


def sign(params):
    key = wbi_key()
    params = dict(params)
    params["wts"] = int(time.time())
    params = {k: "".join(c for c in str(v) if c not in "!'()*") for k, v in params.items()}
    query = urllib.parse.urlencode(sorted(params.items()))
    import hashlib
    params["w_rid"] = hashlib.md5((query + key).encode()).hexdigest()
    return urllib.parse.urlencode(sorted(params.items()))


def video_info(bvid):
    d = get_json(f"https://api.bilibili.com/x/web-interface/view?bvid={bvid}")
    if d.get("code") != 0:
        raise SystemExit(f"view api error: {d.get('code')} {d.get('message')}")
    return d["data"]


def audio_url(aid, cid):
    q = sign({"avid": aid, "cid": cid, "qn": 0, "fnval": 16, "fourk": 1})
    d = get_json(f"https://api.bilibili.com/x/player/wbi/playurl?{q}")
    if d.get("code") != 0:
        raise SystemExit(f"playurl error: {d.get('code')} {d.get('message')}")
    dash = d["data"].get("dash") or {}
    audios = sorted(dash.get("audio") or [], key=lambda a: a.get("bandwidth", 0), reverse=True)
    if not audios:
        raise SystemExit("no dash audio stream")
    return audios[0]["baseUrl"], audios[0].get("bandwidth")


def download(url, dst):
    n = 0
    with fetch(url) as r, open(dst, "wb") as f:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
            n += len(chunk)
    return n


def main(bvid, page, outdir):
    data = video_info(bvid)
    pages = data["pages"]
    p = pages[page - 1]
    url, bw = audio_url(data["aid"], p["cid"])
    name = f"p{page:02d}"
    dst = f"{outdir}/{name}.m4a"
    size = download(url, dst)
    print(f"OK {p['part']} | {p['duration']}s | {bw/1000:.0f} kbps | {size/1e6:.1f} MB -> {dst}")


if __name__ == "__main__":
    main(sys.argv[1], int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else ".")
