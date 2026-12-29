// ================================================================
//  JETPACK AUF DEM RÜCKEN: Es liegt hinter Rumpf und Schulter und ragt dort heraus. Breite Rüstungen und Umhänge brauchen etwas mehr Abstand.
// ================================================================
{ const X={voidwalker:-0.34,pluto:-0.33,gold:-0.33,umbra:-0.37,eclipse:-0.33,starborn:-0.31,mecha:-0.33,venom:-0.31,valkyrie:-0.34,chrono:-0.31,king:-0.33,quasar:-0.33,leviathan:-0.31,grove:-0.31};
  /* ohne Beine gezeichnet: Das Jetpack kommt vor allem anderen */ const Z={diver:-0.34,phantom:-0.4,cloud:-0.46};
  for(const s of SKINS){ const b=BACK[s.id]; if(!b||!b[3]) continue; if(Z[s.id]){ BACK[s.id]=[Z[s.id],b[1],b[2]]; continue; } BACK[s.id]=[X[s.id]??b[0]-0.035,b[1],b[2],1]; } }
