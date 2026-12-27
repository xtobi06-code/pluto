// Lädt Leveldaten und Spielcode. Die Code-Dateien werden aneinandergehängt und als EIN Skript ausgeführt
// (so verhalten sie sich exakt wie die frühere Einzeldatei – Reihenfolge und gemeinsame Variablen bleiben gleich).
(async()=>{
  const V="?v="+(document.querySelector('meta[name="pluto-version"]')||{}).content;
  const get=(f,t)=>fetch(f+V,{cache:"no-cache"}).then(r=>{ if(!r.ok) throw new Error(f+": "+r.status); return t?r.text():r.json(); });
  try{
    const NW=14; const all=await Promise.all([...Array.from({length:NW},(_,i)=>"levels/welt"+(i+1)+".json")].map(f=>get(f)));
    window.PLUTO_DATA={levels:all.slice(0,NW).flat()};
    const FILES=["js/01-core.js", "js/02-audio.js", "js/03-grafik.js", "js/04-eingabe.js", "js/05-spiel.js", "js/06-zeichnen.js", "js/07-menues.js", "js/08-editor.js", "js/09-dialoge.js", "js/10-mehrspieler.js", "js/12-sonnensystem.js", "js/13-weltkarte.js", "js/15-weltkarte2d.js", "js/16-bosse.js", "js/17-skins.js", "js/18-mechaniken.js", "js/19-welt5.js", "js/20-welt6.js", "js/21-welt7.js", "js/22-welt8.js", "js/24-konto.js", "js/25-blaster.js", "js/26-hangar.js", "js/27-kosmetik.js", "js/28-skins-neu.js", "js/29-grafik-neu.js", "js/30-skins-shop.js","js/31-welten-neu.js","js/32-karten-neu.js","js/33-sonnensystem-neu.js","js/34-bosse-neu.js","js/37-editor-dev.js","js/38-festung.js","js/39-weltall.js","js/40-klang.js","js/41-tore.js","js/42-toene.js","js/43-daecher.js","js/44-probe.js","js/45-system2.js","js/46-welt9.js","js/47-welt10.js","js/48-welt11.js","js/49-welt12.js","js/50-ausruestung2.js","js/51-party.js","js/52-party-spiele.js","js/53-party-brett.js","js/54-party-netz.js","js/55-party-bots.js","js/56-party-mehr.js","js/57-party-einer.js","js/58-party-freunde.js","js/59-party-ruhe.js","js/60-freunde.js", "js/61-party-mensch.js","js/63-welt13.js","js/64-welt14.js","js/65-skins3.js", "js/66-ausruestung3.js","js/62-sternkarte.js","js/70-modi.js","js/71-labor.js","js/72-schau.js","js/73-jagd.js","js/74-auswahl.js","js/76-aufnahmen.js","js/75-vorschau.js","js/77-einstieg.js", "js/78-leitung.js", "js/79-bereit.js", "js/80-version.js", "js/81-koop.js","js/11-main.js"];
    const code=(await Promise.all(FILES.map(f=>get(f,true)))).map((c,i)=>"// ===== "+FILES[i]+" =====\n"+c).join("\n");
    const s=document.createElement("script"); s.textContent=code+"\n//# sourceURL=pluto-game.js"; document.body.append(s);
  }catch(e){ document.body.insertAdjacentHTML("beforeend",'<p style="color:#fff;font:16px system-ui;padding:20px">Pluto could not be loaded: '+String(e.message||e).replace(/[<>&]/g,"")+'</p>'); }
})();
