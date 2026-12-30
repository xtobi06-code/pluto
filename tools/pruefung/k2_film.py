# Film aller Geräte: k2film.py ziel.mp4 id:seg:start_s:dauer_s … spielt die gespeicherten Lösungen ab
import sys,json,asyncio,subprocess,os,shutil; sys.path.insert(0,'/home/claude/pluto-repo/tools/pruefung')
from gemeinsam import *
SP="""()=>{ window.FQ=[]; window.setA=a=>{ window.AA=a; window.AI=0; }; window.WEGE=[]; window.zug=()=>{ /* ein Schritt der Lösung */ const G=L.gd; for(;;){ if(!window.AA){ const a=WEGE.shift(); if(!a){ keys.ArrowRight=keys.ArrowLeft=keys.Space=false; input.gdHeld=false; step(); return; } setA(a); const [d,b]=a; AA.nn=G==='zeit'||G==='bomb'?b===3?210:a.length>2?130:12:6; keys.ArrowRight=d>0; keys.ArrowLeft=d<0; input.gdHeld=b===2&&!!K2[G].halten; keys.Space=keys.ArrowUp=b===1&&G==='dig'; if(b===1) input.jumpEdge=true; if(b===2) input.fireEdge=true; } break; }
  const a=AA, i=AI, b=a[1], d=a[0]; if(b===3){ const V=a[5]; if(i===0){ if(V) input.jumpEdge=true; else input.fireEdge=true; } if(V&&i===6) input.fireEdge=true; const q=i<a[3]?a[2]:i>50+(V?6:0)?d:0; keys.ArrowRight=q>0; keys.ArrowLeft=q<0; if(i===a[4]+(V?6:0)) input.jumpEdge=true; } else if(a.length>2&&i){ if(i===a[2]) keys.ArrowRight=keys.ArrowLeft=false; if(i===a[3]) input.jumpEdge=true; if(i===a[4]) input.fireEdge=true; if(P.rw) keys.ArrowRight=keys.ArrowLeft=false; }
  P.inv=0; freeze=0; step(); freeze=0; input.jumpEdge=input.fireEdge=false; if(P.rw&&i===a.nn-1&&a.nn<200) a.nn++; if(a.length>2&&i>4&&P.ground&&!P.rw&&i>=(b===3?60:a[4])) a.nn=i+1; if(++AI>=a.nn) AA=null; };
 window.los=(id,g,W)=>{ audioInit=()=>{}; AA=null; for(const k in keys) keys[k]=false; input.jumpEdge=input.fireEdge=input.gdHeld=false; loadLevel(LV_BY_ID[id]); const C=ents.filter(e=>e.k==='check').sort((a,b)=>a.x-b.x), Q=[L.start,...C]; if(g){ for(let i=1;i<=g;i++) if(Q[i]) Q[i].on=true; spawnPlayer({x:Q[g].x,y:Q[g].y}); L.check={x:Q[g].x,y:Q[g].y}; } ents=ents.filter(e=>e.k!=='enemy'); P.wait=false; banner=0; levelTime=20; window.WEGE=W.map(a=>a.slice()); for(let i=0;i<20;i++) step(); }; window.H_=hurt; hurt=()=>{}; }"""
async def main():
    ziel=sys.argv[1]; bauen(); D='/tmp/k2film'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D); n=0; fotos=[]
    async with Lauf(844,390,1) as L:
        p=await L.seite(); await p.evaluate(SP); await p.evaluate('()=>{ window.VT=performance.now(); performance.now=()=>window.VT; }')
        for q in sys.argv[2:]:
            i,g,a,d=q.split(':'); g=int(g); R=json.load(open(f'/tmp/k2_{i}.json')); W=R[g]['weg']; await p.evaluate("([i,g,W])=>los(i,g,W)",[i,g,W])
            await p.evaluate("([i,g])=>{ window.TX=K2[L.gd]; }",[i,g]); await p.evaluate("n=>{ for(let i=0;i<n;i++) zug(); }",int(float(a)*60)); N=int(float(d)*30)
            for k in range(N):
                await p.evaluate("k=>{ window.VT+=1000/30; if(L.gd==='echo'&&k%70===8) K2.echo.ping(P.x,P.y-0.5); zug(); zug(); drawWorld(1); drawHUD(); const S=SH, z=S*0.06, a=Math.min(1,k/8); cx.save(); cx.globalAlpha=a; cx.font=font(z,900); const w=cx.measureText(TX.n).width+S*0.17; cx.fillStyle='rgba(16,26,82,.85)'; hullPath(cx,SW/2-w/2,S*0.05,w,S*0.115,S*0.022); cx.fill(); k2Icon(TX,SW/2-w/2+S*0.065,S*0.108,S*0.036,performance.now()/1000); hgText(TX.n,SW/2+S*0.045,S*0.111,z,'#fff','center',900,w); cx.restore(); }",k)
                await p.screenshot(path=f'{D}/{n:05d}.jpg',type='jpeg',quality=88); n+=1
                if k==N*2//3: shutil.copy(f'{D}/{n-1:05d}.jpg',f'/tmp/k2f_{i}.jpg'); fotos.append(f'/tmp/k2f_{i}.jpg')
            print(i,await p.evaluate("()=>[P.x,P.y,P.dead]"),flush=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{D}/%05d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','23',ziel]); bogen(fotos,ziel.replace('.mp4','.jpg'),4,480); print(L.fehler[:3],n)
asyncio.run(main())
