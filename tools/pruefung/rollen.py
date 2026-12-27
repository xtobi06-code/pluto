"""Rollen in Hangar und Shop: Rechenzeit je Bild (mit Ausgabe aufs Bild), im Stand und beim Wischen. python3 rollen.py"""
from gemeinsam import *
async def main():
    async with Lauf(844,390,3) as L:
        pg=await L.seite()
        r=await pg.evaluate("""()=>{ const o={}, id=9; save.coins=99999;
          const mess=(n,f)=>{ const l=[]; for(let i=0;i<n;i++){ f(i); const a=performance.now(); frameIn(last+16.7); cx.getImageData(0,0,1,1); l.push(performance.now()-a); } l.sort((a,b)=>a-b); return [l[n>>1],l[Math.floor(n*0.95)],l[n-1]].map(v=>+v.toFixed(1)); };
          const T=[["Equip","skin"],["Equip","blaster"],["Equip","buddy"],["Equip","rocket"],["Equip","jet"],["Shop","skin"],["Shop","blaster"],["Shop","buddy"],["Shop","rocket"],["Shop","jet"],["Shop","pack"]];
          for(const [tab,k] of T){ showHangar(''); hgTab(tab==="Equip"?"equip":"shop"); if(tab==="Equip") HG.slot=k; else HG.cat=k; for(let i=0;i<30;i++) frameIn(last+16.7); if(!HG.list){ o[tab+" "+k]='keine Liste'; continue; } const st=mess(40,()=>0), q=HG.list, x=q.x+q.w/2, y0=q.y+q.h*0.9; hgDown(x,y0,id); let y=y0; const dr=mess(50,i=>{ y-=q.h*0.06; if(i%14===13){ hgUp(x,y,id); y=y0; hgDown(x,y,id); } else hgMove(x,y,id); }); hgUp(x,y,id); o[tab+" "+k]={Stand:st,Wischen:dr,Weg:Math.round(q.max)}; HG.lv=0; } return o; }""")
        print("Millisekunden je Bild: Mitte, 95 %, längstes"); [print(f"{k:15}",v) for k,v in r.items()]; print("Fehler",L.fehler[:3])
asyncio.run(main())
