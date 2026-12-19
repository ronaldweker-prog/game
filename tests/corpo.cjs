// node tests/corpo.cjs
require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();
const originalBoot=drawBoot;
/* Compare every third-person boot vertex to the planted pose used by
   first-person view, not just to the point used for terrain collisions. */
function sharedBoots(){
 const pose=legPose(),ranges=[],cy=cos(state.yaw),sy=sin(state.yaw);
 drawBoot=(...args)=>{const first=cursor;originalBoot(...args);ranges.push([first,cursor]);};
 cursor=0;diver();
 assert.ok(vertices.subarray(0,cursor).every(Number.isFinite));
 assert.equal(ranges.length,2);
 const actual=ranges.map(([a,b])=>vertices.slice(a,b));
 drawBoot=originalBoot;
 for(let i=0;i<2;i++){
  const leg=pose.legs[i];
  cursor=0;originalBoot(leg.ankle,i*2-1,suitColors[(state.look||basicLook).trim],false,leg.slope,leg.roll,leg.toeAngle);
  assert.equal(cursor,actual[i].length);
  let clearance=Infinity;
  for(let j=0;j<cursor;j+=10){
   const x=vertices[j]*cy+vertices[j+2]*sy+state.x;
   const y=vertices[j+1]+pose.root;
   const z=vertices[j]*sy-vertices[j+2]*cy+state.z;
   assert.ok(hypot(actual[i][j]-x,actual[i][j+1]-y,actual[i][j+2]-z)<.0002);
   clearance=min(clearance,y-supportAt(x,z));
  }
  if(motion.feet[i].locked&&motion.air<.001&&!motion.feet[i].boot&&abs(pose.legs[i].ankle[1]-.103)<.25)
   assert.ok(clearance>-.004,[i,clearance]);
  const shadow=shoeShadows[i];
  assert.ok(abs(hypot(...shadow.axis)-1)<.00001);
 }
 cursor=0;
}
for(const [x,z] of [[0,7],[55,18],[-30,-28]]){
 resetMotion();velocity=0;swimming=false;keys.clear();
 Object.assign(state,{x,z,y:supportAt(x,z)+1.68,yaw:0,third:true});
 update(.12);sharedBoots();keys.add('KeyW');
 for(let i=0;i<48;i++){
  update(1/60);
  if(i%4===0)sharedBoots();
 }
 keys.clear();keys.add('KeyC');update(.6);sharedBoots();keys.clear();
 update(.6);keys.add('Space');
 for(let i=0;i<36;i++){update(1/60);if(i%6===0)sharedBoots()}
 keys.clear();
}
// The same anchors also remain correct on a raised cabin and its treads.
state=fresh();state.stage=4;state.fiber=20;state.alloy=20;respawn();play();
const buttonFor=label=>buttons.findLast(b=>b.textContent.startsWith(label));
inventory();buttonFor('Abrigo •').onclick();rotateSite();rotateSite();
assert.equal(locateSite().reason,'');finishSite(true);
const home=state.builds[0];
state.x=home.x;state.z=home.z;state.y=floorAt(home.x,home.z)+1.68;
inventory();buttonFor('Piso com').onclick();assert.ok(home.foundation);
for(const side of [-1,1]){
 resetMotion();velocity=0;swimming=false;keys.clear();
 [state.x,state.z]=sitePoint(home,0,side*2.36);state.y=supportAt(state.x,state.z)+1.68;
 state.yaw=home.heading+(side<0?PI:0);state.third=true;
 update(.2);keys.add('KeyW');
 for(let i=0;i<80;i++){update(1/60);if(i%5===0)sharedBoots()}
 keys.clear();update(.3);sharedBoots();
}
// Tailored torso normals are unit length, outward facing, and shared
// across neighbouring strips (including the seam at the back).
cursor=0;profile([[0,.18,.12,0,metal],[.3,.19,.1,.02,neoprene],[.45,.12,.08,0,rubber]],12);
const normals=new Map();
for(let i=0;i<cursor;i+=10){
 const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6);
 assert.ok(abs(hypot(nx,ny,nz)-1)<.00001);
 assert.ok(x*nx+(z-.02)*nz>0);
 const key=[x,y,z].map(n=>Math.round(n*100000)).join('/');
 const n=[nx,ny,nz];if(normals.has(key))assert.deepEqual(n,normals.get(key));else normals.set(key,n);
}
cursor=0;
// All editor presets remain supported and use the same head geometry.
for(const close of [false,true])for(let i=0;i<4;i++)for(let style=0;style<3;style++){
 const look={...basicLook,skin:i,eyes:3-i,hair:i,style,trim:i};
 cursor=0;face(look,close);
 assert.ok(cursor>0&&cursor<390000&&vertices.subarray(0,cursor).every(Number.isFinite));
 assert.ok(faceDepth(0,1.62)>faceDepth(.025,1.62)+.02);
 const first=cursor;
 for(const side of [-1,1])eyelids(side,skinTones[i],look,1);
 const open=vertices.slice(first,cursor);
 cursor=first;
 for(const side of [-1,1])eyelids(side,skinTones[i],look,0);
 assert.equal(cursor-first,open.length);
 assert.ok(vertices.subarray(first,cursor).every(Number.isFinite));
 let iris=0,closed=0;
 for(let k=0;k<open.length;k+=10){
  if(open[k+9]===11){iris++;assert.equal(open[k+8],look.eyes);closed+=abs(vertices[first+k+1]-open[k+1]);}
 }
 assert.ok(iris>0&&closed>.05);
}
cursor=0;
`);
console.log('Corpo: botas idênticas entre câmeras, apoio, salto, agachamento, normais contínuas e rosto/olhos personalizáveis');
