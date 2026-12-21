// The PAC is rigidly attached to the actual forearm and follows its roll.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const dot3=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const mesh=(fn)=>{cursor=0;fn();const v=vertices.slice(0,cursor);assert.ok(v.length&&v.every(Number.isFinite));cursor=0;return v};
const a=[0,0,-.268],b=[0,0,0],back=[0,1,0];
for(const axis of [[0,0,1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[.62,.21,-.5]]){
 for(const top of [[0,1,0],[1,0,0],[0,0,1],[-1,-.3,.2],axis]){
  const A=[125.2,-4.2,82],B=add(A,mul(unit(axis),.268)),m=pacMount(A,B,top);
  const [r,u,f]=m.basis;
  for(const v of m.basis)assert.ok(abs(hypot(...v)-1)<1e-6);
  assert.ok(abs(dot3(u,f))<1e-6&&dot3(cross(r,u),f)>.999999);
  const offset=sub(m.p,mix(A,B,.8));
  assert.ok(abs(hypot(...offset)-.048)<1e-6&&abs(dot3(offset,f))<1e-6);
  assert.ok(dot3(f,unit(axis))>.999999);
  if(hypot(...cross(unit(axis),unit(top)))>.1)assert.ok(dot3(u,top)>0);
  mesh(()=>wristPAC(A,B,top));
 }
}
const original=mesh(()=>wristPAC(a,b,back)),translated=mesh(()=>wristPAC(add(a,[8,4,-17]),add(b,[8,4,-17]),back));
assert.equal(original.length,translated.length);
for(let i=0;i<original.length;i+=10){
 for(let j=0;j<3;j++)assert.ok(abs(translated[i+j]-original[i+j]-[8,4,-17][j])<.00001);
 for(let j=3;j<10;j++)assert.equal(translated[i+j],original[i+j]);
}
// Rigid mesh and compass all rotate together.
const rot=([x,y,z])=>[z,y,-x],turned=mesh(()=>wristPAC(rot(a),rot(b),rot(back)));
for(let i=0;i<original.length;i+=10){
 for(const offset of [0,3]){
  const target=rot(Array.from(original.subarray(i+offset,i+offset+3)));
  assert.ok(hypot(...sub(Array.from(turned.subarray(i+offset,i+offset+3)),target))<.00001);
 }
}
const old=wristPAC,calls=[];
wristPAC=(arm,wrist,back)=>{calls.push({arm,wrist,back});old(arm,wrist,back)};
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 for(const [w,h] of [[390,844],[960,540]]){
  innerWidth=w;innerHeight=h;
  for(const dive of [0,.5,1]){
   motion.dive=dive;motion.effort=.8;
   for(let j=0;j<8;j++){
    motion.stroke=j*TAU/8;motion.scan=j%2?.425:0;calls.length=0;
    mesh(firstPersonHands);assert.equal(calls.length,1);
    assert.ok(abs(hypot(...sub(calls[0].wrist,calls[0].arm))-.268)<1e-5);
    assert.ok(calls[0].back.every(Number.isFinite));
   }
  }
 }
}
// Both real cockpit mesh paths must pass absolute elbow and wrist
// coordinates. Check far from the world origin and with heading changes.
for(const heading of [0,.7,2.8]){
 const craft={x:44,y:-4,z:52,heading,charge:93,hull:90,reinforced:false};
 calls.length=0;mesh(()=>drawSub(craft,true));assert.equal(calls.length,1);
 assert.ok(abs(hypot(...sub(calls[0].wrist,calls[0].arm))-.268)<1e-5);
 assert.ok(hypot(calls[0].arm[0]-craft.x,calls[0].arm[2]-craft.z)<2);
 const air={...craft,y:14};calls.length=0;mesh(()=>drawAirframe(air,{eye:[44,15,52]},true));assert.equal(calls.length,1);
 assert.ok(abs(hypot(...sub(calls[0].wrist,calls[0].arm))-.268)<1e-5);
 assert.ok(hypot(calls[0].arm[0]-air.x,calls[0].arm[2]-air.z)<2);
}
`);
console.log('PAC físico: montagem, rotação rígida, translação, natação, gesto de consulta e três perfis OK.');
