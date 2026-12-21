require('./jogo.cjs')(`{
state=fresh();state.stage=3;state.wreckIntro=true;state.fiber=9;state.alloy=9;
makeWorld();Object.assign(state,{x:-.98,z:25.22,y:wreck.deck+1.68,yaw:-PI/2,pitch:atan2(-.41,.66)});resetMotion();swimming=false;play();
const mesh=()=>{cursor=0;drawWreckWorkshop();const m=vertices.slice(0,cursor);assert.ok(m.length>0&&m.every(Number.isFinite));cursor=0;return m};
const tank=gearRecipes.find(r=>r.id==='tank'),liner=gearRecipes.find(r=>r.id==='liner'),collectorRecipe=gearRecipes.find(r=>r.id==='collector');
assert.ok(workshopReady());assert.ok(buildGear(tank));
advanceSurfaceFabrication(.5);state.yaw=PI/2;advanceSurfaceFabrication(.1);assert.equal(motion.fabrication,null);
assert.equal(state.fiber,9);assert.equal(state.alloy,9);assert.ok(!state.extendedTank);
state.yaw=-PI/2;
for(const r of [tank,liner,collectorRecipe]){
 assert.ok(buildGear(r));advanceSurfaceFabrication(1.2);
 assert.ok(motion.fabrication);mesh();assert.ok(!r.done());
 save();assert.equal(read('renascer.coral1').fiber,state.fiber);advanceSurfaceFabrication(1.1);
 assert.equal(motion.fabrication,null);assert.ok(r.done());assert.ok(!buildGear(r));
}
assert.equal(state.fiber,5);assert.equal(state.alloy,4);assert.ok(state.collector&&state.extendedTank&&state.liner);
save();state=read('renascer.coral1');assert.ok(state.hasCollector&&state.extendedTank&&state.liner);
}`);
console.log('Oficina do naufrágio: reforço, forro e coletor, interrupção por mira, malha e débito único persistente OK.');
