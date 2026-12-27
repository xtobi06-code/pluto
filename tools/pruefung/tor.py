"""Festungstor als Speicherpunkt: hineingehen, im Saal sterben, wieder vor dem Tor stehen, noch einmal hineingehen. python3 tor.py [Level …]"""
from gemeinsam import *
async def main():
    bauen(); f=[]
    async with Lauf(844,390) as L:
        pg=await L.seite(); ids=sys.argv[1:] or await pg.evaluate("()=>LEVELS.map(l=>l.id).filter(i=>i.endsWith('F'))")
        for id in ids:
            r=await pg.evaluate("""id=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); state='play'; P.wait=false; banner=0; const g=L.fort.in, o=[]; ents=ents.filter(e=>e.k!=='enemy'||e.type==='boss'); P.x=P.ox=g.x-7; P.y=P.oy=g.y; const rein=()=>{ let i=0; for(;i<900&&fortZone(P.x)!=='hall';i++){ if(P.dead) P.dead=false; input.right=true; P.wait=false; fr(); } input.right=false; return i<900; };
              o.push(rein()); for(let i=0;i<150;i++) fr(); const schild=P.shield; P.shield=false; P.inv=0; const l0=L.lives; die(false); let i=0; for(;i<600&&(P.dead||fortZone(P.x)==='hall');i++) fr(); o.push(!P.dead&&fortZone(P.x)==='out'&&Math.abs(P.x-g.x)<4&&Math.abs(P.y-g.y)<0.3); o.push(l0-L.lives===1,state==='play'); for(let k=0;k<60;k++) fr(); o.push(rein(),L.boss.hp===(L.boss.maxHp||3)); return [o,schild]; }""",id)
            print(id,r); 
            if not all(r[0]): f.append(id)
        print("schlecht:",f,"Fehler",list(dict.fromkeys(L.fehler))[:4])
asyncio.run(main())
