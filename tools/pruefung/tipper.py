"""Tippt wild durch alle Menüs: python3 tipper.py [Tipper] [seed] [BreitexHöhe]
Echte Zeigerereignisse an zufälligen Stellen, auch Wischen, Zweifingertippen und Tasten; Knöpfe in Dialogen werden angeklickt. Meldet Ausnahmen,
Bildschirme ohne Ausweg und einfarbige Bilder. Neuer Spielstand oder (seed gerade) alles freigeschaltet."""
import json
from gemeinsam import *
T = r"""async([N,SEED])=>{ let s=SEED*99991; const rnd=()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
 const C=cx.canvas, R=C.getBoundingClientRect(), out=[], spur=[], besucht={}; let gleich=0, alt='', letzte=''; const an=new Map(), ev=(t,x,y,id=1)=>{ const z=an.get(id)||document.elementFromPoint(x,y)||C, q=new Touch({identifier:id,target:z,clientX:x,clientY:y}); if(t==='pointerdown') an.set(id,z); if(t==='click'){ if(z!==C&&z.click) z.click(); return; } if(t==='pointerup') an.delete(id); const o=t==='pointerdown'?'touchstart':t==='pointermove'?'touchmove':'touchend', l=o==='touchend'?[]:[q]; z.dispatchEvent(new TouchEvent(o,{bubbles:true,cancelable:true,touches:l,targetTouches:l,changedTouches:[q]})); };
 C.setPointerCapture=()=>{}; window.open=()=>null; const fr=n=>{ for(let i=0;i<n;i++) try{ frameIn(last+33.4); }catch(e){ const m='Bild '+state+': '+e.message; if(!out.some(o=>o[0]===m)) out.push([m,(e.stack||'').slice(0,300),spur.slice(-6)]); } };
 const err=window.onerror; window.addEventListener('error',e=>{ const m='Ereignis '+state+': '+e.message; if(!out.some(o=>o[0]===m)) out.push([m,(e.error&&e.error.stack||'').slice(0,300),spur.slice(-6)]); });
 const wo=()=>state+(state==='hangar'?':'+HG.tab:state==='party'?':'+PT.view:'')+(UI.style.display!=='none'&&UI.innerHTML?'+Dialog':'');
 for(let n=0;n<N;n++){ const w=wo(); besucht[w]=(besucht[w]||0)+1; if(w===alt) gleich++; else { gleich=0; alt=w; } if(gleich===260&&!w.startsWith('play')&&!w.startsWith('editor')){ out.push(['steht seit 260 Tippern: '+w,spur.slice(-4)]); }
   if(gleich>300){ hideUI(); paused=false; toMenu(); gleich=0; }
   const kn=[...document.querySelectorAll('button,input[type=checkbox],select')].filter(b=>b.offsetParent&&!/delete|log ?in|create account|google|sign|reload|update|reset|import/i.test(b.textContent||'')); const r=rnd(); let x=R.left+rnd()*R.width, y=R.top+rnd()*R.height;
   if(r<0.25){ x=R.left+(rnd()<0.5?rnd()*0.12:1-rnd()*0.12)*R.width; y=R.top+rnd()*0.16*R.height; }
   if(kn.length&&rnd()<0.6){ const b=kn[Math.floor(rnd()*kn.length)]; spur.push('Knopf '+(b.textContent||b.type).slice(0,24)); try{ b.click(); }catch(e){ out.push(['Knopf '+b.textContent,e.message]); } }
   else if(r<0.8){ spur.push(w+' tipp '+[((x-R.left)/R.width).toFixed(2),((y-R.top)/R.height).toFixed(2)]); ev('pointerdown',x,y); fr(1); ev('pointerup',x,y); ev('click',x,y); }
   else if(r<0.92){ const x2=R.left+rnd()*R.width, y2=R.top+rnd()*R.height; spur.push(w+' wisch'); ev('pointerdown',x,y); for(let i=1;i<=5;i++){ ev('pointermove',x+(x2-x)*i/5,y+(y2-y)*i/5); fr(1); } ev('pointerup',x2,y2); }
   else if(r<0.95){ spur.push(w+' zwei Finger'); ev('pointerdown',x,y,1); ev('pointerdown',R.left+rnd()*R.width,R.top+rnd()*R.height,2); fr(2); ev('pointerup',x,y,1); ev('pointerup',x,y,2); }
   else { const k=['Escape','Enter','ArrowRight','ArrowLeft','Space','KeyP','KeyR'][Math.floor(rnd()*7)]; spur.push(w+' Taste '+k); const o={code:k,key:k,bubbles:true}; window.dispatchEvent(new KeyboardEvent('keydown',o)); fr(1); window.dispatchEvent(new KeyboardEvent('keyup',o)); }
   fr(1+Math.floor(rnd()*rnd()*24)); if(n%40===0) await new Promise(r=>setTimeout(r,0));
   if(n%25===0){ try{ const d=C.getContext('2d').getImageData(0,0,C.width,C.height).data; let g=true; for(let i=0;i<d.length&&g;i+=4*9973) if(Math.abs(d[i]-d[0])+Math.abs(d[i+1]-d[1])+Math.abs(d[i+2]-d[2])>8) g=false; if(g){ if(letzte===w) out.some(o=>o[0]==='einfarbig '+w)||out.push(['einfarbig '+w,spur.slice(-4)]); letzte=w; } else letzte=''; }catch(e){} } }
 return [out.slice(0,14),besucht]; }"""
async def main():
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 2500; seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1; w, h = map(int, (sys.argv[3] if len(sys.argv) > 3 else "844x390").split("x")); bauen()
    async with Lauf(w, h) as L:
        g = await L.seite(vor=False); await g.evaluate("""a=>{ window.requestAnimationFrame=()=>0; muted=true; audioInit=()=>{}; if(a){ for(const W of WORLDS) for(const id of W.ids) save.levels[id]={stars:[true,true,false],done:true,bestTime:80,bestCoins:9}; save.coins=900; } }""", seed % 2 == 0)
        r = await g.evaluate(T, [N, seed]); [print("  ", json.dumps(q, ensure_ascii=False)[:900]) for q in r[0]]; print(json.dumps(r[1], ensure_ascii=False)[:1500]); print("Seitenfehler", list(dict.fromkeys(L.fehler))[:6]); await g.screenshot(path=f"{BILDER}/tipper-{seed}.png")
asyncio.run(main())
