// node tests/energia.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const old={kind:'Abrigo',x:0,z:14,heading:.63,foundation:true};
state.builds=[old];makeWorld();
let home=state.builds[0],p=home.power;
assert.equal(p.charge,54);
assert.equal(p.mode,'auto');
assert.equal(p.tick,240);
assert.ok(p.cut===false);
function at(time,charge,mode='on',cut=false){
 state.calendar=time;
 Object.assign(p,{tick:time,charge,mode,cut});
}
function elapsed(seconds){
 state.calendar+=seconds;tendAll();
}
function stand(){
 [state.x,state.z]=sitePoint(home,0,0);
 state.y=supportAt(state.x,state.z)+1.68;
 state.pitch=0;state.yaw=home.heading;
}
function action(label){return buttons.findLast(b=>b.textContent.startsWith(label))}
const samples=[solarReading(0),solarReading(240)];
assert.equal(samples[0].generation,0);
assert.ok(samples[1].generation>5);
assert.ok(samples[0].daylight<samples[1].daylight);
// Manual modes drive both the shader and the fixture mesh.
at(0,54);stand();inventory();action('Energia do abrigo').onclick();
action('Desligar luminária').onclick();assert.equal(p.mode,'off');
assert.equal(actualLamp(home),0);
const values={};
gl.uniform1f=(name,v)=>{values[name]=v};
Object.assign(loc,{cabinLamp:'lamp',cabinFade:'fade'});
lightShelter(camera().eye);assert.equal(values.lamp,0);
cursor=0;drawShelterLamp(cabins[0]);
for(let i=9;i<cursor;i+=10)assert.equal(vertices[i],8);
cursor=0;
action('Ligar luminária').onclick();action('Voltar').onclick();play();
assert.equal(p.mode,'on');lightShelter(camera().eye);assert.equal(values.lamp,1);
cursor=0;drawShelterLamp(cabins[0]);
for(let i=9;i<cursor;i+=10)assert.equal(vertices[i],4);
cursor=0;
// Charging and consumption are monotonic and do not depend on visibility.
at(0,54);
state.x=0;state.z=30;state.y=1.68;state.yaw=PI;
assert.ok(!inView(viewingVolume(camera()),home.x,cabins[0].eave+.22,home.z,.18));
elapsed(60);
assert.ok(abs(p.charge-(54-60*7*24/480))<1e-8);
const once=p.charge;tendAll();assert.equal(p.charge,once);
at(0,54,'off');elapsed(60);assert.equal(p.charge,54);
at(220,5,'off');elapsed(20);assert.ok(p.charge>5);
at(220,71.99,'off');elapsed(20);assert.equal(p.charge,shelterCapacity);
// Recharge must reach the restart threshold before the lamp can draw again.
at(0,1.8,'on');elapsed(100);
assert.ok(p.cut&&p.charge===0&&actualLamp(home)===0);
at(121,.05,'on',true);elapsed(1);
assert.ok(p.cut&&actualLamp(home)===0);
elapsed(60);assert.ok(!p.cut&&actualLamp(home)>0);
// Changes of environment are independent of the island's weather and power.
at(0,50);state.zone=1;makeWorld();
elapsed(30);assert.ok(abs(p.charge-39.5)<1e-8);
save();state=read('renascer.coral1');home=state.builds[0];p=home.power;
assert.equal(p.mode,'on');assert.equal(p.tick,30);
assert.ok(abs(p.charge-39.5)<1e-8);
state.zone=0;makeWorld();stand();play();
// Normal rest performs the same power integration as elapsed world time.
const snapshot=JSON.stringify(p),oldCalendar=state.calendar;
weatherPanel();action('Descansar até as 7h').onclick();
const rest=JSON.stringify(p),newCalendar=state.calendar;
Object.assign(p,JSON.parse(snapshot));state.calendar=oldCalendar;
while(state.calendar<newCalendar)elapsed(1);
assert.equal(JSON.stringify(p),rest);
assert.ok(read('renascer.coral1').builds[0].foundation);
// Auto mode responds to night and bright weather without moving geometry.
at(0,60,'auto');assert.ok(actualLamp(home)>.9);
at(240,60,'auto');assert.ok(actualLamp(home)<.2);
assert.equal(p.tick,240);
// The hand presses a real switch before the lamp changes, on PC or touch.
for(const [w,h] of [[390,844],[960,540]]){
 innerWidth=w;innerHeight=h;resize();
 resetMotion();
 [state.x,state.z]=sitePoint(home,-.58,.33);
 state.y=supportAt(state.x,state.z)+1.68;
 const item=stations.find(i=>i.part==='power');
 const [x,y,z]=sub(item.point,[state.x,state.y,state.z]);
 state.yaw=atan2(x,-z);state.pitch=atan2(y,hypot(x,z));
 update(.03);hud();
 assert.equal(stationTarget()?.part,'power');
 const was=p.mode;
 if(w===390)$('act').onclick();else window.onkeydown({code:'KeyE'});
 assert.equal(motion.task?.part,'power');
 update(.34);assert.equal(p.mode,was);
 cursor=0;firstPersonHands();
 const aim=viewPoint(camera(),item.point);
 let gap=Infinity;
 for(let i=0;i<cursor;i+=10)gap=min(gap,hypot(...sub(vertices.subarray(i,i+3),aim)));
 assert.ok(gap<.012,gap);cursor=0;
 update(.06);assert.ok(motion.task.done);
 assert.notEqual(p.mode,was);update(.7);
}
assert.equal(read('renascer.coral1').builds[0].power.mode,p.mode);
`);
console.log('Energia dos abrigos, geração, bateria, iluminação, modos, descanso e persistência OK');

// Power distribution, protected reserve, and emergency release.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();state.calendar=0;
state.builds=[{kind:'Abrigo',x:0,z:14,heading:.63,foundation:true,kitchen:{side:1},shutters:{closed:true}}];
makeWorld();play();
let home=state.builds[0],p=home.power,k=home.kitchen;
function at(time,charge,cut=false){
 state.calendar=time;
 Object.assign(p,{tick:time,charge,mode:'off',cut});
}
function elapsed(seconds){state.calendar+=seconds;tendAll()}
function stand(){
 [state.x,state.z]=sitePoint(home,0,0);
 state.y=supportAt(state.x,state.z)+1.68;state.yaw=home.heading;state.pitch=0;
}
function action(label){return buttons.findLast(b=>b.textContent.startsWith(label))}
stand();at(0,10.5);state.fruit=4;
kitchenPanel(home);const startRecipe=action('Preparar ração');
startRecipe.onclick();startRecipe.onclick();
assert.equal(state.fruit,2);assert.equal(k.remaining,30);
const captureSteam=gl.bufferData;
let steamVertices=0;
gl.bufferData=(target,data,...args)=>{
 for(let i=9;i<data.length;i+=10)if(data[i]===35)steamVertices++;
 captureSteam(target,data,...args);
};
const vent=cabins[0].steam;
const delta=sub(vent,[state.x,state.y,state.z]);
state.yaw=atan2(delta[0],-delta[2]);state.pitch=atan2(delta[1],hypot(delta[0],delta[2]));
drawBreath(viewingVolume(camera()));assert.ok(steamVertices>0);
elapsed(15);
assert.equal(k.remaining,25);
assert.equal(cookingStatus(k),'Sem energia');
steamVertices=0;drawBreath(viewingVolume(camera()));assert.equal(steamVertices,0);
assert.ok(abs(p.charge-kitchenReserve)<1e-8);
assert.ok(!stations.some(q=>q.part==='kitchen'));
save();state=read('renascer.coral1');home=state.builds[0];p=home.power;k=home.kitchen;makeWorld();stand();
assert.equal(k.remaining,25);assert.equal(state.fruit,2);
// A sunny interval charges the battery and resumes the same batch.
at(220,6);
elapsed(100);
assert.equal(k.remaining,0);assert.equal(cookingStatus(k),'Pronta');
assert.ok(stations.some(q=>q.part==='kitchen'));
kitchenPanel(home);const collect=action('Recolher ração');collect.onclick();collect.onclick();
assert.equal(state.rations,1);assert.equal(cookingStatus(k),'Livre');assert.equal(state.fruit,2);
// A batch that has never heated can be cancelled with the ingredients returned.
at(0,0,true);stand();kitchenPanel(home);action('Preparar ração').onclick();
assert.equal(cookingStatus(k),'Sem energia');assert.equal(state.fruit,0);
kitchenPanel(home);const cancel=action('Cancelar preparo');cancel.onclick();cancel.onclick();
assert.equal(state.fruit,2);assert.equal(cookingStatus(k),'Livre');
// Old saves retain their already scheduled completion.
k.readyAt=state.calendar+3;elapsed(3);
assert.equal(cookingStatus(k),'Pronta');
assert.ok(claimStation(home,'kitchen'));assert.equal(state.rations,2);
assert.equal(p.charge,0);
// Mechanical opening works without battery or electronic motor.
stand();assert.ok(switchShutters(home));assert.ok(home.shutters.manual);
update(1.12);assert.ok(home.shutters.phase>.45&&home.shutters.phase<.6);
save();state=read('renascer.coral1');home=state.builds[0];p=home.power;makeWorld();
assert.ok(home.shutters.manual);
state.zone=1;makeWorld();assert.equal(movingShutters.length,1);
update(1.4);assert.deepEqual(home.shutters,{closed:false});
assert.equal(movingShutters.length,0);
state.zone=0;makeWorld();stand();assert.ok(!switchShutters(home));assert.equal(p.charge,0);
assert.deepEqual(home.shutters,{closed:false});
// Once charged the motor consumes the correct fraction of energy.
at(0,10);
assert.ok(switchShutters(home));assert.ok(abs(p.charge-(10-shutterWh))<1e-8);
update(.56);
const fraction=home.shutters.phase,before=p.charge;
assert.ok(switchShutters(home));
assert.ok(abs(p.charge-(before-shutterWh*fraction))<1e-8);
update(.7);assert.deepEqual(home.shutters,{closed:false});
// Sleeping settles a prepaid motion even though no frame was rendered.
stand();assert.ok(switchShutters(home));
weatherPanel();action('Descansar até as 7h').onclick();
assert.deepEqual(home.shutters,{closed:true});assert.equal(movingShutters.length,0);
// Last motor joules cut the circuit; opening still works without drawing more.
at(0,shutterWh);
stand();assert.ok(switchShutters(home));assert.ok(p.cut&&p.charge===0);
assert.ok(!home.shutters.manual);update(1.2);
assert.deepEqual(home.shutters,{closed:false});
assert.ok(!switchShutters(home));
`);
console.log('Distribuição de energia, pausa da cozinha, recuperação e abertura mecânica OK');
