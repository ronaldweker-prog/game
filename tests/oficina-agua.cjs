require('./jogo.cjs')(`
const a=makeWaterDetail(),b=makeWaterDetail();
assert.equal(a.length,128*128*4);assert.ok(a.every((v,i)=>v===b[i]));
for(let c=0;c<4;c++){
 let low=255,high=0;for(let i=c;i<a.length;i+=4){low=min(low,a[i]);high=max(high,a[i])}
 assert.ok(high-low>100,[c,low,high]);
}
assert.ok(fragment.includes('uniform sampler2D noiseMap,shadeMap,waterDetailMap'));
assert.ok(fragment.includes('textureLod(waterDetailMap,p*scale,lod)'));
state=fresh();state.wreckIntro=true;state.stage=3;state.fiber=10;state.alloy=10;makeWorld();respawn();play();
const collector=gearRecipes.find(r=>r.id==='collector');
assert.ok(!gearCanBuild(collector));assert.ok(!buildGear(collector));assert.equal(state.alloy,10);
state.x=-.62;state.z=wreck.workshop[2];state.y=wreck.deck+1.68;state.yaw=-PI/2;state.pitch=atan2(wreck.workshop[1]-state.y,abs(wreck.workshop[0]-state.x));
assert.ok(workshopReady());assert.ok(gearCanBuild(collector));assert.ok(workshopPanel());assert.ok(pacSession);
const btn=buttons.findLast(b=>b.textContent.startsWith('Fabricar coletor'));
assert.ok(btn&&!btn.disabled);btn.onclick();assert.ok(state.collector&&state.hasCollector);assert.equal(state.alloy,9);
btn.onclick();assert.equal(state.alloy,9);assert.ok(read('renascer.coral1').hasCollector);
state=read('renascer.coral1');state.x=0;state.z=18;delete state.workshopMode;state.hasCollector=false;assert.ok(!workshopRequired());assert.ok(gearCanBuild(collector));
`);
console.log('Bancada: alcance, débito único, equipamento, save legado; textura de água determinística e canais válidos');
