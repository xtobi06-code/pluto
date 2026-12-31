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
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Sandstone Sphinx: auf einer gesprungenen Platte warten, beim Absprung weg, über den Strahl springen */
 A[16]=(b,m)=>{ if(P.sd>0) return {d:m.sd||(m.sd=P.x<(b.ax0+b.ax1)/2?1:-1),j:true,h:true}; m.sd=0; const S=(L.slabs||[]), heil=x=>x<S[0].sx||x>S[5].sx+4||S.some(s=>s.cr<2&&x>s.sx-0.1&&x<s.sx+4.1);
  if(b.st==='auge'){ if(b.lp!=null&&(P.x-b.lp)*b.as>-0.4&&Math.abs(P.x-b.lp)<2.4&&P.ground) return {d:0,j:true}; if(b.lp!=null&&!P.ground) return {d:0,h:true}; return {d:Math.abs(P.x-b.x)<4?(P.x<b.x?-1:1):0}; }
  if(b.st==='flug'){ const z=b.x1, d=P.x-z; if(m.f!==b.x0+z){ m.f=b.x0+z; m.w=P.x+3.4<b.ax1-0.6&&(d>=0||P.x-3.4<b.ax0+0.6)?1:-1; if(!heil(z+m.w*3)&&heil(z-m.w*3)) m.w=-m.w; } if(Math.abs(d)<2.9) return {d:m.w,j:P.ground&&!heil(P.x+m.w*1.2)&&Math.abs(d)>1,h:true}; return {d:0}; }
  if(b.st==='steckt'&&b.t>0.2){ const d=P.x-b.x; if(Math.abs(d)<4.5) return {d:d<0?-1:1}; }
  const fr=s=>Math.abs(s.sx+2-(b.st==='flug'?b.x1:b.x))>3.2, T=S.filter(s=>s.cr<2&&fr(s)).sort((p,q)=>{ const k=s=>Math.abs(s.sx+2-P.x)-(s.cr?8:0)+((s.sx+2-b.x)*(P.x-b.x)<0?30:0); return k(p)-k(q); })[0]; if(!T) return {d:0}; if((T.sx+2-b.x)*(P.x-b.x)<0&&b.st!=='steckt'){ const w=P.x<b.x?-1:1, r=w<0?P.x-b.ax0:b.ax1-P.x; if(r>1&&heil(P.x+w*1.2)) return {d:Math.abs(P.x-b.x)<4.6?w:0}; return {d:0}; } const z=T.sx+2, dx=z-P.x, d=lauf(z,0.5); /* nicht in sie hineinlaufen */ if(d&&(b.x-P.x)*d>0&&(b.x-z)*d<0&&b.st!=='steckt'){ const n=Math.abs(P.x-b.x); if(!P.ground) return {d,j:P.airJumps>0&&(P.vy>-3)&&n<2.8,h:true}; if(n<3.6) return b.st==='duck'?{d:-d}:{d,j:true,h:true}; } if(d&&!heil(P.x+d*0.9)) return {d,j:P.ground||P.vy>1&&P.airJumps>0,h:true}; return {d,h:true}; };
}
