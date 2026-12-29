'use strict';
const cardEl=$('card'),cardImg=$('cardImg');
const inApp=/Instagram|FBAN|FBAV|KAKAOTALK|Line\//i.test(navigator.userAgent);
let cardBlob=null,story=false;
const shareUrl=()=>location.origin+location.pathname+(mode==='camp'?'?l='+(li+1):mode==='rush'?'?t='+Math.round(rush.t*10):'');
function openShare(){
renderFrame();
cardEl.height=story?1920:1350;
const g=cardEl.getContext('2d');
g.fillStyle='#d9480f';g.fillRect(0,0,1080,cardEl.height);
if(story)g.translate(0,285);
const sw=canvas.width,sh=canvas.height;
const side=Math.min(sw,sh);
camera.updateMatrixWorld();
tmpV.set(0,.3,0).project(camera);
const px=(tmpV.x+1)/2*sw,py=(1-tmpV.y)/2*sh;
const ox=Math.max(0,Math.min(sw-side,px-side/2)),oy=Math.max(0,Math.min(sh-side,py-side/2));
g.drawImage(canvas,ox,oy,side,side,90,150,900,900);
g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#7a2404';g.shadowBlur=30;
const F='Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
if(story){g.font='900 72px '+F;g.fillText('오늘 가스비 0원',540,-90);g.fillText(mode==='rush'?'⚔️ 내 기록 깨 봐':'⚔️ 너도 도전해 봐',540,1500);}
g.font='900 82px '+F;g.fillText('가스비 0원 계란프라이',540,112);
g.font='900 92px '+F;g.fillStyle='#ffd84d';g.fillText($('stars').textContent,540,1138);
g.fillStyle='#fff';g.font='800 56px '+F;g.fillText(mode==='rush'?'계란 3개 타임어택':mode==='camp'?'LEVEL '+(li+1)+'  ·  '+$('rscore').textContent+'점':(mode==='endless'?'무한 모드  ·  ':mode==='time'?'타임어택  ·  ':'오늘의 퍼즐  ·  ')+$('rscore').textContent,540,1222);
g.font='700 40px '+F;g.fillStyle='#ffe9b0';g.fillText('냄비 뚜껑과 햇빛만 썼습니다',540,1296);
g.shadowBlur=0;
cardBlob=null;cardEl.toBlob(b=>{cardBlob=b;},'image/png');
if(inApp)cardImg.src=cardEl.toDataURL('image/png');
cardEl.classList.toggle('hide',inApp);cardImg.classList.toggle('hide',!inApp);$('saveTip').classList.toggle('hide',!inApp);$('bSave').classList.toggle('hide',inApp);
$('bStory').textContent=story?'🖼️ 피드용':'📱 스토리용';
show('share');
}
async function copyLink(){
const url=shareUrl();
try{await navigator.clipboard.writeText(url);$('bLink').textContent='✅ 복사됨';}
catch(e){prompt('링크를 복사해 주세요',url);}
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
async function shareFiles(files,text){
if(navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files,text});return true;}catch(e){if(e.name==='AbortError')return true;}}
return false;
}
press('bSave',()=>{if(cardBlob)download(cardBlob,'mirrorbeam_score.png');});
press('bSend',async()=>{
if(!cardBlob)return;
const f=new File([cardBlob],'mirrorbeam_score.png',{type:'image/png'});
if(!await shareFiles([f],(mode==='rush'?'가스비 0원 계란프라이 3개 '+sec(Math.round(rush.t*10))+' ':'가스비 0원 계란프라이 ')+shareUrl()))download(cardBlob,f.name);
});
const SHOTS=[[199,1,0,9],[79,1,.22,55],[99,1,-.18,30],[159,1,-.25,14],[59,1,.16,70],[139,0,0,40],[39,1,-.1,24],[179,1,.3,45]];
let shooting=false;
async function makeShots(){
if(shooting)return;
shooting=true;
const keep={mode,L,state,li,bits,used,movesLeft,auto,q:quality,flash:opt.flash,shake:opt.shake,score,streak};
opt.flash=false;opt.shake=false;quality=0;
const blobs=[];
shootMode=1;layout();
for(let s=0;s<SHOTS.length;s++){
const [idx,full,yaw,frames]=SHOTS[s];
clearFx();
camYaw=yaw;state='play';feverT=0;
mode='camp';loadLevel(idx,full?LEVELS[idx].s:LEVELS[idx].s^LEVELS[idx].gm[0]);
skipIntro();handOn=false;hintRing.visible=false;cursor.visible=false;pulse=0;flash=0;zoom=0;zoomV=0;placeHand();
if(full)for(let i=0;i<L.g.length;i++){
const t=TARGETS[i];burst(t.x,t.z,COL[t.need],40,2.2);wave(t.x,t.z,COL[t.need],2);
const p=PILS[i];p.t=0;p.m.position.set(t.x,0,t.z);p.u.uC.value.copy(COL[t.need]);p.m.visible=s%2===0;
}
for(let f=0;f<frames;f++){update(1/60,1/60);if(f>frames-10)renderFrame();}
renderFrame();
blobs.push(await new Promise(r=>canvas.toBlob(r,'image/png')));
}
camYaw=0;shootMode=0;quality=keep.q;opt.flash=keep.flash;opt.shake=keep.shake;
if(keep.state==='title')toTitle();
else{mode=keep.mode;state=keep.state;li=keep.li;loadData(keep.L,keep.bits);used=keep.used;movesLeft=keep.movesLeft;score=keep.score;streak=keep.streak;solved=keep.state==='clear';updateHud();hudVisible();layout();}
const files=blobs.map((b,i)=>new File([b],'mirrorbeam_'+(i+1)+'.png',{type:'image/png'}));
if(!(isTouch()&&await shareFiles(files,'')))for(const f of files){download(f,f.name);await new Promise(r=>setTimeout(r,350));}
shooting=false;
}
press('bShots',makeShots);
