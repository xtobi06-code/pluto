// ---------- Weltkarten in 3D ---------------------------------------
// Jede Welt ist eine eigene kleine Landschaft. Die 7 Stationen (6 Level + Festung) führen vom Start hinauf zur Festung.
// Die Kamera folgt Pluto, mit Wischen schaut man sich um. Beschriftungen und Pluto selbst zeichnet die 2D-Ebene darüber.
const M3={scenes:{}, camF:0, drag:null, active:false};
function m3Rnd(seed){ let s=seed>>>0||1; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }
function m3Mat(col,o={}){ return new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:0.85,metalness:0,flatShading:!!o.flat},o.m||{})); }
function m3Glow(col,size){ const s=new THREE.Sprite(sol3Glow(col)); s.scale.set(size,size,1); return s; }
function m3Beam(a,b,r,mat){ const d=new THREE.Vector3().subVectors(b,a), L=d.length(), m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,8,1,true),mat);
  m.position.copy(a).addScaledVector(d,0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); return m; }
function m3Rock(r,rnd,col,detail=1){ const g=new THREE.DodecahedronGeometry(r,detail), p=g.attributes.position;
  const cache={}; for(let i=0;i<p.count;i++){ const k=p.getX(i).toFixed(3)+","+p.getY(i).toFixed(3)+","+p.getZ(i).toFixed(3); const f=cache[k]??(cache[k]=0.78+rnd()*0.38); p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*0.85,p.getZ(i)*f); }
  g.computeVertexNormals(); return new THREE.Mesh(g,m3Mat(col,{flat:true})); }
function m3Stars(sc,n,col){ const g=new THREE.BufferGeometry(), a=new Float32Array(n*3); for(let i=0;i<n;i++){ const u=Math.random()*0.9+0.05, t=Math.random()*Math.PI*2, r=180;
    a[i*3]=Math.cos(t)*Math.sqrt(1-u*u)*r; a[i*3+1]=u*r*0.9; a[i*3+2]=Math.sin(t)*Math.sqrt(1-u*u)*r; } g.setAttribute("position",new THREE.BufferAttribute(a,3));
  const p=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:1.3,sizeAttenuation:false,fog:false})); sc.add(p); return p; }
function m3Disc(col,size){ const c=mk(256,256),g=c.getContext("2d"),gr=g.createRadialGradient(100,100,10,128,128,128); gr.addColorStop(0,col[0]); gr.addColorStop(0.85,col[1]); gr.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=gr; g.beginPath(); g.arc(128,128,126,0,7); g.fill(); const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),fog:false,depthWrite:false})); s.scale.set(size,size,1); return s; }
function m3Terrain(w,d,res,hf,colf){ const g=new THREE.PlaneGeometry(w,d,res,Math.round(res*d/w)); g.rotateX(-Math.PI/2); const p=g.attributes.position, col=new Float32Array(p.count*3), c=new THREE.Color();
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i), y=hf(x,z); p.setY(i,y); colf(x,z,y,c); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.computeVertexNormals(); return new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95,flatShading:true})); }
const m3Noise=(x,z)=>{ const a=Math.floor(x),b=Math.floor(z),fx=x-a,fz=z-b,sx=fx*fx*(3-2*fx),sz=fz*fz*(3-2*fz); const h=(i,j)=>hash(i,j);
  return (h(a,b)*(1-sx)+h(a+1,b)*sx)*(1-sz)+(h(a,b+1)*(1-sx)+h(a+1,b+1)*sx)*sz; };
const m3Fbm=(x,z)=>m3Noise(x,z)*0.55+m3Noise(x*2.1+7,z*2.1+3)*0.3+m3Noise(x*4.3+1,z*4.3+9)*0.15;

// Stationen: Positionen der 7 Knoten je Welt
function m3Nodes(w){ const N=[]; for(let k=0;k<7;k++){ const x=k*6.2, z=Math.sin(k*1.7+w)*1.9;
    const y=[[0,0.5,1.1,0.9,1.8,2.4,3.4],[0,0.15,0.05,0.25,0.1,0.3,0.6],[0,0.9,1.7,2.8,3.9,5.1,6.6],[0,1.4,-0.6,1.1,-0.2,1.6,0.8]][w][k];
    N.push(new THREE.Vector3(x,y,z)); } return N; }
function m3Seg(N,i,f){ const a=N[i], b=N[i+1], m=new THREE.Vector3().lerpVectors(a,b,0.5); m.y+=1.1; m.z+=(i%2?1:-1)*0.9;
  const u=1-f; return new THREE.Vector3(u*u*a.x+2*u*f*m.x+f*f*b.x, u*u*a.y+2*u*f*m.y+f*f*b.y, u*u*a.z+2*u*f*m.z+f*f*b.z); }
