'use strict';
// Serviço local opcional. Não exige contas, dependências ou hospedagem.
// O modo campanha continua sendo um ficheiro HTML autónomo.
const http = require('node:http');
const {randomBytes} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {isIP}=require('node:net');
const PORT = 8080, MAX_ROOMS = 32, MAX_PLAYERS = 4;
const DEPOTS = [[-1,12,0],[3,11,1],[5,8,0],[1,6,1],[-3,5,0],[9,5,0],[-8,9,1],[-7,1,0],[8,1,1],[0,-2,0],[-2,-5,0],[8,-6,1]];
const GOAL = {fiber:5,alloy:4};
// A separate, room-bound economy. It never reads or writes campaign saves.
const SUPPLY = Object.freeze({x:7,z:15,radius:2.8});
const SHOP = Object.freeze({cable:4,beacon:6});
function migrateSupply(m){
 if(m.credits===undefined)m.credits=0;
 if(m.equipment===undefined)m.equipment={cable:false,beacon:false};
 if(m.rewarded===undefined)m.rewarded=[];
 if(!Number.isSafeInteger(m.credits)||m.credits<0||m.credits>40||
    !m.equipment||typeof m.equipment.cable!=='boolean'||typeof m.equipment.beacon!=='boolean'||
    !Array.isArray(m.rewarded)||m.rewarded.length>3||new Set(m.rewarded).size!==m.rewarded.length||
    m.rewarded.some(id=>typeof id!=='string'||!(/^[a-f0-9]{12}$/).test(id)))throw Error('Suprimentos persistidos inválidos.');
}
const codeAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => Array.from(randomBytes(8),v=>codeAlphabet[v%codeAlphabet.length]).join('');
const token = () => randomBytes(24).toString('hex');
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const number = (v,a,b,f=0)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,a,b):f;
const angle = v=>Math.atan2(Math.sin(number(v,-1e7,1e7)),Math.cos(number(v,-1e7,1e7)));
// Reject DNS-rebinding hosts: clients use the IP printed by the service.
function localHost(value){
 try{
  const host=new URL('http://'+value).hostname;
  if(host==='localhost'||host==='[::1]')return true;
  if(isIP(host)!==4)return false;
  const [a,b]=host.split('.').map(Number);
  return a===127||a===10||a===192&&b===168||a===172&&b>=16&&b<=31||a===169&&b===254;
 }catch{return false}
}
const spawn = slot=>({x:(slot-1.5)*.85,y:3,z:16.8,yaw:0,pitch:-.14,dive:0,crouch:0,pace:0,air:0,phase:0,stroke:0,effort:0,vertical:0,run:0,suitWet:0,bootWet:0});
function appearance(v,slot){
 const q=v&&typeof v==='object'?v:{};
 return {skin:Math.floor(number(q.skin,0,3,1)),hair:Math.floor(number(q.hair,0,3)),eyes:Math.floor(number(q.eyes,0,3)),style:Math.floor(number(q.style,0,2)),trim:Math.floor(number(q.trim,0,3,slot)),sealed:q.sealed===true};
}
function createService({now=Date.now,savePath=null,html=()=>fs.readFileSync(path.join(__dirname,'index.html'))}={}){
 const rooms=new Map(),sessions=new Map(),creation=new Map();
 // Successful collection cues live only in memory; room files stay compatible.
 const recentPickups=new WeakMap(),recentRescues=new WeakMap();
 const retention=7*24*60*60e3;
 let lastSave=-Infinity,durable=true;
 if(savePath&&fs.existsSync(savePath)){
  const saved=JSON.parse(fs.readFileSync(savePath,'utf8'));
  if(saved.version!==1||!Array.isArray(saved.rooms)||saved.rooms.length>MAX_ROOMS)throw Error('Arquivo de expedições inválido; preserve-o para recuperação.');
  for(const raw of saved.rooms){
   if(!/^[A-Z2-9]{8}$/.test(raw.code)||rooms.has(raw.code)||!Number.isFinite(raw.start)||!Number.isFinite(raw.last)||!Array.isArray(raw.loot)||raw.loot.some(i=>!Number.isInteger(i)||!DEPOTS[i])||!Array.isArray(raw.members)||raw.members.length>MAX_PLAYERS)throw Error('Sala persistida inválida.');
   const r={...raw,loot:new Set(raw.loot),members:new Map()};
   const slots=new Set();
   for(const m of raw.members){
    if(typeof m.id!=='string'||!(/^[0-9a-f]{48}$/).test(m.token)||sessions.has(m.token)||r.members.has(m.id)||!Number.isInteger(m.slot)||m.slot<0||m.slot>=MAX_PLAYERS||slots.has(m.slot)||!Number.isFinite(m.seen)||!Number.isFinite(m.revive)||!m.pose||!Object.values(m.pose).every(Number.isFinite)||!m.look)throw Error('Tripulante persistido inválido.');
    migrateSupply(m);m.pose={stroke:0,effort:0,vertical:0,...m.pose,suitWet:number(m.pose.suitWet,0,1),bootWet:number(m.pose.bootWet,0,1)};slots.add(m.slot);delete m.lastSync;r.members.set(m.id,m);sessions.set(m.token,{r,m});
   }
   rooms.set(r.code,r);
  }
 }
 function persist(force=false){
  if(!savePath||!force&&now()-lastSave<3000)return durable;
  try{
   fs.mkdirSync(path.dirname(savePath),{recursive:true,mode:0o700});
   const contents=JSON.stringify({version:1,rooms:[...rooms.values()].map(r=>({...r,loot:[...r.loot],members:[...r.members.values()]}))});
   fs.writeFileSync(savePath+'.tmp',contents,{mode:0o600});fs.renameSync(savePath+'.tmp',savePath);
   lastSave=now();durable=true;
  }catch(e){if(durable)console.error('Não foi possível salvar expedições:',e.message);durable=false;}
  return durable;
 }
 const cleanup=()=>{
  const t=now();
  for(const [code,r] of rooms){
   if(t-r.last>retention){
    for(const m of r.members.values())sessions.delete(m.token);
    rooms.delete(code);
   }
  }
  for(const [ip,v] of creation)if(t-v.start>60000)creation.delete(ip);
 };
 const totals=r=>{let fiber=0,alloy=0;for(const i of r.loot)DEPOTS[i][2]?alloy++:fiber++;return {fiber,alloy}};
 function recover(m,by,automatic){
  m.downed=false;m.until=0;m.revive++;m.recoveredBy=by;
  if(automatic)m.pose=spawn(m.slot);
 }
 function tick(r){
  const t=now();
  for(const m of r.members.values())if(m.downed&&m.until<=t)recover(m,null,true);
 }
 function pickupCue(m,t){
  const cue=recentPickups.get(m),age=cue?(t-cue.at)/1000:Infinity;
  return cue&&!m.downed&&age>=0&&age<1?{seq:cue.seq,id:cue.id,age}:null;
 }
 function rescueCue(r,m,t){
  const cue=recentRescues.get(m),age=cue?(t-cue.at)/1000:Infinity;
  const target=cue&&r.members.get(cue.target);
  return target&&!target.downed&&!m.downed&&age>=0&&age<1.4?{seq:cue.seq,target:cue.target,cable:cue.cable,age}:null;
 }
 function snapshot(r,m){
  const t=now();tick(r);
  return {code:r.code,id:m.id,slot:m.slot,calendar:240+(t-r.start)/1000,loot:[...r.loot].sort((a,b)=>a-b),totals:totals(r),goal:GOAL,done:r.done,supply:SUPPLY,shop:SHOP,
   self:{...m.pose,look:m.look,lastSeq:m.lastAction?.seq||0,downed:m.downed,remaining:m.downed?Math.max(0,Math.ceil((m.until-t)/1000)):0,revive:m.revive,recoveredBy:m.recoveredBy,fiber:m.fiber,alloy:m.alloy,rescues:m.rescues,credits:m.credits,equipment:{...m.equipment},rescue:rescueCue(r,m,t)},
   members:[...r.members.values()].filter(p=>p.id!==m.id&&t-p.seen<5000).map(p=>({id:p.id,slot:p.slot,...p.pose,look:p.look,downed:p.downed,fiber:p.fiber,alloy:p.alloy,rescues:p.rescues,equipment:{...p.equipment},pickup:pickupCue(p,t),rescue:rescueCue(r,p,t)}))};
 }
 function join(r,v){
  if(r.members.size>=MAX_PLAYERS){
   const inactive=[...r.members.values()].filter(p=>now()-p.seen>120000).sort((a,b)=>a.seen-b.seen)[0];
   if(!inactive)return {error:'Sala cheia (4 tripulantes).'};
   sessions.delete(inactive.token);r.members.delete(inactive.id);
  }
  const used=new Set([...r.members.values()].map(p=>p.slot));let slot=0;while(used.has(slot))slot++;
  const m={id:token().slice(0,12),token:token(),slot,pose:spawn(slot),look:appearance(v.look,slot),seen:now(),lastPose:now(),fiber:0,alloy:0,rescues:0,downed:false,until:0,revive:0,recoveredBy:null,lastAction:null,credits:0,equipment:{cable:false,beacon:false},rewarded:[]};
  r.members.set(m.id,m);sessions.set(m.token,{r,m});r.last=now();
  return {token:m.token,slot,...snapshot(r,m)};
 }
 function pose(m,v,t){
  if(!v||typeof v!=='object'||m.downed)return;
  const p=m.pose,x=number(v.x,-240,240,p.x),y=number(v.y,-20,40,p.y),z=number(v.z,-240,240,p.z);
  // Guard against corrupt packets and teleport-sized deltas. Physics is
  // client-side in this private cooperative mode, not anti-cheat.
  const elapsed=clamp((t-m.lastPose)/1000,.05,10);
  if(Math.hypot(x,z)<35&&Math.hypot(x-p.x,y-p.y,z-p.z)<=8.5*elapsed+3){
   m.pose={x,y,z,yaw:angle(v.yaw),pitch:number(v.pitch,-1.35,1.26),dive:number(v.dive,0,1),crouch:number(v.crouch,0,1),pace:number(v.pace,0,1),air:number(v.air,0,1),phase:angle(v.phase),stroke:angle(v.stroke),effort:number(v.effort,0,1),vertical:number(v.vertical,-5,5),run:number(v.run,0,1),suitWet:number(v.suitWet,0,1),bootWet:number(v.bootWet,0,1)};
   m.lastPose=t;
  }
 }
 function act(r,m,a){
  if(!a||!Number.isSafeInteger(a.seq)||a.seq<1)return null;
  if(m.lastAction&&a.seq<=m.lastAction.seq)return m.lastAction.seq===a.seq?m.lastAction:{seq:a.seq,ok:false,reason:'Ação antiga.'};
  const out={seq:a.seq,kind:a.kind,ok:false,reason:'Ação indisponível.'};
  if(m.downed)out.reason='Aguarde o resgate.';
  else if(r.done&&a.kind!=='rescue')out.reason='Expedição concluída.';
  else if(a.kind==='collect'){
   const d=DEPOTS[a.id];
   if(!Number.isInteger(a.id)||!d)out.reason='Depósito inválido.';
   else if(r.loot.has(a.id))out.reason='Outro tripulante já recolheu.';
   else if(Math.hypot(d[0]-m.pose.x,d[1]-m.pose.z)>4.1||m.pose.y<.4||m.pose.dive>.2)out.reason='Aproxime-se do depósito.';
   else{r.loot.add(a.id);d[2]?m.alloy++:m.fiber++;m.credits+=2;out.ok=true;out.id=a.id;out.reward=2;out.reason='';recentPickups.set(m,{seq:a.seq,id:a.id,at:now()});}
  }else if(a.kind==='rescue'){
   const p=r.members.get(a.id);
   if(!p||p===m||!p.downed||now()-p.seen>5000)out.reason='Tripulante indisponível.';
   else if(Math.hypot(p.pose.x-m.pose.x,p.pose.y-m.pose.y,p.pose.z-m.pose.z)>(m.equipment.cable?4.5:3.2))out.reason='Aproxime-se para resgatar.';
   else{recover(p,m.id,false);m.rescues++;
    recentRescues.set(m,{seq:a.seq,target:p.id,cable:m.equipment.cable===true,at:now()});
    // A given teammate pays once, and only three distinct rewards are possible.
    if(!r.done&&m.rewarded.length<3&&!m.rewarded.includes(p.id)){m.rewarded.push(p.id);m.credits+=3;out.reward=3}
    out.ok=true;out.reason='';
   }
  }else if(a.kind==='buy'){
   const id=a.id;
   if(id!=='cable'&&id!=='beacon')out.reason='Equipamento inválido.';
   else if(Math.hypot(m.pose.x-SUPPLY.x,m.pose.z-SUPPLY.z)>SUPPLY.radius||m.pose.y<.4||m.pose.y>5||m.pose.dive>.2)out.reason='Vá ao terminal de suprimentos.';
   else if(m.equipment[id])out.reason='Equipamento já instalado.';
   else if(m.credits<SHOP[id])out.reason='Fichas insuficientes.';
   else{m.credits-=SHOP[id];m.equipment[id]=true;out.ok=true;out.id=id;out.reason='';}
  }else if(a.kind==='deliver'){
   const n=totals(r);
   if(n.fiber<GOAL.fiber||n.alloy<GOAL.alloy)out.reason='Faltam materiais para a expedição.';
   else if(Math.hypot(m.pose.x+4,m.pose.z-10)>3.4||m.pose.y<.4)out.reason='Vá ao ponto de extração.';
   else{r.done=true;out.ok=true;out.reason='';}
  }
  return m.lastAction=out;
 }
 function handle(route,v,ip){
  cleanup();const t=now();
  if(!v||typeof v!=='object'||Array.isArray(v))return {error:'Pedido inválido.'};
  if(route==='create'||route==='join'){
   const attempt=creation.get(ip)||{start:t,count:0};attempt.count++;creation.set(ip,attempt);
   if(attempt.count>24)return {error:'Aguarde um minuto antes de tentar novamente.'};
   if(route==='join'){
    const code=typeof v.code==='string'?v.code.toUpperCase().trim():'';
    const r=rooms.get(code);return r?join(r,v):{error:'Sala não encontrada. Confira o código.'};
   }
   if(rooms.size>=MAX_ROOMS)return {error:'Limite de salas alcançado.'};
   let code;do{code=makeCode()}while(rooms.has(code));
   const r={code,start:t,last:t,members:new Map(),loot:new Set(),done:false};rooms.set(code,r);
   return join(r,v);
  }
  const session=typeof v.token==='string'&&sessions.get(v.token);
  if(!session)return {error:'Sessão expirada. Entre novamente.',expired:true};
  const {r,m}=session;
  if(route==='leave'){r.members.delete(m.id);sessions.delete(m.token);r.last=t;return {left:true};}
  if(route!=='sync')return {error:'Operação inválida.'};
  if(m.lastSync!=null&&t-m.lastSync<50)return {...snapshot(r,m),ack:null};
  m.lastSync=t;tick(r);
  // After a revive, do not accept an old downed/position packet. The
  // client must acknowledge the new generation first.
  if(v.revive===m.revive){
   pose(m,v.pose,t);
   if(v.down===true&&!m.downed){m.downed=true;m.until=t+(m.equipment.beacon?14000:25000);}
  }
  m.seen=t;r.last=t;
  const ack=v.revive===m.revive?act(r,m,v.action):null;
  return {...snapshot(r,m),ack};
 }
 function json(res,status,data){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));
 }
 const server=http.createServer(async(req,res)=>{
  const url=(req.url||'').split('?')[0];
  if(!localHost(req.headers.host))return json(res,403,{error:'Use o endereço local do servidor.'});
  if(req.method==='GET'&&(url==='/'||url==='/index.html')){
   try{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});res.end(html());}
   catch{res.end('Arquivo indisponível.')}
   return;
  }
  if(req.method!=='POST'||!/^\/coop\/(create|join|sync|leave)$/.test(url))return json(res,404,{error:'Rota não encontrada.'});
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return json(res,415,{error:'Envie JSON.'});
  if(req.headers.origin){
   let origin;try{origin=new URL(req.headers.origin)}catch{return json(res,403,{error:'Origem inválida.'});}
   if(origin.host!==req.headers.host||!['http:','https:'].includes(origin.protocol))return json(res,403,{error:'Origem inválida.'});
  }
  let size=0,body='';
  try{
   for await(const chunk of req){size+=chunk.length;if(size>4096){json(res,413,{error:'Pedido demasiado grande.'});return;}body+=chunk;}
   const data=JSON.parse(body),route=url.slice(6);const value=handle(route,data,req.socket.remoteAddress||'local');
   if(!value.error&&savePath)value.durable=persist(route!=='sync'||!!data.action||data.down===true||data.revive!==value.self?.revive);
   json(res,value.expired?401:200,value);
  }catch{if(!res.headersSent)json(res,400,{error:'Pedido inválido.'});}
 });
 server.requestTimeout=10000;
 server.on('close',()=>persist(true));
 return {server,rooms,sessions};
}
if(require.main===module){
 const lan=process.argv.includes('--lan'),port=Number(process.env.PORT||PORT);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT inválida');
 createService({savePath:path.join(__dirname,'.renascer-coop','rooms.json')}).server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  console.log('RENASCER: http://localhost:'+port);
  if(lan){
   const {networkInterfaces}=require('node:os');
   for(const list of Object.values(networkInterfaces()))for(const i of list||[])if(i.family==='IPv4'&&!i.internal)console.log('Rede local: http://'+i.address+':'+port);
   console.log('Use apenas uma rede privada de confiança. Não exponha a porta à internet.');
  }
 });
}
module.exports={createService,DEPOTS,GOAL,SUPPLY,SHOP};
