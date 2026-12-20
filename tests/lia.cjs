// node tests/lia.cjs
require('./jogo.cjs')(`
state=fresh();state.zone=1;state.stage=5;state.look={...basicLook,trim:3};
respawn();makeWorld();play();
assert.equal(lia,null);
state.x=-3;state.z=4;state.y=floorAt(-3,4)+1.68;
assert.equal(target().label,'Libertar');assert.ok(target().ready);
$('act').onclick();
assert.equal(mode,'film');assert.equal(state.stage,6);assert.ok(lia);
assert.equal(lia.z,4);assert.equal(state.look.trim,3);
const rescued=read('renascer.coral1');
assert.equal(rescued.stage,6);assert.ok(!('lia' in rescued));
function renderLia(){
 cursor=0;drawLia();
 assert.ok(cursor>0&&cursor%30===0);
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 const data=vertices.slice(0,cursor);cursor=0;
 return data;
}
const poses=[];
for(const time of [0,.74,2.6,4.4,6.5,8.7]){
 t=filmTime=time;
 const cam=camera();
 const [x,y,z]=viewPoint(cam,[lia.x,lia.y+1.665,lia.z]);
 assert.ok(z>.35&&abs(x)<z*.25&&abs(y)<z*.41);
 poses.push(renderLia());
 assert.strictEqual(state.look.trim,3);
}
assert.notDeepEqual(poses[0],poses[1]);assert.ok(poses[4].length>poses[3].length);
for(const [time,line] of rescueCaptions){
 filmTime=time;rescueCaption();assert.ok($('caption').innerHTML.endsWith(line));
}
for(const [width,heightPx] of [[390,844],[360,800],[960,540],[800,360]]){
 innerWidth=width;innerHeight=heightPx;
 filmTime=6.5;
 const cam=camera(),data=renderLia(),zoom=width<heightPx?1.03:1.34;
 let keyPoints=0;
 for(let i=0;i<data.length;i+=10){
  if(data[i+9]!==4||abs(data[i+7]-amber[1])>.001)continue;
  const [u,v,d]=viewPoint(cam,data.subarray(i,i+3));
  assert.ok(d>0&&abs(u*zoom/d)*heightPx/width<.92);
  assert.ok(abs(v*zoom/d)<.58,[width,v*zoom/d]);
  keyPoints++;
 }
 assert.ok(keyPoints>0);
}
innerWidth=960;innerHeight=540;
skip();assert.equal(mode,'game');
state=rescued;makeWorld();
for(const zone of [1,2,3]){
 assert.equal(state.zone,zone);assert.equal(state.stage,5+zone);
 const {x,y,z}=lia;
 const [px,pz]=resolveObstacles(x,z,false);
 assert.ok(hypot(px-x,pz-z)>.52);
 state.x=x;state.z=z+2;state.y=floorAt(state.x,state.z)+1.68;
 state.yaw=0;state.pitch=-.14;update(.44);hud();
 assert.ok(abs(lia.turn)>.26&&abs(lia.turn)<.85);
 assert.equal($('act').hidden,false);
 assert.ok($('act').textContent.endsWith('Falar com Lia'));
 if(zone===2)window.onkeydown({code:'KeyE'});else $('act').onclick();
 assert.ok($('toast').textContent.startsWith('Lia • '));
 assert.equal(state.stage,zone+5);assert.equal(lia.greet,1);
 const still=renderLia();update(.7);renderLia();
 assert.ok(lia.greet<1);
 let lowest=Infinity,eyes=0;
 for(let i=0;i<still.length;i+=10){
  lowest=min(lowest,still[i+1]);
  if(still[i+9]===11)eyes++;
 }
 assert.equal(eyes>0,zone!==3);
 assert.ok(abs(lowest-y)<.09);
 state.yaw=PI;assert.equal(facingLia(),false);
 respawn();updateLiaMesh();
 assert.ok(lia.distant&&lia.uploaded&&liaBatch.count>0);assert.equal(cursor,0);
 updateLiaMesh();assert.equal(cursor,0);
 state.yaw=PI;updateLiaMesh();assert.equal(lia.distant,false);
 if(zone!==3){nextStage();assert.equal(mode,'panel');buttons.findLast(b=>b.textContent==='Continuar exploração').onclick();assert.equal(mode,'game')}
}
// Keep the collision volume and both articulated legs in sync along the
// route. Input is the real player's forward key, including on the ice.
const pac=label=>buttons.findLast(b=>b.textContent.includes(label));
function startRoute(zone){
 state=fresh();state.zone=zone;state.stage=zone+5;
 respawn();makeWorld();play();
 state.x=0;state.z=lia.z+.65;state.y=floorAt(0,state.z)+1.68;
}
for(const zone of [1,2,3]){
 startRoute(zone);
 const g=lia;
 let locked=0,swings=0,cleared=0;
 keys.add('KeyW');
 for(let i=0;i<780;i++){
  if(state.z<g.finish-.25)keys.clear();
  const oldX=g.x,oldZ=g.z,oldFeet=g.feet.map(f=>({...f}));
  update(1/60);
  assert.ok(hypot(g.x-oldX,g.z-oldZ)<.052);
  assert.equal(g.body.x,g.x);assert.equal(g.body.z,g.z);
  assert.equal(g.y,floorAt(g.x,g.z));
  for(const o of obstacles)if(o.solid&&o!==g.body){
   assert.ok(hypot(g.x-o.x,g.z-o.z)>=g.body.radius+o.radius);
  }
  const pose=guidePose(g);
  for(const [j,leg] of pose.legs.entries()){
   const foot=g.feet[j],old=oldFeet[j];
   if(foot.locked&&old.locked&&g.pace>.3){
    assert.equal(old.x,foot.x);assert.equal(old.z,foot.z);locked++;
   }
   if(foot.lift>.05)swings++;
   const hip=[leg.hip,.967+pose.bob,0];
   assert.ok(hypot(...sub(leg.ankle,hip))<.874);
  }
  if(zone===3&&abs(hypot(g.x,g.z+14)-pulse())<.91){
   assert.ok(g.air>.48);cleared++;
  }
  if(i%120===0&&i<480)renderLia();
 }
 assert.ok(locked>60&&swings>60);
 assert.equal(g.z,g.finish);
 if(zone===3)assert.ok(cleared>15);
}
startRoute(2);
update(1);inventory();pac('Esperar aqui').onclick();update(1);
const paused=lia.z;assert.ok(paused<2);
save();state=read('renascer.coral1');
assert.deepEqual(Object.keys(state.escort).sort(),['waiting','yaw','z','zone']);
makeWorld();assert.ok(lia.waiting);assert.equal(lia.z,paused);
state.z=-5;update(.9);assert.equal(lia.z,paused);
inventory();pac('Retomar caminho').onclick();update(1);
assert.ok(!lia.waiting&&lia.z<paused);
state.x=routeX(2,lia.z-1.2);state.z=lia.z-1.2;
const blocker=[state.x,state.z];update(1);
assert.deepEqual([state.x,state.z],blocker);
assert.ok(hypot(lia.x-state.x,lia.z-state.z)>.73);
state.x=0;update(3);assert.ok(lia.z<blocker[1]);
delete state.escort;makeWorld();assert.equal(lia.z,2);
state.escort={zone:2,z:-999,yaw:null};makeWorld();
assert.equal(lia.z,lia.finish);assert.ok(Number.isFinite(lia.yaw));
// Verify the metal decks directly against their generated polygon edges.
for(const zone of [1,2,3]){
 startRoute(zone);
 const p=platform;
 for(let i=0;i<p.sides;i++){
  const a=TAU*i/p.sides;
  for(const t of [0,.25,.5,.75]){
   const r=p.inner+(p.outer-p.inner)*t;
   const x=p.x+r*cos(a),z=p.z+r*sin(a);
   assert.ok(abs(terminalAt(x,z)-(p.top+(p.low-p.top)*t))<1e-6);
  }
 }
 state.z=p.z+p.outer+.4;state.y=supportAt(0,state.z)+1.68;
 state.foresightUntil=99;
 keys.add('KeyW');
 for(let i=0;i<100;i++){
  const h=state.y;update(1/60);
  assert.ok(abs(state.y-h)<.026);
 }
 assert.ok(abs(state.y-p.top-1.68)<.001);keys.clear();
}
function onIce(){
 state=fresh();state.zone=3;state.stage=8;
 respawn();makeWorld();play();
 state.z=6;state.y=supportAt(0,state.z)+1.68;
 state.clock=2;state.foresightUntil=12;
}
for(const [fps,walk,run] of [[30,false,false],[60,true,false],[24,true,true]]){
 onIce();
 if(walk)keys.add('KeyW');
 if(run)keys.add('ShiftLeft');
 let warned=false,jumped=false;
 for(let i=0;i<fps*2.3;i++){
  if(waveCue().startsWith('Prepare'))warned=true;
  if(!jumped&&waveCue().startsWith('Pule')){
   hud();assert.ok($('goal').innerHTML.includes('Pule agora'));
   if(walk)$('jump').onpointerdown({pointerId:7});
   else window.onkeydown({code:'Space',preventDefault(){}});
   jumped=true;
  }
  update(1/fps);
  if(jumped)$('jump').onpointerup();
 }
 assert.ok(warned&&jumped);
 assert.equal(state.hp,100);assert.equal(state.hit,undefined);
}
onIce();update(1.68);assert.equal(state.hp,66);
assert.equal(state.hit,0);save();state=read('renascer.coral1');makeWorld();
assert.equal(state.foresightUntil,12);
update(.5);assert.equal(state.hp,66);assert.equal(waveCue(),'');
for(const radius of [1,5,9,16,26,31]){
 state.clock=radius/waveSpeed;cursor=0;drawPulse();
 assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
 for(let j=0;j<cursor;j+=10){
  const x=vertices[j],z=vertices[j+2];
  assert.ok(abs(hypot(x,z+14)-radius)<.11);
  const clearance=vertices[j+1]-supportAt(x,z);
  assert.ok(clearance>.29&&clearance<waveHeight+.01);
 }
 cursor=0;
}
// One signal per boundary. Character animation must not consume gameplay RNG.
onIce();
const tones=[];
audio={currentTime:0,createOscillator:()=>({
 frequency:{set value(f){tones.push(f)}},start(){},stop(){},connect(){}
}),createGain:()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}})};
state.clock=4.34;update(.02);assert.equal(tones.length,2);
state.clock=5.98;update(.05);assert.equal(state.observerSignals,1);
assert.equal(tones.length,5);assert.ok(observerBeat().release>.98);
settings.sound=false;state.clock=11.99;update(.03);
assert.equal(state.observerSignals,2);assert.equal(tones.length,5);
settings.sound=true;
inventory();pac('Registro do Observador').onclick();
assert.ok($('panel').innerHTML.includes('6 s'));
pac('Ouvir emissão').onclick();assert.equal(tones.length,8);
audio=null;play();save();state=read('renascer.coral1');
assert.equal(state.observerSignals,2);
function span(){
 const original=seed;
 cursor=0;observer();assert.equal(seed,original);
 assert.ok(cursor>0&&cursor<125000,cursor);
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 let left=Infinity,right=-Infinity;
 for(let i=0;i<cursor;i+=10){
  left=min(left,vertices[i]);right=max(right,vertices[i]);
 }
 cursor=0;return right-left;
}
state.clock=5.99;
assert.ok(observerBeat().charge>.98);
const folded=span();
nextStage();assert.equal(mode,'film');assert.equal(state.stage,9);
for(const [width,screenHeight] of [[390,844],[960,540]]){
 innerWidth=width;innerHeight=screenHeight;
 for(const elapsed of [0,1.5,3,5,7.8]){
  filmTime=elapsed;
  const cam=camera(),[u,v,d]=viewPoint(cam,[0,13.1,-13]);
  assert.ok(d>1&&abs(u)<.4*d&&abs(v)<.58*d);
  const size=span();
  if(elapsed>=5)assert.ok(size>folded+5);
 }
}
skip();assert.equal(mode,'panel');
pac('Transmitir às colônias').onclick();
assert.equal(state.ending,0);assert.equal(state.observerSignals,2);
state.zone=0;makeWorld();assert.equal(lia,null);save();assert.ok(!state.escort);
`);
console.log('Lia, resgate, enquadramento, terreno, pulsos, Observador, interação e recarga OK');
