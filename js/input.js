'use strict';
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.35),hit=new THREE.Vector3();
let holdT=0,holding=false,downX=0,downY=0,pendingTap=-1;
function pick(e){
ndc.set((e.clientX-view.l)/view.w*2-1,1-(e.clientY-view.t)/view.h*2);
ray.setFromCamera(ndc,camera);
if(!ray.ray.intersectPlane(plane,hit))return -1;
let best=-1,bv=.75*.75;
for(let i=0;i<L.m.length;i++){const p=MIRRORS[i].g.position,d=(p.x-hit.x)**2+(p.z-hit.z)**2;if(d<bv){bv=d;best=i;}}
return best;
}
addEventListener('pointerdown',e=>{
audioInit();
if(e.target!==canvas&&e.target!==document.body&&e.target!==document.documentElement)return;
holding=true;holdT=0;downX=e.clientX;downY=e.clientY;
pendingTap=state==='play'&&!auto?pick(e):-1;
if(pendingTap>=0){cursor.visible=false;tap(pendingTap);}
});
addEventListener('pointermove',e=>{if(holding&&Math.hypot(e.clientX-downX,e.clientY-downY)>14)holding=false;});
addEventListener('pointerup',()=>{holding=false;});
addEventListener('pointercancel',()=>{holding=false;});
addEventListener('contextmenu',e=>e.preventDefault());

const pad=$('pad'),knob=$('knob');
let joyId=null,joyX=0,joyY=0,joyRep=0;
function joyMove(e){
const r=pad.getBoundingClientRect(),R=r.width/2;
let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;
const m=Math.hypot(x,y),H=pad.clientWidth*.3;if(m>1){x/=m;y/=m;}
knob.style.transform='translate('+x*H+'px,'+y*H+'px)';
const nx=Math.hypot(x,y)>.5?(Math.abs(x)>Math.abs(y)?Math.sign(x):0):0;
const ny=Math.hypot(x,y)>.5&&!nx?Math.sign(y):0;
if(nx!==joyX||ny!==joyY){joyX=nx;joyY=ny;joyRep=.32;if(nx||ny)moveSel(nx,ny);}
}
pad.addEventListener('pointerdown',e=>{joyId=e.pointerId;try{pad.setPointerCapture(joyId);}catch(_){}joyMove(e);});
pad.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
const joyEnd=e=>{if(e&&e.pointerId!==joyId)return;joyId=null;joyX=joyY=0;knob.style.transform='';};
pad.addEventListener('pointerup',joyEnd);pad.addEventListener('pointercancel',joyEnd);pad.addEventListener('lostpointercapture',joyEnd);addEventListener('blur',()=>{joyEnd();holding=false;});

const press=(id,fn)=>$(id).addEventListener('click',e=>{audioInit();e.currentTarget.blur();fn();});
$('bRot').addEventListener('pointerdown',()=>{audioInit();rotateSel();});
