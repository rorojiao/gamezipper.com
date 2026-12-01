#!/usr/bin/env python3
"""R1227 — blog/pages sitemap lastmod 刷新（幂等 --check/--apply）。

背景: sitemap-blog.xml 329/330 条 lastmod 全为 2026-10-28 批量值（11-22 三拆时
未逐文件取 git 日期）；blog 页近月有多次编辑（R356/R460/R462/R484/R486 等），
sitemap-pages.xml 的 contact/casual-games 等同样滞后。Google 以 lastmod 为
re-crawl 信号，滞后 = 编辑不被感知。

规则与 gen_sitemap.py 一致: 每 URL 取底层文件最近 commit 日期（blog/pages 型）；
games 子图不动（lastmod=首次添加日期语义，gen 脚本纪律）。
"""
import re, subprocess, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ["sitemap-blog.xml", "sitemap-pages.xml"]

def latest_commit_date(rel: str) -> str | None:
    try:
        out = subprocess.check_output(
            ["git", "log", "-1", "--format=%aI", "--", rel],
            cwd=ROOT, stderr=subprocess.DEVNULL, text=True).strip()
        return out[:10] if out else None
    except subprocess.CalledProcessError:
        return None

def loc_to_rel(loc: str) -> str:
    p = loc.split("gamezipper.com", 1)[1]
    if p.startswith("/"): p = p[1:]
    if p.endswith("/"): p += "index.html"
    return p

apply = "--apply" in sys.argv
changes = 0
for f in FILES:
    path = ROOT / f
    body = path.read_text(encoding="utf-8")
    def fix(m):
        global changes
        loc, lmod = m.group(1), m.group(2)
        rel = loc_to_rel(loc)
        if not (ROOT / rel).exists():
            return m.group(0)
        d = latest_commit_date(rel)
        if not d or d == lmod:
            return m.group(0)
        changes += 1
        if apply:
            return m.group(0).replace(f"<lastmod>{lmod}</lastmod>", f"<lastmod>{d}</lastmod>")
        return m.group(0)
    new = re.sub(r"<loc>(https://gamezipper\.com/[^<]+)</loc>\s*<lastmod>([0-9-]{10})</lastmod>",
                 lambda m: fix(m), body)
    if apply:
        path.write_text(new, encoding="utf-8")
print(("applied" if apply else "check") + f": {changes} lastmod updates")
