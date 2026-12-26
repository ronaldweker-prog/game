// Real down/revive packets, plus view and articulation in the current WebGL code.
const assert=require('node:assert/strict');
const {createService}=require('../coop-server.cjs');
const run=require('./jogo.cjs');
(async()=>{
 let now=1e6;
 const {server}=createService({now:()=>now});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const url='http://127.0.0.1:'+server.address().port+'/coop/';
 const api=async(route,v)=>{
  const r=await fetch(url+route,{method:'POST',headers:{'Content-Type':'application/json',Connection:'close'},body:JSON.stringify(v)});
  assert.equal(r.status,200);return r.json();
 };
 try{
  const A=await api('create',{}),B=await api('join',{code:A.code});
  now+=2000;
  const pose={x:0,y:1.7,z:18,yaw:0,pitch:0};
  const down=await api('sync',{token:A.token,revive:0,pose,down:true});
  assert.equal(down.self.downed,true);
  const rescue=await api('sync',{token:B.token,revive:0,pose:{...pose,x:.9},action:{kind:'rescue',id:A.id,seq:1}});
  assert.ok(rescue.ack.ok);
  now+=100;
  const healed=await api('sync',{token:A.token,revive:0});
  assert.equal(healed.self.revive,1);assert.equal(healed.self.recoveredBy,B.id);
  run(`{
state=fresh();state.stage=3;respawn();play();
const d=${JSON.stringify(down)},h=${JSON.stringify(healed)};
Object.assign(state,{x:0,z:18,y:supportAt(0,18)+1.68,yaw:0,pitch:-.24,third:false,hp:0});
resetMotion();swimming=false;velocity=0;
coop={id:d.id,revive:0,localDown:false,downVisual:0,peers:new Map(),lastOK:Date.now(),equipment:{},action:{kind:'collect',seq:1}};
motion.reach=.3;motion.pickup={type:0};
const original=camera(),pos=[state.x,state.y,state.z],startPose=JSON.stringify(coopPose());
coopApply(d);
assert.ok(coop.localDown);assert.equal(coop.action,null);assert.equal(motion.pickup,null);assert.equal(motion.reach,0);
let last=original.eye[1],hip=legPose().hipY;
for(let i=0;i<20;i++){
 coopInterpolate(.02);const cam=camera(),joint=legPose();
 assert.ok(cam.eye[1]<=last+1e-7);assert.ok(joint.hipY<=hip+1e-7);last=cam.eye[1];hip=joint.hipY;
}
assert.equal(coop.downVisual,1);assert.ok(original.eye[1]-last>.45&&original.eye[1]-last<.65);
assert.ok(camera().eye[1]>supportAt(state.x,state.z)+.42);
assert.deepEqual([state.x,state.y,state.z],pos);
assert.equal(JSON.stringify(coopPose()),startPose);
const low=camera();
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 for(const pitch of [-.65,-.24,.3]){
  state.pitch=pitch;const cam=camera();
  for(const side of [-1,1]){
   const target=injuryWrist(cam,side,legPose());
   assert.ok(target.wrist.every(Number.isFinite)&&target.palm.every(Number.isFinite));
   assert.ok(abs(hypot(...target.direction)-1)<1e-6);
  }
  let solved=0;const originalSolve=solveArm;
  solveArm=(side,shoulder,goal,swim)=>{
   const arm=originalSolve(side,shoulder,goal,swim);solved++;
   assert.ok(abs(hypot(...sub(shoulder,arm.elbow))-.307)<.0001);
   assert.ok(abs(hypot(...sub(arm.wrist,arm.elbow))-.268)<.0001);
   return arm;
  };
  cursor=0;firstPersonHands();solveArm=originalSolve;assert.equal(solved,2);
  assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
  cursor=0;firstPersonLegs();assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 }
}
state.pitch=-.24;
coopApply(h);assert.equal(coop.localDown,false);assert.equal(state.hp,55);assert.equal(coop.downVisual,1);
let eye=camera().eye[1];const healedPose=JSON.stringify(coopPose());
for(let i=0;i<36;i++){coopInterpolate(.02);const next=camera().eye[1];assert.ok(next>=eye-1e-7);eye=next}
assert.equal(coop.downVisual,0);assert.equal(JSON.stringify(coopPose()),healedPose);
assert.ok(abs(eye-state.y)<.01);
// A swimmer must keep their depth and not be pushed upwards by terrain.
Object.assign(state,{x:0,z:28,y:-1.4,pitch:0});motion.dive=1;swimming=true;
coop.localDown=true;coop.downVisual=0;const water=camera();
coopInterpolate(.4);const faint=camera();
assert.equal(coop.downVisual,1);assert.equal(localDownView().land,0);assert.equal(faint.eye[1],water.eye[1]);
assert.ok(faint.forward[1]<water.forward[1]);
cursor=0;firstPersonHands();assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
coop=null;assert.equal(localDownView().amount,0);
}`);
 console.log('Recuperação local: pacotes de resgate HTTP, abaixamento/retorno, joelhos e luvas, profundidade e três perfis OK.');
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
