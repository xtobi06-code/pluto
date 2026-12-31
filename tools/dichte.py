"""Füllt ruhige Strecken der Welten 17–30 mit Monstern: python3 tools/dichte.py [--trocken]  → tools/dichte.json (wird von bau.save eingesetzt).
Maß: Welt 9–12 haben 5–6 Monster je 100 Felder und selten mehr als 12 ruhige Felder am Stück. Abstand zu Flaggen, Geräten, Rand und Anfang wird eingehalten.
Von Hand streichen: Eintrag aus dichte.json löschen (nicht neu erzeugen) oder die Stelle in WEG eintragen."""
import sys, json, asyncio, os; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,R+'/tools/pruefung')
from gemeinsam import *
JS=r"""()=>{ const o={}; const H=(a,b)=>{ const s=Math.sin(a*127.1+b*311.7)*43758.5; return s-Math.floor(s); }; const EIG={17:"ď",18:"ģ",19:"ğ",20:"ő",22:"ŷ",23:"ħ",24:"ǧ",25:"ǯ",26:"ǒ",27:"ǵ",28:"ǫ",29:"ȟ"}, LANG={19:13,29:12,28:11};
 for(let w=16;w<30;w++) for(const [li,id] of WORLDS[w].ids.entries()){ loadLevel(LV_BY_ID[id]); const nr=w+1, end=L.fort?L.fort.h0-9:L.W-10, sperr=new Uint8Array(L.W+20), sp=(x,r)=>{ for(let q=Math.floor(x-r);q<=x+r;q++) if(q>=0&&q<L.W) sperr[q]=1; };
  for(const e of ents){ if(e.k==="coin") continue; if(e.k==="flag"||e.k==="check"||e.k==="cp") sp(e.x,4); else if(e.k==="enemy") sp(e.x,e.type==="boss"?30:4); else if(e.k==="star") sp(e.x,0); else sp(e.x+(e.w||0)/2,(e.w||1)/2+0.8); }
  for(const k in L){ const v=L[k]; if(Array.isArray(v)) for(const q of v) if(q&&typeof q==="object"&&typeof q.x==="number"&&!q.k) sp(q.x,(q.w||0)/2+2); }
  const boden=x=>{ for(let y=3;y<L.H;y++){ const c=tch(x,y); if(SOLID.has(c)){ for(let h=1;h<=4;h++) if(tch(x,y-h)!=="."&&tch(x,y-h)!==" "&&tch(x,y-h)!=="o"&&tch(x,y-h)!=="") return null; return y; } if(c==="-") return null; } return null; };
  const E=[]; let a=null, ya=null, n0=0; const ab=b=>{ if(a==null) return; const n=b-a+1; if(n>=6){ const k=Math.max(1,Math.round(n/7.5)); for(let i=0;i<k;i++){ const x=Math.round(a+(i+0.5)*n/k), h=H(nr*10+li,x); n0++; let c; const eig=EIG[nr]; if(eig&&n0%2===1&&n/k>=(LANG[nr]?LANG[nr]-4:6)) c=eig; else c=h<0.34?"s":h<0.67?"j":h<0.86?"g":"u"; const y=c==="u"?ya-4:c==="ď"?ya-4:ya-1; E.push([x,y,c]); } if(k>=2) for(let i=1;i<k;i+=2){ const x=Math.round(a+i*n/k); E.push([x,ya-1,"^"],[x+1,ya-1,"^"]); } } a=null; };
  for(let x=11;x<=end;x++){ const y=sperr[x]?null:boden(x); if(y==null||a!=null&&y!==ya){ ab(x-1); } if(y!=null&&a==null){ a=x; ya=y; } } ab(end); if(E.length) o[id]=E; } return o; }"""
async def main():
    bauen()
    async with Lauf(640,300) as L:
        g=await L.seite(); r=await g.evaluate(JS); print({k:len([q for q in v if q[2]!='^']) for k,v in r.items()}, sum(len([q for q in v if q[2]!='^']) for v in r.values()), L.fehler[:2])
        if "--trocken" not in sys.argv: json.dump(r,open(R+'/tools/dichte.json','w'),ensure_ascii=False,separators=(',',':'))
asyncio.run(main())
