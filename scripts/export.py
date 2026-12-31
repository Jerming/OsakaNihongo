#!/usr/bin/env python3
"""Build readable Markdown volumes and one portable HTML file, all offline."""
from base64 import b64encode
from hashlib import sha256
from html import escape
from pathlib import Path
import re
import json

from pack import ROOT, load, bundle

WEB = ROOT / "web"
NOTES = ROOT / "notes"
OUT = ROOT / "dist"
NOTES.mkdir(exist_ok=True)
OUT.mkdir(exist_ok=True)
data = bundle()
(WEB / "data.js").write_text(data, encoding="utf-8")


def highlight(line):
    return re.sub(r"【([^】]+)】", r"<strong>\1</strong>", escape(line))


def note_md(n):
    heading = [f'## {n["id"]}　{n["title"]}', '', f'> {n["zh"]}', '']
    if n.get("topic"):
        heading += [f'**{n["topic"]}**', '']
    for s in n["lines"]:
        heading.extend([("- " if "【" in s else "") + highlight(s), ''])
    if n["fixes"]:
        heading.extend(["<details><summary>勘誤與用法</summary>", ''])
        for a,b,c in n["fixes"]:
            heading += [f'- <del>{escape(a)}</del> → {escape(b)}　{escape(c)}', '']
        heading.extend(["</details>", ''])
    if n.get("sources"):
        heading += ['核對資料　'+' · '.join(f"[{j}]({url})" for j,url in enumerate(n["sources"],1)), '']
    return heading


for name, title in [
    ("basics", "基礎文法"), ("middle", "中級文法"),
    ("advanced", "上級文法"), ("business", "商務敬語")
]:
    items = load(name)
    lines = [f"# 大阪日語手帖　{title}", "", f"大阪・西長堀　2011–2012　／　{len(items)} 篇", "",
             "依留學筆記校訂並補充例句。原稿及參考書目見[專案說明](../README.md)。", ""]
    for n in items:
        lines.extend(note_md(n))
    (NOTES / (name + ".md")).write_text("\n".join(lines), encoding="utf-8")


def uri(filename, mime):
    return f"data:{mime};base64," + b64encode((WEB / filename).read_bytes()).decode("ascii")


# GitHub Pages and the portable single-file edition use identical bytes.
page = (WEB / "index.html").read_text(encoding="utf-8")
page = page.replace("mark.svg", uri("mark.svg", "image/svg+xml"))
css = (WEB / "app.css").read_text(encoding="utf-8")
page = page.replace('<link rel="stylesheet" href="app.css">', '<style>'+css+'</style>')
scripts = []
for name in ("data.js", "app.js"):
    src = data if name == "data.js" else (WEB / name).read_text(encoding="utf-8")
    assert "</script" not in src.lower()
    scripts.append(src)
    page = page.replace(f'<script defer src="{name}"></script>\n', "")
allowed = " ".join("'sha256-"+b64encode(sha256(s.encode("utf-8")).digest()).decode("ascii")+"'" for s in scripts)
page = page.replace("script-src 'self'", "script-src "+allowed)
page = page.replace('</body>', '\n'.join('<script>'+s+'</script>' for s in scripts)+'\n</body>')
payload = page.encode("utf-8")
(OUT / "大阪日語手帖.html").write_bytes(payload)
pages = OUT / "pages"
pages.mkdir(exist_ok=True)
(pages / ".nojekyll").touch()
(pages / "index.html").write_bytes(payload)
manifest = {"version": 1, "sha256": sha256(payload).hexdigest(), "size": len(payload)}
(pages / "offline.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