function m3Along(N,F){ F=clamp(F,0,6); const i=Math.min(5,Math.floor(F)); return m3Seg(N,i,F-i); }

// --- Bausteine je Welt ---
const M3_WORLD=[
  { // Welt 1 · Plutos Krater
    sky:0x1a1238, fog:[0x2a1d4a,28,95], hemi:[0xc9b8ff,0x4a3326,0.75], sun:[0xffe6c8,1.0,[-20,30,25]], pad:0xffb27a,
    build(sc,N,o){ const rnd=m3Rnd(11);
      const craters=[...Array(26)].map(()=>[rnd()*130-30,rnd()*44-30,2+rnd()*5]);
      const hf=(x,z)=>{ let y=-2.2+m3Fbm(x*0.08,z*0.08)*2.4; for(const [cx2,cz,r] of craters){ const d=Math.hypot(x-cx2,z-cz)/r; if(d<1.35) y+=d<1?-(1-d*d)*r*0.32:(1.35-d)*r*0.35*Math.sin((d-1)/0.35*Math.PI); } return y; };
      const ground=m3Terrain(170,80,150,hf,(x,z,y,c)=>{ const v=clamp((y+3.5)/4,0,1); c.setRGB(0.48+v*0.38,0.36+v*0.3,0.32+v*0.24); });
      ground.position.set(18,0,-10); sc.add(ground);
      // Herzförmige Eisebene (Tombaugh Regio)
      const hs=new THREE.Shape(), s=4.5; hs.moveTo(0,-s*0.9); hs.bezierCurveTo(-s*1.3,-s*0.1,-s*0.8,s*0.9,0,s*0.35); hs.bezierCurveTo(s*0.8,s*0.9,s*1.3,-s*0.1,0,-s*0.9);
      const heart=new THREE.Mesh(new THREE.ShapeGeometry(hs,24),m3Mat(0xfff4ea,{m:{roughness:0.4,emissive:0x221a20}})); heart.rotation.x=-Math.PI/2; heart.position.set(17,-1.15,-9); sc.add(heart);
      // Stationen: Felsplateaus
      N.forEach((p,k)=>{ if(k===6) return; const h=p.y+2.6, col=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.6,h,9),m3Mat(0xb08a72,{flat:true})); col.position.set(p.x,p.y-h/2,p.z); sc.add(col);
        for(let j=0;j<3;j++){ const r=m3Rock(0.35+rnd()*0.3,rnd,0x9c7a66); r.position.set(p.x+(rnd()-0.5)*2.4,p.y-0.3-rnd()*1.2,p.z+(rnd()-0.5)*2.4); sc.add(r); } });
      // Trittsteine
      for(let i=0;i<6;i++){ const seg=[]; for(let k=1;k<=4;k++){ const q=m3Seg(N,i,k/5), st=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.3,0.28,7),m3Mat(0xc9a48a,{flat:true})); st.position.copy(q); st.position.y-=0.2; sc.add(st); seg.push(st); } o.segs.push(seg); }
      // Festung: dunkle Steinburg am Kraterrand mit violetten Fenstern
      const F=N[6], g=new THREE.Group(); g.position.set(F.x+1.2,F.y,F.z-3.2); sc.add(g);
      const stone=m3Mat(0x3d3650,{flat:true}), dark=m3Mat(0x2a2438,{flat:true}), win=new THREE.MeshBasicMaterial({color:0xc58bff});
      const rim=new THREE.Mesh(new THREE.CylinderGeometry(6,7.5,F.y+3,12),m3Mat(0x8e6d5c,{flat:true})); rim.position.set(-1.2,-(F.y+3)/2,3.2); g.add(rim);
      const base=new THREE.Mesh(new THREE.BoxGeometry(5.2,3.2,3.6),stone); base.position.y=1.6; g.add(base);
      [[-2.6,-1.8],[2.6,-1.8],[-2.6,1.8],[2.6,1.8]].forEach(([x,z],i)=>{ const tw=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.85,5+(i<2?1:0),8),stone); tw.position.set(x,2.5+(i<2?0.5:0),z); g.add(tw);
        const rf=new THREE.Mesh(new THREE.ConeGeometry(1.05,1.8,8),dark); rf.position.set(x,5.9+(i<2?1:0),z); g.add(rf);
        const w=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.5,0.1),win); w.position.set(x,3.6+(i<2?0.5:0),z+0.86); g.add(w); });
      const keep=new THREE.Mesh(new THREE.BoxGeometry(2.4,6.4,2.4),stone); keep.position.set(0,3.2,-0.4); g.add(keep);
      const kr=new THREE.Mesh(new THREE.ConeGeometry(1.9,2.6,4),dark); kr.position.set(0,7.7,-0.4); kr.rotation.y=Math.PI/4; g.add(kr);
      for(let i=0;i<3;i++){ const w=new THREE.Mesh(new THREE.BoxGeometry(0.35,0.7,0.1),win); w.position.set(-0.7+i*0.7,4.6,0.82); g.add(w); }
      const gate=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.9,0.2),new THREE.MeshBasicMaterial({color:0x7a3fd0})); gate.position.set(0,0.95,1.85); g.add(gate);
      const flagP=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2,6),m3Mat(0xdddddd)); flagP.position.set(0,9.7,-0.4); g.add(flagP);
      const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.7,6,1),new THREE.MeshBasicMaterial({color:0xb15cff,side:THREE.DoubleSide})); flag.position.set(0.68,10.3,-0.4); g.add(flag);
      const glow=m3Glow("rgba(190,120,255,.55)",14); glow.position.set(0,4,0); g.add(glow);
      o.anim.push(t=>{ const p=flag.geometry.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i); p.setZ(i,Math.sin(t*5+x*4)*0.12*(x+0.65)); } p.needsUpdate=true; win.color.setHSL(0.76,0.9,0.68+0.08*Math.sin(t*3)); });
      // Himmel: ferne Sonne und Charon
      const sunS=m3Disc(["#fffbe6","#ffcf6a"],5); sunS.position.set(-60,45,-120); sc.add(sunS); { const gg=m3Glow("rgba(255,220,150,.5)",30); gg.position.set(-60,45,-121); sc.add(gg); }
      const ch=m3Disc(["#d9d6e0","#6d6a7a"],16); ch.position.set(70,38,-140); sc.add(ch);
    } },
  { // Welt 2 · Frostmonde
    sky:0x0b1a3a, fog:[0x15284a,30,100], hemi:[0xcfeaff,0x1d3a5c,0.6], sun:[0xe8f6ff,0.75,[15,30,20]], pad:0x8fe0ff,
    build(sc,N,o){ const rnd=m3Rnd(23);
      const sea=m3Terrain(180,90,120,(x,z)=>-0.75+m3Fbm(x*0.12,z*0.12)*0.25,(x,z,y,c)=>{ const v=m3Fbm(x*0.3+5,z*0.3); c.setRGB(0.32+v*0.22,0.5+v*0.15,0.72+v*0.1); });
      sea.material.roughness=0.35; sea.material.metalness=0.15; sea.position.set(18,0,-12); sc.add(sea);
      // Risse im Eis
      const crackM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.5});
      for(let i=0;i<40;i++){ let x=rnd()*120-30, z=rnd()*50-40; const pts=[]; for(let k=0;k<5;k++){ pts.push(new THREE.Vector3(x,-0.5,z)); x+=rnd()*4-2; z+=rnd()*4-2; } sc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),crackM)); }
      // Stationen: Eisschollen
      const floeM=m3Mat(0xe6f6ff,{flat:true,m:{roughness:0.5}}), sideM=m3Mat(0x9fd8f5,{flat:true});
      N.forEach((p,k)=>{ if(k===6) return; const f=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.35,0.9+p.y,7),[sideM,floeM,sideM]); f.position.set(p.x,p.y-(0.9+p.y)/2,p.z); f.rotation.y=rnd()*3; sc.add(f); o.bob.push([f,rnd()*6]); });
      // Eisbrücken
      const bM=m3Mat(0xc8f0ff,{m:{roughness:0.25,transparent:true,opacity:0.85,emissive:0x1a4a66}});
      for(let i=0;i<6;i++){ const seg=[]; for(let k=1;k<=6;k++){ const a=m3Seg(N,i,(k-0.5)/7), b=m3Seg(N,i,(k+0.5)/7); a.y-=0.15; b.y-=0.15; const m=m3Beam(a,b,0.22,bM); sc.add(m); seg.push(m); } o.segs.push(seg); }
      // Kristallsäulen
      const crM=m3Mat(0x9eeaff,{flat:true,m:{roughness:0.2,emissive:0x1c6a8a,transparent:true,opacity:0.9}});
      for(let i=0;i<34;i++){ const h=1+rnd()*4.5, c=new THREE.Mesh(new THREE.ConeGeometry(0.3+rnd()*0.5,h,5),crM); let x=rnd()*100-20, z=-5-rnd()*30; c.position.set(x,-0.6+h/2,z); c.rotation.z=(rnd()-0.5)*0.4; sc.add(c); }
      // Festung: Eispalast aus Kristallen
      const F=N[6], g=new THREE.Group(); g.position.set(F.x+1,F.y,F.z-3.4); sc.add(g);
      const pal=m3Mat(0xbff3ff,{flat:true,m:{roughness:0.15,emissive:0x2a8fc4,emissiveIntensity:0.6,transparent:true,opacity:0.92}});
      const plat=new THREE.Mesh(new THREE.CylinderGeometry(5.5,6.2,F.y+1.4,8),floeM); plat.position.set(-1,-(F.y+1.4)/2,3.4); g.add(plat);
      [[0,0,10,1.6],[-2.4,0.6,6.5,1.1],[2.4,0.6,7,1.1],[-1.2,-1.6,7.5,1],[1.3,-1.5,8.2,1],[-3.6,1.6,4,0.8],[3.6,1.6,4.4,0.8]].forEach(([x,z,h,r])=>{ const c=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),pal); c.scale.set(r,h/2,r); c.position.set(x,h/2,z); g.add(c); });
      const gate=new THREE.Mesh(new THREE.BoxGeometry(1.5,2,0.2),new THREE.MeshBasicMaterial({color:0x2f7fb8})); gate.position.set(0,1,2.4); g.add(gate);
      const glow=m3Glow("rgba(120,220,255,.6)",18); glow.position.set(0,5,0); g.add(glow);
      o.anim.push(t=>{ pal.emissiveIntensity=0.55+0.25*Math.sin(t*2); glow.material.opacity=0.8+0.2*Math.sin(t*2); });
      // Schneefall
      const n=500, sg=new THREE.BufferGeometry(), sa=new Float32Array(n*3); for(let i=0;i<n;i++){ sa[i*3]=rnd()*80-10; sa[i*3+1]=rnd()*20; sa[i*3+2]=rnd()*30-20; } sg.setAttribute("position",new THREE.BufferAttribute(sa,3));
      const snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:0.12,transparent:true,opacity:0.85})); sc.add(snow);
      o.anim.push((t,dt)=>{ for(let i=0;i<n;i++){ sa[i*3+1]-=dt*(0.8+(i%5)*0.15); sa[i*3]+=Math.sin(t+i)*dt*0.3; if(sa[i*3+1]<-0.6) sa[i*3+1]=20; } sg.attributes.position.needsUpdate=true; });
      const nep=m3Disc(["#bfe6ff","#2f5fb0"],34); nep.position.set(60,40,-150); sc.add(nep);
    } },
  { // Welt 3 · Glutzone
    sky:0x1f0806, fog:[0x3a120a,26,90], hemi:[0xffc2a0,0x5a1d10,0.85], sun:[0xffc090,0.8,[-10,25,25]], pad:0xff9a4a,
    build(sc,N,o){ const rnd=m3Rnd(37);
      // Lavasee mit wandernder Glut-Textur
      const c=mk(256,256), g2=c.getContext("2d"); g2.fillStyle="#e2481a"; g2.fillRect(0,0,256,256); for(let i=0;i<60;i++){ const x=rnd()*256,y=rnd()*256,r=10+rnd()*30, gg=g2.createRadialGradient(x,y,0,x,y,r); const hot=rnd()<0.5; gg.addColorStop(0,hot?"rgba(255,200,80,.7)":"rgba(110,15,0,.55)"); gg.addColorStop(1,"rgba(0,0,0,0)"); for(const dx of [-256,0,256]) for(const dy of [-256,0,256]){ g2.save(); g2.translate(dx,dy); g2.fillStyle=gg; g2.fillRect(x-r,y-r,2*r,2*r); g2.restore(); } }
      const lt=new THREE.CanvasTexture(c); lt.wrapS=lt.wrapT=THREE.RepeatWrapping; lt.repeat.set(6,3);
      const lava=new THREE.Mesh(new THREE.PlaneGeometry(200,100),new THREE.MeshBasicMaterial({map:lt})); lava.rotation.x=-Math.PI/2; lava.position.set(18,-1.6,-15); sc.add(lava);
      o.anim.push(t=>{ lt.offset.set(t*0.01,t*0.006); });
      // Vulkan im Hintergrund, der Weg führt an ihm hinauf
      const vol=m3Terrain(90,70,90,(x,z)=>{ const d=Math.hypot(x,z); return Math.max(-1.6,15-d*0.62+m3Fbm(x*0.2,z*0.2)*1.6-(d<5?(5-d)*2.4:0)); },(x,z,y,cl)=>{ const v=clamp((y+1)/16,0,1); cl.setRGB(0.18+v*0.12,0.1+v*0.05,0.09); });
      vol.position.set(44,0,-20); sc.add(vol);
      const crater=m3Glow("rgba(255,120,40,.8)",14); crater.position.set(44,15,-20); sc.add(crater);
      // Stationen: Basaltsäulen
      const bas=m3Mat(0x2b211f,{flat:true}), top=m3Mat(0x4a3a35,{flat:true});
      N.forEach((p,k)=>{ if(k===6) return; const h=p.y+3; [[0,0,1.2],[1.1,0.6,0.6],[-1,0.7,0.55],[0.3,-1.1,0.6]].forEach(([dx,dz,r],j)=>{ const hh=h-(j?0.4+rnd()*0.8:0); const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hh,6),[bas,top,bas]); m.position.set(p.x+dx,p.y-(h-hh)-hh/2,p.z+dz); sc.add(m); }); });
      for(let i=0;i<6;i++){ const seg=[]; for(let k=1;k<=4;k++){ const q=m3Seg(N,i,k/5), h=q.y+2, m=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,h,6),[bas,top,bas]); m.position.set(q.x,q.y-0.2-h/2,q.z); sc.add(m); seg.push(m); } o.segs.push(seg); }
      // Festung: Dunkler Stachelturm auf dem Gipfel mit Lava-Glühen
      const F=N[6], g=new THREE.Group(); g.position.set(F.x+1,F.y,F.z-3.2); sc.add(g);
      const obs=m3Mat(0x3a2a2e,{flat:true,m:{roughness:0.45,metalness:0.3,emissive:0x2a0800}}), glowM=new THREE.MeshBasicMaterial({color:0xff6a20});
      const peak=new THREE.Mesh(new THREE.CylinderGeometry(5,8,F.y+2,9),m3Mat(0x2e1d1a,{flat:true})); peak.position.set(-1,-(F.y+2)/2,3.2); g.add(peak);
      const tower=new THREE.Mesh(new THREE.CylinderGeometry(1.3,2.4,9,6),obs); tower.position.y=4.5; g.add(tower);
      const spire=new THREE.Mesh(new THREE.ConeGeometry(1.5,4,6),obs); spire.position.y=11; g.add(spire);
      for(let i=0;i<6;i++){ const a=i/6*Math.PI*2, sp=new THREE.Mesh(new THREE.ConeGeometry(0.35,2.6,5),obs); sp.position.set(Math.cos(a)*2.4,2.2,Math.sin(a)*2.4); sp.rotation.set(Math.sin(a)*0.7,0,-Math.cos(a)*0.7); g.add(sp); }
      for(let i=0;i<5;i++){ const r=new THREE.Mesh(new THREE.TorusGeometry(1.5+i*0.18,0.06,6,24),glowM); r.rotation.x=Math.PI/2; r.position.y=1.5+i*1.7; r.scale.setScalar(1-i*0.12); g.add(r); }
      const gate=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.9,0.2),glowM); gate.position.set(0,0.95,2.15); g.add(gate);
      const gl=m3Glow("rgba(255,110,40,.7)",16); gl.position.set(0,5,0); g.add(gl); const pl=new THREE.PointLight(0xff7a30,2.2,22,1.5); pl.position.set(0,6,4); g.add(pl);
      for(let i=0;i<4;i++){ const a=-0.9+i*0.6, pts=[]; for(let k=0;k<8;k++){ const r=2.4+k*0.75; pts.push(new THREE.Vector3(Math.sin(a)*r, -k*0.62*(F.y+2)/7+0.2, Math.cos(a)*r+3.2*0)); } const lv=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.16,6),glowM); g.add(lv); }
      // Rauch und Funken
      const smokeM=sol3Glow("rgba(90,70,70,.55)"); smokeM.blending=THREE.NormalBlending; const puffs=[...Array(14)].map((_,i)=>{ const s=new THREE.Sprite(smokeM.clone()); s.userData.o=i/14; g.add(s); return s; });
      const n=260, eg=new THREE.BufferGeometry(), ea=new Float32Array(n*3); for(let i=0;i<n;i++){ ea[i*3]=rnd()*70-10; ea[i*3+1]=rnd()*14-1.5; ea[i*3+2]=rnd()*24-18; } eg.setAttribute("position",new THREE.BufferAttribute(ea,3));
      sc.add(new THREE.Points(eg,new THREE.PointsMaterial({color:0xffa040,size:0.13,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending})));
      o.anim.push((t,dt)=>{ glowM.color.setHSL(0.05,1,0.5+0.1*Math.sin(t*4)); puffs.forEach(s=>{ const f=(t*0.12+s.userData.o)%1; s.position.set(Math.sin(f*6+s.userData.o*9)*1.2,13+f*9,0); s.scale.setScalar(1.5+f*5); s.material.opacity=0.6*(1-f); });
        for(let i=0;i<n;i++){ ea[i*3+1]+=dt*(0.6+(i%4)*0.3); if(ea[i*3+1]>14) ea[i*3+1]=-1.5; } eg.attributes.position.needsUpdate=true; });
      const rs=m3Disc(["#fff1c4","#ff5a1f"],40); rs.position.set(-50,30,-150); sc.add(rs); { const gg=m3Glow("rgba(255,120,50,.55)",90); gg.position.set(-50,30,-151); sc.add(gg); }
    } },
  { // Welt 4 · Asteroidengürtel
    sky:0x120827, fog:[0x1d0d3a,30,110], hemi:[0xe6c8ff,0x2a1550,0.7], sun:[0xffffff,1.0,[-20,25,30]], pad:0xd28bff,
    build(sc,N,o){ const rnd=m3Rnd(51);
      const neb=m3Disc(["rgba(220,120,255,.55)","rgba(80,30,160,.0)"],220); neb.position.set(20,10,-170); sc.add(neb);
      const neb2=m3Disc(["rgba(90,180,255,.4)","rgba(40,30,120,.0)"],160); neb2.position.set(-60,40,-160); sc.add(neb2);
      // Stationen: schwebende Asteroiden
      N.forEach((p,k)=>{ if(k===6) return; const r=m3Rock(1.6,rnd,0x8a7a9a,1); r.scale.set(1,0.7,1); r.position.set(p.x,p.y-1.05,p.z); sc.add(r); o.bob.push([r,rnd()*6]); });
      // Energiebrücken
      const eM=new THREE.MeshBasicMaterial({color:0x7ff3ff,transparent:true,opacity:0.8,blending:THREE.AdditiveBlending});
      for(let i=0;i<6;i++){ const seg=[]; for(let k=0;k<7;k++){ const a=m3Seg(N,i,k/7), b=m3Seg(N,i,(k+1)/7); a.y-=0.1; b.y-=0.1; const m=m3Beam(a,b,0.07,eM); sc.add(m); seg.push(m); } o.segs.push(seg); }
      o.anim.push(t=>{ eM.opacity=0.6+0.3*Math.sin(t*5); });
      // Ferne Asteroiden
      const far=[]; for(let i=0;i<60;i++){ const r=m3Rock(0.4+rnd()*2.2,rnd,rnd()<0.5?0x6d5f80:0x8b7c70,0); r.position.set(rnd()*130-35,rnd()*24-8,-8-rnd()*45); if(rnd()<0.2){ r.position.z=4+rnd()*6; r.position.y=-7-rnd()*6; r.scale.setScalar(0.5); } r.userData.s=(rnd()-0.5)*0.6; sc.add(r); far.push(r); }
      // Festung: Raumstation mit angedocktem Mutterschiff
      const F=N[6], g=new THREE.Group(); g.position.set(F.x+1.5,F.y+2.5,F.z-6); sc.add(g);
      const metal=m3Mat(0xb7b3c9,{m:{roughness:0.35,metalness:0.6}}), darkM=m3Mat(0x3a3550,{m:{roughness:0.4,metalness:0.5}}), lightM=new THREE.MeshBasicMaterial({color:0xff4fd8});
      const ring=new THREE.Mesh(new THREE.TorusGeometry(5,0.45,10,48),metal); ring.rotation.x=Math.PI/2.4; g.add(ring);
      for(let i=0;i<4;i++){ const sp=m3Beam(new THREE.Vector3(0,0,0),new THREE.Vector3(Math.cos(i*Math.PI/2)*5,Math.sin(i*Math.PI/2)*5,0),0.12,darkM); ring.add(sp); }
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,5,12),metal); g.add(hub);
      const ship=new THREE.Mesh(new THREE.SphereGeometry(3.2,32,16),darkM); ship.scale.set(1,0.32,1); ship.position.y=3.6; g.add(ship);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(1.2,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x9ff0ff,emissive:0x3ab8d8,transparent:true,opacity:0.85})); dome.position.y=4.3; g.add(dome);
      const lights=[]; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, l=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6),lightM.clone()); l.position.set(Math.cos(a)*3.05,3.6,Math.sin(a)*3.05); g.add(l); lights.push(l); }
      const dock=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.3,4),darkM); dock.position.set(0,-2.4,3); g.add(dock);
      const gl=m3Glow("rgba(255,110,230,.5)",20); gl.position.y=2; g.add(gl);
      o.anim.push((t,dt)=>{ ring.rotation.z=t*0.15; ship.rotation.y=t*0.3; lights.forEach((l,i)=>l.material.color.setHSL(0.85,1,((t*3+i/12*6)%1)<0.35?0.75:0.3)); g.position.y=F.y+2.5+Math.sin(t*0.8)*0.3;
        far.forEach(r=>{ r.rotation.x+=r.userData.s*dt; r.rotation.y+=r.userData.s*dt*0.7; }); });
      // Plattform am Ende, auf der Pluto vor der Station landet
      const end=m3Rock(1.8,rnd,0x8a7a9a,1); end.scale.set(1,0.6,1); end.position.set(F.x,F.y-1.05,F.z); sc.add(end);
    } } ];

