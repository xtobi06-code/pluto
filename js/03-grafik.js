// ---------- Sprites (vorgerendert pro Skalierung) ---------------
const SPR={};
// Safari zeichnet Canvas→Canvas langsam (Quelle wird pro Aufruf synchronisiert); fertige Grafiken daher als ImageBitmap (feste GPU-Textur)
const HAS_BMP=typeof createImageBitmap==="function";
function toBmp(obj,key){ const src=obj[key]; if(!HAS_BMP||!(src instanceof HTMLCanvasElement)||!src.width||!src.height) return; createImageBitmap(src).then(b=>{ if(obj[key]===src) obj[key]=b; else if(b.close) b.close(); }).catch(()=>{}); }
function buildSprites(){ buildGround(); buildObjects(); }

// ---------- Hintergrund (Parallax) ------------------------------
const THEMES={
  krater:{name:"Crater",sky:["#07071c","#1b1145","#3a1f62"],h1:["#4b2f7a","#2a1a4e","#7b5bb0"],h2:["#3a2560","#1c1238","#6a4c98"],neb:["rgba(255,90,200,.10)","rgba(90,140,255,.12)","rgba(160,90,255,.10)"],
    hills:"round",back:"earth",gBody:["#a3836f","#86665a"],gCrust:["#f2d6a8","#c99a6a"],gEdge:"rgba(255,226,170,.9)"},
  eis:{name:"Ice",sky:["#01060f","#0a2140","#2a6a8f"],h1:["#3b7cab","#173a5a","#bfe8ff"],h2:["#27597f","#0c2238","#8cc6e8"],neb:["rgba(80,255,200,.13)","rgba(120,160,255,.12)","rgba(90,220,255,.10)"],
    hills:"peaks",back:"comet",gBody:["#7d9fc0","#5f80a3"],gCrust:["#ffffff","#a9dcff"],gEdge:"rgba(220,245,255,.95)",aurora:true,snow:true},
  nebel:{name:"Nebula",sky:["#0a0418","#2a0f3d","#62215f"],h1:["#3a1f55","#1a0d2c","#c07ad8"],h2:["#2a1440","#12081e","#9a58c0"],neb:["rgba(255,80,200,.17)","rgba(120,90,255,.15)","rgba(255,150,120,.11)"],
    hills:"round",back:"asteroids",gBody:["#706583","#544a69"],gCrust:["#f8dcff","#c995e6"],gEdge:"rgba(255,235,255,.95)"},
  hoehle:{name:"Cave",sky:["#030204","#110b12","#21161e"],h1:["#2a1f24","#120c10","#5a4048"],h2:["#3a2a2a","#160f10","#8a6a5a"],neb:["rgba(120,220,255,.06)","rgba(255,160,90,.05)","rgba(160,120,255,.05)"],
    hills:"cave",back:"none",gBody:["#8a6e60","#6a5248"],gCrust:["#c8b6a6","#9a8274"],gEdge:"rgba(230,215,200,.9)"},
  festung:{name:"Fortress",sky:["#04050a","#11141f","#232838"],h1:["#2a2f40","#141722","#5a6380"],h2:["#1d2130","#0b0d14","#3d4560"],neb:["rgba(255,60,80,.07)","rgba(90,120,255,.06)","rgba(255,200,80,.04)"],
    hills:"blocks",back:"none",gBody:["#6b7286","#4d5366"],gCrust:["#d0d7ea","#8d97b3"],gEdge:"rgba(255,206,84,.95)"},
  glut:{name:"Ember",sky:["#0c0204","#3d0c12","#8a2a1a"],h1:["#5e1f1c","#2a0a0a","#ff7a3d"],h2:["#3e1412","#1a0606","#c2412d"],neb:["rgba(255,140,60,.14)","rgba(255,70,90,.10)","rgba(255,200,90,.08)"],
    hills:"volcano",back:"magma",gBody:["#5a3a36","#43292a"],gCrust:["#ffb15c","#d9452b"],gEdge:"rgba(255,225,150,.95)",embers:true},
  /* eigene Festungs-Optik je Welt */
  sonnenburg:{name:"Sun Castle",fort:true,sky:["#140804","#4a1c0c","#b0522a"],h1:["#6a3a22","#3a1c10","#e0a060"],h2:["#4a2818","#24100a","#c07840"],neb:["rgba(255,180,80,.14)","rgba(255,120,60,.10)","rgba(255,220,120,.08)"],
    hills:"blocks",back:"sun",gBody:["#c8925a","#9a6a3a"],gCrust:["#f4d49a","#d8a868"],gEdge:"rgba(255,230,170,.95)",blk:["#f0c88a","#b8844a","#6a3e1a"]},
  eispalast:{name:"Ice Palace",fort:true,sky:["#020812","#0c2848","#3a7aa8"],h1:["#3a6a98","#183858","#cfeeff"],h2:["#2a5078","#0c2034","#9ad0f0"],neb:["rgba(120,255,230,.12)","rgba(140,180,255,.12)","rgba(200,240,255,.08)"],
    hills:"blocks",back:"comet",gBody:["#8aaed0","#6a8eb0"],gCrust:["#ffffff","#bfe8ff"],gEdge:"rgba(230,248,255,.95)",aurora:true,snow:true,blk:["#e4f6ff","#8cc4ea","#3a6e9a"]},
  vulkanfeste:{name:"Magma Forge",fort:true,sky:["#0a0204","#2a0808","#6a1a10"],h1:["#3a1612","#1a0606","#c84a2a"],h2:["#2a0e0c","#120404","#8a2a1a"],neb:["rgba(255,120,50,.16)","rgba(255,60,60,.10)","rgba(255,180,80,.08)"],
    hills:"volcano",back:"magma",gBody:["#4a2e2a","#341e1c"],gCrust:["#ff9a4a","#c8381e"],gEdge:"rgba(255,200,120,.95)",embers:true,blk:["#5a3e38","#2e1a18","#ff6a2a"]},
  sternenstation:{name:"Star Station",fort:true,sky:["#04030c","#140c2a","#2c1a50"],h1:["#2a2048","#120c24","#8a6ad8"],h2:["#1e1638","#0a0618","#5a46a0"],neb:["rgba(255,90,220,.12)","rgba(90,200,255,.12)","rgba(160,120,255,.10)"],
    hills:"blocks",back:"asteroids",gBody:["#5a5478","#3e3a58"],gCrust:["#d8d0ff","#9a8ad8"],gEdge:"rgba(150,230,255,.95)",blk:["#b8b0e0","#6a60a0","#2a2050"]},
};
const BG={theme:null};
function ensureBG(t){ t=THEMES[t]?t:"krater"; if(BG.theme!==t){ const ob=(THEMES[BG.theme]||{}).blk, nb=THEMES[t].blk; BG.theme=t; const old=bgAll(); buildBackground(); buildGround(); if(ob!==nb) buildObjects(); const cur=bgAll(); bmpAll(); bgFree(old,cur); } }
/* große Hintergrundbilder sofort freigeben statt auf den Aufräumer zu warten: iPhones haben wenig Grafikspeicher und ruckeln sonst */
const BG_K=["sky","neb","s1","s2","h0","h1","h2"];
/* alles, was gerade an Bildern in Gebrauch ist: Kulisse, Himmelskörper, Boden und Blöcke */
function bgAll(){ return [...BG_K.map(k=>BG[k]),BG.body&&BG.body.c,...Object.values(SPR).flat()]; }
function bgFree(old,cur){ const drop=v=>{ if(!v||bgAll().includes(v)) return; if(v.close) v.close(); else if(v instanceof HTMLCanvasElement) v.width=v.height=0; }; setTimeout(()=>old.forEach(drop),700); setTimeout(()=>cur.forEach(drop),2600); }
