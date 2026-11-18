#!/usr/bin/env python3
"""把 src/ 內的頁面組成單一檔案網頁：共用 CSS/JS 直接內嵌，不需外部資源。
執行：python3 build.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
css = (SRC / "common.css").read_text(encoding="utf-8")
js = (SRC / "common.js").read_text(encoding="utf-8")

PAGES = {
    "hub.html": ROOT / "index.html",
    "ex1.html": ROOT / "ex1" / "index.html",
    "ex2.html": ROOT / "ex2" / "index.html",
    "ex3.html": ROOT / "ex3" / "index.html",
    "ex4.html": ROOT / "ex4" / "index.html",
    "ex5.html": ROOT / "ex5" / "index.html",
}

for name, out in PAGES.items():
    src = SRC / name
    if not src.exists():
        print("skip", name)
        continue
    html = src.read_text(encoding="utf-8")
    html = html.replace("/*@@COMMON_CSS@@*/", css).replace("/*@@COMMON_JS@@*/", js)
    assert "@@COMMON" not in html, name
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(f"{name} -> {out.relative_to(ROOT)} ({len(html.encode('utf-8')):,} bytes)")
