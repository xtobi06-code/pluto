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
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Morpha: hinter der offenen Blüte warten · auf die Blüte und durch den Faden · Blüte anzünden und weg */
 A[17]=(b,m)=>{ const F=L.fblum||[], c=(b.ax0+b.ax1)/2; if(!F.length) return {d:0}; const K=ents.filter(o=>o.k==='mokn'&&!o.gone); const gef=K.find(o=>o.welle?(P.x-o.x)*o.vx>0&&Math.abs(P.x-o.x)<2.35:Math.abs(o.x+o.vx*0.2-P.x)<0.95&&o.y<P.y&&o.y>P.y-3&&o.vy>0);
  if(b.alt===1||b.alt==null){ if(gef) return {d:P.x<gef.x+gef.vx*0.2?-1:1}; const vorn=(P.x-b.x)*b.dir>0, D=Math.abs(P.x-b.x); if(b.st==='sturm'&&vorn){ const f=F.find(f=>f.cd<=0&&f.o>0.75&&(f.bx-b.x)*b.dir>0&&(P.x-f.bx)*b.dir>0); if(f) return {d:0}; if(D<5&&P.ground) return {d:-b.dir,j:true,h:true}; if(!P.ground) return {d:-b.dir,h:true,j:P.vy>-1&&P.airJumps>0}; return {d:0}; } if(b.st==='sturm'&&!P.ground) return {d:-b.dir,h:true,j:P.vy>0&&P.airJumps>0};
   /* Platz: jenseits der Blüte, die zwischen uns liegt, möglichst der offenen */ const s=P.x<b.x?-1:1; const f=F.filter(f=>(f.bx-b.x)*s>1).sort((p,q)=>(q.o-p.o)*4+Math.abs(p.bx-b.x)*0.05-Math.abs(q.bx-b.x)*0.05)[0]; if(!f){ /* zu ihr hinüber, wenn sie am Rand steht */ const z=clamp(b.x+s*7,b.ax0+1.2,b.ax1-1.2); return {d:lauf(z,0.5)}; } return {d:lauf(clamp(f.bx+s*2.6,b.ax0+0.8,b.ax1-0.8),0.4)}; }
  if(b.alt===2){ if(b.st!=='pendel') return {d:lauf(F[0].bx,1)}; if(gef&&P.ground&&!P.plat) return {d:P.x<gef.x?-1:1}; if(m.f==null) m.f=P.x<c?0:1; const f=F[m.f], s=m.f?1:-1, ay=b.gY-10.6, by=b.y-2.2; if(m.lo&&(P.ground&&!P.plat)) m.lo=0; if(m.lo||P.plat===f&&(b.x-c)*s>5.4&&Math.cos(b.pt*1.42)*s<0.6){ m.lo=1; const u=clamp((P.y-0.6-ay)/(by-ay),0,1); return {d:P.y<b.gY-3&&(P.x-c)*s>1?-s:-s,j:P.plat===f||P.vy>-7&&P.airJumps>0,h:true}; }
    if(P.plat===f) return {d:lauf(f.bx+s*0.8,0.3)}; const dx=f.bx+s*1.2-P.x; if(b.tief>0.1&&Math.abs(P.x-b.x)<3&&P.ground){ return {d:s,j:Math.abs(P.x-b.x)<2.6,h:true}; } if(!P.ground) return {d:lauf(f.bx+s*0.4,0.2),h:true,j:P.vy>0&&P.airJumps>0&&P.y>f.y-0.1}; if(Math.abs(dx)<0.6) return {d:0,j:f.o>0.75&&!f.vor,h:true}; return {d:Math.sign(dx)}; }
  const B=ents.filter(o=>o.k==='mostb'&&!o.gone); if(b.st==='gier'){ const f=F[b.gi]; return {d:P.x<f.bx?(P.x<b.ax0+1.2?0:-1):(P.x>b.ax1-1.2?0:1)}; } if(gef&&gef.welle) return {d:0,j:P.ground,h:true}; if(B.length){ let g=null, bd=99; for(let x=b.ax0+0.8;x<b.ax1-0.8;x+=0.2) if(B.every(o=>Math.abs(o.x-x)>1.05)&&Math.abs(x-P.x)<bd){ bd=Math.abs(x-P.x); g=x; } return {d:lauf(g??P.x,0.12)}; }
  if((b.st==='sturz'||b.st==='sturzV')&&Math.abs((b.st==='sturz'?b.x0:b.x)-P.x)<4.5){ const w=P.x<b.ax0+5?1:P.x>b.ax1-5?-1:P.x<b.x?-1:1; return {d:b.st==='sturz'?w:0}; } if(b.st==='sturz'){ const v=Math.sign(b.x1-b.x0)||1, D=(P.x-b.x)*v; if(!P.ground) return {d:-v,h:true,j:P.vy>-2&&P.airJumps>0&&D>-1}; return {d:0,j:b.t>0.22&&b.t<0.6,h:true}; } if(b.st==='sturzV') return {d:0}; if(b.st==='boe') return {d:Math.abs(P.x-b.x)<4?(P.x<b.x?-1:1):0}; const f=F.filter(f=>f.cd<=0).sort((p,q)=>Math.abs(p.bx-P.x)-Math.abs(q.bx-P.x))[0]; if(!f) return {d:0}; if(f.li>0) return {d:P.x<f.bx?-1:1}; if(b.st!=='flug') return {d:0}; const dx=f.bx-P.x; if(P.ground&&Math.abs(dx)<2.6) return {d:Math.sign(dx),j:true,h:true}; return {d:lauf(f.bx,0.2),h:true,j:!P.ground&&P.vy>2&&P.airJumps>0&&P.y>f.y-0.2}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Old Mire: Laterne vor ihm hertreiben und im Licht bleiben */
 A[18]=(b,m)=>{ const c=(b.ax0+b.ax1)/2, l=b.la, ph=bossPhase(b), K=ents.filter(o=>o.k==='schlammk'&&!o.gone); const rand=x=>clamp(x,b.ax0+0.8,b.ax1-0.8);
  if(b.st==='fahrt'){ const vorn=(P.x-b.x)*(b.fd||b.dir)>0, D=Math.abs(P.x-b.x); if(b.t>0.8&&vorn){ if(!P.ground) return {d:-(b.fd),h:true,j:P.airJumps>0&&P.vy>-3&&D<6}; return {d:0,j:D<4.6,h:true}; } if(b.t>0.8&&!P.ground) return {d:-(b.fd),h:true,j:P.airJumps>0&&P.vy>0&&D<2.4&&P.y>b.gY-3}; return {d:0}; }
  if(K.length&&K.some(o=>Math.abs(o.zx-P.x)<1.7)){ let g=null, bd=99; for(let x=b.ax0+0.8;x<b.ax1-0.8;x+=0.2) if(K.every(o=>Math.abs(o.zx-x)>1.75)&&Math.abs(x-b.x)>3&&Math.abs(x-P.x)<bd){ bd=Math.abs(x-P.x); g=x; } if(g!=null) return {d:lauf(g,0.1)}; }
  if(l&&b.st==='wurf'){ const s=l.z>b.x?1:-1; return {d:lauf(l.z-s*1.8,0.4)}; }
  if(l&&b.st==='laeuten'){ const G=OM_G[ph-1], R=OM_R[ph-1], tr=3*G-b.t, s=l.x>b.x?1:-1, D=Math.abs(b.x-l.x)-R-0.3, v=(P.x-l.x)*s; if(D>OM_V[ph-1]*tr&&Math.abs(l.vx)<3) return {d:lauf(rand(l.x+s*R*0.4),0.6)}; if(v<-0.3){ m.u=0; return {d:s}; } if(l.vx*s>3&&v<2) return {d:s}; /* vor der Laterne: zurück über sie springen */ if(!P.ground) return {d:-s,h:true}; return {d:-s,j:v<2.4&&v>0.6,h:true}; }
  if(b.st==='moor'||b.st==='griff'||b.st==='hol') return {d:0}; /* sonst Abstand zum Ende, an dem er steht */ const D=P.x-b.x, zu=b.x<c?1:-1, z=b.st==='rand'||b.st==='hebt'?(b.x<c?b.ax0+13:b.ax1-13):b.x+(D<0?-9:9); if(Math.abs(D)<3.4&&(z-P.x)*D<0) return {d:Math.sign(z-P.x),j:true,h:true}; return {d:lauf(rand(z),0.8)}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Ironhorn: über die Lok springen, vor dem Hebel warten, für den Eisenwagen ziehen und über alles hüpfen, was rollt */
 A[19]=(b,m)=>{ const d=b.dir, D=(P.x-b.x)*d; if(b.st==='fahrt'||b.st==='pfeif'){ if(b.st==='fahrt'&&D>-3){ if(P.ground) return {d:0,j:D<b.v*0.42+2.7,h:true}; return {d:D<4?-d:0,h:true,j:P.vy>-4&&P.airJumps>0}; } if(b.st==='pfeif'){ const z=b.x+d*17; return {d:D>0&&D<9?d:lauf(clamp(z,b.ax0+3,b.ax1-3),1)}; } return {d:0}; }
  const hx=ihHeb(b), bx=ihPuf(b), z=hx-d*1.7, V=IH_V[bossPhase(b)-1]; if(b.st!=='laden'&&b.st!=='schub') return {d:0};
  /* ausweichen */ for(const w of b.wg){ const q=(P.x-w.x)*w.d; if(q>-2.2&&q<w.v*0.27+2.0){ if(P.ground&&P.plat==null) return {d:0,j:true,h:true}; if(!P.ground) return {d:w.f||w.ret?-w.d:0,h:true,j:w.f&&P.vy>-2&&P.airJumps>0&&q>-1}; } if(P.plat&&P.plat.type==='iw'){ return {d:w.ret?-w.d:0,j:w.ret,h:true}; } }
  const e=b.wg.find(w=>!w.f&&!w.ret), f=b.wg.filter(w=>w.f&&!w.ret&&(!e||(e.x-w.x)*d<0)); if(b.pu>0||!e) return {d:lauf(z,0.3)}; const tE=((bx-e.x)*d-1.5)/e.v, tF=f.length?Math.max(...f.map(w=>((bx-w.x)*d-0.5)/w.v)):-1; if(tF<0.05&&tE<IH_AN[bossPhase(b)-1]-0.25) return {d:lauf(hx,0.2)}; return {d:lauf(z,0.3)}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Thousandfold: auf eine Seite stellen, auf deren Gegenseite er sitzt; sonst ausweichen */
 A[20]=(b,m)=>{ if(P.pgn) return {d:0}; const F=tfSeiten(), D=P.x-b.x, W=x=>clamp(x,b.ax0+0.8,b.ax1-0.8), weg=(x,r)=>{ if(Math.abs(P.x-x)>r) return null; const w=P.x<b.ax0+r?1:P.x>b.ax1-r?-1:P.x<x?-1:1; return {d:w}; };
  const ok=q=>{ const [s,u]=pgLage(q); return u<0&&P.plat===q.pl&&tfZone(q,1-s,b.x,0.2)&&P.pgl!==q.n+1; };
  if(b.st==='platt'||b.st==='schreck') return {d:0};
  for(const f of ents) if(f.k==='tffeder'&&!f.gone&&Math.abs(f.x-P.x)<1.1&&f.y>P.y-3.2) return {d:f.x<P.x?1:-1};
  if(b.st==='hop'||b.st==='satz'){ const re=Math.max(0,(-b.vy+Math.sqrt(b.vy*b.vy+76*Math.max(0,b.gY-b.y)))/38), z=b.x+b.vx*re, r=weg(z,b.st==='satz'?3:2.5); if(r) return r; }
  if((b.st==='maul'&&b.t>0.42||b.st==='zunge'&&b.t<0.45)&&D*b.dir>0&&Math.abs(D)<9.6) return {d:Math.abs(D)<3.5?b.dir:0,j:P.ground||P.vy>0&&P.airJumps>0,h:true};
  if(b.st==='sprint'&&D*b.dir>-0.5){ if(P.ground) return {d:0,j:Math.abs(D)<5.6,h:true}; return {d:-b.dir,h:true,j:P.vy>-3&&P.airJumps>0}; } if(b.st==='sprint'&&!P.ground) return {d:-b.dir,h:true};
  if(b.st==='lauer') return {d:Math.abs(D)<4?Math.sign(D):0};
  if(b.st==='ziel'||b.st==='flug'){ const c=F.map(q=>{ const [s,u]=pgLage(q); return u<0&&tfZone(q,1-s,b.zx,0)?q.hx+(s?1:-1)*2.4:null; }).filter(x=>x!=null).sort((p,q)=>Math.abs(p-P.x)-Math.abs(q-P.x))[0]; if(c!=null&&b.st==='ziel'||c!=null&&Math.abs(P.x-b.zx)>1.8) return {d:lauf(c,0.4)}; return weg(b.zx,2.2)||{d:0}; }
  if(b.fo===2&&(b.st==='kreis'||b.st==='auf'||b.st==='sitz'||b.st==='falten')){ const z=F.map(q=>{ const [s,u]=pgLage(q); return u<0?q.hx+(s?-1:1)*2.2:null; }).filter(x=>x!=null&&(b.st==='kreis'||Math.abs(x-b.x)>4)).sort((p,q)=>Math.abs(p-P.x)-Math.abs(q-P.x))[0]; if(z!=null){ const dx=z-P.x; if(Math.abs(dx)<0.4) return {d:0}; if((z-b.x)*D<0&&Math.abs(D)<3.4&&b.st!=='kreis') return {d:Math.sign(D)}; return {d:Math.sign(dx)}; } }
  const g=F.find(ok); if(g&&(b.y>b.gY-0.1||b.st==='hop')) return {d:0};
  let best=null, bs=99; const am=b.y>b.gY-0.1&&b.st!=='zunge'&&b.st!=='maul'; for(const q of F){ const [s,u]=pgLage(q); if(u>=0) continue; const v=s?1:-1, zu=am&&tfZone(q,1-s,b.x,0.4), sp=q.hx+v*(zu?q.len-1.1:q.len+1.3), quer=(sp-b.x)*D<0; if(sp<b.ax0+0.6||sp>b.ax1-0.6) continue; const k=(zu?0:6+Math.abs(q.hx-v*3-b.x)*0.5)+Math.abs(sp-P.x)*0.5+(quer?5:0); if(k<bs){ bs=k; best=[sp,quer,zu]; } }
  if(!best) return {d:Math.abs(D)<4?Math.sign(D):0}; const d=lauf(best[0],0.5); if(best[1]&&Math.abs(D)<4.2&&d*D<0){ if(P.ground) return {d:Math.abs(D)<2.6?-d:d,j:Math.abs(D)>=2.6,h:true}; return {d,h:true,j:P.vy>-3&&P.airJumps>0}; } if(!P.ground) return {d,h:true,j:P.vy>1&&P.airJumps>0&&Math.abs(D)<3&&b.fo!==2}; return {d}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Amber Rex: am Pfeiler warten, nach dem Rammstoß an der Harzwand hinauf und auf die Blase */
 A[21]=(b,m)=>{ const c=(b.ax0+b.ax1)/2, px=i=>c+RX_P[i], D=P.x-b.x, tf=rxFach(b,P.x), f=rxFach(b,b.x), top=b.gY-RX_H; if(P.pte) return {d:0};
  const hoch=(i,bis)=>{ const s=P.x<px(i)?1:-1; if(P.amb){ return P.y>bis?{d:s,j:true,h:true}:{d:s}; } if(P.ground&&Math.abs(P.x-px(i))>3.2) return {d:s}; if(P.ground) return {d:s,j:true,h:true}; if(P.ambL>0) return {d:s,h:true}; return {d:s,h:true,j:P.vy>1.5&&P.airJumps>0&&P.y>bis+0.4}; };
  for(const w of b.wl) if((P.x-w.x)*w.d>-0.4&&Math.abs(P.x-w.x)<2.4&&P.ground) return {d:0,j:true,h:true}; for(const o of ents) if(o.k==='rxstein'&&!o.gone&&Math.abs(o.zx-P.x)<1.5&&P.ground) return {d:P.x<o.zx?-1:1};
  if(b.st==='steckt'&&b.st2>=0) return hoch(b.st2,top-1.6);
  if(b.st==='satzV') return {d:0}; if(b.st==='satz'){ if(Math.abs(P.x-b.zx)<3.4){ const w=P.x<b.zx?-1:1; return {d:w}; } return {d:0}; } if(b.st==='harz') return {d:0};
  if(tf===f){ /* im selben Fach */ const i=f===0?0:f===2?1:D>0?1:0, vor=b.st==='ansatz'||b.st==='ansturm'||b.st==='bissV'||b.st==='bruell'; if(b.bl[i]<=0&&(vor||Math.abs(D)<6)){ return hoch(i,b.gY-3.7); } if(Math.abs(D)<4.5&&P.ground) return {d:Math.sign(D),j:Math.abs(D)<3.4,h:true}; return {d:lauf(px(i)-Math.sign(px(i)-P.x)*2.2,0.4)}; }
  /* außerhalb: nahe an die Wand, hinter der er steht */ const i=tf===0?0:tf===2?1:(f===0?0:1); const s=P.x<px(i)?-1:1; return {d:lauf(px(i)+s*2.6,0.3)}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Ringmaster: in die nähere Kanone, Flugbahn vorausrechnen, zünden */
 A[22]=(b,m)=>{ const c=(b.ax0+b.ax1)/2; if(P.kf>0) return {d:0}; if(P.kan){ const i=P.kan-1, q=rmMund(b,i); let vx=q[2]*RM_VS, vy=q[3]*RM_VS, x=q[0], y=q[1]+0.6; const ph=b.akt; for(let k=1;k<70;k++){ x+=vx/60; vy+=RM_G/60; y+=vy/60; if(y>=b.gY) break; let bx=b.x, by=b.y, w=0.5, o=2.2, u=0; if(b.st==='trapez'){ const s=b.sw+k/60, th=0.8*Math.sin(s*1.32)*Math.min(1,s/1.5); bx=c+Math.sin(th)*9; by=b.gY-13.4+Math.cos(th)*9+1.1; } else if(b.st==='ball'){ bx=b.x+b.bv*k/60; w=1.2; u=3; } else if(b.st==='wahl'||b.st==='mischt'&&b.kn>=b.wn){ w=1; if([0,1,2].some(j=>j!==b.im&&b.kp!==j&&Math.abs(x-rmKx(b,j,1))<1.9&&y>b.gY-7.2&&y-1.2<b.gY-3.4)) return {d:0}; } else return {d:0}; if(Math.abs(x-bx)<w&&y>by-o&&y-1.2<by+u) return {d:0,j:P.kt>0.16}; } return {d:0}; }
  for(const o of ents) if(o.k==='rmkarte'&&!o.gone){ const T0=Math.hypot(P.x-o.x,P.y-0.6-o.y)/Math.hypot(o.vx,o.vy); if(T0<0.45){ const s=o.vx*(P.y-0.6-o.y)-o.vy*(P.x-o.x); if(Math.abs(s)/Math.hypot(o.vx,o.vy)<1.3) return P.ground&&Math.abs(o.vy)<4?{d:0,j:true,h:true}:{d:s>0?-1:1}; } }
  if(b.akt===2&&b.st==='ball'){ const D=P.x-b.x; if(Math.abs(D)<4.5&&b.bh<=0&&!(b.vor>0)){ const w=Math.sign(D)||1; if((w>0?b.ax1-P.x:P.x-b.ax0)>1.2) return {d:w,h:true}; } if(b.bh>2.2&&Math.abs(D)<4) return {d:b.bv>0?-1:1}; }
  const i=(b.akt===2?(P.x<b.x?0:1):Math.abs(P.x-c-RM_K[0])<Math.abs(P.x-c-RM_K[1])?0:1), z=c+RM_K[i], dx=Math.abs(P.x-z); if(P.kaL>0.1) return {d:0}; if(b.st==='zeigt'||b.st==='mischt'&&b.kn<b.wn-1) return {d:lauf(z+(i?-2.4:2.4),0.4)}; if(dx<2.6&&P.ground) return {d:lauf(z,0.1),j:true,h:true}; return {d:lauf(z,0.12),h:true}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Tilt: unter die blaue Kugel laufen und sie versetzt köpfen, damit sie zu ihm fliegt */
 A[23]=(b,m)=>{ const k=(b.ku||[]).find(k=>!k.r); if((b.st==='wackelt'||b.st==='faellt')&&Math.abs(P.x-b.x)<3){ const w=P.x<b.ax0+3?1:P.x>b.ax1-3?-1:P.x<b.x?-1:1; return {d:w}; } if(b.st==='unten'&&Math.abs(P.x-b.x)<2.6&&P.ground) return {d:P.x<b.x?-1:1};
  for(const r of b.ku||[]) if(r.r){ let x=r.x, y=r.y, vx=r.vx, vy=r.vy; for(let i=1;i<28;i++){ vy+=TI_G/60; x+=vx/60; y+=vy/60; if(x<b.ax0+TI_R||x>b.ax1-TI_R) vx=-vx; if(y>b.gY-TI_R){ y=b.gY-TI_R; vy=-TI_HV*0.82; } if(Math.abs(x-P.x)<1.35&&Math.abs(y-(P.y-0.6))<1.4) return {d:x>P.x?-1:1,h:true}; } }
  if(!k) return {d:lauf((b.ax0+b.ax1)/2,2)}; let x=k.x, y=k.y, vx=k.vx, vy=k.vy, t=0; for(;t<110;t++){ vy+=TI_G/60; x+=vx/60; y+=vy/60; if(x<b.ax0+TI_R||x>b.ax1-TI_R) vx=-vx; if(y>b.gY-TI_R){ y=b.gY-TI_R; vy=-TI_HV*0.9; } if(vy>0&&y>b.gY-2.35) break; } const zx=b.x+(b.st==='schwebt'?Math.cos(b.sw)*(8+2*bossPhase(b))*(0.62+0.13*bossPhase(b))*0.6:0), v=clamp((zx-x)/0.72,-6,6), z=clamp(x-v/7,b.ax0+0.6,b.ax1-0.6); if(b.st==='treff') return {d:lauf(x+2,0.5)}; return {d:lauf(z,0.1)}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Baron Gateau: auf seinem Pudding hochhüpfen, bis er zum Fressen kommt, dann hinüber auf die Kirsche · am Ende über den Rand des Riesenpuddings */
 A[24]=(b,m)=>{ const D=P.x-b.x, weg=x=>{ const w=P.x<b.ax0+3?1:P.x>b.ax1-3?-1:P.x<x?-1:1; return w; }, J=(L.jly||[]).find(q=>q.temp), hoch=b.gY-P.y;
  if(P.ground||hoch<1.2){ for(const r of b.ro) if((P.x-r.x)*r.v>0&&Math.abs(P.x-r.x)<2.3) return {d:P.ground?0:-Math.sign(r.v),j:P.ground,h:true}; for(const k of [...b.kr,...b.wv]) if((P.x-k.x)*k.v>0&&Math.abs(P.x-k.x)<1.9) return {d:-Math.sign(k.v),j:P.ground,h:true}; }
  if((b.st==='ducken'||b.st==='satz')&&Math.abs(P.x-b.x1)<3.4) return {d:weg(b.x1),h:true};
  const F=[...b.fl.filter(f=>f.t>0.2&&f.t<1.85).map(f=>[f.x,1.15]),...b.kl.filter(k=>k.t>0.3&&k.t<1.3).map(k=>[k.x,1.45])]; const frei=x=>F.every(([z,r])=>Math.abs(z-x)>r)&&Math.abs(x-b.x)>(b.n===1?2.9:GA_R[3-b.n]+0.8);
  if(P.ground&&!frei(P.x)){ let g=null, bd=99; for(let x=b.ax0+0.7;x<b.ax1-0.7;x+=0.2) if(frei(x)&&Math.abs(x-P.x)<bd&&(x-b.x)*D>0){ bd=Math.abs(x-P.x); g=x; } if(g!=null) return {d:lauf(g,0.1)}; }
  if(b.n===1){ if(b.st==='treff') return {d:Math.abs(D)<5?weg(b.x):0}; if(!P.ground&&(P.jl>0||m.an)){ if(P.jl>0) return {d:hoch>5.5||P.vy>0?lauf(b.x,0.15):0,h:true}; return {d:lauf(b.x+(D<0?-1.75:1.75),0.12),h:true}; } if(P.ground) m.an=0; if(b.st==='hopp'){ if(Math.abs(P.x-b.x1)<3.2) return {d:weg(b.x1)}; return {d:0}; } if(b.st==='ritt'&&b.t<0.55){ const z=b.x+(D<0?-1.75:1.75), dx=Math.abs(P.x-z); if(dx<3.4&&dx>0.6&&P.ground){ m.an=1; return {d:Math.sign(z-P.x),j:true,h:true}; } return {d:lauf(z+(D<0?-1.6:1.6),0.2)}; } if(Math.abs(D)<3) return {d:weg(b.x)}; return {d:Math.abs(D)>5.4?-Math.sign(D):0}; }
  if(b.st==='treff'){ return {d:Math.abs(D)<5?(D<0?-1:1)*(P.x<b.ax0+1.5||P.x>b.ax1-1.5?0:1):0,h:true}; }
  if(J){ const s=J.x<b.x?-1:1, dj=Math.abs(J.x-b.x), z=J.x+s*0.5; if(!P.ground&&P.jl>=(b.n===3?3:2)){ if(dj<5.2&&(m.los||P.vy<-14)) { m.los=1; return {d:hoch>GA_ST+GA_TH*b.n-0.5||Math.abs(D)>GA_R[3-b.n]+1.2?lauf(b.x+(b.bk||0)*b.dir*0.75,0.15):0,h:true}; } } if(P.jl<2) m.los=0; if(P.ground) return {d:lauf(z,0.15),j:Math.abs(P.x-z)<2.6&&Math.abs(P.x-z)>0.4||Math.abs(P.x-z)<0.4,h:true}; return {d:lauf(z,0.12),h:true}; }
  m.los=0; if(Math.abs(D)<4) return {d:weg(b.x),h:true}; if(b.wu) return {d:lauf(b.wu.x+(b.wu.x<b.x?-2.2:2.2),0.3)}; return {d:0}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Admiral Quack: in der Lücke stehen, bis der Stein kommt, dann hinter den goldenen Stein und anstoßen */
 A[25]=(b,m)=>{ const D=P.x-b.x, spring=k=>(P.x-k.x)*k.v>0&&Math.abs(P.x-k.x)<2.0; for(const k of b.du) if(spring(k)&&P.y>b.gY-1.3) return {d:P.ground?(m.ld||0):0,j:P.ground,h:true};
  if((b.st==='ducken'||b.st==='satz')&&Math.abs(P.x-b.x1)<3) return {d:P.x<b.ax0+3?1:P.x>b.ax1-3?-1:P.x<b.x1?-1:1}; if((b.st==='ducken'||b.st==='satz')&&b.x1!=null){ return {d:lauf(b.x1+(b.x1<P.x?14:-14),2)}; }
  const S=[...new Set(b.dm.map(d=>d.s))], s=S.length>1?(D<0?-1:1):S[0]; const R=b.dm.filter(d=>d.s===s), g=R.find(d=>d.g), l=R.find(d=>d.fehlt); const weg=()=>{ const k=b.kr; if(k&&Math.abs(P.x-k.x)<1.1&&k.t>0.75&&k.t<1.6) return {d:P.x<k.x?-1:1}; return null; }; const w=weg(); if(w) return w;
  if(b.st==='anlauf'||b.st==='stoss'&&b.t<0.9){ const e=R.filter(d=>d.f<0||d.bo).map(d=>Math.abs(d.x-b.x)); const r=Math.max(0,...e)+QK_L+0.8; if(Math.abs(D)<r) return {d:s,h:true}; return {d:0}; }
  if(b.st==='wache'||b.st==='reihe'){ if(l) { if(!b.kr) return {d:m.ld=lauf(l.x,0.3)}; return {d:Math.abs(b.kr.x-l.x)<1.3&&b.kr.t<0.75?0:m.ld=lauf(l.x+s*2.4,0.3)}; } if(g&&g.f<0){ const u=(P.x-g.x)*s; if(!m.an&&u<1.2){ return {d:m.ld=s}; } m.an=1; if(g.up<1) return {d:0}; return {d:m.ld=-s}; } }
  m.an=0; if(Math.abs(D)<5) return {d:s||1}; return {d:0}; };
}
{ const A=TAKT, lauf=(x,z=0.25)=>Math.abs(x-P.x)<z?0:Math.sign(x-P.x);
 /* Inkwyrm: leere Glieder in Schusshöhe anmalen, bunte meiden, dem Abgestürzten auf den Kopf */
 A[26]=(b,m)=>{ const c=(b.ax0+b.ax1)/2, my=P.y-0.6; if(!b.tr||!b.tr.length) return {d:0}; if(b.st==='schwer'){ const D=b.x-P.x, a=Math.abs(D); if(b.y<b.gY-0.3) return {d:a<3?(D>0?-1:1):0}; if(P.ground){ if(a<1.6) return {d:D>0?-1:1}; return {d:Math.sign(D),j:a<4.2,h:true}; } return {d:lauf(b.x,0.2),h:true}; } if(b.st==='treff'||b.st==='ruf') return {d:Math.abs(P.x-b.x)<4?(P.x<b.x?-1:1):0};
  if(b.li&&(b.st==='linie'&&b.t>0.6||b.st==='strich')){ const tief=b.li.y>b.gY-2; if(tief){ const D=(P.x-b.x)*b.li.s; return {d:0,j:P.ground?b.st==='strich'&&D>0&&D<8.5:P.vy>2&&P.airJumps>0&&D>-1,h:true}; } return {d:0}; }
  const S=[]; for(let i=1;i<IW_N;i++){ const [x,y]=iwG(b,i); S.push([x,y,b.fa[i-1]]); } const vx=(b.x-b.ox)*60, hart=[[b.x+vx*0.2,b.y-0.8],...S.filter(s=>s[2]>=0)], rand=w=>P.x<b.ax0+1.5?1:P.x>b.ax1-1.5?-1:w;
  for(const d of b.dr) if((!d.da||d.da<0.55)&&Math.abs(d.x-P.x)<1.35) return {d:P.x<d.x?(d.x<b.ax0+2?1:-1):(d.x>b.ax1-2?-1:1),h:true}; for(const r of b.rg){ const x=r.x+r.vx*0.25, y=r.y+r.vy*0.25; if(Math.hypot(x-P.x,y-my)<1.5) return {d:x>P.x?-1:1,j:P.ground&&y>my,h:true}; }
  const eng=hart.some(s=>Math.abs(s[0]-P.x)<3.1), leer=S.filter(s=>s[2]<0&&s[0]>b.ax0+0.5&&s[0]<b.ax1-0.5).map(s=>[s[0],s[1],Math.abs(s[0]-P.x)]).sort((p,q)=>p[2]-q[2]), t=leer.find(s=>s[2]>0.9&&s[2]<9&&Math.abs(s[1]-(P.y-0.45))<0.75);
  if(t){ const w=Math.sign(t[0]-P.x); return P.face===w?{d:0,f:!(P.fireCd>0),h:true}:{d:w,h:true}; }
  if(!P.ground){ if(eng){ const h=hart.reduce((p,q)=>Math.abs(q[0]-P.x)<Math.abs(p[0]-P.x)?q:p); return {d:rand(P.x<h[0]?-1:1)}; } const n=leer.find(s=>s[2]>0.9&&s[2]<8); return {d:n&&P.face!==Math.sign(n[0]-P.x)?Math.sign(n[0]-P.x):0,j:!!n&&P.airJumps>0&&P.vy>0&&n[1]<P.y-1.4,h:true}; }
  const n=leer.find(s=>s[2]>1.5&&s[2]<7.5&&s[1]>b.gY-5); if(n&&!eng) return {d:P.face!==Math.sign(n[0]-P.x)?Math.sign(n[0]-P.x):0,j:true,h:true}; const z=clamp(b.x-Math.sign(vx||1)*6.5,b.ax0+3,b.ax1-3); return {d:eng?rand(P.x<b.x?-1:1):lauf(z,1.5)}; };
}
