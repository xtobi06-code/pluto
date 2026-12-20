// ---------- Weltkarten aus echten 3D-Modellen ----------------------
// Modelle: KayKit Space Base, Kenney Space Kit, Quaternius Ultimate Space Kit (alle CC0, siehe assets/LIZENZEN.md).
// Alle stecken in einem Paket (assets/pluto-pack.glb). Jede Welt färbt die Gelände-Farben des Atlas passend um.
const M3A={ready:false,loading:false,failed:false,nodes:{},atlas:null,mats:{},env:null};
function m3aLoad(){ if(M3A.loading||typeof THREE==="undefined"||!THREE.GLTFLoader) return; M3A.loading=true;
  const L=new THREE.GLTFLoader();
  const done=g=>{ g.scene.children.slice().forEach(n=>{ M3A.nodes[n.name]=n; });
    M3A.tex={}; const ident=img=>{ if(img.width===512) return "colormap"; if(img.width!==1024) return "x"+img.width; const c=mk(4,4), q=c.getContext("2d"); q.drawImage(img,40,40,8,8,0,0,4,4); const d=q.getImageData(1,1,1,1).data; return d[1]>d[0]+30&&d[1]>d[2]?"forest_texture":"spacebits_texture"; };
    g.scene.traverse(o=>{ if(o.isMesh){ const m=o.material; if(m.map&&m.map.image){ const nm=ident(m.map.image); m.map.name=nm; M3A.tex[nm]=m.map.image; if(nm==="spacebits_texture") M3A.atlas=m.map.image; } } }); M3A.ready=true; };
  const fail=()=>{ M3A.failed=true; };
  try{ if(window.PLUTO_PACK_B64){ const s=atob(window.PLUTO_PACK_B64), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); L.parse(u.buffer,"",done,fail); }
    else L.load("assets/pluto-pack.glb?v="+((document.querySelector('meta[name="pluto-version"]')||{}).content||""),done,undefined,fail); }catch(e){ fail(); } }
const lin=hex=>new THREE.Color(hex).convertSRGBToLinear();

