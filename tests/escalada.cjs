// Genuine triangle-sampled natural slopes and seabed shelves, not mock terrain.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const rock=[-75.41993961172466,30.190009322256564,1.6592036732051025];
const shore=[-18.548949879546573,-12.646697528053277,2.1692036732051023];
function place(site,water){
 const [x,z,yaw]=site;
 Object.assign(state,{x,z,yaw,y:water?.44:floorAt(x,z)+1.68,pitch:-.14,stamina:100,oxygen:80});
 swimming=water;velocity=0;resetMotion();release();hud();
}
function test(site,water,mobile){
 place(site,water);
 const job=climbTarget();assert.ok(job,'real reachable site');
 assert.equal(job.braced,!water);
 const before=state.calendar,oldY=state.y;
 if(mobile)$('jump').onpointerdown({pointerId:1});else keys.add('Space');
 update(.016);
 if(mobile)$('jump').onpointerup();else keys.delete('Space');
 assert.ok(motion.climb);
 assert.equal(state.stamina,water?88:92);
 keys.add('KeyW');
 let prev=[state.x,state.y,state.z],contact=[false,false],steps=0;
 while(motion.climb&&steps++<100){
  update(.016);
  if(!motion.climb)break;
  const j=motion.climb,p=j.elapsed/climbDuration,pos=[state.x,state.y,state.z],cam=camera();
  assert.ok(hypot(...sub(pos,prev))<.15);
  assert.ok(climbClear(j,p,pos));
  assert.equal(state.yaw,site[2]);
  for(const side of [-1,1]){
   const pose=climbArmPose(j,side,p,pos,cam);
   assert.ok(abs(hypot(...sub(pose.elbow,pose.shoulder))-.307)<.00001);
   assert.ok(abs(hypot(...sub(pose.hand,pose.elbow))-.268)<.00001);
   if(pose.weight>.9999){
    assert.ok(hypot(...sub(pose.hand,pose.wrist))<.00005);
    contact[(side+1)/2]=true;
   }
  }
  if(steps%8===0){
   cursor=0;firstPersonLegs();firstPersonHands();
   assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
   assert.ok(cursor<200000);
   for(let k=9;k<cursor;k+=10)assert.ok(vertices[k]<16,'physical world mesh, no camera-space drift');
   const oldYaw=state.yaw;turn(300,150);assert.equal(state.yaw,oldYaw);
   if(!water){
    const {hipY,lean,legs}=climbLegPose();
    assert.ok(legs.every(l=>l.ankle.every(Number.isFinite)));
    if(legs.every(l=>hypot(...sub([l.hip,hipY,-lean],l.ankle))<=.874))
     for(const l of legs)assert.ok(abs(hypot(...sub(kneeJoint([l.hip,hipY,-lean],l.ankle),l.ankle))-.437)<.004);
   }
   save();
   const savedState=read('renascer.coral1',null);
   assert.equal(savedState.x,job.start[0]);assert.equal(savedState.y,oldY);
   assert.ok(!('climb' in savedState));
  }
  prev=pos;
 }
 assert.ok(!motion.climb&&steps<100);
 assert.ok(state.calendar>before+1.2);
 assert.ok(hypot(state.x-job.end[0],state.y-job.end[1],state.z-job.end[2])<.001);
 assert.ok(!swimming&&state.oxygen>80&&state.y>oldY);
 assert.equal(read('renascer.coral1',null).x,state.x);
 assert.equal(read('renascer.coral1',null).y,state.y);
 if(!water)assert.ok(contact.every(Boolean),'both hands physically reach the slope');
 keys.delete('KeyW');const landed=[state.x,state.y,state.z];update(.02);
 assert.ok(hypot(state.x-landed[0],state.y-landed[1],state.z-landed[2])<.02);
}
test(rock,false,false);
test(shore,true,true);
// E shares the contextual action; use shore location with no nearby resource.
place(rock,false);assert.ok(climbTarget());hud();assert.equal($('act').textContent,'Subir desnível');
$('act').onclick();assert.ok(motion.climb);
update(.4);screen('panel');assert.equal(motion.climb,null);
assert.equal(state.x,rock[0]);assert.equal(state.y,floorAt(rock[0],rock[1])+1.68);
screen('game');assert.ok(climbTarget());
// A new solid object blocks the planned landing before it can be reached.
const job=climbTarget();assert.ok(beginClimb(job));
block(job.end[0],job.end[2],.16,job.end[1]-1.60,job.end[1]+1);
update(.9);assert.equal(motion.climb,null);assert.equal(state.x,rock[0]);
obstacles.pop();resetMotion();
const j=climbTarget();assert.ok(j);
block(j.end[0],j.end[2],.8,j.end[1]-1.65,j.end[1]+1);
assert.equal(climbTarget(),null);obstacles.pop();
state.stamina=11;assert.equal(climbTarget(),null);
place(shore,true);state.y=-.4;assert.equal(climbTarget(),null);
place(shore,true);state.yaw+=PI;assert.equal(climbTarget(),null);
place(rock,false);state.stage=2;assert.equal(climbTarget(),null);
place(rock,false);state.stage=4;state.sailing=true;assert.equal(climbTarget(),null);
`);
