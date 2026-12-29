'use strict';
let W=1,H=1,dist=14,camYaw=0;
const insets={t:0,r:0,b:0,l:0};
const view={l:0,t:0,w:1,h:1};
const isTouch=()=>document.body.classList.contains('touch');
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('touchstart',()=>{if(!isTouch()){document.body.classList.add('touch');layout();}},{passive:true});

const cx=x=>x-(L.w-1)/2,cz=y=>y-(L.h-1)/2;
const corners=[];for(let i=0;i<8;i++)corners.push(new THREE.Vector3());
function placeCamera(d,yaw,pitch,ty){
camera.position.set(Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d+ty,Math.cos(yaw)*Math.cos(pitch)*d);
camera.lookAt(0,ty,0);
}
let pitch=1.1;
function fit(){
const land=view.w>view.h;
camera.fov=land?34:40;camera.aspect=view.w/view.h;
let l=8,r=8,t=8,b=8;
const hud=state==='play'||state==='clear'||state==='fail';
if(shooting){l=r=t=b=view.w*.005;}
else if(shootMode||reel){l=r=view.w*.03;t=b=view.h*(land?.04:.09);}
else if(hud){
if(isTouch()){if(land){l=insets.l+136;r=insets.r+134;t=insets.t+6;b=insets.b+6;}else{t=insets.t+108;b=insets.b+180;}}
else{t=insets.t+(land?64:110);b=insets.b+16;if(land){l=110;r=110;t=20;}}
if(state==='clear'&&!auto){if(land)r=Math.max(r,300);else b=Math.max(b,330);}
}else if(state==='title'){t=insets.t+view.h*.05;b=land?view.h*.05:view.h*.36;if(land)l=view.w*.5;}
pitch=land?1.02:1.17;
const fw=Math.max(60,view.w-l-r),fh=Math.max(60,view.h-t-b),fx=l+fw/2,fy=t+fh/2;
camera.setViewOffset(view.w,view.h,view.w/2-fx,view.h/2-fy,view.w,view.h);
camera.updateProjectionMatrix();
const hw=L.w/2+.08,hh=L.h/2+.08;
let lo=3,hi=90;
for(let it=0;it<22;it++){
const d=(lo+hi)/2;placeCamera(d,camYaw,pitch,0);camera.updateMatrixWorld();
let ok=true;
for(let i=0;i<8&&ok;i++){
const v=corners[i].set(i&1?hw:-hw,i&2?.7:0,i&4?hh:-hh).project(camera);
const sx=(v.x+1)/2*view.w,sy=(1-v.y)/2*view.h;
if(sx<l||sx>view.w-r||sy<t||sy>view.h-b)ok=false;
}
if(ok)hi=d;else lo=d;
}
dist=hi;placeCamera(dist,camYaw,pitch,0);camera.updateMatrixWorld();
placeHand();
}
function layout(){
const vw=window.innerWidth,vh=window.innerHeight;
const cs=getComputedStyle($('safe'));
insets.t=parseFloat(cs.paddingTop)||0;insets.r=parseFloat(cs.paddingRight)||0;insets.b=parseFloat(cs.paddingBottom)||0;insets.l=parseFloat(cs.paddingLeft)||0;
document.body.classList.toggle('land',vw>vh);
const st=canvas.style;
let pr;
if(shootMode){
W=1080;H=shootMode===1?1080:1920;pr=1;
const k=Math.min(vw/W,vh/H);
view.w=W*k;view.h=H*k;view.l=(vw-view.w)/2;view.t=(vh-view.h)/2;
}else{
view.w=vw;view.h=vh;view.l=0;view.t=0;W=vw;H=vh;
pr=Math.min(window.devicePixelRatio||1,[2,1.5,1.2,1][quality]);
}
st.left=view.l+'px';st.top=view.t+'px';st.width=view.w+'px';st.height=view.h+'px';
renderer.setPixelRatio(pr);renderer.setSize(W,H,false);
buildTargets(Math.floor(W*pr),Math.floor(H*pr));
dustU.uS.value=Math.floor(H*pr)/700;
fit();
}
