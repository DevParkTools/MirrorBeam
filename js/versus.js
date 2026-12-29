'use strict';
const VPUZ=[[0,1],[1,3],[0,6],[2,5],[1,8],[5,6],[2,9]];
function versusLoad(){const p=VPUZ[run.n%VPUZ.length];return[p[0],p[1],run.seed+run.n*7919];}
const versus=DPMulti.setup({
game:'MirrorBeam',title:'계란 5개 대결',desc:'같은 주방에서 계란 5판을 먼저 부치면 이깁니다. 한 판 끝낼 때마다 상대 냄비 뚜껑 하나를 돌려 놓습니다.',
rule:'goal',goal:5,time:150,unit:'판',aiScore:[3,5,8],attackEvery:1,attackText:'상대가 냄비 뚜껑을 돌렸습니다',
theme:{accent:'#ffc61a',accentInk:'#43210f',bg:'#fffaf0',ink:'#43210f',line:'#43210f'},
onPrepare(m){
audioInit();versusOn(m);slot=-1;mode='vs';auto=false;reel=false;shootMode=0;streak=0;feverT=0;score=0;clearFx();$('fever').classList.add('hide');
run={n:0,hearts:3,time:0,taps:0,j:0,over:false,seed:m.seed%1e8};
loadRun();layout();
},
onStart(){MP.hold=false;},
getScore:()=>run.n,
onAttack(n){
if(state!=='play'||solved||failT>0)return;
for(let k=0,left=n;k<30&&left>0;k++){
const i=(Math.random()*L.m.length)|0,mk=L.gm[i];
if(tracer.trace(L,bits^mk))continue;
bits^=mk;left--;
for(let j=0;j<L.m.length;j++)if(mk>>j&1){MIRRORS[j].to-=Math.PI/2;MIRRORS[j].vs=-9;}
burst(MIRRORS[i].g.position.x,MIRRORS[i].g.position.z,COL[1],26,1.2);
}
refresh(true);comboLit=litCount;histN=0;updateHud();
},
onEnd(r,m){aiTune.end(r,m);MP.hold=true;},
onExit(){versusOff();toTitle();}
});
$('bVersus').onclick=()=>versus.open();
