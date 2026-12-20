// Lädt Leveldaten und Spielcode. Die Code-Dateien werden aneinandergehängt und als EIN Skript ausgeführt
// (so verhalten sie sich exakt wie die frühere Einzeldatei – Reihenfolge und gemeinsame Variablen bleiben gleich).
(async()=>{
  const V="?v="+(document.querySelector('meta[name="pluto-version"]')||{}).content;
  const get=(f,t)=>fetch(f+V,{cache:"no-cache"}).then(r=>{ if(!r.ok) throw new Error(f+": "+r.status); return t?r.text():r.json(); });
  try{
    const [w1,w2,w3,w4,arenas]=await Promise.all(["levels/welt1.json","levels/welt2.json","levels/welt3.json","levels/welt4.json","levels/arenen.json"].map(f=>get(f)));
    window.PLUTO_DATA={levels:[...w1,...w2,...w3,...w4],arenas};
    const FILES=["js/vendor/three.min.js", "js/01-core.js", "js/02-audio.js", "js/03-grafik.js", "js/04-eingabe.js", "js/05-spiel.js", "js/06-zeichnen.js", "js/07-menues.js", "js/08-editor.js", "js/09-dialoge.js", "js/10-mehrspieler.js", "js/12-sonnensystem.js", "js/13-weltkarte3d.js", "js/14-weltkarte-modelle.js", "js/15-weltkarte2d.js", "js/16-bosse.js", "js/17-skins.js", "js/18-mechaniken.js", "js/11-main.js"];
    const code=(await Promise.all(FILES.map(f=>get(f,true)))).map((c,i)=>"// ===== "+FILES[i]+" =====\n"+c).join("\n");
    const s=document.createElement("script"); s.textContent=code+"\n//# sourceURL=pluto-game.js"; document.body.append(s);
  }catch(e){ document.body.insertAdjacentHTML("beforeend",'<p style="color:#fff;font:16px system-ui;padding:20px">Pluto konnte nicht geladen werden: '+String(e.message||e).replace(/[<>&]/g,"")+'</p>'); }
})();
