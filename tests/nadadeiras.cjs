// Fins retract on land, follow the boot, flex with kick and reuse the blade.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const trim=suitColors[0],ankle=[.12,.13,-.22];
const mesh=fn=>{cursor=0;fn();const data=vertices.slice(0,cursor);cursor=0;assert.ok(data.every(Number.isFinite));return data};
assert.equal(finDeployment(0),0);assert.equal(finDeployment(1),1);
assert.ok(finDeployment(.73)>finDeployment(.42));
assert.equal(mesh(()=>drawSwimFin(ankle,trim,0,0,0,0,0)).length,0);
finMeshes.clear();
const front=mesh(()=>drawSwimFin(ankle,trim,1,0,0,0,0));
assert.ok(front.length>0&&front.length<6000);
assert.equal(finMeshes.size,1);
const rotated=mesh(()=>drawSwimFin(ankle,trim,1,-PI/2,0,0,0));
const flexed=mesh(()=>drawSwimFin(ankle,trim,1,0,0,0,.25));
const short=mesh(()=>drawSwimFin(ankle,trim,.52,0,0,0,0));
assert.equal(front.length,rotated.length);assert.equal(front.length,short.length);
assert.notDeepEqual(front,flexed);assert.notDeepEqual(front,short);
let far=0,small=0,deflect=0;
for(let i=0;i<front.length;i+=10){
 assert.ok(abs(rotated[i]-front[i])<.000001);
 assert.ok(abs(rotated[i+1]-ankle[1]+front[i+2]-ankle[2])<.000001);
 assert.ok(abs(rotated[i+2]-ankle[2]-front[i+1]+ankle[1])<.000001);
 far=max(far,front[i+2]-ankle[2]);small=max(small,short[i+2]-ankle[2]);
 deflect=max(deflect,flexed[i+1]-front[i+1]);
 for(const a of [front,rotated,flexed,short])assert.ok(abs(hypot(...a.subarray(i+3,i+6))-1)<.000001);
}
assert.ok(far>.49&&small<far-.1&&deflect>.07);
for(let i=0;i<64;i++)for(const side of [-1,1]){
 const phase=TAU*i/64,pose=swimKickPose(side,phase,1);
 const hip=[side*.098,.969,0],knee=kneeJoint(hip,pose.ankle,side*.12);
 assert.ok(abs(hypot(...sub(knee,hip))-.437)<.003);
 assert.ok(abs(hypot(...sub(knee,pose.ankle))-.437)<.003);
 assert.ok(pose.pitch<-1&&pose.pitch>-1.5);
}
Object.assign(state,{x:0,z:42,y:-3,third:true});
swimming=true;motion.dive=1;motion.effort=1;
const original=drawSwimFin,poses=[];
drawSwimFin=(...a)=>{poses.push(a);original(...a)};
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 for(let i=0;i<8;i++){
  motion.stroke=TAU*i/8;
  poses.length=0;mesh(diver);assert.equal(poses.length,2);
  const local=poses.map(p=>p.slice());
  poses.length=0;
  const peer={pose:{...state,look:basicLook,dive:1,stroke:motion.stroke,effort:1,pace:0,phase:0,crouch:0,run:0,air:0,downed:false}};
  mesh(()=>drawCoopAvatar(peer));assert.equal(poses.length,2);
  for(let j=0;j<2;j++){
   assert.ok(abs(local[j][3]-poses[j][3])<.00001); // shared ankle angle
   assert.ok(abs(local[j][6]-poses[j][6])<.00001); // shared blade flex
  }
 }
}
drawSwimFin=original;
for(const c of suitColors)mesh(()=>drawSwimFin(ankle,c,1,0,0,0,0));
assert.equal(finMeshes.size,4);
assert.ok(!('finMeshes' in state));
`);
console.log('Nadadeiras: geometria, recolhimento, flexão, joelhos, três perfis e avatares LAN OK.');
