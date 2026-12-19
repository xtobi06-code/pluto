"""Baut aus index.html + js/ + levels/ eine einzelne HTML-Datei (z. B. für das Claude-Artifact).
Aufruf: python3 tools/einzeldatei.py [ziel.html]"""
import json, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
boot = open(f"{R}/js/boot.js").read()
files = json.loads(re.search(r"const FILES=(\[.*?\]);", boot).group(1))
lv = []
for w in "1234": lv += json.load(open(f"{R}/levels/welt{w}.json"))
data = {"levels": lv, "arenas": json.load(open(f"{R}/levels/arenen.json"))}
code = "\n".join(open(f"{R}/{f}").read() for f in files)
import base64
pack = base64.b64encode(open(f"{R}/assets/pluto-pack.glb","rb").read()).decode()
js = "window.PLUTO_DATA=" + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + ";\nwindow.PLUTO_PACK_B64=\"" + pack + "\";\n" + code
html = open(f"{R}/index.html").read().replace('<script src="js/boot.js"></script>', "<script>\n" + js.replace("</script", "<\\/script") + "\n</script>")
out = sys.argv[1] if len(sys.argv) > 1 else f"{R}/pluto-einzeldatei.html"
open(out, "w").write(html); print(out, len(html))
