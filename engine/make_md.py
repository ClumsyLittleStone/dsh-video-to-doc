"""Render a segments JSON as a verbatim Markdown transcript.

断句规则（与 skills/video-to-doc/SKILL.md 的「整句规则」一致）：
  1. 一个时间戳 = 一个完整意思的句子；
  2. 句末必须是 。！？ 或英文句号；
  3. 不以逗号/顿号/分号/冒号结尾，不以连词结尾；
  4. 不把词切成两半（如「化学」+「工程师」）；
  5. 中文一句 20–60 字，超长优先在逗号处切。

中文 ASR 几乎不输出标点，所以这里按长度 + 语气词 + 连词 + 断词启发式合并；
脚本只能保证机械规则，语义是否完整仍需人工复核。

Usage: python make_md.py <segments.json> <out.md> --title T [--url U] [--engine E]
                         [--platform P] [--no-merge] [--min-chars 20] [--max-chars 60]
                         [--strict]
"""
import argparse
import datetime
import json
import sys

SENT_END = "。！？!?…."
CLAUSE_END = "，、；：,;:"
CONJ = ("所以", "但是", "因为", "而且", "可是", "然后", "如果", "虽然", "就是",
        "于是", "并且", "不过", "或者", "以及", "因此", "然而", "其实", "比如",
        "至于", "除了", "随着", "由于")
# 常见“词尾字”：下一段以这些字开头时，很可能和上一段拼成一个词
WORD_TAIL_HINTS = "员师家学者性化度力们的地得着过很更最和与及或"


def is_cjk(ch):
    return "\u4e00" <= ch <= "\u9fff" or ch in "，。！？、；：“”‘’（）《》"


def is_wordish(ch):
    return is_cjk(ch) or ch.isdigit()


def ts(sec):
    sec = int(round(float(sec)))
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def join(a, b):
    if not a:
        return b
    if not b:
        return a
    if a[-1] in SENT_END or a[-1] in CLAUSE_END:
        return a + b
    if is_wordish(a[-1]) and is_wordish(b[0]):
        return a + "，" + b
    if is_cjk(a[-1]) and is_cjk(b[0]):
        return a + "，" + b
    return a + " " + b


def close_sentence(text):
    text = text.strip()
    if not text:
        return text
    if text[-1] in SENT_END:
        return text
    # 以逗号/顿号/分号收尾时，替换成句号，避免出现「，。」
    if text[-1] in CLAUSE_END:
        return text[:-1].rstrip() + "。"
    if text[-1].isascii() and not is_cjk(text[-1]):
        return text + "."
    return text + "。"


def ends_with_conj(text):
    return any(text.endswith(c) for c in CONJ)


def looks_like_word_tail(prev_text, next_text):
    """下一段开头是不是上一段那个词的延续。"""
    if not prev_text or not next_text:
        return False
    nxt = next_text.lstrip()
    if not nxt or not is_cjk(nxt[0]):
        return False
    # 下一段很短（不足 8 字）且不以标点结尾 → 很可能是半句/词尾
    if len(nxt) < 8 and nxt[-1] not in SENT_END:
        return True
    # 下一段以常见词尾字开头，且上一段不以句末标点结尾
    if nxt[0] in WORD_TAIL_HINTS and prev_text[-1] not in SENT_END:
        return True
    return False


def cut_at_comma(buf, max_chars):
    """超长时优先在逗号处切，切点至少过半。"""
    cut = max(buf.rfind("，"), buf.rfind("；"), buf.rfind(","))
    if cut >= max_chars * 0.5:
        return buf[:cut + 1], buf[cut + 1:].lstrip()
    return None, None