function m3Build(w){ ensure3D(); const C=M3_WORLD[w], sc=new THREE.Scene(); sc.background=new THREE.Color(C.sky); sc.fog=new THREE.Fog(C.fog[0],C.fog[1],C.fog[2]);
  sc.add(new THREE.HemisphereLight(C.hemi[0],C.hemi[1],C.hemi[2])); const dl=new THREE.DirectionalLight(C.sun[0],C.sun[1]); dl.position.set(...C.sun[2]); sc.add(dl);
  m3Stars(sc,900,0xe8e4ff);
  const N=m3Nodes(w), o={segs:[],anim:[],bob:[],pads:[]}; C.build(sc,N,o);
  // Level-Felder auf den Stationen
  N.forEach((p,k)=>{ if(k===6){ o.pads.push(null); return; } const ring=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.09,8,32),new THREE.MeshBasicMaterial({color:C.pad})); ring.rotation.x=Math.PI/2; ring.position.set(p.x,p.y+0.04,p.z);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(0.88,32),new THREE.MeshBasicMaterial({color:C.pad,transparent:true,opacity:0.35})); disc.rotation.x=-Math.PI/2; disc.position.set(p.x,p.y+0.03,p.z); sc.add(ring,disc); o.pads.push({ring,disc}); });
  const cam=new THREE.PerspectiveCamera(42,1,0.1,400);
  return M3.scenes[w]={sc,N,o,cam,C}; }
