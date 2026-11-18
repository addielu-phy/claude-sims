#!/usr/bin/env python3
"""把 src/ 內的頁面組成單一檔案網頁：共用 CSS/JS 直接內嵌，不需外部資源。
執行：python3 build.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
css = (SRC / "common.css").read_text(encoding="utf-8")
js = (SRC / "common.js").read_text(encoding="utf-8")
nav = (SRC / "nav.html").read_text(encoding="utf-8")

PAGES = {"hub.html": ROOT / "index.html"}
for k in ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "v6", "v9"]:
    PAGES[k + ".html"] = ROOT / k / "index.html"

for name, out in PAGES.items():
    src = SRC / name
    if not src.exists():
        print("skip", name)
        continue
    html = src.read_text(encoding="utf-8")
    page = name.split(".")[0]
    this_nav = nav.replace('href="../' + page + '/"', 'href="./" aria-current="page"')
    html = (html.replace("/*@@COMMON_CSS@@*/", css)
                .replace("/*@@COMMON_JS@@*/", js)
                .replace("<!--@@NAV@@-->", this_nav))
    assert "@@" not in html, name
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(f"{name} -> {out.relative_to(ROOT)} ({len(html.encode('utf-8')):,} bytes)")
