'use strict';
const PN=1600;
const parts=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.06),new THREE.MeshBasicMaterial(additive({})),PN);
const pp=new Float32Array(PN*3),pv=new Float32Array(PN*3),pl=new Float32Array(PN),pm=new Float32Array(PN),ps=new Float32Array(PN);
let pHead=0,pLimit=PN;
tmpO.scale.setScalar(0);tmpO.updateMatrix();
for(let i=0;i<PN;i++){parts.setMatrixAt(i,tmpO.matrix);parts.setColorAt(i,COL[7]);}
parts.frustumCulled=false;scene.add(parts);
function spawn(x,y,z,vx,vy,vz,life,size,col){
const i=pHead;pHead=(pHead+1)%pLimit;
pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz;pl[i]=pm[i]=life;ps[i]=size;
parts.setColorAt(i,col);parts.instanceColor.needsUpdate=true;
}
function burst(x,z,col,n,pow){
n=Math.ceil(n*.3);pow*=.75;
for(let i=0;i<n;i++){const a=Math.random()*TAU,r=rand(.4,1)*pow;spawn(x,.45,z,Math.cos(a)*r,rand(1,4.5)*pow*.5,Math.sin(a)*r,rand(.6,1.5),rand(.6,1.7),col);}
}
function updateParts(dt){
let dirty=false;
for(let i=0;i<PN;i++){
if(pl[i]<=0)continue;
dirty=true;pl[i]-=dt;
const j=i*3;pv[j+1]-=5.5*dt;pv[j]*=1-dt*.9;pv[j+2]*=1-dt*.9;
pp[j]+=pv[j]*dt;pp[j+1]+=pv[j+1]*dt;pp[j+2]+=pv[j+2]*dt;
if(pp[j+1]<.03){pp[j+1]=.03;pv[j+1]*=-.45;}
const s=pl[i]>0?ps[i]*Math.min(1,pl[i]/pm[i]*1.8):0;
tmpO.position.set(pp[j],pp[j+1],pp[j+2]);tmpO.rotation.set(pl[i]*7,pl[i]*5,0);
tmpO.scale.set(s,s*(1+Math.abs(pv[j+1])*.3),s);tmpO.updateMatrix();parts.setMatrixAt(i,tmpO.matrix);
}
if(dirty)parts.instanceMatrix.needsUpdate=true;
}
const dustN=220,dustG=new THREE.BufferGeometry(),dustP=new Float32Array(dustN*3);
for(let i=0;i<dustN;i++){dustP[i*3]=rand(-7,7);dustP[i*3+1]=rand(0,4);dustP[i*3+2]=rand(-7,7);}
dustG.setAttribute('position',new THREE.BufferAttribute(dustP,3));
const dustU={uT:{value:0},uS:{value:1}};
const dust=new THREE.Points(dustG,new THREE.ShaderMaterial(additive({uniforms:dustU,
vertexShader:'uniform float uT,uS;varying float a;void main(){vec3 p=position;p.y=mod(p.y+uT*.12+p.x,4.);p.x+=sin(uT*.3+p.z*2.)*.3;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uS*34./-m.z;a=.5+.5*sin(uT*2.+p.z*9.);}',
fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.8,.6,.3)*max(0.,1.-d)*a*.7,1.);}'})));
dust.frustumCulled=false;scene.add(dust);
const waveGeo=new THREE.RingGeometry(.85,1,64).rotateX(-Math.PI/2);
const WAVES=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(waveGeo,new THREE.MeshBasicMaterial(additive({side:THREE.DoubleSide})));m.visible=false;scene.add(m);WAVES.push({m,t:1,s:1});}
let wHead=0;
function wave(x,z,col,s){const w=WAVES[wHead];wHead=(wHead+1)%WAVES.length;w.t=0;w.s=s;w.m.position.set(x,.14,z);w.m.material.color.copy(col);w.m.visible=true;}
const pilGeo=new THREE.CylinderGeometry(.2,.3,7,20,1,true).translate(0,3.5,0);
const PILS=[];for(let i=0;i<10;i++){const u={uC:{value:new THREE.Color()},uA:{value:0}};const m=new THREE.Mesh(pilGeo,new THREE.ShaderMaterial(additive({uniforms:u,side:THREE.DoubleSide,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 uC;uniform float uA;varying vec2 v;void main(){gl_FragColor=vec4(vec3(.5,.45,.38)*pow(1.-v.y,2.)*uA,1.);}'})));m.visible=false;scene.add(m);PILS.push({m,u,t:1});}