function ensure3D(){ if(!S3.tried) sol3Init(); return S3.ok; }

function m3Active(){ return state==="map"&&!M3.broken&&ensure3D()&&!!M3.scenes[MAP.w]; }
function m3PlutoF(){ const tr=MAP.travel; return tr?tr.seg+clamp(tr.t,0,1):MAP.cur; }
function m3Render(dt){ if(M3.broken) return false; try{ return m3RenderInner(dt); }catch(e){ M3.broken=true; console.warn("3D-Karte aus:",e); if(S3.el) S3.el.style.display="none"; return false; } }
function m3RenderInner(dt){
  if(!ensure3D()) return false; const S=M3.scenes[MAP.w]||m3Build(MAP.w), t=MAP.t, W=WORLDS[MAP.w];
  const w=Math.round(SW/DPR), h=Math.round(SH/DPR); if(S3.w!==w||S3.h!==h||S3.dpr!==DPR){ S3.w=w; S3.h=h; S3.dpr=DPR; S3.r.setPixelRatio(DPR); S3.r.setSize(w,h,false); }
  S.cam.aspect=w/h; S.cam.updateProjectionMatrix();
  // Kamera folgt Pluto, außer man wischt gerade bzw. hat sich weggewischt
  if(!M3.drag){ if(MAP.travel||M3.follow) M3.camF+=(m3PlutoF()-M3.camF)*Math.min(1,dt*4); else M3.camF+=(M3.camTarget-M3.camF)*Math.min(1,dt*6); }
  const f=clamp(M3.camF,-0.4,6.6), foc=m3Along(S.N,clamp(f,0,6)); foc.x+=(f-clamp(f,0,6))*6.2;
  const portraitK=w<h?1.6:1, fk=clamp(f-4.6,0,1.6), dist=(14+fk*5)*portraitK; // zur Festung hin weiter weg und höher schauen
  S.cam.position.set(foc.x-1.5-fk*1.5, foc.y+3.6*portraitK+fk*1.5, foc.z+dist); S.cam.lookAt(foc.x+0.8+fk*1.6, foc.y-1.2+fk*3.2, foc.z-2);
  // Wegstücke: sichtbar wenn freigeschaltet, neue bauen sich Stück für Stück auf
  S.o.segs.forEach((seg,i)=>{ const done=idDone(W.ids[i])&&idBuilt(W.ids[i+1]); let v=done?1:0; if(MAP.reveal&&MAP.reveal.seg===i) v=clamp(MAP.reveal.t,0,1);
    seg.forEach((m,k)=>{ const e=clamp(v*seg.length-k,0,1), s=e<1?e*e*(3-2*e)*1.15-Math.max(0,e-0.8)*0.75:1; m.visible=e>0.01; m.scale.setScalar(Math.max(0.001,s)); }); });
  S.o.pads.forEach((p,k)=>{ if(!p) return; const id=W.ids[k], un=slotOpen(MAP.w,k), dn=idDone(id), sel=k===MAP.sel;
    const col=!un?0x55546a:dn?0xffd45a:S.C.pad; p.ring.material.color.setHex(col); p.disc.material.color.setHex(col); p.disc.material.opacity=un?0.3+(sel?0.25+0.15*Math.sin(t*4):0):0.15;
    p.ring.scale.setScalar(sel&&un?1.08+0.05*Math.sin(t*4):1); });
  S.o.bob.forEach(([m,ph])=>{ if(m.userData.y0===undefined) m.userData.y0=m.position.y; m.position.y=m.userData.y0+Math.sin(t*1.2+ph)*0.08; m.rotation.y+=dt*0.05; });
  S.o.anim.forEach(fn=>fn(t,dt));
  S3.el.style.display="block"; S3.r.render(S.sc,S.cam); M3.S=S; return true; }
