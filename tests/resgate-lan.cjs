// Real LAN service requests, then simulated DOM/WebGL geometry.
const assert=require('node:assert/strict');
const {createService,DEPOTS}=require('../coop-server.cjs');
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
 const pos=(x,z)=>({x,y:3,z,yaw:0,pitch:0});
 try{
  const A=await api('create',{}),B=await api('join',{code:A.code}),C=await api('join',{code:A.code});
  const sync=(p,revive,extra={})=>api('sync',{token:p.token,revive,...extra});
  now+=2000;
  for(let i=0;i<2;i++){
   const [x,z]=DEPOTS[i];
   const v=await sync(B,0,{pose:pos(x,z),action:{kind:'collect',id:i,seq:i+1}});
   assert.equal(v.ack.ok,true);now+=1000;
  }
  // At a distance over 3.2 m the normal rescue fails.
  await sync(A,0,{pose:pos(7,19),down:true});
  const fail=await sync(B,0,{pose:pos(7,15),action:{kind:'rescue',id:A.id,seq:3}});
  assert.equal(fail.ack.ok,false);assert.equal(fail.self.rescue,null);
  now+=100;
  const buy=await sync(B,0,{action:{kind:'buy',id:'cable',seq:4}});
  assert.equal(buy.ack.ok,true);assert.equal(buy.self.credits,0);
  now+=100;
  const saved=await sync(B,0,{action:{kind:'rescue',id:A.id,seq:5}});
  assert.equal(saved.ack.ok,true);assert.equal(saved.self.credits,3);
  assert.deepEqual(saved.self.rescue,{seq:5,target:A.id,cable:true,age:0});
  now+=100;
  const observer=await sync(C,0),rescuer=observer.members.find(m=>m.id===B.id),victim=observer.members.find(m=>m.id===A.id);
  assert.equal(victim.downed,false);assert.deepEqual(rescuer.rescue,{seq:5,target:A.id,cable:true,age:.1});
  const recovered=await sync(A,0);
  assert.equal(recovered.self.revive,1);assert.equal(recovered.self.recoveredBy,B.id);
  assert.equal(recovered.members.find(m=>m.id===B.id).rescue.target,A.id);
  now+=100;
  const repeated=await sync(B,0,{action:{kind:'rescue',id:A.id,seq:5}});
  assert.equal(repeated.self.credits,3);assert.equal(repeated.self.rescues,1);assert.equal(repeated.self.rescue.age,.2);
  now+=1500;assert.equal((await sync(B,0)).self.rescue,null);

  run(`{
state=fresh();state.stage=3;respawn();play();
const p=${JSON.stringify(rescuer)},q=${JSON.stringify(victim)};
p.y=supportAt(p.x,p.z)+1.68;q.y=supportAt(q.x,q.z)+1.68;
const actor={pose:p,target:p,mesh:null},patient={pose:q,target:q,mesh:null};
coop={id:'observer',peers:new Map([[p.id,actor],[q.id,patient]]),lastOK:Date.now(),equipment:{}};
// Exercise the same coopApply path used by polling; no separate UI simulator.
const packet=${JSON.stringify(observer)};
coop.id=packet.id;coop.revive=packet.self.revive;coop.peers.clear();
coopApply(packet);
const integrated=coop.peers.get(p.id);
assert.equal(integrated.rescueFx.target,q.id);
assert.equal(integrated.rescueSeq,5);
coop.peers.set(p.id,actor);coop.peers.set(q.id,patient);
const before=JSON.stringify(state);
receiveRescueFx(actor,p);const fx=actor.rescueFx;assert.ok(fx.cable);
receiveRescueFx(actor,p);assert.equal(actor.rescueFx,fx);
const start=rescueCableShape(p,q,.13),end=rescueCableShape(p,q,.85);
cursor=0;drawCoopAvatar(actor);let near=Infinity;
for(let i=0;i<cursor;i+=10)near=min(near,hypot(vertices[i]-start.a[0],vertices[i+1]-start.a[1],vertices[i+2]-start.a[2]));
assert.ok(near<.005,near);cursor=0;
assert.ok(start&&end);assert.deepEqual(start.points[0],start.a);assert.deepEqual(start.points.at(-1),start.end);
assert.ok(hypot(...sub(end.end,end.a))<hypot(...sub(start.end,start.a)));
assert.ok(start.points[3][1]<(start.a[1]+start.end[1])*.5);
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 cursor=0;drawRescueCable(actor,p,[]);assert.ok(cursor>0&&cursor<12000&&vertices.subarray(0,cursor).every(Number.isFinite));
 cursor=0;drawRescueCable(actor,p,[{x:0,y:0,z:1,w:-1000,length:1,ax:0,ay:0,az:1}]);assert.equal(cursor,0);
 const kit=actor.rescueFx;actor.rescueFx={...kit,cable:false};drawRescueCable(actor,p,[]);assert.equal(cursor,0);actor.rescueFx=kit;
}
q.downVisual=0;q.downed=true;
let prior=coopBodyPose(q).hip;
for(let i=0;i<20;i++){downedVisual(q,.02);const b=coopBodyPose(q);assert.ok(b.hip<=prior+1e-6);prior=b.hip}
assert.equal(q.downVisual,1);assert.ok(prior<.66);
q.downed=false;
for(let i=0;i<35;i++){downedVisual(q,.02);const b=coopBodyPose(q);assert.ok(b.hip>=prior-1e-6);prior=b.hip;cursor=0;drawCoopAvatar(patient);assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0}
assert.equal(q.downVisual,0);assert.ok(prior>.85);
// Pool expiry is independent of rendering or distance. Target leaving removes its line.
coop.peers.delete(q.id);cursor=0;drawRescueCable(actor,p,[]);assert.equal(cursor,0);
coop.peers.set(q.id,patient);coopInterpolate(1.2);assert.equal(actor.rescueFx,null);
receiveRescueFx(actor,p);assert.equal(actor.rescueFx,null);
assert.equal(JSON.stringify(state),before);
}`);
  console.log('Resgate LAN: três clientes HTTP, alcance e compra reais, feedback do cabo, transição de postura, expiração e três perfis OK.');
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
