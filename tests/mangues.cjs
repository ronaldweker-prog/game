// New native mangrove species, legacy saves, ecological response, joints,
// natural terrain, visibility, contextual PAC scan and persistence.
require('./jogo.cjs')(`{
state=fresh();state.stage=4;respawn();play();state.calendar=240;
assert.equal(outerIslands[crabIsland-outerFirst].id,'mangues');
const e=ecology(),m=e.land[crabIsland];
assert.equal(m.crabs,12);assert.equal(crabCount(),3);
delete m.crabs;m.seen.runner=111;m.herd=3.1;
assert.equal(ecology().land[crabIsland].crabs,12);assert.equal(m.seen.runner,111);assert.equal(m.herd,3.1);
assert.ok(e.land.every((q,i)=>i===crabIsland||q.crabs===undefined));
const routes=crabRoutes();assert.ok(routes.length>=4);assert.equal(crabRoutes(),routes);
for(let j=0;j<routes.length;j++)for(let k=0;k<24;k++){
 const p=crabPose(j,240+k*1.37);assert.ok(crabClear(p.x,p.z));
 for(const side of [-1,1])for(let leg=0;leg<4;leg++){
  const foot=crabFoot(p,side,leg);assert.ok(foot.local.every(Number.isFinite));
  assert.ok(Math.abs(foot.ground-p.y)<.32);
  assert.ok(foot.lift>=0&&foot.lift<=.105);
 }
}
const p=crabPose(0),near=crabFoot({...p,distance:9*.29+.03},1,0),next=crabFoot({...p,distance:9*.29+.09},1,0);
assert.ok(hypot(...sub(near.world,next.world))<1e-7&&near.lift===0&&next.lift===0);
const swing=crabFoot({...p,distance:9*.29+.25},1,0);assert.ok(swing.lift>.015);
for(const detail of [false,true]){
 cursor=0;shellback(p,detail);assert.ok(cursor>20000&&cursor<150000&&vertices.subarray(0,cursor).every(Number.isFinite));
 assert.ok(vertices.subarray(0,cursor).some((x,i)=>i%10===9&&x===45));
}
cursor=0;
state.x=p.x+p.fx*1.6;state.z=p.z+p.fz*1.6;state.y=floorAt(state.x,state.z)+1.68;
swimming=false;state.yaw=atan2(p.x-state.x,state.z-p.z);state.pitch=atan2(p.y+.31-state.y,hypot(p.x-state.x,p.z-state.z));
assert.equal(landRegion(state.x,state.z),crabIsland);
const target=wildlifeTarget();assert.ok(target?.crab);
state.loot=resources.map((_,i)=>i);hud();assert.ok(!$('act').hidden&&$('act').textContent.includes('Observar fauna'));
$('act').onclick();assert.equal(m.seen.crab,state.calendar);assert.equal(m.seen.runner,111);
const d=crabPose(0).distance;state.yaw+=PI;
for(let j=0;j<24;j++){state.calendar+=.025;tickWildlife(.025)}
assert.ok(m.crabTrails[0].fear>0&&crabPose(0).distance>d);
state.zone=2;const count=m.crabs;ecoHarvest(false,crabIsland);state.calendar+=120;advanceEcology();assert.ok(m.crabs<count);
const snapshot=JSON.stringify(e);state.yaw+=PI;advanceEcology();assert.equal(JSON.stringify(e),snapshot);
save();state=read('renascer.coral1');assert.equal(JSON.stringify(ecology()),snapshot);
state.zone=0;const before=crabRoutes();state.builds.push({kind:'Abrigo',x:before[0].x,z:before[0].z});
const after=crabRoutes();assert.notEqual(before,after);assert.ok(after.every(r=>hypot(r.x-before[0].x,r.z-before[0].z)>3.1));
}`);
console.log('Manguezal: espécie, ecologia, migração, oito pernas, apoios, resposta, observação e persistência OK.');
