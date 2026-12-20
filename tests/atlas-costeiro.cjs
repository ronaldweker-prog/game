require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();assert.ok(tidalBatch.count>10000&&tidalBatch.count<180000,tidalBatch.count);
assert.ok(tidalSamples.length>=8,tidalSamples.length);
assert.equal(new Set(tidalSamples.map(s=>s.kind)).size,3);
assert.ok(!state.tidalResearch);
state.collector=true;state.hasCollector=true;
for(let kind=0;kind<3;kind++){
 let found=null;outer:for(const sample of tidalSamples.filter(s=>s.kind===kind)){
  for(const r of [2,2.7,3.3,1.5])for(let j=0;j<16;j++){
   release();resetMotion();swimming=true;
   const a=j*TAU/16;state.x=sample.p[0]+cos(a)*r;state.z=sample.p[2]+sin(a)*r;
   state.y=max(floorAt(state.x,state.z)+1.68,sample.p[1]+.5);
   const d=sub(sample.p,[state.x,state.y,state.z]);state.yaw=atan2(d[0],-d[2]);state.pitch=atan2(d[1],hypot(d[0],d[2]));
   const t=tidalResearchTarget();if(t?.spec===tidalSpecies[kind]&&!target().ready&&!marineTarget()&&nearbyMaterial()<0){found=t;break outer}
  }
 }
 assert.ok(found,'exemplar inacessível '+kind);hud();assert.ok($('act').textContent.includes('Catalogar organismo'),$('act').textContent);
 $('act').onclick();assert.ok(state.tidalResearch[found.spec.id]!=null);assert.ok(!researchTidal());assert.ok(read('renascer.coral1').tidalResearch[found.spec.id]!=null);
}
tidalJournal();assert.ok($('panel').innerHTML.includes('3 / 3'));play();
state=read('renascer.coral1');state.zone=1;makeWorld();assert.equal(tidalBatch.count,0);assert.equal(tidalSamples.length,0);
state.zone=0;makeWorld();assert.ok(tidalBatch.count);assert.equal(Object.keys(state.tidalResearch).length,3);
swimming=true;motion.dive=1;state.collector=true;cursor=0;firstPersonHands();const equipped=cursor;
assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;state.collector=false;firstPersonHands();assert.ok(equipped>cursor);
`);
console.log('Atlas: três organismos, mira e alcance, interação, pesquisa persistente e coletor equipado no mergulho OK');
