// node tests/coleta.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const full=deposits.count;
assert.ok(full>0&&full<12000);
const uploadBuffer=gl.bufferData;
let uploads=0;
gl.bufferData=(...args)=>{uploads++;uploadBuffer(...args)};
const beforeSeed=seed;
for(let i=0;i<120;i++)updateDeposits();
assert.equal(uploads,0);
assert.equal(seed,beforeSeed);
function faceResource(id){
 resetMotion();velocity=0;swimming=false;keys.clear();
 const [x,z]=resources[id];
 state.x=x;state.z=z-1.55;state.yaw=PI;
 state.y=supportAt(x,state.z)+1.68;
 state.pitch=atan2(supportAt(x,z)+.51-state.y,1.55);
 update(.24);hud();
 assert.equal(nearbyMaterial(),id);
}
const live=[];
for(const id of [0,1]){
 faceResource(id);
 state.collector=id===1;
 const prev=deposits.count;
 if(id)window.onkeydown({code:'KeyE'});else $('act').onclick();
 assert.equal(motion.pickup.type,id);
 assert.equal(collectMaterial(id),false);
 const saved=read('renascer.coral1');
 assert.equal(saved.loot.length,id+1);
 assert.equal(saved.fiber,1);assert.equal(saved.alloy,id);
 assert.ok(!('pickup' in saved));
 const initial=uploads;
 updateDeposits();updateDeposits(true);
 assert.equal(uploads,initial+1);
 assert.ok(deposits.count<prev);
 live.push(deposits.count);
 assert.equal(seed,beforeSeed);
 for(const equipped of [false,true]){
  for(const [w,h] of [[960,540],[390,844]]){
   state.collector=equipped;innerWidth=w;innerHeight=h;
   for(const remaining of [.36,.25,.18,.08,.025]){
    motion.reach=remaining;
    cursor=0;firstPersonHands();
    assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));
    let samples=0,visible=0;
    for(let i=0;i<cursor;i+=10){
     // Cyan blade tips and amber rings. The PAC arrow contributes
     // 72 amber vertices even without a sample.
     if(vertices[i+9]!==20)continue;
     if(id?vertices[i+6]<.95:vertices[i+6]<.13||vertices[i+6]>.15)continue;
     samples++;
     const z=vertices[i+2];
     if(abs(vertices[i])*viewZoom()<z*w/h&&abs(vertices[i+1])*viewZoom()<z)visible++;
    }
    assert.ok(samples>(id?72:0)&&visible===samples,[id,equipped,w,remaining,samples,visible]);
    cursor=0;diver();
    assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;
   }
  }
 }
 innerWidth=960;innerHeight=540;
 update(.5);assert.equal(motion.pickup,null);
 state=saved;resetMotion();rebuildShelters();
 assert.equal(deposits.count,live[id]);
}
state.zone=1;rebuildShelters();assert.equal(deposits.count,0);
state.zone=0;rebuildShelters();assert.equal(deposits.count,live[1]);
state.free=true;state.economy.regen=74.99;
update(.02);updateDeposits();
assert.deepEqual(state.loot,[1]);
assert.equal(deposits.count,full-live[0]+live[1]);
assert.equal(state.fiber,1);assert.equal(state.alloy,1);
`);
console.log('Coleta, modelos, mãos, ferramenta, recarga e regeneração OK');
