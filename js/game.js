'use strict';
function placeHand(){
const el=$('hand');
if(!handOn||state!=='play'||shootMode||reel){el.classList.add('hide');return;}
const m=MIRRORS[sel];tmpV.set(m.g.position.x,.4,m.g.position.z).project(camera);
el.style.transform='translate('+(view.l+(tmpV.x+1)/2*view.w)+'px,'+(view.t+(1-tmpV.y)/2*view.h)+'px)';
el.classList.remove('hide');
}
function wrongMirror(){
for(let i=0;i<L.m.length;i++)if(((bits^L.s)>>i)&1)return i;
return -1;
}
function updateHud(){
$('moves').classList.toggle('hide',mode==='rush');$('lv').textContent=mode==='rush'?'⚡ '+(rush.i+1)+'/3':mode==='vs'?'🍳 '+Math.min(5,run.n+1)+'/5':mode==='endless'?'♾️ '+(run.n+1)+'  '+'❤️'.repeat(Math.max(0,run.hearts)):mode==='time'?'⏱️ '+Math.ceil(run.time)+'  💎 '+run.n:mode==='daily'?'📅 '+(Math.min(run.j,2)+1)+'/3':'🔆 '+(li+1)+'/200';$('mv').textContent=movesLeft;$('sc').textContent=score;
$('moves').classList.toggle('low',movesLeft<=1);
metaHud();
}
function refresh(silent){
const win=tracer.trace(L,bits);
const seg=tracer.seg,got=tracer.got;
let n=0;
lightData.fill(0);
for(let c=0;c<L.w*L.h;c++){
const x=c%L.w,y=(c/L.w)|0;
let all=0;
for(let d=0;d<4;d++){
const m=seg[c*4+d];if(!m)continue;
all|=m;
tmpO.position.set(cx(x)+DX[d]*.25,.4,cz(y)+DY[d]*.25);tmpO.rotation.set(0,-d*Math.PI/2,0);tmpO.scale.set(.5,.62,.62);tmpO.updateMatrix();
beams.setMatrixAt(n,tmpO.matrix);beams.setColorAt(n,COL[m]);aDist.array[n]=tracer.dist[c*4+d];segX[n]=cx(x);segZ[n]=cz(y);segD[n]=d;segC[n]=m;n++;
}
if(all){const k=(y*16+x)*4,col=COL[all];lightData[k]=col.r*150;lightData[k+1]=col.g*150;lightData[k+2]=col.b*150;lightData[k+3]=255;}
}
beams.count=n;aDist.needsUpdate=true;beams.instanceMatrix.needsUpdate=true;beams.instanceColor.needsUpdate=true;lightTex.needsUpdate=true;
let lit=0;lampN=0;
for(let i=0;i<L.g.length;i++){
const t=TARGETS[i],q=L.g[i],have=got[q[1]*L.w+q[0]],on=have===q[2];
if(on){
lit++;
if(!t.on&&!silent){t.pop=1;burst(t.x,t.z,COL[q[2]],26,1.6);wave(t.x,t.z,COL[q[2]],1.3);sfxLit(lit);}
if(lampN<4){const p=lamps[lampN++];p.position.set(t.x,.9,t.z);p.color.copy(COL[q[2]]);p.intensity=3;}
}
t.on=on;
t.gem.geometry=on?FRIED:EGG;t.gem.material.color.setHex(0xffffff);if(have&&!on)t.gem.material.color.lerp(COL[have],.55);
t.wire.material.color.copy(COL[q[2]]);
}
for(let i=0;i<L.e.length&&lampN<4;i++){const q=L.e[i],p=lamps[lampN++];p.position.set(cx(q[0]),.9,cz(q[1]));p.color.copy(COL[q[3]]);p.intensity=1.6;}
while(lampN<4)lamps[lampN++].intensity=0;
for(let i=0;i<L.m.length;i++){
const m=MIRRORS[i],c=L.m[i][1]*L.w+L.m[i][0];
let all=0;for(let d=0;d<4;d++)all|=seg[c*4+d];
m.strip.material.color.copy(all?COL[all]:COL[0]);m.rim.material.color.copy(all?COL[all]:COL[0]);if(m.tag.visible)m.rim.material.color.copy(m.tag.material.color);
}
litCount=lit;
for(let i=0;i<L.z.length;i++){const q=L.z[i],o=SENS[i],on=!!got[q[1]*L.w+q[0]];o.m.color.setHex(on?0xff2040:0xffffff);if(on&&!o.on&&!silent){burst(o.g.position.x,o.g.position.z,COL[1],30,1.2);wave(o.g.position.x,o.g.position.z,COL[1],1.2);tone(160,.3,'sawtooth',.14,90);}o.on=on;}
for(let i=0;i<L.f.length;i++){const q=L.f[i],c=q[1]*L.w+q[0];let all=0;for(let d=0;d<4;d++)all|=seg[c*4+d];FIXED[i].t.material.color.copy(all?COL[all]:COL[0]);}
return win;
}
const angleOf=b=>b?-Math.PI/4:Math.PI/4;
function clearTrail(){if(!trA)return;renderer.setRenderTarget(trA);renderer.clear();renderer.setRenderTarget(trB);renderer.clear();renderer.setRenderTarget(null);}
function place(o,q,y){o.g.visible=!!q;if(q)o.g.position.set(cx(q[0]),y||0,cz(q[1]));return!!q;}
function loadData(Ld,startBits){
if(dropT<=1.4){for(const g of DROP)g.position.y=g.userData.y;}
clearTrail();
L=Ld;bits=startBits===undefined?L.i:startBits;
used=0;movesLeft=L.p+L.x;levelTime=0;solved=false;hintUsed=false;failT=0;clearT=0;slowT=0;hitStop=0;
floorU.uB.value.set(L.w,L.h);
const th=THEME[mode==='camp'?(li/20)|0:mode==='time'?7:mode==='daily'?1:(run.n/3|0)%10];
floorU.uC.value.setRGB(th[0],th[1],th[2]);floorU.uG.value.setRGB(th[3],th[4],th[5]);
for(let k=0;k<MIRRORS.length;k++){
const m=MIRRORS[k],q=L.m[k];m.g.visible=!!q;m.tag.visible=false;m.rim.scale.setScalar(1);if(!q)continue;
m.g.position.set(cx(q[0]),0,cz(q[1]));m.panel.material=q[2]?mSplit:mFull;
m.ang=m.to=angleOf((bits>>k)&1);m.va=0;m.sq=0;m.vs=4;m.head.rotation.y=m.ang;
}
linkPos.fill(0);
for(let k=0;k<L.k.length;k++){
for(let j=0;j<2;j++){const m=MIRRORS[L.k[k][j]];m.tag.visible=true;m.tag.material.color.setHex(LINKC[k]);m.rim.scale.setScalar(1.18);linkPos.set([m.g.position.x,.13,m.g.position.z],k*6+j*3);tmpC.setHex(LINKC[k]);linkCol.set([tmpC.r,tmpC.g,tmpC.b],k*6+j*3);}
}
linkGeo.attributes.position.needsUpdate=true;linkGeo.attributes.color.needsUpdate=true;
for(let k=0;k<WALLS.length;k++){const q=L.b[k];WALLS[k].visible=!!q;if(q)WALLS[k].position.set(cx(q[0]),.3,cz(q[1]));}
for(let k=0;k<FIXED.length;k++){const q=L.f[k];if(place(FIXED[k],q))FIXED[k].h.rotation.y=angleOf(q[2]);}
for(let k=0;k<FILTS.length;k++){const q=L.c[k];if(place(FILTS[k],q)){FILTS[k].c.material.color.copy(COL[q[2]]);FILTS[k].l.material.color.copy(COL[q[2]]);}}
for(let k=0;k<PORTS.length;k++){const a=L.q[k>>1],q=a&&(k&1?[a[2],a[3]]:[a[0],a[1]]);if(place(PORTS[k],q))PORTS[k].m.color.setHex(k<2?0xb45cff:0xff9a2e);}
for(let k=0;k<PRIS.length;k++)place(PRIS[k],L.r[k]);
for(let k=0;k<SENS.length;k++){SENS[k].on=false;place(SENS[k],L.z[k]);}
for(let k=0;k<EMIT.length;k++){const q=L.e[k],e=EMIT[k];e.g.visible=!!q;if(!q)continue;e.g.position.set(cx(q[0]),0,cz(q[1]));e.g.rotation.y=-q[2]*Math.PI/2;e.mat.color.copy(COL[q[3]]);}
for(let k=0;k<TARGETS.length;k++){
const t=TARGETS[k],q=L.g[k];t.g.visible=!!q;t.on=false;t.pop=0;if(!q)continue;
t.x=cx(q[0]);t.z=cz(q[1]);t.need=q[2];t.g.position.set(t.x,0,t.z);t.ring.material.color.copy(COL[q[2]]);
const mixed=(q[2]&(q[2]-1))!==0||opt.blind;for(let j=0;j<3;j++){t.pips[j].visible=mixed&&!!(q[2]&(1<<j));t.pips[j].geometry=opt.blind?BLIND[j]:pipGeo;}
}
sel=Math.max(0,wrongMirror());
handOn=state==='play'&&mode==='camp'&&li<2&&!auto;
refresh(true);histN=0;combo=0;comboLit=litCount;arcT=0;showT=0;applySkin();updateHud();fit();collectDrop();
if(state==='play'){intro();if(isBoss()){stamp('🍳 대왕 프라이팬','#ffd84d');tone(70,.8,'sawtooth',.2,40);}}else{reveal=99;dropT=9;for(const g of DROP)g.position.y=g.userData.y;}
}
LEVELS.forEach(prep);
function loadLevel(i,startBits){li=i;loadData(LEVELS[i],startBits);}
const genTr=makeTracer();
function loadRun(){
let ch,k,seed;
if(mode==='vs')[ch,k,seed]=versusLoad();
else if(mode==='endless'){ch=run.n<3?0:[1,2,3,4,5,6,7,8][(run.n-3)%8];k=Math.min(18,1+(run.n>>1));seed=run.seed+run.n*7919;}
else if(mode==='time'){ch=[0,1,2,7,5,4][run.n%6];k=Math.min(10,run.n>>1);seed=run.seed+run.n*104729;}
else{const t=today();ch=run.j===2?9:(t+run.j*3)%9;k=[4,10,17][run.j];seed=t*10+run.j;}
state='play';show(null);hudVisible();loadData(puzzle(ch,k,seed,genTr,10));
}
function startRun(m){
mode=m;auto=false;reel=false;streak=0;feverT=0;clearFx();
run={n:0,hearts:3,time:90,taps:0,j:0,over:false,seed:(Math.random()*1e8)|0};lastSec=-1;score=0;
loadRun();layout();
}
function endRun(){
const d=data();run.over=true;
let icon,text;
if(mode==='endless'){d.st.endless=Math.max(d.st.endless,run.n);icon='♾️';text=run.n+' 클리어';}
else if(mode==='time'){d.st.time=Math.max(d.st.time,run.n);icon='⏱️';text=run.n+' 클리어';}
else{
const t=today(),y=new Date();y.setDate(y.getDate()-1);const yk=y.getFullYear()*10000+(y.getMonth()+1)*100+y.getDate();
if(d.st.last!==t){d.st.days=d.st.last===yk?d.st.days+1:1;d.st.last=t;d.st.best=run.taps;}else d.st.best=Math.min(d.st.best,run.taps);
icon='📅';text='3문제 · '+run.taps+'터치';
mission('daily',1);
}
$('rreward').textContent='';resultMode(false);
persist();checkAch();metaHud();
$('stars').textContent=icon;$('rscore').textContent=text;$('bNext').textContent='↻ 다시 도전';
setState('clear');show('result');fit();
}
function tap(i){
if(MP.hold||solved||failT>0||!L.m[i]||run.over)return;
const mk=L.gm[i];bits^=mk;used++;
for(let j=0;j<L.m.length;j++)if(mk>>j&1){MIRRORS[j].to-=Math.PI/2;MIRRORS[j].vs=-9;}
const m=MIRRORS[i];
if(!auto&&data())data().st.taps++;
if(!auto&&histN<HMAX)hist[histN++]=i;
sel=i;sfxTap();
burst(m.g.position.x,m.g.position.z,m.strip.material.color,8,.7);
wave(m.g.position.x,m.g.position.z,COL[6],.7);
if(opt.shake)shakeA=Math.max(shakeA,.06);
hitStop=.035;pulse=.5;
if(!auto)movesLeft--;
const win=refresh(false);
hintRing.visible=false;
onTapFx(litCount);
if(handOn){sel=Math.max(0,wrongMirror());placeHand();sel=i;handOn=!win;if(!win){const w=wrongMirror();if(w>=0){sel=w;placeHand();}}}
updateHud();
if(win)onSolve();
else if(!auto&&movesLeft<=0){failT=.65;streak=0;sfxFail();if(opt.shake)shakeA=.35;$('veil').style.opacity=opt.flash?.35:.2;}
}
function onSolve(){
solved=true;handOn=false;placeHand();cursor.visible=false;
streak++;
const fever=streak>=3&&feverT<=0;
if(fever){feverT=7;feverShowT=1.3;if(reel||!shootMode)$('fever').classList.remove('hide');}
const stars=used<=L.p?3:used<=L.p+2?2:1;
let pts=1000+Math.max(0,movesLeft)*150+Math.max(0,30-Math.floor(levelTime))*20-(hintUsed?300:0);
if(feverT>0)pts*=2;
const d=data();
if(d&&!auto){
if(fever)d.st.fever++;
if(mode==='camp'){
d.best[li]=Math.max(d.best[li]||0,pts);d.stars[li]=Math.max(d.stars[li]||0,stars);d.cur=Math.min(199,li+1);
score=sum(d.best);
}else{
score+=pts;run.n++;
if(mode==='time')run.time+=6;
if(mode==='daily'){run.j++;run.taps+=used;}
if(mode==='endless')d.st.endless=Math.max(d.st.endless,run.n);
}
persist();reward(stars,fever);checkAch();
}else{if(auto)score+=pts;if(MP.on)run.n++;$('rreward').textContent='';}
solveFx(stars,fever);
updateHud();
hitStop=.09;slowT=.9;zoomV=fever?5:3.2;pulse=1;
if(opt.shake)shakeA=fever?.45:.28;
if(opt.flash)flash=fever?.55:.35;
sfxWin();
const big=feverT>0?1.6:1;
for(let i=0;i<L.g.length;i++){
const t=TARGETS[i],c=COL[t.need];t.pop=1;
burst(t.x,t.z,c,Math.floor(55*big),2.6*big);wave(t.x,t.z,c,2.6*big);
const p=PILS[i];p.t=0;p.m.position.set(t.x,0,t.z);p.u.uC.value.copy(c);p.m.visible=true;
}
wave(0,0,COL[7],7);
if(mode==='camp'){resultMode(false);resultStars(stars);
$('rscore').textContent=pts.toLocaleString();
$('bNext').textContent=li<199?'▶':'🏆 처음부터';}
if(auto)autoWait=1.5;else clearT=mode==='camp'?1.25:1;
}
