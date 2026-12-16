// node tests/submersivel.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();release();
state.calendar=240;state.x=0;state.z=42;state.y=.44;state.yaw=PI;swimming=true;
assert.ok(!buildSub());assert.ok(!state.sub);
state.fiber=9;state.alloy=14;
const launch=subLaunch();assert.ok(launch);
inventory();buttons.findLast(b=>b.textContent==='Estaleiro submersível').onclick();
const build=buttons.findLast(b=>b.textContent==='Construir e lançar');assert.ok(!build.disabled);build.onclick();
const craft=state.sub;
const settle=()=>update(subTransferDuration+.025);
assert.ok(craft&&subClear(craft));assert.equal(state.fiber,5);assert.equal(state.alloy,8);
assert.equal(subRating(craft),16);assert.equal(craft.charge,100);
assert.ok(!buildSub());
assert.ok(nearSub()===craft);
hud();assert.ok($('act').textContent.includes('cabine'));
$('act').onclick();assert.ok(activeSub()===craft&&!swimming&&!state.sailing);
assert.ok(subMotion.transfer&&$('act').hidden&&$('camera').hidden);
const origin=camera().eye;assert.ok(hypot(...sub(origin,[craft.x,craft.y+.25,craft.z]))>1);
const parked=[craft.x,craft.y,craft.z];keys.add('KeyW');
let lastEye=origin,open=0;
for(let i=0;i<80;i++){
 update(.02);const cam=camera();
 assert.ok(hypot(...sub(cam.eye,lastEye))<.65);
 lastEye=cam.eye;open=max(open,subTransferOpen());
 if(i%9===0){
  assert.ok(Object.values(cam).flat().every(Number.isFinite));
  actors(cam,viewingVolume(cam));assert.ok(moving.count>1000);
  cursor=0;drawSub(craft,subTransferProgress()>.65);subTransferHands(cam);
  assert.ok(cursor>10000&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
 }
}
assert.ok(open>.95&&subMotion.transfer);assert.deepEqual([craft.x,craft.y,craft.z],parked);
assert.equal(enterExitSub(),false);assert.equal(callSub(false),false);
settle();assert.ok(!subMotion.transfer);
assert.equal(state.y,craft.y+.25);assert.ok(!nearRaft());
assert.ok(!serviceSub('reinforce'));
assert.ok(!$('camera').hidden&&!$('dive').hidden);
const at0=camera();turn(100,20);assert.notDeepEqual(camera().forward,at0.forward);
assert.equal(craft.heading,PI);$('camera').onclick();assert.ok(state.third);
assert.ok(hypot(...sub(camera(.02).eye,[craft.x,craft.y,craft.z]))>3);
$('camera').onclick();assert.ok(!state.third);
state.oxygen=30;state.cold=50;
const startZ=craft.z;keys.add('KeyW');
for(let i=0;i<75;i++)update(1/60);
keys.clear();assert.ok(craft.z>startZ+1);
assert.ok(state.oxygen>30&&state.cold<50&&craft.charge<100);
const heading=craft.heading;keys.add('KeyD');update(.8);release();assert.ok(craft.heading>heading+.3);
assert.ok(state.x===craft.x&&state.z===craft.z);
update(1.7);assert.ok(hypot(subMotion.speed,subMotion.vertical)<.85);
const surface=craft.y;$('dive').onpointerdown({pointerId:2});
update(1.2);$('dive').onpointerup();assert.ok(craft.y<surface-1);
assert.ok(subClear(craft));
update(1.5);save();state=read('renascer.coral1');start();
assert.ok(activeSub());assert.equal(state.y,state.sub.y+.25);
assert.equal(subMotion.speed,0);
for(const [w,h] of [[390,844],[960,540]]){
 innerWidth=w;innerHeight=h;resize();
 const cam=camera(),planes=viewingVolume(cam);
 actors(cam,planes);assert.ok(moving.count>1000);
 cursor=0;drawSub(state.sub,true);assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
}
assert.ok(enterExitSub());assert.ok(subMotion.transfer&&!activeSub()&&swimming);
const exitStart=camera().eye;
assert.ok(hypot(...sub(exitStart,[state.sub.x,state.sub.y+.25,state.sub.z]))<.5);
update(.7);assert.ok(subTransferOpen()>.85);
save();const saveExit=read('renascer.coral1');assert.ok(!saveExit.subPilot&&hypot(saveExit.x-state.sub.x,saveExit.z-state.sub.z)>2);
settle();assert.ok(!activeSub()&&swimming);
assert.ok(hypot(state.x-state.sub.x,state.z-state.sub.z)>2);
assert.ok(nearSub()===state.sub);
assert.ok(enterExitSub());settle();
$('jump').onpointerdown({pointerId:3});update(3);$('jump').onpointerup();update(1.5);
assert.equal(state.sub.y,subSurface);assert.ok(enterExitSub());settle();
assert.ok(serviceSub('reinforce'));assert.equal(subRating(state.sub),29);
assert.equal(state.fiber,3);assert.equal(state.alloy,4);
state.sub.hull=50;assert.ok(serviceSub('repair'));assert.equal(state.sub.hull,90);assert.equal(state.alloy,3);
state.sub.charge=15;assert.ok(serviceSub('charge'));assert.equal(state.sub.charge,70);assert.equal(state.alloy,2);
const before=state.sub.charge;state.calendar+=5;tickSubPower(5);assert.ok(state.sub.charge>before);
assert.ok(!subClear(state.sub,0,-2,0));
chart();assert.ok($('panel').innerHTML.includes('#c6ff78'));
buttons.findLast(b=>b.textContent.startsWith('Submersível')).onclick();
buttons.findLast(b=>b.textContent==='Marcar submersível').onclick();
assert.deepEqual(state.pin,{x:state.sub.x,z:state.sub.z});
// A complete real descent in the deep basin, then emergency ballast ascent.
state.sub.x=trench.x;state.sub.z=trench.z;state.sub.y=subSurface;state.sub.heading=0;state.sub.charge=100;state.sub.hull=100;
state.x=trench.x+2.35;state.z=trench.z;state.y=.44;state.calendar=270;swimming=true;
assert.ok(nearSub());assert.ok(enterExitSub());settle();
keys.add('KeyC');update(8.4);release();assert.ok(state.sub.y< -19&&state.sub.hull===100,[state.sub.y,state.sub.hull]);
assert.ok(marineRecord(5)?.seenAt!=null);
state.sub.reinforced=false;update(1);assert.ok(state.sub.hull<100);
state.sub.charge=0;const depth=state.sub.y;update(3);assert.ok(state.sub.y>depth+2);
update(18);assert.equal(state.sub.y,subSurface);assert.ok(enterExitSub());settle();
save();state=read('renascer.coral1');assert.ok(state.sub&&!state.subPilot&&state.sub.hull<100);
// Remote vehicle power continues independently of the camera.
const day=240;state.calendar=day;state.sub.powerAt=day;state.sub.charge=5;state.zone=1;state.calendar+=10;tickSubPower(10);assert.ok(state.sub.charge>5);assert.ok(!activeSub());
// Surface recall has a fixed destination, a safe ascent and collision checks.
state=fresh();state.stage=4;respawn();play();resetMotion();
state.sub={x:0,z:59,y:-4,heading:0,charge:85,hull:100,powerAt:240};
state.x=0;state.z=42;state.y=.44;state.calendar=240;swimming=true;
assert.ok(subClear(state.sub));
assert.ok(callSub(false));
state.yaw=PI;update(1);assert.ok(state.sub.y>-3);
save();state=read('renascer.coral1');assert.ok(state.sub.recall);
update(4);assert.equal(state.sub.y,subSurface);assert.ok(!state.sub.recall);
assert.ok(callSub(true));const destination={...state.sub.recall.destination},initialZ=state.sub.z;
update(3);assert.ok(state.sub.z<initialZ-1);
update(18);assert.ok(!state.sub.recall&&hypot(state.sub.x-destination.x,state.sub.z-destination.z)<.26);
assert.ok(subClear(state.sub));
assert.ok(!clearHull(null,state.sub.x,state.sub.z,0,0,true));
state.x=200;state.z=0;assert.ok(!callSub(true));
// The hull cannot enter seabed and suffers a real collision at descent speed.
state.sub.x=5;state.sub.z=135;state.sub.y=-3;state.sub.heading=0;state.sub.hull=100;state.sub.charge=100;
state.x=state.sub.x+2.35;state.z=state.sub.z;state.y=-2.5;swimming=true;
assert.ok(nearSub());assert.ok(enterExitSub());settle();
keys.add('KeyC');update(5);release();assert.ok(subClear(state.sub)&&state.sub.hull<100,[state.sub.y,state.sub.hull]);
assert.ok(state.sub.y> -16);
// A parked hull remains solid to an approaching diver, including motion
// under its belly; a saved overlap can still move away.
delete state.subPilot;resetSubMotion();resetMotion();
state.sub={x:trench.x,z:trench.z,y:-4,heading:0,hull:100,charge:100,powerAt:270};
state.x=trench.x+2.2;state.z=trench.z;state.y=-4;state.yaw=-PI/2;state.pitch=0;swimming=true;release();
assert.equal(subBodyOverlap(state.x,state.y,state.z),0);
keys.add('KeyW');update(1.1);release();
assert.ok(state.x>state.sub.x+1.1&&state.x<state.sub.x+2,[state.x,state.sub.x]);
assert.ok(subBodyOverlap(state.x,state.y,state.z)<.01);
state.x=state.sub.x;state.y=state.sub.y;state.z=state.sub.z;const overlap=subBodyOverlap(state.x,state.y,state.z);
assert.ok(overlap>.8);
state.yaw=PI/2;keys.add('KeyW');update(.9);release();
assert.ok(subBodyOverlap(state.x,state.y,state.z)<overlap);
state.x=state.sub.x;state.z=state.sub.z;state.y=-5.2;swimming=true;resetMotion();release();
keys.add('Space');update(.2);release();
assert.ok(state.y<state.sub.y-.85&&subBodyOverlap(state.x,state.y,state.z)<.01,[state.x,state.y,state.z,state.sub.y,subBodyOverlap(state.x,state.y,state.z),floorAt(state.x,state.z)]);
state.x=state.sub.x;state.z=state.sub.z;state.y=-2.55;swimming=true;resetMotion();release();
assert.ok(!subApproachPlayer(state.sub,state.sub.x,-4,state.sub.z));
state.sub.recall={destination:null};update(2);
assert.ok(!state.sub.recall&&state.sub.y<subSurface-.1,[state.sub.y,state.sub.recall,state.x,state.y,state.z,state.sub.x,state.sub.z]);
`);
console.log('Submersível: construção, controles, cabine, pressão, casco, bateria, cartografia e persistência OK');
