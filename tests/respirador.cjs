// The crafted respirator is reflected by the actual avatar/preview mesh.
require('./jogo.cjs')(`
state=fresh();respawn();play();
const trim=suitColors[0],mesh=fn=>{cursor=0;fn();const part=vertices.slice(0,cursor);cursor=0;assert.ok(part.length&&part.every(Number.isFinite));return part};
const bounds=part=>{let low=Infinity,high=-Infinity,depth=Infinity;for(let i=0;i<part.length;i+=10){low=min(low,part[i+1]);high=max(high,part[i+1]);depth=min(depth,part[i+2]);assert.ok(abs(hypot(...part.subarray(i+3,i+6))-1)<.002)}return {low,high,depth}};
const basic=mesh(()=>drawBreathingKit(0,trim,false)),kit=mesh(()=>drawBreathingKit(1,trim,false)),upgrade=mesh(()=>drawBreathingKit(2,trim,false));
const a=bounds(basic),b=bounds(kit),c=bounds(upgrade);
assert.ok(a.high<1.34&&b.high>1.45&&c.high>b.high+.035);
assert.ok(c.low<b.low-.045&&c.depth<b.depth-.015);
assert.ok(kit.length<20000&&upgrade.length<22000);
const hose=mesh(()=>drawBreathingKit(1,trim,true));assert.ok(hose.length>kit.length&&bounds(hose).high>1.62);
state.look={...basicLook};state.stage=2;state.fiber=10;state.alloy=10;
assert.equal(breathingKit(),0);assert.ok(oxygenRate(0,-2)>6);
const noTank=mesh(()=>wearSuit(true,0)),cache0=suitCache.data;assert.ok(suitCache.key.endsWith('/0'));
mesh(()=>wearSuit(true,.1));assert.equal(suitCache.data,cache0);
state.stage=3;
const standard=mesh(()=>wearSuit(true,0)),cache1=suitCache.data;
assert.notDeepEqual(noTank,standard);assert.notEqual(cache0,cache1);
assert.ok(suitCache.key.endsWith('/1'));
const cost=oxygenRate(0,-2);delete state.workshopMode;
state.x=0;state.z=7;state.y=supportAt(0,7)+1.68;swimming=false;
assert.ok(installDiveTank());assert.equal(state.fiber,8);assert.equal(state.alloy,7);
assert.ok(!installDiveTank());assert.ok(oxygenRate(0,-2)<cost);
const reinforced=mesh(()=>wearSuit(true,0));assert.notDeepEqual(standard,reinforced);
assert.ok(suitCache.key.endsWith('/2'));const stored=read('renascer.coral1');
assert.ok(stored.extendedTank);assert.ok(!('suitCache' in stored));
state=stored;resetMotion();assert.equal(breathingKit(),2);assert.deepEqual(mesh(()=>wearSuit(true,0)),reinforced);
for(const profile of ['ultra','balanced','performance']){
 selectGraphics(profile);for(const sealed of [false,true]){
  state.look.sealed=sealed;swimming=sealed;motion.dive=sealed?1:0;
  mesh(diver);mesh(firstPersonHands);
 }
}
const legacy={stage:3};assert.equal(breathingKit(legacy),1);
assert.equal(breathingKit({stage:2}),0);
`);
console.log('Respirador: três modelos, aquisição real, cache, respiração, recarga e perfis OK.');
