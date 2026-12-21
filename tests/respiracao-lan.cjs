// Local expedition: real service packets from two different sessions,
// then verify rendering and transient plume from the received pose.
const assert=require('node:assert/strict');
const http=require('node:http');
const {createService}=require('../coop-server.cjs');
const run=require('./jogo.cjs');
(async()=>{
 let now=1e6;
 const {server}=createService({now:()=>now});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const port=server.address().port,api=(route,data)=>new Promise((resolve,reject)=>{
  const body=JSON.stringify(data);
  const q=http.request({hostname:'127.0.0.1',port,path:'/coop/'+route,method:'POST',
   headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body),Connection:'close'}},r=>{
   let text='';r.setEncoding('utf8');r.on('data',s=>text+=s);r.on('end',()=>{try{assert.equal(r.statusCode,200);resolve(JSON.parse(text))}catch(e){reject(e)}})
  });
  q.setTimeout(2500,()=>q.destroy(Error('HTTP timeout')));q.on('error',reject);q.end(body);
 });
 try{
  const a=await api('create',{}),b=await api('join',{code:a.code});
  assert.ok(a.token&&b.token&&a.token!==b.token);
  now+=3000;
  const P={x:0,y:-3,z:25,dive:1,effort:.72,pitch:.15,yaw:.65,stroke:2.1};
  const sent=await api('sync',{token:b.token,revive:0,pose:P});
  assert.equal(sent.self.y,P.y);
  const received=await api('sync',{token:a.token,revive:0,pose:{x:1,y:-3,z:25,dive:1}});
  const remote=received.members.find(p=>p.id===b.id);
  assert.ok(remote&&Math.abs(remote.effort-.72)<.001&&remote.dive===1);
  // Reuse exactly the pose packet received over HTTP.
  run(`
state=fresh();state.stage=3;respawn();play();Object.assign(state,{x:1,y:-3,z:25,third:false});
const p=${JSON.stringify(remote)};
const peer={pose:{...p},target:{...p},mesh:null};
const peers=new Map([[p.id,peer]]);
coop={peers,lastOK:Date.now(),equipment:{}};
const saveBefore=JSON.stringify(state);
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 for(const pitch of [-.35,0,.32]){
  peer.pose.pitch=pitch;peer.pose.yaw=pitch*4;cursor=0;drawCoopAvatar(peer);
  for(const side of [-1,1]){
   const a=peerExhaustPose(peer.pose,side);let nearest=Infinity;
   for(let i=0;i<cursor;i+=10)nearest=min(nearest,hypot(vertices[i]-a.origin[0],vertices[i+1]-a.origin[1],vertices[i+2]-a.origin[2]));
   assert.ok(nearest<.00002,[pitch,side,nearest]);
  }
  assert.ok(cursor<350000);cursor=0;
 }
}
peer.pose={...p};peer.target={...p};peer.plume=null;
for(let i=0;i<28;i++)coopInterpolate(.02);
assert.ok(peer.plume?.bubbles.length>0);
// The reconstructed bubbles share the existing translucent sprite batch.
let breathVertices=0;const originalUpload=upload;
upload=(batch,...args)=>{if(batch===breathBatch){for(let i=9;i<cursor;i+=10)if(vertices[i]===10)breathVertices++}return originalUpload(batch,...args)};
cursor=0;drawBreath([]);upload=originalUpload;
assert.equal(breathVertices,peer.plume.bubbles.length*6);
const old=peer.plume.bubbles[0],oldY=old.y,oldZ=old.z;
peer.target.yaw+=PI;for(let i=0;i<10;i++)coopInterpolate(.02);
assert.ok(old.y>oldY&&abs(old.z-oldZ)<.15);
assert.equal(motion.bubbles.length,0);
for(let i=0;i<200;i++){coopInterpolate(.02);assert.ok(peer.plume.bubbles.length<=8)}
peer.target.downed=true;coopInterpolate(.02);
const count=peer.plume?.bubbles.length||0;
for(let i=0;i<100;i++){coopInterpolate(.02);assert.ok((peer.plume?.bubbles.length||0)<=count)}
assert.ok(!peer.plume);
peer.target.downed=false;peer.pose.downed=false;
for(let i=0;i<28;i++)coopInterpolate(.02);assert.ok(peer.plume);
peer.pose.x=state.x+24;peerBreathStep(peer,.02,true);assert.equal(peer.plume,null);
assert.equal(JSON.stringify(state),saveBefore);
coop=null;
`);
  assert.ok((await api('leave',{token:b.token})).left);
  assert.equal((await api('sync',{token:a.token,revive:0})).members.length,0);
  await api('leave',{token:a.token});
  console.log('Respiração LAN: dois clientes HTTP reais, pose recebida, malha, pluma limitada e desconexão OK.');
 }finally{await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
