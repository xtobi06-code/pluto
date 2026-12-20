// ---------- Weltkarten in 3D ---------------------------------------
// Jede Welt ist eine eigene kleine Landschaft. Die 7 Stationen (6 Level + Festung) führen vom Start hinauf zur Festung.
// Die Kamera folgt Pluto, mit Wischen schaut man sich um. Beschriftungen und Pluto selbst zeichnet die 2D-Ebene darüber.
const M3={scenes:{}, camF:0, drag:null, active:false};
function m3Rnd(seed){ let s=seed>>>0||1; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }
const m3Noise=(x,z)=>{ const a=Math.floor(x),b=Math.floor(z),fx=x-a,fz=z-b,sx=fx*fx*(3-2*fx),sz=fz*fz*(3-2*fz); const h=(i,j)=>hash(i,j);
  return (h(a,b)*(1-sx)+h(a+1,b)*sx)*(1-sz)+(h(a,b+1)*(1-sx)+h(a+1,b+1)*sx)*sz; };
const m3Fbm=(x,z)=>m3Noise(x,z)*0.55+m3Noise(x*2.1+7,z*2.1+3)*0.3+m3Noise(x*4.3+1,z*4.3+9)*0.15;
const m3N3=(x,y,z)=>(m3Noise(x+y*0.7,z-y*0.3)+m3Noise(z*1.3+5,y*1.3-x*0.4))*0.5;

// Feine Oberflächenstruktur (Bump-Map), einmal erzeugt und überall wiederverwendet
let M3_BUMP=null;
function m3Bump(){ if(M3_BUMP) return M3_BUMP; const S=256,c=mk(S,S),g=c.getContext("2d"),img=g.createImageData(S,S);
  for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const u=x/S*8, v=y/S*8; let n=0,a=1,f=1,tot=0; for(let o=0;o<4;o++){ const fx=(u*f)%(8*f), fy=(v*f)%(8*f);
      const xa=Math.floor(fx), ya=Math.floor(fy), px=8*f, sx=fx-xa, sy=fy-ya, h=(i,j)=>hash(((i%px)+px)%px+o*97,((j%px)+px)%px);
      const k=(h(xa,ya)*(1-sx)+h(xa+1,ya)*sx)*(1-sy)+(h(xa,ya+1)*(1-sx)+h(xa+1,ya+1)*sx)*sy; n+=k*a; tot+=a; a*=0.5; f*=2; }
    const v2=(n/tot)*255|0, i=(y*S+x)*4; img.data[i]=img.data[i+1]=img.data[i+2]=v2; img.data[i+3]=255; }
  g.putImageData(img,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return M3_BUMP=t; }
function m3Mat(col,o={}){ const m=new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:0.85,metalness:0,flatShading:!!o.facet},o.m||{}));
  if(o.bump){ const b=m3Bump().clone(); b.needsUpdate=true; b.repeat.set(o.bump[0],o.bump[1]); m.bumpMap=b; m.bumpScale=o.bump[2]??0.06; } return m; }
function m3Glow(col,size){ const s=new THREE.Sprite(sol3Glow(col)); s.scale.set(size,size,1); return s; }
function m3Shadow(m,cast=true,recv=true){ m.traverse(o=>{ if(o.isMesh){ o.castShadow=cast; o.receiveShadow=recv; } }); return m; }

// --- Formen mit vielen Flächen ---
// Rotationskörper aus einem Profil mit abgerundeter Oberkante, optional mit Gesteins-Verformung
function m3Pillar(rTop,rBot,h,o={}){ const bev=o.bevel??Math.min(0.35,rTop*0.3), pts=[]; pts.push(new THREE.Vector2(0.001,h/2));
  for(let i=0;i<=8;i++){ const a=i/8*Math.PI/2; pts.push(new THREE.Vector2(rTop-bev+Math.sin(a)*bev, h/2-bev+Math.cos(a)*bev)); }
  const steps=Math.max(4,Math.round(h*3)); for(let i=1;i<=steps;i++){ const f=i/steps; pts.push(new THREE.Vector2(rTop+(rBot-rTop)*f, h/2-bev-(h-bev)*f)); }
  pts.reverse(); /* von unten nach oben, damit die Flächen nach außen zeigen */ const g=new THREE.LatheGeometry(pts,o.seg||72); const p=g.attributes.position, sd=o.seed||0, amt=o.rough??0;
  if(amt){ for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), r=Math.hypot(x,z); if(r<0.01||y>h/2-bev*0.6) continue; const a=Math.atan2(z,x);
      const n=(m3Noise(Math.cos(a)*2.2+sd,y*1.1+Math.sin(a)*2.2)-0.5)*amt+(m3Noise(Math.cos(a)*6+sd,y*3)-0.5)*amt*0.35, k=(r+n)/r; p.setX(i,x*k); p.setZ(i,z*k); } }
  g.computeVertexNormals(); m3FixSeam(g); return g; }
// Lathe-Naht: Normalen der doppelten Naht-Punkte angleichen, damit keine Linie sichtbar ist
function m3FixSeam(g){ const p=g.attributes.position, n=g.attributes.normal, map={};
  for(let i=0;i<p.count;i++){ const k=p.getX(i).toFixed(4)+","+p.getY(i).toFixed(4)+","+p.getZ(i).toFixed(4); (map[k]=map[k]||[]).push(i); }
  for(const k in map){ const L=map[k]; if(L.length<2) continue; let x=0,y=0,z=0; L.forEach(i=>{ x+=n.getX(i); y+=n.getY(i); z+=n.getZ(i); }); const l=Math.hypot(x,y,z)||1; L.forEach(i=>n.setXYZ(i,x/l,y/l,z/l)); } n.needsUpdate=true; }
// Glatte, organische Felsbrocken
function m3Rock(r,rnd,col,detail=4,o={}){ const g=new THREE.IcosahedronGeometry(r,detail*3), p=g.attributes.position, sd=rnd()*100;
  for(let i=0;i<p.count;i++){ const x=p.getX(i)/r, y=p.getY(i)/r, z=p.getZ(i)/r, f=0.82+m3N3(x*1.4+sd,y*1.4,z*1.4)*0.3+m3N3(x*3.6+sd,y*3.6,z*3.6)*0.1; p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*(o.flat||0.85),p.getZ(i)*f); }
  g.computeVertexNormals(); m3FixSeam(g); return new THREE.Mesh(g,m3Mat(col,{bump:[2,2,0.04],m:o.m})); }
function m3Pebble(r,rnd,col){ const m=m3Rock(r,rnd,col,3,{flat:0.42}); return m; }
// Sechskantsäule mit gefasten Kanten
function m3Hex(r,h,mat){ const s=new THREE.Shape(); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r); } s.closePath();
  const b=Math.min(0.09,r*0.12), g=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.05,h-b*2),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:1}); g.rotateX(-Math.PI/2); g.translate(0,-h/2+b,0); g.computeVertexNormals();
  return new THREE.Mesh(g,mat); }
