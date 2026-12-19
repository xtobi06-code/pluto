// ---------- Weltkarten aus echten 3D-Modellen ----------------------
// Modelle: KayKit Space Base, Kenney Space Kit, Quaternius Ultimate Space Kit (alle CC0, siehe assets/LIZENZEN.md).
// Alle stecken in einem Paket (assets/pluto-pack.glb). Jede Welt färbt die Gelände-Farben des Atlas passend um.
const M3A={ready:false,loading:false,failed:false,nodes:{},atlas:null,mats:{},env:null};
function m3aLoad(){ if(M3A.loading||typeof THREE==="undefined"||!THREE.GLTFLoader) return; M3A.loading=true;
  const L=new THREE.GLTFLoader();
  const done=g=>{ g.scene.children.slice().forEach(n=>{ M3A.nodes[n.name]=n; });
    g.scene.traverse(o=>{ if(o.isMesh){ const m=o.material; if(m.map&&m.map.image&&m.map.image.width===1024) M3A.atlas=m.map.image; } }); M3A.ready=true; };
  const fail=()=>{ M3A.failed=true; };
  try{ if(window.PLUTO_PACK_B64){ const s=atob(window.PLUTO_PACK_B64), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); L.parse(u.buffer,"",done,fail); }
    else L.load("assets/pluto-pack.glb?v="+((document.querySelector('meta[name="pluto-version"]')||{}).content||""),done,undefined,fail); }catch(e){ fail(); } }
const lin=hex=>new THREE.Color(hex).convertSRGBToLinear();

// Farben je Welt: Gelände oben/unten, Leuchtfarbe
const M3A_PAL=[
  {top:"#e9c4ae",bot:"#7a4c42",acc:"#b47cff",sky:"#140d2c",fog:"#2c1f48",ground:"#c49a86",rock:"#a9806f"},
  {top:"#eef8ff",bot:"#6f9fc8",acc:"#5fe0ff",sky:"#0b1a3a",fog:"#1f3560",ground:"#dcecf8",rock:"#a9c9e4"},
  {top:"#5a4642",bot:"#1f1514",acc:"#ff6a20",sky:"#1f0806",fog:"#40160c",ground:"#3a2b28",rock:"#4a3934"},
  {top:"#c9bfd9",bot:"#5d5174",acc:"#ff5fd8",sky:"#120827",fog:"#24123f",ground:"#8f84a6",rock:"#9a8fb0"}];
function m3aAtlasMats(w){ if(M3A.mats[w]) return M3A.mats[w]; const P=M3A_PAL[w], A=M3A.atlas;
  const c=mk(1024,1024), g=c.getContext("2d"); g.drawImage(A,0,0);
  const grad=(x,y,a,b)=>{ const gr=g.createLinearGradient(0,y,0,y+256); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle=gr; g.fillRect(x,y,128,256); };
  grad(896,0,P.top,P.bot); grad(896,256,P.acc,P.acc);
  const e=mk(1024,1024), eg=e.getContext("2d"); eg.fillStyle="#000"; eg.fillRect(0,0,1024,1024); eg.fillStyle="#fff"; eg.fillRect(896,256,128,256);
  const mkT=cv=>{ const t=new THREE.CanvasTexture(cv); t.flipY=false; t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; };
  const map=mkT(c), emi=mkT(e);
  return M3A.mats[w]={map,emi,cache:new Map()}; }
// Kopie eines Modells mit Weltfarben; tint färbt Modelle ohne Atlas (Kenney/Quaternius) ein
function m3aGet(name,w,o={}){ const src=M3A.nodes[name]; if(!src) return new THREE.Group(); const g=new THREE.Group(), c=src.clone(true); c.position.set(0,0,0); g.add(c);
  const M=m3aAtlasMats(w);
  c.traverse(n=>{ if(!n.isMesh) return; n.castShadow=o.cast!==false; n.receiveShadow=true; const m=n.material;
    const key=m.uuid+"|"+(o.tint||"")+"|"+(o.glow||""); let nm=M.cache.get(key);
    if(!nm){ nm=m.clone(); if(m.map&&m.map.image===M3A.atlas){ nm.map=M.map; nm.emissiveMap=M.emi; nm.emissive=lin(M3A_PAL[w].acc); nm.emissiveIntensity=o.glow??0.9; }
      else if(o.tint){ nm.color=lin(o.tint); if(nm.map) nm.map=null; }
      nm.envMapIntensity=0.45; if(o.rough!=null) nm.roughness=o.rough; M.cache.set(key,nm); }
    n.material=nm; });
  return g; }