// Farben je Welt: Gelände oben/unten, Leuchtfarbe
const M3A_PAL=[
  {top:"#e9c4ae",bot:"#7a4c42",acc:"#b47cff",sky:"#140d2c",fog:"#2c1f48",ground:"#cfa590",rock:"#a9806f", hill:["#f3e2da","#d9b8ab"], cliff:["#c9927c","#6f4038"], wall:["#f1dcd3","#b98f86"], roof:["#9a6be0","#4e2a8f"], wood:["#9a6a58","#5a3328"]},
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
function m3aColorize(img,w,rects){ const c=mk(img.width,img.height), g=c.getContext("2d"); g.drawImage(img,0,0);
  for(const [x,y,ww,hh,cols] of rects){ const d=g.getImageData(x,y,ww,hh), a=d.data; let lo=1,hi=0; for(let i=0;i<a.length;i+=4){ const L=(a[i]*0.3+a[i+1]*0.59+a[i+2]*0.11)/255; lo=Math.min(lo,L); hi=Math.max(hi,L); }
    const A=new THREE.Color(cols[1]), Bc=new THREE.Color(cols[0]); for(let i=0;i<a.length;i+=4){ const L=(a[i]*0.3+a[i+1]*0.59+a[i+2]*0.11)/255, t=hi>lo?(L-lo)/(hi-lo):1; a[i]=(A.r+(Bc.r-A.r)*t)*255; a[i+1]=(A.g+(Bc.g-A.g)*t)*255; a[i+2]=(A.b+(Bc.b-A.b)*t)*255; }
    g.putImageData(d,x,y); }
  const t=new THREE.CanvasTexture(c); t.flipY=false; t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; }
function m3aTexFor(name,w){ const P=M3A_PAL[w], key=name+"|"+w; M3A.tx=M3A.tx||{}; if(M3A.tx[key]) return M3A.tx[key]; const img=M3A.tex[name]; if(!img||!P.hill) return null;
  if(name==="forest_texture") return M3A.tx[key]=m3aColorize(img,w,[[0,0,128,256,P.hill],[0,512,128,256,P.cliff]]);
  if(name==="colormap") return M3A.tx[key]=m3aColorize(img,w,[[384,384,32,128,P.wall],[416,384,32,128,P.wall],[480,384,32,128,P.wall],[448,384,32,128,P.wall],[288,256,32,128,P.roof],[288,384,32,128,P.wood]]);
  return null; }
// Kopie eines Modells mit Weltfarben; tint färbt Modelle ohne Atlas (Kenney/Quaternius) ein
function m3aGet(name,w,o={}){ const src=M3A.nodes[name]; if(!src) return new THREE.Group(); const g=new THREE.Group(), c=src.clone(true); c.position.set(0,0,0); g.add(c);
  const M=m3aAtlasMats(w);
  c.traverse(n=>{ if(!n.isMesh) return; n.castShadow=o.cast!==false; n.receiveShadow=true; const m=n.material;
    const key=m.uuid+"|"+(o.tint||"")+"|"+(o.glow||""); let nm=M.cache.get(key);
    if(!nm){ nm=m.clone(); const rt=m.map?m3aTexFor(m.map.name,w):null; if(rt){ nm.map=rt; if(o.tint) nm.color=lin(o.tint); } else if(m.map&&m.map.image===M3A.atlas){ nm.map=M.map; nm.emissiveMap=M.emi; nm.emissive=lin(M3A_PAL[w].acc); nm.emissiveIntensity=o.glow??0.9; }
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

const M3A_BUILD=[]; // Welt 1 ist jetzt eine 2D-Karte (js/15-weltkarte2d.js)

function m3aBuild(w){ const P=M3A_PAL[w], sc=new THREE.Scene(), rnd=m3Rnd(17+w*13);
  sc.background=lin(P.sky); sc.fog=new THREE.Fog(lin(P.fog),34,120); sc.environment=m3aEnv();
  sc.add(new THREE.HemisphereLight(0xdcd4ff,lin(P.bot),0.3));
  const dl=new THREE.DirectionalLight(0xfff0e0,1.6); dl.castShadow=true; dl.shadow.mapSize.set(2048,2048); const c=dl.shadow.camera; c.left=-18; c.right=18; c.top=16; c.bottom=-16; c.near=1; c.far=100; dl.shadow.bias=-0.0004; dl.shadow.normalBias=0.04; sc.add(dl); sc.add(dl.target);
  m3Stars(sc,900,0xe8e4ff);
  const N=m3Nodes(w), o={segs:[],anim:[],bob:[],pads:[]}; M3A_BUILD[w](sc,N,o,w,rnd);
  const C={sun:[0,0,[-18,26,22]],pad:0xffffff};
  const cam=new THREE.PerspectiveCamera(40,1,0.1,400);
  return M3.scenes[w]={sc,N,o,cam,C,dl,assets:true}; }
function m3aMarker(sc,w,p){ const g=new THREE.Group(); g.position.set(p.x+0.75,p.y,p.z-0.35); sc.add(g);
  const f=m3aGet("flag-pennant",w); f.scale.setScalar(0.9); g.add(f);
  const disc=new THREE.Mesh(new THREE.RingGeometry(0.55,0.72,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,depthWrite:false})); disc.rotation.x=-Math.PI/2; disc.position.set(-0.75,0.03,0.35); g.add(disc);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,14,32,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); beam.position.set(-0.75,7,0.35); g.add(beam);
  const halo=m3Glow("rgba(255,255,255,.55)",3.2); halo.position.set(-0.75,0.4,0.35); g.add(halo);
  g.userData={disc,beam,halo,flag:f}; return g; }
// Markierungen einfärben: gesperrt grau, offen Weltfarbe, geschafft gold; Funkfeuer am aktuellen Level
function m3aPads(S,W,t){ const P=M3A_PAL[MAP.w], here=MAP.travel?-1:MAP.cur; S.o.pads.forEach((p,k)=>{ if(!p) return; const id=W.ids[k], un=slotOpen(MAP.w,k), dn=idDone(id), u=p.userData;
    const col=new THREE.Color(!un?"#6a6880":dn?"#ffd45a":P.acc); u.disc.material.color.copy(col); u.disc.material.opacity=un?0.55:0.25; u.flag.visible=un;
    const on=k===here&&worldOpen(MAP.w); u.beam.visible=on; u.halo.visible=on; if(on){ u.beam.material.color.copy(col); u.beam.material.opacity=0.13+0.05*Math.sin(t*3); u.halo.material.color.copy(col); u.halo.scale.setScalar(2.8+0.4*Math.sin(t*3)); } }); }
