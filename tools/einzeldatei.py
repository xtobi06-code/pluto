"""Baut aus index.html + js/ + levels/ eine einzelne HTML-Datei (z. B. für das Claude-Artifact).
Aufruf: python3 tools/einzeldatei.py [ziel.html]"""
import json, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
boot = open(f"{R}/js/boot.js").read()
files = json.loads(re.search(r"const FILES=(\[.*?\]);", boot).group(1))
lv = []
import os
for w in range(1, 40):
    if os.path.exists(f"{R}/levels/welt{w}.json"): lv += json.load(open(f"{R}/levels/welt{w}.json"))
data = {"levels": lv, "arenas": json.load(open(f"{R}/levels/arenen.json"))}
code = "\n".join(open(f"{R}/{f}").read() for f in files)
import base64
js = "window.PLUTO_DATA=" + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + ";\n" + code
html = re.sub(r'<script id="lader">.*?</script>', '@@SPIEL@@', open(f"{R}/index.html").read(), flags=re.S).replace('@@SPIEL@@', "<script>\n" + js.replace("</script", "<\\/script") + "\n</script>")
out = sys.argv[1] if len(sys.argv) > 1 else f"{R}/pluto-einzeldatei.html"
open(out, "w").write(html); print(out, len(html))
