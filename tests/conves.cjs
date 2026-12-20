require('./jogo.cjs')(`
state=fresh();state.stage=4;state.fiber=9;makeWorld();respawn();play();release();
const b={kind:'Jangada',tier:2,x:0,z:42,heading:.4,charge:85,hull:95,nextHarvest:0};
state.builds=[b];
const at=(u,v)=>{[state.x,state.z]=sitePoint(b,u,v);state.y=deckHeight(b)+1.68;state.yaw=b.heading;state.pitch=0;resetMotion();};
const settle=()=>{for(let i=0;i<42;i++)update(.02);assert.equal(motion.transfer,null)};
at(3.2,0);state.y=.44;swimming=true;assert.ok(!surfaceTransfer(b,'board'));
at(0,2.85);state.y=-.9;assert.ok(!surfaceTransfer(b,'board'));state.y=.44;
assert.equal(nearRaft(),b);assert.ok(surfaceAction());assert.equal(activeDeck(),b);assert.equal(state.sailing,false);settle();
assert.ok(!swimming);assert.ok(abs(state.y-deckHeight(b)-1.68)<.001);
assert.equal(surfaceDeckCommand(b).id,'leave');
// Approach the right aisle, with real walking input.
keys.add('KeyW');for(let i=0;i<47;i++)update(.02);release();
const pos=surfaceLocal(b,state.x,state.z);assert.ok(pos[1]<.55);assert.equal(b.x,0);assert.equal(b.z,42);
at(.62,.24);assert.equal(surfaceDeckCommand(b).id,'pilot');assert.ok(surfaceAction());settle();
assert.equal(state.sailing,true);assert.equal(activeDeck(),null);keys.add('KeyW');update(.55);release();assert.ok(hypot(b.x,b.z-42)>.1);const parked=[b.x,b.z];motion.throttle=3;assert.ok(!surfaceAction());motion.throttle=0;
assert.ok(surfaceAction());settle();assert.equal(activeDeck(),b);assert.equal(state.sailing,false);
at(.65,-.82);state.yaw=b.heading+PI/2;assert.equal(surfaceDeckCommand(b).id,'radio');
b.charge=0;assert.ok(!surfaceAction());b.charge=72;assert.ok(surfaceAction());assert.ok(pacSession.groups.has('records'));play();
at(.7,0);inventory();assert.ok(pacSession.groups.has('bag')&&pacSession.groups.has('build'));
const install=buttons.findLast(b=>b.textContent==='Instalar baú • 1 fibra');assert.ok(!install.disabled);install.onclick();assert.equal(state.fiber,8);assert.ok(b.cargo);install.onclick();assert.equal(state.fiber,8);play();
at(-.65,-.04);state.yaw=b.heading+PI;assert.equal(surfaceDeckCommand(b).id,'cargo');surfaceAction();
const store=buttons.findLast(b=>b.textContent==='Guardar fibra');assert.ok(store);store.onclick();assert.equal(b.cargo.fiber,1);assert.equal(state.fiber,7);play();
at(.7,-.82);keys.add('KeyD');update(.8);release();assert.ok(surfaceLocal(b,state.x,state.z)[0]<=1.12+1e-4,'radio blocks side passage');
at(0,-1.51);keys.add('KeyW');update(.8);release();assert.ok(surfaceLocal(b,state.x,state.z)[1]>=-1.65001,'front rail');
at(.7,.05);motion.deckGround=deckHeight(b);t+=.35;update(.02);assert.ok(abs(state.y-deckHeight(b)-1.68)<.001);
const local=surfaceLocal(b,state.x,state.z);save();state=read('renascer.coral1');assert.ok(restoreSurfaceDeck());const c=activeDeck();assert.ok(c&&c.cargo.fiber===1);assert.ok(hypot(...sub(local,surfaceLocal(c,state.x,state.z)))<.0001);
assert.deepEqual([activeDeck().x,activeDeck().z],parked);
for(const profile of ['performance','balanced','ultra']){selectGraphics(profile);cursor=0;drawRaft(c);assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));cursor=0;firstPersonHands();assert.ok(cursor>0&&vertices.subarray(0,cursor).every(Number.isFinite));}
[state.x,state.z]=sitePoint(c,.52,1.58);state.y=deckHeight(c)+1.68;assert.equal(surfaceDeckCommand(c).id,'leave');assert.ok(surfaceAction());settle();assert.equal(activeDeck(),null);assert.equal(state.sailing,false);assert.ok(state.y<.55);assert.ok(swimming);
state.deckBoat=0;respawn();assert.equal(activeDeck(),null);
`);
console.log('Convés: embarque e caminhada, leme e freio, rádio, carga, colisões, ondulação, três perfis, save e desembarque OK.');
