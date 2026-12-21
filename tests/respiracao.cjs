// Emission uses the same articulated helmet geometry and remains in world space.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();release();
Object.assign(state,{x:0,z:42,y:-3});swimming=true;
motion.dive=1;motion.effort=.8;motion.headPitch=.14;
const distance=(a,b)=>hypot(...sub(a,b));
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 for(const pitch of [-.45,0,.35]){
  state.pitch=pitch;state.yaw=pitch*4;motion.headPitch=pitch;
  state.third=true;cursor=0;diver();
  for(const side of [-1,1]){
   const a=exhaustPose(side);
   assert.ok(abs(hypot(...a.direction)-1)<1e-6);
   let nearest=Infinity;
   for(let i=0;i<cursor;i+=10){
    nearest=min(nearest,hypot(vertices[i]-a.origin[0],vertices[i+1]-a.origin[1],vertices[i+2]-a.origin[2]));
   }
   assert.ok(nearest<.000015,JSON.stringify({profile,pitch,side,nearest,origin:a.origin}));
   state.third=false;assert.deepEqual(exhaustPose(side),a);state.third=true;
  }
  cursor=0;
 }
}
// Check that at least part of a plume enters the real camera frustum in
// landscape and portrait, without moving its world-space source to the eye.
state.third=false;
for(const [w,h] of [[960,540],[390,844]]){
 innerWidth=w;innerHeight=h;
 for(const pitch of [-.3,0,.3]){
  state.pitch=pitch;state.yaw=0;motion.headPitch=.2;motion.bubbles.length=0;motion.breath=0;motion.remaining=0;
  let visible=0;const cam=camera();
  for(let i=0;i<85;i++){
   exhale(.02,0);
   for(const b of motion.bubbles){
    const [x,y,z]=viewPoint(cam,[b.x,b.y,b.z]);
    if(z>.05&&abs(x)*viewZoom()<z*w/h&&abs(y)*viewZoom()<z)visible++;
   }
  }
  assert.ok(visible>0,[w,h,pitch]);
 }
}
state.third=false;state.pitch=0;state.yaw=0;motion.headPitch=0;
motion.breath=0;motion.remaining=0;motion.bubbles.length=0;
exhale(.02,0);assert.equal(motion.bubbles.length,1);
const b=motion.bubbles[0],anchor=exhaustPose(-1).origin;
assert.ok(distance([b.x,b.y,b.z],anchor)<.03);
const pressure=b.pressure,radius=b.radius,y=b.y,z=b.z;
state.yaw=PI;for(let i=0;i<10;i++)exhale(.02,0);
assert.ok(b.y>y&&abs(b.z-z)<.12&&b.pressure===pressure&&b.radius===radius);
assert.ok(motion.bubbles.some(x=>x.z>state.z));
for(let i=0;i<300;i++){exhale(.02,0);assert.ok(motion.bubbles.length<=12)}
save();assert.ok(!('bubbles' in read('renascer.coral1')));
state.stage=2;motion.breath=0;motion.remaining=0;motion.bubbles.length=0;
exhale(.02,0);assert.equal(motion.remaining,2);
for(let i=0;i<80;i++){exhale(.02,0);assert.ok(motion.bubbles.length<=3)}
state.y=.35;exhale(.02,0);assert.equal(motion.bubbles.length,0);
`);
console.log('Respiração: válvulas no modelo, jatos em espaço mundial, pressão, apneia e três perfis OK.');
