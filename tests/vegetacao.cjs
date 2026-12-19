// node tests/vegetacao.cjs
require('./jogo.cjs')(`
state=fresh();respawn();play();
// Existing generation consumes 278 random values per palm. Maintain
// that sequence and its collision proxy, even after changing geometry.
const originalRandomCalls=1+13+12*(4+18);
seed=731;
for(let n=0;n<originalRandomCalls;n++)random();
const expected=seed;
const check=(x,z,h)=>{
 seed=731;cursor=0;
 const before=obstacles.length,y=height(x,z);
 palm(x,z,h);
 assert.equal(seed,expected);
 assert.equal(obstacles.length,before+1);
 assert.deepEqual(obstacles.pop(),{x,z,radius:.032*h,low:y-.2,high:y+h*.63,solid:true,bench:null});
 const result=vertices.slice(0,cursor);
 assert.equal(result.length%30,0);
 assert.ok(result.every(Number.isFinite));
 let trunk=0,leaf=0;
 for(let i=0;i<result.length;i+=30){
  const material=result[i+9];
  const a=Array.from(result.slice(i,i+3)),b=Array.from(result.slice(i+10,i+13)),c=Array.from(result.slice(i+20,i+23));
  assert.ok(hypot(...cross(sub(b,a),sub(c,a)))>1e-7);
  for(let j=i;j<i+30;j+=10){
   const n=hypot(result[j+3],result[j+4],result[j+5]);
   assert.equal(result[j+9],material);
   if(material===33)assert.ok(abs(n-1)<.00001);
   else{assert.equal(material,44);assert.ok(n>=.99999&&n<2.00001)}
  }
  if(material===33)trunk++;else leaf++;
 }
 cursor=0;
 assert.ok(trunk>0&&leaf>0);
 return {result,trunk,leaf};
};
const near=check(7,10,8);
assert.equal(near.leaf,12*9*(2+2*4));
const far=check(37,-28,8);
assert.equal(far.leaf,12*6*2*2);
assert.ok(near.result.length/10<=4350&&far.result.length/10<=1570);
assert.deepEqual(check(7,10,8).result,near.result);
// The primary island's low-detail vegetation must still fit the static
// scenery + ground-cover budget. All islands have individually culled LODs.
assert.ok(scenery.count+grass.count+palmRanges.slice(0,palms.length).reduce((n,p)=>n+p.lowCount,0)<500000);
assert.ok(palmRanges.length>palms.length);
assert.equal(palmRanges.reduce((n,p)=>n+p.lowCount,0),palmLOD[0].count);
assert.equal(palmRanges.reduce((n,p)=>n+p.highCount,0),palmLOD[1].count);
let count=0;
gl.drawArrays=(_,first,n)=>{assert.equal(n%3,0);assert.ok(first>=0);count+=n};
const tree=palmRanges[0],eye=[tree.x,tree.y,tree.z+2],cam={eye,forward:[0,0,-1],right:[1,0,0],up:[0,1,0]};
drawPalms(cam,viewingVolume(cam));
assert.ok(tree.detail&&count>0&&count<palmLOD[0].count);
cam.eye=[tree.x,tree.y,tree.z+23];count=0;
drawPalms(cam,viewingVolume(cam));assert.ok(!tree.detail);
cam.eye=[tree.x,tree.y,tree.z+15];
drawPalms(cam,viewingVolume(cam));assert.ok(!tree.detail);
cam.eye=[tree.x,tree.y,tree.z+13];
drawPalms(cam,viewingVolume(cam));assert.ok(tree.detail);
cam.eye=[tree.x,tree.y,tree.z+16];
drawPalms(cam,viewingVolume(cam));assert.ok(tree.detail);
const remote=palmRanges.at(-1);
cam.eye=[remote.x,remote.y,remote.z+2];
drawPalms(cam,viewingVolume(cam));assert.ok(remote.detail&&!tree.detail);
`);
console.log('Palmeiras: geometria finita sem faces degeneradas, LOD, vento, colisão e sementes estáveis');
