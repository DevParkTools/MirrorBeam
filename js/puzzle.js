'use strict';
const SL=[3,2,1,0],BS=[1,0,3,2],DX=[1,0,-1,0],DY=[0,1,0,-1];
function makeTracer(){
const seg=new Uint8Array(400),got=new Uint8Array(100),seen=new Uint8Array(400),stack=new Int32Array(4000),sd=new Int16Array(4000),dist=new Uint8Array(400);
function trace(L,bits){
const W=L.w,H=L.h;seg.fill(0);got.fill(0);seen.fill(0);dist.fill(255);
let n=0;
for(let e=0;e<L.e.length;e++){const q=L.e[e];sd[n]=0;stack[n++]=((q[1]*W+q[0])<<5)|(q[2]<<3)|q[3];}
while(n){
const v=stack[--n],k0=sd[n],c=v>>5,d=(v>>3)&3,col=v&7;
if((seen[c*4+d]&col)===col)continue;
seen[c*4+d]|=col;seg[c*4+d]|=col;if(k0<dist[c*4+d])dist[c*4+d]=k0;
const x=c%W+DX[d],y=((c/W)|0)+DY[d];
if(x<0||y<0||x>=W||y>=H)continue;
const nc=y*W+x,t=L.t[nc];
if(t===1||t===4)continue;
seg[nc*4+((d+2)&3)]|=col;got[nc]|=col;if(k0+1<dist[nc*4+((d+2)&3)])dist[nc*4+((d+2)&3)]=Math.min(254,k0+1);
const n0=n;
const at=nc<<5;
if(t===2||t===3){
stack[n++]=at|((((bits>>L.v[nc])&1)?BS[d]:SL[d])<<3)|col;
if(t===3)stack[n++]=at|(d<<3)|col;
}else if(t===9)stack[n++]=at|((L.v[nc]?BS[d]:SL[d])<<3)|col;
else if(t===6){const k=col&L.v[nc];if(k)stack[n++]=at|(d<<3)|k;}
else if(t===7)stack[n++]=(L.v[nc]<<5)|(d<<3)|col;
else if(t===8){
if(col&1)stack[n++]=at|(((d+3)&3)<<3)|1;
if(col&2)stack[n++]=at|(d<<3)|2;
if(col&4)stack[n++]=at|(((d+1)&3)<<3)|4;
}else stack[n++]=at|(d<<3)|col;
for(let i=n0;i<n;i++)sd[i]=Math.min(250,k0+2);
}
for(let i=0;i<L.z.length;i++)if(got[L.z[i][1]*W+L.z[i][0]])return false;
for(let i=0;i<L.g.length;i++){const g=L.g[i];if(got[g[1]*W+g[0]]!==g[2])return false;}
return true;
}
return{trace,seg,got,dist};
}
function prep(L){
const W=L.w;
for(const k of['m','b','g','f','c','q','r','z','k'])if(!L[k])L[k]=[];
L.t=new Uint8Array(W*L.h);L.v=new Int16Array(W*L.h);
const set=(x,y,t,v)=>{L.t[y*W+x]=t;L.v[y*W+x]=v;};
for(const a of L.b)set(a[0],a[1],1,0);
L.m.forEach((a,i)=>set(a[0],a[1],a[2]?3:2,i));
for(const a of L.f)set(a[0],a[1],9,a[2]);
for(const a of L.c)set(a[0],a[1],6,a[2]);
for(const a of L.q){set(a[0],a[1],7,a[3]*W+a[2]);set(a[2],a[3],7,a[1]*W+a[0]);}
for(const a of L.r)set(a[0],a[1],8,0);
for(const a of L.z)set(a[0],a[1],10,0);
for(const a of L.e)set(a[0],a[1],4,0);
for(const a of L.g)set(a[0],a[1],5,0);
L.gm=L.m.map((a,i)=>1<<i);
for(const a of L.k){const mk=(1<<a[0])|(1<<a[1]);L.gm[a[0]]=L.gm[a[1]]=mk;}
return L;
}
const seeded=s=>{s=(s%2147483646)+1;const f=()=>(s=(s*48271)%2147483647)/2147483647;f();f();return f;};
const popc=v=>{let c=0;while(v){v&=v-1;c++;}return c;};
function build(S,rnd){
const ri=n=>(rnd()*n)|0;
const{w,h}=S;
const occ=new Array(w*h).fill(0),m=[],e=[],ends=[],f=[],c=[],q=[],r=[],paths=[];
let fixedLeft=S.fixed|0,filtLeft=S.filters|0,portLeft=S.portals|0;
const inb=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
const freeCell=()=>{for(let k=0;k<30;k++){const x=ri(w),y=ri(h);if(!occ[y*w+x])return[x,y];}return null;};
function walk(x,y,d,turns,color,path){
for(let k=0;k<=turns;k++){
if(portLeft&&k>0&&rnd()<.6){
const a=[x+DX[d],y+DY[d]];
if(inb(a[0],a[1])&&!occ[a[1]*w+a[0]]){
occ[a[1]*w+a[0]]=1;const b=freeCell();if(!b)return null;occ[b[1]*w+b[0]]=1;
q.push([a[0],a[1],b[0],b[1]]);x=b[0];y=b[1];portLeft--;
}
}
let px=x,py=y;const ok=[];
for(let i=0;i<4;i++){px+=DX[d];py+=DY[d];if(!inb(px,py))break;const o=occ[py*w+px];if(o&&o!==2)break;ok.push([px,py,o]);}
const cand=[];for(let i=0;i<ok.length;i++)if(!ok[i][2])cand.push(i);
if(!cand.length)return null;
const pi=cand[ri(cand.length)];
for(let i=0;i<pi;i++){
const p=ok[i];if(p[2]){path.push([p[0],p[1],d]);continue;}
if(filtLeft&&rnd()<.5){occ[p[1]*w+p[0]]=1;c.push([p[0],p[1],(color&(color-1))?[1,2,4,3,5,6][ri(6)]&color||color&-color:color|[1,2,4][ri(3)]]);filtLeft--;}
else{occ[p[1]*w+p[0]]=2;path.push([p[0],p[1],d]);}
}
x=ok[pi][0];y=ok[pi][1];
if(k<turns){
const s=ri(2);occ[y*w+x]=1;
if(fixedLeft&&k>0&&rnd()<.55){f.push([x,y,s]);fixedLeft--;}else m.push([x,y,0,s]);
d=s?BS[d]:SL[d];
}
}
occ[y*w+x]=1;ends.push([x,y]);
return path;
}
for(const [color,turns] of S.beams){
let x,y,d,n=0;
do{d=ri(4);x=d===0?0:d===2?w-1:ri(w);y=d===1?0:d===3?h-1:ri(h);if(++n>40)return null;}while(occ[y*w+x]);
occ[y*w+x]=1;e.push([x,y,d,color]);
const path=[];paths.push({path,color});
if(color===7&&r.length<(S.prisms|0)){
let px=x,py=y;const len=1+ri(2);
for(let i=0;i<len;i++){px+=DX[d];py+=DY[d];if(!inb(px,py)||occ[py*w+px])return null;occ[py*w+px]=2;}
occ[py*w+px]=1;r.push([px,py]);
for(const [bit,dd] of[[1,(d+3)&3],[2,d],[4,(d+1)&3]])if(!walk(px,py,dd,turns,bit,path))return null;
}else if(!walk(x,y,d,turns,color,path))return null;
}
for(let s=0;s<(S.splits|0);s++){
const p=paths[ri(paths.length)];const cs=p.path.filter(a=>occ[a[1]*w+a[0]]===2);if(!cs.length)return null;
const a=cs[ri(cs.length)],so=ri(2);occ[a[1]*w+a[0]]=1;m.push([a[0],a[1],1,so]);
if(!walk(a[0],a[1],so?BS[a[2]]:SL[a[2]],1+ri(2),p.color,p.path))return null;
}
if((S.fixed|0)&&!f.length||(S.filters|0)&&!c.length||(S.portals|0)&&!q.length||(S.prisms|0)&&!r.length)return null;
if(m.length>15||m.length<S.par)return null;
for(let k=0;k<(S.mix|0);k++){
let done=false;
for(let a=0;a<paths.length&&!done;a++)for(let b=0;b<paths.length&&!done;b++){
if(a===b)continue;
const x=paths[a].path.find(p=>occ[p[1]*w+p[0]]===2&&paths[b].path.some(s=>s[0]===p[0]&&s[1]===p[1]));
if(x){occ[x[1]*w+x[0]]=1;ends.push([x[0],x[1]]);done=true;}
}
if(!done)return null;
}
if(ends.length>10)return null;
const free=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!occ[y*w+x])free.push([x,y]);
const b=[];for(let i=0;i<(S.walls|0)&&free.length;i++)b.push(free.splice(ri(free.length),1)[0]);
const L=prep({w,h,e,m:m.map(a=>[a[0],a[1],a[2]]),b,f,c,q,r,g:ends.map(a=>[a[0],a[1],0]),z:[],k:[]});
let sb=0;m.forEach((a,i)=>sb|=a[3]<<i);
return{L,sb,free,paths};
}
function generate(S,rnd,tr,tries,keep){
let best=null,found=0;
const ri=n=>(rnd()*n)|0;
for(let it=0;it<tries&&found<keep;it++){
const R=build(S,rnd);if(!R)continue;
const{L,sb,free}=R,n=L.m.length;
tr.trace(L,sb);
let bad=false,mixed=false;
for(const t of L.g){t[2]=tr.got[t[1]*L.w+t[0]];if(!t[2])bad=true;if(t[2]&(t[2]-1))mixed=true;}
if(bad||(S.mix&&!mixed))continue;
if(S.sensors){
const dark=free.filter(a=>!tr.got[a[1]*L.w+a[0]]&&L.t[a[1]*L.w+a[0]]===0);
const hot=[];for(let i=0;i<n;i++){tr.trace(L,sb^(1<<i));for(const a of dark)if(tr.got[a[1]*L.w+a[0]]&&!hot.includes(a))hot.push(a);}
if(!hot.length)continue;
for(let i=0;i<S.sensors&&hot.length;i++){const a=hot.splice(ri(hot.length),1)[0];L.z.push(a);L.t[a[1]*L.w+a[0]]=10;}
}
if(S.links){
const ids=[...Array(n).keys()];
for(let i=0;i<S.links&&ids.length>1;i++){const a=ids.splice(ri(ids.length),1)[0],b=ids.splice(ri(ids.length),1)[0];L.k.push([a,b]);L.gm[a]=L.gm[b]=(1<<a)|(1<<b);}
}
const vars=[...new Set(L.gm)],g=vars.length;
if(g>S.maxVars)continue;
const sols=[];
for(let s=0;s<(1<<g);s++){
let v=sb;for(let i=0;i<g;i++)if(s>>i&1)v^=vars[i];
if(tr.trace(L,v)){sols.push(s);if(sols.length>48)break;}
}
if(sols.length>48||!sols.length)continue;
let ess=(1<<g)-1;for(const s of sols)ess&=~(s^sols[0]);
const E=[];for(let i=0;i<g;i++)if(ess>>i&1)E.push(i);
if(E.length<S.par)continue;
let init=-1;
for(let a=0;a<30&&init<0;a++){
let s=sols[0];const p=[...E];for(let k=0;k<S.par;k++)s^=1<<p.splice(ri(p.length),1)[0];
for(let i=0;i<g;i++)if(!(ess>>i&1)&&rnd()<.5)s^=1<<i;
let min=99;for(const t of sols)min=Math.min(min,popc(s^t));
if(min===S.par)init=s;
}
if(init<0)continue;
found++;
const near=sols.reduce((p,s)=>popc(s^init)<popc(p^init)?s:p,sols[0]);
const apply=s=>{let v=sb;for(let i=0;i<g;i++)if(s>>i&1)v^=vars[i];return v;};
const score=E.length*10-sols.length+L.g.length*4+L.z.length*3+rnd();
if(!best||score>best.score)best={score,L:Object.assign(L,{i:apply(init),s:apply(near),p:S.par,x:S.slack})};
}
return best&&best.L;
}
const pack=L=>{const o={w:L.w,h:L.h,e:L.e,m:L.m,i:L.i,s:L.s,p:L.p,x:L.x,g:L.g};for(const k of['b','f','c','q','r','z','k'])if(L[k].length)o[k]=L[k];return o;};
function spec(ch,k,maxVars){
const t=k/19,pick=(a,b)=>Math.round(a+(b-a)*t);
const S={w:pick(5,7),h:pick(6,8),walls:pick(0,4),par:Math.max(1,pick(2,6)),slack:k<3?6:k<10?4:3,splits:0,mix:0,maxVars:maxVars||14};
const R=1,G=2,B=4,n=pick(1,3),len=pick(2,4);
let cols=[R,G,B].slice(0,n).map((c,i)=>[[R,G,B][(i+k)%3],len]);
if(ch===0){S.par=Math.max(1,pick(1,6));if(k<3)cols=[[[R,G,B][k],k+1]];}
if(ch===1){cols=[[[R,G,B][k%3],len],[[R,G,B][(k+1)%3],len]];if(k>9)cols.push([[R,G,B][(k+2)%3],3]);S.mix=k>13?2:k>2?1:0;}
if(ch===2){cols=cols.slice(0,2);S.splits=k>8?2:1;}
if(ch===3){S.filters=k>8?2:1;cols=k%2?[[7,len]].concat(cols.slice(0,k>10?1:0)):cols;}
if(ch===4){S.portals=k>9?2:1;cols=cols.slice(0,2).map(c=>[c[0],Math.max(2,c[1])]);}
if(ch===5){S.fixed=pick(1,4);cols=cols.map(c=>[c[0],Math.max(3,c[1])]);}
if(ch===6){S.links=pick(1,3);S.par=Math.max(1,pick(1,4));}
if(ch===7){S.prisms=1;cols=[[7,pick(1,2)]];if(k>11)cols.push([[R,G,B][k%3],3]);}
if(ch===8){S.sensors=pick(1,3);}
if(ch===9){S.par=pick(4,7);S.walls=pick(2,4);cols=[[R,len],[G,len],[B,3]];const a=k%5;
if(a===0){S.splits=1;S.filters=1;}else if(a===1){S.portals=1;S.sensors=2;}else if(a===2){S.links=2;S.fixed=2;S.par=pick(3,5);}else if(a===3){S.prisms=1;cols=[[7,2],[[R,G,B][k%3],3]];S.sensors=1;}else{S.mix=1;S.splits=1;S.portals=1;}}
S.beams=cols;
const min=cols.reduce((a,c)=>a+(c[0]===7&&S.prisms?c[1]*3:c[1]),0);
S.par=Math.max(1,Math.min(S.par,Math.ceil(min*(S.fixed?.4:.7))));
return S;
}
function puzzle(ch,k,seed,tr,maxVars){
const rnd=seeded(seed),S=spec(ch,k,maxVars);
for(let relax=0;relax<8;relax++){
const L=generate(S,rnd,tr,1500,4);if(L)return L;
if(S.par>1)S.par--;else if(S.walls)S.walls=0;else if(S.mix)S.mix--;else if(S.splits>1)S.splits--;
}
return generate(spec(0,Math.min(k,8),maxVars),rnd,tr,4000,1);
}
const tracer=makeTracer();
