// Syllabus tracker, sectioned Settings, phone menu
const openT=new Set();
const lib1=(u)=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${u}"]`))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Needs internet'))};document.head.appendChild(s)});
async function readRows(f){
 if(/\.pdf$/i.test(f.name)){const C='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';await lib1(C+'pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=C+'pdf.worker.min.js';
  const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise,out=[];
  for(let i=1;i<=doc.numPages;i++){const items=(await(await doc.getPage(i)).getTextContent()).items,L=new Map();items.forEach(t=>{const y=Math.round(t.transform[5]);L.set(y,(L.get(y)||'')+t.str)});
   [...L.entries()].sort((a,b)=>b[0]-a[0]).forEach(([,l])=>{if(l.includes('|'))out.push(l.split('|').map(x=>x.trim()))})}return out}
 await lib1('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js');const wb=XLSX.read(await f.arrayBuffer());return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''})}
function toSyl(rows){let t='',s='';const out=[];rows.forEach((r,i)=>{const c=r.map(x=>String(x).trim());if(!c.some(x=>x)||/^topic$/i.test(c[0]))return;if(c[0]){t=c[0];s=''}if(c[1])s=c[1];
  if(/^total$/i.test(c[2])&&!c[0]&&!c[1])return;if(!c[0]&&!c[1]&&!(parseInt(c[3])>0))return;if(t)out.push({id:'r'+Date.now().toString(36)+i,t,s,ss:c[2]||'',q:Math.max(0,parseInt(c[3])||0),p:(c[4]||'').match(/^(high|medium|low)$/i)?c[4][0].toUpperCase()+c[4].slice(1).toLowerCase():'',c:/^yes$/i.test(c[5]||''),done:false})});return out}
async function addSyl(inp){const f=inp.files[0];if(!f)return;try{toast('Reading file...');const rows=toSyl(await readRows(f));if(!rows.length)return toast('No topics found. Match the sample file');
  (S.syl=S.syl||[]).push({id:'s'+Date.now().toString(36),name:f.name.replace(/\.\w+$/,''),rows});save();render();toast(rows.length+' topics added')}catch(e){toast('Could not read file: '+e.message)}}
function tick(a,b){const r=S.syl.find(x=>x.id===a).rows.find(x=>x.id===b);r.done=!r.done;save();render(1)}
function delSyl(id){form('Remove this syllabus?',[],()=>{S.syl=S.syl.filter(x=>x.id!==id);save();render()},{btn:'Remove'})}
function sample(n){const u='samples/'+n;if(window.Android)location.href='https://harshitokothari.github.io/LIFLOG/'+u;else{const a=document.createElement('a');a.href=u;a.download=n;a.click()}}
const prog=rows=>{const w=r=>r.q||1,all=rows.reduce((a,r)=>a+w(r),0),d=rows.filter(r=>r.done).reduce((a,r)=>a+w(r),0),q=rows.reduce((a,r)=>a+r.q,0),qd=rows.filter(r=>r.done).reduce((a,r)=>a+r.q,0),p=all?Math.round(d/all*100):0;
 return`<div class=pbar><i style="width:${p}%"></i></div><small>${p}% · ${qd}/${q} questions · ${rows.filter(r=>r.done).length}/${rows.length} done</small>`};
const keep=(k)=>`${openT.has(k)?'open':''} ontoggle="this.open?openT.add(this.dataset.k):openT.delete(this.dataset.k)" data-k="${esc(k)}" `;
const leaf=(y,t,r)=>`<label class="syr ${r.c?'com':''} p${r.p||''}" ${fl&&!(fl==='Common'?r.c:r.p===fl)?'hidden':''}><input type=checkbox ${r.done?'checked':''} onchange="tick('${y.id}','${r.id}')"><span>${esc(r.ss||r.s||t)}</span><em>${r.q} Qs</em><button class=pri onclick="event.preventDefault();cyc('${y.id}','${r.id}')">${r.p||'Set'}</button></label>`;
function subs(y,k,t,rs){const G=new Map();rs.forEach(r=>{if(!G.has(r.s))G.set(r.s,[]);G.get(r.s).push(r)});
 return[...G].map(([s,L])=>{if(!s||L.every(r=>!r.ss))return L.map(r=>leaf(y,t,r)).join('');
  const hide=fl&&!L.some(r=>fl==='Common'?r.c:r.p===fl);
  return`<details class=sub2 ${keep(k+'/'+s)}${hide?'hidden':''}><summary><b>${esc(s)}</b>${prog(L)}</summary>${L.map(r=>leaf(y,t,r)).join('')}</details>`}).join('')}
