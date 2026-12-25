// Two actual HTTP sessions: server-confirmed gesture, no duplicate rewards.
const assert=require('node:assert/strict');
const {createService,DEPOTS}=require('../coop-server.cjs');
const run=require('./jogo.cjs');
(async()=>{
 let now=1e6;
 const {server}=createService({now:()=>now});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const endpoint='http://127.0.0.1:'+server.address().port+'/coop/';
 const api=async(route,data)=>{
  const r=await fetch(endpoint+route,{method:'POST',headers:{'Content-Type':'application/json',Connection:'close'},body:JSON.stringify(data)});
  assert.equal(r.status,200);return r.json();
 };
 try{
  const A=await api('create',{}),B=await api('join',{code:A.code});
  const [x,z]=DEPOTS[0],pose={x,y:3,z,yaw:0,pitch:-.2};
  now+=2000;
  const collected=await api('sync',{token:B.token,revive:0,pose,action:{kind:'collect',id:0,seq:1}});
  assert.ok(collected.ack.ok);assert.equal(collected.self.fiber,1);assert.equal(collected.self.credits,2);
  now+=100;
  const seen=await api('sync',{token:A.token,revive:0});
  const remote=seen.members.find(p=>p.id===B.id);
  assert.deepEqual(remote.pickup,{seq:1,id:0,age:.1});
  assert.deepEqual(seen.loot,[0]);assert.equal(seen.self.fiber,0);
  now+=100;
  const repeat=await api('sync',{token:B.token,revive:0,pose,action:{kind:'collect',id:0,seq:1}});
  assert.equal(repeat.self.credits,2);
  const repeated=(await api('sync',{token:A.token,revive:0})).members.find(p=>p.id===B.id);
  assert.equal(repeated.pickup.age,.2);assert.equal(repeated.pickup.seq,1);
  now+=100;
  const rejected=await api('sync',{token:B.token,revive:0,pose,action:{kind:'collect',id:0,seq:2}});
  assert.equal(rejected.ack.ok,false);assert.equal(rejected.self.fiber,1);
  now+=1000;
  const expired=(await api('sync',{token:A.token,revive:0})).members.find(p=>p.id===B.id);
  assert.equal(expired.pickup,null);
  run(`
state=fresh();state.stage=3;respawn();play();
const p=${JSON.stringify(remote)},peer={pose:{...p},target:p,mesh:null};
peer.pose.y=supportAt(p.x,p.z)+1.68;
coop={peers:new Map([[p.id,peer]]),lastOK:Date.now(),equipment:{}};
const before=JSON.stringify(state);
const mesh=()=>{cursor=0;drawCoopAvatar(peer);const v=vertices.slice(0,cursor);cursor=0;assert.ok(v.every(Number.isFinite));return v};
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);peer.pickup=null;peer.pickupSeq=0;
 const idle=mesh();peerReceivePickup(peer,p);assert.equal(peer.pickup.id,0);
 let frames=0;
 const original=drawPickupSample;
 drawPickupSample=(...a)=>{frames++;assert.ok(a[3]&&a[3].f.every(Number.isFinite));original(...a)};
 const reaching=mesh();assert.ok(reaching.length>idle.length);assert.equal(frames,1);
 drawPickupSample=original;
 const old=peer.pickup;
 peerReceivePickup(peer,${JSON.stringify(repeated)});assert.equal(peer.pickup,old);
 peerPickupStep(peer,.6,true);assert.equal(peer.pickup,null);
 peerReceivePickup(peer,p);assert.equal(peer.pickup,null);
 peerReceivePickup(peer,{...p,pickup:{seq:2,id:-1,age:0}});assert.equal(peer.pickup,null);
 assert.deepEqual(mesh(),idle);
}
assert.equal(JSON.stringify(state),before);
`);
  console.log('Coleta LAN: confirmação HTTP, cue único, amostra animada, expiração e três perfis OK.');
 }finally{await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
