require('./jogo.cjs')(`
state=fresh();state.stage=3;respawn();play();state.fiber=50;state.alloy=65;
Object.assign(state,{x:0,z:18,y:floorAt(0,18)+1.68,yaw:0});
let spot=roverSite();
if(!spot)for(let x=-40;x<40&&!spot;x+=3)for(let z=-40;z<40&&!spot;z+=3){
 if(floorAt(x,z)<.5)continue;
 Object.assign(state,{x,z,y:floorAt(x,z)+1.68});spot=roverSite();
}
assert.ok(spot,'there is a legitimate Talude assembly area');
roverPanel();buttons.findLast(b=>b.textContent==='Montar Talude 6×6').onclick();
const r=state.rover;assert.ok(r);assert.equal(state.fiber,45);assert.equal(state.alloy,55);
assert.equal(roverSite(),null);assert.equal(buildRover(),false);
const p=roverFootprint(r);assert.equal(p.wheels.length,6);assert.ok(roverClear(r,p));
for(const w of p.wheels)assert.ok(abs(w.y-roverWheelRadius-floorAt(w.x,w.z))<1e-8);
let exit=null;
for(const side of [-1,1]){
 const [x,,z]=subPoint(r,side*1.86,0,.71);
 Object.assign(state,{x,z,y:floorAt(x,z)+1.68});
 const e=roverExit(r,false);if(e){exit=e;break}
}
assert.ok(exit,'accessible side');assert.equal(nearRover(),r);
roverPanel();const kit=buttons.findLast(b=>b.textContent.startsWith('Instalar módulo de carga'));assert.ok(!kit.disabled);kit.onclick();
assert.ok(r.cargo);assert.equal(state.fiber,44);assert.equal(state.alloy,53);
for(let i=0;i<24;i++)assert.ok(roverCargo(r,'fiber',1));
assert.equal(roverCargo(r,'alloy',1),false);assert.ok(roverCargo(r,'fiber',-1));assert.equal(r.cargo.fiber,23);
const exported=JSON.parse(JSON.stringify(state));assert.equal(exported.rover.cargo.fiber,23);
play();assert.ok(enterExitRover());assert.equal(activeRover(),r);
let prev=camera();
for(let i=0;i<84;i++){
 update(.02);const c=camera();
 assert.ok([...c.eye,...c.forward,...c.right,...c.up].every(Number.isFinite));
 assert.ok(hypot(...sub(c.eye,prev.eye))<.25,'continuous entry');
 cursor=0;drawRover(r,c,true);if(roverMotion.transfer)roverTransferHands(c);
 assert.ok(vertices.slice(0,cursor).every(Number.isFinite));prev=c;
}
assert.equal(roverMotion.transfer,null);
assert.equal(roverCargo(r,'alloy',1),false);
const before={x:r.x,z:r.z,heading:r.heading,charge:r.charge};
for(let i=0;i<35;i++)update(.02);
assert.equal(r.heading,before.heading);
keys.add('KeyW');for(let i=0;i<25;i++)update(.02);keys.delete('KeyW');
axisY=.8;axisX=.18;for(let i=0;i<45;i++)update(.02);axisY=axisX=0;
assert.ok(hypot(r.x-before.x,r.z-before.z)>.35,'drives on actual terrain');assert.ok(r.charge<before.charge);assert.ok(abs(dockAngle(before.heading,r.heading))>.006,'steering from touch axis changes heading');
assert.ok(abs(roverMotion.body.y-roverFootprint(r).y)<=.091,'bounded suspension travel');
assert.ok(abs(roverMotion.body.bank-roverFootprint(r).bank)<=.081);
toggleLamp();assert.equal(r.lights,false);toggleLamp();assert.equal(r.lights,true);
assert.equal(enterExitRover(),false,'must brake before exiting');
keys.add('Space');for(let i=0;i<100;i++)update(.02);keys.delete('Space');
assert.ok(abs(roverMotion.speed)<.1);
assert.ok(roverClear(r));
const c=camera();state.third=true;const ext=camera();
assert.ok(hypot(...sub(c.eye,ext.eye))>2);
cursor=0;drawRover(r,ext,false);assert.ok(vertices.slice(0,cursor).every(Number.isFinite));assert.ok(cursor/10<55000,'close exterior vertex budget');cursor=0;
const oldState=JSON.parse(JSON.stringify(state));state=oldState;assert.ok(restoreRover());assert.equal(activeRover(),state.rover);
const rr=state.rover;
assert.ok(!roverClear(rr,roverFootprint(rr,worldRadius,0,0)));
assert.ok(!roverClear(rr,roverFootprint(rr,52,52,0)),'cannot drive through ocean');
const q=roverFootprint(rr);block(q.x,q.z,.5,q.y-1,q.y+2);assert.ok(!roverClear(rr,q),'solid obstacle blocks vehicle');obstacles.pop();
const beforeExit=camera();assert.ok(enterExitRover());
for(let i=0;i<90;i++)update(.02);
assert.ok(!activeRover());assert.ok(!roverMotion.transfer);assert.equal(state.third,false);
assert.ok(nearRover());
const old=!!state.roverPilot;const a=state.x,b=state.z;
const [nx,nz]=roverPlayerSlide(rr.x,rr.z);assert.ok(roverOverlap(rr,nx,nz,.25)<=max(0,roverOverlap(rr,a,b,.25))+.0001);
assert.equal(!!state.roverPilot,old);
rr.hull=50;rr.charge=50;roverPanel();buttons.findLast(b=>b.textContent.startsWith('Reparar 35%')).onclick();assert.equal(rr.hull,85);
state.zone=1;state.calendar=240;rr.at=220;tickRover();assert.ok(rr.charge>50);assert.equal(localRover(),null);
state.zone=0;assert.equal(rr.cargo.fiber,23);
console.log('Talude: construção, custo, rodas, suporte, acesso, pilotagem, frenagem, carga, reparo, câmeras, save e recarga à distância OK');
`)
