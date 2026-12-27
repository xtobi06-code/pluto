// ---------- Spielerkonto: Spielstand in der Cloud (Cloudflare-Worker, wie der Mehrspieler) ----------
const ACC_KEY="pluto_acc_v1", ACC_URL=MP_SERVER.replace(/^ws/,"http");
let ACC=null; try{ const a=JSON.parse(localStorage.getItem(ACC_KEY)); if(a&&a.user&&a.token) ACC=a; }catch(e){}
const ACC_ERR={taken:"That username is already taken.",bad_user:"Username: 3–20 letters, digits, _ or -.",bad_pass:"Password needs at least 6 characters.",wrong_pass:"Wrong password.",no_user:"No account with that name.",
  locked:"Too many attempts – try again in 15 minutes.",bad_token:"Session expired – please log in again.",net:"No connection to the server."};
function accAvailable(){ return /github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname); }
async function accReq(op,body){ try{ const r=await fetch(ACC_URL+"/acc/"+op,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}); const j=await r.json().catch(()=>({err:"net"})); return j; }catch(e){ return {err:"net"}; } }
function accStore(){ try{ if(ACC) localStorage.setItem(ACC_KEY,JSON.stringify(ACC)); else localStorage.removeItem(ACC_KEY); }catch(e){} }
function accApply(s){ if(!s||typeof s!=="object"||!s.levels) return; save=s; try{ localStorage.setItem(SAVE_KEY,JSON.stringify(save)); }catch(e){} }
let accTimer=0, accBusy=false, accLast=0;
async function accSync(){ if(!ACC||accBusy||!accAvailable()) return; accBusy=true; const sent=JSON.stringify(save), r=await accReq("sync",{user:ACC.user,token:ACC.token,save}); accBusy=false;
  if(r.ok){ if(JSON.stringify(save)===sent) accApply(r.save); else { clearTimeout(accTimer); accTimer=setTimeout(accSync,1500); } accLast=Date.now(); } else if(r.err==="bad_token"||r.err==="no_user"){ ACC=null; accStore(); } return r; }
{ const prevPersist=persist; persist=function(){ prevPersist(); if(ACC){ clearTimeout(accTimer); accTimer=setTimeout(accSync,2500); } }; }
setTimeout(()=>{ if(ACC) accSync(); },1200);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&ACC&&Date.now()-accLast>30000) accSync(); });
function accSection(){ const wrap=el("div",{});
  if(!accAvailable()){ wrap.append(el("p",{class:"muted",textContent:"Accounts work at xtobi06-code.github.io/pluto."})); return wrap; }
  if(ACC){ const st=el("p",{textContent:"Logged in as "+ACC.user}); wrap.append(st, el("div",{class:"bar"},
      el("button",{textContent:"Sync now",on:{click:async()=>{ st.textContent="Syncing …"; const r=await accSync(); st.textContent=r&&r.ok?"Logged in as "+ACC.user+" · synced ✓":(ACC_ERR[r&&r.err]||"Sync failed"); }}}),
      el("button",{class:"ghost",textContent:"Log out",on:{click:async()=>{ const a=ACC; ACC=null; accStore(); accReq("logout",{user:a.user,token:a.token}); showSettings(); }}}),
      el("button",{class:"ghost",textContent:"Delete account",on:{click:()=>showAccDelete()}}))); }
  else wrap.append(el("p",{textContent:"Log in to keep your progress safe and play on several devices."}), el("div",{class:"bar"},
      el("button",{class:"pri",textContent:"Log in",on:{click:()=>showAccForm("login")}}), el("button",{textContent:"Create account",on:{click:()=>showAccForm("register")}})));
  return wrap; }
function showAccDelete(){ const box=openUI(el("h2",{textContent:"Delete account"}));
  const p=el("input",{type:"password",maxLength:100,placeholder:"Password",autocomplete:"current-password"});
  const msg=el("p",{class:"muted",textContent:"The account \u201c"+ACC.user+"\u201d and its cloud save are deleted for good. Your progress on this device stays."});
  const go=async()=>{ if(!ACC) return; msg.textContent="…"; const r=await accReq("delete",{user:ACC.user,token:ACC.token,pass:p.value});
    if(!r.ok){ msg.textContent=ACC_ERR[r.err]||"Something went wrong."; return; } ACC=null; accStore(); showSettings(); };
  p.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
  box.append(msg,p,el("div",{class:"bar end"},el("button",{class:"ghost",textContent:"Back",on:{click:()=>showSettings()}}),el("button",{class:"warn",textContent:"Delete for good",on:{click:go}}))); setTimeout(()=>p.focus(),50); }
function showAccForm(mode){ const reg=mode==="register"; const box=openUI(el("h2",{textContent:reg?"Create account":"Log in"}));
  const u=el("input",{maxLength:20,placeholder:"Username",autocomplete:"username",autocapitalize:"off",spellcheck:false}), p=el("input",{type:"password",maxLength:100,placeholder:"Password",autocomplete:reg?"new-password":"current-password"});
  const msg=el("p",{class:"muted",textContent:reg?"Your current progress is taken over into the account.":"Your progress on this device is merged with the account."});
  const go=async()=>{ msg.textContent="…"; const r=await accReq(reg?"register":"login",{user:u.value.trim(),pass:p.value,save});
    if(!r.ok){ msg.textContent=ACC_ERR[r.err]||"Something went wrong."; return; }
    ACC={user:r.user,token:r.token}; accStore(); accApply(r.save); accLast=Date.now();
    if(typeof MP!=="undefined"&&(!MP.name||/^Player/.test(MP.name))){ MP.name=mpSafeName(r.user); mpSavePrefs(); } showSettings(); };
  p.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
  box.append(u,p,msg,el("div",{class:"bar end"},el("button",{class:"ghost",textContent:"Back",on:{click:()=>showSettings()}}),el("button",{class:"pri",textContent:reg?"Create":"Log in",on:{click:go}}))); setTimeout(()=>u.focus(),50); }
