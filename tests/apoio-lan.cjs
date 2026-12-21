// Remote foot IK and facial animation use received pose, not local controls.
require('./jogo.cjs')(`
state=fresh();state.stage=3;respawn();play();
const pose={x:0,z:18,yaw:0,pitch:0,pace:0,phase:0,run:0,crouch:0,air:0,dive:0,stroke:0,effort:0,downed:false,look:basicLook,slot:0};
let banked=0;
for(const [x,z] of [[0,18],[-1.5,17.4],[9,8],[13,0],[-11,-11],[36,-17],[-30,-28],[-56,-19],[47,28],[55,18]])for(let angle=0;angle<12;angle++){
 Object.assign(pose,{x,z,y:supportAt(x,z)+1.68,yaw:angle*PI/6});
 const p=coopBodyPose(pose);
 for(const l of p.legs){
  if(abs(l.roll)>.12)banked++;
  cursor=0;drawBoot(l.ankle,l.side,suitColors[0],false,l.slope,l.roll,0);
  let gap=Infinity;
  for(let i=0;i<cursor;i+=10){
   const a=vertices[i],b=vertices[i+1],c=vertices[i+2];
   const fx=x+a*p.cy+c*p.sy,fz=z+a*p.sy-c*p.cy;
   gap=min(gap,p.root+b-supportAt(fx,fz));
  }
  assert.ok(gap>=-.003&&gap<.012,[x,z,angle,l.side,gap]);
  assert.ok(hypot(...sub(l.ankle,[l.side*.098,p.hip,0]))<=.874);
  cursor=0;
 }
}
assert.ok(banked>20);
// Stance foot uses the same terrain contact while in a stride.
for(const phase of [0,.7,1.8,2.7,3.6,4.5,5.6]){
 Object.assign(pose,{x:55,z:18,yaw:0,y:supportAt(55,18)+1.68,pace:1,run:.7,phase});
 const p=coopBodyPose(pose);
 for(const l of p.legs){
  if(l.side*cos(phase)>0)continue;
  cursor=0;drawBoot(l.ankle,l.side,suitColors[0],false,l.slope,l.roll,0);
  let gap=Infinity;
  for(let i=0;i<cursor;i+=10)gap=min(gap,p.root+vertices[i+1]-supportAt(pose.x+vertices[i],pose.z-vertices[i+2]));
  assert.ok(gap>=-.003&&gap<.012,[phase,l.side,gap]);cursor=0;
 }
}
const original=supportAt;
let reads=0;supportAt=(...a)=>{reads++;return original(...a)};
Object.assign(pose,{x:0,z:45,y:4,air:1,pace:1,run:1,dive:0});
const jump=coopBodyPose(pose);
assert.equal(reads,0);
assert.ok(jump.legs[1].ankle[1]>jump.legs[0].ankle[1]);
const lifted=jump.legs.map(l=>l.ankle);
pose.y+=2;assert.deepEqual(coopBodyPose(pose).legs.map(l=>l.ankle),lifted);
Object.assign(pose,{air:0,dive:1,y:-3,stroke:1.3,effort:.7});
reads=0;const swim=coopBodyPose(pose);assert.equal(reads,0);pose.dive=.999999;coopBodyPose(pose);assert.equal(reads,0);
for(const l of swim.legs)assert.deepEqual(l.ankle,swimKickPose(l.side,pose.stroke,pose.effort).ankle);
supportAt=original;
Object.assign(pose,{dive:0,air:0,pace:0,run:0,x:0,z:18,y:original(0,18)+1.68});
const peer={pose,target:{...pose},mesh:null},mesh=()=>{cursor=0;drawCoopAvatar(peer);const m=vertices.slice(0,cursor);cursor=0;assert.ok(m.every(Number.isFinite));return m};
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);t=0;const open=mesh(),body=peer.mesh.data;
 assert.ok(peer.mesh.eyes.length>0);t=2.1;const blink=mesh();
 assert.equal(open.length,blink.length);assert.notDeepEqual(open,blink);assert.equal(peer.mesh.data,body);
 t=3;assert.deepEqual(mesh(),open);
 assert.equal(peerBlink(pose,2.1),.018);
 assert.ok(peerBlink({...pose,slot:1},2.1)>.95);
 pose.downed=true;assert.equal(peerBlink(pose,0),.018);mesh();assert.ok(peer.mesh.closedEyes.length>0);
 pose.downed=false;
}
`);
console.log('Apoio LAN: sola em declives, salto sem arrasto do terreno, natação sem consulta ao solo e piscada independente OK.');
