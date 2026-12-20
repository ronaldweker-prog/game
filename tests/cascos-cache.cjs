// Checks immutable meshes against direct retessellation, on actual renderer paths.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();state.economy.regen=42;
const mesh=fn=>{cursor=0;fn();const m=vertices.slice(0,cursor);assert.ok(m.every(Number.isFinite));cursor=0;return m};
const compare=(a,b,tol=0.00004)=>{assert.equal(a.length,b.length);let maxErr=0;for(let i=0;i<a.length;i++)maxErr=max(maxErr,abs(a[i]-b[i]));assert.ok(maxErr<tol,maxErr)};
const boat={kind:'Jangada',x:3.14,z:-30.5,heading:.8,tier:0,nextHarvest:44,cargo:{fiber:2,alloy:1}};
state.builds=[boat];
for(let tier=0;tier<=2;tier++){
 boat.tier=tier;
 const local=mesh(()=>hull({x:0,z:0,tier},false,tier===2));
 const direct=mesh(()=>hull(boat,false,tier===2));
 const placed=mesh(()=>appendPart(local,[boat.x,0,boat.z]));
 compare(direct,placed);
 const a=mesh(()=>drawRaft(boat));const size=raftHullCache.size;
 assert.deepEqual(mesh(()=>drawRaft(boat)),a);assert.equal(raftHullCache.size,size);
 assert.ok(local.some((v,i)=>i%10===1&&abs(v-.35)<.000001));
}
const dry=mesh(()=>drawRaft(boat));state.economy.regen=60;
const crops=mesh(()=>drawRaft(boat));assert.ok(crops.length>dry.length);
state.sailing=true;state.vessel=0;state.third=true;
const cut=mesh(()=>drawRaft(boat));assert.equal(crops.length-cut.length,mesh(()=>hull({x:0,z:0,tier:2},true,true)).length-mesh(()=>hull({x:0,z:0,tier:2},true,false)).length);assert.ok(crops.length>cut.length);
motion.rudder=.75;const steered=mesh(()=>drawRaft(boat));assert.notDeepEqual(steered,cut);
boat.cargo.fiber=14;assert.notDeepEqual(mesh(()=>drawRaft(boat)),steered);
assert.ok(raftHullCache.size<=6);
state.sailing=false;state.third=false;
const craft={x:-9.2,y:-4.5,z:-40.2,heading:1.17,charge:85,hull:100,reinforced:false,lights:false};
for(const cabin of [false,true])for(const detail of [false,true])for(const hatch of [false,true])for(const reinforced of [false,true]){
 const local=mesh(()=>subHullGeometry({x:0,y:0,z:0,heading:0},cabin,detail,hatch,reinforced));
 const c=cos(craft.heading),s=sin(craft.heading);
 const placed=mesh(()=>appendPart(local,[craft.x,craft.y,craft.z],[[c,0,s],[0,1,0],[-s,0,c]]));
 const direct=mesh(()=>subHullGeometry(craft,cabin,detail,hatch,reinforced));
 // Rod framing chooses a different tangent under yaw; the smooth loft must
 // match position/normal exactly, while round cross sections can rotate.
 assert.equal(placed.length,direct.length);
 const rings=detail?24:14;let faces=0;
 const loft=[-1.72,-1.42,-.75,.16,.82,1.35,1.66,1.74];
 for(let i=0;i<7;i++)for(let j=0;j<rings;j++){
  const sn=sin(TAU*(j+.5)/rings),w=loft[i+1];
  if(hatch&&i===2&&sn>.89||cabin&&(w>1.35||w>.16&&sn>-.5))continue;
  faces+=6;
 }
 compare(placed.slice(0,faces*10),direct.slice(0,faces*10));
}
state.x=craft.x;state.y=craft.y;state.z=craft.z;state.sub=craft;
const normal=mesh(()=>drawSub(craft,false));
const size=subHullCache.size;assert.deepEqual(mesh(()=>drawSub(craft,false)),normal);assert.equal(subHullCache.size,size);
craft.reinforced=true;assert.ok(mesh(()=>drawSub(craft,false)).length>normal.length);
const reinforced=mesh(()=>drawSub(craft,false));craft.lights=true;assert.notDeepEqual(mesh(()=>drawSub(craft,false)),reinforced);
const prop=mesh(()=>drawSub(craft,false));state.calendar+=1;subMotion.speed=2;assert.notDeepEqual(mesh(()=>drawSub(craft,false)),prop);
const pilot=mesh(()=>drawSub(craft,true));craft.charge=10;craft.hull=30;assert.notDeepEqual(mesh(()=>drawSub(craft,true)),pilot);
assert.ok(subHullCache.size<=16);
for(const p of ['ultra','balanced','performance']){selectGraphics(p);assert.ok(mesh(()=>drawSub(craft,false)).length>1000);assert.ok(mesh(()=>drawRaft(boat)).length>1000)}
save();state=read('renascer.coral1');assert.equal(state.sub.charge,10);assert.equal(state.sub.reinforced,true);
console.log('Cascos: loft/normal, convés, três módulos/perfis, colheita, carga, leme, reforço, luzes, hélices, cabine e saves OK');
`);
