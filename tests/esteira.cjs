// Wake geometry from actual boat and submarine navigation, not input.
require('./jogo.cjs')(`
function seaStart(){
 state=fresh();state.stage=4;respawn();play();release();resetMotion();
 Object.assign(state,{x:0,z:45,y:.44,yaw:PI,calendar:240});swimming=true;
}
seaStart();
cursor=0;pontoon(0,0);
assert.ok(cursor>5000&&cursor<24000&&vertices.subarray(0,cursor).every(Number.isFinite));
for(let i=0;i<cursor;i+=10){
 assert.ok(abs(vertices[i])<=.421&&abs(vertices[i+2])<=3.261);
 assert.ok(abs(hypot(vertices[i+3],vertices[i+4],vertices[i+5])-1)<.0001);
}
cursor=0;
const boat={kind:'Jangada',x:0,z:45,heading:PI,tier:1,charge:100,hull:100};
state.builds.push(boat);changeCrew();update(.85);assert.ok(state.sailing);
keys.add('KeyW');update(1.5);release();
assert.ok(boat.z>47&&motion.vesselPatches.length>=4);
assert.ok(motion.spray.length>0&&motion.spray.every(p=>Number.isFinite(p.vy)));
const trail=motion.vesselPatches[0],old=[trail.x,trail.z,trail.ux,trail.uz];
assert.ok(trail.uz>.9&&trail.z<boat.z);
state.third=true;state.pitch=-.65;cursor=0;drawVesselWake(viewingVolume(camera(.02)));
assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
keys.add('KeyD');update(.45);release();
assert.deepEqual([trail.x,trail.z,trail.ux,trail.uz],old);
update(3);update(4);
assert.equal(motion.vesselPatches.length,0,'no new wake at rest');
keys.add('KeyS');update(1.5);release();assert.ok(motion.vesselPatches.some(p=>p.uz<-.1));
save();assert.ok(!('vesselPatches' in read('renascer.coral1')));
const sx=boat.x,sz=boat.z;
resetMotion();for(let i=0;i<100;i++)vesselWake(boat,sx,sz,.02);assert.equal(motion.vesselPatches.length,0);
for(let n=0;n<1000;n++)vesselWake(boat,sx-.1,sz,.02);
assert.equal(motion.vesselPatches.length,64);assert.ok(motion.spray.length<=28);resetMotion();assert.equal(motion.vesselPatches.length,0);
seaStart();state.fiber=10;state.alloy=10;assert.ok(buildSub());assert.ok(enterExitSub());update(1.9);
const craft=state.sub;assert.ok(activeSub()===craft);
keys.add('KeyW');update(1.8);release();
assert.ok(motion.vesselPatches.length>=2);
keys.add('KeyC');update(2);release();assert.ok(craft.y< -2);
motion.vesselPatches.length=0;keys.add('KeyW');update(1.5);release();assert.equal(motion.vesselPatches.length,0);
keys.add('Space');update(3);release();assert.equal(craft.y,subSurface);assert.ok(motion.waterRings.length>0);
seaStart();
const ship={kind:'Jangada',x:0,z:27,heading:PI,tier:2,charge:100};
state.builds=[ship];state.call={id:0,x:0,z:45};state.yaw=PI;
update(1);assert.ok(ship.z>30&&motion.vesselPatches.length>0);
cursor=0;drawVesselWake(viewingVolume(camera(.02)));assert.equal(cursor,0,'wake behind the view not drawn');
seaStart();state.sub={x:0,z:59,y:-4,heading:0,charge:85,hull:100,powerAt:240};
assert.ok(callSub(true));update(3);assert.equal(state.sub.y,subSurface);assert.ok(motion.waterRings.length>0);
update(3);assert.ok(state.sub.z<58&&motion.vesselPatches.length>0);
state.zone=1;tickWaterEffects(.02);assert.equal(motion.vesselPatches.length,0);
`);
