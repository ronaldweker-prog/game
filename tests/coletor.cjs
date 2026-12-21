// The collector's cached housing and hinged jaws follow the palm in both views.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();state.collector=true;
const mesh=fn=>{cursor=0;fn();const part=vertices.slice(0,cursor);cursor=0;assert.ok(part.length>0&&part.every(Number.isFinite));return part};
const wrist=[.21,-.23,.42],grasp={r:[1,0,0],u:[0,1,0],f:[0,0,1]};
const rotated={r:[0,0,-1],u:[0,1,0],f:[1,0,0]};
collectorMeshCache.clear();
let rods=0,ovals=0;const rr=rod,oo=oval;
rod=(...a)=>{rods++;rr(...a)};oval=(...a)=>{ovals++;oo(...a)};
const a=mesh(()=>gatherProp(wrist,0,true,null,grasp)),cold=rods;
assert.equal(collectorMeshCache.size,3);
rods=ovals=0;
assert.deepEqual(a,mesh(()=>gatherProp(wrist,0,true,null,grasp)));
assert.ok(rods<=2&&rods<cold&&ovals===0);
const b=mesh(()=>gatherProp(wrist,0,true,null,rotated));
const body=collectorMeshCache.get('body/'+suitColors[(state.look||basicLook).trim].join(','));
assert.equal(a.length,b.length);
for(let i=0;i<body.length;i+=10){
 assert.ok(abs(b[i]-(wrist[0]+a[i+2]-wrist[2]))<.000002);
 assert.ok(abs(b[i+2]-(wrist[2]-a[i]+wrist[0]))<.000002);
 assert.ok(abs(b[i+3]-a[i+5])<.000002);
 assert.ok(abs(b[i+5]+a[i+3])<.000002);
}
assert.ok(collectorJawAngle(.25,true)>collectorJawAngle(0,false));
assert.ok(collectorJawAngle(.56,true)<0);
assert.ok(abs(collectorJawAngle(1,true)-collectorJawAngle(0,false))<1e-6);
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);
 for(const inWater of [false,true]){
  swimming=inWater;motion.dive=inWater?1:0;
  for(const progress of [0,.25,.56,.92]){
   motion.pickup=progress?{origin:[state.x,state.y-.4,state.z-1.7],type:1,marine:inWater}:null;
   motion.reach=progress?.42*(1-progress):0;
   const before=JSON.stringify(state);
   mesh(firstPersonHands);mesh(diver);
   assert.equal(JSON.stringify(state),before);
  }
 }
}
for(let trim=0;trim<suitColors.length;trim++){
 state.look={...basicLook,trim};mesh(()=>gatherProp(wrist,0,true,null,grasp));
}
assert.ok(collectorMeshCache.size<=16);
`);
console.log('Coletor: geometria em cache, juntas, aderência à palma, ambas as câmeras e perfis OK.');
