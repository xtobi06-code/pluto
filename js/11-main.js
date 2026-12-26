// ---------- Hauptschleife --------------------------------------
let last=performance.now(), acc=0;
let frameBad=false;
function frame(now){ requestAnimationFrame(frame); if(frameBad){ /* nach einem Fehler mit sauberer Zeichenfläche weiter, statt stehen zu bleiben */ for(let i=0;i<40;i++) cx.restore(); cx.setTransform(1,0,0,1,0,0); cx.globalAlpha=1; } frameBad=true; frameIn(now); frameBad=false; }
function frameIn(now){
  const rawMs=now-last, dt=Math.min(0.1,rawMs/1000); last=now;
  if(perfOn){ perf.frames.push(rawMs); if(perf.frames.length>240) perf.frames.shift(); }
  if(rawMs>25&&state==="play"&&!paused){ DIAG.long++; if(now-DIAG.tAt<rawMs+40) DIAG.longT++; if(now-DIAG.jAt<rawMs+40) DIAG.longJ++; else if(now-DIAG.tAt<rawMs+40) DIAG.longM++; }
  const portrait=innerHeight>innerWidth; if(portrait&&state==="play"&&!paused){ paused=true; pointers.clear(); updateMoveFromPointers(); }
  mpTick(dt);
  if(state==="play"||state==="complete"||state==="over"){
    if(state==="play"&&(!paused||MP.inGame)&&!portrait&&mpCanStep()){ acc+=dt; while(acc>=TICK){ step(); acc-=TICK; } banner=Math.max(0,banner-dt); }
    else acc=0;
    /* Beben klingt nur hier ab, nach echter Zeit und in jedem Bild. Früher hing es am Rechenschritt: Stand das Spiel (Rundenende, Wiedereinstieg, Tor-Szene), wackelte das Bild weiter */
    if(state==="play") trauma=Math.max(0,trauma-dt*(paused||!mpCanStep()?4:1.6));
    drawWorld(state==="play"&&(!paused||MP.inGame)&&mpCanStep()?acc/TICK:1);
    if(state==="play"){ drawHUD(); if(paused) drawPause(); drawIrisIn(dt); }
    else if(state==="over") drawOver(dt);
    else drawComplete();
  } else if(state==="editor") drawEditor(dt);
  else if(state==="map") drawMap(dt);
  else if(state==="solar") drawSolar(dt);
  else if(state==="party") drawParty(dt);
  else if(state==="modes") drawModes(dt);
  else if(state==="hangar") drawHangar(dt);
  else if(state==="edlist"){ titleT+=dt; drawMenuBG(titleT); }
  else drawTitle(dt);
  if(state!=="solar"&&state!=="map") sol3Hide();
}
addEventListener("resize",resize); resize(); requestAnimationFrame(frame);
// iOS meldet Größenänderungen (Drehen, Web-App-Start, Leisten) oft zu früh oder gar nicht – daher zusätzlich beobachten und regelmäßig prüfen
try{ new ResizeObserver(()=>resize()).observe(cv); }catch(e){}
addEventListener("orientationchange",()=>{ setTimeout(resize,250); setTimeout(resize,800); });
if(window.visualViewport) visualViewport.addEventListener("resize",resize);
setInterval(resize,500);
// Testhilfe
window.__pluto={MP,get P(){return P;},get L(){return L;},get state(){return state;},get ED(){return ED;},loadLevel,step,input,keys};
