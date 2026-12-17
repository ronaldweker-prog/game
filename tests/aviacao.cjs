require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();release();
state.fiber=50;state.alloy=60;state.x=0;state.z=18;state.y=supportAt(0,18)+1.68;state.yaw=0;
let site=airPadSite();
if(!site){
 for(let x=-40;x<=40&&!site;x+=4)for(let z=-40;z<=40&&!site;z+=4){
  if(floorAt(x,z)<.4)continue;
  Object.assign(state,{x,z,y:supportAt(x,z)+1.68});site=airPadSite();
 }
}
assert.ok(site,'safe construction site');
const initialFiber=state.fiber,initialAlloy=state.alloy;
assert.ok(buildAirPad());const pad=airPads()[0];
assert.equal(state.fiber,initialFiber-6);assert.equal(state.alloy,initialAlloy-9);
assert.equal(supportAt(pad.x,pad.z),pad.y);
Object.assign(state,{x:pad.x,z:pad.z,y:pad.y+1.68});
assert.ok(buildAirframe(pad));const a=localAircraft();
assert.equal(airDock(a),pad);assert.equal(state.alloy,initialAlloy-24);
const e=airExitPoint(a);assert.ok(e);Object.assign(state,{x:e.x,y:e.y,z:e.z});
assert.equal(nearAir(),a);assert.ok(enterExitAir());assert.equal(activeAir(),a);
for(let i=0;i<90;i++)update(.02);assert.equal(airMotion.transfer,null);
assert.ok(startAirRoute(pad,false));for(let i=0;i<250;i++)update(.02);
assert.ok(!airMotion.job&&!airDock(a));assert.ok(a.y>pad.y+5);
const before=a.charge;const pos=[a.x,a.y,a.z];
for(let i=0;i<65;i++)driveAir(0,1,0,.02);
assert.ok(hypot(a.x-pos[0],a.z-pos[2])>.5);assert.ok(a.charge<before);assert.ok(airMotion.speed>0);
for(let i=0;i<120;i++)driveAir(0,0,0,.02);
assert.ok(abs(airMotion.speed)<.1);
Object.assign(a,{...airPadPose(pad),y:pad.y+6,heading:pad.heading+.25});
assert.ok(restoreAir());assert.ok(airLandingCandidate()===pad);assert.ok(startAirRoute(pad,true));
for(let i=0;i<600&&airMotion.job;i++)update(.02);
assert.equal(airDock(a),pad);assert.equal(a.heading,pad.heading);
a.charge=50;pad.charge=90;pad.at=state.calendar-5;tickAirPads();assert.ok(a.charge>50);
assert.equal(airRoute(a,pad,true),null,'cannot land while anchored');
const c=camera();drawAirframe(a,c,true);drawAirPad(pad,c);assert.ok(vertices.slice(0,cursor).every(Number.isFinite));cursor=0;
state.third=true;const external=camera();assert.ok(hypot(...sub(external.eye,c.eye))>2);drawAirframe(a,external,false);assert.ok(vertices.slice(0,cursor).every(Number.isFinite));cursor=0;
assert.ok(enterExitAir());for(let i=0;i<90;i++)update(.02);
assert.equal(activeAir(),null);assert.ok(nearAir());a.hull=62;
assert.ok(repairAir(pad));assert.equal(a.hull,94);
const savedState=JSON.parse(JSON.stringify(state));state=savedState;
assert.ok(airDock(localAircraft()));assert.equal(airPads().length,1);
state.zone=2;state.stage=7;respawn();makeWorld();
assert.equal(localAircraft(),null);let sky=airPadSite();
if(!sky)for(let x=-12;x<=12&&!sky;x+=3)for(let z=-5;z<=12&&!sky;z+=3){Object.assign(state,{x,z,y:supportAt(x,z)+1.68});sky=airPadSite()}
assert.ok(sky,'sky has legal pad');assert.ok(buildAirPad());
const q=airPads()[1];Object.assign(state,{x:q.x,z:q.z,y:q.y+1.68});assert.ok(buildAirframe(q));
const own=localAircraft(),exit=airExitPoint(own);Object.assign(state,{x:exit.x,y:exit.y,z:exit.z});assert.ok(enterExitAir());update(2);
assert.ok(startAirRoute(q,false));update(5);const oldY=own.y;keys.add('Space');update(1);keys.delete('Space');assert.ok(own.y>oldY+.5);
keys.add('KeyC');update(2);keys.delete('KeyC');assert.ok(own.y<oldY+.5);
for(let i=0;i<200;i++)driveAir(0,0,0,.02);
assert.ok(!airClear(own,own.x,80,own.z));assert.ok(!airClear(own,own.x,.1,own.z));
console.log('Vértice: instalação, embarque, decolagem, voo, pouso, travamento, carga, reparo, câmeras, persistência e plataforma aérea OK');
`)
