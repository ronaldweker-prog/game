// Exact grid indexing preserves the old triangle stream and supports both
// 16- and 32-bit index buffers. Real GL calls are instrumented in the VM;
// the performance figure is bytes, not a measured phone frame rate.
require('./jogo.cjs')(`
const A=34962,E=34963,U16=5123,U32=5125;
Object.assign(gl,{ARRAY_BUFFER:A,ELEMENT_ARRAY_BUFFER:E,UNSIGNED_SHORT:U16,UNSIGNED_INT:U32,TRIANGLES:4,STATIC_DRAW:35044,DYNAMIC_DRAW:35048});
let boundArray,boundVAO,serial=0,keep=false;
const buffers=new Map(),vaos=new Map(),calls=[];
gl.createBuffer=()=>({id:++serial});gl.createVertexArray=()=>({vao:++serial});
gl.bindVertexArray=v=>{boundVAO=v};
gl.bindBuffer=(kind,b)=>{if(kind===A)boundArray=b;else if(kind===E){assert.ok(boundVAO);vaos.set(boundVAO,b)}};
gl.bufferData=(kind,data)=>{const b=kind===A?boundArray:vaos.get(boundVAO);assert.ok(b);buffers.set(b,{bytes:data.byteLength,data:keep?data.slice():null})};
gl.deleteBuffer=b=>{buffers.delete(b);for(const [k,v] of vaos)if(v===b)vaos.delete(k)};
gl.deleteVertexArray=v=>vaos.delete(v);
gl.drawElements=(mode,count,kind,offset)=>{const element=vaos.get(boundVAO),store=buffers.get(element);assert.ok(store);const stride=kind===U16?2:4;assert.ok(offset%stride===0&&offset+count*stride<=store.bytes);calls.push({count,kind,offset,element})};
gl.drawArrays=(_,first,count)=>calls.push({count,first});
state=fresh();state.stage=3;respawn();play();
cursor=0;const a=buffer(),b=buffer();
gridRegion(coordinates(-9,9,1.5),coordinates(-9,9,1.5));
const original=vertices.slice(0,cursor);keep=true;upload(a,true);
assert.equal(a.indexType,U16);assert.equal(a.count,original.length/10);
assert.ok(a.unique<a.count/4);assert.ok(a.geometryBytes<original.byteLength*.3);
const packed=buffers.get(a.id).data,index=buffers.get(a.element).data;
for(let i=0;i<index.length;i++)for(let k=0;k<10;k++)assert.equal(packed[index[i]*10+k],original[i*10+k]);
gridRegion(coordinates(-30,30,3),coordinates(-30,30,3),true);spatialUpload(b);
assert.ok(b.patches.length>1&&b.element&&b.element!==a.element);
draw(a);draw(b,[]);draw(a);
assert.equal(calls[0].element,a.element);assert.equal(calls.at(-1).element,a.element);
assert.ok(calls.slice(1,-1).every(c=>c.element===b.element));
const offsetPatch=b.patches.at(-1);bindBatch(b);submit(offsetPatch.first,offsetPatch.count,b);
assert.equal(calls.at(-1).offset,offsetPatch.first*b.indexStride);
const oldIndex=a.element;
tri([0,0,0],[1,0,0],[0,1,0],[1,1,1],6);upload(a,true);
assert.equal(a.element,null);assert.ok(!buffers.has(oldIndex));draw(a);assert.equal(calls.at(-1).count,3);
disposeBatch(a);emptyBatch(b);assert.ok(!b.count&&!b.element);
// Coordinate matches with different material, normal or tint must not merge.
const v=new Float32Array([1,2,3,0,1,0, .1,.3,.4,1, 1,2,3,0,1,0,.1,.3,.4,1, 1,2,3,0,0,1,.1,.3,.4,1, 1,2,3,0,1,0,.1,.3,.4,2]);
const pack=compactGrid(v);assert.equal(pack.unique,3);assert.deepEqual(Array.from(pack.indices),[0,0,1,2]);
// 32-bit path above the Uint16 limit; no truncation.
const large=new Float32Array(65537*10);
for(let i=0;i<65537;i++){large[i*10]=i;large[i*10+9]=1}
const big=compactGrid(large);assert.equal(big.indices.BYTES_PER_ELEMENT,4);assert.equal(big.indices[65536],65536);
// Real world, real index path. Clear prior unindexed outer cache first.
keep=false;state.zone=1;clearOuter();state.zone=0;makeWorld();play();
const geo=geometrySavings();
assert.ok(geo.batches>40&&geo.resident<geo.original*.45,JSON.stringify(geo));
const before=JSON.stringify(state);const heights=Array.from({length:30},(_,i)=>floorAt(i*2-29,i-15));
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);const cam=camera();const planes=viewingVolume(cam);
 calls.length=0;sceneDraws=sceneVertices=0;
 draw(scenery,planes);draw(ocean,planes);drawFrontier(planes);drawOuter(planes);
 assert.ok(calls.some(c=>c.element));assert.equal(sceneVertices,calls.reduce((n,c)=>n+c.count,0));
}
assert.equal(JSON.stringify(state),before);
assert.deepEqual(Array.from({length:30},(_,i)=>floorAt(i*2-29,i-15)),heights);
assert.ok(scenery.element&&ocean.element&&frontierSea.element&&outerSea.element);
const oldSea=outerSea.element;state.zone=1;makeWorld();assert.ok(!outerSea.element&&!indexedBatches.has(outerSea)&&!buffers.has(oldSea));
assert.ok(geometrySavings().batches<=1);
assert.ok(geo.resident<geo.original*.42);
`);
console.log('Malhas: índices exatos 16/32 bit, VAOs, fallback, três perfis, saves, cache e redução de buffers.');