// Quader mit abgerundeten Kanten
function m3Box(w,h,d,mat,bev=0.12){ const s=new THREE.Shape(), x=w/2-bev, y=d/2-bev; s.moveTo(-x,-d/2); s.lineTo(x,-d/2); s.quadraticCurveTo(w/2,-d/2,w/2,-y); s.lineTo(w/2,y); s.quadraticCurveTo(w/2,d/2,x,d/2); s.lineTo(-x,d/2); s.quadraticCurveTo(-w/2,d/2,-w/2,y); s.lineTo(-w/2,-y); s.quadraticCurveTo(-w/2,-d/2,-x,-d/2);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.02,h-bev*2),bevelEnabled:true,bevelSize:bev*0.6,bevelThickness:bev,bevelSegments:4,curveSegments:6}); g.rotateX(-Math.PI/2); g.translate(0,-h/2+bev,0); g.computeVertexNormals(); return new THREE.Mesh(g,mat); }
// Zinnen auf einer Mauerkrone
function m3Battlement(group,cx0,cy,cz,w,d,mat,step=0.62){ for(let x=-w/2+step/2;x<=w/2-step/4;x+=step) for(const z of [-d/2,d/2]){ const m=m3Box(step*0.55,0.42,0.3,mat,0.05); m.position.set(cx0+x,cy+0.21,cz+z); group.add(m); }
  for(let z=-d/2+step*1.5;z<=d/2-step*1.5;z+=step) for(const x of [-w/2,w/2]){ const m=m3Box(0.3,0.42,step*0.55,mat,0.05); m.position.set(cx0+x,cy+0.21,cz+z); group.add(m); } }
function m3Tower(group,x,z,r,h,wall,roof,win,o={}){ const t=new THREE.Mesh(m3Pillar(r,r*1.12,h,{seg:48,bevel:0.06}),wall); t.position.set(x,h/2,z); group.add(t);
  const ring=new THREE.Mesh(m3Pillar(r*1.18,r*1.12,0.35,{seg:48,bevel:0.06}),wall); ring.position.set(x,h+0.17,z); group.add(ring);
  const n=Math.max(6,Math.round(r*9)); for(let i=0;i<n;i++){ if(i%2) continue; const a=i/n*Math.PI*2, m=m3Box(0.32,0.4,0.24,wall,0.04); m.position.set(x+Math.cos(a)*r*1.08,h+0.55,z+Math.sin(a)*r*1.08); m.rotation.y=-a; group.add(m); }
  if(roof){ const cone=new THREE.Mesh(new THREE.ConeGeometry(r*1.3,r*2.6,48,4),roof); cone.position.set(x,h+0.35+r*1.3,z); group.add(cone); }
  if(win){ for(let k=0;k<(o.wins||2);k++){ const w=m3Box(0.22,0.46,0.08,win,0.03); const a=o.face??Math.PI/2; w.position.set(x+Math.cos(a)*r*1.02,h*0.45+k*1.2,z+Math.sin(a)*r*1.02); w.rotation.y=-a+Math.PI/2; group.add(w); } }
  return t; }
function m3Tube(curve,r,mat,seg=48){ return new THREE.Mesh(new THREE.TubeGeometry(curve,seg,r,12,false),mat); }
function m3Stars(sc,n,col){ const g=new THREE.BufferGeometry(), a=new Float32Array(n*3); for(let i=0;i<n;i++){ const u=Math.random()*0.9+0.05, t=Math.random()*Math.PI*2, r=180;
    a[i*3]=Math.cos(t)*Math.sqrt(1-u*u)*r; a[i*3+1]=u*r*0.9; a[i*3+2]=Math.sin(t)*Math.sqrt(1-u*u)*r; } g.setAttribute("position",new THREE.BufferAttribute(a,3));
  const p=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:1.3,sizeAttenuation:false,fog:false})); sc.add(p); return p; }
function m3Disc(col,size){ const c=mk(256,256),g=c.getContext("2d"),gr=g.createRadialGradient(100,100,10,128,128,128); gr.addColorStop(0,col[0]); gr.addColorStop(0.85,col[1]); gr.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=gr; g.beginPath(); g.arc(128,128,126,0,7); g.fill(); const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),fog:false,depthWrite:false})); s.scale.set(size,size,1); return s; }
function m3Terrain(w,d,res,hf,colf,bump){ const g=new THREE.PlaneGeometry(w,d,res,Math.round(res*d/w)); g.rotateX(-Math.PI/2); const p=g.attributes.position, col=new Float32Array(p.count*3), c=new THREE.Color();
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i), y=hf(x,z); p.setY(i,y); colf(x,z,y,c); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.computeVertexNormals();
  const m=new THREE.Mesh(g,m3Mat(0xffffff,{bump:bump||[w/6,d/6,0.05],m:{vertexColors:true,roughness:0.95}})); m.receiveShadow=true; return m; }

// Stationen: Positionen der 7 Knoten je Welt
function m3Nodes(w){ const N=[]; for(let k=0;k<7;k++){ const x=k*6.2, z=Math.sin(k*1.7+w)*1.9;
    const y=[[0,0.5,1.1,0.9,1.8,2.4,3.4],[0,0.15,0.05,0.25,0.1,0.3,0.6],[0,0.9,1.7,2.8,3.9,5.1,6.6],[0,1.4,-0.6,1.1,-0.2,1.6,0.8]][w][k];
    N.push(new THREE.Vector3(x,y,z)); } return N; }
function m3Seg(N,i,f){ const a=N[i], b=N[i+1], m=new THREE.Vector3().lerpVectors(a,b,0.5); m.y+=1.1; m.z+=(i%2?1:-1)*0.9;
  const u=1-f; return new THREE.Vector3(u*u*a.x+2*u*f*m.x+f*f*b.x, u*u*a.y+2*u*f*m.y+f*f*b.y, u*u*a.z+2*u*f*m.z+f*f*b.z); }
function m3Along(N,F){ F=clamp(F,0,6); const i=Math.min(5,Math.floor(F)); return m3Seg(N,i,F-i); }
function m3SubCurve(N,i,f0,f1,dy=0){ const pts=[]; for(let k=0;k<=10;k++){ const q=m3Seg(N,i,f0+(f1-f0)*k/10); q.y+=dy; pts.push(q); } return new THREE.CatmullRomCurve3(pts); }


// --- Gemeinsame Optik: Stationen bekommen dieselbe Farbgebung und Oberflächenstruktur wie der Boden ---
const M3_TILE=5; // eine Struktur-Kachel pro 5 Einheiten – überall gleich dicht
function m3Surface(mesh,colf,ru,rv,bs=0.06){ const g=mesh.geometry, p=g.attributes.position; mesh.updateMatrixWorld(true); const v=new THREE.Vector3(), c=new THREE.Color(), col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld); colf(v.x,v.y,v.z,c); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  g.setAttribute("color",new THREE.BufferAttribute(col,3)); const m=mesh.material.clone(); m.vertexColors=true; m.color=new THREE.Color(0xffffff);
  const b=m3Bump().clone(); b.needsUpdate=true; b.repeat.set(Math.max(1,ru/M3_TILE),Math.max(1,rv/M3_TILE)); m.bumpMap=b; m.bumpScale=bs; mesh.material=m; return mesh; }
