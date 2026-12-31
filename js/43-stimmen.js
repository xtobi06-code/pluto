// ================================================================
//  STIMMEN: Brüllen, Knurren und schwere Schritte, Abtastwert für Abtastwert gerechnet (keine Aufnahmen). Einmal gerechnet, dann nur noch abgespielt.
//  Eine Stimme besteht aus Stimmbändern (ungleichmäßige Stöße, jeder zweite schwächer: das gibt das Raue), Atem und einem Maul, das sich öffnet und schließt (wandernde Resonanzen).
// ================================================================
const STM_SR=32000;
/* Verlauf: [[Zeit 0–1, Wert], …] weich verbunden */
const stmV=(k,u)=>{ let i=0; while(i<k.length-2&&u>k[i+1][0]) i++; const a=k[i], b=k[i+1], v=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0]))); return a[1]+(b[1]-a[1])*v*v*(3-2*v); };
const stmZ=s=>()=>{ s=(s*1664525+1013904223)>>>0; return s/2147483648-1; };
function stmNorm(o){ let m=0; for(const v of o) m=Math.max(m,Math.abs(v)); for(let i=0;i<o.length;i++) o[i]*=0.9/m; return o; }
/* d Dauer · f Tonhöhe · laut Hüllkurve · rau 0–1 · halb Schwächung jedes zweiten Stoßes · roll [Hz, Tiefe] Rollen in der Kehle · hauch Atem · maul Öffnung 0–1 · g Größe (größer = tiefer) · zerr Übersteuerung */
function stmRuf({d=1.2,f=[[0,80],[1,60]],laut=[[0,0],[0.1,1],[1,0]],rau=0.5,halb=0.4,roll=[27,0.4],hauch=0.3,maul=[[0,0],[0.3,1],[1,0]],g=1,zerr=2.2,lp=3400,seed=7}){
  const N=Math.floor(d*STM_SR), o=new Float32Array(N), z=stmZ(seed), R=[0,1,2,3].map(()=>[0,0]); let ph=0, nr=0, A=1, J=1, rp=0, ra=1, l1=0, l2=0, zi=0, h1=0, y1=0;
  for(let i=0;i<N;i++){ const u=i/N; zi+=(z()-zi)*0.0009; const f0=stmV(f,u)*J*(1+zi*2.2*rau); ph+=f0/STM_SR; if(ph>=1){ ph-=1; nr++; A=(nr&1?1-halb:1)*(1+z()*0.45*rau); J=1+z()*0.09*rau; }
    rp+=roll[0]*(1+zi*3)/STM_SR; if(rp>=1){ rp-=1; ra=0.7+0.3*Math.abs(z()); } const rl=1-roll[1]*ra*(0.5+0.5*Math.cos(rp*6.283)); /* Stoß der Stimmbänder: schnell zu, langsam auf */ const st=(ph<0.62?Math.pow(Math.sin(ph/0.62*Math.PI),1.5)*(0.35+ph):-0.42*Math.exp(-(ph-0.62)*16))*A, w=z(), x=(st*1.15+w*hauch*(0.3+0.7*(ph<0.5?1:0.4)))*rl, m=stmV(maul,u);
    const F=[(260+430*m)/g,(720+520*m)/g,(1750+500*m)/g,(2900+300*m)/g], B=[90,140,260,420], V=[1,0.8,0.42,0.2]; let y=0; const dx=x-h1*0.86; h1=x; for(let q=0;q<4;q++){ const r=Math.exp(-Math.PI*B[q]/g/STM_SR), c=2*r*Math.cos(6.2832*F[q]/STM_SR), s=R[q], v=dx*(1-r)*2+c*s[0]-r*r*s[1]; s[1]=s[0]; s[0]=v; y+=v*V[q]*(q&1?-1:1); }
    y=Math.tanh(y*zerr*3.2)*stmV(laut,u); const k=1-Math.exp(-6.2832*lp/STM_SR); l1+=(y-l1)*k; l2+=(l1-l2)*k; const hp=l2-y1; y1+=hp*0.012; o[i]=hp; }
  return stmNorm(o); }
/* schwerer Schritt: dumpfer Schlag, Knacks vom Boden, nachrieselnde Erde */
function stmTritt({d=0.34,f=[150,52],knack=0.5,erde=0.5,zitter=0,ferse=0,lp=1500,seed=3}){ const N=Math.floor(d*STM_SR), o=new Float32Array(N), z=stmZ(seed); let p=0, q=0, a=0, b=0, e1=0;
  for(let i=0;i<N;i++){ const t=i/STM_SR, h=t-ferse, sch=(t,s)=>t<0?0:Math.min(1,t/0.004)*Math.exp(-t*s); p+=(f[1]+(f[0]-f[1])*Math.exp(-t*26))/STM_SR; q+=(230+260*Math.exp(-t*60))/STM_SR; const w=z(); a+=(w-a)*0.16; b+=(a-b)*0.16; e1+=(w-e1)*0.07;
    let y=Math.sin(p*6.283)*sch(t,13)*1.1+Math.sin(q*6.283)*sch(t,46)*0.75+b*sch(t,55)*3.4*knack+e1*sch(t-0.02,15)*1.8*erde*(1-zitter*(0.5+0.5*Math.sin(t*190))); if(ferse) y+=(Math.sin(h*760)*0.35+b*1.6)*sch(h,60)*0.7; o[i]=Math.tanh(y*1.5)*Math.min(1,(d-t)/0.05); }
  let l=0; const k=1-Math.exp(-6.2832*lp/STM_SR); for(let i=0;i<N;i++){ l+=(o[i]-l)*k; o[i]=o[i]*0.25+l*0.75; } return stmNorm(o); }
const STM={}, STM_D={
 rexBruell:()=>stmRuf({d:1.35,f:[[0,70],[0.16,138],[0.45,124],[1,58]],laut:[[0,0],[0.07,0.7],[0.2,1],[0.6,0.85],[1,0]],rau:0.6,halb:0.45,roll:[31,0.45],hauch:0.42,maul:[[0,0.05],[0.22,1],[0.6,0.85],[1,0.05]],g:1.12,zerr:2.6}),
 rexKnurr:()=>stmRuf({d:0.75,f:[[0,52],[0.4,62],[1,46]],laut:[[0,0],[0.18,1],[0.65,0.8],[1,0]],rau:0.5,halb:0.55,roll:[23,0.75],hauch:0.3,maul:[[0,0.1],[0.5,0.35],[1,0.1]],g:1.15,zerr:2.4,lp:2400,seed:21}),
 rexTritt:()=>stmTritt({}) };
/* spielt eine Stimme; rechnet sie beim ersten Mal aus */
function stm(n,{vol=0.2,rate=1,delay=0}={}){ if(!AC||muted) return; let b=STM[n]; if(!b){ const a=STM_D[n](); b=STM[n]=AC.createBuffer(1,a.length,STM_SR); b.getChannelData(0).set(a); } sndAt=performance.now(); const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.playbackRate.value=rate; g.gain.value=vol; s.connect(g).connect(AC.destination); s.start(AC.currentTime+SND_LEAD+delay); }
/* kleine Abweichung, damit sich nichts wie ein Stempel wiederholt */ const stmA=(r,w=0.08)=>r*(1+(Math.random()*2-1)*w);
