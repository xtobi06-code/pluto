"""Zeichnet das App-Icon mit den Grafikfunktionen des Spiels und schreibt alle Größen (icons/ und index.html).
Das Icon ist eine eigene Zeichnung: Pluto als Planet mit Bändern, Kratern und Ring. iOS leitet daraus selbst die dunkle und die eingefärbte
Fassung ab (bei Web-Apps nicht einzeln einstellbar); icon-dark/-tinted liegen für den App Store bereit.
Aufruf: python3 tools/icon.py <gebaute-einzeldatei.html>   (braucht playwright, Pillow, Chrome)"""
import asyncio, base64, io, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS="""(mode)=>{ const N=1024, c=mk(N,N), g=c.getContext('2d'), D=mode==='dark', M=mode==='tinted', m=(a,b)=>M?b:a;
  g.fillStyle=M?'#000':D?sL(g,0,0,0,N,'#0a0b1c','#0c0e22','#04040c'):sL(g,0,0,N*0.3,N,'#141a58','#1b1f6c','#3a1f7a'); g.fillRect(0,0,N,N);
  for(const [x,y,r] of [[0.14,0.2,9],[0.8,0.13,7],[0.9,0.72,6],[0.24,0.86,7],[0.36,0.1,5],[0.68,0.9,5]]) sOval(g,x*N,y*N,r,r,'rgba(255,255,255,.85)');
  g.scale(N,N); g.translate(0.5,0.5); if(!M) sHalo(g,0,0,0.52,'255,130,80',D?0.28:0.4); const R=0.262, tilt=-0.38;
  const ring=fr=>{ g.save(); g.rotate(tilt); for(const [k,w,a] of [[1.6,0.058,m(['#ffe9b8','#ffc85a','#ff8a3d'],['#ffffff','#e0e0e0','#b8b8b8'])],[1.36,0.022,m(['#ffb27a','#ff9a5a','#e8603a'],['#b0b0b0','#a0a0a0','#808080'])]]){ g.strokeStyle=sL(g,-R*k,0,R*k,0,...a); g.lineWidth=w; g.beginPath(); fr?g.ellipse(0,0,R*k,R*k*0.27,0,-0.02,Math.PI+0.02):g.ellipse(0,0,R*k,R*k*0.27,0,Math.PI,Math.PI*2); g.stroke(); } g.restore(); }; ring(false);
  /* Planet mit Bändern */ sOval(g,0,0,R,R,m(sL(g,-0.18,-0.2,0.18,0.22,'#ffc27a','#f0704a','#a8284c'),sL(g,-0.18,-0.2,0.18,0.22,'#d8d8d8','#9a9a9a','#4a4a4a'))); g.save(); g.beginPath(); g.arc(0,0,R,0,7); g.clip(); for(const [x,y,r] of [[-0.1,-0.12,0.05],[0.1,-0.1,0.034],[-0.19,0.0,0.026],[0.0,-0.205,0.022],[0.03,-0.015,0.024]]){ sOval(g,x,y,r,r*0.92,m('rgba(150,34,60,.5)','rgba(0,0,0,.3)')); } g.save(); g.rotate(tilt); for(const [y,h,al] of [[-0.185,0.03,0.4],[-0.1,0.055,0.55],[0.115,0.04,0.3]]){ g.fillStyle=m('rgba(255,224,170,'+al+')','rgba(255,255,255,'+al+')'); g.beginPath(); g.ellipse(0,y,R*1.1,h*0.5+0.012,0,0,7); g.fill(); } g.restore(); g.fillStyle=m('rgba(60,10,70,.34)','rgba(0,0,0,.34)'); g.beginPath(); g.arc(0,0,R*1.02,-0.9,2.5); g.arc(-0.075,-0.075,R*1.04,2.2,-0.62,true); g.fill(); g.save(); g.rotate(tilt); g.strokeStyle='rgba(40,8,50,.45)'; g.lineWidth=0.05; g.beginPath(); g.ellipse(0,0.026,R*1.6,R*1.6*0.27,0,0,Math.PI); g.stroke(); g.restore(); g.restore(); ring(true);
  return c.toDataURL('image/png'); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=await b.new_page(); await pg.goto("file://"+os.path.abspath(sys.argv[1])); await pg.wait_for_timeout(600); d=await pg.evaluate(JS,"light"); v={m:await pg.evaluate(JS,m) for m in ("dark","tinted")}; await b.close()
    im=Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))).convert("RGB"); b64={}
    for m,x in v.items(): Image.open(io.BytesIO(base64.b64decode(x.split(",")[1]))).convert("RGB").save(f"{R}/icons/icon-{m}-1024.png",optimize=True)
    for n,s in (("icon-1024",1024),("icon-512",512),("icon-192",192),("icon-180",180),("favicon-32",32)):
        f=f"{R}/icons/{n}.png"; m=im if s==1024 else im.resize((s,s),Image.LANCZOS); m.save(f); b64[n]=base64.b64encode(open(f,"rb").read()).decode()
    h=open(f"{R}/index.html").read(); h=re.sub(r'(<link rel="apple-touch-icon" href="data:image/png;base64,)[^"]*',lambda m:m[1]+b64["icon-180"],h); h=re.sub(r'(<link rel="icon" type="image/png" href="data:image/png;base64,)[^"]*',lambda m:m[1]+b64["favicon-32"],h); open(f"{R}/index.html","w").write(h)
asyncio.run(main())
