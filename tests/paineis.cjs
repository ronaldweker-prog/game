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
inventory();action('Recolher painéis').onclick();
assert.ok(!home.shutters.closed&&!panelView(camera().eye)&&shelters.count<closed);
assert.equal(ray(2.6,0),1);
keys.add('KeyW');update(.6);release();assert.ok(local()>1.7);
stand(0);inventory();action('Fechar painéis').onclick();
assert.equal(shelters.count,closed);assert.ok(home.shutters.closed);
assert.equal(read('renascer.coral1').builds[0].shutters.closed,true);
`);
console.log('Painéis, materiais, passagem, oclusão e persistência OK');