const M3_COL={
  krater:(x,y,z,c)=>{ const v=clamp((y+3.5)/5,0,1), n=(m3Noise(x*0.5,z*0.5+y*0.4)-0.5)*0.12; c.setRGB(0.5+v*0.34+n,0.38+v*0.27+n,0.34+v*0.2+n); },
  eis:(x,y,z,c)=>{ const n=(m3Noise(x*0.6,z*0.6+y)-0.5)*0.08; c.setRGB(0.86+n,0.94+n,1); },
  glut:(x,y,z,c)=>{ const v=clamp((y+2)/12,0,1), n=(m3Noise(x*0.7,z*0.7+y*0.5)-0.5)*0.08; c.setRGB(0.22+v*0.1+n,0.15+v*0.05+n*0.7,0.14+n*0.6); },
  ast:(x,y,z,c)=>{ const n=(m3Noise(x*0.5+y,z*0.5)-0.5)*0.16; c.setRGB(0.54+n,0.48+n,0.6+n); } };
function m3WallArc(r,w,h,phi0,phiL,o={}){ const pts=[new THREE.Vector2(r-w/2,-h/2),new THREE.Vector2(r+w/2,-h/2),new THREE.Vector2(r+w/2,h/2-0.1),new THREE.Vector2(r+w/2-0.1,h/2),new THREE.Vector2(r-w/2+0.1,h/2),new THREE.Vector2(r-w/2,h/2-0.1)];
  const g=new THREE.LatheGeometry([...pts,pts[0]],o.seg||64,phi0,phiL), p=g.attributes.position, sd=o.seed||1, amt=o.rough||0;
  if(amt) for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), rr2=Math.hypot(x,z), a=Math.atan2(z,x), k=(rr2+(m3Noise(Math.cos(a)*3+sd,y*1.5+Math.sin(a)*3)-0.5)*amt)/rr2; p.setX(i,x*k); p.setZ(i,z*k); }
  g.computeVertexNormals(); m3FixSeam(g); return g; }
function m3Arch(w,h,mat,depth=0.12){ const s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(-w/2,h-w/2); s.absarc(0,h-w/2,w/2,Math.PI,0,true); s.lineTo(w/2,0); s.lineTo(-w/2,0);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:2,curveSegments:32}),mat); }
function m3Heart(s,mat,depth=0.1){ const hs=new THREE.Shape(); hs.moveTo(0,-s*0.9); hs.bezierCurveTo(-s*1.3,-s*0.1,-s*0.8,s*0.9,0,s*0.35); hs.bezierCurveTo(s*0.8,s*0.9,s*1.3,-s*0.1,0,-s*0.9);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth,bevelEnabled:true,bevelSize:s*0.08,bevelThickness:s*0.06,bevelSegments:4,curveSegments:32}),mat); }

// Welt 1: Kraterzitadelle – aus dem gleichen Kratergestein gewachsen, mit violett leuchtenden Fenstern und Herz-Emblem
function m3FortKrater(sc,N,o,rnd){ const F=N[6], g=new THREE.Group(); g.position.set(F.x+1.2,F.y,F.z-3.4); sc.add(g);
  const rock=m3Mat(0xffffff,{m:{roughness:0.92}}), glowM=new THREE.MeshBasicMaterial({color:0xc58bff}), ice=m3Mat(0xfff6ee,{m:{roughness:0.3,emissive:0x2a1a30}});
  const add=(geo,x,y,z,ru,rv)=>{ const m=new THREE.Mesh(geo,rock); m.position.set(x,y,z); g.add(m); m3Surface(m,M3_COL.krater,ru,rv,0.07); return m; };
  add(m3Pillar(6.4,8,F.y+3.4,{rough:0.7,seed:3,bevel:0.7,seg:96}),-1.2,-(F.y+3.4)/2,3.4,45,F.y+5);
  add(m3WallArc(3.7,0.9,2.6,Math.PI*0.62,Math.PI*1.76,{rough:0.35,seed:5,seg:96}),0,1.3,0,23,3);
  const towers=[[0,-0.6,1.5,2.2,8.5],[-3.1,0.9,0.95,1.35,5.6],[3.1,0.9,0.95,1.35,6],[-2.2,-2.6,0.85,1.2,5],[2.3,-2.5,0.85,1.2,5.4]];
  towers.forEach(([x,z,rt,rb,h],i)=>{ add(m3Pillar(rt,rb,h,{rough:0.3,seed:i*11+2,bevel:0.25,seg:72}),x,h/2,z,2*Math.PI*rb,h);
    const cap=new THREE.Mesh(m3Pillar(0.12,rt*1.15,rt*2.6,{rough:0.25,seed:i*3+1,bevel:0.1,seg:72}),rock); cap.position.set(x,h+rt*1.25,z); g.add(cap); m3Surface(cap,M3_COL.krater,7,3,0.06);
    const rim2=new THREE.Mesh(new THREE.TorusGeometry(rt*1.12,0.12,12,72),rock); rim2.rotation.x=Math.PI/2; rim2.position.set(x,h,z); g.add(rim2); m3Surface(rim2,M3_COL.krater,6,1,0.04);
    const n=i?2:3; for(let k=0;k<n;k++){ const wd=m3Arch(rt*0.42,rt*0.9,glowM,0.06); const a=Math.PI/2; wd.position.set(x,h*0.32+k*h*0.2,z+rt*1.02+0.02); g.add(wd); } });
  const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(0.75,0),new THREE.MeshStandardMaterial({color:0xd7b6ff,emissive:0x8a3fe0,emissiveIntensity:0.9,flatShading:true,roughness:0.2}));
  crystal.scale.set(0.8,1.9,0.8); crystal.position.set(0,10.2,-0.6); g.add(crystal);
  const gate=m3Arch(1.5,2.2,new THREE.MeshBasicMaterial({color:0x5a2a9a}),0.1); gate.position.set(0,0,3.62); g.add(gate);
  const heart=m3Heart(0.42,ice,0.08); heart.position.set(0,2.85,3.7); g.add(heart);
  const glow=m3Glow("rgba(190,120,255,.45)",16); glow.position.set(0,6,0); g.add(glow); const pl=new THREE.PointLight(0xb57aff,1.2,18,1.5); pl.position.set(0,4,4); g.add(pl);
  m3Shadow(g); crystal.castShadow=false;
  o.anim.push(t=>{ crystal.rotation.y=t*0.6; crystal.position.y=10.2+Math.sin(t*1.5)*0.15; glowM.color.setHSL(0.76,0.85,0.66+0.08*Math.sin(t*3)); }); }