views.syl=()=>head('Syllabus.','Topics, questions, progress.',[`${(S.syl||[]).length} uploaded`])+'<div class=grid>'+
 `<div class="c s4"><b>Upload syllabus</b><p class=mu>PDF, Excel or CSV with: Topic | Sub topic | Sub sub topic | Questions</p><div class=ad><label class=b>+ Add PDF / Excel<input type=file accept=".pdf,.xlsx,.xls,.csv" onchange="addSyl(this)" hidden></label><button class="b g" onclick="sample('syllabus-sample.xlsx')">Sample Excel</button><button class="b g" onclick="sample('syllabus-sample.pdf')">Sample PDF</button></div></div>`+
 (S.syl||[]).map(y=>{const T_={};y.rows.forEach(r=>(T_[r.t]=T_[r.t]||[]).push(r));return`<div class="c s4"><div class=syh><b>${esc(y.name)}</b><button class="b g" onclick="delSyl('${y.id}')">Remove</button></div>${prog(y.rows)}`+
  Object.entries(T_).map(([t,rs],i)=>{const k=y.id+i;return`<details ${openT.has(k)?'open':''} ontoggle="this.open?openT.add('${k}'):openT.delete('${k}')"><summary><b>${esc(t)}</b>${prog(rs)}</summary>${subs(y,k,t,rs)}</details>`}).join('')+'</div>'}).join('')+'</div>';
tabs.splice(2,0,['syl','Syllabus']);tabs[tabs.length-1][1]='Settings';
ICON.syl='<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>';
// Settings split into sections
const SETS={General:['Profile and testing'],Health:['Oura','Samsung Health','Import a file','Add today'],Backup:['Backup'],'AI coach':['Weekly AI report']};let setS='General';
const baseRender=render;
render=function(a){baseRender(a);document.documentElement.classList.remove('drw');const t=tabs.find(x=>x[0]===tab);$('#tt2').textContent=t?t[1]:'LIFLOG';
 if(tab!=='data')return;const g=$('main .grid');if(!g)return;const h=$('main h1');if(h)h.innerHTML='Settings.';
 [...g.children].forEach(c=>{c.hidden=!SETS[setS].some(n=>c.textContent.trim().startsWith(n))});
 g.insertAdjacentHTML('beforebegin',`<div class="seg setseg">${Object.keys(SETS).map(k=>`<button class="b ${k===setS?'':'g'}" onclick="setS='${k}';render(1)">${k}</button>`).join('')}</div>`)};
document.body.insertAdjacentHTML('afterbegin','<header id=top><button id=ham aria-label=Menu>☰</button><b id=tt2></b></header><div id=scrim></div>');
$('#ham').onclick=()=>document.documentElement.classList.toggle('drw');$('#scrim').onclick=()=>document.documentElement.classList.remove('drw');
$('#nav').addEventListener('click',()=>document.documentElement.classList.remove('drw'));
render();
// priority colours, filter, CLAT plan
let fl='';
function cyc(a,b){const r=S.syl.find(x=>x.id===a).rows.find(x=>x.id===b),P=['High','Medium','Low',''];r.p=P[(P.indexOf(r.p||'')+1)%4];save();render(1)}
function addPlan(){const p=PLANS.clat;S.syl=S.syl||[];const old=S.syl.find(x=>x.id==='plan-clat'),done=new Set((old?old.rows:[]).filter(r=>r.done).map(r=>r.ss));
 const rows=p.rows.map((r,i)=>({id:'clat'+i,t:r[0],s:r[1],ss:r[2],q:r[3],p:r[4],c:!!r[5],done:done.has(r[2])}));
 if(old)old.rows=rows;else S.syl.unshift({id:'plan-clat',name:p.name,rows});save();render();toast(old?'CLAT plan updated':'CLAT plan added')}
const sylView=views.syl;views.syl=()=>sylView().replace('<div class=grid>',`<div class=grid><div class="c s4"><b>CLAT 2028 plan</b><p class=mu>Purple = also common in govt exams. Tap a priority tag to change it.</p><div class=ad><button class=b onclick="addPlan()">+ Add / update CLAT plan</button></div><div class="seg setseg">${['','High','Medium','Low','Common'].map(k=>`<button class="b ${fl===k?'':'g'}" onclick="fl='${k}';render(1)">${k||'All'}</button>`).join('')}</div></div>`);
const priRender=render;render=function(a){priRender(a);document.querySelectorAll('main [data-sw^="t:"]').forEach(e=>{const m=e.textContent.match(/High|Medium|Low/);if(m)e.classList.add('p'+m[0])})};
// install on laptop
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e});
async function installApp(){if(inst){inst.prompt();await inst.userChoice;inst=null}else ov('<div class=sh><h2>Install on laptop</h2><p>Open the website in Chrome or Edge on your laptop. Click the install icon in the address bar, or open the menu and choose Install LIFLOG.</p><div class=ad><button class=b onclick="closeOv()">OK</button></div></div>')}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
SETS.General.push('Install app');
const setRender=render;render=function(a){setRender(a);if(tab==='data'&&setS==='General'&&!window.Android&&!matchMedia('(display-mode:standalone)').matches){const g=$('main .grid');if(g)g.insertAdjacentHTML('afterbegin','<div class="c s4"><b>Install app</b><p class=mu>Use LIFLOG on your laptop like a normal app, in its own window.</p><div class=ad><button class=b onclick="installApp()">Download on laptop</button></div></div>')}};
render();
