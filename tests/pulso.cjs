// Wrist orientation follows the same stroke for the local and LAN avatar.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();state.third=true;
Object.assign(state,{x:0,z:42,y:-3});swimming=true;motion.dive=1;motion.effort=1;
const dot3=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
for(const side of [-1,1]){
 for(let i=0;i<32;i++){
  motion.stroke=TAU*i/32;const stroke=swimmingArm(side,motion),shoulder=[side*.224,1.41,0];
  const {wrist,elbow}=solveArm(side,shoulder,stroke.body,1),axis=unit(sub(wrist,elbow));
  const full=swimWristFrame(axis,side,stroke,1),rest=swimWristFrame(axis,side,stroke,0);
  assert.ok(dot3(full.direction,axis)>.90);assert.ok(dot3(rest.direction,axis)>.99999);
  assert.ok(abs(dot3(full.direction,full.across))<1e-6);
  assert.ok(abs(hypot(...full.across)-1)<1e-6);
  for(const w of [0,.2,.5,1]){
   cursor=0;drawArm(side,shoulder,elbow,wrist,aqua,0,stroke.curl,false,0,stroke,w);
   assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
  }
  cursor=0;drawArm(side,shoulder,elbow,wrist,aqua,1,1.3,false,0,stroke,1);
  const occupied=vertices.slice(0,cursor);cursor=0;
  drawArm(side,shoulder,elbow,wrist,aqua,1,1.3);
  assert.deepEqual(vertices.slice(0,cursor),occupied);
 }
}
for(const axis of [[1,0,0],[-1,0,0],[0,1,0],[0,0,1]]){
 const f=swimWristFrame(axis,1,{bank:1,pitch:.4,spread:.25},1);
 assert.ok(abs(dot3(f.direction,f.across))<1e-6);
}
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);cursor=0;diver();assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
}
`);
console.log('Pulso na natação: limites anatômicos, transição, geometria e preservação de pegada OK.');