// Welt 2: Eispalast – runde Eistürme mit Kristallspitzen, Ringmauer aus Eis, gläserne Kuppelhalle
function m3FortEis(sc,N,o,rnd,floeM){ const F=N[6], g=new THREE.Group(); g.position.set(F.x+1,F.y,F.z-3.6); sc.add(g);
  const plat=new THREE.Mesh(m3Pillar(5.8,6.4,F.y+1.4,{rough:0.6,seed:9,bevel:0.45,seg:96}),floeM); plat.position.set(-1,-(F.y+1.4)/2,3.6); g.add(plat); m3Surface(plat,M3_COL.eis,40,4,0.05);
  const iceM=new THREE.MeshStandardMaterial({color:0xcff4ff,roughness:0.12,metalness:0.1,emissive:0x2c8ec0,emissiveIntensity:0.35,transparent:true,opacity:0.92});
  const cryM=new THREE.MeshStandardMaterial({color:0xbff6ff,roughness:0.05,emissive:0x45c8ff,emissiveIntensity:0.6,flatShading:true,transparent:true,opacity:0.9});
  const wall=new THREE.Mesh(m3WallArc(3.9,0.7,2.2,Math.PI*0.62,Math.PI*1.76,{seg:96}),iceM); wall.position.y=1.1; g.add(wall);
  const tw=[[-3.2,1.2,0.8,5.2],[3.2,1.2,0.8,5.6],[-2.4,-2.6,0.7,6.4],[2.5,-2.5,0.7,6.8]];
  tw.forEach(([x,z,r,h])=>{ const t=new THREE.Mesh(m3Pillar(r,r*1.1,h,{bevel:0.2,seg:64}),iceM); t.position.set(x,h/2,z); g.add(t);
    const sp=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),cryM); sp.scale.set(r*0.9,r*2.6,r*0.9); sp.position.set(x,h+r*2.2,z); g.add(sp); });
  const hall=new THREE.Mesh(new THREE.SphereGeometry(2.3,64,32,0,Math.PI*2,0,Math.PI/2),iceM); hall.position.set(0,0.2,-0.4); g.add(hall);
  const spires=[]; [[0,-0.4,9.5,1.1],[-0.9,0.3,6.2,0.6],[0.95,0.2,6.8,0.6],[0.2,-1.4,7.4,0.65]].forEach(([x,z,h,r])=>{ const c=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),cryM); c.scale.set(r,h/2,r); c.position.set(x,h/2+0.8,z); g.add(c); spires.push(c); });
  const gate=m3Arch(1.4,2.1,new THREE.MeshBasicMaterial({color:0x2f8fcc}),0.1); gate.position.set(0,0,3.95); g.add(gate);
  const pl=new THREE.PointLight(0x7fdcff,1.4,20,1.5); pl.position.set(0,5,2); g.add(pl); const glow=m3Glow("rgba(120,220,255,.5)",20); glow.position.set(0,6,0); g.add(glow);
  // gefrorene Wasserfälle über den Plattformrand
  for(let i=0;i<3;i++){ const a=-0.6+i*0.6, pts=[]; for(let k=0;k<7;k++){ const r=4.2+k*0.35; pts.push(new THREE.Vector3(Math.sin(a)*r-1*0,-k*(F.y+1.2)/6+0.2,Math.cos(a)*r+3.6*0)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,0.35,12),iceM)); }
  m3Shadow(g); plat.receiveShadow=true;
  o.anim.push(t=>{ cryM.emissiveIntensity=0.5+0.25*Math.sin(t*2); spires.forEach((s,i)=>s.rotation.y=t*0.2*(i%2?1:-1)); }); }

// Welt 3: Basaltfeste – Ringmauer und Bergfried aus Basaltsäulen, glühende Lavaadern, Lavagraben und -fälle
function m3FortGlut(sc,N,o,rnd,bas){ const F=N[6], g=new THREE.Group(); g.position.set(F.x+1,F.y,F.z-3.4); sc.add(g);
  const peak=new THREE.Mesh(m3Pillar(5.6,8.4,F.y+3.6,{rough:0.8,seed:4,bevel:0.6,seg:96}),m3Mat(0xffffff)); peak.position.set(-1,-(F.y+3.6)/2,3.4); g.add(peak); m3Surface(peak,M3_COL.glut,45,F.y+5,0.08);
  const glowM=new THREE.MeshBasicMaterial({color:0xff6a20});
  // Ringmauer aus Säulen, vorne offen für das Tor
  for(let i=0;i<30;i++){ const a=Math.PI*0.62+i/29*Math.PI*1.76, r=3.9, h=2.2+hash(i,3)*1.6+(i%5===0?1.6:0); const m=m3Hex(0.42,h,bas); m.position.set(Math.cos(a+Math.PI/2)*r*0+Math.sin(a)*r, h/2, Math.cos(a)*r); m.rotation.y=i; g.add(m); }
  // Bergfried: dichtes Säulenbündel, in der Mitte am höchsten
  for(let i=0;i<19;i++){ const ring=i===0?0:i<7?1:2, a=(i-(ring===1?1:7))/(ring===1?6:12)*Math.PI*2+ring*0.3, r=ring*0.78, h=[10,8,6.2][ring]-hash(i,5)*0.9;
    const m=m3Hex(0.45,h,bas); m.position.set(Math.cos(a)*r,h/2,-0.6+Math.sin(a)*r); m.rotation.y=i*0.5; g.add(m);
    if(ring<2&&hash(i,9)<0.7){ const c=m3Hex(0.2,h*0.5,glowM); c.position.set(Math.cos(a)*(r+0.33),h*0.45,-0.6+Math.sin(a)*(r+0.33)); g.add(c); } }
  const moat=new THREE.Mesh(new THREE.TorusGeometry(4.6,0.22,16,128,Math.PI*1.76),glowM); moat.rotation.x=Math.PI/2; moat.rotation.z=Math.PI*0.62-Math.PI/2; moat.position.y=0.05; g.add(moat);
  const gate=m3Arch(1.4,2.2,glowM,0.1); gate.position.set(0,0,4.15); g.add(gate);
  for(let i=0;i<5;i++){ const a=-1+i*0.5, pts=[]; for(let k=0;k<8;k++){ const r=5.2+k*0.42; pts.push(new THREE.Vector3(Math.sin(a)*r-1+1, -k*(F.y+3.4)/7+0.1, Math.cos(a)*r)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,0.18,10),glowM)); }
  const gl=m3Glow("rgba(255,110,40,.6)",18); gl.position.set(0,6,0); g.add(gl); const pl=new THREE.PointLight(0xff7a30,2.4,24,1.4); pl.position.set(0,7,4); g.add(pl);
  m3Shadow(g);
  const smokeM=sol3Glow("rgba(90,70,70,.55)"); smokeM.blending=THREE.NormalBlending; const puffs=[...Array(12)].map((_,i)=>{ const s=new THREE.Sprite(smokeM.clone()); s.userData.o=i/12; g.add(s); return s; });
  const n=260, eg=new THREE.BufferGeometry(), ea=new Float32Array(n*3); for(let i=0;i<n;i++){ ea[i*3]=rnd()*70-10; ea[i*3+1]=rnd()*14-1.5; ea[i*3+2]=rnd()*24-18; } eg.setAttribute("position",new THREE.BufferAttribute(ea,3));
  sc.add(new THREE.Points(eg,new THREE.PointsMaterial({color:0xffa040,size:0.13,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending})));
  o.anim.push((t,dt)=>{ glowM.color.setHSL(0.05,1,0.5+0.1*Math.sin(t*4)); puffs.forEach(s=>{ const f=(t*0.12+s.userData.o)%1; s.position.set(Math.sin(f*6+s.userData.o*9)*1.2,10.5+f*9,-0.6); s.scale.setScalar(1.5+f*5); s.material.opacity=0.55*(1-f); });
    for(let i=0;i<n;i++){ ea[i*3+1]+=dt*(0.6+(i%4)*0.3); if(ea[i*3+1]>14) ea[i*3+1]=-1.5; } eg.attributes.position.needsUpdate=true; }); }