function m3Project(v){ const S=M3.S, p=v.clone().project(S.cam); return {x:(p.x+1)/2*SW, y:(1-p.y)/2*SH, z:p.z}; }
function m3Scale(v){ const a=m3Project(v), b=m3Project(v.clone().add(new THREE.Vector3(0,1,0))); return Math.abs(a.y-b.y); }
function m3NodeScreen(k){ const S=M3.S, p=S.N[k], a=m3Project(p), u=m3Scale(p); return {x:a.x,y:a.y,R:u*0.95,u}; }
function m3Overlay(){ const S=M3.S, W=WORLDS[MAP.w], t=MAP.t;
  W.ids.forEach((id,k)=>{ const s=m3NodeScreen(k), built=idBuilt(id), un=slotOpen(MAP.w,k)&&!(MAP.reveal&&MAP.reveal.seg===k-1), fort=k===6;
    if(s.x<-SW*0.2||s.x>SW*1.2) return; const fs=clamp(s.u*0.42,SH*0.03,SH*0.06), ly=s.y+s.u*(fort?0.75:1.05);
    cx.save(); cx.textAlign="center"; cx.textBaseline="middle"; cx.font=font(fs,900);
    const label=fort?"Festung":(built?id:"…"); const tw=cx.measureText(label).width+fs*0.9;
    cx.fillStyle="rgba(12,9,34,.72)"; rr(cx,s.x-tw/2,ly-fs*0.68,tw,fs*1.36,fs*0.5); cx.fill();
    cx.fillStyle=un?"#fff":"rgba(255,255,255,.55)"; cx.fillText(label,s.x,ly+fs*0.04);
    if(!un&&built){ const q=fs*0.55, lx=s.x-tw/2-q*1.1; cx.fillStyle="rgba(255,255,255,.85)"; rr(cx,lx-q*0.5,ly-q*0.2,q,q*0.8,q*0.15); cx.fill(); cx.strokeStyle="rgba(255,255,255,.85)"; cx.lineWidth=q*0.16; cx.beginPath(); cx.arc(lx,ly-q*0.22,q*0.32,Math.PI,0); cx.stroke(); }
    if(built){ const nS=lvStarCount(id), st=idStars(id); for(let q=0;q<nS;q++){ const sx=s.x+(q-(nS-1)/2)*fs*0.85, sy=ly+fs*1.15; starPath(cx,sx,sy,fs*0.34,fs*0.15); cx.fillStyle=st[q]?"#ff8fda":"rgba(255,255,255,.25)"; cx.fill(); } }
    if(!built){ cx.fillStyle="rgba(255,255,255,.6)"; cx.font=font(fs*0.7,700); cx.fillText("bald",s.x,ly+fs*1.15); }
    cx.restore(); });
  // Pluto
  const tr=MAP.travel; let pos;
  if(tr){ const f=clamp(tr.t,0,1); pos=m3Seg(S.N,tr.seg,f); pos.y+=Math.abs(Math.sin(f*Math.PI*5))*0.55; } else pos=S.N[MAP.cur].clone();
  if(MAP.cur===6&&!tr) pos.add(new THREE.Vector3(0,0,1.2));
  const a=m3Project(pos), u=m3Scale(pos), k=u*1.05/TS, bob=tr?0:Math.sin(t*2)*u*0.03;
  cx.save(); cx.translate(a.x,a.y-bob); cx.scale(k,k); drawAstronaut(0,0,{face:tr?MAP.face:1,sqx:1,sqy:1,walk:tr?MAP.walk:0,air:!!tr&&Math.abs(Math.sin(clamp(tr.t,0,1)*Math.PI*5))>0.25,blink:((t*60)|0)%200<6}); cx.restore();
}
// Eingabe: Wischen schaut sich um, Tippen wählt
function mapDown(x,y,id){ if(!m3Active()){ mapTap(x,y); return; } M3.drag={id,x0:x,f0:M3.camF,moved:false}; }
function mapMove(x,y,id){ const d=M3.drag; if(!d||d.id!==id) return; if(Math.abs(x-d.x0)>10*DPR) d.moved=true; if(!d.moved) return;
  const per=Math.abs(m3NodeScreen(1).x-m3NodeScreen(0).x)||SW*0.3; M3.camF=clamp(d.f0-(x-d.x0)/per,-0.4,6.6); }
function mapUp(x,y,id){ const d=M3.drag; if(!d||d.id!==id) return; M3.drag=null; if(!d.moved){ mapTap(x,y); return; } M3.follow=false; M3.camTarget=clamp(M3.camF,0,6); }
