// node tests/impacto.cjs
require('./jogo.cjs')(`
function place(x=0,z=7,height=0){
 state=fresh();state.stage=4;respawn();play();release();
 state.x=x;state.z=z;state.y=supportAt(x,z)+1.68+height;
 state.pitch=-1.05;state.stamina=100;state.hp=100;
 resetMotion();velocity=0;swimming=false;
}
function drop(height,fps,brace=false){
 place(0,7,height);if(brace){if(fps===30)$('dive').onpointerdown({pointerId:3});else keys.add('KeyC')}
 const dt=1/fps;
 for(let i=0;i<fps*3;i++){
  update(dt);
  if(state.y<=supportAt(state.x,state.z)+1.68001&&velocity===0)break;
 }
 assert.ok(abs(state.y-supportAt(state.x,state.z)-1.68)<.0001);
 assert.equal(velocity,0);
 return {hp:state.hp,stamina:state.stamina,impact:motion.impact};
}
let damageReference;
for(const fps of [24,30,60,120]){
 const ordinary=drop(.75,fps);
 assert.equal(ordinary.hp,100);
 const low=drop(2,fps);
 assert.equal(low.hp,100);
 assert.ok(low.impact.strength>0);
 const high=drop(5,fps);
 assert.ok(high.hp<97&&high.hp>85,high.hp);
 assert.ok(high.stamina<95);
 damageReference??=high.hp;assert.ok(abs(high.hp-damageReference)<1.5);
 assert.equal(JSON.parse(localStorage.getItem('renascer.coral1')).hp,high.hp);
 assert.ok(high.impact.speed>9.8&&high.impact.speed<11);
 const hip=legPose().hipY,eye=camera().eye[1];
 if(fps===30)$('jump').onpointerdown({pointerId:2});else keys.add('Space');
 update(.1);
 if(fps===30)$('jump').onpointerup();else keys.clear();
 assert.equal(velocity,0,'Jump during strong recovery');
 assert.ok(impactFlex()>.35);
 const pose=legPose();
 assert.ok(pose.hipY<hip+.07);
 assert.ok(camera().eye[1]<eye-.06);
 assert.ok(coopPose().crouch>.16);
 for(let i=0;i<2;i++){
  const l=pose.legs[i],h=[l.hip,pose.hipY,-pose.lean];
  assert.ok(hypot(...sub(l.ankle,h))<=.874);
  cursor=0;
  drawBoot(l.ankle,i*2-1,amber,true,l.slope,l.roll,l.toeAngle);
  let gap=Infinity;
  for(let k=0;k<cursor;k+=10){
   const a=vertices[k],b=vertices[k+1],c=vertices[k+2];
   gap=min(gap,pose.root+b-supportAt(state.x+a*cos(state.yaw)+c*sin(state.yaw),state.z+a*sin(state.yaw)-c*cos(state.yaw)));
  }
  assert.ok(gap>=-.004,[i,gap]);
 }
 cursor=0;firstPersonHands();firstPersonLegs();
 assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
 cursor=0;diver();
 assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
 update(1.3);assert.equal(motion.impact,null);
 keys.add('Space');update(.12);assert.ok(velocity>0);
 const braced=drop(5,fps,true);
 assert.ok(braced.hp>high.hp+1,[braced.hp,high.hp]);
 if(fps===30)$('dive').onpointerup();
}
place();keys.add('Space');update(.02);release();
 update(1);assert.equal(state.hp,100);assert.equal(motion.impact,null);
// Water catches the body before the seabed; no hard-ground injury.
place(0,50,5);assert.ok(supportAt(state.x,state.z)+1.68<.5);
update(2);assert.ok(swimming);assert.equal(state.hp,100);assert.equal(motion.impact,null);
`);
console.log('Impacto em solo, flexão, recuperação, salto e entrada na água OK');
