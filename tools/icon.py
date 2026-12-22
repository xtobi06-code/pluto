"""Zeichnet das App-Icon mit den Grafikfunktionen des Spiels und schreibt alle Größen (icons/ und index.html).
Das Icon ist eine eigene Zeichnung: ruhiger dunkler Grund, helle Figur. iOS leitet daraus selbst die dunkle und die eingefärbte
Fassung ab (bei Web-Apps nicht einzeln einstellbar); icon-dark/-tinted liegen für den App Store bereit.
Aufruf: python3 tools/icon.py <gebaute-einzeldatei.html>   (braucht playwright, Pillow, Chrome)"""
import asyncio, base64, io, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS="""(mode)=>{ const N=1024, c=mk(N,N), g=c.getContext('2d'), D=mode==='dark', M=mode==='tinted';
  g.fillStyle=M?'#000':D?sL(g,0,0,0,N,'#0b0d24','#0d1030','#05060f'):sL(g,0,0,N*0.25,N,'#141a5e','#2a2f9c','#5a3ec8'); g.fillRect(0,0,N,N);
  for(const [x,y,r] of [[0.12,0.13,9],[0.3,0.07,5],[0.86,0.52,8],[0.09,0.42,6],[0.93,0.3,5],[0.2,0.27,4],[0.78,0.68,5]]) sOval(g,x*N,y*N,r,r,'rgba(255,255,255,.85)');
  /* Pluto am unteren Rand */ g.save(); g.translate(N*0.5,N*1.49); const R=N*0.66; g.beginPath(); g.arc(0,0,R,0,7); g.fillStyle=M?'#4a4a4a':sL(g,-R*0.4,-R,R*0.5,-R*0.5,'#ffbe78','#f0744a','#b83a4a'); g.fill(); g.clip(); for(const [x,y,r] of [[-0.42,-0.8,0.085],[0.46,-0.78,0.11],[0.1,-0.9,0.05]]) sOval(g,x*R,y*R,r*R,r*R*0.45,M?'#333':'#c44a44'); g.restore();
  if(!M) sHalo(g,N*0.52,N*0.44,N*0.56,D?'110,130,255':'150,170,255',D?0.28:0.42);
  g.translate(N*0.5,N*0.495); g.scale(N*0.93,N*0.93); g.rotate(0.16);
  const cap=(c0,w,q)=>{ g.lineCap=g.lineJoin='round'; g.lineWidth=w; g.strokeStyle=c0; g.beginPath(); g.moveTo(q[0][0],q[0][1]); q.length>2?g.quadraticCurveTo(q[1][0],q[1][1],q[2][0],q[2][1]):g.lineTo(q[1][0],q[1][1]); g.stroke(); g.lineCap='butt'; g.lineJoin='miter'; };
  const W=M?['#ffffff','#e8e8e8','#b8b8b8']:['#ffffff','#eef1fc','#b9c2e6'], W2=M?['#c8c8c8','#a0a0a0']:['#cfd6ee','#98a3d0'], O=M?['#a8a8a8','#8c8c8c']:['#ffb066','#f27a2a'], OD=M?'#7c7c7c':'#d8641e';
  /* Tanks und Flammen links und rechts */ for(const [x,s] of [[-0.185,1],[0.18,0.86]]){ for(const [b,l,c0,c1] of [[0.052,0.29,M?'rgba(190,190,190,1)':'rgba(255,122,40,1)',M?'rgba(120,120,120,0)':'rgba(255,60,40,0)'],[0.035,0.2,M?'#e0e0e0':'#ffd45a',M?'rgba(220,220,220,0)':'rgba(255,180,60,0)'],[0.018,0.12,'#ffffff','rgba(255,255,255,0)']]){ const y=0.2; g.fillStyle=sL(g,0,y,0,y+l*s,c0,c0,c1); g.beginPath(); g.moveTo(x-b*0.7,y); g.quadraticCurveTo(x-b*1.5,y+l*0.35*s,x,y+l*s); g.quadraticCurveTo(x+b*1.5,y+l*0.35*s,x+b*0.7,y); g.fill(); } g.fillStyle=M?'#666':'#4a5282'; rr(g,x-0.038,0.17,0.076,0.045,0.014); g.fill(); g.fillStyle=sL(g,x-0.06,0,x+0.06,0,...(M?['#d0d0d0','#8a8a8a']:['#c2caea','#7f8abb'])); rr(g,x-0.058,-0.03,0.116,0.215,0.05); g.fill(); g.fillStyle=sL(g,0,0.02,0,0.12,...O); rr(g,x-0.03,0.02,0.06,0.09,0.02); g.fill(); }
  /* ferner Arm hoch */ cap(W2[0],0.085,[[0.13,0.03],[0.27,0.03],[0.31,-0.09]]); sOval(g,0.317,-0.125,0.055,0.055,sR(g,0.317,-0.125,0.055,O[0],O[1],OD));
  /* Beine, fernes zuerst */ cap(W2[1],0.1,[[0.065,0.19],[0.105,0.25],[0.085,0.315]]); g.save(); g.translate(0.1,0.35); g.rotate(-0.08); g.fillStyle=OD; rr(g,-0.062,-0.035,0.145,0.075,0.036); g.fill(); g.restore(); cap(sL(g,-0.12,0,0,0,W[0],W[1]),0.105,[[-0.062,0.19],[-0.075,0.26],[-0.085,0.345]]); g.save(); g.translate(-0.075,0.385); g.rotate(0.1); g.fillStyle=sL(g,0,-0.04,0,0.04,...O); rr(g,-0.07,-0.04,0.165,0.082,0.04); g.fill(); g.restore();
  /* Rumpf */ g.fillStyle=sL(g,-0.15,-0.05,0.14,0.2,...W); rr(g,-0.142,-0.06,0.284,0.285,0.085); g.fill(); g.fillStyle=M?'#8a8a8a':sL(g,0,0.05,0,0.13,'#8fe9ff','#2f9cf0'); rr(g,-0.045,0.055,0.14,0.07,0.02); g.fill(); g.fillStyle='rgba(255,255,255,.6)'; rr(g,-0.032,0.064,0.05,0.016,0.008); g.fill(); sOval(g,-0.012,0.158,0.016,0.016,M?'#777':'#ff5d73'); sOval(g,0.038,0.158,0.016,0.016,M?'#aaa':'#ffcf4a');
  /* naher Arm nach unten außen */ cap(M?'rgba(0,0,0,.35)':'rgba(70,84,150,.35)',0.105,[[-0.13,0.035],[-0.225,0.07],[-0.275,0.17]]); cap(sL(g,-0.28,0,-0.1,0.1,W[0],W[1]),0.09,[[-0.13,0.03],[-0.23,0.06],[-0.28,0.155]]); sOval(g,-0.292,0.19,0.057,0.057,sR(g,-0.292,0.19,0.057,O[0],O[1],OD));
  /* Kopf */ cap(M?'#bbb':'#aab4dc',0.018,[[0.0,-0.4],[-0.012,-0.455]]); sOval(g,-0.014,-0.468,0.033,0.033,M?'#fff':sR(g,-0.014,-0.468,0.033,'#ffb0b8','#ff4d66','#c8203e')); sOval(g,0.01,-0.03,0.13,0.03,M?'rgba(0,0,0,.4)':'rgba(80,92,160,.4)'); sOval(g,0.005,-0.215,0.222,0.21,sR(g,0.005,-0.215,0.22,...W)); sOval(g,-0.165,-0.2,0.036,0.055,sL(g,0,-0.25,0,-0.15,...O)); g.fillStyle=M?'#555':'#7f8abb'; rr(g,-0.112,-0.325,0.312,0.235,0.105); g.fill(); g.fillStyle=M?'#111':sL(g,0,-0.31,0,-0.1,'#2b3590','#0c1040'); rr(g,-0.098,-0.311,0.284,0.207,0.093); g.fill(); g.save(); g.clip(); nP(g,'rgba(255,255,255,.12)',[[-0.1,-0.32],[0.03,-0.32],[-0.06,-0.1],[-0.12,-0.1]]); g.restore(); for(const x of [0.0,0.105]){ if(!M) sHalo(g,x,-0.208,0.08,'120,230,255',0.55); sOval(g,x,-0.208,0.028,0.048,M?'#fff':sL(g,0,-0.26,0,-0.16,'#ffffff','#8ff0ff')); } sOval(g,-0.085,-0.365,0.05,0.022,'rgba(255,255,255,.95)',-0.5);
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
