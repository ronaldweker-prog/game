// node tests/traje.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
function decode(value){
 const material=Math.floor(value),code=Math.round((value-material)*262144);
 return [material,Math.floor(code/65536),Math.floor(code/256)%256,code%256];
}
// The exact bit payload survives Float32 buffers and first-person offset.
for(const type of [1,2,3])for(const a of [0,1,127,254,255])for(const b of [0,1,127,254,255]){
 const f=clothMat(type,a*1.5/255,b/255);
 assert.deepEqual(decode(Math.fround(f)),[8,type,a,b]);
 assert.deepEqual(decode(Math.fround(f+16)),[24,type,a,b]);
}
function sweep(origin,angle){
 const transform=([x,y,z])=>[origin[0]+x*cos(angle)+z*sin(angle),origin[1]+y,origin[2]-x*sin(angle)+z*cos(angle)];
 const path=[[0,0,0],[0,0,.1],[0,0,.25]].map(transform);
 cursor=0;suitSweep(path,[.06,.065,.045],[.054,.055,.042],[neoprene,rubber],[cos(angle),0,-sin(angle)],12);
 const result=vertices.slice(0,cursor);cursor=0;return result;
}
const a=sweep([0,0,0],0),b=sweep([19,-3,43],1.18);
assert.equal(a.length,b.length);
for(let i=0;i<a.length;i+=10){
 assert.ok(abs(hypot(a[i+3],a[i+4],a[i+5])-1)<.001);
 assert.equal(a[i+9],b[i+9]);
}
function gloveChart(curl,side){
 cursor=0;glove([0,0,0],[0,0,1],side,curl,[1,0,0],true);
 const result=[];for(let i=9;i<cursor;i+=10){const d=decode(vertices[i]);if(d[1])result.push(d)}
 cursor=0;return result;
}
for(const side of [-1,1]){
 const open=gloveChart(0,side),grip=gloveChart(1.3,side);
 assert.equal(open.length,grip.length);
 assert.ok(open.length>1000);
 for(let i=0;i<open.length;i++){
  assert.deepEqual(open[i].slice(0,3),grip[i].slice(0,3));
  // Arc lengths stay stable; the thumb can shift slightly with the grasp.
  assert.ok(abs(open[i][3]-grip[i][3])<=12);
 }
}
function mapped(render,base){
 cursor=0;render();
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 const counts=[0,0,0,0];let size=0;
 for(let i=9;i<cursor;i+=10){
  const d=decode(vertices[i]);
  if(d[1]){assert.equal(d[0],base);counts[d[1]]++;size++}
 }
 assert.ok(counts.slice(1).every(n=>n>0),JSON.stringify(counts));assert.ok(size>1000);
 // A mapped triangle cannot mix finish IDs or interpolate material type.
 for(let i=9;i+20<cursor;i+=30){
  const t=[decode(vertices[i]),decode(vertices[i+10]),decode(vertices[i+20])];
  assert.equal(t[0][1],t[1][1]);assert.equal(t[1][1],t[2][1]);
 }
 cursor=0;
}
mapped(firstPersonHands,24);
state.pitch=-1.3;update(.16);mapped(firstPersonLegs,8);
state.third=true; mapped(diver,8);
`);
console.log('Traje: UV local, precisão Float32, materiais e poses OK');
