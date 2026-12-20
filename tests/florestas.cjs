// Vegetation LOD, spatial clipping, topology and collision independence.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
assert.ok(forestRanges.length>=35&&forestRanges.length<100);
assert.equal(forestRanges.reduce((n,t)=>n+t.count,0),forestLow.count);
assert.ok(forestRanges.some(t=>t.mangrove)&&forestRanges.some(t=>!t.mangrove));
assert.ok(forestRanges.every(t=>!t.high&&!t.data));
const initial=JSON.stringify(obstacles);
const samples=forestRanges.filter((_,i)=>i%5===0);
for(const t of samples){
 const counts=[];
 for(const detail of [false,true]){
  cursor=0;const prior=seed;forestTree(t.x,t.z,t.h,t.a,t.mangrove,detail,false);
  assert.equal(seed,prior);
  counts.push(cursor/10);assert.ok(cursor>0&&cursor%30===0&&vertices.subarray(0,cursor).every(Number.isFinite));
  for(let i=0;i<cursor;i+=10){
   assert.ok(abs(vertices[i]-t.x)<t.rx&&abs(vertices[i+2]-t.z)<t.rz&&abs(vertices[i+1]-t.y)<t.ry);
   assert.ok([46,44].includes(vertices[i+9]));
  }
 }
 assert.equal(counts[0],t.count);assert.ok(counts[0]<counts[1]*.43,[counts,t.mangrove]);
 cursor=0;
 assert.ok(obstacles.some(o=>o.x===t.x&&o.z===t.z&&abs(o.radius-t.h*.078)<1e-8));
}
assert.equal(JSON.stringify(obstacles),initial);
let uploads=0,deleted=0,bound=null,drawn=0;
const uploadGPU=gl.bufferData;
gl.bufferData=(...args)=>{uploads++;uploadGPU(...args)};
gl.deleteBuffer=()=>{deleted++};
gl.bindBuffer=(_,id)=>{bound=id};
const cam={eye:[0,2,0],forward:[0,0,-1],right:[1,0,0],up:[0,1,0]};
const woodland=forestRanges.filter(t=>!t.mangrove),marsh=forestRanges.filter(t=>t.mangrove);
const near=woodland[0];
cam.eye=[near.x,near.y,near.z+2];
for(let i=0;i<20;i++){
 const u=uploads;streamForest(cam);assert.ok(uploads-u<=1);
 assert.ok(forestRanges.filter(t=>t.high).length<=forestBudget());
 assert.ok(forestRanges.filter(t=>t.high).length+forestPool.length<=forestBudget());
}
assert.ok(near.high);
const first=near.high.id;
cam.eye=[near.x,near.y,near.z+18];streamForest(cam);
assert.ok(near.high&&near.high.id===first,'hysteresis on resident mesh');
cam.eye=[near.x,near.y,near.z+30];streamForest(cam);assert.equal(near.high,null);
for(const t of [marsh[0],woodland.at(-1),marsh.at(-1)]) {
 cam.eye=[t.x,t.y,t.z+2];
 for(let i=0;i<20;i++)streamForest(cam);
 assert.ok(t.high&&forestRanges.filter(q=>q.high).length+forestPool.length<=forestBudget());
 const planes=viewingVolume(cam),visible=forestRanges.filter(q=>inView(planes,q.x,q.y,q.z,.30,q.rx,q.ry,q.rz));
 gl.drawArrays=(_,start,count)=>{
  assert.ok(count>0&&count%3===0&&start>=0);
  if(bound===forestLow.id)assert.ok(start+count<=forestLow.count);
  else assert.ok(visible.some(q=>q.high?.id===bound&&q.high.count===count&&start===0));
  drawn+=count;
 };
 drawn=0;drawForest(cam,planes);
 assert.equal(drawn,visible.reduce((n,q)=>n+(q.high?.count??q.count),0));
}
assert.equal(JSON.stringify(obstacles),initial);
cam.eye=[0,2,0];streamForest(cam);
assert.equal(forestRanges.filter(t=>t.high).length,0);
const poolBefore=forestPool.length;
assert.ok(poolBefore>0&&poolBefore<=9); // touch mock
state.zone=1;clearForest();
assert.equal(deleted,poolBefore);assert.equal(forestLow.count,0);assert.equal(forestRanges.length,0);assert.equal(forestPool.length,0);
`);
console.log('Florestas: malhas, redução de vértices, cache limitado, culling e colisões preservados.');
