"""Bosse wirklich besiegen, nur mit ihrer Mechanik und den echten Tasten: python3 bosskampf.py [2-F 5-F 6-F] [Läufe]
Der Testspieler weicht aus, lockt und trifft wie ein Mensch. Treffer, die er einsteckt, werden gezählt, werfen ihn aber nicht aus dem Kampf."""
from gemeinsam import *
KOPF=r"""()=>{ window.TAKT={}; const A=window.TAKT, wellen=()=>ents.some(w=>w.k==='wave'&&!w.gone&&!(w.delay>0)&&Math.abs(w.x-P.x)<2.3&&(P.x-w.x)*w.dir>0&&Math.abs(w.y-P.y)<1);
 const lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Frost Golem: Anlauf herausfordern, drüberspringen, an der Wand den Eiszapfen über ihm abschießen */
 A[2]=(b,m)=>{ const mid=(b.ax0+b.ax1)/2, ph=bossPhase(b), d=P.x-b.x, r={d:0}; if(wellen()&&P.ground) return {d:0,j:true};
  if(b.st==='stun'){ let c=null; for(const g of ents) if(g.k==='gice'&&g.st==='hang'&&Math.abs(g.x-b.x)<b.w/2+0.1&&(!c||Math.abs(g.x-b.x)<Math.abs(c.x-b.x))) c=g; if(c&&(ph<2||b.t>0.3)){ const s=P.x<c.x?1:-1, dist=Math.abs(P.x-c.x); if(dist<1.6) return {d:-s}; if(dist>7.5) return {d:s}; if(P.face!==s) return {d:s}; const y=P.y-0.55; if(P.ground) return {d:0,j:true,h:true}; return {d:0,h:true,f:y>c.y-0.05&&y<c.y+1.05}; } const ziel=b.x+(P.x<b.x?-1:1)*4; return {d:lauf(ziel,0.6)}; }
  if(b.st==='charge'){ const zu=d*b.dir>0; if(zu&&Math.abs(d)<3.6&&P.ground) return {d:-b.dir,j:true,h:true}; if(!P.ground) return {d:-b.dir,h:true,j:zu&&P.vy>-2&&P.airJumps>0&&P.y>b.y-3.6}; return {d:zu?0:b.dir}; }
  for(const o of ents) if(o.k==='boulder'&&!o.gone&&Math.abs(o.x-P.x)<2.4&&(P.x-o.x)*o.vx>0&&P.ground&&o.y>P.y-2.2) return {d:0,j:true,h:true}; for(const o of ents) if(o.type==='icicle'||o.k==='enemy'&&o.t==='icicle') if(Math.abs(o.x-P.x)<0.9) return {d:P.x<o.x?-1:1};
  /* gut 6 Felder Abstand, mit dem Rücken zur nahen Wand */ const s=d===0?1:Math.sign(d), z=clamp(b.x+s*6.5,b.ax0+2.2,b.ax1-2.2); if(Math.abs(z-b.x)<4&&P.ground&&Math.abs(d)<3.2) return {d:-s,j:true,h:true}; if(!P.ground&&Math.abs(d)<2.5) return {d:Math.sign(P.vx)||-s,h:true,j:P.vy>0&&P.airJumps>0}; return {d:lauf(z,0.5)}; };
 /* Storm Eye: neben einen Ableiter stellen, bis das Auge darüber ist, dann den Blitzen ausweichen */
 A[5]=(b,m)=>{ const ph=bossPhase(b), R=ents.filter(o=>o.k==='rod'); if(wellen()&&P.ground) return {d:0,j:true}; const B=ents.filter(o=>o.k==='laser'&&!o.gone&&o.t<o.warn+o.fire), frei=x=>B.every(q=>Math.abs(q.x-x)>1.05); if(b.st==='dive'||b.st==='slam'){ const s=P.x<b.x?-1:1; if(Math.abs(P.x-b.x)<3.4) return {d:P.x<b.ax0+1.5?1:P.x>b.ax1-1.5?-1:s,j:P.ground&&(P.x<b.ax0+1.5||P.x>b.ax1-1.5)}; return {d:0}; }
  if(B.length){ let g=null, bd=99; for(let x=b.ax0+0.7;x<b.ax1-0.6;x+=0.2) if(frei(x)&&Math.abs(x-P.x)<bd){ bd=Math.abs(x-P.x); g=x; } return {d:g==null?0:lauf(g,0.1)}; }
  let r=R[0]; for(const q of R) if(Math.abs(q.x-P.x)+(m.r===q?-2:0)<Math.abs(r.x-P.x)+(m.r===r?-2:0)) r=q; m.r=r; if(ph>=3&&r.ch<2.2) return {d:lauf(r.x,0.2)}; const s=P.x<r.x?-1:1; return {d:lauf(clamp(r.x+s*1.4,b.ax0+0.8,b.ax1-0.8),0.25)}; };
 /* Ring Warden: auf rollende Scheiben springen, in Phase 2 mit Blick zur Wand */
 A[6]=(b,m)=>{ const ph=bossPhase(b); if(wellen()&&P.ground) return {d:0,j:true}; if(b.st==='land'||b.st==='slam'){ const s=P.x<b.x?-1:1; if(Math.abs(P.x-(b.lx??b.x))<3.6) return {d:P.x<b.ax0+1.5?1:P.x>b.ax1-1.5?-1:s,j:P.ground&&(P.x<b.ax0+1.5||P.x>b.ax1-1.5)}; }
  const D=ents.filter(o=>o.k==='disc'&&!o.gone), fl=D.find(o=>o.st==='fly'&&Math.hypot(o.x-P.x,o.y-P.y)<2.6); if(fl) return {d:P.x<fl.x+fl.vx*0.3?-1:1}; let t=null; for(const o of D) if(o.st==='roll'&&(!t||Math.abs(o.x-P.x)<Math.abs(t.x-P.x))) t=o; if(!t) return {d:lauf((b.ax0+b.ax1)/2,1)}; const dx=t.x-P.x, a=Math.abs(dx); if(!P.ground){ const fall=P.vy>0, ft=Math.max(0.05,(t.y-0.4-P.y)/Math.max(4,P.vy)), x=t.x+t.vx*(fall?ft:0.3); return {d:lauf(x,0.12),h:P.vy<0}; } if(a<2.6) return {d:Math.sign(dx),j:true,h:a>1.6}; return {d:Math.sign(dx)}; }; }"""