function m3aPlace(sc,name,w,x,y,z,s=1,ry=0,o){ const m=m3aGet(name,w,o); m.position.set(x,y,z); if(Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s); m.rotation.y=ry; sc.add(m); return m; }
function m3aEnv(){ if(M3A.env) return M3A.env; const pm=new THREE.PMREMGenerator(S3.r); M3A.env=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture; pm.dispose(); return M3A.env; }
function m3aGround(w,W,D,y,amp,seed){ const P=M3A_PAL[w], g=new THREE.PlaneGeometry(W,D,Math.round(W/1.5),Math.round(D/1.5)); g.rotateX(-Math.PI/2);
  const p=g.attributes.position, col=new Float32Array(p.count*3), a=lin(P.ground), b=lin(P.bot), c=new THREE.Color();
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i), n=m3Fbm(x*0.05+seed,z*0.05); p.setY(i,(n-0.5)*amp); c.copy(a).lerp(b,clamp(0.12+(0.5-n)*0.5,0,0.45)); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95,envMapIntensity:0.35})); m.position.y=y; m.receiveShadow=true; return m; }

// Station: Geländeblock bis zum Boden, oben ein Landefeld als Level-Feld
function m3aStation(sc,w,p,groundY,k,rnd){ const h=p.y-groundY, s=1.25;
  const t=m3aPlace(sc,"terrain_tall",w,p.x,groundY+h/2-0.02,p.z,[s,h/2,s],(k%4)*Math.PI/2);
  const skirt=m3aPlace(sc,"terrain_low_curved",w,p.x+1.6*s*(k%2?1:-1)*0.75,groundY+0.5,p.z+0.9,[0.9,0.5,0.9],k);
  const pad=m3aPlace(sc,"landingpad_small",w,p.x,p.y-0.02,p.z,1.05,k*0.4,{glow:1.2});
  for(let j=0;j<2;j++) m3aPlace(sc,rnd()<0.5?"rock_A":"rock_B",w,p.x+(rnd()-0.5)*4,groundY,p.z+(rnd()<0.5?-1:1)*(1.6+rnd()),0.5+rnd()*0.4,rnd()*6);
  return pad; }
// Weg aus schwebenden Geländeplatten
function m3aPath(sc,w,N,o,n=4){ for(let i=0;i<6;i++){ const seg=[]; for(let k=1;k<=n;k++){ const q=m3Seg(N,i,k/(n+1)), m=m3aGet("terrain_low",w); m.position.set(q.x,q.y-0.12,q.z); m.scale.set(0.38,0.22,0.38); m.rotation.y=k*0.7+i; m.userData.s=[0.38,0.22,0.38]; sc.add(m); seg.push(m); } o.segs.push(seg); } }

