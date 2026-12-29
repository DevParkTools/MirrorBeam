'use strict';
const SCREENS=['title','slots','levels','settings','result','share','hub','chapters','achs','intro','chest','gift','shop','gems','missions'];
const BLOCK=['settings','levels','intro','hub','chest','gift','shop','gems','missions','share'];
function show(id){for(const s of SCREENS)$(s).classList.toggle('hide',s!==id);fitSoon();}
let fitId=0;
function fitSoon(){if(!fitId)fitId=requestAnimationFrame(fitScreens);}
function fitScreens(){
fitId=0;
for(const id of SCREENS){
const sc=$(id);if(sc.classList.contains('hide'))continue;
const box=sc.firstElementChild;box.style.zoom='';
const cs=getComputedStyle(sc),avail=sc.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-(id==='title'?innerHeight*.02:0);
let z=1;
for(let i=0;i<4;i++){const h=box.getBoundingClientRect().height;if(h<=avail+.5)break;z*=avail/h*.995;box.style.zoom=z;}
}
}
function hudVisible(){$('hud').classList.toggle('hide',!(state==='play'||state==='fail')||!!shootMode||reel);}
function setState(s){state=s;hudVisible();}
const RUSH=[[39,1],[99,2],[199,3]],rush={i:0,t:0,b:0,shown:-1,goal:0};
const rtimeEl=$('rtime'),rtimeB=rtimeEl.firstChild,rtimeS=rtimeEl.lastChild;
const sec=n=>(n/10).toFixed(1)+'초';
function rushTick(dt){
if(mode!=='rush'){if(rush.shown>=0){rush.shown=-1;rtimeEl.classList.add('hide');}return;}
const live=state==='play'&&!shootMode&&$('settings').classList.contains('hide');
if(live&&!solved)rush.t+=dt;
rtimeEl.classList.toggle('hide',!live);
const n=Math.floor(rush.t*10);
if(n!==rush.shown){rush.shown=n;rtimeB.textContent=sec(n);}
}
function rushLoad(i){
rush.i=i;
const idx=RUSH[i][0],lv=LEVELS[idx];
let b=lv.s,done=0,n=0;
for(let k=0;k<lv.m.length&&n<RUSH[i][1];k++){
const mk=lv.gm[k];if(done&mk)continue;
if(!tracer.trace(lv,b^mk)){b^=mk;done|=mk;n++;}
}
rush.b=b;setState('play');show(null);loadLevel(idx,b);movesLeft=99;handOn=i===0;placeHand();updateHud();layout();
rtimeS.textContent=(i+1)+'번째 계란 / 3'+(rush.goal?' · 목표 '+sec(rush.goal):'');
if(i===2)stamp('🍳 마지막 계란','#ffd84d');
}
function startRush(){
mode='rush';slot=-1;auto=false;reel=false;shootMode=0;streak=0;feverT=0;score=0;rush.t=0;rush.shown=-1;run.over=false;
clearFx();$('fever').classList.add('hide');rushLoad(0);
}
function resultMode(r){
$('bAgain').classList.toggle('hide',r);$('bMore').classList.toggle('hide',!r);$('bShare').textContent=r?'⚔️ 친구에게 도전':'📤 점수 공유';
}
function rushEnd(){
const n=Math.max(10,Math.floor(rush.t*10));
rush.t=n/10;
$('stars').textContent=sec(n);
$('rscore').textContent=n<=100?'🔥 강불 요리사':n<=180?'🍳 중불 요리사':n<=300?'🥚 약불 요리사':'🐢 햇빛에 말린 계란';
$('rreward').textContent=!rush.goal?'계란 3개 모두 부쳤어요!':n<rush.goal?'🏆 친구 기록을 '+sec(rush.goal-n)+' 앞섰어요':n===rush.goal?'🤝 친구와 똑같은 기록!':'👀 '+sec(n-rush.goal)+'만 더 줄이면 돼요';
resultMode(true);$('bChest').classList.add('hide');$('bNext').textContent='↻ 다시 도전';
setState('clear');show('result');fit();
}
function toTitle(){
$('rtime').classList.add('hide');auto=false;reel=false;shootMode=0;streak=0;feverT=0;mode='camp';run.over=false;setState('title');show('title');
loadLevel(199,LEVELS[199].s);layout();demoT=.4;
}
function openSlots(){
show('slots');
const list=$('slotList');list.textContent='';
for(let i=0;i<3;i++){
const d=store.slots[i],row=document.createElement('div');row.className='slot';
const b=document.createElement('button');
const a=document.createElement('span');a.textContent=(d?'▶ ':'＋ ')+(i+1);
const s=document.createElement('small');s.textContent=d?'🍳 '+d.stars.filter(x=>x).length+'/200  ★ '+sum(d.stars):'새로 시작';
b.append(a,s);b.onclick=()=>startSlot(i);row.append(b);
if(d){const x=document.createElement('button');x.textContent='🗑';x.onclick=()=>{if(x.dataset.sure){store.slots[i]=null;persist();openSlots();}else{x.dataset.sure=1;x.textContent='삭제?';}};row.append(x);}
list.append(row);
}
}
function clearFx(){for(const w of WAVES){w.t=1;w.m.visible=false;}for(const p of PILS){p.t=1;p.m.visible=false;}pl.fill(0);tmpO.scale.setScalar(0);tmpO.updateMatrix();for(let i=0;i<PN;i++)parts.setMatrixAt(i,tmpO.matrix);parts.instanceMatrix.needsUpdate=true;}
function startSlot(i){
slot=i;
const d=store.slots[i]||(store.slots[i]={});
d.sh=d.sh||0;d.xp=d.xp||0;d.clears=d.clears||0;d.chests=d.chests||0;d.chestP=d.chestP||0;d.opened=d.opened||0;d.gems=d.gems||[];d.sets=d.sets||[];d.own=d.own||{beam:[1],shape:[1],boom:[1],floor:[1]};d.eq=d.eq||{beam:0,shape:0,boom:0,floor:0};d.mis=d.mis||{date:0,list:[]};d.login=d.login||{date:0,streak:0};
d.cur=d.cur||0;d.best=d.best||[];d.stars=d.stars||[];d.got=d.got||[];
d.st=Object.assign({taps:0,fever:0,endless:0,time:0,days:0,last:0,best:0},d.st||{});
persist();streak=0;applySkin();if(!loginGift())openHub();
}
function openHub(){
const d=data();if(!d){toTitle();return;}
if(state!=='title')toTitle();
score=sum(d.best);
$('hubInfo').textContent='🍳 '+d.stars.filter(x=>x).length+'/200 · ★ '+sum(d.stars)+'/600';
$('mCont').textContent='▶ 레벨 '+(d.cur+1);
$('rEnd').textContent='최고 '+d.st.endless;$('rTime').textContent='최고 '+d.st.time;
$('rDay').textContent=d.st.last===today()?'✅ '+d.st.best+'터치 · '+d.st.days+'일':'🔥 '+d.st.days+'일';
hubMeta();show('hub');
}
function openChapters(){
const d=data(),g=$('chList');g.textContent='';
for(let c=0;c<10;c++){
const b=document.createElement('button'),sm=document.createElement('small'),open=chOpen(d,c);
let st=0;for(let k=0;k<20;k++)st+=d.stars[c*20+k]||0;
b.textContent=(open?CH[c][0]:'🔒')+' '+CH[c][1];sm.textContent=open?'★ '+st+'/60':'앞 챕터 10개';
b.append(sm);b.disabled=!open;b.onclick=()=>openGrid(c);g.append(b);
}
show('chapters');
}
function openGrid(c){
const d=data(),g=$('grid');g.textContent='';
$('chTitle').textContent=CH[c][0]+' '+CH[c][1];
for(let k=0;k<20;k++){const i=c*20+k,b=document.createElement('button'),sm=document.createElement('small');b.textContent=i+1;sm.textContent='★'.repeat(d.stars[i]||0)||'·';b.append(sm);b.disabled=!lvOpen(d,i);if(i===li&&state!=='title')b.className='pri';b.onclick=()=>{streak=0;play(i);};g.append(b);}
show('levels');
}
function openAch(){
const d=data(),g=$('achList');g.textContent='';
const e=earned(d);
for(let i=0;i<ACH.length;i++){const c=document.createElement('div'),ic=document.createElement('b');ic.textContent=ACH[i][0];c.append(ic,ACH[i][1]);if(!e[i])c.className='off';g.append(c);}
$('achHead').textContent='🏆 '+e.filter(x=>x).length+'/'+ACH.length;
show('achs');
}
function play(i){
clearFx();mode='camp';run.over=false;auto=false;setState('play');show(null);loadLevel(i);layout();
const d=data(),c=(i/20)|0;
if(d&&i%20===0&&!d.stars[i]){$('inIcon').textContent=CH[c][0];$('inName').textContent=CH[c][1];$('inPic').textContent=CH[c][2];$('inText').textContent=CH[c][3];show('intro');}
}
function openLevels(){if(mode==='rush'){toTitle();return;}if(!data())return;if(mode==='camp')openGrid((li/20)|0);else openHub();}
function closeLevels(){if(state==='title')openChapters();else show(state==='clear'?'result':null);}
let prevScreen=null;
function openSettings(){
$('bSkip').classList.toggle('hide',!(ud()&&mode==='camp'&&state==='play'));$('bSkip').disabled=!(ud()&&ud().sh>=100);
prevScreen=state==='title'?'title':state==='clear'?'result':null;
for(const b of document.querySelectorAll('.tg'))b.lastChild.textContent=opt[b.dataset.k]?'🟢':'⚫';
show('settings');
}
for(const b of document.querySelectorAll('.tg'))b.onclick=()=>{
const k=b.dataset.k;opt[k]=!opt[k];persist();b.lastChild.textContent=opt[k]?'🟢':'⚫';
if(k==='blind'&&L)loadData(L,bits);
if(!opt.flash){flash=0;$('veil').style.opacity=0;}
};