// Welt 4: Asteroidenstation – ein riesiger Asteroid mit Hangar, Andockring, Solarflügeln, Antennen und Kuppel; darüber das Mutterschiff
function m3FortAst(sc,N,o,rnd){ const F=N[6], g=new THREE.Group(); g.position.set(F.x+1.5,F.y+1.2,F.z-5.2); sc.add(g);
  const rockA=m3Rock(4.2,rnd,0xffffff,5,{flat:0.7}); g.add(rockA); m3Surface(rockA,M3_COL.ast,26,13,0.07);
  const metal=m3Mat(0xc2bed4,{m:{roughness:0.3,metalness:0.7}}), darkM=m3Mat(0x3a3550,{m:{roughness:0.35,metalness:0.55}}), lightM=new THREE.MeshBasicMaterial({color:0xff4fd8});
  const hang=m3Arch(2.4,2.2,new THREE.MeshBasicMaterial({color:0xffc9f2}),0.2); hang.position.set(0,-1.6,3.35); g.add(hang);
  const frame=new THREE.Mesh(new THREE.TorusGeometry(1.35,0.16,16,64,Math.PI),metal); frame.position.set(0,-0.6,3.45); g.add(frame);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(6,0.32,24,160),metal); ring.rotation.x=Math.PI/2.25; g.add(ring);
  for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const pod=new THREE.Mesh(m3Pillar(0.5,0.5,1.1,{seg:32,bevel:0.15}),darkM); pod.position.set(Math.cos(a)*6,0,Math.sin(a)*6); pod.rotation.z=Math.PI/2; ring.add(pod); }
  const panelTex=(()=>{ const c=mk(128,64),q=c.getContext("2d"); q.fillStyle="#1b2e6e"; q.fillRect(0,0,128,64); q.strokeStyle="#6fa8ff"; q.lineWidth=2; for(let x=0;x<=128;x+=16){ q.beginPath(); q.moveTo(x,0); q.lineTo(x,64); q.stroke(); } for(let y=0;y<=64;y+=16){ q.beginPath(); q.moveTo(0,y); q.lineTo(128,y); q.stroke(); } return new THREE.CanvasTexture(c); })();
  const panelM=new THREE.MeshStandardMaterial({map:panelTex,roughness:0.25,metalness:0.6,emissive:0x0a1a4a});
  [-1,1].forEach(d=>{ const arm=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,3,16),metal); arm.rotation.z=Math.PI/2; arm.position.set(d*5.5,1.2,-1); g.add(arm);
    const pnl=m3Box(4,0.12,2.2,panelM,0.04); pnl.position.set(d*8.8,1.2,-1); g.add(pnl); });
  const masts=[]; [[-1.6,3.2,-0.8,3.2],[1.8,3,0.2,2.4],[0.4,3.6,-2,4]].forEach(([x,y,z,h])=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.1,h,12),metal); m.position.set(x,y+h/2,z); g.add(m);
    const l=new THREE.Mesh(new THREE.SphereGeometry(0.16,16,12),lightM.clone()); l.position.set(x,y+h+0.1,z); g.add(l); masts.push(l); });
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1.4,48,24,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x9ff0ff,emissive:0x3ab8d8,emissiveIntensity:0.7,transparent:true,opacity:0.8,roughness:0.05})); dome.position.set(1.2,2.9,1.1); g.add(dome);
  const ship=new THREE.Group(); ship.position.set(0,8.5,-1.5); g.add(ship);
  const hull=new THREE.Mesh(new THREE.SphereGeometry(3,96,48),darkM); hull.scale.set(1,0.28,1); ship.add(hull);
  const rimS=new THREE.Mesh(new THREE.TorusGeometry(2.95,0.12,12,96),metal); rimS.rotation.x=Math.PI/2; ship.add(rimS);
  const top=new THREE.Mesh(new THREE.SphereGeometry(1.05,48,24,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xffb3f0,emissive:0xd83ab8,emissiveIntensity:0.6,transparent:true,opacity:0.85,roughness:0.1})); top.position.y=0.55; ship.add(top);
  const lights=[]; for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, l=new THREE.Mesh(new THREE.SphereGeometry(0.13,12,8),lightM.clone()); l.position.set(Math.cos(a)*2.8,0.05,Math.sin(a)*2.8); ship.add(l); lights.push(l); }
  const beam=new THREE.Mesh(new THREE.ConeGeometry(1.6,5,48,1,true),new THREE.MeshBasicMaterial({color:0xff8fe8,transparent:true,opacity:0.12,blending:THREE.AdditiveBlending,depthWrite:false})); beam.position.y=-2.6; ship.add(beam);
  const gl=m3Glow("rgba(255,110,230,.45)",22); gl.position.y=2; g.add(gl); const pl=new THREE.PointLight(0xff7ae0,1.2,20,1.5); pl.position.set(0,0,5); g.add(pl);
  m3Shadow(g); beam.castShadow=false;
  o.anim.push((t,dt)=>{ ring.rotation.z=t*0.12; ship.rotation.y=t*0.3; ship.position.y=8.5+Math.sin(t*0.9)*0.25; lights.forEach((l,i)=>l.material.color.setHSL(0.85,1,((t*3+i/16*6)%1)<0.35?0.75:0.3));
    masts.forEach((l,i)=>l.material.color.setHSL(0.85,1,((t*1.3+i*0.33)%1)<0.2?0.8:0.25)); beam.material.opacity=0.1+0.05*Math.sin(t*3); g.rotation.y=Math.sin(t*0.2)*0.05; }); }

