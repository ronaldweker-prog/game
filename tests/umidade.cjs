// Local suit moisture, water transfer and stable material tagging.
require('./jogo.cjs')(`{
state=fresh();state.stage=4;respawn();play();release();
assert.equal(moistureValue(state.suitWet),0);
state.x=0;state.z=42;state.y=.44;swimming=true;
update(.8);
assert.ok(state.suitWet>.85&&state.bootWet>.94);
save();const stored=read('renascer.coral1');assert.equal(stored.suitWet,state.suitWet);assert.ok(!('bootPrints' in stored));
state=stored;resetMotion();const wet=state.suitWet;
Object.assign(state,{x:0,z:18,y:supportAt(0,18)+1.68,yaw:0,pitch:-1.2});swimming=false;
wetClothesStep(1,0);assert.ok(state.suitWet<wet&&state.suitWet>wet*.96);
state.suitWet=NaN;state.bootWet=99;wetClothesStep(.02,0);assert.ok(moistureValue(state.suitWet)===0&&state.bootWet<=1);
delete state.suitWet;delete state.bootWet;
for(let n=0;n<100;n++)wetClothesStep(.02,1);
assert.ok(state.suitWet>.2&&state.bootWet>.2);
const rain=state.suitWet;
state.builds.push({kind:'Abrigo',x:state.x,z:state.z,heading:0});
wetClothesStep(2,1);assert.ok(state.suitWet<rain);state.builds.length=0;
state.suitWet=state.bootWet=1;
let copies=0;
for(const side of [-1,1]){
 let pos;
 for(let z=13;z<30&&!pos;z+=.25)if(floorAt(0,z)>.15&&floorAt(0,z)<1.2&&abs(supportAt(0,z)-floorAt(0,z))<.02)pos={x:0,z,yaw:0};
 assert.ok(pos);Object.assign(state,{x:pos.x,z:pos.z,y:floorAt(pos.x,pos.z)+1.68});
 wetPrint(pos,side);copies++;
}
assert.equal(motion.bootPrints.length,copies);
const marks=motion.bootPrints.map(p=>[p.x,p.z]);
state.yaw+=PI;tickWaterEffects(.2);assert.deepEqual(motion.bootPrints.map(p=>[p.x,p.z]),marks);
state.yaw=0;state.pitch=-1.3;cursor=0;drawBootPrints([]);
assert.equal(cursor,copies*120);assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
for(let i=0;i<100;i++)wetPrint({x:state.x,z:state.z,yaw:0},1);
assert.equal(motion.bootPrints.length,24);tickWaterEffects(16);assert.equal(motion.bootPrints.length,0);
for(const third of [true,false]){
 state.third=third;cursor=0;
 const begin=cursor;third?diver():firstPersonLegs();const data=vertices.slice(0,cursor);markPlayerCloth(begin);
 let marked=0;for(let i=9;i<cursor;i+=10){
  if(floor(data[i])===8){marked++;assert.equal(vertices[i],Math.fround(data[i]+41));assert.equal(vertices[i]%1,data[i]%1)}
  else assert.equal(vertices[i],data[i]);
 }
 assert.ok(marked>1000);cursor=0;
}
// Actual motion and sound independence; keyboard and touchscreen each leave traces.
state=fresh();state.stage=4;respawn();play();release();resetMotion();
settings.sound=false;state.bootWet=1;state.suitWet=.9;
state.x=0;state.z=18;state.y=supportAt(0,18)+1.68;state.yaw=0;swimming=false;
keys.add('KeyW');update(1.8);release();assert.ok(motion.bootPrints.length>0);
const count=motion.bootPrints.length;update(.4);assert.ok(motion.bootPrints.length>=count);
resetMotion();state.bootWet=1;
canvas.onpointerdown({pointerId:1,pointerType:'touch',clientX:120,clientY:350});
canvas.onpointermove({pointerId:1,pointerType:'touch',clientX:120,clientY:200});update(1.6);
canvas.onpointerup({pointerId:1});release();assert.ok(motion.bootPrints.length>0);
state.zone=3;state.suitWet=.8;wetClothesStep(1,1);assert.ok(state.suitWet<.8);
respawn();assert.equal(moistureValue(state.suitWet),0);
}`);
