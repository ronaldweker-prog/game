// Immutable geometry reuse. Validate shape, dynamic state and cache bounds.
require('./jogo.cjs')(`
function oldOval(center,radii,color,mat,segments,rough){
 let last=[];const rows=segments/2;
 for(let i=0;i<=rows;i++){
  const t=i*PI/rows-PI/2,line=[];
  for(let j=0;j<segments;j++){
   const a=j*TAU/segments,n=[cos(t)*cos(a),sin(t),cos(t)*sin(a)];
   const scale=1+rough*(sin(a*3+t*4)+sin(a*5-t*8))*.5*cos(t);
   line.push([add(center,n.map((v,k)=>v*radii[k]*scale)),unit(n.map((v,k)=>v/radii[k]))]);
  }
  if(i)for(let j=0;j<segments;j++){const k=(j+1)%segments;for(const [p,n] of [last[j],line[j],line[k],line[k],last[k],last[j]])point(p,n,color,mat)}
  last=line;
 }
}
function mesh(fn){cursor=0;fn();const data=vertices.slice(0,cursor);cursor=0;assert.ok(data.every(Number.isFinite));return data}
for(const n of [5,6,9,12,32,64])for(const rough of [0,.16,.35]){
 const args=[[.12,-2,7.3],[.072,.12,.81],[.2,.3,.5],33,n,rough];
 assert.deepEqual(mesh(()=>oval(...args)),mesh(()=>oldOval(...args)));
}
state=fresh();state.stage=4;respawn();play();
state.look={...basicLook};
let rods=0,ovals=0,sweeps=0;
const oldRod=rod,oldBall=oval,oldSweep=suitSweep;
rod=(...a)=>{rods++;oldRod(...a)};oval=(...a)=>{ovals++;oldBall(...a)};suitSweep=(...a)=>{sweeps++;oldSweep(...a)};
sleeveMeshCache.clear();palmMeshCache.clear();pacCase=pacRings=pacMarkers=null;
sampleCPU('frame',10,22);sampleCPU('frame',20,40);sampleCPU('actors',30,36);
assert.equal(cpuReadout(),'CPU 12.8 ms · atores 6.0 ms');
mode='panel';sampleCPU('frame',10,99);assert.equal(cpuReadout(),'CPU 12.8 ms · atores 6.0 ms');play();
const stateBefore=JSON.stringify(state),cold=mesh(firstPersonHands),coldWork={rods,ovals,sweeps};
rods=ovals=sweeps=0;const warm=mesh(firstPersonHands),warmWork={rods,ovals,sweeps};
assert.deepEqual(cold,warm);assert.equal(JSON.stringify(state),stateBefore);
assert.ok(warmWork.rods<coldWork.rods*.55);
assert.ok(warmWork.ovals<coldWork.ovals);
assert.ok(warmWork.sweeps<coldWork.sweeps);
for(const side of [-1,1]){
 const a=[1,-2,3],axis=unit([-.41,.27,.84]),b=add(a,mul(axis,.268)),trim=suitColors[0];
 const cached=mesh(()=>fieldSleeve(a,b,side)),fresh=mesh(()=>makeFieldSleeve(a,b,side,trim));
 assert.equal(cached.length,fresh.length);
 // Main sleeve surface is the same transformed profile; tiny round
 // decorative seam rods can have a different angular start frame.
 for(let i=0;i<(9*12*6+12*3)*10;i++){
  assert.ok(abs(cached[i]-fresh[i])<.00002,JSON.stringify({i,c:cached[i],f:fresh[i]}));
 }
 const off=[1,-2,3.35];
 assert.deepEqual(mesh(()=>fieldSleeve(a,off,side)),mesh(()=>makeFieldSleeve(a,off,side,trim)));
}
const hand=(curl,trim)=>mesh(()=>glove([0,0,0],[0,0,1],1,curl,[1,0,0],true,trim));
assert.notDeepEqual(hand(0,suitColors[0]),hand(1.3,suitColors[0]));
assert.notDeepEqual(hand(.4,suitColors[0]),hand(.4,suitColors[3]));
for(const trim of suitColors)for(const side of [-1,1])for(const detail of [false,true])mesh(()=>glove([0,0,0],[0,0,1],side,.4,[1,0,0],detail,trim));
assert.ok(palmMeshCache.size<=16&&sleeveMeshCache.size<=16&&ovalTemplates.size<=32&&rodAngles.size<=32);
const pac=()=>mesh(()=>wristPAC([0,0,-.268],[0,0,0]));
state.oxygen=100;state.yaw=0;const full=pac();state.oxygen=12;const low=pac();
assert.equal(full.length,low.length);assert.notDeepEqual(full,low);
let colors=0;
for(let i=0;i<full.length;i+=10){
 for(let k=0;k<6;k++)assert.equal(full[i+k],low[i+k]);
 if(full[i+6]!==low[i+6]||full[i+7]!==low[i+7]||full[i+8]!==low[i+8])colors++;
}
assert.ok(colors>100);
state.yaw=1.8;assert.notDeepEqual(pac(),low);
// Render the same original detailed fingers and cache across every profile.
for(const p of ['ultra','balanced','performance']){
 selectGraphics(p);state.oxygen=83;motion.dive=.8;motion.effort=.9;motion.stroke=2.1;
 assert.ok(mesh(firstPersonHands).length>50000);
}
`);
console.log('Cache corporal: ovais bit a bit, mangas, dedos, PAC ao vivo, limites e três perfis OK.');
