"""Zeichnet das App-Icon mit den Grafikfunktionen des Spiels und schreibt alle Größen (icons/ und index.html).
Aufruf: python3 tools/icon.py <gebaute-einzeldatei.html>   (braucht playwright, Pillow, Chrome)"""
import asyncio, base64, io, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS="""()=>{ const N=1024, c=mk(N,N), g=c.getContext('2d'), o=cx, ots=TS; const q=g.createLinearGradient(0,0,0,N); q.addColorStop(0,'#101a6a'); q.addColorStop(0.55,'#2f6cf0'); q.addColorStop(1,'#8fe0ff'); g.fillStyle=q; g.fillRect(0,0,N,N);
  for(let i=0;i<34;i++) sOval(g,hash(i,91)*N,hash(i,92)*N*0.5,N*(0.003+0.005*hash(i,93)),N*(0.003+0.005*hash(i,93)),'rgba(255,255,255,'+(0.35+0.6*hash(i,94))+')');
  /* Pluto als Boden */ g.save(); g.translate(N*0.12,N*1.2); const PR=N*0.62; g.fillStyle='#8f2540'; g.beginPath(); g.arc(0,0,PR*1.03,0,7); g.fill(); g.beginPath(); g.arc(0,0,PR,0,7); g.clip(); g.fillStyle=sL(g,0,-PR,0,-PR*0.55,'#ffd08a','#ff9250','#d84a3c'); g.fillRect(-PR,-PR,2*PR,2*PR); for(const [x,y,r] of [[0.0,-0.82,0.09],[0.42,-0.7,0.11],[0.2,-0.55,0.06],[0.7,-0.42,0.08]]){ sOval(g,x*PR,y*PR,r*PR*1.12,r*PR*0.62,'#ffc07a'); sOval(g,x*PR+4,y*PR+5,r*PR,r*PR*0.52,'#c8443c'); sOval(g,x*PR+9,y*PR+10,r*PR*0.8,r*PR*0.36,'#ee7a48'); } g.restore();
  sHalo(g,N*0.54,N*0.44,N*0.58,'255,255,255',0.35); cx=g; TS=N*0.56; g.save(); g.translate(N*0.55,N*0.47); g.rotate(0.24);
  /* Düsenstrahl */ for(const [w,l,c0,c1] of [[0.095,0.5,'rgba(255,150,50,.95)','rgba(255,90,40,0)'],[0.065,0.38,'#ffd45a','rgba(255,170,60,0)'],[0.036,0.25,'#ffffff','rgba(190,245,255,0)']]){ const x=-TS*0.27, y=TS*0.36; g.fillStyle=sL(g,0,y,0,y+N*l,c0,c0,c1); g.beginPath(); g.moveTo(x-N*w*0.6,y); g.quadraticCurveTo(x-N*w*1.15,y+N*l*0.4,x,y+N*l); g.quadraticCurveTo(x+N*w*1.15,y+N*l*0.4,x+N*w*0.6,y); g.closePath(); g.fill(); }
  drawAstronaut(0,TS*0.68,{skin:'pluto',face:1,sqx:1,sqy:1,walk:0,air:true,blink:false}); g.restore(); cx=o; TS=ots; return c.toDataURL('image/png'); }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=await b.new_page(); await pg.goto("file://"+os.path.abspath(sys.argv[1])); await pg.wait_for_timeout(600); d=await pg.evaluate(JS); await b.close()
    im=Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))).convert("RGB"); b64={}
    for n,s in (("icon-1024",1024),("icon-512",512),("icon-192",192),("icon-180",180),("favicon-32",32)):
        f=f"{R}/icons/{n}.png"; m=im if s==1024 else im.resize((s,s),Image.LANCZOS); m.save(f); b64[n]=base64.b64encode(open(f,"rb").read()).decode()
    h=open(f"{R}/index.html").read(); h=re.sub(r'(<link rel="apple-touch-icon" href="data:image/png;base64,)[^"]*',lambda m:m[1]+b64["icon-180"],h); h=re.sub(r'(<link rel="icon" type="image/png" href="data:image/png;base64,)[^"]*',lambda m:m[1]+b64["favicon-32"],h); open(f"{R}/index.html","w").write(h)
asyncio.run(main())
