// Run from the repository with node tests/abrigo.cjs. Exercise the actual
// inline game script with in-memory storage, DOM and audio/WebGL substitutes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const noop = () => {};
const gl = new Proxy({
 createBuffer: () => ({}), getShaderParameter: () => true, getProgramParameter: () => true,
 bufferData: (_,data) => assert.ok(data.every(Number.isFinite))
}, {get: (o,k) => o[k] ?? noop});
const elements = {}, buttons = [], storage = {};
function element(){
 return {
  style: {setProperty: noop}, classList: {toggle: noop},
  appendChild: b => buttons.push(b), insertAdjacentHTML: noop,
  getContext: () => gl, setPointerCapture: noop
 };
}
const hits = [];
const sound = {
 sampleRate: 44100, state: 'running',
 createBuffer: (_,size) => {
  const samples = new Float32Array(size);
  return {getChannelData: () => samples};
 },
 createGain: () => ({gain: {},connect: noop}),
 createStereoPanner: () => ({pan: {},connect: noop}),
 createBufferSource: () => ({
  playbackRate: {}, connect: noop, start(){ hits.push(this.buffer) }
 })
};
const ctx = vm.createContext({
 assert, hits, sound, buttons, innerWidth: 960, innerHeight: 540,
 matchMedia: () => ({matches:true}),requestAnimationFrame: noop,
 document: {createElement: element,getElementById: id => elements[id] ??= element()},
 localStorage: {getItem: k => storage[k], setItem: (k,v) => storage[k]=v}
});
ctx.window=ctx;
vm.runInContext(script,ctx);
vm.runInContext(`
const buttonFor=label=>buttons.findLast(b=>b.textContent.startsWith(label));
state=fresh();state.stage=4;state.fiber=5;state.alloy=4;respawn();play();
inventory();buttonFor('Abrigo •').onclick();
rotateSite();rotateSite();
assert.equal(locateSite().reason,'');finishSite(true);
const before=read('renascer.coral1'),home=state.builds[0];
assert.ok(!before.builds[0].foundation);
state.x=home.x;state.z=home.z;state.y=floorAt(home.x,home.z)+1.68;
assert.equal(deckAt(home.x,home.z),-Infinity);
inventory();const build=buttonFor('Piso com');
assert.ok(!build.disabled);
[state.x,state.z]=sitePoint(home,.79,1.5);
build.onclick();assert.equal(state.fiber,3);assert.ok(!home.foundation);
state.x=home.x;state.z=home.z;inventory();
build.onclick();build.onclick();
assert.equal(state.fiber,2);assert.equal(state.alloy,2);
const stored=read('renascer.coral1');
assert.equal(stored.builds[0].foundation,true);
state.zone=1;makeWorld();assert.equal(deckAt(home.x,home.z),-Infinity);
state=stored;makeWorld();
assert.equal(state.y,deckAt(home.x,home.z)+1.68);
function stand(u,v,angle=0){
 resetMotion();velocity=0;keys.clear();swimming=false;
 [state.x,state.z]=sitePoint(home,u,v);state.y=supportAt(state.x,state.z)+1.68;
 state.yaw=home.heading+angle;state.pitch=-.32;
}
audio=sound;
const oldSeed=seed;
for(const type of ['soil','ice','timber','stone','sand','metal','shallows']){
 const clip=impactBuffer(type),data=clip.getChannelData(0);
 assert.equal(impactBuffer(type),clip);
 assert.ok(data.every(x=>Number.isFinite(x)&&abs(x)<1));
 assert.ok(data.some(x=>abs(x)>.1));
}
assert.equal(seed,oldSeed);
for(const side of [1,-1])for(const sprint of [true,false]){
 stand(0,side*2.36,side<0?PI:0);
 if(sprint){
  canvas.onpointerdown({pointerId:1,pointerType:'touch',clientX:120,clientY:350});
  canvas.onpointermove({pointerId:1,pointerType:'touch',clientX:120,clientY:200});
  assert.equal(axisY,1);
 }else keys.add('KeyW');
 const initial=hits.length;
 for(let i=0;i<240;i++){
  const eye=camera().eye[1],prev=state.y;
  update(1/60);
  assert.ok(abs(camera().eye[1]-eye)<.13);
  assert.ok(abs(state.y-prev)<.23);
  if(hypot(state.x-home.x,state.z-home.z)>2.5)break;
 }
 release();
 assert.ok(hits.slice(initial).includes(impactBuffer('timber')));
 const v=(state.z-home.z)*cos(home.heading)-(state.x-home.x)*sin(home.heading);
 assert.ok(v*side< -2.3);
}
stand(0,0);settings.sound=false;
const silent=hits.length;
keys.add('Space');
for(let i=0;i<60;i++){
 update(1/60);
 assert.ok(state.y+.15<=ceilingAt(state.x,state.z));
}
assert.equal(silent,hits.length);
assert.ok(cameraLimit([state.x,state.y,state.z],[0,3,0])<.4);
stand(1.9,0,-PI/2);keys.add('KeyW');update(.4);
assert.ok(hypot(state.x-home.x,state.z-home.z)>=1.66);
for(const end of [-1,1])for(const face of [-1,1])for(const side of [-1,1]){
 stand(.414*side*face,1.595*end,face>0?0:PI);
 state.pitch=-.98;update(.35);
 assert.equal(motion.hold?.side,side);
 assert.equal(motion.grasp,1);
 const rail=motion.hold.rail,hit=motion.hold.point;
 assert.ok(hypot(...cross(sub(hit,rail.start),rail.axis))<.00001);
 cursor=0;firstPersonHands();assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
 state.yaw+=PI/2;update(.24);assert.equal(motion.hold,null);
}
stand(.41,1.49);state.collector=true;update(.32);assert.equal(motion.hold,null);
state.collector=false;update(.35);assert.equal(motion.grasp,1);
rebuildShelters();update(.02);assert.equal(motion.grasp,1);
keys.add('KeyD');update(.6);
const local=(state.x-home.x)*cos(home.heading)+(state.z-home.z)*sin(home.heading);
assert.ok(local>.46&&local<.55);
keys.clear();keys.add('Space');update(.22);assert.equal(motion.hold,null);
stand(0,0);audio=null;
for(const part of ['horta','cozinha']){
 inventory();buttonFor('Encaixar '+part).onclick();assert.equal(locateSite().reason,'');finishSite(true);
}
const fitted=read('renascer.coral1').builds[0];
assert.ok(fitted.bed&&fitted.kitchen&&fitted.foundation);
state.fiber=1;inventory();buttonFor('Instalar purificador').onclick();play();
const shelter=state.builds[0];
shelter.purifier.clean=2;shelter.bed.growth=90;rebuildShelters();
function aimAt(part,u,v){
 stand(u,v);
 const item=stations.filter(q=>q.part===part)[part==='bed'?2:0];
 const [x,y,z]=sub(item.point,[state.x,state.y,state.z]);
 state.yaw=atan2(x,-z);state.pitch=atan2(y,hypot(x,z));update(.05);hud();
 assert.equal(stationTarget()?.part,part);
 assert.equal($('act').hidden,false);
 assert.ok($('act').textContent.endsWith(item.label));
 return item;
}
function checkHands(){
 cursor=0;firstPersonHands();
 assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
}
const plot=.67*shelter.bed.side;
aimAt('bed',plot,.02);$('act').onclick();update(.17);
assert.ok(motion.task&&!motion.task.done);state.yaw+=PI;update(.05);
assert.equal(motion.task,null);assert.equal(state.fruit||0,0);assert.equal(shelter.bed.growth,90);
state.collector=true;
aimAt('bed',plot,.02);$('act').onclick();update(.22);checkHands();
assert.equal(motion.task.side,-1);
rebuildShelters();interact();update(.17);
assert.ok(motion.task.done);checkHands();update(.7);
assert.equal(state.fruit,2);assert.equal(state.fiber,1);
assert.equal(shelter.bed.growth,0);assert.equal(stationTarget(),null);
state.collector=false;
kitchenPanel(shelter);buttonFor('Preparar ração').onclick();
assert.equal(state.fruit,0);assert.equal(cookingStatus(shelter.kitchen),'Preparando');
assert.ok(!stations.some(i=>i.part==='kitchen'));
state.calendar=shelter.kitchen.readyAt;rebuildShelters();
const tray=aimAt('kitchen',.72*shelter.kitchen.side,.415);
window.onkeydown({code:'KeyE'});update(.25);checkHands();
assert.equal(state.rations||0,0);
// A different obstacle appearing between eye and tray still blocks pickup.
const barrier=mix(camera().eye,tray.point,.79);
block(barrier[0],barrier[2],.025,barrier[1]-.1,barrier[1]+.1,false);
update(.15);assert.equal(motion.task,null);assert.equal(stationTarget(),null);
obstacles.pop();window.onkeydown({code:'KeyE'});update(.4);checkHands();
assert.ok(motion.task.done);assert.equal(cookingStatus(shelter.kitchen),'Livre');
update(.7);assert.equal(state.rations,1);
aimAt('purifier',.25,-.48);interact();update(.51);checkHands();
assert.equal(shelter.purifier.clean,2);inventory();assert.equal(motion.task,null);play();
aimAt('purifier',.25,-.48);interact();update(.75);assert.equal(state.flasks||0,0);
update(.1);interact();update(.6);assert.equal(state.flasks,1);
state=read('renascer.coral1');makeWorld();
assert.equal(state.flasks,1);assert.equal(state.builds[0].purifier.clean,1);
assert.equal(state.rations,1);assert.equal(state.builds[0].bed.growth,0);
assert.ok(!stations.some(i=>i.part!=='purifier'));
assert.ok(!('task' in state));aimAt('purifier',.25,-.48);
`,ctx);
console.log('Abrigo, escadas, bancadas, câmera, controles, áudio e persistência OK');
