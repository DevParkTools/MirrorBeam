'use strict';
let reveal=99,dropT=9;
function intro(){reveal=0;dropT=0;noise(.35,.07,500,3500);tone(220,.3,'sine',.09,660);}
const DROP=[];
function collectDrop(){
DROP.length=0;
for(const a of[MIRRORS,FIXED,FILTS,PORTS,PRIS,SENS,EMIT,TARGETS])for(const o of a)if(o.g.visible)DROP.push(o.g);
for(const w of WALLS)if(w.visible)DROP.push(w);
for(const g of DROP)g.userData.y=g.position.y;
}
function skipIntro(){reveal=99;dropT=9;for(const g of DROP)g.position.y=g.userData.y;}
function updateDrop(dt){
if(dropT>1.4)return;
dropT+=dt;
for(let i=0;i<DROP.length;i++){
const k=Math.max(0,Math.min(1,(dropT-i*.025)/.45)),e=1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
DROP[i].position.y=DROP[i].userData.y+(1-e)*5;
}
if(dropT>1.4)for(let i=0;i<DROP.length;i++)DROP[i].position.y=DROP[i].userData.y;
}
function updateFx(dt,real){
reveal+=dt*(reveal<60?24:0);beamU.uReveal.value=reveal;
updateDrop(real);updatePhotons(dt);updateArcs(dt);updateRockets(dt);
if(floorU.uRA.value>0){floorU.uRR.value+=dt*9;floorU.uRA.value=Math.max(0,floorU.uRA.value-dt*.8);}
rayK=Math.max(0,rayK-real*.9);compM.uniforms.ray.value=opt.flash&&opt.bloom?rayK*rayK*.25:0;
}
let rayK=0,combo=0,comboLit=0;
function onTapFx(lit){
if(lit>comboLit){combo++;const n=Math.min(9,combo);tone(440*Math.pow(1.122,n),.2,'triangle',.12);if(combo>=2)stamp('COMBO ×'+combo,'#7ff6ff');}
else if(lit<comboLit)combo=0;
comboLit=lit;buzz(12);
}
function stamp(t,c){
if(shootMode)return;
const e=$('stamp');e.textContent=t;e.style.color=c;e.classList.remove('hide');e.style.animation='none';void e.offsetWidth;e.style.animation='';
}
const isBoss=()=>mode==='camp'&&li%10===9;
function solveFx(stars,fever){
const boss=isBoss();
arcT=boss||fever?1.6:.9;rayK=boss?.85:.65;
floorU.uRR.value=0;floorU.uRA.value=1;floorU.uRC.value.copy(COL[L.g[0][2]]);
if(boss){showT=2.6;shakeA=opt.shake?.55:0;}else if(fever)showT=2;else if(stars===3)showT=.55;
for(let i=0;i<L.g.length;i++){const t=TARGETS[i];boom(t.x,t.z,COL[t.need],boss?44:22,boss?2.8:2);}
if(!reel)stamp(boss?'👑 BOSS CLEAR':stars===3?'PERFECT!':stars===2?'GREAT!':'CLEAR!',boss?'#ffd84d':stars===3?'#ff7bf0':'#7ff6ff');
buzz(boss?[60,40,60,40,160]:[30,30,80]);
}
function flyShards(n){
if(shootMode||reel)return;
const to=$('shardChip').getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
if(!to.width)return;
for(let i=0;i<Math.min(12,n);i++){
const e=FLY[i];e.classList.remove('hide');
const x=w/2+rand(-60,60),y=h/2+rand(-60,60);
const a=e.animate([{transform:'translate('+x+'px,'+y+'px) scale(.4)',opacity:0},{transform:'translate('+(x+rand(-80,80))+'px,'+(y-rand(20,90))+'px) scale(1.3)',opacity:1,offset:.35},{transform:'translate('+to.left+'px,'+to.top+'px) scale(.6)',opacity:1}],{duration:700,delay:i*40,easing:'cubic-bezier(.4,0,.6,1)',fill:'backwards'});
a.onfinish=()=>{e.classList.add('hide');tone(1200+i*60,.06,'sine',.06);};
}
}
const FLY=[];for(let i=0;i<12;i++){const e=document.createElement('div');e.className='fly hide';e.textContent='✨';document.body.append(e);FLY.push(e);}
