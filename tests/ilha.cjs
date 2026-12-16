// node tests/ilha.cjs
require('./jogo.cjs')(`
state=fresh();respawn();play();
const original=canopy.slice(),count=grass.count;
assert.equal(original.length,512*512*4);
const channels=[0,0,0];
for(let i=0;i<original.length;i+=4){
 const x=i/4%shadeSize,z=floor(i/4/shadeSize);
 for(let c=0;c<3;c++){
  if(!original[i+c])continue;
  assert.ok(x>0&&x<shadeSize-1&&z>0&&z<shadeSize-1);
  channels[c]++;
 }
}
assert.ok(channels.every(n=>n>2000));
assert.ok(count>40000&&count+scenery.count<500000);
assert.equal(count*10,tufts.length);
assert.equal(count%84,0);
for(let i=0;i<tufts.length;i+=840){
 const [x,y,z]=tufts.subarray(i,i+3);
 assert.ok(abs(y-floorAt(x,z))<.061);
 assert.equal(tufts[i+9],32);
}
let transfers=0;
gl.texImage2D=()=>transfers++;
for(let i=0;i<120;i++)update(1/60);
assert.equal(transfers,0);
cabins.push({b:{x:tufts[0],z:tufts[2]},c:1,s:0});
trimGrass();assert.ok(grass.count<count&&grass.count%84===0);
cabins.pop();trimGrass();assert.equal(grass.count,count);
assert.equal(transfers,0);
state.zone=3;makeWorld();assert.equal(grass.count,0);
state.zone=0;makeWorld();assert.equal(transfers,1);
assert.deepEqual(canopy,original);
assert.equal(grass.count,count);
`);
console.log('Ilha, sombras, terreno, vegetação e construção OK');
