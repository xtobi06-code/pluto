"use strict";
// ================================================================
//  EIGENE BESTZEIT und STAND DER FREUNDE. Die Bestzeit allein, je Level und je Fassung des Levels (rv), braucht nur der Geist (98-geist.js).
//  Der Stand der Freunde (Tagesaufgaben) kommt vom Server; ohne Netz gilt der zuletzt geladene. Eine Rangliste gibt es bewusst nicht: Koop zählt dort nicht.
// ================================================================
const RBS={l:[],at:0,u:"",busy:0,err:0}, RB_KEY="pluto_board";
try{ const q=JSON.parse(localStorage.getItem(RB_KEY)||"null"); if(q&&Array.isArray(q.l)){ RBS.l=rbClean(q.l); RBS.at=+q.at||0; RBS.u=String(q.u||""); } }catch(e){}
function rbClean(l){ return l.slice(0,60).map(q=>{ const u=frName(String(q&&q.u||"")); if(!u) return null; const t={}; for(const id in q.t||{}){ const v=q.t[id]; if(LV_BY_ID[id]!==undefined&&Array.isArray(v)&&v[0]>=3&&v[0]<36e3) t[id]=[+v[0],String(v[1])]; } return {u,sk:frSkin(q.sk),t,s:q.s|0,d:q.d|0,q:q.q&&typeof q.q==="object"?q.q:{},g:q.g&&typeof q.g==="object"?q.g:{}}; }).filter(Boolean); }
/* Kennung der Levelfassung */ const RB_H=new Map(); function rbVer(id){ const l=LEVELS[LV_BY_ID[id]]; if(!l) return ""; const c=RB_H.get(id); if(c&&c[0]===l.d) return c[1]; let h=2166136261; const s=l.w+"x"+l.h+l.d; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } const v=(h>>>0).toString(36); RB_H.set(id,[l.d,v]); return v; }
const rbMine=id=>{ const s=save.levels[id]; return s&&s.rt&&s.rv===rbVer(id)?s.rt:null; };
const rbFriends=()=>ACC&&RBS.u===ACC.user?RBS.l:[];
async function rbLoad(force){ if(!ACC||!accAvailable()||RBS.busy||!force&&Date.now()-RBS.at<60000&&RBS.u===ACC.user) return; RBS.busy=1; const u=ACC.user, r=await accReq("board",{user:u,token:ACC.token}); RBS.busy=0; if(!ACC||ACC.user!==u) return; if(r&&r.ok&&Array.isArray(r.l)){ RBS.l=rbClean(r.l); RBS.at=Date.now(); RBS.u=u; RBS.err=0; try{ localStorage.setItem(RB_KEY,JSON.stringify({l:r.l.slice(0,60),at:RBS.at,u})); }catch(e){} } else RBS.err=1; }
/* Zeit merken: nur echte Level, nur allein */
{ const p=startWin; startWin=function(r){ p(r); if(!bzReal()||coOn()) return; const id=LEVELS[lvlIdx].id, s=save.levels[id], t=Math.round(L.endT*100)/100, v=rbVer(id); if(!s||t<3) return; if(s.rv!==v||!s.rt||t<s.rt){ s.rt=t; s.rv=v; persist(); } }; }
const rbT=t=>{ if(t==null) return "–"; const m=Math.floor(t/60), s=t-m*60; return `${m}:${s.toFixed(2).padStart(5,"0")}`; };

function rbAgo(t){ const m=Math.round((Date.now()-t)/6e4); return m<2?"just now":m<60?m+" minutes ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" days ago"; }
setInterval(()=>{ if(!document.hidden&&ACC&&Date.now()-RBS.at>240000&&["title","solar","map"].includes(state)) rbLoad(); },30000);
