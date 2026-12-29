'use strict';
function update(dt,real){
time+=real;
let k=1;
if(hitStop>0){hitStop-=real;k=0;}
else if(slowT>0){slowT-=real;k=.32;}
const g=dt*k;
beamU.uT.value+=g;floorU.uT.value+=g;mirrorU.uT.value=time;dustU.uT.value+=g;
pulse=Math.max(0,pulse-real*1.4);
beamU.uP.value=pulse+(feverT>0?.25+.2*Math.sin(time*12):0);floorU.uP.value=beamU.uP.value*.6;
for(let i=0;i<L.m.length;i++){
const m=MIRRORS[i];
m.va+=((m.to-m.ang)*420-m.va*26)*g;m.ang+=m.va*g;m.head.rotation.y=m.ang;
m.vs+=(-m.sq*380-m.vs*14)*g;m.sq+=m.vs*g;
const s=Math.max(-.35,Math.min(.35,m.sq));m.g.scale.set(1-s*.5,1+s,1-s*.5);
}
for(let i=0;i<L.q.length*2;i++){const o=PORTS[i];o.b.rotation.y+=g*(i&1?-4:4);}
for(let i=0;i<L.r.length;i++)PRIS[i].c.rotation.y+=g*.8;
for(let i=0;i<L.f.length;i++)FIXED[i].g.position.y=0;
for(let i=0;i<L.c.length;i++)FILTS[i].c.position.y=.4+Math.sin(time*2+i)*.03;
for(let i=0;i<L.z.length;i++){const o=SENS[i];o.g.scale.setScalar(o.on?1.1+Math.sin(time*18)*.1:1);}
for(let i=0;i<L.m.length;i++)if(MIRRORS[i].tag.visible)MIRRORS[i].tag.rotation.y+=real*2;
for(let i=0;i<L.g.length;i++){
const t=TARGETS[i];
t.pop=Math.max(0,t.pop-g*2.2);
t.gem.rotation.y+=g*(t.on?3.2:.7);
t.gem.position.y=(t.on?.16:.32)+t.pop*.45;
const s=1+Math.sin(t.pop*9)*t.pop*.5+(t.on?.12:0);
t.gem.scale.set(s,s*(1+t.pop*.3),s);
t.ring.scale.setScalar(1+t.pop*.5+(t.on?0:Math.sin(time*3+i)*.04));
}
updateParts(g);updateFx(g,real);
for(let i=0;i<WAVES.length;i++){const w=WAVES[i];if(!w.m.visible)continue;w.t+=g*1.7;if(w.t>=1){w.m.visible=false;continue;}const e=1-(1-w.t)**3;w.m.scale.setScalar(.2+e*w.s);w.m.material.opacity=(1-w.t)*(w.s>4?.07:.22);}
for(let i=0;i<PILS.length;i++){const p=PILS[i];if(!p.m.visible)continue;p.t+=g*.75;if(p.t>=1){p.m.visible=false;continue;}p.u.uA.value=(1-p.t)*.22;const s=.6+Math.sin(p.t*3.14)*.8;p.m.scale.set(s,Math.min(1,p.t*6),s);}
if(cursor.visible){const m=MIRRORS[sel];cursor.position.set(m.g.position.x,.14,m.g.position.z);cursor.rotation.y+=real*1.5;cursor.scale.setScalar(1+Math.sin(time*7)*.05);}
if(hintRing.visible)hintRing.scale.setScalar(1+Math.sin(time*9)*.12);
if(feverT>0){
feverT-=real;fireT-=real;
if(fireT<=0&&solved){fireT=.22;const x=rand(-L.w/2,L.w/2),z=rand(-L.h/2,L.h/2),c=COL[1+((Math.random()*7)|0)];burst(x,z,c,34,2.4);wave(x,z,c,1.6);}
}
if(feverShowT>0){feverShowT-=real;if(feverShowT<=0)$('fever').classList.add('hide');}
compM.uniforms.hue.value=0;
flash=Math.max(0,flash-real*2);compM.uniforms.fl.value=opt.flash?flash*flash*.15:0;
shakeA=Math.max(0,shakeA-real*(shakeA*4+.15));
compM.uniforms.ab.value=opt.shake?shakeA*.006:0;
zoomV+=(-zoom*60-zoomV*9)*real;zoom+=zoomV*real;
const sway=state==='title'?Math.sin(time*.35)*.22:Math.sin(time*.25)*.012;
placeCamera(dist*(1-zoom*.14),camYaw+(shooting?0:sway),pitch,0);
if(shakeA>0&&opt.shake){const sk=shakeA*.35;camera.position.x+=rand(-sk,sk);camera.position.y+=rand(-sk,sk)*.5;camera.position.z+=rand(-sk,sk);}
}

let last=performance.now(),acc=0,cnt=0;
function frame(now){
requestAnimationFrame(frame);
const real=Math.min(.05,(now-last)/1000);
const raw=now-last;last=now;
if(shooting)return;
let idle=true;for(let i=0;i<BLOCK.length;i++)if(!$(BLOCK[i]).classList.contains('hide'))idle=false;
if(mode==='time'&&state==='play'&&!run.over&&idle&&!solved){
run.time=Math.max(0,run.time-real);
const sec=Math.ceil(run.time);if(sec!==lastSec){lastSec=sec;updateHud();$('moves').classList.toggle('low',movesLeft<=1);if(sec<=5&&sec>0)tone(880,.08,'square',.08);}
if(run.time<=0){sfxFail();endRun();}
}
if(state==='play'&&!solved&&failT<=0&&idle){levelTime+=real;if(auto)autoStep(real);}
else if(auto&&solved){autoStep(real);}
if(state==='title'){
demoT-=real;
if(demoT<=0){demoT=1.6;const i=(Math.random()*L.g.length)|0,t=TARGETS[i],c=COL[t.need];burst(t.x,t.z,c,45,2.2);wave(t.x,t.z,c,2.4);t.pop=1;const p=PILS[i];p.t=0;p.m.position.set(t.x,0,t.z);p.u.uC.value.copy(c);p.m.visible=true;pulse=.8;}
}
if(failT>0){failT-=real;if(failT<=0){
$('veil').style.opacity=0;
if(mode==='endless'&&--run.hearts<=0)endRun();else{if(mode==='time')run.time=Math.max(.5,run.time-3);loadData(L);}
}}
if(clearT>0){clearT-=real;if(clearT<=0&&solved&&!auto&&state==='play'){
if(mode==='camp'){setState('clear');show('result');fit();}else if(mode==='rush'){if(rush.i<2)rushLoad(rush.i+1);else rushEnd();}else if(mode==='daily'&&run.j>=3)endRun();else loadRun();
}}
if(toastT>0){toastT-=real;if(toastT<=0)$('toast').classList.add('hide');}
if(holding){holdT+=real;if(holdT>.8&&(shootMode||state==='title')&&pendingTap<0){holding=false;cycleShoot();}}
if(joyId!==null&&(joyX||joyY)){joyRep-=real;if(joyRep<=0){joyRep=.22;moveSel(joyX,joyY);}}
music();
rushTick(Math.min(raw,250)/1000);
update(real,real);
renderFrame();
if(!document.hidden&&raw<250){
acc+=raw;cnt++;
if(cnt>=90){
if(acc/cnt>21&&quality<3&&!shootMode){quality++;pLimit=quality>=2?800:PN;pHead=0;layout();}
acc=0;cnt=0;
}
}
}
