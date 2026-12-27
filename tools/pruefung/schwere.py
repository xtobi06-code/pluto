"""Wie schwer ist jedes Level für einen Menschen? python3 schwere.py [1-1,1-2 | welt 3 | alle] [Durchgänge]
Ein vorausschauender Testspieler mit menschlicher Verzögerung (etwa 0,1 s, mal mehr, mal weniger) spielt jedes Level mit echten Gegnern. Gezählt werden Tode und wo sie passieren."""
import re, json
from gemeinsam import *
AUTO=re.search(r'JS = r"""(.*?)"""', open(HIER+"/aufnahme_level.py").read(), re.S).group(1)
JS=r"""()=>{ window.MENSCH=(id,seed)=>{ ZZ.z=seed; startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); P.wait=false; banner=0; window.BOSS=false; const tode=[], A=["r","j","J","d","w","u","l"], B=["r","J","j","d","w"], N1=Math.round(TAKTE*0.2), N2=Math.round(TAKTE*0.5), ziel=L.fort?L.fort.in.x-1:(ents.find(e=>e.k==="rocket")||{x:1e9}).x-0.8; let alt="r", n=0, hits=0, ht=[], steh=0, mx=P.x, z=seed; const zf=()=>{ z=(z*16807)%2147483647; return z/2147483647; }; const h0=hurt; let spiel=0;
   const messen=()=>{}; while(n++<900&&tode.length<10){ if(state==='complete'||P.win) break; if(P.x>=ziel) break; if(state!=='play') break; if(P.dead){ tode.push([Math.round(P.x),Math.round(P.y)]); L.lives=9; let k=0; while(P.dead&&k++<400) step(); P.wait=false; alt="r"; mx=P.x; steh=0; continue; }
     const s=SN(); let best=null, bs=-1e9; const LM=Math.round(TAKTE*0.1), vor=()=>TU(MA[alt][0]>0?"r":MA[alt][0]<0?"l":"w",LM,cntK); /* der Mensch rechnet mit seiner eigenen Verzögerung, trifft sie aber nicht genau */ for(const a of A){ RS(s); if(a!==alt) vor(); if(P.dead) continue; TU(a,N1,cntK); if(P.dead) continue; const s2=SN(), sh1=P.shield; for(const b of B){ RS(s2); TU(b,N2,cntK); let v=P.dead?-1e4:P.x+(P.ground?0.4:0)-(s.P.shield&&!P.shield?6:0)-(s.P.inv<P.inv&&P.inv>1?6:0)+(state==='complete'?40:0); if(!P.dead){ TU("r",N1,cntK); if(P.dead) v-=6; } if(steh>12) v+=(P.y<s.P.y?1.5:0)+zf()*3; v-=(a==="w"||a==="l"?0.2:0)+(a==="j"||a==="J"||a==="d"?0.1:0); if(v>bs){ bs=v; best=a; } } } RS(s); if(!best) best=zf()<0.5?"J":"l";
     /* Reaktion: ein paar Takte lang läuft noch die alte Entscheidung (nur die Richtung), der neue Sprung kommt entsprechend später und ist ungenau lang */ const lag=best!==alt?Math.max(0,Math.round(TAKTE*(0.1+0.045*(zf()+zf()-1)))):0; if(lag) TU(MA[alt][0]>0?"r":MA[alt][0]<0?"l":"w",lag,()=>{}); if(!P.dead&&state==='play') TU(best,N1+Math.round(zf()*2-1),()=>{}); alt=best; if(P.x>mx+0.5){ mx=P.x; steh=0; } else steh++; if(steh>70) { tode.push(['hängt',Math.round(P.x),Math.round(P.y)]); break; } }
   return {id,ok:state==='complete'||P.win||P.x>=ziel,x:Math.round(P.x),W:L.W,tode,zeit:Math.round(levelTime)}; }; }"""
async def main():
    bauen(); a=sys.argv[1:]; n=int(a.pop()) if len(a)>1 and a[-1].isdigit() and a[0]!="welt" else 1
    async with Lauf(844,390) as L:
        pg=await L.seite(); alle=await pg.evaluate("LEVELS.map(l=>l.id)"); ids=alle if not a or a[0]=="alle" else [i for i in alle if i.startswith(a[1]+"-")] if a[0]=="welt" else a[0].split(",")
        await pg.evaluate(AUTO.replace("dust=()=>{};","")); await pg.evaluate("()=>{ updateParts=()=>{ parts.length=0; pops.length=0; }; trauma=0; }"); await pg.evaluate(JS)
        for id in ids:
            T=[]; ok=0; z=[]
            for k in range(n):
                try: r=await asyncio.wait_for(pg.evaluate("([i,s])=>MENSCH(i,s)",[id,11+k*7]),240)
                except Exception as e: print(id,"Abbruch",str(e)[:120]); break
                T+=r["tode"]; ok+=r["ok"]; z.append(r["zeit"])
            print(id.ljust(5),"geschafft",f"{ok}/{n}","Tode",len(T)/max(1,n),"Zeit",z,"wo",T if ok==n else [T,r["x"],"von",r["W"]],flush=True)
asyncio.run(main())
