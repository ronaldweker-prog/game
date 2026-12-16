// node tests/passos.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const boot=()=>{
 const p=legPose();
 assert.equal(p.legs.length,2);
 for(const [i,leg] of p.legs.entries()){
  const f=motion.feet[i],a=leg.ankle,h=[leg.hip,p.hipY,-p.lean];
  const knee=kneeJoint(h,a,i?.18:-.18);
  assert.ok(hypot(...sub(a,h))<=.87301);
  assert.ok(abs(hypot(...sub(a,knee))-.437)<.0001);
  assert.ok(abs(hypot(...sub(h,knee))-.437)<.0001);
  assert.ok(abs(leg.slope)<=.48);
  if(f.locked&&motion.air<.0001){
   const x=state.x+cos(state.yaw)*a[0]+sin(state.yaw)*a[2];
   const z=state.z+sin(state.yaw)*a[0]-cos(state.yaw)*a[2];
   assert.ok(hypot(f.x-x,f.z-z)<.0001);
   const floorY=supportAt(x,z);
   if(abs(floorY-p.root)<.245)assert.ok(abs(p.root+a[1]-.103/cos(leg.slope)-floorY)<.0002);
  }
 }
 return p;
};
function geometry(visible){
 cursor=0;firstPersonLegs();
 assert.equal(cursor>0,visible);
 assert.ok(cursor<83000);
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 for(let i=9;i<cursor;i+=10)assert.ok(vertices[i]<16);
 cursor=0;
}
update(.12);geometry(false);boot();
turn(0,420);geometry(true);
const heightIdle=boot().hipY;
$('dive').onpointerdown({pointerId:1});update(.6);
assert.ok(boot().hipY<heightIdle-.3);geometry(true);
$('dive').onpointerup();update(.6);
let pivots=0;
for(let i=0;i<75;i++){
 const before=motion.feet.map(f=>[f.x,f.z]);
 turn(6,0);update(1/60);boot();
 if(motion.step){
  pivots++;
  const j=1-motion.step.i,foot=motion.feet[j];
  assert.deepEqual([foot.x,foot.z],before[j]);
 }
}
assert.ok(pivots>20);
for(const fps of [24,30,60]){
 for(const key of ['KeyW','KeyD','KeyS','KeyA']){
  respawn();state.pitch=-1.35;update(.1);keys.add(key);
  let planted=0;
  for(let i=0;i<fps;i++){
   if(i===floor(fps*.42))keys.add('ShiftLeft');
   update(1/fps);boot();
   if(motion.feet.some(f=>f.locked))planted++;
  }
  assert.ok(planted>fps*.2);geometry(true);
  keys.clear();update(.8);boot();
 }
}
respawn();state.pitch=-1.35;keys.add('Space');update(.29);
assert.ok(motion.air>.95);geometry(true);boot();
keys.clear();update(.6);assert.ok(motion.land>0);boot();
state.sailing=true;geometry(false);state.sailing=false;
motion.transfer={};geometry(false);motion.transfer=null;
swimming=true;geometry(false);swimming=false;
innerHeight=844;innerWidth=390;geometry(true);
state.pitch=-.08;geometry(false);
`);
console.log('Passos, giros, agachamento, apoio e visibilidade OK');
