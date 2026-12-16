// node tests/paineis.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
state.fiber=2;state.alloy=1;
let home={kind:'Abrigo',heading:.63,x:0,z:10,foundation:true};
state.builds=[home];makeWorld();
function stand(u,v=0){
 [state.x,state.z]=sitePoint(home,u,v);
 state.y=supportAt(state.x,state.z)+1.68;
 state.yaw=home.heading+PI/2;state.pitch=0;
}
const action=label=>buttons.findLast(b=>b.textContent.startsWith(label));
stand(1.55);inventory();
const buy=action('Instalar painéis');
buy.onclick();assert.ok(!home.shutters&&state.fiber===2);
stand(0);buy.onclick();buy.onclick();
assert.ok(home.shutters.closed&&state.fiber===0&&state.alloy===0);
assert.equal(home.shutters.phase,0);
update(.56);save();
const partial=home.shutters.phase;
assert.ok(abs(partial-.5)<.001&&!panelView(camera().eye));
state=read('renascer.coral1');home=state.builds[0];makeWorld();
assert.equal(home.shutters.phase,partial);
update(.6);
assert.ok(home.shutters.phase==null);
const closed=shelters.count;
state=read('renascer.coral1');home=state.builds[0];makeWorld();
assert.ok(home.shutters.closed);
const view=panelView(camera().eye);
const ray=(u,v)=>{
 const [x,z]=sitePoint(home,u,v);
 return cameraLimit([state.x,state.y,state.z],[x-state.x,0,z-state.z]);
};
assert.ok(ray(2.6,0)<.65);assert.equal(ray(0,2.6),1);
function hidden(u,v,size){
 const [x,z]=sitePoint(home,u,v);
 return behindPanel(view,x,state.y,z,size,size,size);
}
assert.ok(hidden(8,0,.5)&&hidden(-8,0,.5));
assert.ok(!hidden(1,0,.1)&&!hidden(8,12,.2)&&!hidden(8,0,4));
assert.ok(!hidden(0,-9,.2));
keys.add('KeyW');update(1);release();
const local=()=>cos(home.heading)*(state.x-home.x)+sin(home.heading)*(state.z-home.z);
assert.ok(local()>1.3&&local()<1.41);
// Open hands stop at the sheet, with room for seams, in both layouts.
resetMotion();
for(const [w,h] of [[390,844],[960,540]]){
 innerWidth=w;innerHeight=h;resize();
 const limit=1.65-local();
 cursor=0;firstPersonHands();
 const peaks=[-Infinity,-Infinity];
 for(let i=0;i<cursor;i+=10){
  const hand=Number(vertices[i]>0);
  peaks[hand]=max(peaks[hand],vertices[i+2]);
 }
 for(const z of peaks)assert.ok(z<limit+.01&&z>limit-.04,[z,limit]);
 cursor=0;
}
inventory();action('Recolher painéis').onclick();
assert.ok(!home.shutters.closed&&!panelView(camera().eye)&&shelters.count<closed);
assert.ok(ray(2.6,0)<1);
update(1.2);
assert.equal(ray(2.6,0),1);
keys.add('KeyW');update(.6);release();assert.ok(local()>1.7);
resetMotion();stand(0);inventory();action('Fechar painéis').onclick();update(1.3);
assert.equal(shelters.count,closed);assert.ok(home.shutters.closed);
assert.equal(read('renascer.coral1').builds[0].shutters.closed,true);
function aimSwitch(sign){
 resetMotion();stand(.58*sign,.33*sign);release();
 const item=stations.find(q=>q.part==='shutters'&&
   (q.point[0]-home.x)*sign*cos(home.heading)+(q.point[2]-home.z)*sign*sin(home.heading)>0);
 const [x,y,z]=sub(item.point,[state.x,state.y,state.z]);
 state.yaw=atan2(x,-z);state.pitch=atan2(y,hypot(x,z));
 update(.03);hud();
 assert.equal(stationTarget()?.part,'shutters');
 assert.ok(!$('act').hidden);
 return item;
}
// Cannot reach through the back of the housing.
const pad=aimSwitch(1);
stand(.793,1.43);
const delta=sub(pad.point,[state.x,state.y,state.z]);
state.yaw=atan2(delta[0],-delta[2]);state.pitch=atan2(delta[1],hypot(delta[0],delta[2]));
assert.ok(!stationTarget());
// Looking away before the finger reaches the switch cancels the command.
aimSwitch(1);$('act').onclick();state.yaw+=PI;update(.12);
assert.ok(!motion.task&&home.shutters.closed);
for(const [sign,w,h] of [[1,390,844],[-1,960,540]]){
 innerWidth=w;innerHeight=h;resize();
 const item=aimSwitch(sign);
 const was=home.shutters.closed;
 if(sign===1)$('act').onclick();else window.onkeydown({code:'KeyE',preventDefault(){}});
 assert.equal(motion.task.part,'shutters');
 update(.34);assert.equal(home.shutters.closed,was);
 const anchor=viewPoint(camera(),item.point);
 cursor=0;firstPersonHands();
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 let gap=Infinity;
 for(let i=0;i<cursor;i+=10)gap=min(gap,hypot(...sub(vertices.subarray(i,i+3),anchor)));
 assert.ok(gap<.012,gap);
 cursor=0;
 update(.06);assert.ok(motion.task.done);
 assert.notEqual(home.shutters.closed,was);
 update(1.2);assert.ok(!motion.task&&home.shutters.phase==null);
}
// Obstruction across either side reopens the sheets without moving the player.
stand(0);inventory();action('Recolher painéis').onclick();update(1.3);
inventory();action('Fechar painéis').onclick();stand(-1.64);
update(1.5);
assert.ok(!home.shutters.closed&&home.shutters.phase==null);
assert.ok(abs(local()+1.64)<.01);
assert.equal(movingShutters.length,0);
// The side is already down to chest level before the player walks into it.
stand(0);assert.ok(switchShutters(home));update(.57);
stand(1.33);keys.add('KeyW');update(.61);release();
assert.ok(home.shutters.closed&&home.shutters.phase==null);
assert.ok(abs(local()-1.38)<.001);
// Reverse through the PAC without snapping the slats to either endpoint.
resetMotion();stand(0);inventory();action('Recolher painéis').onclick();update(.39);
const progress=home.shutters.phase;
assert.ok(progress>.6&&progress<.7);
inventory();action('Fechar painéis').onclick();
assert.equal(home.shutters.phase,progress);
assert.equal(movingShutters.length,1);
// Leave the shelter behind the camera. The motor keeps running.
stand(7);
const cam=camera(),planes=viewingVolume(cam);
assert.ok(!inView(planes,home.x,cabins[0].eave-1,home.z,3.45));
for(let i=0;i<30;i++)update(1/60);
assert.equal(movingShutters.length,0);
assert.ok(home.shutters.closed&&home.shutters.phase==null);
assert.deepEqual(read('renascer.coral1').builds[0].shutters,{closed:true});
`);
console.log('Painéis, materiais, passagem, oclusão e persistência OK');
