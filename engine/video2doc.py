"""video2doc: one command from a video link (or local recording) to a timestamped Markdown transcript.

Pipeline: download audio -> 16k mono wav -> ASR -> merge sentences -> Markdown.

Everything is written under VTD_DATA_DIR (default: ~/.dsh-video-to-doc):
  work/    intermediate audio, wav and segment JSON
  output/  final .md files
  logs/    full logs when a stage fails

Usage:
  python video2doc.py <url-or-file> [--engine auto|sensevoice|whisper]
                      [--lang zh|en] [--page N] [--title TITLE]
                      [--url SOURCE_URL] [--platform NAME] [--out FILE]
"""
import argparse
import collections
import os
import re
import subprocess
import sys
import time

ENGINE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.abspath(os.environ.get("VTD_DATA_DIR") or os.path.join(os.path.expanduser("~"), ".dsh-video-to-doc"))
WORK = os.path.join(DATA, "work")
OUTPUT = os.path.join(DATA, "output")
MODELS = os.path.join(DATA, "models")
TMP = os.path.join(WORK, "tmp")

sys.path.insert(0, ENGINE)
import errlog  # noqa: E402

WHISPER_MODEL = os.path.join(MODELS, "whisper-turbo")
SV_ROOT = os.path.join(MODELS, "sv")


class StageError(RuntimeError):
    """A pipeline stage failed; carries context for the short failure report."""

    def __init__(self, stage, what, rc, tail, log, cmd=None):
        super().__init__(f"{stage} 失败（返回码 {rc}）")
        self.stage = stage
        self.what = what
        self.rc = rc
        self.tail = tail
        self.log = log
        self.cmd = cmd or []


HINTS = {
    "下载音频": "多为登录态或平台风控：抖音/小红书需要 cookie，B站偶发限流可稍后重试。",
    "转换音频": "源文件可能损坏或不是音视频；确认文件能正常播放。",
    "语音转写": "检查模型目录是否存在、内存是否够用；长音频耗时较长属正常。",
    "生成文档": "检查 output 目录是否可写、磁盘是否已满。",
}


def ffmpeg_exe():
    """Use the ffmpeg binary shipped by the imageio-ffmpeg wheel."""
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def sensevoice_model_dir():
    if not os.path.isdir(SV_ROOT):
        return SV_ROOT
    if os.path.exists(os.path.join(SV_ROOT, "tokens.txt")):
        return SV_ROOT
    for name in sorted(os.listdir(SV_ROOT)):
        path = os.path.join(SV_ROOT, name)
        if os.path.isdir(path) and os.path.exists(os.path.join(path, "tokens.txt")):
            return path
    return SV_ROOT


def run(cmd, stage="执行", what="", env_extra=None):
    """Run one child command, keep its full output in a log, show only stage lines."""
    env = dict(os.environ)
    env["VTD_DATA_DIR"] = DATA
    env["PYTHONUTF8"] = "1"
    env["PYTHONUNBUFFERED"] = "1"
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    os.makedirs(TMP, exist_ok=True)
    env["TMP"] = env["TEMP"] = env["TMPDIR"] = TMP
    if env_extra:
        env.update(env_extra)

    log = errlog.open_log(stage)
    errlog.stage_line(stage, what or " ".join(cmd[:3]))
    errlog.append(log, " ".join(cmd) + "\n")

    p = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=env,
    )
    tail = collections.deque(maxlen=80)
    last_note = time.time()
    for line in p.stdout:
        errlog.append(log, line)
        tail.append(line)
        if time.time() - last_note > 20:
            print("   …仍在运行", flush=True)
            last_note = time.time()
    rc = p.wait()
    if rc != 0:
        raise StageError(stage, what, rc, list(tail), log, cmd)
    print(f"   ✓ {stage}完成", flush=True)


def safe_name(value):
    value = re.sub(r'[\\/:*?"<>|]+', "_", value)
    return value.strip()[:80] or "video"


def bilibili_id(url):
    match = re.search(r"(BV[0-9A-Za-z]{10})", url)
    return match.group(1) if match else None


def detect_platform(src):
    text = (src or "").lower()
    if "bilibili.com" in text or "b23.tv" in text:
        return "bilibili"
    if "xiaohongshu.com" in text or "xhslink" in text:
        return "xiaohongshu"
    if "douyin.com" in text:
        return "douyin"
    if "toutiao.com" in text or "ixigua.com" in text:
        return "toutiao"
    if "youtube.com" in text or "youtu.be" in text:
        return "youtube"
    if text.startswith("http"):
        return "web"
    return "local"


