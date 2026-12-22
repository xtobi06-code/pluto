"""Zeichnet das App-Icon mit den Grafikfunktionen des Spiels und schreibt alle Größen (icons/ und index.html).
Das Icon ist eine eigene Zeichnung: Plutos Helm vor einer Sonnenfinsternis. iOS leitet daraus selbst die dunkle und die eingefärbte
Fassung ab (bei Web-Apps nicht einzeln einstellbar); icon-dark/-tinted liegen für den App Store bereit.
Aufruf: python3 tools/icon.py <gebaute-einzeldatei.html>   (braucht playwright, Pillow, Chrome)"""
import asyncio, base64, io, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS="""(mode)=>{ const N=1024, c=mk(N,N), g=c.getContext('2d'), D=mode==='dark', M=mode==='tinted', m=(a,b)=>M?b:a;
  g.fillStyle=M?'#000':D?sL(g,0,0,0,N,'#05060f','#0a0c1e','#04040c'):sL(g,0,0,N*0.3,N,'#0a0d2e','#1a1c5c','#2e1a5e'); g.fillRect(0,0,N,N);
  for(const [x,y,r] of [[0.1,0.12,7],[0.27,0.06,4],[0.93,0.62,6],[0.06,0.5,4],[0.9,0.12,4],[0.05,0.3,3],[0.96,0.36,4]]) sOval(g,x*N,y*N,r,r,'rgba(255,255,255,.8)');
  g.scale(N,N);
  /* Sonnenfinsternis hinter dem Helm */ const ex=0.57, ey=0.42, R=0.375; if(!M){ sHalo(g,ex,ey,0.72,'255,120,60',0.42); sHalo(g,ex,ey,0.52,'255,190,110',0.55); } sOval(g,ex,ey,R,R,m(sL(g,0.25,0.75,0.95,0.1,'#ff4a7a','#ff9a3c','#fff6d0'),'#8a8a8a')); sOval(g,ex-0.012,ey+0.012,R-0.02,R-0.02,m(D?'#070814':'#0b0d2c','#000')); if(!M) sHalo(g,ex+0.27,ey-0.27,0.16,'255,250,225',0.95);
  g.translate(0.485,0.53); g.rotate(-0.05);
  /* Schultern und Halsring */ nP(g,m(sL(g,-0.4,0.3,0.4,0.6,'#e6ebfa','#8e9acb','#343c78'),'#9a9a9a'),[[-0.2,0.25],[-0.44,0.36],[-0.56,0.62],[0.58,0.62],[0.45,0.35],[0.2,0.25]],0.12); nP(g,m('#ff8a3d','#c8c8c8'),[[-0.44,0.36],[-0.33,0.31],[-0.4,0.62],[-0.56,0.62]]); nP(g,m('#c4501e','#7a7a7a'),[[0.45,0.35],[0.35,0.305],[0.42,0.62],[0.58,0.62]]); nP(g,m(sL(g,-0.25,0,0.25,0,'#8f9ccc','#4a5492','#20265a'),'#555'),[[-0.24,0.21],[0.25,0.21],[0.28,0.33],[-0.27,0.33]],0.2);
  /* Helm */ const helm=()=>{ g.beginPath(); g.moveTo(-0.33,-0.02); g.bezierCurveTo(-0.34,-0.27,-0.17,-0.4,0.02,-0.4); g.bezierCurveTo(0.23,-0.4,0.36,-0.25,0.36,-0.03); g.bezierCurveTo(0.36,0.14,0.27,0.27,0.1,0.29); g.lineTo(-0.12,0.29); g.bezierCurveTo(-0.27,0.27,-0.33,0.13,-0.33,-0.02); g.closePath(); }; helm(); g.fillStyle=m(sL(g,-0.3,-0.35,0.3,0.3,'#ffffff','#dfe5f8','#7683bd'),sL(g,-0.3,-0.35,0.3,0.3,'#ffffff','#d8d8d8','#8a8a8a')); g.fill(); g.save(); helm(); g.clip(); if(!M){ g.strokeStyle='rgba(255,170,90,.95)'; g.lineWidth=0.03; g.lineCap='round'; g.beginPath(); g.arc(0.0,-0.03,0.372,-0.95,0.55); g.stroke(); g.lineCap='butt'; g.fillStyle=sL(g,0,0.05,0,0.3,'rgba(40,48,120,0)','rgba(40,48,120,.55)'); g.fillRect(-0.4,0,0.8,0.32); } g.restore();
  /* Kamm und Ohrscheibe */ nP(g,m(sL(g,0,-0.42,0,-0.2,'#ffb066','#f0702a'),'#9a9a9a'),[[0.0,-0.43],[0.1,-0.425],[0.115,-0.24],[0.06,-0.205],[0.01,-0.24]],0.06); sOval(g,-0.295,0.02,0.062,0.1,m(sL(g,0,-0.08,0,0.12,'#ffb066','#e0601e'),'#a0a0a0')); sOval(g,-0.305,0.02,0.032,0.056,m('#8a3410','#444'));
  /* Visier: groß, dunkel, spiegelt den Planeten */ const vis=(e)=>{ g.beginPath(); g.moveTo(-0.225-e,-0.1); g.quadraticCurveTo(-0.215-e,-0.215-e,-0.07,-0.21-e); g.quadraticCurveTo(0.07,-0.165-e,0.2,-0.205-e); g.quadraticCurveTo(0.325+e,-0.2-e,0.325+e,-0.07); g.quadraticCurveTo(0.32+e,0.13+e,0.15,0.185+e); g.quadraticCurveTo(0.05,0.2+e,-0.07,0.18+e); g.quadraticCurveTo(-0.23-e,0.13+e,-0.225-e,-0.1); g.closePath(); }; vis(0.024); g.fillStyle=m(sL(g,-0.2,-0.2,0.3,0.2,'#5a67a8','#2a3270','#ff9a4a'),'#4a4a4a'); g.fill(); vis(0); g.fillStyle=m(sL(g,0,-0.2,0.05,0.2,'#04051a','#0c1040','#2a1a5c'),'#050505'); g.fill(); g.save(); vis(0); g.clip(); if(!M){ sHalo(g,0.33,-0.2,0.24,'255,150,80',0.55); sHalo(g,0.0,0.3,0.3,'110,70,220',0.5); } g.strokeStyle=m('rgba(255,205,140,.9)','rgba(255,255,255,.35)'); g.lineWidth=0.013; g.beginPath(); g.arc(0.2,-0.06,0.105,-1.45,0.45); g.stroke(); nP(g,'rgba(255,255,255,.1)',[[-0.16,-0.24],[-0.02,-0.24],[-0.13,0.22],[-0.25,0.22]]); nP(g,'rgba(255,255,255,.07)',[[0.02,-0.24],[0.05,-0.24],[-0.06,0.22],[-0.09,0.22]]); g.restore();
  /* Augen: schmal und entschlossen */ for(const [x,s] of [[-0.055,1],[0.165,-1]]){ if(!M) sHalo(g,x,-0.02,0.15,'90,220,255',0.7); nP(g,m(sL(g,0,-0.07,0,0.04,'#ffffff','#7fecff'),'#fff'),[[x-s*0.072,-0.075],[x+s*0.062,-0.03],[x+s*0.05,0.028],[x-s*0.05,0.03]],0.16); }
  g.fillStyle='rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-0.165,-0.285,0.065,0.022,-0.72,0,7); g.fill();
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