const M3A_BUILD=[
  // Welt 1 · Plutos Krater: helle Kraterebene, Forschungsstation am Start, feindliche Basis als Festung
  (sc,N,o,w,rnd)=>{ const G=-1.6;
    { const gr=m3aGround(w,520,360,G,1.2,3); gr.position.x=20; gr.position.z=-60; sc.add(gr); }
    // Krater und Felsen ringsum (nicht auf dem Weg)
    const free=(x,z)=>!(z>-4.5&&z<4.5&&x>-4&&x<42);
    for(let i=0;i<22;i++){ let x=rnd()*120-35, z=rnd()*70-55; if(!free(x,z)) z-=14; m3aPlace(sc,rnd()<0.4?"craterLarge":"crater",w,x,G-0.05,z,5+rnd()*5,rnd()*6,{tint:rnd()<0.5?M3A_PAL[w].ground:M3A_PAL[w].rock,cast:false}); }
    for(let i=0;i<26;i++){ let x=rnd()*110-30, z=rnd()*60-50; if(!free(x,z)) z-=12; const nm=["rocks_A","rocks_B","rock_A","rock_B"][i%4]; m3aPlace(sc,nm,w,x,G,z,1+rnd()*1.6,rnd()*6); }
    for(let i=0;i<6;i++) m3aPlace(sc,"Rock_Large_"+(1+i%3),w,-20+i*14+rnd()*6,G-0.3,-26-rnd()*16,0.6+rnd()*0.5,rnd()*6,{tint:M3A_PAL[w].rock});
    // Herz-Eisebene (Tombaugh Regio)
    const hs=new THREE.Shape(), s=5; hs.moveTo(0,-s*0.9); hs.bezierCurveTo(-s*1.3,-s*0.1,-s*0.8,s*0.9,0,s*0.35); hs.bezierCurveTo(s*0.8,s*0.9,s*1.3,-s*0.1,0,-s*0.9);
    const heart=new THREE.Mesh(new THREE.ShapeGeometry(hs,48),new THREE.MeshStandardMaterial({color:lin("#fff7f1"),roughness:0.3,envMapIntensity:1})); heart.rotation.x=-Math.PI/2; heart.position.set(16,G+0.62,-11); heart.receiveShadow=true; sc.add(heart);
    // Stationen
    N.forEach((p,k)=>{ if(k===6){ o.pads.push(null); return; } o.pads.push(m3aStation(sc,w,p,G,k,rnd)); });
    m3aPath(sc,w,N,o);
    // eigene Forschungsstation am Start
    m3aPlace(sc,"GeodesicDome",w,-7.5,G,-5,0.42,0.6); m3aPlace(sc,"solarpanel",w,-4.2,G,-6.5,1.1,0.4); m3aPlace(sc,"windturbine_tall",w,-9.5,G,-7,1.3,0.2); m3aPlace(sc,"lights",w,-2.6,G,-2.6,1);
    // Festung: feindliche Basis auf einem großen Tafelberg
    const F=N[6], fx=F.x+2.6, fz=F.z-5.2, top=F.y+0.4, hgt=top-G, s2=1.6;
    for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const corner=a&&b, nm=corner?"terrain_tall_curved":"terrain_tall"; const ry=corner?(a>0?(b>0?0:Math.PI/2):(b>0?-Math.PI/2:Math.PI)):0; m3aPlace(sc,nm,w,fx+a*2*s2,G+hgt/2,fz+b*2*s2,[s2,hgt/2,s2],ry); }
    m3aPlace(sc,"terrain_slope",w,F.x,G+(F.y-G)/2-0.05,F.z+0.4,[1.25,(F.y-G)/2,1.25],Math.PI);
    m3aPlace(sc,"terrain_tall",w,F.x,G+(F.y-G)/2,F.z-1.4,[1.25,(F.y-G)/2,1.25]);
    const B=(n,x,z,sc2=1.5,ry=0,y=0)=>m3aPlace(sc,n,w,fx+x,top+y,fz+z,sc2,ry,{glow:1.6});
    B("basemodule_E",0,-0.4,1.9); B("dome",0,-0.4,1.6,0,1.9);
    B("basemodule_garage",0,3.1,1.5,0); B("basemodule_B",-3.2,0.6,1.45,Math.PI/2); B("basemodule_D",3.2,0.6,1.45,-Math.PI/2);
    B("structure_tall",-3.3,-3.3,1.7); B("structure_tall",3.3,-3.3,1.7); B("lights",-3.3,-3.3,1.3,0,3.4); B("lights",3.3,-3.3,1.3,0,3.4);
    B("drill_structure",-3.6,3.4,1.2); B("lights",3.8,3.6,1.4);
    B("landingpad_large",0,-4.3,1.3); B("dropship",0,-4.3,1.3,0.4,0.62);
    m3aPlace(sc,"turret_double",w,fx-1.9,top,fz+4.4,1.9,Math.PI,{tint:"#7c6a9c"}); m3aPlace(sc,"turret_double",w,fx+1.9,top,fz+4.4,1.9,Math.PI,{tint:"#7c6a9c"});
    m3aPlace(sc,"satelliteDish_large",w,fx+3.7,top,fz-1.4,2.6,-0.6,{tint:"#d9d3e6"});
    for(const [x,z] of [[-2.4,4.6],[2.4,4.6]]){ const pl=new THREE.PointLight(0xb47cff,1.2,9,1.8); pl.position.set(fx+x,top+1.5,fz+z); sc.add(pl); }
    const glow=m3Glow("rgba(180,120,255,.3)",22); glow.position.set(fx,top+4,fz); sc.add(glow);
    // Himmel: Charon und ein ferner Ringplanet
    const rp=m3aPlace(sc,"Planet_9",w,-60,46,-190,7,0.2); rp.traverse(n=>{ if(n.isMesh){ n.castShadow=false; n.material=n.material.clone(); n.material.fog=false; } });
    o.anim.push(t=>{ rp.rotation.y=t*0.03; });
  } ];

function m3aBuild(w){ const P=M3A_PAL[w], sc=new THREE.Scene(), rnd=m3Rnd(17+w*13);
  sc.background=lin(P.sky); sc.fog=new THREE.Fog(lin(P.fog),34,120); sc.environment=m3aEnv();
  sc.add(new THREE.HemisphereLight(0xdcd4ff,lin(P.bot),0.3));
  const dl=new THREE.DirectionalLight(0xfff0e0,1.6); dl.castShadow=true; dl.shadow.mapSize.set(2048,2048); const c=dl.shadow.camera; c.left=-18; c.right=18; c.top=16; c.bottom=-16; c.near=1; c.far=100; dl.shadow.bias=-0.0004; dl.shadow.normalBias=0.04; sc.add(dl); sc.add(dl.target);
  m3Stars(sc,900,0xe8e4ff);
  const N=m3Nodes(w), o={segs:[],anim:[],bob:[],pads:[]}; M3A_BUILD[w](sc,N,o,w,rnd);
  const C={sun:[0,0,[-18,26,22]],pad:0xffffff};
  const cam=new THREE.PerspectiveCamera(40,1,0.1,400);
  return M3.scenes[w]={sc,N,o,cam,C,dl,assets:true}; }
// Pads einfärben: gesperrt grau, offen Weltfarbe, geschafft gold
function m3aPads(S,W,t){ const P=M3A_PAL[MAP.w]; S.o.pads.forEach((p,k)=>{ if(!p) return; const id=W.ids[k], un=slotOpen(MAP.w,k), dn=idDone(id), sel=k===MAP.sel;
    const col=!un?"#5a5870":dn?"#ffd45a":P.acc, inten=!un?0.15:(sel?1.3+0.5*Math.sin(t*4):0.9);
    p.traverse(n=>{ if(n.isMesh&&n.material.emissiveMap){ if(!n.userData.own){ n.material=n.material.clone(); n.userData.own=true; } n.material.emissive.copy(lin(col)); n.material.emissiveIntensity=inten; } }); }); }