def get_audio(src, page, title_arg):
    """Return (audio_path, title)."""
    if os.path.exists(src):
        title = title_arg or os.path.splitext(os.path.basename(src))[0]
        return src, title

    if bilibili_id(src):
        bv = bilibili_id(src)
        outdir = os.path.join(WORK, bv)
        os.makedirs(outdir, exist_ok=True)
        audio = os.path.join(outdir, f"p{page:02d}.m4a")
        if not os.path.exists(audio):
            run(
                [sys.executable, os.path.join(ENGINE, "bili_audio.py"), bv, str(page), outdir],
                stage="下载音频",
                what=f"B站 {bv} 第 {page} 讲音频",
            )
        return audio, title_arg or f"{bv}_p{page:02d}"

    outdir = os.path.join(WORK, "dl")
    os.makedirs(outdir, exist_ok=True)
    base = [
        sys.executable, "-m", "yt_dlp", "--no-playlist",
        "-f", "bestaudio/best",
        "-o", os.path.join(outdir, "%(title)s.%(ext)s"),
    ]
    last_error = None
    try:
        run(base + [src],
            stage="下载音频", what="用 yt-dlp 取音频")
        last_error = None
    except StageError as error:
        last_error = error
        print("   （该链接需要登录态；请在插件外先导出为本地文件，或使用对应平台）", flush=True)
    if last_error is not None:
        raise last_error

    files = sorted(
        (os.path.join(outdir, name) for name in os.listdir(outdir)),
        key=os.path.getmtime,
    )
    if not files:
        raise StageError("下载音频", "yt-dlp 没有产出音频文件", 1, [], "")
    audio = files[-1]
    return audio, title_arg or os.path.splitext(os.path.basename(audio))[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source")
    ap.add_argument("--out")
    ap.add_argument("--engine", default="auto", choices=["auto", "sensevoice", "whisper"])
    ap.add_argument("--lang", default=None)
    ap.add_argument("--page", type=int, default=1)
    ap.add_argument("--title", default=None)
    ap.add_argument("--format", default="md", choices=["md"])
    ap.add_argument("--platform", default="")
    ap.add_argument("--url", default="")
    args = ap.parse_args()

    os.makedirs(WORK, exist_ok=True)
    os.makedirs(OUTPUT, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)

    src = args.source
    platform = args.platform or detect_platform(src)

    audio, title = get_audio(src, args.page, args.title)

    wav = os.path.splitext(audio)[0] + ".wav"
    if not os.path.exists(wav):
        run(
            [ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-y", "-i", audio,
             "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav],
            stage="转换音频",
            what="转成 16k 单声道 wav",
        )

    explicit_lang = args.lang
    lang = args.lang or ("zh" if re.search(r"[\u4e00-\u9fff]", title) else "en")
    engine = args.engine
    if engine == "auto":
        # Pick whichever model the user actually prepared.
        if os.path.exists(os.path.join(WHISPER_MODEL, "model.bin")):
            engine = "whisper"
        elif os.path.exists(os.path.join(sensevoice_model_dir(), "tokens.txt")):
            engine = "sensevoice"
        else:
            engine = "whisper"
    seg_json = os.path.splitext(wav)[0] + f".{engine}.json"

    if engine == "sensevoice":
        run(
            [sys.executable, os.path.join(ENGINE, "transcribe.py"), wav,
             sensevoice_model_dir(), seg_json, "--threads", "8", "--lang", lang],
            stage="语音转写",
            what="SenseVoice 识别（中文高速）",
        )
    else:
        run(
            [sys.executable, os.path.join(ENGINE, "whisper_transcribe.py"), wav,
             WHISPER_MODEL, seg_json, "--threads", "8"] + (["--lang", explicit_lang] if explicit_lang else []),
            stage="语音转写",
            what="Whisper 识别（自动语种）",
        )

    out = args.out or os.path.join(OUTPUT, safe_name(title) + ".md")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    source_url = args.url or (src if src.startswith("http") else "")
    run(
        [sys.executable, os.path.join(ENGINE, "make_md.py"), seg_json, out,
         "--title", title, "--url", source_url,
         "--engine", engine, "--platform", platform],
        stage="生成文档",
        what="合并整句并写出 Markdown",
    )
    print(f"\nDONE -> {out}")


if __name__ == "__main__":
    try:
        main()
    except StageError as e:
        errlog.report(
            e.stage,
            e.what,
            error=RuntimeError(f"返回码 {e.rc}"),
            detail_lines=errlog.key_lines(e.tail),
            hint=errlog.hint_for(e.tail, HINTS.get(e.stage, "把完整日志发我，我来定位。")),
            log_path=e.log,
        )
        sys.exit(1)
    except Exception as e:  # unexpected errors also get the short report
        errlog.report(
            "未预期阶段",
            "处理过程中出现脚本没有预料到的错误",
            error=e,
            hint="把这条信息和日志一起发我，我来修。",
            log_path=None,
        )
        sys.exit(1)
