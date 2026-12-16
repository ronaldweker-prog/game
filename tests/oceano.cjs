// node tests/oceano.cjs -- new habitats are independent of the base campaign.
require('./jogo.cjs')(`
state=fresh();state.stage=4;state.calendar=240;respawn();play();
assert.equal(marineSites.length,6);
assert.equal(marinePatches.length,12);
assert.equal(resources.length,42);
assert.ok(floorAt(trench.x,trench.z)<-23&&floorAt(trench.x,trench.z)>-27);
assert.ok(frontierTiles.some(tile=>tile.deep));
assert.ok(marineScenery.every(b=>b.count>0));
assert.ok(marineScenery.reduce((sum,b)=>sum+b.count,0)<330000);
assert.ok(!state.marine);
for(const p of marinePatches){
 assert.ok(hypot(p.x,p.z)>90&&hypot(p.x,p.z)<worldRadius);
 assert.ok(floorAt(p.x,p.z)<-2.2,[p.id,p.x,p.z,floorAt(p.x,p.z)]);
}
for(const s of marineSites){
 assert.ok(floorAt(s.x,s.z)<-3);
 for(let i=-1;i<12;i++)for(let time=0;time<60;time+=.53){
  const p=marineFishPose(marineSites.indexOf(s),i,time,{});
  assert.ok([p.x,p.y,p.z,p.fx,p.fz,p.tail].every(Number.isFinite));
  assert.ok(p.y<-.6&&p.y>=floorAt(p.x,p.z)+(i<0?1.21:.64),[s.id,i,time,p.y,floorAt(p.x,p.z)]);
  assert.ok(abs(hypot(p.fx,p.fz)-1)<.00001);
 }
}
// Position and force do not depend on view or visibility. Diver response is bounded.
const original=marineFishPose(0,3,state.calendar,{});
state.x=original.x;state.z=original.z+.7;state.y=original.y;swimming=true;
const evasive=marineFishPose(0,3,state.calendar,{});
assert.ok(hypot(evasive.x-original.x,evasive.z-original.z)>.1);
state.yaw=PI;
assert.deepEqual(marineFishPose(0,3,state.calendar,{}),evasive);
const later=marineFishPose(0,3,state.calendar+6,{});
assert.notDeepEqual(later,evasive);
// Find a reachable normal swimming position for every harvest point, including
// the wreck's real collision proxies. No direct state credit is granted here.
function face(p){
 release();resetMotion();state.sailing=false;swimming=true;velocity=0;
 const q=marinePoint(p);
 for(const r of [1.3,1.6,.95,2])for(let j=0;j<16;j++){
  const a=j*TAU/16;
  state.x=p.x+cos(a)*r;state.z=p.z+sin(a)*r;state.y=floorAt(state.x,state.z)+1.68;
  const d=sub(q,[state.x,state.y,state.z]);
  state.yaw=atan2(d[0],-d[2]);state.pitch=atan2(d[1],hypot(d[0],d[2]));
  if(marineTarget()?.id===p.id)return;
 }
 assert.fail('Depósito inacessível: '+p.id);
}
const initialFiber=state.fiber,initialAlloy=state.alloy;
for(const p of marinePatches){
 face(p);
 surveyMarine();assert.ok(marineRecord(p.site)?.seenAt!=null);
 hud();assert.ok(!$('act').hidden);
 assert.ok($('act').textContent.includes(p.type?'liga':'alga'));
 if(p.site%2)window.onkeydown({code:'KeyE',preventDefault(){}});else $('act').onclick();
 assert.ok(!marineAvailable(p));
 assert.equal(motion.pickup?.type,p.type);
 assert.ok(motion.pickup?.marine);
 assert.ok(!collectMarine());
 // Both portrait and landscape render the swimming reach and sample.
 for(const [w,h] of [[390,844],[960,540]]){
  innerWidth=w;innerHeight=h;resize();motion.dive=1;motion.reach=.21;
  cursor=0;firstPersonHands();
  assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
 }
 const saved=read('renascer.coral1');assert.ok(saved.marine[marineSites[p.site].id].seenAt!=null);
 state=saved;resetMotion();swimming=true;assert.ok(!marineAvailable(p));
}
assert.equal(state.fiber,initialFiber+6);assert.equal(state.alloy,initialAlloy+12);
assert.deepEqual(state.loot,[]);
state.calendar+=151;
for(const p of marinePatches)assert.equal(marineAvailable(p),!p.type);
state.zone=1;makeWorld();assert.ok(marineScenery.every(b=>!b.count));
state.zone=0;makeWorld();
assert.ok(marineScenery.every(b=>b.count>0));
for(const p of marinePatches)assert.equal(marineAvailable(p),!p.type);
// PAC mark and catalogue are persistent and separate from the land indices.
state.x=0;state.z=18;state.y=floorAt(0,18)+1.68;swimming=false;
marinePanel();assert.ok($('panel').innerHTML.includes('6 / 6'));
const mark=buttons.findLast(b=>b.textContent==='Marcar Garganta Azul');
assert.ok(mark);mark.onclick();assert.deepEqual(state.pin,{x:110,z:-143});
assert.deepEqual(read('renascer.coral1').pin,state.pin);
const a=state.alloy,f=state.fiber,rate=oxygenRate(1,-20);
swimming=true;assert.ok(!installDiveTank());swimming=false;
inventory();buttons.findLast(b=>b.textContent.startsWith('Reforçar respirador')).onclick();
assert.ok(state.extendedTank);assert.equal(state.alloy,a-3);assert.equal(state.fiber,f-2);
assert.ok(abs(oxygenRate(1,-20)/rate-.68)<.000001);
assert.ok(!installDiveTank());
state=read('renascer.coral1');assert.ok(state.extendedTank);
// Off-camera sites submit no additional dynamic marine vertices.
state.x=0;state.z=18;state.y=2;
const cam=camera(),planes=viewingVolume(cam);
cursor=0;marineLife(cam,planes);assert.equal(cursor,0);
// Physically descend from the surface and return with a crafted tank;
// no teleport to the bottom or artificial refill in the dive loop.
state=fresh();state.stage=4;state.extendedTank=true;state.liner=true;
respawn();play();release();resetMotion();
Object.assign(state,{x:trench.x,z:trench.z,y:.45,calendar:240});
swimming=true;
keys.add('KeyC');
for(let frame=0;frame<430;frame++)update(1/60);
keys.clear();assert.ok(state.y< -20&&state.oxygen>38,[state.y,state.oxygen]);
assert.equal(marineRecord(5).seenAt>240,true);
keys.add('Space');
let strokes=0;
while(state.y<.38&&strokes++<600){update(1/60);assert.ok(state.oxygen>0);}
keys.clear();assert.ok(state.y>=.38&&state.oxygen>0&&state.hp===100,[state.y,state.oxygen,state.hp]);
`);
console.log('Oceano, fauna, alcance submerso, catálogo, recursos e respirador OK');
