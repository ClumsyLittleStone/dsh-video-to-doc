"""Convert a J2TEAM / EditThisCookie style JSON export into Netscape cookies.txt."""
import json
import sys


def main():
    src, dst = sys.argv[1], sys.argv[2]
    data = json.load(open(src, encoding="utf-8"))
    if isinstance(data, dict):
        data = data.get("cookies") or []
    lines = ["# Netscape HTTP Cookie File", ""]
    n = 0
    for c in data:
        dom = c.get("domain") or ""
        if not dom:
            continue
        path = c.get("path") or "/"
        secure = "TRUE" if c.get("secure") else "FALSE"
        exp = c.get("expirationDate")
        exp = int(exp) if exp else 0
        val = str(c.get("value") or "")
        if any(ord(ch) < 32 or ord(ch) == 127 for ch in val):
            continue
        try:
            val.encode("latin-1")
        except UnicodeEncodeError:
            continue
        flag = "TRUE" if dom.startswith(".") else "FALSE"
        lines.append("\t".join([dom, flag, path, secure, str(exp), c.get("name", ""), val]))
        n += 1
    open(dst, "w", encoding="utf-8", newline="\n").write("\n".join(lines) + "\n")
    print(f"{n} cookies -> {dst}")


if __name__ == "__main__":
    main()
