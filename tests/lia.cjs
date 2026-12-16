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
state.zone=0;makeWorld();assert.equal(lia,null);
`);
console.log('Lia, resgate, enquadramento, terreno, interação e recarga OK');
