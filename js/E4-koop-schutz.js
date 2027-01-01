// ================================================================
//  ZU ZWEIT: WER NOCH STEHT, IST GESCHÜTZT
//  Allein warten die Gegner bis zur ersten Eingabe. Zu zweit läuft die Welt für beide sofort weiter; wer noch lädt, redet, gerade erst
//  zurückgekommen ist oder in der Pause steht (Anruf, Handy gesperrt), kann deshalb nicht getroffen werden, bis er sich bewegt. Danach kurz
//  wie nach jeder Rückkehr. Im Bosskampf gilt das nach der Rückkehr nur fünf Sekunden, sonst bliebe einer als Lockvogel stehen.
// ================================================================
{ const a=loadCo; loadCo=function(){ const r=a.apply(this,arguments); P.cw=1e9; return r; }; const b=coBack; coBack=function(){ const r=b.apply(this,arguments); P.cw=coBoss()||CO.bw?CO.k+300:1e9; return r; };
  const h=hurt; hurt=function(){ if(P.cw&&coOn()) return; return h.apply(this,arguments); };
  const s=step; step=function(){ if(P&&coOn()&&!P.dead){ if(paused){ if(P.ground) P.cw=1e9; } else if(P.cw){ const q=readInput(); if(q.left||q.right||q.jumpHeld||input.jumpEdge||input.fireEdge||CO.k>P.cw){ P.cw=0; P.inv=Math.max(P.inv,1); } } } return s.apply(this,arguments); }; }
