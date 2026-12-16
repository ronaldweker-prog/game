// node tests/luvas.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
function mesh(){
 cursor=0;firstPersonHands();
 assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
 const result=vertices.slice(0,cursor);
 cursor=0;return result;
}
for(const side of [-1,1])for(const curl of [0,.38,.93,1.3]){
 cursor=0;
 glove([0,0,0],[0,0,1],side,curl,[1,0,0],true);
 let length=0;
 for(let i=0;i<cursor;i+=10){
  assert.ok(abs(hypot(vertices[i+3],vertices[i+4],vertices[i+5])-1)<.001);
  length=max(length,vertices[i+2]);
 }
 assert.ok(length>.10&&length<.20);
 if(curl===0)assert.ok(length>.18);
 if(curl===1.3)assert.ok(length<.15);
 cursor=0;
}
for(const [w,h] of [[390,844],[960,540]]){
 innerWidth=w;innerHeight=h;
 const idle=mesh();
 // Portrait framing also includes both elbows and upper arms.
 assert.ok(idle.length/10<=(w<h?9624:8520));
 for(const r of [.42,.00001]){
  motion.reach=r;
  const returning=mesh();
  assert.equal(returning.length,idle.length);
  for(let i=0;i<idle.length;i+=10){
   assert.ok(hypot(returning[i]-idle[i],returning[i+1]-idle[i+1],returning[i+2]-idle[i+2])<.001);
  }
 }
 motion.reach=0;
 for(let i=0;i<=12;i++){
  motion.dive=i/12;motion.effort=.9;motion.stroke=i*.53;
  assert.ok(mesh().length/10<11000);
 }
 motion.dive=0;motion.effort=0;
 assert.deepEqual(mesh(),idle);
}
`);
console.log('Luvas, anatomia, transição de alcance e orçamento de vértices OK');
