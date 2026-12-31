/* Testspieler für die Bosse ab Welt 15 (bosskampf.py hängt diese Datei an) */
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Captain Tusk: auf einer Schale locken, nach dem Schuss auf die andere, hinauffliegen und einen Ballon platzen lassen */
 A[15]=(b,m)=>{ const G=tkPans(b), auf=p=>p&&P.x>p.x-0.2&&P.x<p.x+p.w+0.2, mitte=p=>p.x+p.w/2; if(P.wurf>0) return {d:lauf(b.x,0.3),h:true};
  const K=ents.filter(o=>o.k==='tkball'&&!o.gone), R=ents.filter(o=>o.k==='tkroll'&&!o.gone), hin=(p)=>{ if(P.plat===p) return {d:lauf(mitte(p),0.2)}; const d=lauf(mitte(p),0.2), dx=Math.abs(P.x-mitte(p)); return {d,h:true,j:P.ground?(P.plat?true:dx<5):P.vy>1&&P.airJumps>0&&(P.y>p.y-0.2||dx>3.4)}; };
  if(b.st==='zug'||b.st==='anker'||b.st==='ankerV'){ const d=Math.abs(P.x-b.x); if(b.st==='zug'&&(P.x-b.x)*-b.as>-0.6&&d<4.6) return {d:b.as,j:P.ground?d<4:P.airJumps>0&&P.vy>1&&d<3,h:true}; return {d:lauf(b.as>0?b.ax0+6:b.ax1-6,1)}; }
  const kl=K.filter(o=>o.kl); if(kl.length||b.st==='schrot'){ let g=null, bd=99; for(let x=b.ax0+0.8;x<b.ax1-0.8;x+=0.2) if(kl.every(o=>Math.abs(o.tx-x)>1.05)&&Math.abs(x-P.x)<bd){ bd=Math.abs(x-P.x); g=x; } return {d:kl.length?lauf(g??P.x,0.1):0}; }
  const g0=K.find(o=>!o.kl); if(g0){ const p=[G.a,G.b].find(q=>g0.tx>q.x-0.25&&g0.tx<q.x+q.w+0.25); if(p) return hin(p===G.a?G.b:G.a); return {d:Math.abs(P.x-g0.tx)<2?(P.x<g0.tx?-1:1):0}; }
  for(const r of R) if((P.x-r.x)*r.d>0&&Math.abs(P.x-r.x)<2.6&&P.y>r.y-1.2&&P.ground) return {d:0,j:true,h:true};
  if(!m.p||b.st==='ruf') m.p=Math.abs(P.x-mitte(G.a))<Math.abs(P.x-mitte(G.b))?G.a:G.b; return hin(Math.abs(P.x-mitte(G.a))<Math.abs(P.x-mitte(G.b))?G.a:G.b); };
}
