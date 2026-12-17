require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();release();state.fiber=75;state.alloy=80;
state.x=0;state.z=18;state.y=supportAt(0,18)+1.68;state.yaw=0;
let site=airPadSite();
if(!site)for(let x=-40;x<=40&&!site;x+=4)for(let z=-40;z<=40&&!site;z+=4){if(floorAt(x,z)<.4)continue;Object.assign(state,{x,z,y:supportAt(x,z)+1.68});site=airPadSite()}
assert.ok(site);assert.ok(buildAirPad());const p=airPads()[0];Object.assign(state,{x:p.x,y:p.y+1.68,z:p.z});assert.ok(buildAirframe(p));const a=localAircraft();
assert.ok(buildHangar(p));
const e=airExitPoint(a);assert.ok(e);
const outside=subPoint(p,e.side*4.2,1.68,-1.15);
Object.assign(state,{x:outside[0],y:outside[1],z:outside[2]});
assert.equal(nearAir(),null,'opaque or glazed wall obstructs boarding');
const boardPos=subPoint(a,-2.66,airSeat,-1.15);
Object.assign(state,{x:boardPos[0],y:p.y+1.68,z:boardPos[2]});
const other=airExitPoint(a);assert.equal(other.side,-1);
assert.equal(nearAir(),a);const savedEye=[state.x,state.y,state.z];assert.ok(enterExitAir());
const tr=airMotion.transfer;assert.equal(tr.side,-1);assert.equal(a.accessSide,-1);
assert.ok(hypot(...sub(camera().eye,savedEye))<1e-6);
assert.equal(airHatchOpen(a),0);assert.equal(activeAir(),a);
let old=camera().eye,maxStep=0,maxHatch=0;
for(let i=0;i<70;i++){
 update(.02);
 const c=camera();maxStep=max(maxStep,hypot(...sub(c.eye,old)));old=c.eye;
 maxHatch=max(maxHatch,airHatchOpen(a));
 if(i%9===0){cursor=0;drawAirframe(a,c,airTransferProgress()>.72);const n=cursor;airTransferHands(c);assert.ok(cursor>n+2000);assert.ok(vertices.slice(0,cursor).every(Number.isFinite));}
}
assert.ok(maxStep<.18,'continuous eye movement');assert.ok(maxHatch>.95,'hatch actually opened');
update(.6);assert.equal(airMotion.transfer,null);assert.equal(airHatchOpen(a),0);assert.ok(hypot(...sub(camera().eye,subPoint(a,0,airSeat,.24)))<1e-6);
const stored=JSON.parse(JSON.stringify(state));state=stored;assert.ok(restoreAir());assert.equal(localAircraft().accessSide,-1);
const b=localAircraft();assert.ok(enterExitAir());assert.equal(airMotion.transfer.side,-1);
for(let i=0;i<90;i++)update(.02);
assert.equal(activeAir(),null);assert.equal(airMotion.transfer,null);assert.ok(nearAir());
console.log('Embarque: ambos os lados, trajeto seguro, câmera, escotilha, mãos e save OK');
`)
