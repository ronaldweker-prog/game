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
