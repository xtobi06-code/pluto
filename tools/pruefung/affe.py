"""Ein Kind mit dem Handy: tippt wild auf Knöpfe und irgendwohin, hält Richtungen, dreht das Gerät, wechselt die App, pausiert. python3 affe.py [Schritte] [Zufallszahl]
Meldet Fehler beim Zeichnen oder Rechnen, ungültige Zahlen, Bildschirme ohne Ausweg und den Weg dorthin."""
import random
from gemeinsam import *
VORAFFE="""()=>{ window.ERR=[]; window.WEG=[]; const f=frameIn; frameIn=function(n){ try{ return f(n); }catch(e){ ERR.push([state,String(e.stack||e).slice(0,300),WEG.slice(-8).join(' > ')]); } };
 audioInit=()=>{}; window.requestAnimationFrame=()=>0; hiss=()=>{}; for(const k in SFX) SFX[k]=()=>{}; window.open=()=>null; location.reload=()=>{};
 window.lauf=n=>{ for(let i=0;i<n;i++) frameIn(last+16.7); };
 let ID=1; window.tipp=(x,y,halt=2)=>{ const id=ID++, t=new Touch({identifier:id,target:cv,clientX:x,clientY:y}); cv.dispatchEvent(new TouchEvent('touchstart',{changedTouches:[t],touches:[t],targetTouches:[t],bubbles:true,cancelable:true})); lauf(halt); cv.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t],touches:[],targetTouches:[],bubbles:true,cancelable:true})); lauf(2); };
 window.zug=(x,y,x2,y2)=>{ const id=ID++, m=(a,b)=>new Touch({identifier:id,target:cv,clientX:a,clientY:b}), s=(k,t,e)=>cv.dispatchEvent(new TouchEvent(k,{changedTouches:[t],touches:e?[]:[t],targetTouches:e?[]:[t],bubbles:true,cancelable:true})); s('touchstart',m(x,y)); for(let i=1;i<=6;i++){ s('touchmove',m(x+(x2-x)*i/6,y+(y2-y)*i/6)); lauf(1); } s('touchend',m(x2,y2),1); lauf(3); };
 window.sicht=h=>{ Object.defineProperty(document,'hidden',{value:h,configurable:true}); Object.defineProperty(document,'visibilityState',{value:h?'hidden':'visible',configurable:true}); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event(h?'blur':'focus')); };
 window.schritt=(r)=>{ const w=innerWidth,h=innerHeight, dom=[...UI.querySelectorAll('button,.btn,a,input')].filter(q=>q.offsetParent&&!/reset|delete|logout|log out|download|export/i.test(q.textContent)); let was='';
  if(dom.length&&r[0]<0.75){ const q=dom[(r[1]*dom.length)|0]; was='DOM '+(q.textContent||q.type||'').trim().slice(0,18); WEG.push(was); if(q.tagName==='INPUT'){ q.value='Ab'+((r[2]*99)|0); q.dispatchEvent(new Event('input',{bubbles:true})); } else q.click(); lauf(6); }
  else if(r[0]<0.5&&uiButtons.length&&!UI.childElementCount){ const q=uiButtons[(r[1]*uiButtons.length)|0]; was='Knopf '+uiButtons.indexOf(q)+'/'+uiButtons.length+' '+state; WEG.push(was); tipp((q.x+q.w/2)/DPR,(q.y+q.h/2)/DPR); }
  else if(r[0]<0.62){ WEG.push('Tipp '+state); tipp(r[1]*w,r[2]*h,1+(r[3]*20|0)); }
  else if(r[0]<0.7){ WEG.push('Zug '+state); zug(r[1]*w,r[2]*h,r[3]*w,r[4]*h); }
  else if(r[0]<0.86){ WEG.push('Lauf '+state); for(const k in keys) keys[k]=false; keys.ArrowRight=r[1]>0.3; keys.ArrowLeft=r[1]<=0.15; for(let i=0;i<8;i++){ if(r[2]>0.4) input.jumpEdge=true; lauf(8+(r[3]*14|0)); } for(const k in keys) keys[k]=false; }
  else if(r[0]<0.93){ WEG.push('App weg '+state); sicht(true); lauf(2); sicht(false); lauf(10); }
  else { WEG.push('Warten '+state); lauf(90); }
  const z=[...(P?[P.x,P.y,P.vx,P.vy]:[]),cam.x,cam.y,SW,SH,TS]; if(z.some(q=>typeof q==='number'&&!isFinite(q))) ERR.push([state,'ungültige Zahl '+z,WEG.slice(-8).join(' > ')]); return [state,PT&&PT.view,!!UI.childElementCount,uiButtons.length,paused]; };
}"""
async def main():
    n=int(sys.argv[1]) if len(sys.argv)>1 else 600; sd=int(sys.argv[2]) if len(sys.argv)>2 else 1; rz=random.Random(sd); bauen(); ges=[]; oft={}
    async with Lauf(844,390,1) as L:
        c=await L.b.new_context(viewport={"width":844,"height":390},has_touch=True,is_mobile=True); pg=await c.new_page(); pg.on("pageerror",lambda e:L.fehler.append(str(e)[:200])); pg.on("dialog",lambda d:asyncio.ensure_future(d.dismiss())); await pg.goto("file://"+SEITE); await pg.wait_for_timeout(900); await pg.evaluate(VORAFFE)
        await pg.evaluate("()=>{ try{ for(const W of WORLDS.slice(0,9)) for(const id of W.ids) save.levels[id]={stars:[1,1,0],done:true,bestTime:142.3,bestCoins:9}; }catch(e){} save.coins=9999; MP.name='Tobi'; }")
        gleich=0; alt=None
        for i in range(n):
            if rz.random()<0.03:
                w,h=rz.choice([(844,390),(390,844),(667,375),(1024,768),(932,430)]); await pg.set_viewport_size({"width":w,"height":h}); await pg.wait_for_timeout(60)
                await pg.evaluate("t=>{ WEG.push('Groesse '+t); lauf(3); }",f"{w}x{h}")
            s=await pg.evaluate("r=>schritt(r)",[rz.random() for _ in range(6)]); k=str(s[0])+"/"+str(s[1] if s[0]=="menu" or s[0]=="play" else ""); oft[k]=oft.get(k,0)+1
            gleich=gleich+1 if s==alt else 0; alt=s
            if gleich==60: print("Seit 60 Schritten gleich:",s,await pg.evaluate("WEG.slice(-5)")); gleich=0; await pg.evaluate("()=>{ hideUI(); paused=false; toMenu(); lauf(4); }")
            if rz.random()<0.01: await pg.evaluate("()=>{ WEG.push('Menü'); if(MP.room) mpLeaveRoom(); hideUI(); paused=false; toMenu(); lauf(4); }")
        E=await pg.evaluate("ERR"); d={}
        for q in E: d.setdefault(q[1][:160],[0,q])[0]+=1
        print("Besucht",dict(sorted(oft.items(),key=lambda z:-z[1])))
        for k,(z,q) in d.items(): print("FEHLER",z,"mal",q[0],q[1],"| Weg:",q[2])
        print("Fehler",len(E),list(dict.fromkeys(L.fehler))[:4])
asyncio.run(main())
