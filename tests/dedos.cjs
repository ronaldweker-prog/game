// Finger mesh interpolation must preserve shape, shading and material class.
require('./jogo.cjs')(`
const mesh=fn=>{cursor=0;fn();const m=vertices.slice(0,cursor);cursor=0;assert.ok(m.length&&m.every(Number.isFinite));return m};
let sweeps=0;const original=suitSweep;suitSweep=(...a)=>{sweeps++;return original(...a)};
for(const side of [-1,1])for(let d=0;d<5;d++){
 const exact=f=>mesh(()=>d===4?makeThumb(side,f,true):makeFinger(side,d,f,true));
 const interp=f=>mesh(()=>animatedDigit(side,d,f,true));
 for(const f of [0,.35,.9,1.6])assert.deepEqual(interp(f),exact(f));
 for(const f of [.023,.072,.287,.511,.833,1.224,1.573]){
  const a=exact(f),b=interp(f);assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i+=10){
   assert.ok(hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2])<.0005,JSON.stringify({side,d,f,i,error:hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2])}));
   assert.ok(a[i+3]*b[i+3]+a[i+4]*b[i+4]+a[i+5]*b[i+5]>.97);
   assert.ok(abs(hypot(b[i+3],b[i+4],b[i+5])-1)<.000002);
   assert.equal(floor(a[i+9]),floor(b[i+9]));
  }
  sweeps=0;assert.deepEqual(interp(f),b);assert.equal(sweeps,0);
 }
}
assert.ok(digitPoseCache.size<=330);
`);
console.log('Dedos: poses equivalentes, erro submilimétrico, normais e cache verificados.');
