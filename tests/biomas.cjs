// Six connected outer regions, persistent discovery and bounded terrain LOD.
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
assert.equal(worldRadius,540);assert.equal(outerIslands.length,6);
assert.equal(islands.length,18);assert.equal(resources.length,78);
assert.equal(outerFirst,12);
assert.ok(outerTiles.length>200&&outerTiles.length<400);
assert.equal(outerTiles.filter(t=>t.batch).length,0);
const staticLand=outerTiles.filter(t=>t.land);
assert.ok(staticLand.every(t=>t.low?.count>0&&t.low.count<4000));
assert.ok(outerGrass.count>20000&&outerGrass.count<160000);
assert.ok(outerSea.count>100000&&outerSea.count<510000);
const base=JSON.stringify(ecoRecord(false,0));
const oldEco=ecology();oldEco.land.length=12;oldEco.marine[0].fish=7;oldEco.at=200;
oldEco.land[0].seen.runner=102;oldEco.land[0].food=41;
const oldLand=JSON.stringify(oldEco.land);
assert.equal(ecology().land.length,18);
assert.equal(JSON.stringify(ecology().land.slice(0,12)),oldLand);
assert.equal(ecology().marine[0].fish,7);assert.equal(ecology().at,200);
assert.equal(ecoRecord(false,outerFirst+1).food,91);
assert.equal(ecoRecord(false,outerFirst+3).food,27);
// Distinct silhouettes, lagoon flooded at center, mangrove channels and
// geographical separation from the former archipelago.
const lagoon=outerIslands[2];assert.ok(floorAt(lagoon.x,lagoon.z)<-2);
const volcano=outerIslands[0],forest=outerIslands[1],dunes=outerIslands[3],mountain=outerIslands[4];
assert.ok(floorAt(volcano.x,volcano.z)>15&&floorAt(mountain.x,mountain.z)>25);
for(const [i,o] of outerIslands.entries()){
 assert.ok(hypot(o.x,o.z)-o.r>240&&hypot(o.x,o.z)+o.r<worldRadius);
 assert.equal(outerBiome(o.campX,o.campZ),o);
 assert.ok(abs(floorAt(o.campX,o.campZ)-o.campY)<.05);
 assert.ok(obstacles.some(q=>q.x===o.campX&&q.z===o.campZ&&q.high>o.campY+2));
 for(let j=0;j<6;j++){
  const [x,z]=resources[42+6*i+j];
  assert.ok(floorAt(x,z)>1&&hypot(x-o.campX,z-o.campZ)<7);
 }
 assert.ok(landRoute(outerFirst+i));
 // Continuous walkable passage from the sea to the survey plateau.
 let previous=null,maxGrade=0;
 for(let d=o.r*.65+3;d<o.r*1.12;d+=.5){
  const X=o.x+d*cos(o.angle),Z=o.z+d*sin(o.angle),Y=floorAt(X,Z);
  if(previous!==null)maxGrade=max(maxGrade,abs(Y-previous)/.5);
  previous=Y;
 }
 assert.ok(maxGrade<1.05,[o.id,maxGrade]);
}
// Terrain LOD: the geometry emitted by a coarse tile includes every
// collision-resolution vertex on its boundary, with the right winding.
const tile=staticLand[0],x=tile.x-27,z=tile.z-27;
cursor=0;coarseTile(x,z);
const edges=new Set();
for(let i=0;i<cursor;i+=10){
 const X=vertices[i],Y=vertices[i+1],Z=vertices[i+2];
 assert.ok(abs(Y-floorAt(X,Z))<.00005);
 if(X===x||X===x+54||Z===z||Z===z+54)edges.add(X+':'+Z);
}
for(let i=0;i<=36;i++){
 const d=i*1.5;for(const [X,Z] of [[x+d,z],[x+d,z+54],[x,z+d],[x+54,z+d]])assert.ok(edges.has(X+':'+Z),[X,Z]);
}
for(let i=0;i<cursor;i+=30){
 const a=Array.from(vertices.slice(i,i+3)),b=Array.from(vertices.slice(i+10,i+13)),c=Array.from(vertices.slice(i+20,i+23));
 assert.ok(cross(sub(b,a),sub(c,a))[1]>0);
}
cursor=0;
let highMax=0,poolMax=0;
for(const o of [...outerIslands,{x:0,z:0}]){
 state.x=o.x;state.z=o.z;streamOuter(true);
 for(const t of outerTiles){
  const d=hypot(max(0,abs(state.x-t.x)-27),max(0,abs(state.z-t.z)-27));
  if(d<35)assert.ok(t.batch);
  if(t.batch)assert.equal(t.batch.count,36*36*6);
 }
 highMax=max(highMax,outerTiles.filter(t=>t.batch).length);
 poolMax=max(poolMax,outerPool.length+outerTiles.filter(t=>t.batch).length);
}
assert.ok(highMax<36&&poolMax<36,[highMax,poolMax]);
// A normal frame generates at most one high-detail outer tile.
state.x=329;state.z=18;let uploads=0;const uploadGPU=gl.bufferData;
gl.bufferData=(...a)=>{uploads++;uploadGPU(...a)};
for(let i=0;i<30;i++){const n=uploads;streamOuter();assert.ok(uploads-n<=1)}
gl.bufferData=uploadGPU;
assert.equal(outerQueue.length,0);
assert.ok(outerTiles.some(t=>t.batch&&abs(t.x-state.x)<27&&abs(t.z-state.z)<27));
// Discovery is gated by location and not merely a menu toggle.
assert.equal(surveyOuter(forest),false);
state.x=forest.campX+2.2;state.z=forest.campZ;
state.y=floorAt(state.x,state.z)+1.68;swimming=false;
assert.ok(outerSurveyReady(forest));inventory();assert.ok(buttons.some(b=>b.textContent==='Ler estação de '+forest.name));
state.yaw=-PI/2;play();assert.equal(outerSurveyTarget(),forest);hud();
assert.ok(!$('act').hidden&&$('act').textContent.includes('Ler estação'));
interact();assert.ok(state.outerSurvey.orvalho);assert.equal(surveyOuter(forest),false);
assert.ok(state.outerSurvey.orvalho.at===state.calendar);
assert.ok(state.outerSurvey.orvalho.temperature<21);
assert.equal(read('renascer.coral1').outerSurvey.orvalho.at,state.calendar);
const id=42+6*3,[rx,rz]=resources[id];state.x=rx;state.z=rz-1.35;state.y=supportAt(state.x,state.z)+1.68;state.yaw=PI;state.pitch=-.4;resetMotion();
assert.equal(nearbyMaterial(),id);assert.ok(collectMaterial(id));
const saveBefore=read('renascer.coral1');assert.ok(saveBefore.loot.includes(id)&&saveBefore.outerSurvey.orvalho);
const oldLow=staticLand[0].low;state=saveBefore;makeWorld();assert.equal(outerTiles.find(t=>t.x===staticLand[0].x&&t.z===staticLand[0].z).low,oldLow);assert.ok(state.loot.includes(id)&&state.outerSurvey.orvalho);
assert.ok(outerTiles.some(t=>t.batch&&abs(t.x-state.x)<27&&abs(t.z-state.z)<27));
// Cold altitude actually affects player physiology, not just atlas text.
state.x=mountain.x;state.z=mountain.z;state.y=floorAt(state.x,state.z)+1.68;state.cold=0;swimming=false;
thermalStep(3,.3,false);assert.ok(state.cold>0);
const exposure=state.cold;thermalStep(.1,.3,true);assert.ok(state.cold<exposure);
assert.ok(localWeather(240,0,dunes.x,dunes.z)<localWeather(240,0,forest.x,forest.z));
assert.equal(localWeather(240,0,0,0),forecast(240,0));
assert.ok(solarReading(240,dunes).generation>solarReading(240,forest).generation);
const wetBed={growth:0,water:0,tick:200},dryBed={...wetBed};state.calendar=240;
tend(wetBed,forest);tend(dryBed,dunes);
assert.ok(wetBed.growth>dryBed.growth);
// Construction at actual remote terrain, with unchanged material rules.
state.sailing=false;state.builds=[];state.fiber=3;state.alloy=2;
let site=null;
for(let a=0;a<TAU&&!site;a+=PI/12){
 state.x=dunes.campX+cos(a)*4.8;state.z=dunes.campZ+sin(a)*4.8;state.y=supportAt(state.x,state.z)+1.68;
 state.yaw=a;draft={kind:'Abrigo',angle:0};const p=locateSite();if(!p.reason)site=p.b;
}
assert.ok(site);finishSite(true);assert.equal(state.fiber,1);assert.equal(state.alloy,1);assert.equal(state.builds.length,1);
assert.ok(hypot(state.builds[0].x,state.builds[0].z)>240);
assert.equal(read('renascer.coral1').builds.length,1);
state.x=dunes.campX;state.z=dunes.campZ;const cold=state.cold;thermalStep(3,0,false);assert.ok(state.cold<cold);
// Map is still navigable at the new scale; coordinates not hardcoded.
$('chart').getBoundingClientRect=()=>({left:10,top:20,width:400,height:400});
chartLocal=false;chart();assert.ok($('panel').innerHTML.includes('Montes da Névoa'));
const ext=2*(worldRadius+worldRadius/15);
$('chart').onclick({clientX:10+400*(.5+359/ext),clientY:20+400*(.5-268/ext)});
assert.deepEqual(state.pin,{x:359,z:-268});
outerAtlas();assert.ok($('panel').innerHTML.includes('Atlas de fronteira')||buttons.some(b=>b.textContent==='Marcar Caldeira Rubra'));
// Old surface zone remains connected by existing watercraft.
state.x=239;state.z=70;state.y=2;state.yaw=PI/2;state.sailing=true;state.vessel=0;
state.builds=[{kind:'Jangada',x:239,z:70,heading:PI/2,tier:1,charge:100}];state.calendar=240;
resetMotion();swimming=false;keys.add('KeyW');update(2.5);keys.clear();
assert.ok(state.x>241&&state.builds[0].x===state.x);
state.zone=3;makeWorld();
assert.equal(outerTiles.length,0);assert.equal(outerSea.count,0);assert.equal(outerGrass.count,0);assert.equal(outerPool.length,0);assert.equal(outerLowPool.length,0);
assert.ok(highMax>0);
`);
console.log('Biomas: relevo, costuras LOD, ecologia migrada, levantamento, coleta, persistência e navegação OK');
