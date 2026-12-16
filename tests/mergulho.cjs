// node tests/mergulho.cjs
require('./jogo.cjs')(`
function dive(y=-3){
 state=fresh();state.stage=4;respawn();play();release();
 Object.assign(state,{x:0,z:42,y,pitch:0,yaw:0});
 swimming=true;
}
let reference;
for(const fps of [30,60,120]){
 dive();
 if(fps===30){
  canvas.onpointerdown({pointerId:1,pointerType:'touch',clientX:120,clientY:350});
  canvas.onpointermove({pointerId:1,pointerType:'touch',clientX:120,clientY:200});
  $('dive').onpointerdown({pointerId:2});
 }else{keys.add('KeyW');keys.add('KeyC')}
 for(let i=0;i<fps;i++){
  update(1/fps);
  assert.ok(hypot(motion.vx,motion.vz,motion.vertical)<=3.45001);
 }
 assert.ok(state.y< -5&&state.z<40.5&&motion.effort>.9);
 const now=[state.x,state.y,state.z,state.oxygen];
 reference??=now;
 assert.ok(hypot(...sub(now,reference))<.06);
 if(fps===30){
  $('dive').onpointercancel();canvas.onpointerup({pointerId:1});
 }else release();
 update(1);assert.ok(motion.effort<.08);
 const [x,y,z]=[state.x,state.y,state.z];
 const o=state.oxygen;
 update(1);
 assert.ok(hypot(x-state.x,z-state.z)>.14&&abs(y-state.y)<.01);
 assert.ok(o-state.oxygen<100-reference[3]);
 save();const stored=read('renascer.coral1');
 assert.equal(stored.oxygen,state.oxygen);assert.ok(!('bubbles' in stored));
 state=stored;resetMotion();swimming=false;update(.04);
 assert.ok(swimming&&diveReading()&&!diveReading().urgent);
 state.oxygen=23;hud();assert.ok(diveReading().urgent);
 assert.ok($('goal').innerHTML.includes('Suba agora'));
 $('jump').onpointerdown({pointerId:3});update(2.5);
 assert.ok(state.y>.4&&state.oxygen>0&&!diveReading());
 assert.equal(motion.bubbles.length,0);
 assert.equal(motion.vertical,0);
 $('jump').onpointerup();release();
}
dive();update(.35);
const bubble=motion.bubbles[0],oldZ=bubble.z,oldY=bubble.y;
const arrow=diveReading().arrow;
state.yaw+=PI;update(.15);
assert.notEqual(diveReading().arrow,arrow);
assert.ok(bubble.y>oldY&&abs(bubble.z-oldZ)<.17);
assert.ok(motion.bubbles.at(-1).z>state.z&&bubble.z<state.z);
for(let j=0;j<300;j++){
 update(1/60);assert.ok(motion.bubbles.length<=12);
}
const quiet={},storm={};
currentAt(0,-4,42,10,0,quiet);currentAt(0,-4,42,10,1,storm);
assert.ok(hypot(storm.flowX,storm.flowZ)>hypot(quiet.flowX,quiet.flowZ));
assert.ok(oxygenRate(0,-3)<oxygenRate(1,-3)&&oxygenRate(1,-3)<oxygenRate(1,-8));
dive();update(1);motion.effort=1;
for(const [w,h] of [[390,844],[960,540]]){
 innerWidth=w;innerHeight=h;
 for(let j=0;j<16;j++){
  motion.stroke=TAU*j/16;
  const left=swimmingArm(-1,motion),right=swimmingArm(1,motion);
  if(!j)assert.ok(left.wrist[2]>right.wrist[2]+.35);
  cursor=0;firstPersonHands();
  let visible=0;
  for(let k=0;k<cursor;k+=10){
   if(vertices[k+9]!==20||vertices[k+6]>.2)continue;
   const z=vertices[k+2];
   if(abs(vertices[k])*viewZoom()<z*w/h&&abs(vertices[k+1])*viewZoom()<z)visible++;
  }
  assert.ok(visible>0,[w,j,visible]);
  assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
  diver();assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
 }
}
assert.equal(waterPressure(.4),1.01);
assert.equal(waterPressure(-5),1.51);
assert.ok(reefTemperature(-7,0)<reefTemperature(-2,0));
assert.ok(reefTemperature(-7,1)<reefTemperature(-7,0));
let baseline;
for(const fps of [30,60,120]){
 dive(-6.5);
 delete state.cold;delete state.liner; // older save
 const warm=swimmingArm(1,motion).curl;
 for(let i=0;i<fps*10;i++)update(1/fps);
 baseline??=state.cold;
 assert.ok(state.cold>30&&abs(state.cold-baseline)<.05);
 const exposed=state.cold,air=state.oxygen;
 assert.ok(air>0&&coldStress()>0);
 hud();assert.match($('goal').innerHTML,/°C .*bar .*Frio/);
 const cost=oxygenRate(0,-6.5);
 save();state=read('renascer.coral1');
 assert.equal(state.cold,exposed);
 state.cold=0;assert.ok(oxygenRate(0,-6.5)<cost);
 state.cold=100;
 assert.ok(swimmingArm(1,{stroke:0,vertical:0,effort:0}).curl>warm);
 keys.add('Space');update(2.6);release();
 assert.ok(state.y>0&&state.cold<100&&state.oxygen>0);
 const surface=state.cold;
 thermalStep(1,0,false);assert.equal(state.cold,surface-2);
 swimming=false;thermalStep(1,0,true);assert.equal(state.cold,surface-14);
 respawn();assert.equal(state.cold,0);
 buttons.length=0;inventory();
 const missing=buttons.find(b=>b.textContent.startsWith('Costurar'));
 assert.ok(missing.disabled);missing.onclick();assert.ok(!state.liner);
 state.fiber=2;state.alloy=1;buttons.length=0;inventory();
 const craft=buttons.find(b=>b.textContent.startsWith('Costurar'));
 assert.ok(!craft.disabled);craft.onclick();craft.onclick();
 state=read('renascer.coral1');
 assert.ok(state.liner&&state.fiber===0&&state.alloy===0);
 dive(-6.5);state.liner=true;
 for(let i=0;i<fps*10;i++)update(1/fps);
 assert.ok(state.cold>0&&state.cold<exposed*.26&&state.oxygen>air);
 respawn();assert.ok(state.liner);
}
dive();state.stage=2;keys.add('KeyC');update(.4);assert.equal(state.y,-3);
dive(-6);keys.add('KeyC');update(2);
assert.ok(state.y>=supportAt(state.x,state.z)+1.68);
state.hp=.01;state.oxygen=0;update(.05);
assert.equal(state.hp,100);assert.equal(state.oxygen,100);assert.ok(!swimming);
`);
console.log('Mergulho, corrente, PAC, respiração, controles e recarga OK');
