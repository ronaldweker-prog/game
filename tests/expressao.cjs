// node tests/expressao.cjs
require('./jogo.cjs')(`{
function finite(a){assert.ok(a.every(Number.isFinite))}
const plan=speechPlan('Olá, meu amigo!',2.4);
assert.deepEqual(speechShape(plan,-.1),[0,0,0]);
assert.deepEqual(speechShape(plan,0),[0,0,0]);
assert.deepEqual(speechShape(plan,2.4),[0,0,0]);
let opened=0,rounded=0,spread=0,closed=0;
for(let t=0;t<2.4;t+=.003){
 const a=speechShape(plan,t),b=speechShape(plan,t+.003);
 finite(a);assert.ok(a.every(x=>x>=0&&x<=1));
 assert.ok(hypot(...sub(a,b))<.22);
 opened=max(opened,a[0]);rounded=max(rounded,a[1]);spread=max(spread,a[2]);closed+=a[0]<.04;
}
assert.ok(opened>.7&&rounded>.7&&spread>.6&&closed>12);
assert.ok(blinkOpening(2.8,4.17,2.8)<.02);
assert.equal(blinkOpening(2.72,4.17,2.8),1);
assert.ok(blinkOpening(2.86,4.17,2.8)<.6);
assert.equal(blinkOpening(3,4.17,2.8),1);
const skin=skinTones[2],look={...basicLook,eyes:3};
function eye(sign,x,y,focus,open=1){
 cursor=0;eyelids(sign,skin,look,open,x,y,focus);
 const out=vertices.slice(0,cursor);finite(out);cursor=0;return out;
}
for(const sign of [-1,1]){
 const a=eye(sign,0,0,0),b=eye(sign,.003,-.002,.0004);
 let count=0;
 for(let i=0;i<a.length;i+=10){
  assert.deepEqual(a.slice(i,i+6),b.slice(i,i+6));
  if(a[i+9]===11){
   count++;
   assert.ok(abs(b[i+6]-a[i+6]+.003-sign*.0004)<.00001);
   assert.ok(abs(b[i+7]-a[i+7]-.002)<.00001);
   assert.ok(abs(hypot(...b.slice(i+3,i+6))-1)<.00001);
  }
 }
 assert.ok(count>0&&a.length===eye(sign,0,0,0,.018).length);
}
function mouth(shape){cursor=0;lips(skin,14,shape);const a=vertices.slice(0,cursor);finite(a);cursor=0;return a}
const rest=mouth([0,0,0]),wide=mouth([.85,0,0]),round=mouth([.35,1,0]);
assert.equal(rest.length,wide.length);assert.equal(rest.length,round.length);
assert.notDeepEqual(rest,wide);assert.notDeepEqual(rest,round);
function extent(a,axis){let lo=Infinity,hi=-Infinity;for(let i=axis;i<a.length;i+=10){lo=min(lo,a[i]);hi=max(hi,a[i])}return hi-lo}
assert.ok(extent(wide,1)>extent(rest,1)+.005);
assert.ok(extent(round,0)<extent(rest,0)*.82);
// Real rescue, conversation, gaze, and save.
state=fresh();state.zone=1;state.stage=5;respawn();makeWorld();play();state.x=-3;state.z=4;state.y=floorAt(-3,4)+1.68;
$('act').onclick();assert.equal(mode,'film');assert.ok(lia);
filmTime=1.7;cursor=0;drawLia();const f=vertices.slice(0,cursor);cursor=0;
filmTime=2.05;drawLia();finite(vertices.slice(0,cursor));assert.notDeepEqual(f,vertices.slice(0,cursor));cursor=0;
skip();state.x=lia.x+1;state.z=lia.z-1.2;state.y=lia.y+1.25;lia.yaw=0;
liaGaze(.03);assert.ok(lia.eyeX>.0001&&lia.eyeY<0&&lia.focus>0);
talkToLia();assert.ok(lia.speech&&lia.speech.elapsed===0);
liaGaze(.23);assert.ok(lia.speech.elapsed>.2);save();
assert.deepEqual(Object.keys(read('renascer.coral1').escort).sort(),['waiting','yaw','z','zone']);
for(let t=0;t<300;t++)liaGaze(.02);
assert.equal(lia.speech,null);
}`);
console.log('Expressão: olhar, piscar, articulação de falas e persistência OK');
