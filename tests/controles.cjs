// Real input and HUD logic regression (VM); does not simulate device FPS.
require('./jogo.cjs')(`
state=fresh();state.stage=1;respawn();play();
innerWidth=840;innerHeight=390;resize();
assert.equal(movementDiameter(),112);
const pointer=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y});
canvas.onpointerdown(pointer(1,8,370));
assert.ok(parseFloat($('stick').style.left)>=4);
assert.ok(parseFloat($('stick').style.top)+movementDiameter()<=innerHeight-4);
canvas.onpointermove(pointer(1,8,324));assert.ok(axisY>.99);
canvas.onpointerdown(pointer(2,700,180));canvas.onpointerdown(pointer(3,720,180));assert.equal(look.id,2);
$('dive').onpointerdown(pointer(4,800,350));$('dive').onpointerdown(pointer(5,800,350));assert.ok(keys.has('KeyC'));
$('dive').onpointerup(pointer(5,800,350));assert.ok(keys.has('KeyC'));
$('dive').onlostpointercapture(pointer(4,800,350));assert.ok(!keys.has('KeyC'));
canvas.onpointerup(pointer(1,8,324));assert.equal(axisY,0);assert.equal($('stick').style.left,'');
settings.stickSize=140;settings.lefty=true;settings.hudOpacity=.62;resize();saveOptions();
assert.equal(movementDiameter(),140);assert.equal(read('coral.options').hudOpacity,.62);
canvas.onpointerdown(pointer(6,770,340));assert.equal(stick.id,6);release();assert.equal(stick,null);assert.equal(look,null);
state.x=0;state.z=42;state.y=.44;swimming=true;resetMotion();play();hud();
assert.equal($('dive').controlFace,'down|Mergulhar');assert.equal($('jump').controlFace,'up|Subir');
assert.match($('stats').innerHTML,/aria-valuenow="100"/);
state.hp=61.2;hud();assert.match($('stats').innerHTML,/aria-valuenow="61"/);
$('jump').ariaLabel='Frear Talude';$('act').textContent='Falar com Lia';refreshControlFaces();
assert.equal($('jump').controlFace,'brake|Frear');assert.equal($('act').controlFace,'talk|');
`);
console.log('Controles: analógico escalável, captura multitoque, cancelamento, persistência, rótulos e vitais.');
