'use strict';
const HMAX=80,hist=new Int8Array(HMAX);let histN=0;
function undo(){
if(state!=='play'||solved||failT>0||!histN||auto||run.over)return;
const i=hist[--histN],mk=L.gm[i];bits^=mk;used--;movesLeft++;
for(let j=0;j<L.m.length;j++)if(mk>>j&1){MIRRORS[j].to+=Math.PI/2;MIRRORS[j].vs=-6;}
sel=i;tone(700,.1,'sine',.1,300);combo=0;refresh(true);comboLit=litCount;hintRing.visible=false;updateHud();
}
function skip(){
const d=ud();if(!d||mode!=='camp'||d.sh<100||solved||state!=='play')return;
d.sh-=100;d.stars[li]=Math.max(d.stars[li]||0,1);d.cur=Math.min(199,li+1);persist();next();
}
const qs=new URLSearchParams(location.search),chal=Math.floor(+qs.get('l'))-1,goal=Math.floor(+qs.get('t'));
function playChallenge(){if(goal>=10&&goal<=9999){rush.goal=goal;startRush();return;}slot=-1;play(chal);}
if(goal>=10&&goal<=9999){$('bChal').textContent='⚔️ 친구 기록 '+sec(goal)+' 깨기';$('bChal').classList.remove('hide');$('bRush').classList.add('hide');}
else
if(chal>=0&&chal<200){$('bChal').textContent='⚔️ 도전장 받기 · 레벨 '+(chal+1);$('bChal').classList.remove('hide');}
function resultStars(n){
const e=$('stars');e.textContent='';
for(let i=0;i<3;i++){const s=document.createElement('span');s.textContent=i<n?'★':'☆';s.style.animationDelay=(.12+i*.22)+'s';e.append(s);if(i<n)tone(700+i*220,.18,'triangle',.11,0,ac?ac.currentTime+.15+i*.22:0);}
}
press('bUndo',undo);press('bSkip',()=>{show(null);skip();});press('bChal',playChallenge);
press('bChest',()=>openChestUI('result'));press('mChest',()=>openChestUI('hub'));press('mMis',openMissions);press('mShop',openShop);press('mGems',openGems);
press('chestBox',openChest);press('chestNext',closeChest);press('giftOk',openHub);press('shopBack',openHub);press('gemBack',openHub);press('misBack',openHub);
