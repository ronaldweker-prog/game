// node tests/visibilidade.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;state.calendar=10;respawn();play();
const front={eye:[0,0,0],forward:[0,0,-1],right:[1,0,0],up:[0,1,0]};
for(const [w,h] of [[960,540],[390,844]]){
 innerWidth=w;innerHeight=h;resize();
 const view=viewingVolume(front),v=1/viewZoom(),u=v*canvas.width/canvas.height;
 assert.ok(inView(view,0,0,-4,0)&&!inView(view,0,0,4,1));
 assert.ok(inView(view,0,0,.5,.6));
 for(const sign of [-1,1]){
  assert.ok(inView(view,sign*4*u,sign*4*v,-4,.01));
  assert.ok(inView(view,sign*(4*u+.45),0,-4,0,.5,.5,.5));
  assert.ok(!inView(view,sign*(4.5*u+.55),0,-4,0,.5,.5,.5));
  assert.ok(!inView(view,0,sign*(4.5*v+.55),-4,0,.5,.5,.5));
 }
 const calls=[];
 gl.drawArrays=(_,first,count)=>calls.push([first,count]);
 const side={...front,eye:[0,2,18],forward:[0,0,1],right:[-1,0,0]};
 const planes=viewingVolume(side);
 for(const b of [scenery,ocean,grass,deposits]){
  calls.length=0;draw(b,planes);
  let total=0,previous=-1;
  for(const [first,count] of calls){
   assert.ok(first>previous&&count>0&&first+count<=b.count);
   assert.equal(count%3,0);
   total+=count;previous=first+count;
  }
  assert.ok(total<b.count);
  if(b===ocean||b===scenery)assert.ok(total>0);
  if(b===scenery)assert.equal(calls[0][0],0);
 }
}
// One complete circuit, including the shoal's shallow northern turn.
for(let i=0;i<20;i++)for(let k=0;k<210;k++){
 const p=shoalPose(i,k*.1,{});
 assert.ok(p.y>floorAt(p.x,p.z)+.8&&p.y<-.6);
 assert.ok(abs(hypot(p.fx,p.fz)-1)<.0001);
 const tipX=p.x-.46*p.fx-.13*p.tail*p.fz;
 const tipZ=p.z-.46*p.fz+.13*p.tail*p.fx;
 assert.ok(p.y-.15>floorAt(tipX,tipZ));
}
{
const cam={eye:[0,.44,31],forward:[0,0,-1],right:[1,0,0],up:[0,1,0]};
const planes=viewingVolume(cam);
assert.ok(planes.origin);
assert.ok(!inView(planes,0,.3,-30,1));
assert.ok(inView(planes,0,21,-30,1));
assert.ok(inView(planes,0,.3,-30,1,0,25,0));
assert.ok(inView(planes,0,.3,28,1));
assert.ok(!viewingVolume({...cam,eye:[0,0,0]}).origin);
for(let k=1;k<relief.length;k++){
 const span=1<<k;
 for(let j=0;j<=144-span;j+=5)for(let i=0;i<=144-span;i+=7){
  let low=Infinity;
  for(let z=j;z<=j+span;z++)for(let x=i;x<=i+span;x++)low=min(low,relief[0][145*z+x]);
  assert.equal(relief[k][145*j+i],low);
 }
}
let total=0;
gl.drawArrays=(_,first,count)=>total+=count;
for(const b of [scenery,ocean])draw(b,planes);
const trimmed=total;total=0;
for(const b of [scenery,ocean])draw(b,planes.slice());
assert.ok(trimmed>0&&trimmed<total);
}
// The boat is behind the player. Its autopilot must continue and
// consume charge even if its mesh is never requested.
state.z=44;state.y=.44;state.yaw=PI;state.pitch=0;swimming=true;
const ship={kind:'Jangada',x:0,z:27,heading:PI,tier:2,charge:100};
state.builds=[ship];state.call={id:0,x:0,z:44};
let boats=0,fish=0;
const drawBoat=drawRaft,drawFish=reefFish;
drawRaft=b=>{boats++;drawBoat(b)};
reefFish=(...args)=>{fish++;drawFish(...args)};
const before=shoalPose(1,state.calendar,{});
for(let i=0;i<10;i++){update(.1);actors()}
assert.equal(boats,0);assert.equal(fish,0);
assert.ok(ship.z>30&&ship.charge<100&&state.call);
const after=shoalPose(1,state.calendar,{});
assert.notDeepEqual(after,before);
save();state=read('renascer.coral1');
assert.deepEqual(shoalPose(1,state.calendar,{}),after);
assert.equal(state.builds[0].z,ship.z);
// The boat is now visible, but the island still hides the reef.
state.yaw=0;actors();assert.equal(boats,1);assert.equal(fish,0);
state.yaw=PI;update(6);
assert.ok(!state.call&&nearRaft()===state.builds[0]);
// Mesh throttling holds on small turns, but not on a sudden reversal.
state.builds=[];state.z=-23;state.y=-3;state.yaw=PI;fish=0;
frame(last+50);assert.equal(fish,0);
state.yaw=0;frame(last+8);assert.ok(fish>0);
const visible=fish;
turn(15,0);frame(last+8);assert.equal(fish,visible);
// Walking and collisions stay live while Lia is behind the camera.
state=fresh();state.zone=2;state.stage=7;respawn();makeWorld();play();
state.z=-5;state.y=supportAt(0,-5)+1.68;state.yaw=0;
assert.ok(!viewingVolume(camera()).origin);
const initial=lia.z;
for(let i=0;i<15;i++){update(.1);actors();assert.ok(!lia.distant)}
assert.ok(lia.z<initial&&lia.body.z===lia.z);
state.yaw=PI;actors();assert.ok(moving.count>0);
// A wave still reaches the player with its emitter out of view.
state=fresh();state.zone=3;state.stage=8;respawn();makeWorld();play();
state.z=6;state.y=supportAt(0,6)+1.68;state.yaw=PI;
state.clock=2;state.foresightUntil=12;
let bosses=0;
const originalBoss=observer;
observer=()=>{bosses++;originalBoss()};
actors();assert.equal(bosses,0);
update(1.68);actors();assert.equal(state.hp,66);assert.equal(bosses,0);
state.yaw=0;actors();assert.equal(bosses,1);
`);
console.log('Campo de visão, lotes, chamada, cardume, Lia e pulsos OK');
