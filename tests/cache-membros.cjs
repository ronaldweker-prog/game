// Exported limb batches retain the exact existing geometry and material.
require('./jogo.cjs')(`
const mesh=fn=>{cursor=0;fn();const data=vertices.slice(0,cursor);cursor=0;assert.ok(data.length&&data.every(Number.isFinite));return data};
const a=[.31,-.74,.56];
let rodCalls=0;const originalRod=rod;
rod=(...args)=>{rodCalls++;originalRod(...args)};
limbMeshCache.clear();
for(const direction of [[0,0,1],[0,1,0],[0,-1,0],[.12,.96,.1],[-.3,.5,-.2],[.71,-.7,.4]]){
 for(const length of [.17,.268,.307,.437,.83]){
  const b=add(a,mul(unit(direction),length));
  const expected=mesh(()=>makeLimb(a,b,.078,.057));
  const actual=mesh(()=>limb(a,b,.078,.057));
  assert.equal(actual.length,expected.length);
  for(let i=0;i<actual.length;i+=10){
   for(let j=0;j<6;j++)assert.ok(abs(actual[i+j]-expected[i+j])<.000025,JSON.stringify({i,j,length,direction,got:actual[i+j],want:expected[i+j]}));
   for(let j=6;j<10;j++)assert.equal(actual[i+j],expected[i+j]);
   assert.ok(abs(hypot(...actual.subarray(i+3,i+6))-1)<.000002);
  }
  rodCalls=0;
  assert.deepEqual(mesh(()=>limb(a,b,.078,.057)),actual);
  assert.equal(rodCalls,0);
 }
}
assert.ok(limbMeshCache.size<=16);
for(let i=0;i<24;i++)mesh(()=>limb(a,[.31,-.74,.99],.06+i*.001,.04));
assert.equal(limbMeshCache.size,16);
state=fresh();state.stage=4;respawn();play();state.third=true;
Object.assign(state,{x:0,z:42,y:-3});swimming=true;motion.dive=1;motion.effort=1;
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);motion.stroke=1.2;
 limbMeshCache.clear();bodyJointMeshes.clear();
 const before=JSON.stringify(state);
 rodCalls=0;const cold=mesh(diver),cost=rodCalls;
 rodCalls=0;const warm=mesh(diver);
 assert.deepEqual(cold,warm);assert.ok(rodCalls<=cost-12);
 assert.equal(JSON.stringify(state),before);assert.ok(bodyJointMeshes.size<=16);
 motion.stroke=2.4;assert.notDeepEqual(mesh(diver),warm);
 mesh(firstPersonHands);
}
`);
console.log('Membros: geometria/normais equivalentes, cache limitado, menos retesselações e poses nos três perfis OK.');
