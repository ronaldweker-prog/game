// node tests/abrigo.cjs
require('./jogo.cjs')(`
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
// Sample the outsole in world space, including both sides of the toe cap.
// Checking the ankle alone misses the next riser when walking uphill.
let onTimber=0;
function checkBoots(settled=false){
 const p=legPose(),a=state.yaw;
 for(const leg of p.legs){
  const [u,h,v]=leg.ankle;
  const x=state.x+u*cos(a)+v*sin(a),z=state.z+u*sin(a)-v*cos(a);
  const angle=a+leg.toeAngle;
  assert.ok(Number.isFinite(x+z+h+leg.slope));
  for(const length of [-.1,0,.09,.185])for(const width of [-.032,.032]){
   const fx=x+sin(angle)*length+cos(angle)*width;
   const fz=z-cos(angle)*length+sin(angle)*width;
   const board=deckAt(fx,fz);
   if(board===-Infinity)continue;
   onTimber++;
   assert.ok(p.root+h-.102+length*sin(leg.slope)>=board-.002);
  }
  if(settled){
   assert.ok(deckAt(x,z)>-Infinity);
   assert.ok(abs(p.root+h-.103-supportAt(x,z))<.005);
  }
 }
}
for(const end of [-1,1])for(let j=0;j<4;j++)for(const u of [-.34,0,.34]){
 stand(u,end*(landing+(j+.5)*tread),end>0?0:PI);
 state.pitch=-1.35;
 update(.2);checkBoots(true);
 for(const turn of [PI/4,PI*3/4]){
  state.yaw+=turn;
  for(let frame=0;frame<60;frame++){
   update(1/120);checkBoots(frame===59);
  }
 }
}
for(const side of [1,-1])for(const sprint of [true,false]){
 stand(0,side*2.36,side<0?PI:0);
 if(sprint){
  canvas.onpointerdown({pointerId:1,pointerType:'touch',clientX:120,clientY:350});
  canvas.onpointermove({pointerId:1,pointerType:'touch',clientX:120,clientY:200});
  assert.equal(axisY,1);
 }else keys.add('KeyW');
 onTimber=0;
 const initial=hits.length;
 for(let i=0;i<240;i++){
  const eye=camera().eye[1],prev=state.y;
  update(1/60);
  checkBoots();
  assert.ok(abs(camera().eye[1]-eye)<.13);
  assert.ok(abs(state.y-prev)<.23);
  if(hypot(state.x-home.x,state.z-home.z)>2.5)break;
 }
 release();
 assert.ok(onTimber>500);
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
// Inspect both heels and toes during takeoff and landing. During the
// transition the airborne offset must not undo the tread correction.
for(const end of [-1,1])for(let j=0;j<4;j++)for(const turn of [0,PI/2,PI]){
 for(const walk of [true,false]){
  stand(0,end*(landing+tread*(j+.5)),turn+(end===1?0:PI));
  state.pitch=-1.35;update(.18);keys.add('Space');
  if(walk)keys.add('KeyW');
  let peak=0;
  for(let frame=0;frame<72;frame++){
   update(1/60);
   peak=max(peak,motion.air);
   if(frame===8)keys.delete('Space');
   if(frame===30)keys.clear();
   checkBoots();
  }
  assert.ok(peak>.8&&motion.air<.01);
  if(!walk)checkBoots(true);
 }
}
function localBody(){
 const dx=state.x-home.x,dz=state.z-home.z;
 const c=cos(home.heading),s=sin(home.heading);
 return [dx*c+dz*s,dz*c-dx*s,motion.vx*c+motion.vz*s,motion.vz*c-motion.vx*s];
}
for(const fps of [30,60,120]){
 // Tall wall, including a downhill approach close to the step limit.
 for(const [side,offset] of [[1,0],[-1,-.47]]){
  stand(side*2.36,offset,-side*PI/2);keys.add('KeyW');
  for(let i=0;i<fps;i++){
   update(1/fps);
   const [u,v,du]=localBody();
   assert.ok(side*u>=1.66+bodyRadius-.0001);
   if(i>fps*.6)assert.ok(abs(du)<.0001);
  }
 }
 // Lateral movement against a face retains its tangential component.
 stand(1.90,0,-PI/2-.55);keys.add('KeyW');update(.5);
 const [u,v,du,dv]=localBody();
 assert.ok(abs(u-1.66-bodyRadius)<.0001&&abs(du)<.0001);
 assert.ok(v>.15&&dv>.3);
 // Jumping onto a low side or falling off a high one must not cause
 // a horizontal snap as the collider changes height.
 for(const [start,angle,jump] of [[-1.95,PI/2,true],[1.42,PI/2,false],[1.95,-PI/2,true]]){
  stand(start,0,angle);keys.add('KeyW');
  if(jump)keys.add('Space');
  for(let i=0;i<fps;i++){
   const x=state.x,z=state.z;
   update(1/fps);
   assert.ok(hypot(x-state.x,z-state.z)<2.3/fps);
  }
  if(start<0)assert.equal(deckAt(state.x,state.z),planCabin(home).top);
  else assert.ok(localBody()[0]>=1.66+bodyRadius-.001);
 }
}
for(const sign of [-1,1]){
 // Rounded corner between platform and roof post.
 stand(1.94,sign*1.36,sign>0?-PI/4:-3*PI/4);keys.add('KeyW');
 update(.45);
 const [u,v]=localBody();
 assert.ok(u>1.66&&sign*v>landing);
 assert.ok(abs(hypot(u-1.66,v-sign*landing)-bodyRadius)<.001);
}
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
// Start the harvest in a dry spell regardless of time spent on locomotion.
// Otherwise rain can water the next crop before the save is checked.
state.calendar=240;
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
assert.ok(!stations.some(i=>!['purifier','power'].includes(i.part)));
assert.ok(!('task' in state));aimAt('purifier',.25,-.48);
`);
console.log('Abrigo, escadas, bancadas, câmera, controles, áudio e persistência OK');
