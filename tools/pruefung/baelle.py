"""Zirkusbälle allein: Wandton, mehrere Bälle, liegen bleiben, wieder benutzen, absteigen. python3 baelle.py"""
from gemeinsam import *
T=r"""()=>{ const o={}; let ton=0, roll=0; const s0=SFX.baStoss; SFX.baStoss=()=>{ ton++; }; const lad=id=>{ loadLevel(LV_BY_ID[id]); state='play'; banner=0; P.wait=false; hurt=()=>{}; }; const sch=n=>{ for(let i=0;i<n;i++) step(); }, K=(l,r)=>{ keys.ArrowLeft=l; keys.ArrowRight=r; }, B=()=>ents.filter(e=>e.k==='ball'&&!e.aus); const auf=e=>{ P.x=P.ox=e.x; P.y=e.y-3.2; P.oy=P.y-0.1; P.vy=3; P.vx=0; P.baL=0; P.ground=false; let n=0; while(!P.baN&&n++<60) step(); return P.baN===e.n+1; }; const spr=()=>{ input.jumpEdge=true; keys.Space=true; step(); step(); keys.Space=false; };
 /* 1 gegen die Wand drücken */ lad('22-1'); let b=B()[0]; o.auf=auf(b); K(false,true); sch(420); o.anWand=[+b.x.toFixed(2),+b.v.toFixed(2)]; ton=0; sch(300); o.toeneBeimSchieben=ton; const x1=b.x; sch(60); o.zittern=+(b.x-x1).toFixed(3);
 /* 2 nachgelegt, erster bleibt */ o.baelleStelle1=B().filter(e=>e.m===0).map(e=>+e.x.toFixed(1)); K(false,false); spr(); K(true,false); sch(40); K(false,false); sch(400); o.nachAbsprung=[+P.x.toFixed(1),+P.y.toFixed(1),+b.x.toFixed(1),P.baN||0]; sch(900); o.liegtNoch=!b.aus&&+b.x.toFixed(1);
 /* 3 zweiter Ball stößt den ersten */ const c=B().find(e=>e.m===0&&e!==b); o.zweiter=!!c&&auf(c); K(false,true); ton=0; sch(520); o.stoss=[+b.x.toFixed(2),+c.x.toFixed(2),'Abstand',+Math.abs(b.x-c.x).toFixed(2),'Töne',ton]; ton=0; sch(240); o.stossRuhe=ton; K(false,false); 
 /* umsteigen auf den liegenden */ spr(); K(false,true); let n=0; while(n++<80&&P.baN!==b.n+1) step(); K(false,false); o.umgestiegen=[P.baN===b.n+1,P.baN,P.x.toFixed(1),P.y.toFixed(1),P.ground,b.x.toFixed(1),c.x.toFixed(1),b.y,n];
 /* 4 absteigen im Stand nach links und rechts, und aus der Fahrt */ for(const [nam,fahrt,dr] of [['standRechts',0,1],['standLinks',0,-1],['fahrtWeiter',1,1],['fahrtLos',1,0],['fahrtZurueck',1,-1]]){ lad('22-1'); b=B()[0]; auf(b); K(false,!!fahrt); sch(fahrt?75:30); spr(); K(dr<0,dr>0); let m=0; while(m++<120&&!P.ground&&!P.baN) step(); K(false,false); o[nam]=P.baN?'wieder auf dem Ball':'unten, '+(P.x-b.x).toFixed(1)+' vom Ball'; sch(200); o[nam]+=' v='+b.v.toFixed(2); }
 SFX.baStoss=s0; return o; }"""
async def main():
    bauen()
    async with Lauf(640,300) as L:
        g=await L.seite()
        for k,v in (await g.evaluate(T)).items(): print(k,v)
        print("Fehler",L.fehler[:3])
asyncio.run(main())
