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
 if(zone!==3){nextStage();skip()}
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
state.zone=0;makeWorld();assert.equal(lia,null);save();assert.ok(!state.escort);
`);
console.log('Lia, resgate, enquadramento, terreno, interação e recarga OK');
