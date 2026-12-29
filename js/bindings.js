'use strict';
press('bRe',restart);press('bHint',hint);press('bSet',openSettings);press('bSet2',openSettings);press('bLv',openLevels);
press('bPlay',openSlots);press('bBack',()=>show('title'));
press('mCont',()=>play(data().cur));press('mCamp',openChapters);press('mEnd',()=>startRun('endless'));press('mTime',()=>startRun('time'));press('mDay',()=>startRun('daily'));press('mAch',openAch);press('mHome',()=>show('title'));
press('bChBack',openHub);press('bAchBack',openHub);press('bIntro',()=>show(null));press('bAuto',startAuto);press('bAuto2',startAuto);
press('bReel',startReel);press('bReel2',startReel);press('bHome',openHub);press('bCloseLv',closeLevels);
press('bCloseSet',()=>show(prevScreen));press('bShoot',()=>{if(state==='title'||state==='clear')startAuto();shootMode=0;cycleShoot();});
press('bNext',next);press('bAgain',restart);press('bShare',()=>{story=false;$('bLink').textContent='🔗 링크 복사';openShare();});press('bStory',()=>{story=!story;openShare();});press('bLink',copyLink);press('bRush',()=>{rush.goal=0;startRush();});press('bMore',()=>{toTitle();openSlots();});press('bCloseShare',()=>show('result'));

addEventListener('keydown',e=>{
audioInit();
const k=e.code;
if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
if(k==='KeyC'&&!e.repeat){cycleShoot();return;}
if(k==='KeyP'&&!e.repeat){if(auto)toTitle();else startAuto();return;}
if(k==='KeyV'&&!e.repeat){startReel();return;}
if(k==='Escape'){
if(shootMode||auto)toTitle();
else if(!$('settings').classList.contains('hide'))show(prevScreen);
else if(!$('levels').classList.contains('hide'))closeLevels();
else if(!$('intro').classList.contains('hide'))show(null);
else if(!$('chapters').classList.contains('hide')||!$('achs').classList.contains('hide'))openHub();
else if(!$('hub').classList.contains('hide'))show('title');
else if(['chest','gift','shop','gems','missions'].some(i=>!$(i).classList.contains('hide')))openHub();
else if(!$('share').classList.contains('hide'))show('result');
else if(!$('slots').classList.contains('hide'))show('title');
else if(state==='play')openSettings();
return;
}
if(!$('intro').classList.contains('hide')){if((k==='Enter'||k==='Space')&&!e.repeat)show(null);return;}
if(['settings','levels','hub','chapters','achs','chest','gift','shop','gems','missions'].some(i=>!$(i).classList.contains('hide'))){if(k==='Enter'&&!$('hub').classList.contains('hide')&&document.activeElement===document.body)play(data().cur);return;}
if(state==='title'){if((k==='Enter'||k==='Space')&&!e.repeat){if($('slots').classList.contains('hide'))openSlots();else startSlot(0);}return;}
if(state==='clear'){if((k==='Enter'||k==='Space')&&!e.repeat&&!$('result').classList.contains('hide'))next();if(k==='KeyR')restart();return;}
if(k==='ArrowLeft'||k==='KeyA')moveSel(-1,0);
else if(k==='ArrowRight'||k==='KeyD')moveSel(1,0);
else if(k==='ArrowUp'||k==='KeyW')moveSel(0,-1);
else if(k==='ArrowDown'||k==='KeyS')moveSel(0,1);
else if((k==='Space'||k==='Enter')&&!e.repeat)rotateSel();
else if(k==='KeyR')restart();
else if(k==='KeyH')hint();
else if(k==='KeyZ')undo();
});
