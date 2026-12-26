// Kamera der Weltkarte und Wischen: ziehen schaut sich um, tippen wählt
const M3={camF:0, drag:null};
function m3PlutoF(){ const tr=MAP.travel; return tr?tr.seg+clamp(tr.t,0,1):MAP.cur; }
function mapDown(x,y,id){ if(!m2Active()){ mapTap(x,y); return; } M3.drag={id,x0:x,f0:M3.camF,moved:false}; }
function mapMove(x,y,id){ const d=M3.drag; if(!d||d.id!==id) return; if(Math.abs(x-d.x0)>10*DPR) d.moved=true; }
function mapUp(x,y,id){ const d=M3.drag; if(!d||d.id!==id) return; M3.drag=null; if(!d.moved){ mapTap(x,y); return; }
  if(Math.abs(x-d.x0)>SW*0.05){ if(MAP.travel) return; /* während des Flugs kein Wischen – nichts stapelt sich */ const base=MAP.cur, k=base+(x<d.x0?1:-1); if(k>=0&&k<=6&&slotOpen(MAP.w,k)&&M3.follow) mapSelect(k); else { // gesperrt: dann nur die Kamera weiterschwenken, um sich umzusehen
    if(M3.follow) M3.camTarget=M3.camF; M3.follow=false; M3.camTarget=clamp(M3.camTarget+(x<d.x0?1.6:-1.6),0,6); if(Math.abs(M3.camTarget-MAP.cur)<0.9) M3.follow=true; } } }
