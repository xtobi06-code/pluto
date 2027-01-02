// ================================================================
//  Figuren ohne Umriss: Bosse und Monster, deren Teile sich überdecken, werden als Ganzes gezeichnet (figur und SAUM in C0-system2c.js).
// ================================================================
for(const [w,l,o,r,u] of [[18,5,5.4,5,0.8],[19,5,5.6,4,0.6],[20,4,4.4,4,1.2],[21,5,4.4,4.4,1],[23,4.4,4.6,4.4,1.6],[24,3.6,8.6,3.6,0.8],[25,4,5,4,1],[27,3.2,3.9,3.2,0.8],[28,4.6,7.6,4.6,1],[29,9,4.4,9,0.8]]){ const p=BOSS2[w].draw; BOSS2[w].draw=(g,e,T)=>figur(g,T,l,o,r,u,k=>p(k,e,T)); }
for(const [id,l,o,r,u] of [["ptero",3,3,3,1.5],["gummi",3,2.6,3,0.6],["jack",1.8,4.2,1.8,0.4],["weber",1.6,1.6,1.6,0.6]]){ const p=ENEMY_DRAW[id]; ENEMY_DRAW[id]=(g,e,T,t)=>figur(g,T,l,o,r,u,k=>p(k,e,T,t)); }
