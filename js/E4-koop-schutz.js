// ================================================================
//  ZU ZWEIT: WER NOCH STEHT, IST GESCHÜTZT
//  Allein warten die Gegner bis zur ersten Eingabe. Zu zweit läuft die Welt für beide sofort weiter; wer noch lädt, redet oder gerade erst
//  zurückgekommen ist, kann deshalb nicht getroffen werden, bis er sich zum ersten Mal bewegt. Danach kurz wie nach jeder Rückkehr.
// ================================================================
{ const a=loadCo; loadCo=function(){ const r=a.apply(this,arguments); P.cw=1; return r; }; const b=coBack; coBack=function(){ const r=b.apply(this,arguments); P.cw=1; return r; };
  const h=hurt; hurt=function(){ if(P.cw&&coOn()) return; return h.apply(this,arguments); };
  const s=step; step=function(){ if(P&&P.cw&&coOn()&&!P.dead){ const q=readInput(); if(q.left||q.right||q.jumpHeld||input.jumpEdge||input.fireEdge){ P.cw=0; P.inv=Math.max(P.inv,1); } } return s.apply(this,arguments); }; }
