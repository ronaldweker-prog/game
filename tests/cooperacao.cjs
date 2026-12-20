'use strict';
// Real HTTP traffic against two independent game VMs plus extra clients.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createService,DEPOTS,GOAL,SUPPLY,SHOP}=require('../coop-server.cjs');
const page=fs.readFileSync(require.resolve('../index.html'),'utf8');
const script=page.split('<script>')[1].split('</script>')[0];
function game(origin,session={}){
 const noop=()=>{},elements={},buttons=[],storage={};
 const gl=new Proxy({createBuffer:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
  bufferData:(_,a)=>assert.ok(a.every(Number.isFinite)),bufferSubData:(_,off,a)=>assert.ok(a.every(Number.isFinite))},
  {get:(o,k)=>o[k]??noop});
 function element(){return {value:'',style:{setProperty:noop},classList:{toggle:noop},appendChild:b=>buttons.push(b),insertAdjacentHTML:noop,getContext:()=>gl,setPointerCapture:noop}}
 const ctx=vm.createContext({assert,console,buttons,storage,innerWidth:390,innerHeight:844,matchMedia:()=>({matches:true}),navigator:{maxTouchPoints:1},requestAnimationFrame:noop,document:{createElement:element,getElementById:id=>elements[id]??=element()},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},sessionStorage:{getItem:k=>session[k],setItem:(k,v)=>session[k]=v,removeItem:k=>delete session[k]},fetch:(url,options)=>fetch(origin+url,{...options,headers:{...options.headers,Connection:"close"}}),AbortController,setTimeout,clearTimeout});
 ctx.window=ctx;
 vm.runInContext(script,ctx);
 return {eval:s=>vm.runInContext(s,ctx),storage,session};
}
(async()=>{
 let now=1e6;
 const {server}=createService({now:()=>now});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const api=async(route,data,headers={})=>{
  const res=await fetch(origin+'/coop/'+route,{method:'POST',headers:{'Content-Type':'application/json',Connection:'close',...headers},body:JSON.stringify(data)});
  return {status:res.status,...await res.json()};
 };
 try{
  const served=await fetch(origin+'/');
  assert.equal(served.status,200);assert.match(await served.text(),/Expedição cooperativa/);
  assert.equal((await fetch(origin+'/coop-server.cjs')).status,404);
  assert.equal((await api('create',{}, {Origin:'https://example.org'})).status,403);
  assert.equal((await api('sync',{token:'not-a-session'})).status,401);
  assert.equal((await api('create',{long:'x'.repeat(5000)})).status,413);
  const A=game(origin),B=game(origin);
  const old=A.eval(`state=fresh();state.stage=4;state.fiber=17;state.alloy=19;state.x=9;state.z=3;state.look={...basicLook,trim:2};save();const solo=state;const existing=storage['renascer.coral1'];screen('home');coopMenu();existing`);
  const oldB=B.eval(`state=fresh();state.stage=7;state.zone=2;state.fiber=57;save();const solo=state;const existing=storage['renascer.coral1'];screen('home');coopMenu();existing`);
  assert.equal(await A.eval("coopConnect('create')"),true);
  const code=A.eval('coop.code');
  assert.match(code,/^[A-Z2-9]{8}$/);
  B.eval("$('coopcode').value="+JSON.stringify(code));
  assert.equal(await B.eval("coopConnect('join')"),true);
  assert.equal(B.eval('coop.code'),code);
  assert.equal(A.eval('state.zone'),0);assert.equal(B.eval('state.zone'),0);
  assert.equal(A.eval('state.stage'),3);
  assert.deepEqual(JSON.parse(A.eval('JSON.stringify(resources.slice(0,12))')),DEPOTS);
  assert.deepEqual(JSON.parse(A.eval('JSON.stringify(coopSupply)')),SUPPLY);
  assert.deepEqual(JSON.parse(A.eval('JSON.stringify(coopPrices)')),SHOP);
  const at=(g,x,z)=>g.eval(`state.x=${x};state.z=${z};state.y=supportAt(state.x,state.z)+1.68;state.yaw=0;motion.dive=0;swimming=false;motion.vx=motion.vz=0`);
  let frame=0;
  const sync=async(...games)=>{
   now+=500;frame+=500;
   await Promise.all(games.map(g=>g.eval(`coop.next=0;coopPoll(${frame})`)));
  };
  await sync(A,B);
  assert.equal(A.eval('coop.peers.size'),1);assert.equal(B.eval('coop.peers.size'),1);
  // Shared character geometry is finite, visible, and has a bounded budget.
  A.eval(`const peer=[...coop.peers.values()][0];cursor=0;drawCoopAvatar(peer);assert.ok(cursor>0&&cursor<350000&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;peer.pose.dive=.85;drawCoopAvatar(peer);assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;peer.pose={...peer.target,downed:true};drawCoopAvatar(peer);assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0`);
  B.eval("motion.stroke=1.7;motion.effort=.8;motion.vertical=.4");
  await sync(B);await sync(A);
  A.eval("coopInterpolate(1);const swimmer=[...coop.peers.values()][0];assert.ok(abs(swimmer.pose.stroke-1.7)<.01&&abs(swimmer.pose.effort-.8)<.01);swimmer.pose.dive=1;cursor=0;drawCoopAvatar(swimmer);const swimMesh=vertices.slice(0,cursor);swimmer.pose.stroke=2.7;cursor=0;drawCoopAvatar(swimmer);assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));assert.notDeepEqual(swimMesh,vertices.subarray(0,cursor));cursor=0");
  // Wet gear is independent per explorer and follows the actual HTTP pose.
  B.eval("state.suitWet=.82;state.bootWet=.94");
  await sync(B);await sync(A);
  A.eval(`{
   const p=[...coop.peers.values()][0];
   const slot=p.pose.slot;
   assert.ok(p.target.suitWet>.81&&p.target.bootWet>.93);
   assert.equal(moistureValue(state.suitWet),0);
   coopInterpolate(.05);assert.ok(p.pose.suitWet>0&&p.pose.suitWet<p.target.suitWet);
   coopInterpolate(1);assert.ok(abs(p.pose.bootWet-.94)<.002);
   const savedPose={...p.pose};
   Object.assign(p.pose,{dive:0,downed:false,crouch:0,run:0,pace:.75,air:0,phase:PI*.6,yaw:0});
   p.pose.x=0;p.pose.z=18;p.pose.y=supportAt(0,18)+1.68;
   cursor=0;drawCoopAvatar(p);
   let tagged=0;for(let i=9;i<cursor;i+=10)if(floor(vertices[i])===52+slot)tagged++;
   assert.ok(tagged>1000);assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
   cursor=0;motion.bootPrints.length=0;
   peerWetEffects(p,0,p.pose.y,18.1,PI*.4,.1);
   assert.equal(motion.bootPrints.length,1);
   peerWetEffects(p,0,p.pose.y,18.1,PI*.6,.1);
   assert.equal(motion.bootPrints.length,1);
   motion.waterRings.length=0;motion.waterCooldown=.09;
   // Select water close to the expedition boundary, and hold camera elsewhere.
   let water;for(let z=20;z<35&&!water;z+=.2)if(supportAt(0,z)<.03)water=z;
   assert.ok(water);state.x=0;state.z=water-5;
   Object.assign(p.pose,{x:0,z:water,y:1.55,dive:.45});
   peerWetEffects(p,0,1.9,water,.2,.1);
   assert.equal(motion.waterRings.length,1);assert.equal(motion.waterCooldown,.09);
   tickWaterEffects(16);assert.equal(motion.waterRings.length,0);assert.equal(motion.bootPrints.length,0);
   p.pose=savedPose;
  }`);
  // Malformed/out-of-range moisture is bounded by the server.
  now+=500;
  const normalized=await api('sync',{token:B.eval('coop.token'),revive:0,pose:{x:B.eval('state.x'),y:B.eval('state.y'),z:B.eval('state.z'),suitWet:5,bootWet:-1}});
  assert.equal(normalized.self.suitWet,1);assert.equal(normalized.self.bootWet,0);
  // Both clients attempt the same deposit through the game's real action.
  at(A,-1,12);at(B,-1,12);await sync(A,B);
  A.eval("coopInteract();assert.equal(coop.action.kind,'collect')");
  B.eval("coopInteract();assert.equal(coop.action.kind,'collect')");
  await sync(A,B);await sync(A,B);
  assert.equal(A.eval('coop.totals.fiber'),1);assert.equal(B.eval('coop.totals.fiber'),1);
  assert.equal(A.eval('state.fiber')+B.eval('state.fiber'),1);
  assert.equal(A.eval('coop.credits')+B.eval('coop.credits'),2);
  assert.equal(A.eval('state.loot.includes(0)'),true);
  assert.equal(B.eval('state.loot.includes(0)'),true);
  // A timed rescue is performed by the second client, not a local respawn.
  A.eval("state.hp=0;update(.016);assert.equal(coop.localDown,true)");
  await sync(A,B);await sync(B);
  assert.equal(B.eval('[...coop.peers.values()][0].target.downed'),true);
  B.eval('coopInterpolate(1);coopInteract();assert.equal(coop.action.kind,"rescue")');
  await sync(B);await sync(A,B);
  assert.equal(A.eval('coop.localDown'),false);assert.equal(A.eval('state.hp'),55);
  assert.equal(B.eval('coop.rescues'),1);
  // Second currency: earn from an actual rescue and a distinct deposit,
  // then purchase through the physical terminal's real touch button.
  assert.ok(B.eval('coop.credits')>=3);
  at(B,5,8);now+=1500;await sync(B);
  B.eval("coopInteract();assert.equal(coop.action.kind,'collect');assert.equal(coop.action.id,2)");
  await sync(B);await sync(A);
  const credits=B.eval('coop.credits');assert.ok(credits>=5);
  assert.equal(B.eval("coopSupplyNear()"),false);
  B.eval("coopSupplyPanel();assert.ok(buttons.filter(x=>x.textContent?.startsWith('Cabo de resgate ·')).at(-1).disabled);play()");
  at(B,7,16.3);now+=1600;await sync(B);
  assert.ok(B.eval('coopSupplyNear()'));
  B.eval("hud();assert.ok($('act').textContent.includes('Suprimentos'));$('act').onclick();assert.equal(mode,'panel');const purchase=buttons.filter(x=>x.textContent==='Cabo de resgate · 4 fichas').at(-1);assert.ok(!purchase.disabled);purchase.onclick();assert.equal(coop.action.kind,'buy')");
  await sync(B);assert.equal(B.eval('coop.equipment.cable'),true);
  assert.equal(B.eval('coop.credits'),credits-4);
  await sync(A);
  A.eval("{const p=[...coop.peers.values()][0];assert.equal(p.target.equipment.cable,true);cursor=0;drawCoopAvatar(p);const bought=cursor;assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));p.target={...p.target,equipment:{cable:false,beacon:false}};cursor=0;drawCoopAvatar(p);assert.ok(cursor<bought);cursor=0;}");

  B.eval("assert.ok(buttons.filter(x=>x.textContent==='Instalado').at(-1).disabled);play()");
  B.eval("assert.equal(storage['renascer.coral1'],existing)");
  // Gather the remainder via the actual authoritative request endpoint.
  // The UI path, movement, rendering and gesture were exercised above.
  A.eval('state.suitWet=.61;state.bootWet=.73');await sync(A);
  const AToken=A.eval('coop.token'),BToken=B.eval('coop.token');
  const resumed=game(origin,A.session);
  resumed.eval("state=fresh();state.fiber=99;save();const prior=storage['renascer.coral1'];screen('home');coopMenu()");
  now+=100;
  assert.equal(await resumed.eval("coopConnect('resume')"),true);
  assert.equal(resumed.eval('coop.token'),AToken);
  assert.equal(resumed.eval('coop.code'),code);
  assert.equal(resumed.eval('coop.seq'),A.eval('coop.seq'));
  assert.equal(resumed.eval('coop.totals.fiber'),2);
  assert.equal(resumed.eval('state.suitWet'),.61);assert.equal(resumed.eval('state.bootWet'),.73);
  resumed.eval("save();assert.equal(storage['renascer.coral1'],prior)");
  let seq=100;
  const get=async(token)=>{now+=80;return api('sync',{token,revive:0})};
  const c=await api('join',{code}),d=await api('join',{code});
  assert.ok(c.token&&d.token);
  assert.match((await api('join',{code})).error,/cheia/);
  const isolated=await api('create',{});assert.notEqual(isolated.code,code);assert.equal(isolated.loot.length,0);
  assert.match((await api('join',{code:'ZZZZZZZZ'})).error,/não encontrada/);
  const rawAction=async(id,x,z,kind='collect',subject=id)=>{
   now+=4000;return api('sync',{token:c.token,revive:0,pose:{x,y:3,z},action:{seq:++seq,kind,id:subject}});
  };
  assert.equal((await rawAction(9,0,18)).ack.ok,false);
  let winner=await rawAction(1,3,11);
  assert.equal(winner.ack.ok,true);
  now+=100;const duplicate=await api('sync',{token:c.token,revive:0,pose:{x:3,y:3,z:11},action:{seq:winner.ack.seq,kind:'collect',id:1}});
  assert.deepEqual(duplicate.ack,winner.ack);assert.equal(duplicate.totals.alloy,1);
  for(let i=3;i<DEPOTS.length;i++){
   const [x,z]=DEPOTS[i];const v=await rawAction(i,x,z);
   assert.equal(v.ack.ok,true,[i,v.ack]);
   if(v.totals.fiber>=GOAL.fiber&&v.totals.alloy>=GOAL.alloy)break;
  }
  assert.equal((await rawAction(0,12,12,'deliver')).ack.ok,false);
  const done=await rawAction(0,-4,10,'deliver');assert.equal(done.done,true);assert.equal(done.ack.ok,true);
  assert.equal((await api('sync',{token:isolated.token,revive:0})).done,false);
  // Actual timeout, with stale down packet, must revive only once.
  now+=100;let down=await api('sync',{token:d.token,revive:0,down:true});
  assert.equal(down.self.downed,true);now+=26000;
  let rescued=await api('sync',{token:d.token,revive:0,down:true});
  assert.equal(rescued.self.downed,false);assert.equal(rescued.self.revive,1);
  assert.equal(rescued.self.recoveredBy,null);
  await sync(A,B);
  assert.equal(A.eval('coop.done'),true);
  // Leaving returns the exact campaign object and original save bytes.
  const leaveA=A.eval("save();assert.equal(storage['renascer.coral1'],existing);const leaving=leaveCoop();assert.equal(state,solo);assert.equal(storage['renascer.coral1'],existing);assert.equal(mode,'home');leaving");
  const leaveB=B.eval("save();assert.equal(storage['renascer.coral1'],existing);const leaving=leaveCoop();assert.equal(state,solo);assert.equal(storage['renascer.coral1'],existing);assert.equal(mode,'home');leaving");
  assert.equal(A.storage['renascer.coral1'],old);assert.equal(B.storage['renascer.coral1'],oldB);
  const leaves=await Promise.all([leaveA,leaveB]);assert.ok(leaves.every(x=>x?.left));
  assert.equal((await get(AToken)).status,401);
  assert.equal((await get(BToken)).status,401);
  console.log('Cooperação: HTTP real, dois jogos independentes, presença/avatares, concorrência, resgate, extração, isolamento e saves preservados');
 }finally{await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
