// Independent ecology, actor anatomy, camera-independent reaction and persistence.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();state.calendar=280;
const e=ecology();assert.equal(e.land.length,islands.length);assert.equal(e.marine.length,marineSites.length);
const baseline=JSON.stringify(e);
const routes=islands.map((_,i)=>landRoute(i));assert.ok(routes.every(Boolean));
for(const [i,r] of routes.entries()){
 for(let j=0;j<48;j++){
  const a=j*TAU/48,x=r.x+r.r*cos(a),z=r.z+r.r*sin(a);assert.ok(animalClear(x,z));
 }
}
for(let i=0;i<islands.length;i++)for(let j=0;j<4;j++)for(let k=0;k<20;k++){
 const b=birdPose(i,j,240+k*1.7);
 assert.ok(b.y-floorAt(b.x,b.z)>=3.499);
}
for(const [i,j] of [[0,0],[1,1],[8,0]]){
 const p=landPose(i,j);assert.ok(p&&Number.isFinite(p.distance));
 cursor=0;duneRunner(p,true);assert.ok(cursor>70000&&cursor<200000&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
 const b=birdPose(i,j);tideBird(b,true);assert.ok(cursor>10000&&cursor<80000&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
}
const poseBase=landPose(0,0);
const stanceA=animalFoot({...poseBase,distance:8.18},1,1);
const stanceB=animalFoot({...poseBase,distance:8.39},1,1);
assert.ok(hypot(...sub(stanceA.world,stanceB.world))<1e-9&&stanceA.lift===0&&stanceB.lift===0);
const swing=animalFoot({...poseBase,distance:8.79},1,1);
assert.ok(swing.lift>.03&&hypot(...sub(swing.world,stanceA.world))>.02);
assert.equal(JSON.stringify(e),baseline);
const m=ecoRecord(true,0);const food=m.food,fish=m.fish;
ecoHarvest(true,0);assert.ok(m.food<food&&m.stress>0);
state.zone=3;state.calendar+=60;advanceEcology();assert.ok(m.fish<fish&&m.stress<.55);
const changed=JSON.stringify(e);state.yaw+=PI;advanceEcology();assert.equal(JSON.stringify(e),changed);
state.calendar+=1000;advanceEcology();assert.ok(e.marine.every(x=>x.food>0&&x.food<=100&&x.fish>=1&&x.fish<=32&&x.rays>=0));
state.zone=0;state.calendar=1400;state.x=routes[0].x;state.z=routes[0].z;state.y=floorAt(state.x,state.z)+1.68;swimming=false;
const p=landPose(0,0);state.x=p.x+p.fz*2.4;state.z=p.z-p.fx*2.4;state.y=floorAt(state.x,state.z)+1.68;
const focusFace=[p.x,p.y+.9,p.z];state.yaw=atan2(focusFace[0]-state.x,state.z-focusFace[2]);state.pitch=atan2(focusFace[1]-state.y,hypot(focusFace[0]-state.x,focusFace[2]-state.z));
assert.ok(cameraLimit(camera().eye,sub(focusFace,camera().eye))>.97);
assert.ok(wildlifeTarget());state.loot=resources.map((_,i)=>i);
hud();assert.ok(!$('act').hidden&&$('act').textContent.includes('Observar fauna'));
$('act').onclick();assert.ok(ecoRecord(false,0).seen.runner!=null&&motion.scan>.8);
assert.ok(!recordWildlife());
const prevDistance=landPose(0,0).distance;
state.yaw+=PI;for(let j=0;j<20;j++){state.calendar+=.02;tickWildlife(.02)}
assert.ok(ecoRecord(false,0).trails[0].fear>0&&landPose(0,0).distance>prevDistance);
const count=marineVisibleCount(0);ecoRecord(true,0).fish=2;assert.ok(marineVisibleCount(0)<count);
marineRecord(0,true).seenAt=state.calendar;
ecologyPanel();assert.ok($('panel').innerHTML.includes('Observatório natural'));
save();const a=JSON.stringify(state.ecology);state=read('renascer.coral1');assert.equal(JSON.stringify(ecology()),a);
delete state.ecology;assert.ok(ecology().marine.length===6&&state.builds.length===0);
`);
console.log('Ecologia: simulação distante, extração, rotas, anatomia, reação, observação e save OK');
