// menu position, day/night, avatar motion, keyboard shortcuts
const LS=(k,v)=>v===undefined?localStorage.getItem(k):localStorage.setItem(k,v);
const night=()=>(S.ui||'classic')==='classic';
function dayNight(on){if(on===night())return;if(on){LS('liflog_day',S.ui);S.ui='classic'}else S.ui=LS('liflog_day')||'float';const go=()=>{save();render(1);mark2()};document.startViewTransition?document.startViewTransition(go).ready.catch(()=>{}):go()}
function navPos(p){LS('liflog_nav',p);render(1);mark2()}
function mark2(){document.querySelectorAll('[data-pos]').forEach(b=>b.classList.toggle('g',b.dataset.pos!==(LS('liflog_nav')||'auto')));document.querySelectorAll('[data-night]').forEach(b=>b.classList.toggle('g',(b.dataset.night==='1')!==night()))}
const look=()=>`<p class=mu>Look</p><div class=ad><button class=b data-night=0 onclick="dayNight(false)">☀ Day</button><button class=b data-night=1 onclick="dayNight(true)">🌙 Night</button></div><p class=mu>Menu position</p><div class=ad>${['auto','top','left','right','bottom'].map(p=>`<button class=b data-pos=${p} onclick="navPos('${p}')">${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}</div>${window.Android?'':'<div class=ad><button class="b g" onclick="closeOv();keysUI()">⌨ Keyboard shortcuts</button></div>'}`;
const baseProfile=profile;profile=function(){baseProfile();const a=$('.ov .avs');if(a){a.insertAdjacentHTML('afterend',look());mark2()}};
// update in place so the sheet does not flicker
setAv=function(i){S.av=AVS[i];save();paintPf();const b=$('.ov .pbig');if(b)b.innerHTML=face();document.querySelectorAll('.avs button').forEach((x,j)=>x.classList.toggle('on',j===i))};
const baseMode=setMode;setMode=function(m){if(!$('.ov .avs'))return baseMode(m);LS('liflog_mode',m);document.querySelectorAll('[onclick^="setMode"]').forEach(b=>b.classList.toggle('g',!b.getAttribute('onclick').includes(m)));toast(m==='cloud'?'Cloud sync on':'Saving on this device only')};
const ANI={'🦊':'wig','🐼':'roll','🦉':'tilt','🚀':'fly','🌿':'sway','⚡':'zap'};
paintPf=function(){const e=$('#pf');if(!e)return;const k=S.av||face();if(e.dataset.k===k)return;e.dataset.k=k;e.dataset.a=ANI[S.av]||'flip';e.innerHTML=`<span>${face()}</span>`};
const ACT={Today:()=>go('today'),Plan:()=>go('plan'),Syllabus:()=>go('syl'),Settings:()=>go('data'),Profile:()=>profile(),'Day / Night':()=>dayNight(!night())};
function go(t){closeOv();tab=t;render()}
const keys=()=>{try{return JSON.parse(LS('liflog_keys'))||{}}catch(e){return{}}};
const combo=e=>[e.ctrlKey&&'Ctrl',e.metaKey&&'Meta',e.altKey&&'Alt',e.shiftKey&&'Shift',e.key.length===1?e.key.toUpperCase():e.key].filter(Boolean).join('+');
let rec=null;
function keysUI(){closeOv();const k=keys();ov(`<div class=sh><h2>Keyboard shortcuts</h2><p class=mu>Click a box, then press Ctrl or Alt with a key. Esc clears it.</p>${Object.keys(ACT).map(n=>`<div class=kr><span>${n}</span><button class="b g" onclick="rec='${n}';this.textContent='Press keys...'">${k[n]||'Set'}</button></div>`).join('')}<div class=ad><button class=b onclick="rec=null;closeOv()">Done</button></div></div>`)}
addEventListener('keydown',e=>{if(['Control','Shift','Alt','Meta'].includes(e.key))return;
 if(rec&&$('.ov .kr')){e.preventDefault();e.stopPropagation();const k=keys();if(e.key==='Escape')delete k[rec];else{if(!(e.ctrlKey||e.altKey||e.metaKey))return toast('Use Ctrl or Alt with a key');const c=combo(e);Object.keys(k).forEach(n=>{if(k[n]===c)delete k[n]});k[rec]=c}LS('liflog_keys',JSON.stringify(k));rec=null;document.querySelectorAll('.kr button').forEach((b,i)=>b.textContent=k[Object.keys(ACT)[i]]||'Set');return}
 const c=combo(e),n=Object.entries(keys()).find(x=>x[1]===c);if(n&&ACT[n[0]]){e.preventDefault();ACT[n[0]]()}},true);
const navRender=render;render=function(a){navRender(a);document.documentElement.dataset.nav=LS('liflog_nav')||'auto'};
render();paintPf();
