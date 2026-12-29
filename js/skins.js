'use strict';
const ud=()=>auto?null:data();
const buzz=p=>{if(opt.vib&&navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(p);};
const BEAMS=['기본','번개','맥박','점선','나선','불꽃'],SHAPES=['방울','네모','가시','구슬','고리','별'],BOOMS=['기본','고리','하트','별','소용돌이','유성'],FLOORS=['격자','물결','벌집','성운'];
const SHOP=[['beam','🌞 햇살',BEAMS],['shape','✨ 기름 방울',SHAPES],['boom','💥 튀는 모양',BOOMS],['floor','🟦 타일',FLOORS]];
const PRICE=[0,150,300,500,800,1200];
const shapeGeo=[parts.geometry,new THREE.BoxGeometry(.09,.09,.09),new THREE.TetrahedronGeometry(.09),new THREE.IcosahedronGeometry(.055),new THREE.TorusGeometry(.065,.02,6,14),(()=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i&1?.045:.11;sh[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}return new THREE.ShapeGeometry(sh);})()];
parts.material.side=THREE.DoubleSide;
const eq={beam:0,shape:0,boom:0,floor:0};
function applySkin(){
const d=data();for(const k in eq)eq[k]=d&&!auto?d.eq[k]:0;
beamU.uStyle.value=eq.beam;parts.geometry=shapeGeo[eq.shape];floorU.uS.value=eq.floor;
}
function boom(x,z,col,n,pow){
const t=eq.boom;
if(t===0){burst(x,z,col,n,pow);return;}
for(let i=0;i<n;i++){
const a=i/n*TAU;let vx=0,vy=0,vz=0;
if(t===1){vx=Math.cos(a)*pow;vz=Math.sin(a)*pow;vy=1.6;}
else if(t===2){const hx=Math.pow(Math.sin(a),3),hy=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;vx=hx*pow;vz=-hy*pow;vy=2.4;}
else if(t===3){const q=(.55+.45*Math.abs(Math.cos(a*2.5)))*pow;vx=Math.cos(a)*q;vz=Math.sin(a)*q;vy=2.2;}
else if(t===4){const q=(i/n)*pow*1.4;vx=Math.cos(a*3)*q;vz=Math.sin(a*3)*q;vy=1+i/n*3;}
else{vx=rand(-.6,.6)*pow;vz=rand(-.6,.6)*pow;vy=rand(3,6);}
spawn(x,.45,z,vx,vy,vz,rand(.9,1.5),rand(.9,1.5),col);
}
}
const PH=140;
const photons=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,6,5),new THREE.MeshBasicMaterial(additive({})),PH);
const phSeg=new Int16Array(PH),phT=new Float32Array(PH),segX=new Float32Array(420),segZ=new Float32Array(420),segD=new Uint8Array(420),segC=new Uint8Array(420);
for(let i=0;i<PH;i++){phT[i]=Math.random();photons.setColorAt(i,COL[7]);}
photons.frustumCulled=false;scene.add(photons);
function updatePhotons(dt){
const n=beams.count,m=n?Math.min(PH,n*3):0;photons.count=m;
if(!m)return;
for(let i=0;i<m;i++){
phT[i]+=dt*2.6;
if(phT[i]>=1||phSeg[i]>=n){phT[i]%=1;phSeg[i]=(Math.random()*n)|0;photons.setColorAt(i,COL[segC[phSeg[i]]]);photons.instanceColor.needsUpdate=true;}
const k=phSeg[i],d=segD[k],t=phT[i]*.5;
tmpO.position.set(segX[k]+DX[d]*t,.41,segZ[k]+DY[d]*t);tmpO.rotation.set(0,0,0);tmpO.scale.setScalar(reveal>40?.7+Math.sin(phT[i]*Math.PI):0);tmpO.updateMatrix();photons.setMatrixAt(i,tmpO.matrix);
}
photons.instanceMatrix.needsUpdate=true;
}
const ARCN=10,ARCS=12;
const arcPos=new Float32Array(ARCN*ARCS*6),arcGeo2=new THREE.BufferGeometry();
arcGeo2.setAttribute('position',new THREE.BufferAttribute(arcPos,3));
const arcs=new THREE.LineSegments(arcGeo2,new THREE.LineBasicMaterial(additive({color:0xcfe4ff})));
arcs.visible=false;arcs.frustumCulled=false;scene.add(arcs);
let arcT=0;
function updateArcs(dt){
if(arcT<=0){arcs.visible=false;return;}
arcT-=dt;arcs.visible=false;arcs.material.opacity=Math.min(1,arcT*2)*.3;
const n=L.g.length;let p=0;
for(let i=0;i<ARCN;i++){
const a=TARGETS[i%n],b=TARGETS[(i+1+(i>=n?1:0))%n];
let px=a.x,py=.5,pz=a.z;
for(let k=1;k<=ARCS;k++){
const t=k/ARCS,j=k<ARCS&&i<n?.22:0;
const x=a.x+(b.x-a.x)*t+rand(-j,j),y=.5+Math.sin(t*Math.PI)*(n>1?.9:1.6)+rand(-j,j),z=a.z+(b.z-a.z)*t+rand(-j,j);
arcPos[p++]=px;arcPos[p++]=py;arcPos[p++]=pz;arcPos[p++]=x;arcPos[p++]=y;arcPos[p++]=z;
px=x;py=y;pz=z;
}
}
arcGeo2.attributes.position.needsUpdate=true;
}
const RK=10,rkT=new Float32Array(RK),rkX=new Float32Array(RK),rkZ=new Float32Array(RK),rkC=new Uint8Array(RK);
let rkHead=0,showT=0,showGap=0;
function rocket(){const i=rkHead;rkHead=(rkHead+1)%RK;rkT[i]=.55;rkX[i]=rand(-L.w/2-.5,L.w/2+.5);rkZ[i]=rand(-L.h/2,L.h/2);rkC[i]=1+((Math.random()*7)|0);}
function updateRockets(dt){
if(showT>0){showT-=dt;showGap-=dt;if(showGap<=0){showGap=.18;rocket();}}
for(let i=0;i<RK;i++){
if(rkT[i]<=0)continue;
rkT[i]-=dt;const y=(.55-rkT[i])*5;
spawn(rkX[i],y,rkZ[i],0,0,0,.28,1.1,COL[rkC[i]]);
if(rkT[i]<=0){const c=COL[rkC[i]];for(let k=0;k<30;k++){const a=Math.random()*TAU,b=rand(-1,1),q=Math.sqrt(1-b*b)*2.6;spawn(rkX[i],y,rkZ[i],Math.cos(a)*q,b*2.6+1.2,Math.sin(a)*q,rand(.6,1.1),1.1,c);}if(Math.random()<.5)noise(.18,.07,3000,800);}
}
}
