// node tests/artico.cjs
require('./jogo.cjs')(`
state=fresh();state.zone=3;state.stage=8;respawn();makeWorld();play();
// Scenery must preserve simulation RNG and stay outside the playable disk.
const previousSeed=seed;
cursor=0;glacier();
assert.equal(seed,previousSeed);
assert.ok(cursor>0&&cursor/10<12000);
assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
for(let i=0;i<cursor;i+=10){
 assert.ok(hypot(vertices[i],vertices[i+2])>25);
 assert.ok(abs(hypot(vertices[i+3],vertices[i+4],vertices[i+5])-1)<.001);
}
cursor=0;
const place=(x,z)=>{
 state.x=x;state.z=z;state.y=supportAt(x,z)+1.68;
};
assert.ok(polarTemperature(1)<polarTemperature(.18));
for(const fps of [30,60,120]){
 delete state.cold;
 state.liner=false;
 for(let i=0;i<fps*10;i++)thermalStep(1/fps,1,false);
 assert.ok(abs(state.cold-36.4)<.001);
 state.cold=0;state.liner=true;
 for(let i=0;i<fps*10;i++)thermalStep(1/fps,1,false);
 assert.ok(abs(state.cold-15.288)<.001);
}
state.stamina=10;state.cold=100;state.clock=1;
update(.5);assert.ok(abs(state.hp-99)<.001&&state.stamina<12);
hud();assert.match($('goal').innerHTML,/Perdendo vida.*Aquecedor/);
save();state=read('renascer.coral1');assert.equal(state.cold,100);
assert.ok(state.liner);
for(const [x,z] of heaters){
 place(x,z+heatRadius+.05);state.cold=80;
 thermalStep(.1,1,false);assert.ok(state.cold>80);
 place(x,z+2);
 hud();assert.match($('goal').innerHTML,/Aquecendo/);
 const hp=state.hp;
 thermalStep(6,1,false);assert.equal(state.cold,0);assert.equal(state.hp,hp);
 state.clock=0;keys.add('KeyW');update(1);release();
 assert.ok(state.z-z>.59&&state.z-z<1);
}
place(0,6);state.cold=93;state.clock=(20-1.5)/waveSpeed;
hud();assert.match($('goal').innerHTML,/Pule agora/);
for(const [w,h] of [[390,844],[960,540]]){
 innerWidth=w;innerHeight=h;
 for(const draw of [firstPersonHands,diver]){
  cursor=0;draw();assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
  cursor=0;
 }
}
state.clock=0;state.cold=100;state.hp=.01;update(.02);
assert.equal(state.hp,100);assert.equal(state.cold,0);
assert.ok(state.liner&&state.stage===8);
`);
console.log('Ártico, forro, aquecedores, colisão, pulsos e recuperação OK');
