'use strict';
let state='title',L=LEVELS[199],li=199,bits=0,movesLeft=0,used=0,levelTime=0,slot=-1,streak=0,hintUsed=false,sel=0,score=0;
let shootMode=0,auto=false,reel=false,autoIdx=0,autoWait=0,demoT=.6,feverT=0,feverShowT=0;
let mode='camp',run={n:0,hearts:3,time:90,taps:0,j:0,over:false},lastSec=-1,toastT=0;
const CH=[['🍳','뚜껑 돌리기','🌞 ➜ 🥘 ➜ 🥚','냄비 뚜껑을 눌러 햇빛을 계란까지 보내세요'],['🌶️','양념 햇살','🔴 + 🟢 = 🟡','두 햇살이 만나는 곳은 색이 섞여요'],['🫕','유리 뚜껑','🌞 ➜ 🫕 ➜ ⬆️➡️','유리 뚜껑은 햇살을 둘로 나눠요'],['🍮','젤리 필터','⚪ ➜ 🟩 ➜ 🟢','젤리는 자기 색 햇살만 통과시켜요'],['🍩','도넛 구멍','➜ 🍩 ⋯ 🍩 ➜','같은 색 도넛 구멍끼리 이어져 있어요'],['🥇','눌어붙은 뚜껑','🟨 ✋🚫','금색 뚜껑은 눌어붙어서 돌아가지 않아요'],['🔗','세트 뚜껑','👆 ➜ 🥘🔗🥘','같은 표시의 뚜껑은 함께 돌아요'],['🍙','삼각김밥','⚪ ➜ 🍙 ➜ 🔴🟢🔵','삼각김밥이 흰 햇살을 세 색으로 나눠요'],['🍨','아이스크림','🌞 ➜ 🍨 ❌','아이스크림에 햇살이 닿으면 녹아요'],['👑','명절 주방','🥘🍩🍮🍙🍨','모든 재료가 한꺼번에 나와요']];
const THEME=[[.05,.3,.34,.09,.42,.44],[.4,.13,.1,.52,.24,.16],[.08,.24,.42,.14,.36,.54],[.14,.32,.16,.24,.44,.22],[.42,.16,.28,.54,.28,.38],[.42,.28,.07,.54,.4,.14],[.3,.16,.4,.42,.26,.5],[.16,.18,.2,.32,.34,.36],[.1,.3,.42,.44,.2,.24],[.36,.07,.08,.5,.36,.12]];
const sum=a=>a.reduce((x,y)=>x+(y||0),0);
const data=()=>slot>=0?store.slots[slot]:null;
const chCount=(d,c)=>{let n=0;for(let k=0;k<20;k++)if(d.stars[c*20+k])n++;return n;};
const chOpen=(d,c)=>c===0||chCount(d,c-1)>=10||chCount(d,c)>0;
const lvOpen=(d,i)=>chOpen(d,(i/20)|0)&&(i%20===0||!!d.stars[i-1]||!!d.stars[i]);
const today=()=>{const t=new Date();return t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate();};
const ACH=[];
for(const [n,i] of[[1,'🌱'],[10,'🌿'],[25,'🌳'],[50,'🏅'],[100,'🥇'],[150,'💠'],[200,'👑']])ACH.push([i,n+'레벨',(d,c)=>c>=n]);
for(const [n,i] of[[30,'⭐'],[100,'🌟'],[300,'✨'],[600,'🌌']])ACH.push([i,'별 '+n,d=>sum(d.stars)>=n]);
for(let c=0;c<10;c++)ACH.push([CH[c][0],CH[c][1]+' 완주',d=>chCount(d,c)>=20]);
for(const [n,i] of[[10,'🎯'],[50,'🏹']])ACH.push([i,'완벽 '+n,d=>d.stars.filter(x=>x===3).length>=n]);
for(const [n,i] of[[1,'🔥'],[10,'🌋']])ACH.push([i,'피버 '+n,d=>d.st.fever>=n]);
for(const [n,i] of[[5,'🚶'],[15,'🏃'],[30,'🚀']])ACH.push([i,'무한 '+n,d=>d.st.endless>=n]);
for(const [n,i] of[[5,'⏳'],[10,'⚡'],[18,'☄️']])ACH.push([i,'타임 '+n,d=>d.st.time>=n]);
for(const [n,i] of[[1,'📅'],[3,'📆'],[7,'🗓️']])ACH.push([i,'연속 '+n+'일',d=>d.st.days>=n]);
for(const [n,i] of[[100,'👆'],[1000,'🖐️']])ACH.push([i,'터치 '+n,d=>d.st.taps>=n]);
const earned=d=>{const c=d.stars.filter(x=>x).length;return ACH.map(a=>a[2](d,c));};
function toast(t){$('toast').textContent=t;if(!shootMode&&!reel){$('toast').classList.remove('hide');toastT=2.4;}}
function checkAch(){
const d=data();if(!d||auto)return;
const e=earned(d);let first=-1;
for(let i=0;i<e.length;i++)if(e[i]&&!d.got[i]){d.got[i]=1;if(first<0)first=i;}
if(first>=0){toast('🏆 '+ACH[first][0]+' '+ACH[first][1]);persist();}
}
let shakeA=0,hitStop=0,slowT=0,zoom=0,zoomV=0,flash=0,pulse=0,failT=0,clearT=0,solved=false,litCount=0,lampN=0,time=0,fireT=0,handOn=false;
const AUTO_SEQ=[199,39,59,159,79,139,99,179,119,19];
