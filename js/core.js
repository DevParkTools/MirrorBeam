'use strict';
const MP={on:false,hold:false,match:null};
const $=id=>document.getElementById(id);
const canvas=$('c');
const TAU=Math.PI*2;
const rand=(a,b)=>a+Math.random()*(b-a);

const store={slots:[null,null,null],set:{snd:true,bgm:true,bloom:true,shake:true,flash:true,vib:true,blind:false}};
if(matchMedia('(prefers-reduced-motion:reduce)').matches){store.set.shake=false;store.set.flash=false;}
try{const s=JSON.parse(localStorage.getItem('mirrorbeam2'));if(s){if(Array.isArray(s.slots))for(let i=0;i<3;i++)store.slots[i]=s.slots[i]||null;Object.assign(store.set,s.set||{});}}catch(e){}
const persist=()=>{try{localStorage.setItem('mirrorbeam2',JSON.stringify(store));}catch(e){}};
const opt=store.set;
