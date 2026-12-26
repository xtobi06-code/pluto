"""Spielt Level mit einer Vorausschau über das echte Spiel und nimmt den Lauf auf (Rohdaten für das Vorschaubild der Kampagne).
python3 aufnahme_level.py 1-2,3-1 Sekunden Zielordner"""
import sys, json
from gemeinsam import *
JS = r"""()=>{ window.TAKTE=Math.round(1/TICK);
 window.SN=()=>structuredClone({L,P,ents,parts:[],pops:[],cam,v:[tick,freeze,trauma,levelTime,winT,deadT,state,ZZ.z,L.coins]});
 window.RS=s=>{ const q=structuredClone(s); L=q.L; P=q.P; ents=q.ents; parts=q.parts; pops=q.pops; cam=q.cam; [tick,freeze,trauma,levelTime,winT,deadT,state,ZZ.z]=q.v; };
 window.MA={r:[1,0],j:[1,1],J:[1,2],w:[0,0],u:[0,2],l:[-1,0],L:[-1,2],d:[1,3],f:[1,4]};
 /* ein Baustein: Richtung und Sprung (1 kurz, 2 lang, 3 doppelt, 4 Schuss), n Schritte */
 window.TU=(m,n,cb)=>{ const [d,j]=MA[m]; input.left=d<0; input.right=d>0; for(let i=0;i<n;i++){ if(j&&j<4&&i===0){ input.jumpEdge=true; input.jump=true; } if(j===4&&i===0) input.fireEdge=true; const hold=j===2||j===3?n:j===1?n*0.35:0; const h=i<hold; keys.Space=h; input.jump=h; if(j===3&&i===Math.floor(n*0.75)) input.jumpEdge=true; step(); if(cb) cb(); if(P.dead||state!=="play") break; } };
 window.WERT=(k0)=>{ let k=0; if(P.dead||state==="over") return -1e4; for(const e of ents) if(e.k==="enemy"&&!e.alive) k++; const st=L.stars.filter(Boolean).length; if(L.boss&&window.BOSS){ const b=L.boss; return -b.hp*(b.alive?14:0)+(b.alive?0:60)-Math.abs(Math.abs(P.x-b.x)-3.5)*0.5+(P.ground?0.3:0)-(3-(L.lives??3))*25-(P.y>L.H-1?50:0); } const rk=ents.find(e=>e.k==="rocket"), rx=rk?rk.x:1e9; return Math.min(P.x,rx)-Math.max(0,P.x-rx)+(L.kk||0)*4+L.coins*0.55+st*7+(P.ground?0.4:0)-(L.hits||0)*20+(state==="complete"?30:0); };
 window.SPIEL=(id,sek,seed)=>{ ZZ.z=seed; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; banner=0; L.lives=3; window.BOSS=id.endsWith("F"); if(BOSS&&L.boss){ if(L.fort&&typeof fortGo==="function") fortGo(false); const b=L.boss; P.x=P.ox=b.x-6; P.y=P.oy=b.y; for(let i=0;i<300&&!landsWithin(0.05);i++) step(); if(window.HP) b.hp=Math.min(b.hp,HP); } const R={id,world:L.world,th:BG.theme,W:L.W,H:L.H,grid:Array.from(L.grid),start:[P.x,P.y],fr:[],ne:[],tl:[]}; let n=0, kills=new Set(), nid=0, last=Array.from(L.grid), ids=new Map();
  const cap=()=>{ n++; for(const e of ents) if(e.k==="enemy"&&!e.alive&&!e.__c){ e.__c=1; L.kk=(L.kk||0)+1; } if(n%Math.round(TAKTE/30)) return; const f={p:[P.x,P.y,P.face,P.ground?1:0,P.sqx,P.sqy,P.boost>0?1:0,P.dead?1:0,P.shield?1:0,P.nova>0?1:0,P.mega>0?1:0,P.hidden?1:0],c:[cam.x,cam.y],e:{},pop:pops.map(q=>[q.x,q.y,q.t]),b:[...L.bumps],co:L.coins}; for(const e of ents){ if(e.__i==null) e.__i=NID.n++; if(Math.abs(e.x-P.x)>15) continue; const o={}; for(const k in e){ const v=e[k]; if(k==="ox"||k==="oy"||k[0]==="_") continue; if(typeof v==="number") o[k]=Math.round(v*1000)/1000; else if(typeof v==="string"||typeof v==="boolean") o[k]=v; else if(Array.isArray(v)&&v.length<6&&v.every(z=>typeof z==="number")) o[k]=v; } f.e[e.__i]=o; } for(let i=0;i<L.grid.length;i++) if(L.grid[i]!==last[i]){ R.tl.push([R.fr.length,i,L.grid[i]]); last[i]=L.grid[i]; } R.fr.push(f); };
  window.NID={n:0}; ents.forEach(e=>e.__i=NID.n++); const A=BOSS?["r","J","d","w","u","l","L","f"]:["r","j","J","d","w","u","l","f"], B=BOSS?["r","J","l","L","w","f"]:["r","J","j","d","w"], N1=Math.round(TAKTE*0.22), N2=Math.round(TAKTE*0.5); const plan=[]; let hist=[];
  while(R.fr.length<sek*30&&state==="play"&&!P.dead){ const s=SN(), mt=muted; let best=null, bs=-1e9; for(const a of A){ RS(s); TU(a,N1,cntK); if(P.dead) continue; const s2=SN(), va=WERT(); for(const b of B){ RS(s2); TU(b,N2,cntK); let v=WERT(); if(!P.dead){ TU("r",N1,cntK); v=Math.max(v-0.2,WERT()-0.4); if(P.dead) v-=8; } v-=(a==="w"||a==="l"?0.25:0)+(a==="j"||a==="J"||a==="d"?0.12:0)+(a==="f"?0.1:0); if(v>bs){ bs=v; best=a; } } } RS(s); if(!best) best="J"; hist.push(best); TU(best,N1,cap); }
  for(let i=0;i<20;i++) if(state==="play"||state==="complete"){ input.left=input.right=false; }
  R.end=[state,P.dead,P.x,L.coins,L.kk||0,L.boss?[L.boss.hp,L.boss.alive]:L.stars.filter(Boolean).length,hist.join("")]; return R; };
 window.cntK=()=>{ for(const e of ents) if(e.k==="enemy"&&!e.alive&&!e.__c){ e.__c=1; L.kk=(L.kk||0)+1; } };
 window.ZZ={z:1}; window.HP=4; Math.random=()=>{ ZZ.z=(ZZ.z+0x6D2B79F5)|0; let t=Math.imul(ZZ.z^(ZZ.z>>>15),1|ZZ.z); t=t+Math.imul(t^(t>>>7),61|t)^t; return ((t^(t>>>14))>>>0)/4294967296; }; dust=()=>{}; }"""
async def main():
    ids=sys.argv[1].split(","); sek=float(sys.argv[2]); ziel=sys.argv[3]
    async with Lauf(844,390) as L:
        pg=await L.seite(); await pg.evaluate(JS)
        for id in ids:
            try: q=await pg.evaluate("([id,s])=>JSON.stringify(SPIEL(id,s,7))",[id,sek])
            except Exception as e: print(id,"Fehler",str(e)[:300]); continue
            open(f"{ziel}/lv{id}.json","w").write(q); r=json.loads(q); print(id,r["th"],round(len(r["fr"])/30,1),"s",r["end"][:6],len(q)//1000,"kB",flush=True)
        print(L.fehler[:3])
asyncio.run(main())