// --- Welten ---
const M3_WORLD=[
  { // Welt 1 · Plutos Krater
    sky:0x1a1238, fog:[0x2a1d4a,30,100], hemi:[0xc9b8ff,0x4a3326,0.62], sun:[0xffe6c8,1.15,[-18,26,22]], pad:0xffb27a,
    build(sc,N,o){ const rnd=m3Rnd(11);
      const craters=[...Array(26)].map(()=>[rnd()*130-30,rnd()*44-30,2+rnd()*5]);
      const hf=(x,z)=>{ let y=-2.2+m3Fbm(x*0.06,z*0.06)*2.2; for(const [cx2,cz,r] of craters){ const d=Math.hypot(x-cx2,z-cz)/r; if(d<1.4) y+=d<1?-(1-d*d)*r*0.3:(1.4-d)/0.4*Math.sin((d-1)/0.4*Math.PI)*r*0.12; } return y; };
      const ground=m3Terrain(170,80,280,hf,(x,z,y,c)=>M3_COL.krater(x+18,y,z-10,c),[170/M3_TILE,80/M3_TILE,0.07]);
      ground.position.set(18,0,-10); sc.add(ground);
      const hs=new THREE.Shape(), s=4.5; hs.moveTo(0,-s*0.9); hs.bezierCurveTo(-s*1.3,-s*0.1,-s*0.8,s*0.9,0,s*0.35); hs.bezierCurveTo(s*0.8,s*0.9,s*1.3,-s*0.1,0,-s*0.9);
      const heart=new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:0.15,bevelEnabled:true,bevelSize:0.25,bevelThickness:0.12,bevelSegments:5,curveSegments:40}),m3Mat(0xfff6ee,{m:{roughness:0.35,emissive:0x221a20}}));
      heart.rotation.x=-Math.PI/2; heart.position.set(17,hf(17-18,-9+10)+0.05,-9); heart.receiveShadow=true; sc.add(heart);
      const rockM=m3Mat(0xb08a72,{bump:[3,3,0.08]});
      N.forEach((p,k)=>{ if(k===6) return; const h=p.y+2.8, col=new THREE.Mesh(m3Pillar(1.3,1.75,h,{rough:0.35,seed:k*7}),rockM); col.position.set(p.x,p.y-h/2,p.z); m3Shadow(col); sc.add(col); m3Surface(col,M3_COL.krater,11,h+1.5,0.07);
        for(let j=0;j<3;j++){ const r=m3Rock(0.3+rnd()*0.3,rnd,0xffffff,3); r.position.set(p.x+(rnd()-0.5)*3,p.y-0.5-rnd()*1.4,p.z+(rnd()-0.5)*3); m3Shadow(r); sc.add(r); m3Surface(r,M3_COL.krater,3,2); } });
      for(let i=0;i<6;i++){ const seg=[]; for(let k=1;k<=4;k++){ const q=m3Seg(N,i,k/5), st=m3Pebble(0.48,rnd,0xffffff); st.position.copy(q); st.position.y-=0.18; m3Shadow(st); sc.add(st); m3Surface(st,M3_COL.krater,3,2); seg.push(st); } o.segs.push(seg); }
      m3FortKrater(sc,N,o,rnd);
      const sunS=m3Disc(["#fffbe6","#ffcf6a"],5); sunS.position.set(-60,45,-120); sc.add(sunS); { const gg=m3Glow("rgba(255,220,150,.5)",30); gg.position.set(-60,45,-121); sc.add(gg); }
      const ch=m3Disc(["#d9d6e0","#6d6a7a"],16); ch.position.set(70,38,-140); sc.add(ch);
    } },
  { // Welt 2 · Frostmonde
    sky:0x0b1a3a, fog:[0x15284a,30,100], hemi:[0xcfeaff,0x1d3a5c,0.55], sun:[0xe8f6ff,0.95,[15,28,20]], pad:0x8fe0ff,
    build(sc,N,o){ const rnd=m3Rnd(23);
      const sea=m3Terrain(180,90,220,(x,z)=>-0.75+m3Fbm(x*0.1,z*0.1)*0.3,(x,z,y,c)=>{ const v=m3Fbm(x*0.3+5,z*0.3); c.setRGB(0.32+v*0.22,0.5+v*0.15,0.72+v*0.1); },[180/M3_TILE,90/M3_TILE,0.04]);
      sea.material.roughness=0.3; sea.material.metalness=0.2; sea.position.set(18,0,-12); sc.add(sea);
      const crackM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.45});
      for(let i=0;i<40;i++){ let x=rnd()*120-30, z=rnd()*50-40; const pts=[]; for(let k=0;k<5;k++){ pts.push(new THREE.Vector3(x,-0.42,z)); x+=rnd()*4-2; z+=rnd()*4-2; } sc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),crackM)); }
      const floeM=m3Mat(0xeaf7ff,{bump:[3,3,0.05],m:{roughness:0.45}});
      N.forEach((p,k)=>{ if(k===6) return; const h=0.9+p.y, f=new THREE.Mesh(m3Pillar(1.7,1.4,h,{rough:0.45,seed:k*5,bevel:0.3}),floeM); f.position.set(p.x,p.y-h/2,p.z); m3Shadow(f); sc.add(f); m3Surface(f,M3_COL.eis,11,3,0.05); o.bob.push([f,rnd()*6]); });
      const bM=m3Mat(0xc8f0ff,{m:{roughness:0.2,transparent:true,opacity:0.88,emissive:0x1a4a66}});
      for(let i=0;i<6;i++){ const seg=[]; for(let k=0;k<6;k++){ const m=m3Tube(m3SubCurve(N,i,k/6,(k+1)/6,-0.12),0.2,bM,16); m3Shadow(m,true,false); sc.add(m); seg.push(m); } o.segs.push(seg); }
      const crM=m3Mat(0x9eeaff,{facet:true,m:{roughness:0.15,emissive:0x1c6a8a,transparent:true,opacity:0.9}});
      for(let i=0;i<34;i++){ const h=1+rnd()*4.5, c=new THREE.Mesh(new THREE.ConeGeometry(0.3+rnd()*0.5,h,6),crM); c.position.set(rnd()*100-20,-0.6+h/2,-5-rnd()*30); c.rotation.z=(rnd()-0.5)*0.4; m3Shadow(c); sc.add(c); }
      m3FortEis(sc,N,o,rnd,floeM);
      const n=500, sg=new THREE.BufferGeometry(), sa=new Float32Array(n*3); for(let i=0;i<n;i++){ sa[i*3]=rnd()*80-10; sa[i*3+1]=rnd()*20; sa[i*3+2]=rnd()*30-20; } sg.setAttribute("position",new THREE.BufferAttribute(sa,3));
      sc.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:0.12,transparent:true,opacity:0.85})));
      o.anim.push((t,dt)=>{ for(let i=0;i<n;i++){ sa[i*3+1]-=dt*(0.8+(i%5)*0.15); sa[i*3]+=Math.sin(t+i)*dt*0.3; if(sa[i*3+1]<-0.6) sa[i*3+1]=20; } sg.attributes.position.needsUpdate=true; });
      const nep=m3Disc(["#bfe6ff","#2f5fb0"],34); nep.position.set(60,40,-150); sc.add(nep);
    } },
  { // Welt 3 · Glutzone
    sky:0x1f0806, fog:[0x3a120a,28,95], hemi:[0xffc2a0,0x5a1d10,0.7], sun:[0xffc090,0.9,[-10,25,25]], pad:0xff9a4a,
    build(sc,N,o){ const rnd=m3Rnd(37);
      const c=mk(256,256), g2=c.getContext("2d"); g2.fillStyle="#e2481a"; g2.fillRect(0,0,256,256);
      for(let i=0;i<60;i++){ const x=rnd()*256,y=rnd()*256,r=10+rnd()*30, hot=rnd()<0.5; for(const dx of [-256,0,256]) for(const dy of [-256,0,256]){ const gg=g2.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r); gg.addColorStop(0,hot?"rgba(255,200,80,.7)":"rgba(110,15,0,.55)"); gg.addColorStop(1,"rgba(0,0,0,0)"); g2.fillStyle=gg; g2.fillRect(x+dx-r,y+dy-r,2*r,2*r); } }
      const lt=new THREE.CanvasTexture(c); lt.wrapS=lt.wrapT=THREE.RepeatWrapping; lt.repeat.set(6,3);
      const lava=new THREE.Mesh(new THREE.PlaneGeometry(200,100),new THREE.MeshBasicMaterial({map:lt})); lava.rotation.x=-Math.PI/2; lava.position.set(18,-1.6,-15); sc.add(lava);
      o.anim.push(t=>{ lt.offset.set(t*0.01,t*0.006); });
      // Vulkan: Fuß liegt klar unter der Lava, damit nichts flackert
      const vol=m3Terrain(90,70,200,(x,z)=>{ const d=Math.hypot(x,z); return Math.max(-3.5,15-d*0.62+m3Noise(x*0.12,z*0.12)*1.2+m3Noise(x*0.5,z*0.5)*0.25-(d<5?(5-d)*2.4:0)); },
        (x,z,y,cl)=>{ const v=clamp((y+1)/16,0,1), n=m3Noise(x*0.8,z*0.8)*0.05; cl.setRGB(0.2+v*0.14+n,0.11+v*0.06+n*0.5,0.1+n*0.5); },[90/M3_TILE,70/M3_TILE,0.08]);
      vol.position.set(44,0,-20); sc.add(vol);
      const crater=m3Glow("rgba(255,120,40,.8)",14); crater.position.set(44,15,-20); sc.add(crater);
      const bas=m3Mat(0x3a2c28,{bump:[1,2,0.06],m:{roughness:0.8}});
      N.forEach((p,k)=>{ if(k===6) return; const h=p.y+3.2; [[0,0,1.2],[1.15,0.6,0.6],[-1.05,0.7,0.55],[0.3,-1.15,0.6]].forEach(([dx,dz,r],j)=>{ const hh=h-(j?0.35+rnd()*0.8:0), m=m3Hex(r,hh,bas); m.position.set(p.x+dx,p.y-(h-hh)-hh/2,p.z+dz); m.rotation.y=rnd()*1; m3Shadow(m); sc.add(m); }); });
      for(let i=0;i<6;i++){ const seg=[]; for(let k=1;k<=3;k++){ const q=m3Seg(N,i,k/4), h=q.y+2.2, m=m3Hex(0.45,h,bas); m.position.set(q.x,q.y-0.18-h/2,q.z); m.rotation.y=k; m3Shadow(m); sc.add(m); seg.push(m); } o.segs.push(seg); }
      m3FortGlut(sc,N,o,rnd,bas);
      const rs=m3Disc(["#fff1c4","#ff5a1f"],40); rs.position.set(-50,30,-150); sc.add(rs); { const gg=m3Glow("rgba(255,120,50,.55)",90); gg.position.set(-50,30,-151); sc.add(gg); }
    } },
  { // Welt 4 · Asteroidengürtel
    sky:0x120827, fog:[0x1d0d3a,30,110], hemi:[0xe6c8ff,0x2a1550,0.6], sun:[0xffffff,1.1,[-20,25,30]], pad:0xd28bff,
    build(sc,N,o){ const rnd=m3Rnd(51);
      const neb=m3Disc(["rgba(220,120,255,.55)","rgba(80,30,160,.0)"],220); neb.position.set(20,10,-170); sc.add(neb);
      const neb2=m3Disc(["rgba(90,180,255,.4)","rgba(40,30,120,.0)"],160); neb2.position.set(-60,40,-160); sc.add(neb2);
      N.forEach((p,k)=>{ if(k===6) return; const r=m3Rock(1.7,rnd,0xffffff,5,{flat:0.62}); r.position.set(p.x,p.y-1.0,p.z); m3Shadow(r); sc.add(r); m3Surface(r,M3_COL.ast,11,5,0.07); o.bob.push([r,rnd()*6]); });
      const eM=new THREE.MeshBasicMaterial({color:0x7ff3ff,transparent:true,opacity:0.8,blending:THREE.AdditiveBlending});
      for(let i=0;i<6;i++){ const seg=[]; for(let k=0;k<6;k++){ const m=m3Tube(m3SubCurve(N,i,k/6,(k+1)/6,-0.1),0.07,eM,12); sc.add(m); seg.push(m); } o.segs.push(seg); }
      o.anim.push(t=>{ eM.opacity=0.6+0.3*Math.sin(t*5); });
      const far=[], shapes=[...Array(6)].map(()=>m3Rock(1,rnd,0xffffff,3).geometry), farM=[m3Mat(0x6d5f80,{bump:[1,1,0.04]}),m3Mat(0x8b7c70,{bump:[1,1,0.04]})]; for(let i=0;i<55;i++){ const r=new THREE.Mesh(shapes[i%6],farM[i%2]); r.scale.setScalar(0.4+rnd()*2.2); r.position.set(rnd()*130-35,rnd()*24-8,-8-rnd()*45); r.userData.s=(rnd()-0.5)*0.6; sc.add(r); far.push(r); }
      m3FortAst(sc,N,o,rnd);
      const end=m3Rock(1.9,rnd,0xffffff,5,{flat:0.55}); end.position.set(N[6].x,N[6].y-1.0,N[6].z); sc.add(end); m3Surface(end,M3_COL.ast,12,6); m3Shadow(end);
    } } ];

