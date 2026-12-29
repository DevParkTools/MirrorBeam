'use strict';
function nextAuto(){
const i=AUTO_SEQ[autoIdx%AUTO_SEQ.length];
const need=autoIdx===0?1:autoIdx<4?2:3;
const lv=LEVELS[i];
let b=lv.s,n=0,done=0;
for(let k=0;k<lv.m.length&&n<need;k++){
const mk=lv.gm[k];if(done&mk)continue;
if(!tracer.trace(lv,b^mk)){b^=mk;done|=mk;n++;}
}
autoIdx++;
loadLevel(i,b);
autoWait=autoIdx===1?.45:.7;if(autoIdx===1)skipIntro();
}
function startAuto(){
mode='camp';run.over=false;
clearFx();slot=-1;auto=true;autoIdx=0;score=0;streak=0;feverT=0;setState('play');show(null);
$('fever').classList.add('hide');hudVisible();nextAuto();layout();
}
function startReel(){
reel=true;shootMode=2;startAuto();
}
function autoStep(dt){
autoWait-=dt;
if(autoWait>0)return;
if(solved){nextAuto();return;}
const w=wrongMirror();
if(w>=0){tap(w);autoWait=solved?1.5:.42;}else nextAuto();
}
function cycleShoot(){
if(reel){toTitle();return;}
shootMode=(shootMode+1)%3;
if(state==='title'||state==='clear'){if(shootMode)startAuto();}
if(!shootMode&&auto){toTitle();return;}
if(shootMode){show(null);$('fever').classList.add('hide');}
hudVisible();layout();
}
function restart(){
if(state!=='play'&&state!=='clear')return;
if(run.over){startRun(mode);return;}
if(solved&&mode!=='camp')return;
if(!solved)streak=0;failT=0;$('veil').style.opacity=0;setState('play');show(null);
if(mode==='rush'){loadData(L,rush.b);movesLeft=99;updateHud();}else loadData(L);
}
function hint(){
const w=wrongMirror();if(w<0||solved||auto)return;
hintUsed=true;sel=w;hintRing.position.set(MIRRORS[w].g.position.x,.16,MIRRORS[w].g.position.z);hintRing.visible=true;tone(1200,.2,'sine',.1,1600);
}
function next(){
if(mode==='rush'){startRush();return;}
if(mode!=='camp'){startRun(mode);return;}
if(li>=199){const d=data();if(d){d.cur=0;persist();}play(0);}else play(li+1);
}
function moveSel(dx,dy){
if(state!=='play'||!L.m.length)return;
if(!cursor.visible){cursor.visible=true;return;}
const a=L.m[sel];let best=-1,bv=1e9;
for(let i=0;i<L.m.length;i++){
if(i===sel)continue;
const ox=L.m[i][0]-a[0],oy=L.m[i][1]-a[1],f=ox*dx+oy*dy;
if(f<=0)continue;
const v=f+Math.abs(ox*dy-oy*dx)*2.2;
if(v<bv){bv=v;best=i;}
}
if(best>=0){sel=best;tone(900,.05,'sine',.05);}
}
function rotateSel(){if(state==='play'&&!auto&&!DPSettings.isOpen&&BLOCK.every(i=>$(i).classList.contains('hide'))){cursor.visible=true;tap(sel);}}
