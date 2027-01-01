"""Zufallsspieler: python3 zufall.py [ids oder Welten] [--s=Sekunden] [--seed=n] [--json=datei]
Springt, läuft und schießt ziellos, ab und zu an einen anderen Ort des Levels versetzt (Münzen, Sterne, Flaggen). Meldet
Ausnahmen, unendliche Werte, Figur im Boden, anwachsende Listen, Stellen ohne Ausweg und alles, was nach Tod und Neustart
anders aussieht als beim frischen Betreten (Felder, Plattformen, Gegner, Merker des Levels)."""
import json, time
from gemeinsam import *
T = r"""([id,SEK,SEED])=>{
 let s=SEED*7919+id.length; for(const c of id) s=(s*31+c.charCodeAt(0))>>>0; const rnd=()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
 const out=[], seen=new Set(), rep=(a,b)=>{ const k=a; if(seen.has(k)) return; seen.add(k); out.push([a,b]); };
 const nah=()=>[+P.x.toFixed(1),+P.y.toFixed(1)], einf=v=>typeof v==='number'||typeof v==='boolean'||typeof v==='string';
 const i=LV_BY_ID[id]; const boss=()=>L.boss&&L.boss.alive;
 const laden=()=>{ loadLevel(i); state='play'; banner=0; P.wait=false; };
 const bildE=e=>{ const o={}; for(const k in e) if(einf(e[k])) o[k]=e[k]; return o; };
 const bildL=()=>{ const o={}; for(const k in L) if(einf(L[k])) o[k]=L[k]; else if(Array.isArray(L[k])) o[k+'#']=L[k].length; return o; };
 const bildP=()=>{ const o={}; for(const k in P) if(einf(P[k])) o[k]=P[k]; else if(P[k]&&typeof P[k]==='object') o[k]='obj'; return o; };
 try{
  laden(); const E0=new Map(ents.map(e=>[e,bildE(e)])), G0=L.grid.slice(), L0=bildL(), P0=bildP();
  const orte=[...ents.filter(e=>['coin','star','check'].includes(e.k)).map(e=>[e.x,e.y]),[L.start.x,L.start.y]];
  const N=Math.round(SEK/TICK), phase=Math.round(14/TICK); let box=null, dirn=1, fest=0, max0=ents.length;
  const tasten=()=>{ keys.ArrowLeft=dirn<0; keys.ArrowRight=dirn>0; };
  for(let n=0;n<N&&state==='play';n++){
    if(n%phase===0){ if(box&&!box.tot&&box.ph>=1&&box.x1-box.x0<2.2&&box.y1-box.y0<7.5&&box.y1-box.y0>0.5) rep('ohne Ausweg '+Math.floor(box.x0)+','+Math.floor(box.y1),[[box.x0,box.x1,box.y0,box.y1].map(v=>+v.toFixed(1)),JSON.stringify(bildP()),box.ta]);
      if(n%(phase*2)===0){ const o=orte[Math.floor(rnd()*orte.length)]; if(!P.dead&&!overlapSolid(o[0],o[1]+0.2,PW,PH)){ P.x=P.ox=o[0]; P.y=P.oy=o[1]+0.2; P.vx=P.vy=0; P.plat=null; } box={ph:0,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,tot:false}; } else box={ph:1,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,tot:false}; }
    if(n%24===0){ const r=rnd(); if(r<0.13) dirn=-dirn; else if(r<0.18) dirn=0; else if(!dirn) dirn=rnd()<0.6?1:-1; tasten(); }
    if(n%9===0){ if(rnd()<0.18){ input.jumpEdge=true; keys.Space=true; } else if(rnd()<0.25) keys.Space=false; if(rnd()<0.06) input.fireEdge=true; }
    if(box&&n%30===0) box.ta=(box.ta||'')+(dirn<0?'l':dirn?'r':'-');
    if(P.inv<1&&!P.dead) P.inv=2; if(L.lives!=null) L.lives=4;
    step();
    if(P.win){ laden(); E0.clear(); for(const e of ents) E0.set(e,bildE(e)); for(let j=0;j<G0.length;j++) G0[j]=L.grid[j]; Object.assign(L0,bildL()); box=null; n+=phase-n%phase-1; continue; }
    if(P.dead) box&&(box.tot=true); if(box){ box.x0=Math.min(box.x0,P.x); box.x1=Math.max(box.x1,P.x); box.y0=Math.min(box.y0,P.y); box.y1=Math.max(box.y1,P.y); }
    if(!isFinite(P.x+P.y+P.vx+P.vy)){ rep('Figur NaN',nah()); return out; }
    if(!P.dead&&!P.hidden&&overlapSolid(P.x,P.y-0.02,PW-0.1,PH-0.1)){ if(++fest===60) rep('Figur im Boden '+Math.floor(P.x)+','+Math.floor(P.y),nah()); if(fest>400){ const o=orte[0]; P.x=P.ox=o[0]; P.y=P.oy=o[1]; fest=0; } } else fest=0;
    if(n%60===0){ for(const e of ents) for(const k of ['x','y','vx','vy','t']) if(e[k]!==undefined&&e[k]!==null&&!isFinite(e[k])) rep('Ding NaN '+(e.type||e.k)+'.'+k,nah());
      if(ents.length>max0+140) rep('viele Dinge',[max0,ents.length]); if(parts.length>1500) rep('viele Funken',parts.length); }
    if(n%47===0){ try{ drawWorld(1); drawHUD(); }catch(e){ rep('Bild: '+e.message,[nah(),(e.stack||'').slice(0,200)]); } }
  }
  for(const k in keys) keys[k]=false; input.jumpEdge=input.fireEdge=false;
  // Tod und Neustart
  P.inv=0; L.check=null; for(const e of ents) if(e.k==='check') e.on=false; if(L.lives!=null) L.lives=4; P.shield=false; if(!P.dead) die(false); let g=0; while(P.dead&&g++<900) step(); P.wait=false;
  const feld={}; for(let j=0;j<G0.length;j++) if(G0[j]!==L.grid[j]){ const q=String.fromCharCode(G0[j])+'>'+String.fromCharCode(L.grid[j]); feld[q]=(feld[q]||0)+1; } for(const q in feld) out.push(['Feld '+q,feld[q]]);
  const L1=bildL(); for(const k of new Set([...Object.keys(L0),...Object.keys(L1)])) if(L0[k]!==L1[k]&&!(typeof L0[k]==='number'&&typeof L1[k]==='number'&&Math.abs(L0[k]-L1[k])<0.1)) out.push(['L.'+k,[L0[k],L1[k]]]);
  const P1=bildP(); for(const k of new Set([...Object.keys(P0),...Object.keys(P1)])) if(!['x','y','ox','oy','inv','lastGround','face','walk','blink','ground','vy','airT','sqx','sqy','plat'].includes(k)&&P0[k]!==P1[k]&&!(!P0[k]&&!P1[k])) out.push(['P.'+k,[P0[k],P1[k]]]);
  const da=new Set(ents); const fehlt={}, neu={}; for(const [e,o] of E0){ if(!da.has(e)){ if(!['coin','star'].includes(e.k)&&!(e.k==='enemy'&&!e.alive)) fehlt[e.type||e.k]=(fehlt[e.type||e.k]||0)+1; continue; } if(e.k==='enemy'&&!e.alive) continue; for(const k of new Set([...Object.keys(o),...Object.keys(e)])){ const v=e[k]; if(!einf(v)&&v!==undefined&&v!==null) continue; if(o[k]===v||(!o[k]&&!v)) continue; if(typeof v==='number'&&typeof o[k]==='number'&&Math.abs(v-o[k])<0.25) continue; if(['ox','oy'].includes(k)) continue; rep('E '+(e.type||e.k)+'.'+k,[o[k],v]); } }
  for(const e of ents) if(!E0.has(e)) neu[e.type||e.k]=(neu[e.type||e.k]||0)+1; for(const k in fehlt) out.push(['fehlt '+k,fehlt[k]]); for(const k in neu) out.push(['neu '+k,neu[k]]);
 }catch(e){ rep('AUSNAHME '+e.message,(e.stack||'').slice(0,400)); }
 for(const k in keys) keys[k]=false; return out; }"""
async def main():
    opt = dict(a[2:].split("=") for a in sys.argv[1:] if a.startswith("--")); wahl = [a for a in sys.argv[1:] if not a.startswith("--")]; sek = int(opt.get("s", 90)); seed = int(opt.get("seed", 1)); erg = {}
    bauen()
    async with Lauf(844, 390) as L:
        g = await L.seite(); ids = await g.evaluate("()=>Object.keys(LV_BY_ID)"); ids = [i for i in ids if i[0].isdigit() and (not wahl or i in wahl or i.split("-")[0] in wahl)]
        for id in ids:
            t = time.time()
            try: r = await asyncio.wait_for(g.evaluate(T, [id, sek, seed]), 120)
            except Exception as e: r = [["HÄNGT/" + type(e).__name__, str(e)[:200]]]; await g.close(); g = await L.seite()
            erg[id] = r; print(id, round(time.time() - t, 1), json.dumps(r, ensure_ascii=False)[:1500], flush=True)
        print("Fehler", L.fehler[:5])
    if "json" in opt: json.dump(erg, open(opt["json"], "w"), ensure_ascii=False)
if __name__ == "__main__": asyncio.run(main())