function m3Build(w){ ensure3D(); if(typeof M3A_BUILD!=="undefined"&&M3A_BUILD[w]&&!M3A.failed){ if(!M3A.ready){ m3aLoad(); return null; } return m3aBuild(w); }
  const C=M3_WORLD[w], sc=new THREE.Scene(); sc.background=new THREE.Color(C.sky); sc.fog=new THREE.Fog(C.fog[0],C.fog[1],C.fog[2]);
  sc.add(new THREE.HemisphereLight(C.hemi[0],C.hemi[1],C.hemi[2]));
  // Sonnenlicht mit weichen Schatten; die Schattenkamera wandert mit dem Blick
  const dl=new THREE.DirectionalLight(C.sun[0],C.sun[1]); dl.castShadow=true; dl.shadow.mapSize.set(1536,1536); const sc2=dl.shadow.camera; sc2.left=-16; sc2.right=16; sc2.top=14; sc2.bottom=-14; sc2.near=1; sc2.far=90; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  sc.add(dl); sc.add(dl.target);
  m3Stars(sc,900,0xe8e4ff);
  const N=m3Nodes(w), o={segs:[],anim:[],bob:[],pads:[]}; C.build(sc,N,o);
  N.forEach((p,k)=>{ if(k===6){ o.pads.push(null); return; } const ring=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.08,16,96),new THREE.MeshBasicMaterial({color:C.pad})); ring.rotation.x=Math.PI/2; ring.position.set(p.x,p.y+0.06,p.z);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(0.88,64),new THREE.MeshBasicMaterial({color:C.pad,transparent:true,opacity:0.35,depthWrite:false})); disc.rotation.x=-Math.PI/2; disc.position.set(p.x,p.y+0.05,p.z); sc.add(ring,disc); o.pads.push({ring,disc}); });
  const cam=new THREE.PerspectiveCamera(42,1,0.1,400);
  return M3.scenes[w]={sc,N,o,cam,C,dl}; }
function ensure3D(){ if(!S3.tried) sol3Init(); return S3.ok; }

