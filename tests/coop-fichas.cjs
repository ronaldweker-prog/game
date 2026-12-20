'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createService,DEPOTS,SUPPLY,SHOP}=require('../coop-server.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'renascer-fichas-')),savePath=path.join(dir,'rooms.json');
 let now=1000000,server,origin,seq=0;
 async function start(){server=createService({now:()=>now,savePath}).server;await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port}
 async function close(){await new Promise(r=>server.close(r));server=null}
 async function api(route,v){now+=100;return (await fetch(origin+'/coop/'+route,{method:'POST',headers:{'Content-Type':'application/json',Connection:'close'},body:JSON.stringify(v)})).json()}
 const at=(x,z)=>({x,y:3,z,dive:0});
 const action=async(token,kind,id,pose,revive=0)=>{
  now+=4000;return api('sync',{token,revive,pose,action:{seq:++seq,kind,id},credits:999999,equipment:{cable:true,beacon:true}})
 };
 try{
  await start();const a=await api('create',{}),b=await api('join',{code:a.code}),c=await api('create',{});
  assert.equal(a.self.credits,0);assert.deepEqual(a.self.equipment,{cable:false,beacon:false});
  assert.deepEqual(a.supply,SUPPLY);assert.deepEqual(a.shop,SHOP);
  const shop=at(SUPPLY.x,SUPPLY.z+1);
  let res=await action(a.token,'buy','cable',shop);assert.match(res.ack.reason,/insuficientes/);assert.equal(res.self.credits,0);
  // Existing rooms may not contain wallet fields; migrate without rewriting contribution.
  await close();const old=JSON.parse(fs.readFileSync(savePath,'utf8'));
  for(const room of old.rooms)for(const m of room.members){delete m.credits;delete m.equipment;delete m.rewarded}
  fs.writeFileSync(savePath,JSON.stringify(old));await start();
  assert.equal((await api('sync',{token:a.token,revive:-1})).self.credits,0);
  for(let i=0;i<5;i++){
   const [x,z]=DEPOTS[i];res=await action(a.token,'collect',i,at(x,z));assert.equal(res.ack.ok,true);assert.equal(res.self.credits,2*(i+1));
  }
  // A duplicate depot, old sequence, forged amount and room transfer give nothing.
  res=await action(a.token,'collect',0,at(...DEPOTS[0]));assert.equal(res.ack.ok,false);assert.equal(res.self.credits,10);
  res=await action(b.token,'collect',0,at(...DEPOTS[0]));assert.equal(res.ack.ok,false);assert.equal(res.self.credits,0);
  res=await action(a.token,'buy','cable',at(0,0));assert.match(res.ack.reason,/terminal/);
  res=await action(a.token,'buy','__proto__',shop);assert.equal(res.ack.ok,false);assert.equal(res.self.credits,10);
  let cable=await action(a.token,'buy','cable',shop);assert.equal(cable.ack.ok,true);assert.equal(cable.self.credits,6);assert.equal(cable.self.equipment.cable,true);
  let dup=await api('sync',{token:a.token,revive:0,action:{seq:cable.ack.seq,kind:'buy',id:'cable'}});
  assert.deepEqual(dup.ack,cable.ack);assert.equal(dup.self.credits,6);
  res=await action(a.token,'buy','cable',shop);assert.equal(res.ack.ok,false);assert.equal(res.self.credits,6);
  res=await action(a.token,'buy','beacon',shop);assert.equal(res.ack.ok,true);assert.equal(res.self.credits,0);assert.equal(res.self.equipment.beacon,true);
  // Server restart preserves the transaction and equipment, not just UI state.
  await close();await start();
  res=await api('sync',{token:a.token,revive:-1});assert.equal(res.self.credits,0);assert.deepEqual(res.self.equipment,{cable:true,beacon:true});
  let down=await api('sync',{token:a.token,revive:0,down:true});assert.equal(down.self.remaining,14);
  now+=14000;res=await api('sync',{token:a.token,revive:0,down:true});assert.equal(res.self.downed,false);assert.equal(res.self.revive,1);
  // Cable can rescue from 4.0 m; reward is idempotent per teammate.
  now+=4000;await api('sync',{token:a.token,revive:1,pose:at(0,12)});
  now+=4000;down=await api('sync',{token:b.token,revive:0,pose:at(4,12),down:true});assert.equal(down.self.remaining,25);
  res=await action(a.token,'rescue',b.id,at(0,12),1);assert.equal(res.ack.ok,true);assert.equal(res.self.credits,3);
  down=await api('sync',{token:b.token,revive:1,pose:at(4,12),down:true});assert.equal(down.self.downed,true);
  res=await action(a.token,'rescue',b.id,at(0,12),1);assert.equal(res.ack.ok,true);assert.equal(res.self.credits,3);
  assert.equal((await api('sync',{token:c.token,revive:-1})).self.credits,0);
  // A new participant and a new room cannot spend the old player's balance.
  const newPlayer=await api('join',{code:a.code});assert.equal(newPlayer.self.credits,0);
  await close();const data=JSON.parse(fs.readFileSync(savePath,'utf8'));
  data.rooms[0].members[0].credits=-1;const invalid=JSON.stringify(data);fs.writeFileSync(savePath,invalid);
  assert.throws(()=>createService({savePath}));assert.equal(fs.readFileSync(savePath,'utf8'),invalid);
  console.log('Fichas: moeda isolada, recompensas, terminal, compras e repetições, efeito dos equipamentos, migração e persistência OK.');
 }finally{if(server)await close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
