// Third-person scramble: same physics and terrain, articulated exterior.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();state.third=true;
for(const [x,z,yaw,water] of [[-75.41993961172466,30.190009322256564,1.6592036732051025,false],[-18.548949879546573,-12.646697528053277,2.1692036732051023,true]]){
 Object.assign(state,{x,z,yaw,y:water?.44:floorAt(x,z)+1.68,pitch:-.14,stamina:100,oxygen:80});
 swimming=water;velocity=0;resetMotion();release();hud();
 const job=climbTarget();assert.ok(job);assert.equal(job.braced,!water);
 if(water){$('jump').onpointerdown({pointerId:1});update(.016);$('jump').onpointerup()}else{keys.add('Space');update(.016);keys.delete('Space')}
 assert.ok(motion.climb);
 let frames=0,contacts=[0,0],maxWeights=[0,0];
 while(motion.climb&&frames++<100){
  update(.016);if(!motion.climb)break;
  const rig=diverRig();
  for(const side of [-1,1]){
   const a=climbThirdArmPose(rig,side),j=(side+1)/2;
   assert.ok(abs(hypot(...sub(a.elbow,a.shoulder))-.307)<.00001);
   assert.ok(abs(hypot(...sub(a.wrist,a.elbow))-.268)<.00001);
   assert.ok(a.frame.direction.every(Number.isFinite)&&a.frame.across.every(Number.isFinite));
   maxWeights[j]=max(maxWeights[j],a.weight);
   if(a.weight>.9999){assert.ok(hypot(...sub(rigPoint(rig,a.wrist),a.target))<.0001);contacts[j]++}
  }
  if(frames%8===0){
   cursor=0;diver();assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));assert.ok(cursor<650000);cursor=0;
  }
 }
 assert.ok(!motion.climb&&frames<100);assert.deepEqual([state.x,state.y,state.z],job.end);
 if(!water)assert.ok(contacts.every(n=>n>0),JSON.stringify({contacts,maxWeights}));
 assert.equal(state.third,true);
}
`);
console.log('Escalada: terceira pessoa, pose anatômica, apoio das mãos e saída da água OK.');