function m3Active(){ return state==="map"&&!M3.broken&&ensure3D()&&!!M3.scenes[MAP.w]; }
function m3PlutoF(){ const tr=MAP.travel; return tr?tr.seg+clamp(tr.t,0,1):MAP.cur; }
function m3Render(dt){ if(M3.broken) return false; try{ return m3RenderInner(dt); }catch(e){ M3.broken=true; console.warn("3D-Karte aus:",e); if(S3.el) S3.el.style.display="none"; return false; } }
function m3RenderInner(dt){
  if(!ensure3D()) return false; const S=M3.scenes[MAP.w]||m3Build(MAP.w), t=MAP.t, W=WORLDS[MAP.w]; if(!S) return false;
  S3.r.outputEncoding=S.assets?THREE.sRGBEncoding:THREE.LinearEncoding; S3.r.toneMapping=S.assets?THREE.ACESFilmicToneMapping:THREE.NoToneMapping; S3.r.toneMappingExposure=0.85;
  const w=Math.round(SW/DPR), h=Math.round(SH/DPR); if(S3.w!==w||S3.h!==h||S3.dpr!==DPR){ S3.w=w; S3.h=h; S3.dpr=DPR; S3.r.setPixelRatio(DPR); S3.r.setSize(w,h,false); }
  S.cam.aspect=w/h; S.cam.updateProjectionMatrix();
  // Kamera folgt Pluto, außer man wischt gerade bzw. hat sich weggewischt
  if(!M3.drag){ if(MAP.travel||M3.follow) M3.camF+=(m3PlutoF()-M3.camF)*Math.min(1,dt*4); else M3.camF+=(M3.camTarget-M3.camF)*Math.min(1,dt*6); }
  const f=clamp(M3.camF,-0.4,6.6), foc=m3Along(S.N,clamp(f,0,6)); foc.x+=(f-clamp(f,0,6))*6.2;
  const portraitK=w<h?1.6:1, fk=clamp(f-4.6,0,1.6), dist=(14+fk*6)*portraitK; // zur Festung hin weiter weg und höher schauen
  S.cam.position.set(foc.x-1.5-fk*1.5, foc.y+3.6*portraitK+fk*1.5, foc.z+dist); S.cam.lookAt(foc.x+0.8+fk*1.4, foc.y-1.2+fk*1.9, foc.z-2-fk);
  { const L=S.C.sun[2], k=Math.hypot(...L)||1; S.dl.target.position.set(foc.x+2+fk*2,foc.y,foc.z-2); S.dl.position.set(foc.x+2+fk*2+L[0]/k*40,foc.y+L[1]/k*40,foc.z-2+L[2]/k*40); }
  // Wegstücke: sichtbar wenn freigeschaltet, neue bauen sich Stück für Stück auf
  S.o.segs.forEach((seg,i)=>{ const done=idDone(W.ids[i])&&idBuilt(W.ids[i+1]); let v=done?1:0; if(MAP.reveal&&MAP.reveal.seg===i) v=clamp(MAP.reveal.t,0,1);
    seg.forEach((m,k)=>{ const e=clamp(v*seg.length-k,0,1), s=Math.max(0.001,e<1?e*e*(3-2*e)*1.15-Math.max(0,e-0.8)*0.75:1); m.visible=e>0.01; if(m.userData.s) m.scale.set(m.userData.s[0]*s,m.userData.s[1]*s,m.userData.s[2]*s); else m.scale.setScalar(s); }); });
  if(S.assets) m3aPads(S,W,t); else S.o.pads.forEach((p,k)=>{ if(!p) return; const id=W.ids[k], un=slotOpen(MAP.w,k), dn=idDone(id), sel=k===MAP.sel;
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
    const label=fort?"Fortress":(built?id:"…"); const tw=cx.measureText(label).width+fs*0.9;
    cx.fillStyle="rgba(12,9,34,.72)"; rr(cx,s.x-tw/2,ly-fs*0.68,tw,fs*1.36,fs*0.5); cx.fill();
    cx.fillStyle=un?"#fff":"rgba(255,255,255,.55)"; cx.fillText(label,s.x,ly+fs*0.04);
    if(!un&&built){ const q=fs*0.55, lx=s.x-tw/2-q*1.1; cx.fillStyle="rgba(255,255,255,.85)"; rr(cx,lx-q*0.5,ly-q*0.2,q,q*0.8,q*0.15); cx.fill(); cx.strokeStyle="rgba(255,255,255,.85)"; cx.lineWidth=q*0.16; cx.beginPath(); cx.arc(lx,ly-q*0.22,q*0.32,Math.PI,0); cx.stroke(); }
    if(built){ const nS=lvStarCount(id), st=idStars(id); for(let q=0;q<nS;q++){ const sx=s.x+(q-(nS-1)/2)*fs*0.85, sy=ly+fs*1.15; starPath(cx,sx,sy,fs*0.34,fs*0.15); cx.fillStyle=st[q]?"#ff8fda":"rgba(255,255,255,.25)"; cx.fill(); } }
    if(!built){ cx.fillStyle="rgba(255,255,255,.6)"; cx.font=font(fs*0.7,700); cx.fillText("soon",s.x,ly+fs*1.15); }
    cx.restore(); });
  if(!worldOpen(MAP.w)) return; // in gesperrten Welten steht Pluto noch nicht
  // Pluto
  const tr=MAP.travel; let pos;
  if(tr){ const f=clamp(tr.t,0,1); pos=m3Seg(S.N,tr.seg,f); pos.y+=Math.sin(f*Math.PI)*1.4; } else pos=S.N[MAP.cur].clone(); // Jetpack-Flug von Level zu Level
  if(MAP.cur===6&&!tr) pos.add(new THREE.Vector3(0,0,1.2));
  const a=m3Project(pos), u=m3Scale(pos), k=u*1.05/TS, bob=tr?0:Math.sin(t*2)*u*0.03;
  cx.save(); cx.translate(a.x,a.y-bob); cx.scale(k,k); drawAstronaut(0,0,{face:tr?MAP.face:1,sqx:1,sqy:1,walk:0,air:!!tr,boost:tr?0.75+0.25*Math.sin(t*30):0,blink:((t*60)|0)%200<6}); cx.restore();
}
// Eingabe: Wischen schaut sich um, Tippen wählt
function mapDown(x,y,id){ if(!m3Active()&&!m2Active()){ mapTap(x,y); return; } M3.drag={id,x0:x,f0:M3.camF,moved:false}; }
function mapMove(x,y,id){ const d=M3.drag; if(!d||d.id!==id) return; if(Math.abs(x-d.x0)>10*DPR) d.moved=true; }
function mapUp(x,y,id){ const d=M3.drag; if(!d||d.id!==id) return; M3.drag=null; if(!d.moved){ mapTap(x,y); return; }
  if(Math.abs(x-d.x0)>SW*0.05){ if(MAP.travel) return; /* während des Flugs kein Wischen – nichts stapelt sich */ const base=MAP.cur, k=base+(x<d.x0?1:-1); if(k>=0&&k<=6&&slotOpen(MAP.w,k)&&M3.follow) mapSelect(k); else { // gesperrt: dann nur die Kamera weiterschwenken, um sich umzusehen
    if(M3.follow) M3.camTarget=M3.camF; M3.follow=false; M3.camTarget=clamp(M3.camTarget+(x<d.x0?1.6:-1.6),0,6); if(Math.abs(M3.camTarget-MAP.cur)<0.9) M3.follow=true; } } }
// Welten im Hintergrund vorbereiten (Aufbau + Shader), damit das Betreten nicht hängt
function m3Prebuild(){ if(M3.pre) return; M3.pre=true;
  const step=()=>{ if(M3.broken||!ensure3D()) return; if(state==="play"||state==="editor"){ setTimeout(step,800); return; }
    const want=state==="solar"?clamp(Math.round(SOL.target),0,3):MAP.w, order=[want,0,1,2,3].filter(w=>w>=0&&w<4&&!M3.scenes[w]&&!m2Has(w));
    if(!order.length) return; try{ const S=m3Build(order[0]); if(!S){ setTimeout(step,300); return; } S.cam.aspect=SW/SH; S.cam.position.set(0,5,14); S.cam.lookAt(0,0,0); S3.r.compile(S.sc,S.cam); }catch(e){ M3.broken=true; return; }
    setTimeout(step,180); };
  setTimeout(step,300); }
