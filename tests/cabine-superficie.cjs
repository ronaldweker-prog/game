require('./jogo.cjs')(`
{
state=fresh();state.stage=4;state.fiber=12;state.alloy=17;makeWorld();respawn();play();
const b={kind:'Jangada',tier:2,x:0,z:42,heading:.61,charge:70,hull:100,nextHarvest:200};
state.builds=[b];state.deckBoat=0;
const at=(u,v,yaw=b.heading)=>{[state.x,state.z]=sitePoint(b,u,v);state.y=deckHeight(b)+1.68;state.yaw=yaw;state.pitch=0;resetMotion();};
at(1.65,.52);assert.ok(!wheelhouseInstallable(b));assert.ok(!installWheelhouse(b));
at(.6,1.1);state.alloy=5;assert.ok(!installWheelhouse(b));state.alloy=17;
assert.ok(wheelhouseInstallable(b));inventory();
const install=buttons.findLast(x=>x.textContent==='Instalar cabine • 4 fibras + 6 ligas');assert.ok(install&&!install.disabled);install.onclick();assert.deepEqual(b.wheelhouse,{door:1,goal:1});assert.equal(state.fiber,8);assert.equal(state.alloy,11);
install.onclick();assert.equal(state.fiber,8);play();
assert.ok(wheelhouseWall(b,1.8,.52));assert.ok(!wheelhouseWall(b,.6,.52));
assert.ok(sheltered());swimming=true;state.y=-.4;assert.ok(!sheltered());swimming=false;at(.6,1.1);
const point=(u,v)=>sitePoint(b,u,v),target=point(1.43,.63);
at(.69,1.15);state.yaw=atan2(target[0]-state.x,state.z-target[1]);
assert.equal(surfaceDeckCommand(b).id,'wheelhouseDoor');
assert.ok(surfaceAction());assert.equal(b.wheelhouse.goal,0);
const mesh=fn=>{cursor=0;fn();const m=vertices.slice(0,cursor);assert.ok(m.every(Number.isFinite));cursor=0;return m};
const a=mesh(()=>drawSurfaceCabin(b));
for(let i=0;i<30;i++)updateWheelhouses(.02);
assert.ok(b.wheelhouse.door>0&&b.wheelhouse.door<1);
assert.notDeepEqual(mesh(()=>drawSurfaceCabin(b)),a);
for(let i=0;i<50;i++)updateWheelhouses(.02);
assert.equal(b.wheelhouse.door,0);assert.ok(abs(b.charge-69.7)<1e-5);assert.ok(wheelhouseWall(b,0,.52));
// Door physically stops the character, not just an interface label.
state.yaw=b.heading;keys.add('KeyW');for(let i=0;i<70;i++)update(.02);release();
assert.ok(surfaceLocal(b,state.x,state.z)[1]>=.81);
at(.69,1.15);state.yaw=atan2(target[0]-state.x,state.z-target[1]);b.charge=0;
assert.ok(surfaceAction());for(let i=0;i<125;i++)updateWheelhouses(.02);
assert.equal(b.wheelhouse.door,1,'manual release with empty battery');
state.yaw=b.heading;keys.add('KeyW');for(let i=0;i<70;i++)update(.02);release();
assert.ok(surfaceLocal(b,state.x,state.z)[1]<.20,'walk through open doorway');
// If the player enters the swept opening while closing, reverse safely.
at(.69,1.15);state.yaw=atan2(target[0]-state.x,state.z-target[1]);assert.ok(surfaceAction());
at(.65,.52);updateWheelhouses(.02);assert.equal(b.wheelhouse.goal,1);
at(.69,1.15);state.yaw=atan2(target[0]-state.x,state.z-target[1]);assert.ok(surfaceAction());delete state.deckBoat;
for(let i=0;i<130;i++)updateWheelhouses(.02);
assert.equal(b.wheelhouse.door,0,'offscreen simulation');
state.deckBoat=0;at(.6,1.1);save();state=read('renascer.coral1');assert.ok(restoreSurfaceDeck());
const c=activeDeck();assert.equal(c.wheelhouse.door,0);assert.equal(c.wheelhouse.goal,0);
for(const profile of ['performance','balanced','ultra']){
 selectGraphics(profile);const solid=mesh(()=>drawRaft(c)),glass=mesh(()=>drawSurfaceCabinGlass(c));
 assert.ok(solid.length>5000&&glass.length>100);
 assert.ok(glass.every((v,i)=>i%10!==9||v===43));
}
assert.ok(wheelhouseCache.size<=4);
delete state.deckBoat;state.sailing=true;state.vessel=0;state.third=true;
assert.ok(mesh(()=>drawSurfaceCabin(c)).length<mesh(()=>wheelhousePart(false)).length);
assert.equal(mesh(()=>drawSurfaceCabinGlass(c)).length,0);
}
`);
console.log('Cabine de superfície: instalação, porta animada, colisão, reabertura, acionamento manual, simulação distante, persistência, vidro e perfis OK.');
