// node tests/passos.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
// Distance from actual vertices of the rendered boot to the ground.
// Covers the cap, heel, both sidewalls and changes between terrain cells.
function bootGap(pose,j){
 const l=pose.legs[j],{x,z,yaw}=state;
 const cy=cos(yaw),sy=sin(yaw);
 cursor=0;
 drawBoot(l.ankle,j*2-1,amber,true,l.slope,l.roll,l.toeAngle);
 let gap=Infinity;
 for(let k=0;k<cursor;k+=10){
  const a=vertices[k],b=vertices[k+1],c=vertices[k+2];
  const fx=x+a*cy+c*sy,fz=z+a*sy-c*cy;
  gap=min(gap,pose.root+b-supportAt(fx,fz));
 }
 cursor=0;
 return gap;
}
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
   if(abs(floorY-p.root)<.245){
    const gap=bootGap(p,i);
    assert.ok(gap>=-.003&&gap<.008,[i,gap]);
   }
  }
 }
 return p;
};
function geometry(visible){
 cursor=0;firstPersonLegs();
 assert.equal(cursor>0,visible);
 assert.equal(shoeShadows[0].center[1]>-400,visible);
 // The lower pole of each outsole is an actual mesh vertex. Reconstruct
 // its match without using legPose, including in flight and on slopes.
 if(visible)for(const {center,axis} of shoeShadows){
  assert.ok(abs(hypot(...axis)-1)<.00001);
  let nearest=Infinity;
  for(let i=0;i<cursor;i+=10){
   const distance=hypot(vertices[i]-center[0],vertices[i+1]-center[1],vertices[i+2]-center[2]);
   nearest=min(nearest,distance);
  }
  assert.ok(nearest<.0003);
 }
 assert.ok(cursor<83000);
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 for(let i=9;i<cursor;i+=10)assert.ok(vertices[i]<16);
 cursor=0;
}
// Compare the cached physical surface against the barycentric height of
// actual triangles uploaded to the graphics buffer. Revisit identical cells
// after changing zone, including clashes in the 8 by 8 corner cache.
for(const zone of [0,1,3,2,0]){
 state.zone=zone;
 if(zone===2){assert.equal(floorAt(0,0),.04);continue}
 const step=zone===1?1:1.5;
 cursor=0;
 grid(9*step,step);
 const count=cursor/30;
 assert.equal(count,18*18*2);
 for(let i=0;i<count;i++){
  const start=i*30;
  for(const weights of [[.2,.55,.25],[.67,.12,.21]]){
   const p=[0,0,0];
   for(let v=0;v<3;v++){
    const j=start+10*v;
    assert.equal(vertices[j+9],1);
    for(let k=0;k<3;k++)p[k]+=vertices[j+k]*weights[v];
   }
   assert.ok(abs(floorAt(p[0],p[2])-p[1])<.00001);
  }
 }
 cursor=0;
}
state.zone=0;
// Measure actual transformed vertices, independently of the contact
// calculation. This also exercises negative grid indices and zone changes.
const slopes=[[0,0,18],[0,-1.5,17.4],[0,9,8],[0,13,0],[0,-11,-11],
 [0,36,-17],[0,-30,-28],[0,-56,-19],[0,-57,51],[0,47,28],[0,55,18],
 [0,7,-71],[1,3.4,2],[1,-1.6,5],[3,14,6],[3,9,4],[3,-2.8,-7]];
