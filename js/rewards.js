'use strict';
const need=l=>60+l*30;
const lvOf=xp=>{let l=1;while(xp>=need(l)){xp-=need(l);l++;}return[l,xp/need(l)];};
const RANK=['자취 1일차','라면 전문가','반숙 연습생','완숙 장인','뚜껑 조련사','가스비 사냥꾼','햇빛 셰프','계란의 신'];
const rankOf=l=>RANK[Math.min(RANK.length-1,(l/5)|0)];
const MIS=[['clear','퍼즐 5개 클리어',5],['star','별 3개로 3번',3],['fever','피버 1번',1],['chest','상자 2개 열기',2],['endless','무한 모드 5클리어',5],['time','타임어택 5클리어',5],['daily','오늘의 퍼즐 완료',1],['nohint','힌트 없이 7클리어',7]];
function missions(d){
const t=today();
if(d.mis.date!==t){const rnd=seeded(t),a=[0];while(a.length<3){const k=(rnd()*MIS.length)|0;if(!a.includes(k))a.push(k);}d.mis={date:t,list:a.map(k=>({k,n:0,got:0}))};}
return d.mis.list;
}
function mission(type,n){
const d=ud();if(!d)return;
for(const m of missions(d)){
if(MIS[m.k][0]!==type||m.got)continue;
m.n=Math.min(MIS[m.k][2],m.n+n);
if(m.n>=MIS[m.k][2]){m.got=1;d.sh+=80;d.chests++;toast('📜 미션 완료 +80✨ 📦');}
}
}
function gain(sh,xp){
const d=ud();if(!d)return;
const a=lvOf(d.xp)[0];d.xp+=xp;const b=lvOf(d.xp)[0];
d.sh+=sh;
if(b>a){d.sh+=50;d.chests++;toast('⬆️ 레벨 '+b+' · '+rankOf(b)+' +50✨ 📦');showT=Math.max(showT,1.2);sfxWin();}
}
function reward(stars,fever){
const d=ud();if(!d)return;
let sh=10+stars*5,xp=20+stars*10;
if(feverT>0){sh*=2;}
if(isBoss()){sh+=60;xp+=60;d.chests++;}
d.clears++;d.chestP++;
if(d.clears===1||d.chestP>=3){d.chests++;d.chestP=0;}
gain(sh,xp);
mission('clear',1);if(stars===3)mission('star',1);if(fever)mission('fever',1);if(!hintUsed)mission('nohint',1);
if(mode==='endless')mission('endless',1);if(mode==='time')mission('time',1);
$('rreward').textContent='+'+sh+'✨  +'+xp+'XP  ·  📦 '+(d.chests?d.chests+'개':d.chestP+'/3');
flyShards(Math.ceil(sh/5));persist();
}
function metaHud(){
const d=data();
$('shardChip').classList.toggle('hide',!d||auto);
if(d)$('shard').textContent=d.sh;
$('bUndo').disabled=!histN;
$('bChest').classList.toggle('hide',!d||!d.chests);
if(d)$('bChest').textContent='📦 상자 열기 ('+d.chests+')';
}
const GEMN=['반숙','완숙','간장','김치','치즈','명란','대파','베이컨','카레','트러플'],GEMS=['프라이','계란말이','대왕란'];
const GEMC=['#ff8fb0','#ff9d4d','#3f7bff','#3ddc84','#ff4d6d','#dfe6ff','#b48cff','#4dffe1','#ff5a2a','#9fe8ff'];
const gemName=i=>GEMN[i%10]+' '+GEMS[(i/10)|0];
function gemEl(i,have){const c=document.createElement('div'),g=document.createElement('i');g.className='gem g'+((i/10)|0);g.style.background=have?'linear-gradient(135deg,#fff,'+GEMC[i%10]+' 45%,#14102c)':'#2a2f4d';if(have&&i>=20)g.style.filter='drop-shadow(0 0 8px '+GEMC[i%10]+')';c.append(g,have?gemName(i):'???');if(!have)c.className='off';return c;}
let chestBusy=false,chestFrom='hub';
function openChestUI(from){
const d=data();if(!d||!d.chests)return;
chestFrom=from;chestBusy=false;
$('chestBox').textContent='📦';$('chestBox').className='shake';$('chestText').textContent='눌러서 열기';$('chestNext').classList.add('hide');$('chestGem').textContent='';
show('chest');
}
function openChest(){
const d=data();if(chestBusy||!d||!d.chests)return;
chestBusy=true;d.chests--;d.opened++;
const r=Math.random(),tier=d.opened<=3?(d.opened===3?2:1):r<.7?0:r<.95?1:2;
let pool2=[];for(let i=tier*10;i<tier*10+10;i++)if(!d.gems[i])pool2.push(i);
const fresh=pool2.length>0,i=fresh?pool2[(Math.random()*pool2.length)|0]:tier*10+((Math.random()*10)|0);
d.gems[i]=(d.gems[i]||0)+1;
const sh=(fresh?20:60)+tier*30;d.sh+=sh;
let extra='';
if(d.opened===1&&!d.own.beam[1]){d.own.beam[1]=1;d.eq.beam=1;extra=' · 🌞 번개 햇살 획득!';applySkin();}
let set=0;for(let k=tier*10;k<tier*10+10;k++)if(d.gems[k])set++;
if(set===10&&!d.sets[tier]){d.sets[tier]=1;d.sh+=500;extra+=' · 세트 완성 +500✨';}
persist();sfxWin();buzz([20,30,20,30,120]);
for(let k=0;k<3;k++){tmpC.set(GEMC[i%10]);burst(rand(-1,1),rand(-1,1),COL[1+((Math.random()*7)|0)],40,3);wave(0,0,COL[[5,6,3][tier]],3+k*1.5);}
showT=Math.max(showT,tier*.7);rayK=.8;if(opt.flash)flash=.3+tier*.15;
$('chestBox').className='open';$('chestBox').textContent='';
$('chestBox').append(gemEl(i,true));
$('chestGem').textContent=['일반','★ 희귀','★★ 전설'][tier]+(fresh?' · NEW!':'');
$('chestText').textContent='+'+sh+'✨'+extra;
$('chestNext').textContent=d.chests?'📦 다음 ('+d.chests+')':'✓';$('chestNext').classList.remove('hide');
mission('chest',1);checkAch();metaHud();
}
function closeChest(){
const d=data();
if(d&&d.chests){openChestUI(chestFrom);return;}
if(chestFrom==='result'){show('result');metaHud();}else openHub();
}
let shopTab=0;
function openShop(){
const d=data();if(!d)return;
const tabs=$('tabs'),g=$('shopList');tabs.textContent='';g.textContent='';
SHOP.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c[1];if(i===shopTab)b.className='pri';b.onclick=()=>{shopTab=i;openShop();};tabs.append(b);});
const[key,,names]=SHOP[shopTab];
names.forEach((n,i)=>{
const b=document.createElement('button'),sm=document.createElement('small'),own=i===0||d.own[key][i];
b.textContent=n;sm.textContent=d.eq[key]===i?'✅ 사용 중':own?'선택':'✨ '+PRICE[i];b.append(sm);
if(d.eq[key]===i)b.className='pri';
b.disabled=!own&&d.sh<PRICE[i];
b.onclick=()=>{if(!own){d.sh-=PRICE[i];d.own[key][i]=1;sfxWin();}d.eq[key]=i;persist();applySkin();preview();openShop();};
g.append(b);
});
$('shopHead').textContent='🛍️ ✨ '+d.sh;
show('shop');
}
function preview(){const x=rand(-1,1),z=rand(-1,1),c=COL[1+((Math.random()*7)|0)];boom(x,z,c,50,2.6);wave(x,z,c,2.5);pulse=1;}
function openGems(){
const d=data();if(!d)return;
const g=$('gemList');g.textContent='';let n=0;
for(let i=0;i<30;i++){if(d.gems[i])n++;g.append(gemEl(i,!!d.gems[i]));}
$('gemHead').textContent='💎 '+n+'/30';show('gems');
}
function openMissions(){
const d=data();if(!d)return;
const g=$('misList');g.textContent='';
for(const m of missions(d)){const c=document.createElement('div'),bar=document.createElement('i'),t=document.createElement('span');c.className='mis';bar.style.width=m.n/MIS[m.k][2]*100+'%';t.textContent=(m.got?'✅ ':'')+MIS[m.k][1]+'  '+m.n+'/'+MIS[m.k][2]+'  ·  80✨ 📦';c.append(bar,t);g.append(c);}
persist();show('missions');
}
const GIFT=[30,40,50,60,80,100,200];
function loginGift(){
const d=data();if(!d)return false;
const t=today();if(d.login.date===t)return false;
const y=new Date();y.setDate(y.getDate()-1);
const yk=y.getFullYear()*10000+(y.getMonth()+1)*100+y.getDate();
d.login.streak=d.login.date===yk?d.login.streak+1:1;d.login.date=t;
const k=(d.login.streak-1)%7;d.sh+=GIFT[k];if(k===6)d.chests+=2;else if(k===0)d.chests++;
const g=$('giftDays');g.textContent='';
for(let i=0;i<7;i++){const c=document.createElement('div');c.textContent=(i<k?'✅':i===k?'🎁':i===6?'👑':'✨')+' '+(i+1);if(i===k)c.className='now';g.append(c);}
$('giftText').textContent='+'+GIFT[k]+'✨'+(k===6?' 📦📦':k===0?' 📦':'');
persist();show('gift');sfxWin();preview();return true;
}
function hubMeta(){
const d=data();if(!d)return;
const[l,p]=lvOf(d.xp);
$('rankName').textContent='Lv.'+l+' '+rankOf(l);$('xpBar').style.width=p*100+'%';
$('mChest').textContent='📦 '+d.chests;$('mChest').disabled=!d.chests;
$('mMis').textContent='📜 '+missions(d).filter(m=>m.got).length+'/3';
}
