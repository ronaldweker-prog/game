'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {createService}=require('../coop-server.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'renascer-coop-'));
 const savePath=path.join(dir,'rooms.json');
 let now=1000000,server,origin;
 async function start(){
  server=createService({now:()=>now,savePath}).server;
  await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 }
 async function close(){await new Promise(r=>server.close(r));server=null}
 async function api(route,v){
  now+=100;
  return (await fetch(origin+'/coop/'+route,{method:'POST',headers:{'Content-Type':'application/json',Connection:'close'},body:JSON.stringify(v)})).json();
 }
 try{
  await start();
  const a=await api('create',{look:{skin:3,trim:1}}),b=await api('join',{code:a.code});
  assert.equal(a.durable,true);assert.equal(b.durable,true);
  now+=5000;
  const first=await api('sync',{token:a.token,revive:0,pose:{x:-1,y:3,z:12,suitWet:.87,bootWet:.94},action:{seq:7,kind:'collect',id:0}});
  assert.equal(first.ack.ok,true);
  assert.equal(first.durable,true);
  assert.deepEqual(JSON.parse(fs.readFileSync(savePath,'utf8')).rooms[0].loot,[0]);
  const down=await api('sync',{token:b.token,revive:0,down:true});assert.equal(down.self.downed,true);
  await close();
  // Old room files without the optional cosmetic fields still load.
  const prior=JSON.parse(fs.readFileSync(savePath,'utf8'));
  const legacy=prior.rooms[0].members.find(m=>m.id===b.id);
  delete legacy.pose.suitWet;delete legacy.pose.bootWet;
  fs.writeFileSync(savePath,JSON.stringify(prior));
  now+=10000;await start();
  const resume=await api('sync',{token:a.token,revive:-1});
  assert.equal(resume.code,a.code);assert.equal(resume.slot,a.slot);assert.equal(resume.self.look.skin,3);
  assert.equal(resume.self.lastSeq,7);assert.equal(resume.totals.fiber,1);
  assert.equal(resume.self.z,12);assert.equal(resume.self.suitWet,.87);assert.equal(resume.self.bootWet,.94);
  const retry=await api('sync',{token:a.token,revive:0,action:{seq:7,kind:'collect',id:0}});
  assert.deepEqual(retry.ack,first.ack);assert.equal(retry.totals.fiber,1);
  const bResume=await api('sync',{token:b.token,revive:-1});
  assert.equal(bResume.self.downed,true);assert.equal(bResume.self.suitWet,0);assert.equal(bResume.self.bootWet,0);
  assert.equal(bResume.members[0].id,a.id);
  now+=30000;assert.equal((await api('sync',{token:b.token,revive:-1})).self.downed,false);
  await close();
  fs.writeFileSync(savePath,'{broken');
  assert.throws(()=>createService({savePath}));
  assert.equal(fs.readFileSync(savePath,'utf8'),'{broken');
  console.log('Persistência: arquivo atômico, restauração de salas e tokens, posição/ação idempotente, resgate e arquivo corrompido preservado');
 }finally{if(server)await close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
