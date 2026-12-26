// Idle pose reuse must be transparent to network state and dynamic gestures.
require('./jogo.cjs')(`
{
state=fresh();state.stage=3;respawn();play();
const p={x:0,z:18,y:supportAt(0,18)+1.68,yaw:.27,pitch:-.14,pace:0,phase:1.1,run:0,crouch:0,air:0,dive:0,stroke:0,effort:0,vertical:0,downed:false,look:basicLook,slot:0};
const peer={pose:p,target:{equipment:{cable:false,beacon:false}},mesh:null};
const render=()=>{cursor=0;drawCoopAvatar(peer);const m=vertices.slice(0,cursor);assert.ok(m.length&&m.every(Number.isFinite));cursor=0;return m};
let builds=0;const oldLeg=drawLeg;drawLeg=(...a)=>{builds++;return oldLeg(...a)};
t=0;const cold=render();assert.equal(builds,2);assert.ok(peer.stillMesh,cold.length);
const original=JSON.stringify(p);builds=0;assert.deepEqual(render(),cold);assert.equal(builds,0);assert.equal(JSON.stringify(p),original);
t=2.1;assert.notDeepEqual(render(),cold);assert.equal(builds,2);
t=3;builds=0;assert.deepEqual(render(),cold);assert.equal(builds,0);
peer.target.equipment.cable=true;assert.notDeepEqual(render(),cold);assert.equal(builds,2);
const floor=supportAt;supportAt=(...a)=>floor(...a)+.08;builds=0;render();assert.equal(builds,2);supportAt=floor;
p.pace=.7;p.phase=1.4;render();assert.equal(peer.stillMesh,null);
p.pace=0;p.downed=true;p.downVisual=.5;render();assert.equal(peer.stillMesh,null);
p.downVisual=1;render();assert.ok(peer.stillMesh);builds=0;render();assert.equal(builds,0);
p.downed=false;p.downVisual=0;p.dive=1;p.y=-3;render();assert.equal(peer.stillMesh,null);
drawLeg=oldLeg;
// Transform two differently tilted sections exactly as the old per-vertex math.
cursor=0;
for(let k=0;k<60;k++)point([k*.01,.2+k*.017,-.1+k*.003],unit([.4,.7,.2]),[.2,.3,.4],8);
const expected=vertices.slice(0,cursor),root=[4,1.6,-7],cy=cos(.9),sy=sin(.9);
for(const [start,end,a,pivot,shift] of [[0,300,.21,.94,0],[300,600,-.12,1.12,.11]]){
 for(let i=start;i<end;i+=10){
  const x=expected[i],y=expected[i+1]-pivot+shift,z=expected[i+2];
  const yy=y*cos(a)-z*sin(a),zz=y*sin(a)+z*cos(a);
  expected[i]=root[0]+cy*x+sy*zz;expected[i+1]=root[1]+pivot+yy;expected[i+2]=root[2]+sy*x-cy*zz;
  const nx=expected[i+3],ny=expected[i+4],nz=expected[i+5],nY=ny*cos(a)-nz*sin(a),nZ=ny*sin(a)+nz*cos(a);
  expected[i+3]=cy*nx+sy*nZ;expected[i+4]=nY;expected[i+5]=sy*nx-cy*nZ;
 }
 rotateAvatarSection(start,end,root,cy,sy,a,pivot,shift);
}
for(let i=0;i<cursor;i++)assert.ok(abs(expected[i]-vertices[i])<1e-6,[i,expected[i],vertices[i]]);
}
`);
console.log('Cache tripulante: malha idêntica em repouso, invalidação por terreno/equipamento/gestos, transformação equivalente OK.');