let banked=0;
for(const [zone,x,z] of slopes){
 state.zone=zone;
 for(let i=0;i<12;i++){
  resetMotion();
  const yaw=i*PI/6;
  Object.assign(state,{x,z,yaw,pitch:-1.38,y:supportAt(x,z)+1.68});
  stepContacts(0,0,0,.02,true);
  const pose=legPose();
  for(const [j,l] of pose.legs.entries()){
   if(abs(l.roll)>.12)banked++;
   assert.ok(abs(l.roll)<=.34);
   const gap=bootGap(pose,j);
   assert.ok(gap>=-.003&&gap<.008,[zone,x,z,i,j,gap]);
   cursor=0;
  }
 }
}
assert.ok(banked>50);
state=fresh();state.stage=4;respawn();play();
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
assert.ok(pivots>20);geometry(true);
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
// Project the actual luminous PAC markers into the active viewport.
// In the cockpit the wrist and the grips live in world coordinates.
function checkPAC(helm){
 const cam=camera(),aspect=innerWidth/innerHeight;
 cursor=0;firstPersonHands();
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 let seen=0,all=0;
 for(let i=0;i<cursor;i+=10){
  if(vertices[i+9]!== (helm?4:20)||vertices[i+6]>.2)continue;
  const point=vertices.subarray(i,i+3);
  const [x,y,z]=helm?viewPoint(cam,point):point;
  if(z>0&&abs(x)*viewZoom()<z*aspect&&abs(y)*viewZoom()<z)seen++;
  all++;
 }
 cursor=0;
 assert.ok(all>0&&seen/all>.91,[aspect,helm,seen,all]);
}
// Traverse the same downhill and uphill sections using the two inputs.
// Check support throughout a stride, release and return to neutral.
for(const [x,z,downhill] of [[55,18,true],[-30,-28,false]]){
 let reference;
 for(const fps of [30,60,120]){
  state=fresh();state.stage=4;respawn();play();
  Object.assign(state,{x,z,yaw:0,pitch:-1.34,y:supportAt(x,z)+1.68});
  if(fps===30){
   canvas.onpointerdown({pointerId:4,pointerType:'touch',clientX:120,clientY:350});
   canvas.onpointermove({pointerId:4,pointerType:'touch',clientX:120,clientY:200});
   assert.equal(axisY,1);
  }else{keys.add('KeyW');keys.add('ShiftLeft')}
  let support=0;
  for(let frame=0;frame<fps*.8;frame++){
   update(1/fps);
   const pose=legPose();
   for(const [j,foot] of motion.feet.entries()){
    if(!foot.locked)continue;
    support++;
    if(frame%Math.round(fps/30)===0){
     const gap=bootGap(pose,j);
     assert.ok(gap>=-.003&&gap<.012,[x,z,fps,frame,j,gap]);
    }
   }
  }
  assert.ok(support>fps*.58);
  assert.ok(motion.grade>.85);
  assert.equal(motion.descent>.85,downhill);
  const distance=hypot(state.x-x,state.z-z);
  reference??=distance;
  assert.ok(distance>1&&distance<1.9&&abs(reference-distance)<.05);
  if(downhill){
   checkPAC(false);
   innerWidth=390;innerHeight=844;checkPAC(false);
   innerWidth=960;innerHeight=540;
  }
  release();update(.85);
  assert.ok(motion.grade<.01&&motion.descent<.01);
  assert.ok(motion.feet.every(f=>f.locked));
 }
}
for(const [w,h] of [[360,800],[390,844],[412,915],[768,1024],[960,540]]){
 innerWidth=w;innerHeight=h;
 state=fresh();state.stage=4;respawn();play();update(.2);
 checkPAC(false);
 state.x=1;state.z=38;state.y=.44;swimming=true;
 state.builds=[{kind:'Jangada',x:1,z:37,heading:PI,tier:1}];
 changeCrew();
 let prev=viewZoom();
 for(let j=0;j<50;j++){
  update(1/60);
  assert.ok(abs(prev-viewZoom())<.012);prev=viewZoom();
 }
 assert.ok(!motion.transfer&&state.sailing);
 if(w>h)assert.equal(viewZoom(),1.34);
 for(const turn of [-1,0,1]){
  motion.rudder=turn;checkPAC(true);
  const cam=camera();
  for(const side of [-1,1]){
   const [u,v,d]=helmGrip(side,turn);
   const [x,y,z]=viewPoint(cam,[state.x-u,state.y-1.68+v,state.z+d]);
   assert.ok(abs(x)*viewZoom()<z*w/h&&abs(y)*viewZoom()<z);
  }
 }
 state.third=true;assert.equal(helmFraming(),0);
}
`);
console.log('Passos, giros, agachamento, apoio e visibilidade OK');
