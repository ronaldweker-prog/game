require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();release();
state.calendar=240;state.x=0;state.z=42;state.y=.44;state.yaw=PI;swimming=true;
assert.equal(buildHabitat(),false);state.fiber=24;state.alloy=30;
const site=habSite();assert.ok(site,'safe seabed site');assert.ok(site.y< -4.8&&site.y> -14.5);
inventory();buttons.findLast(b=>b.textContent==='Habitat Pelágia').onclick();
const install=buttons.findLast(b=>b.textContent.startsWith('Construir • 8'));assert.equal(install.disabled,false);install.onclick();
const h=habitats()[0];assert.ok(h);assert.equal(state.fiber,16);assert.equal(state.alloy,20);
assert.ok(habPenetration(h.x,h.y+1.18,h.z)>0);assert.equal(subClear({x:h.x,y:h.y+1.18,z:h.z,heading:h.heading}),false);
const q=subPoint(h,0,1.45,4.65);[state.x,state.y,state.z]=q;state.yaw=h.heading+PI;state.pitch=0;resetMotion();swimming=true;
assert.equal(nearHabitat(),h);hud();assert.ok($('act').textContent.includes('Pelágia'));interact();
assert.equal(activeHabitat(),h);assert.ok(habTransfer);assert.equal(swimming,false);
for(let i=0;i<150;i++){update(.02);const cam=camera();assert.ok(Object.values(cam).flat().every(Number.isFinite));if(i%20===0){cursor=0;drawHabitat(h,cam);assert.ok(cursor>5000&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0}}
assert.equal(habTransfer,null);assert.equal(state.y,h.y+1.68);assert.equal(swimming,false);
const [bx,bz]=[state.x,state.z];keys.add('KeyW');update(3);keys.delete('KeyW');
assert.ok(hypot(bx-state.x,bz-state.z)>1);assert.ok(habLocal(h,state.x,state.z)[1]>=-2.181);assert.equal(state.y,h.y+1.68);
state.oxygen=30;update(1);assert.ok(state.oxygen>45);assert.equal(swimming,false);
habitatPanel();buttons.findLast(b=>b.textContent==='Guardar 1 fibra').onclick();assert.equal(h.cargo.fiber,1);assert.equal(state.fiber,15);
buttons.findLast(b=>b.textContent==='Retirar 1 fibra').onclick();assert.equal(h.cargo.fiber,0);assert.equal(state.fiber,16);
h.charge=0;h.air=6;state.calendar=0;h.at=0;play();update(4);assert.ok(h.air<5);assert.ok(state.oxygen<100);
habitatPanel();buttons.findLast(b=>b.textContent.startsWith('Instalar célula')).onclick();assert.ok(h.charge>=35);assert.equal(state.alloy,19);
const costs=[state.fiber,state.alloy];const expanded=extendHabitat(h);
assert.ok(expanded);if(expanded){assert.ok(h.annex);assert.equal(state.fiber,costs[0]-4);assert.equal(state.alloy,costs[1]-6);assert.equal(extendHabitat(h),false);play();state.yaw=h.heading+PI;keys.add('KeyW');update(2);keys.delete('KeyW');assert.ok(habLocal(h,state.x,state.z)[1]<-3)}
save();state=read('renascer.coral1',null);assert.ok(restoreHabitat());const restored=activeHabitat();assert.ok(restored&&restored.charge>0);
const exit=subPoint(restored,0,1.68,1.55);[state.x,state.y,state.z]=exit;play();assert.ok(enterExitHabitat());update(3);
assert.equal(activeHabitat(),null);assert.equal(swimming,true);assert.equal(habTransfer,null);assert.ok(habLocal(restored,state.x,state.z)[1]>4);
const old=habPlayerOverlap(state.x,state.y,state.z);const wall=subPoint(restored,0,1.45,3.1);const blocked=habPlayerSlide(wall[0],wall[2]);assert.ok(habPlayerOverlap(blocked[0],state.y,blocked[1])<=old+.0001);
console.log('Pelágia: custos, leito seguro, colisões, escotilhas, interior, energia, ar, carga e persistência OK. Extensão:',expanded);
`);
