"""Spielt den Ablauf der Kampagne ohne Entwicklermodus einmal ganz durch (jedes Level per Sprung zur Rakete):
Freischaltung, Karte, Ergebnisfenster, Weltwechsel, Sterne, Belohnungen. Schreibt einen Kontaktbogen der Ergebnis- und Kartenbilder."""
from gemeinsam import *
async def main():
    bauen(); f=[]; schlecht=[]
    async with Lauf(844,390) as L:
        pg=await L.seite(); await pg.evaluate("()=>{ localStorage.clear(); setDev(false); save.levels={}; save.coins=0; persist(); window.takt=s=>{ for(let i=0;i<s*30;i++) frameIn(last+33.4); }; }")
        ids=await pg.evaluate("()=>WORLDS.flatMap(w=>w.ids)")
        for n,id in enumerate(ids):
            r=await pg.evaluate("""id=>{ const o=[]; const w=WORLDS.findIndex(q=>q.ids.includes(id)), k=WORLDS[w].ids.indexOf(id); if(!worldOpen(w)) o.push('Welt zu'); if(!slotOpen(w,k)) o.push('Level zu'); if(k<6&&slotOpen(w,k+1)) o.push('nächstes schon offen'); if(w<WORLDS.length-1&&worldOpen(w+1)) o.push('nächste Welt schon offen');
              if(k===0){ MAP.w=w; MAP.cur=MAP.sel=0; goMap(); } takt(0.3); let z=0; while((MAP.reveal||MAP.travel)&&z++<40) takt(0.2); if(MAP.cur!==k) o.push('Figur steht auf '+MAP.cur+' statt '+k); MAP.cur=MAP.sel=k; MAP.travel=null; mapStart(); if(state!=='play') o.push('Start: '+state); takt(0.2); if(L.idx!=null&&LEVELS[playOpts.idx].id!==id) o.push('falsches Level');
              const m=LEVELS[playOpts.idx], st=lvStarCount(id); if(st!==L.starTotal) o.push('Sterne '+st+'/'+L.starTotal); for(let i=0;i<L.starTotal;i++) L.stars[i]=true; if(L.hasBoss){ if(!L.boss) o.push('kein Boss'); else { if(L.fort&&typeof fortGo==='function') fortGo(false); takt(0.2); L.boss.alive=false; L.bossDead=true; } }
              const F=ents.find(e=>e.k==='rocket'); if(!F){ o.push('keine Rakete'); return o; } P.wait=false; P.dead=false; P.x=P.ox=F.x; P.y=P.oy=F.y-0.1; z=0; while(state==='play'&&z++<120){ P.inv=9; takt(0.1); } if(state!=='complete') o.push('kein Ergebnis: '+state); takt(3); return o; }""",id)
            if r: schlecht.append((id,r))
            if id[-1] in "F1" : fn=f"{BILDER}/kamp-{id}-e.png"; await pg.screenshot(path=fn); f.append(fn)
            r=await pg.evaluate("""id=>{ const o=[], w=WORLDS.findIndex(q=>q.ids.includes(id)), k=WORLDS[w].ids.indexOf(id); if(!idDone(id)) o.push('nicht gespeichert'); if(idStars(id).filter(Boolean).length!==lvStarCount(id)) o.push('Sterne nicht gespeichert'); let b=uiButtons.map((q,i)=>i); window.__n=uiButtons.length; goMap(); takt(1.4); return o; }""",id)
            if r: schlecht.append((id,r))
            if id[-1]=="F": fn=f"{BILDER}/kamp-{id}-k.png"; await pg.screenshot(path=fn); f.append(fn)
        print("Probleme:",schlecht); print("Ende:",await pg.evaluate("()=>[starsTotal(),wallet()]")); print("Fehler",list(dict.fromkeys(L.fehler))[:5])
    bogen(f,f"{BILDER}/kampagne.png",6,400); print(len(f))
asyncio.run(main())
