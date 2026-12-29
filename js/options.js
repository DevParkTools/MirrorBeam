'use strict';
CTRL.wrap('tone',3);CTRL.wrap('noise',1);CTRL.music('music');
CTRL.seedAudio(!opt.bgm,!opt.snd);
if(CTRL.fresh&&(!opt.bgm||!opt.snd)){opt.bgm=opt.snd=true;persist();}
CTRL.ping=()=>{audioInit();tone(880,.2,'triangle',.2)};
CTRL.attach('pad','act');
DPSettings.setup({
theme:{bg:'#fffaf0',text:'#43210f',accent:'#ffc61a',accentText:'#43210f',line:'#43210f',off:'#d8c7b0'},
onOpen(){joyEnd();holding=false},
rows:[
...CTRL.sound(()=>opt.snd||opt.bgm,v=>{audioInit();opt.snd=opt.bgm=v;persist()}),
optFlag('screen','화면 흔들림',opt,'shake',persist),
optFlag('screen','번쩍임',opt,'flash',()=>{persist();if(!opt.flash){flash=0;$('veil').style.opacity=0}}),
optFlag('screen','빛 번짐',opt,'bloom',persist),
optFlag('screen','특수 효과',GX,'on',GX.save,'그림자, 구름, 속도감 효과입니다. 화면이 끊기면 꺼 주세요'),
optFlag('screen','색 구분 모양',opt,'blind',()=>{persist();if(L)loadData(L,bits)},'색 대신 모양으로도 구분합니다'),
...CTRL.rows({}),
optFlag('control','진동',opt,'vib',persist),
{tab:'control',type:'note',label:'조작 방법',hint:'거울을 누르면 돌아갑니다. 조이스틱으로 거울을 고르고 돌리기 버튼을 눌러도 됩니다. PC는 방향키와 Space, 되돌리기는 Z입니다.'},
optGo('이 계란 건너뛰기','✨100',()=>{show(null);skip()},()=>!!ud()&&mode==='camp'&&state==='play'&&ud().sh>=100),
optGo('자동 플레이','보기',startAuto),
optGo('촬영 모드','시작',()=>{if(state==='title'||state==='clear')startAuto();shootMode=0;cycleShoot()},null,{hint:'화면을 길게 누르면 1:1, 9:16, 해제 순서로 바뀝니다'}),
optGo('게시물 8장 저장','저장',makeShots)
]
});
