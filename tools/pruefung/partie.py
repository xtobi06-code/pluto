# Spielt ganze Partien ohne Bildschirm und meldet alles, was nach einem Fehler aussieht:
# Texte übereinander oder am Rand, undefined/NaN, unsichtbare Figuren, stehende Abläufe, Kristall auf Spielern, negative Münzen, Tonstapel.
# Aufruf: python3 partie.py [Brett 0-3 | mix] [Zahl Roboter] [Runden] [Breite] [Höhe] [Aussparung]
from gemeinsam import *
WACHE = """()=>{ window.FUND=new Map(); const f=(k,t)=>{ if(!FUND.has(k)) FUND.set(k,t||k); }; window.fund=f; let bx=[]; window.BX=()=>bx; const h0=hgText, haupt=cx.canvas;
 hgText=function(t,x,y,z,c,al='center',w=800,mx){ const s=String(t); if(/undefined|NaN|null|Infinity|\\[object/.test(s)) f('Text '+s); const r=h0.apply(this,arguments); if(cx.canvas===haupt&&cx.globalAlpha>0.6&&s.trim()){ const m=cx.getTransform(); if(Math.abs(m.b)<0.05){ cx.save(); cx.font=font(z,w); let tw=cx.measureText(s).width; if(mx&&tw>mx){ z*=mx/tw; tw=mx; } cx.restore(); const X=m.a*x+m.e, Y=m.d*y+m.f; tw*=m.a; z*=m.d; bx.push([s,al==='left'?X:al==='right'?X-tw:X-tw/2,Y-z*0.33,tw,z*0.66]); } } return r; };
 { const p=ptPanel; ptPanel=function(x,y,w,h,a){ if(!(a<0.95)&&a!=null&&cx.canvas===haupt) bx=bx.filter(q=>!(q[1]<x+w&&q[1]+q[3]>x&&q[2]<y+h&&q[2]+q[4]>y)); return p.apply(this,arguments); }; }
 const sig=()=>{ const b=MP.cfg&&MP.cfg.bd; return state==='play'?'Spiel '+(PT.cur&&PT.cur.G.id)+' '+ptPhase():state==='party'?PT.view+' '+(b&&PT.view==='board'?b.ph+' '+(b.kind||''):PT.mode):state; };
 const norm=s=>s.replace(/[0-9.:]+/g,'#');
 window.pruefBild=()=>{ bx=[]; frameIn(last+16); const n=sig(); for(let i=0;i<bx.length;i++){ const a=bx[i]; const ro=SW-SAFE*DPR*0; if(a[1]<SAFE*DPR-5&&a[1]+a[3]>2&&a[1]>-a[3]*0.9||a[1]+a[3]>ro+3&&a[1]<SW-3||a[2]+a[4]>SH+3&&a[2]<SH-3) f(n+' Rand '+norm(a[0]),n+': am Rand "'+a[0]+'"'); for(let j=i+1;j<bx.length;j++){ const b=bx[j]; const ix=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]), iy=Math.min(a[2]+a[4],b[2]+b[4])-Math.max(a[2],b[2]); if(ix>3*DPR&&iy>3*DPR&&a[0]!==b[0]) f(n+' '+norm(a[0])+'/'+norm(b[0]),n+': "'+a[0]+'" ueber "'+b[0]+'"'); } }
  if(uiButtons) for(let i=0;i<uiButtons.length;i++){ const a=uiButtons[i]; if(!(a.w>0&&a.h>0)) f(n+' Knopf kaputt'); if(a.x<-2||a.x+a.w>SW+2||a.y<-2||a.y+a.h>SH+2) f(n+' Knopf aussen',n+': Knopf ausserhalb '+[a.x,a.y,a.w,a.h].map(Math.round)); for(let j=i+1;j<uiButtons.length;j++){ const b=uiButtons[j]; const ix=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x), iy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y); if(ix>6*DPR&&iy>6*DPR) f(n+' Knopf/Knopf',n+': Knoepfe uebereinander '+i+'/'+j); } } };
 let weg=0, lsq=-1, lt=0, lst=null, ld=null; window.pruefSchritt=(dt)=>{ const b=MP.cfg&&MP.cfg.bd; if(b&&!MP.cfg.pa){ if(b.sq!==lsq){ if(lst!=null&&b.st!==lst&&b.o.some(k=>b.pl[k][0]===b.st)) f('Kristall auf Spieler '+b.ph); lst=b.st; lsq=b.sq; lt=0; for(const k of b.o) if(!(b.pl[k][1]>=0)||!Number.isInteger(b.pl[k][1])) f('Muenzen '+b.pl[k][1]); } else { lt+=dt; if(lt>40) f('Brett steht '+b.ph); } } else { lt=0; }
  if(state==='play'&&PT.cur&&ptPhase()==='play'){ const G=PT.cur.G; if(!Number.isFinite(P.x+P.y+cam.x+cam.y)) f('Zahl kaputt '+G.id); if(!P.dead&&!P.hidden&&!G.nb){ const sx=P.x-cam.x, sy=P.y-cam.y; const out=sx<0.2||sx>VIEW_W-0.2||sy-PH*0.6<0||sy>VIEW_H+0.2; weg=out?weg+dt:0; if(weg>0.8) f('Ich nicht im Bild '+G.id,'Ich nicht im Bild: '+G.id+' x'+sx.toFixed(1)+' y'+sy.toFixed(1)); } else weg=0; if(PT.T>G.dur+6) f('Minispiel endet nicht '+G.id); for(const r of MP.remotes.values()) if(r.bot&&!Number.isFinite(r.bot.x+r.bot.y)) f('Roboter kaputt '+G.id); } };
}"""
LAUF = """([sek,rob,bild])=>{ let i=0; const n=sek*60; for(;i<n;i++){ if(state==='party'&&PT.view==='podium') return 'fertig'; brettIch(rob); if(state==='play') spielIch(rob); if(state==='party'){ mpTick(1/60); PT.vt+=1/60; if(i%bild===0) pruefBild(); else if(MP.cfg&&MP.cfg.bd&&!MP.cfg.pa&&i%6===0) drawParty(1/10); } else { fr(); if(i%bild===0) pruefBild(); } pruefSchritt(1/60); } const b=MP.cfg&&MP.cfg.bd, pa=MP.cfg&&MP.cfg.pa; return (b?b.u:pa?pa.r+1:0)+'/'+(b?b.n:pa?pa.n:0); }"""
async def partie(L, art, rob, runden, safe=50, w=None, h=None, stufe=2):
    pg = await L.seite(w=w, h=h); await pg.evaluate(WACHE)
    await pg.evaluate("([a,n,t,s,v])=>{ SAFE=s; PT.bl=Array.from({length:n},()=>ptNewBot(v)); PT.mode=a==='mix'?'mix':'board'; if(a!=='mix'){ PT.board=+a; PT.turns=t; } else PT.rounds=t; ptSoloStart(); }", [str(art), rob, runden, safe, stufe])
    st = ""
    for _ in range(400):
        try: st = await pg.evaluate(LAUF, [20, 2, 41])
        except Exception as e: L.fehler.append("Lauf: " + str(e)[:400]); break
        if st == "fertig": await pg.evaluate("()=>{ for(let i=0;i<40;i++) pruefBild(); }"); break
    F = await pg.evaluate("()=>[...FUND.values()]"); I = await pg.evaluate("()=>[...(window.IFehler||[])]"); await pg.close(); return st, F, I
async def main():
    a = sys.argv[1:]; bauen()
    async with Lauf() as L:
        st, F, I = await partie(L, a[0] if a else 0, int(a[1]) if len(a) > 1 else 3, int(a[2]) if len(a) > 2 else 5, int(a[5]) if len(a) > 5 else 50, int(a[3]) if len(a) > 3 else None, int(a[4]) if len(a) > 4 else None)
        print("Partie", a, "Ende:", st); [print("  -", q) for q in F]; print("  Fehlermeldungen:", L.fehler[:5], I)
if __name__ == "__main__": asyncio.run(main())
