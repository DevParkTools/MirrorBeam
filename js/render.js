'use strict';
const quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quadScene=new THREE.Scene();
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;quadScene.add(quad);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(uniforms,fragmentShader,extra)=>new THREE.ShaderMaterial(Object.assign({uniforms,vertexShader:VS,fragmentShader,depthTest:false,depthWrite:false},extra));
const downM=pass({t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},
`uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 v;
void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-vec2(px.x,-px.y)).rgb;c/=8.;
float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th*.6,th*1.4,l):1.;gl_FragColor=vec4(c,1.);}`);
const upM=pass({t:{value:null},px:{value:new THREE.Vector2()}},
`uniform sampler2D t;uniform vec2 px;varying vec2 v;
void main(){vec3 c=texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v-vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v-vec2(0.,px.y*2.)).rgb;
c+=2.*(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-vec2(px.x,-px.y)).rgb);gl_FragColor=vec4(c/12.*.85,1.);}`,
{blending:THREE.AdditiveBlending,transparent:true});
const trailM=pass({t:{value:null},p:{value:null},k:{value:.86}},
'uniform sampler2D t,p;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(max(texture2D(t,v).rgb*.8,texture2D(p,v).rgb*k-.004),1.);}');
const compM=pass({s:{value:null},b:{value:null},tr:{value:null},bs:{value:1},fl:{value:0},ab:{value:0},hue:{value:0},ray:{value:0}},
`uniform sampler2D s,b,tr;uniform float bs,fl,ab,hue,ray;varying vec2 v;
void main(){vec2 d=(v-.5)*ab;vec3 c=vec3(texture2D(s,v+d).r,texture2D(s,v).g,texture2D(s,v-d).b);
c+=(texture2D(b,v).rgb*.75+texture2D(tr,v).rgb*.12)*bs;
if(hue>0.)c=mix(c,c.gbr,hue);
if(ray>0.){vec2 st=(vec2(.5)-v)*.045;vec2 q2=v;vec3 g=vec3(0.);for(int i=0;i<10;i++){q2+=st;g+=texture2D(b,q2).rgb;}c+=g*ray*.055;}
c=c/(1.+max(c-.85,0.)*.7);
vec2 q=v-.5;c*=1.-dot(q,q)*.55;c+=fl;gl_FragColor=vec4(c,1.);}`);
let rtScene=null,mips=[],trA=null,trB=null,quality=0,levelsN=5;
const rtOpt={type:THREE.HalfFloatType,depthBuffer:false};
function buildTargets(w,h){
if(rtScene){rtScene.dispose();trA.dispose();trB.dispose();for(const m of mips)m.dispose();}
rtScene=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:[4,4,2,0][quality]});
mips=[];levelsN=quality<2?5:quality<3?4:3;
for(let i=0;i<levelsN;i++)mips.push(new THREE.WebGLRenderTarget(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1)),rtOpt));
trA=new THREE.WebGLRenderTarget(Math.max(2,w>>2),Math.max(2,h>>2),rtOpt);trB=trA.clone();
}
function fsPass(mat,target){quad.material=mat;renderer.setRenderTarget(target);renderer.render(quadScene,quadCam);}
const gfx=GX.attach({renderer,camera,comp:compM,src:'s',uv:'v',ao:.85,aoRadius:.4,aoFar:60,aoColor:0x0a0408});
function renderFrame(){
let lit=null;for(let i=0;i<TARGETS.length;i++){const t=TARGETS[i];if(t.g.visible&&t.pop>.02&&(!lit||t.pop>lit.pop))lit=t;}
gfx.flare=0;
if(lit){gfx.sunColor.copy(COL[lit.need]).lerp(COL[7],.45);gfx.flare=lit.pop*.8*gfx.sun(lit.x,.4,lit.z);}
gfx.blur=opt.flash?Math.min(.5,flash*.6):0;
gfx.before(rtScene);
renderer.setRenderTarget(rtScene);renderer.clear();renderer.render(scene,camera);gfx.after(rtScene);
if(opt.bloom){
renderer.autoClear=false;
let src=rtScene;
for(let i=0;i<levelsN;i++){downM.uniforms.t.value=src.texture;downM.uniforms.px.value.set(1/src.width,1/src.height);downM.uniforms.th.value=i?0:.72;fsPass(downM,mips[i]);src=mips[i];}
for(let i=levelsN-2;i>=0;i--){const s=mips[i+1];upM.uniforms.t.value=s.texture;upM.uniforms.px.value.set(.5/s.width,.5/s.height);fsPass(upM,mips[i]);}
trailM.uniforms.t.value=mips[0].texture;trailM.uniforms.p.value=trA.texture;fsPass(trailM,trB);
const tmp=trA;trA=trB;trB=tmp;
renderer.autoClear=true;
}
compM.uniforms.s.value=rtScene.texture;compM.uniforms.b.value=mips[0].texture;compM.uniforms.tr.value=trA.texture;compM.uniforms.bs.value=opt.bloom?.3:0;
fsPass(compM,null);
}
