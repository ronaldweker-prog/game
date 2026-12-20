// Physical splash and swimming wake: world-relative, bounded and transient.
require('./jogo.cjs')(`
function startWater(y){
 state=fresh();state.stage=4;respawn();play();release();resetMotion();
 Object.assign(state,{x:0,z:42,y,pitch:0,yaw:PI});
 velocity=0;swimming=y<.5;
}
startWater(5);
for(let i=0;i<120&&!motion.waterRings.length;i++)update(.02);
assert.equal(motion.waterRings.length,1);
const ring=motion.waterRings[0],pos=[ring.x,ring.z];
assert.ok(ring.strength>.6&&motion.spray.length>=10);
const drop=motion.spray[0],y=drop.y;
state.yaw+=PI;update(.1);
assert.deepEqual([ring.x,ring.z],pos);
assert.ok(drop.y>y&&ring.age>.08);
assert.ok(motion.spray.every(p=>[p.x,p.y,p.z,p.vy,p.size].every(Number.isFinite)));
drawBreath(viewingVolume(camera(.02)));waterUniforms();
update(2);assert.equal(motion.waterRings.length,0);assert.equal(motion.spray.length,0);
startWater(.44);keys.add('KeyW');
for(let i=0;i<120;i++){update(.02);assert.ok(motion.waterRings.length<=3)}
assert.ok(motion.waterRings.length>0&&motion.spray.length===0);
assert.ok(motion.waterRings.every(r=>r.strength<=.48));
release();startWater(-3);keys.add('KeyW');update(2);
assert.equal(motion.waterRings.length,0);
release();startWater(.44);
canvas.onpointerdown({pointerId:1,pointerType:'touch',clientX:120,clientY:350});
canvas.onpointermove({pointerId:1,pointerType:'touch',clientX:120,clientY:200});
update(2);assert.ok(motion.waterRings.length>0);
canvas.onpointerup({pointerId:1});release();
for(let n=0;n<12;n++)waterContact(0,42,1);
assert.equal(motion.waterRings.length,3);assert.equal(motion.spray.length,28);
save();assert.ok(!('waterRings' in read('renascer.coral1'))&&!('spray' in read('renascer.coral1')));
resetMotion();assert.equal(motion.waterRings.length+motion.spray.length,0);
`);