def merge_segments(segs, min_chars=20, max_chars=60):
    particles = "了呢吗吧啊呀嘛哦"
    out = []
    buf, start = "", None
    for idx, seg in enumerate(segs):
        text = (seg.get("text") or "").strip()
        if not text:
            continue
        if start is None:
            start = seg["start"]
        buf = join(buf, text)

        long_enough = len(buf) >= min_chars
        ends_naturally = (text[-1] in SENT_END or text[-1] in particles) and not ends_with_conj(text)
        if ends_naturally and long_enough:
            out.append({"start": start, "end": seg["end"], "text": close_sentence(buf)})
            buf, start = "", None
            continue

        if len(buf) >= max_chars:
            # 1) 优先在逗号处切
            head, tail = cut_at_comma(buf, max_chars)
            if head:
                out.append({"start": start, "end": seg["end"], "text": close_sentence(head)})
                buf, start = tail, seg["end"]
                continue
            # 2) 下一段可能是词尾 → 再吞一段
            nxt = segs[idx + 1].get("text", "").strip() if idx + 1 < len(segs) else ""
            if looks_like_word_tail(buf, nxt):
                continue
            # 3) 否则在当前位置收句
            out.append({"start": start, "end": seg["end"], "text": close_sentence(buf)})
            buf, start = "", None

    if buf.strip():
        out.append({"start": start, "end": segs[-1]["end"] if segs else 0,
                    "text": close_sentence(buf)})
    return out


def health_check(sents):
    """机械规则自检：返回问题列表。"""
    issues = []
    bad_end = [s for s in sents if s["text"].rstrip()[-1] in CLAUSE_END]
    if bad_end:
        issues.append(f"{len(bad_end)} 句以逗号/顿号/分号结尾")
    conj_end = [s for s in sents if ends_with_conj(s["text"].rstrip("。！？.!?"))]
    if conj_end:
        issues.append(f"{len(conj_end)} 句以连词结尾")
    lengths = [len(s["text"]) for s in sents] or [0]
    avg = sum(lengths) / len(lengths)
    if avg < 8:
        issues.append(f"平均句长仅 {avg:.0f} 字，可能切得太碎")
    if avg > 120:
        issues.append(f"平均句长 {avg:.0f} 字，可能太长")
    return issues, avg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("segments")
    ap.add_argument("out")
    ap.add_argument("--title", default="视频口播稿")
    ap.add_argument("--url", default="")
    ap.add_argument("--engine", default="faster-whisper")
    ap.add_argument("--platform", default="")
    ap.add_argument("--no-merge", action="store_true")
    ap.add_argument("--min-chars", type=int, default=20)
    ap.add_argument("--max-chars", type=int, default=60)
    ap.add_argument("--strict", action="store_true", help="自检不通过时返回非零退出码")
    args = ap.parse_args()

    with open(args.segments, encoding="utf-8") as f:
        raw = json.load(f)
    segs = raw if args.no_merge else merge_segments(raw, args.min_chars, args.max_chars)

    total = raw[-1]["end"] if raw else 0
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")

    lines = ["---"]
    lines.append(f'title: "{args.title}"')
    if args.url:
        lines.append(f'source: "{args.url}"')
    if args.platform:
        lines.append(f'platform: "{args.platform}"')
    lines.append(f'duration: "{ts(total)}"')
    lines.append(f'sentences: {len(segs)}')
    lines.append(f'raw_segments: {len(raw)}')
    lines.append(f'engine: "{args.engine}"')
    lines.append(f'extracted_at: "{now}"')
    lines.append("---")
    lines.append("")
    lines.append(f"# {args.title}")
    lines.append("")
    meta = f"> 时长 {ts(total)}　｜　{len(segs)} 句　｜　{args.engine}"
    if args.url:
        meta += f"　｜　[来源]({args.url})"
    lines.append(meta)
    lines.append("")
    lines.append("---")
    lines.append("")
    for seg in segs:
        lines.append(f"**[{ts(seg['start'])}]** {seg['text']}")
        lines.append("")

    with open(args.out, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines).rstrip() + "\n")

    issues, avg = health_check(segs)
    print(f"saved {args.out} ({len(raw)} segments -> {len(segs)} sentences, avg {avg:.0f} chars)")
    if issues:
        print("自检提示: " + "; ".join(issues))
        if args.strict:
            sys.exit(1)
    else:
        print("自检通过: 句末标点、长度均正常")


if __name__ == "__main__":
    main()
