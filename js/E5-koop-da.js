// ================================================================
//  ZU ZWEIT: IST DER ANDERE NOCH DA, UND WO?
//  Ein gesperrtes Handy schweigt, ohne dass die Leitung abreißt. Ohne das hier wartete man an Flagge, Tor und Rakete bis zu einer Minute auf ihn.
//  Nach sechs Sekunden ohne jede Bewegungsmeldung geht es allein weiter; kommt er zurück, holt seine Welt auf und beide zählen wieder.
// ================================================================
{ const p=mpPush; mpPush=function(r,s,abs){ if(abs) r.silM=r.sil=0; return p(r,s,abs); }; const q=mpSample; mpSample=function(r,pr,now){ r.sil=0; return q(r,pr,now); }; const g=coGot; coGot=function(peer,m){ const r=MP.remotes.get(peer); if(r) r.silM=r.sil=0; return g(peer,m); };
  const t=mpTick; mpTick=function(dt){ if(MP.room&&coRoom()&&(!MP.room.connected||MP.room.connected())) for(const r of MP.remotes.values()){ if(r.isBot) continue; const d=Math.min(dt||0,0.1); r.sil=(r.sil||0)+d; r.silM=MP.inGame&&CO.on&&(state!=="play"||CO.k>60)?(r.silM||0)+d:0; } return t(dt); }; }
/* wo jemand gerade ist: Aus Menüs holt ein Start jeden ab, aus einem eigenen Level oder dem Editor nicht */
const CO_MENUE=new Set(["map","title","hangar","modes","solar","party","ctrl","offl","daily"]), coFrei=s=>CO_MENUE.has(s);
{ const p=mpBuildPresence; mpBuildPresence=function(){ const q=p(); if(coRoom()) q.wo=MP.inGame?"co":state; return q; }; }
{ const p=coStart; coStart=function(w,k){ const r=coMate(), da=n=>{ CO.msg=[n,performance.now()]; }; if(r&&!MP.inGame&&!MAP.travel){ if(coAlone()){ da(`${coName()} is away`); return; } const o=r.pres.wo; if(o&&o!=="co"&&!coFrei(o)){ da(`${coName()} is still playing something else`); return; } } return p(w,k); }; }
