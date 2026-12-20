// node tests/exploracao.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
assert.equal(worldRadius,540);
assert.equal(frontierIslands.length,5);
assert.equal(resources.length,78);
assert.deepEqual(resources.slice(0,12),[[-1,12,0],[3,11,1],[5,8,0],[1,6,1],[-3,5,0],[9,5,0],[-8,9,1],[-7,1,0],[8,1,1],[0,-2,0],[-2,-5,0],[8,-6,1]]);
// Legacy topography and collision grid seam are unchanged.
for(let z=-89;z<90;z+=3)for(let x=-89;x<90;x+=3){
 if(hypot(x,z)>=90)continue;
 let old=-10+sin(x*.35)*cos(z*.24);
 for(const [a,b,r,h] of islands.slice(0,7)){
  let d=hypot(x-a,z-b)/r;
  if(d<1.85){d+=.037*sin(x*.53)+.042*cos(z*.5)+.043*sin((x+z)*.32);old=max(old,h*(1-d*d)+.14*sin(x*1.4)*cos(z*.84))}
 }
 assert.equal(height(x,z),old);
}
for(const island of frontierIslands){
 assert.ok(hypot(island.x,island.z)+island.r<worldRadius);
 assert.ok(floorAt(island.x,island.z)>8);
 assert.ok(frontierTiles.some(t=>t.land&&t.batch&&abs(t.x-island.x)<27&&abs(t.z-island.z)<27));
}
assert.ok(frontierSea.count>ocean.count&&frontierSea.count<420000);
assert.equal(frontierTiles.length,84);
const gpu=gl.bufferData;let uploads=0;
gl.bufferData=(...args)=>{uploads++;gpu(...args)};
streamFrontier(true);const steady=uploads;
for(let i=0;i<20;i++)streamFrontier();
assert.equal(uploads,steady);
let maxResident=0,maxBuffers=0;
for(const [x,z] of [[0,0],[135,0],[230,0],[172,15],[145,-140],[0,-230],[-210,0],[-130,145],[0,230],[0,0]]){
 state.x=x;state.z=z;streamFrontier(true);
 for(const t of frontierTiles){
  if(t.land||hypot(max(0,abs(x-t.x)-27),max(0,abs(z-t.z)-27))<35)assert.ok(t.batch);
  if(t.batch)assert.equal(t.batch.count,36*36*6);
 }
 maxResident=max(maxResident,frontierTiles.filter(t=>t.batch).length);
 maxBuffers=max(maxBuffers,frontierTiles.filter(t=>t.batch).length+frontierPool.length);
}
assert.ok(maxResident<52&&maxBuffers<52,[maxResident,maxBuffers]);
state.x=228;state.z=0;
for(let i=0;i<18;i++){
 const before=uploads;streamFrontier();
 assert.ok(uploads-before<=1);
}
assert.equal(frontierQueue.length,0);
assert.ok(frontierTiles.some(t=>t.batch&&abs(t.x-state.x)<=27&&abs(t.z-state.z)<=27));

// The two regions share exact terrain vertices, including corners.
cursor=0;gridRegion(coordinates(108,162,1.5),coordinates(-54,0,1.5));
for(let i=0;i<cursor;i+=10)assert.ok(abs(vertices[i+1]-floorAt(vertices[i],vertices[i+2]))<.00002);
cursor=0;
// The new resource IDs must not alias old ones even above bit 31.
state.loot=[];updateDeposits();const original=deposits.count,extended=frontierDeposits.count;
const id=34,[rx,rz]=resources[id];
state.x=rx;state.z=rz-1.35;state.y=supportAt(state.x,state.z)+1.68;state.yaw=PI;state.pitch=-.4;resetMotion();
assert.equal(nearbyMaterial(),id);
assert.ok(collectMaterial(id));assert.ok(!collectMaterial(id));
updateDeposits();assert.equal(deposits.count,original);assert.ok(frontierDeposits.count<extended);
const count=frontierDeposits.count;
state=read('renascer.coral1');makeWorld();assert.equal(frontierDeposits.count,count);
assert.deepEqual(state.loot,[id]);
state.free=true;state.economy.regen=74.99;update(.02);updateDeposits();assert.equal(frontierDeposits.count,extended);
// Chart marks can be set by touch anywhere in the full atlas and the local zoom.
state.free=false;state.stage=4;state.x=172;state.z=15;
$('chart').getBoundingClientRect=()=>({left:10,top:20,width:400,height:400});
chartLocal=false;chart();
assert.ok($('panel').innerHTML.includes('Ponta do Farol'));
function mark(x,z,cx,cz,r){
 const ext=2*(r+r/15);
 $('chart').onclick({clientX:10+400*(.5+(x-cx)/ext),clientY:20+400*(.5+(z-cz)/ext)});
 assert.deepEqual(state.pin,{x,z});assert.deepEqual(read('renascer.coral1').pin,{x,z});
}
mark(151,-146,0,0,worldRadius);
chartLocal=true;chart();mark(190,32,180,20,90);
// Pilot across the former limit and keep position after save/load.
state.x=90;state.z=45;state.y=2;state.yaw=PI/2;state.sailing=true;state.vessel=0;
state.builds=[{kind:'Jangada',x:90,z:45,heading:PI/2,tier:1,charge:100}];state.calendar=240;
resetMotion();swimming=false;keys.add('KeyW');update(2.5);keys.clear();
assert.ok(state.x>95&&state.builds[0].x===state.x,[state.x,state.z,state.builds[0]]);
save();state=read('renascer.coral1');assert.ok(state.sailing&&state.x>95);
state.sailing=false;state.builds=[];state.fiber=3;state.alloy=2;resetMotion();
// Find a genuine buildable location at an outer island; no scripted bypass.
let site=null;
for(let z=0;z<31&&!site;z+=1)for(let x=153;x<187&&!site;x+=1){
 state.x=x;state.z=z;state.y=supportAt(x,z)+1.68;state.yaw=0;
 draft={kind:'Abrigo',angle:0};
 const p=locateSite();if(!p.reason)site=p.b;
}
assert.ok(site);finishSite(true);assert.equal(state.builds.length,1);assert.ok(hypot(state.builds[0].x,state.builds[0].z)>90);
assert.equal(state.fiber,1);assert.equal(state.alloy,1);
state=read('renascer.coral1');makeWorld();assert.equal(cabins.length,1);
assert.ok(hypot(cabins[0].b.x,cabins[0].b.z)>90);
// All extra render layers disappear in a non-surface zone.
state.zone=3;makeWorld();
assert.equal(frontierTiles.length,0);assert.equal(frontierSea.count,0);assert.equal(frontierScenery.count,0);assert.equal(frontierDeposits.count,0);
`);
console.log('Expansão, setores, mapa, navegação, recursos e saves OK');
