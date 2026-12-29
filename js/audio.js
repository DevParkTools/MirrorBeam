'use strict';
let ac=null,master=null,noiseBuf=null,nextNote=0,step=0;
function audioInit(){
if(ac){if(ac.state==='suspended')ac.resume();return;}
const C=window.AudioContext||window.webkitAudioContext;
if(!C)return;
ac=new C();
const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);
master=ac.createGain();master.gain.value=.7;master.connect(comp);
noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
nextNote=ac.currentTime+.1;
}
function tone(f,dur,type,vol,to,at,m){
if(!ac||!(m?opt.bgm:opt.snd))return;
const t=at||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
o.type=type;o.frequency.setValueAtTime(f,t);
if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);
}
function noise(dur,vol,f0,f1,at){
if(!ac||!opt.snd)return;
const t=at||ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
s.buffer=noiseBuf;f.type='bandpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
s.connect(f);f.connect(g);g.connect(master);s.start(t,0,dur);
}
const CHORDS=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];
const ARP=[0,1,2,1,2,0,1,2];
function music(){
if(!ac||!opt.bgm||ac.state!=='running')return;
if(nextNote<ac.currentTime)nextNote=ac.currentTime+.05;
while(nextNote<ac.currentTime+.18){
const ch=CHORDS[(step>>4)&3],s=step&15,fv=feverT>0;
if(s===0){tone(ch[0]/2,2.4,'triangle',.11,0,nextNote,1);tone(ch[1],2.4,'sine',.035,0,nextNote,1);tone(ch[2],2.4,'sine',.035,0,nextNote,1);}
if((s&1)===0)tone(ch[ARP[(s>>1)&7]]*(fv?4:2),.22,'sine',fv?.07:.035,0,nextNote,1);
if(fv&&(s&3)===0)tone(140,.16,'sine',.3,45,nextNote,1);
if(fv&&(s&3)===2)noise(.06,.1,8000,6000,nextNote);
nextNote+=fv?.125:.163;step++;
}
}
const sfxTap=()=>{tone(520,.09,'square',.08,880);noise(.07,.14,2500,5000);};
const sfxLit=n=>{tone(660*Math.pow(1.122,n),.3,'sine',.16);tone(1320*Math.pow(1.122,n),.22,'triangle',.06);};
const sfxFail=()=>{tone(260,.35,'sawtooth',.14,70);noise(.25,.14,900,120);};
function sfxWin(){
if(!ac||!opt.snd)return;
const t=ac.currentTime;
for(let i=0;i<6;i++)tone(523.25*Math.pow(2,[0,4,7,12,16,19][i]/12),.5,'triangle',.11,0,t+i*.055);
tone(90,.7,'sine',.45,35,t);noise(.9,.2,400,7000,t);
}
