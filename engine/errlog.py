"""统一的失败摘要：控制台只打关键信息，完整日志落盘。

设计目标（用户要求）：
  - 精简：一次失败只打十几行，不刷屏；
  - 具体：说清哪一步、什么错、平台返回了什么；
  - 可追溯：完整输出写到 work/logs/，需要深挖时再打开；
  - 可学习：每行标明阶段和内部动作，用户看得多了就明白流程。
"""
import datetime
import os
import re

DATA = os.path.abspath(os.environ.get("VTD_DATA_DIR") or os.path.join(os.path.expanduser("~"), ".dsh-video-to-doc"))
LOG_DIR = os.path.join(DATA, "logs")

KEY_PAT = re.compile(
    r"(ERROR|Error|error|失败|拒绝|拒绝访问|403|401|404|412|timeout|Timeout|"
    r"getaddrinfo|Permission|WinError|Traceback|not found|No such)", re.I)


def open_log(name):
    os.makedirs(LOG_DIR, exist_ok=True)
    path = os.path.join(LOG_DIR, f"{datetime.datetime.now():%Y%m%d-%H%M%S}-{name}.log")
    return path


def append(path, text):
    try:
        with open(path, "a", encoding="utf-8", errors="replace") as f:
            f.write(text)
    except Exception:
        pass


def key_lines(lines, limit=6):
    """从日志尾部挑出最能说明问题的几行。"""
    picked = []
    for line in lines:
        s = line.strip()
        if not s:
            continue
        if KEY_PAT.search(s) and s not in picked:
            picked.append(s[:200])
        if len(picked) >= limit:
            break
    if not picked:
        tail = [l.strip() for l in lines if l.strip()][-3:]
        picked = [t[:200] for t in tail]
    return picked


def hint_for(lines, stage_hint):
    """按日志里的关键词给出更具体的建议，让摘要能直接指导下一步。"""
    text = "\n".join(lines)
    rules = [
        ("404", "链接本身失效：视频可能已删除、设为私密，或链接复制不完整。"),
        ("Unsupported URL", "这个站点 yt-dlp 不认识，需要专用抓取脚本（B站/小红书/抖音各有实现）。"),
        ("Fresh cookies", "登录态失效：重新导出 cookie（抖音/小红书），或改用录屏。"),
        ("403", "平台拒绝访问：多为风控或登录态缺失，先更新 cookie 再试。"),
        ("412", "平台风控拦截：降低频率、稍后重试，或更新 cookie。"),
        ("getaddrinfo", "DNS 解析失败：检查网络，或稍等后重试。"),
        ("No space", "磁盘空间不足：清掉 work 下的音频再跑。"),
        ("MemoryError", "内存不足：换 SenseVoice 或分段处理。"),
        ("ModuleNotFoundError", "缺少 Python 依赖：重新运行面板里的「准备引擎」，或检查 venv 是否完整。"),
    ]
    for key, hint in rules:
        if key.lower() in text.lower():
            return hint
    return stage_hint


def report(stage, what, error=None, detail_lines=None, hint=None, log_path=None):
    """打印一次失败摘要。"""
    bar = "─" * 46
    print()
    print(bar)
    print(f"✗ 失败于：{stage}")
    print(f"  这一步做什么：{what}")
    if error:
        print(f"  错误：{type(error).__name__}: {str(error)[:180]}")
    if detail_lines:
        print("  平台/程序的原始信息：")
        for line in detail_lines[:6]:
            print(f"    · {line}")
    if hint:
        print(f"  建议：{hint}")
    if log_path:
        print(f"  完整日志：{log_path}")
    print(bar)


def stage_line(stage, what):
    """开始一个阶段时打一行，让用户知道现在在做什么。"""
    print(f"→ {stage}：{what}", flush=True)
