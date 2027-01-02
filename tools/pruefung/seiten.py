"""Papierwelt: Fällt man durch eine Seite, die gerade umklappt? Viele zufällige Sprünge auf alle Seiten von Welt 20."""
from gemeinsam import *
async def main():
    bauen()
    async with Lauf(420,200) as L:
        g=await L.seite(); print(await g.evaluate("""()=>{ let n=0, steht=0, durch=0, daneben=0; const wo={};
  for(const id of ['20-1','20-2','20-3','20-4','20-5','20-6','20-F']){ for(let v=0;v<130;v++){ loadLevel(LV_BY_ID[id]); state='play'; banner=0; P.wait=false; hurt=()=>{}; die=()=>{}; readInput=()=>({left:false,right:false,jump:false,jumpHeld:false});
     const q=L.pag[v%L.pag.length]; let k=0; levelTime=Math.random()*30; while(pgLage(q)[1]<0.02+Math.random()*0.5&&k++<2000) { levelTime+=TICK; }
     const s0=pgLage(q), w0=pgWink(...s0), r=0.5+Math.random()*(q.len-0.9), x=q.hx+Math.cos(w0)*r; if(Math.abs(Math.cos(w0))<0.3) continue; const y=q.y-Math.sin(w0)*r-0.3-Math.random()*0.8; if(overlapSolid(x,y,PW,PH)) continue;
     P.x=P.ox=x; P.y=P.oy=y; P.vx=(Math.random()-0.5)*4; P.vy=Math.random()*9; P.ground=false; P.plat=null; P.pgn=0; let vor=true, erg=null;
     for(let i=0;i<70&&!erg;i++){ step(); if(P.pgn||P.ground||P.plat){ erg='steht'; break; } const [s,u]=pgLage(q); if(u<0){ continue; } const w=pgWink(s,u), c=Math.cos(w), dx=P.x-q.hx; if(Math.abs(c)<0.13){ vor=null; continue; } const rr=dx/c; if(rr<0.1||rr>q.len){ vor=null; continue; } const o=q.y-Math.tan(w)*dx, ob=P.y<=o+0.05; if(vor===true&&!ob&&P.y-o<1.5){ step(); step(); erg=P.pgn||P.ground||P.plat?'steht':'durch'; } vor=ob; }
     n++; if(erg==='steht') steht++; else if(erg==='durch'){ durch++; wo[id]=(wo[id]||0)+1; } else daneben++; } }
  return {Sprünge:n,steht,durch,daneben,wo}; }""")); print(L.fehler[:3])
asyncio.run(main())
