require('./jogo.cjs')(`{
state=fresh();state.stage=4;respawn();play();release();state.calendar=240;
state.x=0;state.z=42;state.y=.44;state.yaw=PI;swimming=true;state.fiber=30;state.alloy=40;
assert.ok(buildHabitat());const h=habitats()[0];
assert.ok(dockSite(h),'berth on first safe site');
assert.equal(buildDock(h),false,'must build from inside');
const approach=subPoint(h,0,1.45,4.65);[state.x,state.y,state.z]=approach;state.yaw=h.heading+PI;swimming=true;resetMotion();play();
assert.ok(enterExitHabitat());update(3);assert.equal(activeHabitat(),h);
const resources=[state.fiber,state.alloy];habitatPanel();
const install=buttons.findLast(b=>b.textContent.startsWith('Instalar berço Nimbo'));assert.ok(!install.disabled);install.onclick();
assert.ok(h.dock);assert.equal(state.fiber,resources[0]-3);assert.equal(state.alloy,resources[1]-5);assert.equal(buildDock(h),false);
const d=dockPose(h);assert.ok(subClear(d));assert.ok(subClear(d,d.x,d.y+2.45,d.z,d.heading));
const rail=subPoint(d,0,-1.28,1.42);assert.ok(dockObstruction(...rail,.1));assert.equal(subClear(d,d.x,d.y-.62,d.z,d.heading),false);
const out=subPoint(h,0,1.68,1.55);[state.x,state.y,state.z]=out;play();assert.ok(enterExitHabitat());update(3);
assert.equal(activeHabitat(),null);
const b=state.sub={...d,y:d.y+2.65,heading:d.heading+.21,charge:66,hull:70,powerAt:state.calendar};
state.subPilot=true;assert.ok(restoreSub());assert.equal(nearbyDock(),h);
subMotion.speed=2;assert.equal(dockRoute(b,h,true),null);subMotion.speed=0;
subPanel();const author=buttons.findLast(b=>b.textContent==='Autorizar acoplamento assistido');assert.ok(author&&!author.disabled);author.onclick();
assert.ok(subMotion.docking);
let i=0,prior={...b};
while(subMotion.docking&&i++<1000){
 keys.add('KeyW');update(.02);assert.ok(subClear(b));assert.ok(hypot(b.x-prior.x,b.y-prior.y,b.z-prior.z)<.09);
 if(i%25===0){cursor=0;drawDock(h,camera());assert.ok(cursor>3000&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0}
 prior={...b};
}
release();assert.ok(i<1000);assert.equal(dockedHabitat(),h);assert.ok(!subMotion.docking);assert.equal(b.y,d.y);
keys.add('KeyW');keys.add('Space');update(2);release();
assert.equal(b.y,d.y);assert.equal(b.x,d.x);assert.equal(b.z,d.z);assert.equal(dockedHabitat(),h);
h.charge=74;b.charge=40;dockPower(h,10);assert.ok(b.charge>49&&h.charge<64);
h.charge=27;b.charge=30;dockPower(h,10);assert.equal(b.charge,30);assert.equal(h.charge,27);
h.charge=85;b.charge=30;h.at=state.calendar;const prev=state.calendar;state.calendar+=30;tendAll(prev);assert.ok(b.charge>40&&h.at===state.calendar);
save();state=read('renascer.coral1',null);assert.ok(restoreSub());const r=dockedHabitat();assert.ok(r);
assert.equal(callSub(false),false);assert.ok(startDock(r,false));update(.02);assert.ok(abortDock());assert.equal(dockedHabitat(),r);
state.oxygen=100;assert.ok(enterExitSub());update(2);assert.ok(!activeSub());assert.equal(dockedHabitat(),r);assert.ok(!callSub(false));
const door=subPoint(r,0,1.45,4.65);[state.x,state.y,state.z]=door;swimming=true;state.yaw=r.heading+PI;resetMotion();play();assert.ok(enterExitHabitat());update(3);
r.charge=65;const hull=state.sub.hull,alloy=state.alloy;assert.ok(repairDocked(r));assert.equal(state.sub.hull,min(100,hull+35));assert.equal(state.alloy,alloy-1);assert.equal(r.charge,57);
delete state.habitatInside;state.subPilot=true;assert.ok(restoreSub());subPanel();buttons.findLast(b=>b.textContent==='Desacoplar e elevar').onclick();assert.ok(subMotion.docking);
update(5);assert.ok(!subMotion.docking);assert.equal(dockedHabitat(),null);assert.ok(state.sub.y>d.y+2.4);assert.ok(subClear(state.sub));
console.log('Acoplamento: construção, manobra física, energia, reserva, reparo e persistência OK.');
}`);