LAUF=r"""([id,sek])=>{ startLevel(decodeLevel(LEVELS[LV_BY_ID[id]]),{idx:LV_BY_ID[id]}); const b=L.boss, w=+id.split('-')[0]; state='play'; P.wait=false; banner=0; if(L.fort&&typeof fortGo==='function') fortGo(false); else { P.x=P.ox=b.x-6; P.y=P.oy=b.y; }
  let autsch=0, tot=0; const h0=hurt; hurt=()=>{ if(!(P.inv>0)){ autsch++; P.inv=1.2; } }; const m={}, ab=[]; let hp=b.hp, i=0, rt=0, err='', weg=0, da=0; P.blaster=true; try{ for(;i<60*sek&&b.alive&&!L.bossDead;i++){ if(P.dead){ tot++; P.dead=false; P.hidden=false; P.x=P.ox=(b.ax0+b.ax1)/2; P.y=P.oy=(b.sy??b.y)-2; P.vy=0; } P.blaster=true; P.shield=true; if(i%3===0){ const r=TAKT[w](b,m)||{d:0}; /* Hindernis im Weg: drüberspringen */ m.st=r.d&&Math.abs(P.x-(m.px??-9))<0.03?(m.st||0)+1:0; m.px=P.x; if(m.st>1){ r.j=P.ground||P.vy>-1; r.h=true; } input.left=r.d<0; input.right=r.d>0; if(r.j){ input.jumpEdge=true; } input.jumpHeld=!!(r.j||r.h); if(r.f) input.fireEdge=true; } fr(); if(b.seen&&!P.dead){ da++; if(b.x+b.w/2<cam.x||b.x-b.w/2>cam.x+VIEW_W) weg++; } if(b.hp<hp-1e-6){ ab.push(+(i/60).toFixed(0)); hp=b.hp; } if(i%60===0) bild(0.03); } }catch(e){ err=String(e.stack||e).slice(0,200); } finally{ hurt=h0; input.left=input.right=input.jumpHeld=false; }
  return {ok:!b.alive||!!L.bossDead,zeit:Math.round(i/60),treffer:ab,hp:b.hp,autsch,tot,err,weg:Math.round(100*weg/Math.max(1,da))}; }"""
async def main():
    a=sys.argv[1:]; n=int(a.pop()) if a and a[-1].isdigit() else 3; ids=a or ["2-F","5-F","6-F"]; bauen()
    async with Lauf(844,390) as L:
        pg=await L.seite(); await pg.evaluate(KOPF)
        for id in ids:
            for k in range(n):
                r=await pg.evaluate(LAUF,[id,240]); print(id,"besiegt" if r["ok"] else f"NICHT besiegt, hp {r['hp']}","nach",r["zeit"],"s | Boss getroffen bei s",r["treffer"],"| selbst getroffen",r["autsch"],"| abgestürzt",r["tot"],f"| Boss außerhalb des Bildes {r['weg']} %",r["err"])
                if k==0: await pg.screenshot(path=f"{BILDER}/kampf-{id}.png")
        print("Fehler",list(dict.fromkeys(L.fehler))[:4])
if __name__=="__main__": asyncio.run(main())
