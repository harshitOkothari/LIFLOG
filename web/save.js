// 365-box money saver and daily reminder
const SV0='2026-12-27',GOAL=66795,inr=n=>'₹'+n.toLocaleString('en-IN');
const svSum=()=>Object.keys(S.sv||{}).reduce((a,n)=>a+ +n,0);
function streak(){const d=new Set(Object.values(S.sv||{}));let c=0;const x=new Date(T()+'T12:00');if(!d.has(T()))x.setDate(x.getDate()-1);while(d.has(`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`)){c++;x.setDate(x.getDate()-1)}return c}
const WAYS=['Cash','Slice'],way=n=>(S.svw||{})[n]||'Not set',cls=w=>w==='Cash'?'cash':w==='Slice'?'slice':'unset';
const day1=d=>new Date(d+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
function svTap(n){if(T()<SV0)return toast('Saving starts on 27 December 2026');S.sv=S.sv||{};S.svw=S.svw||{};const old=S.sv[n];
 form(old?`${inr(n)} saved on ${day1(old)}`:`Save ${inr(n)} today`,[{l:'Where did you keep it?',t:'select',o:old?[...WAYS,'Remove entry']:WAYS,v:old?way(n):localStorage.getItem('liflog_way')||'Cash'}],v=>{
  if(v[0]==='Remove entry'){delete S.sv[n];delete S.svw[n]}else{S.sv[n]=old||T();S.svw[n]=v[0];localStorage.setItem('liflog_way',v[0])}
  save();render(1);toast(v[0]==='Remove entry'?'Entry removed':`${inr(n)} recorded in ${v[0]}`)},{btn:'Save'})}
function svRecord(){const E=Object.entries(S.sv||{}).map(([n,d])=>({n:+n,d,w:way(n)})).sort((a,b)=>a.d===b.d?b.n-a.n:a.d<b.d?1:-1);
 if(!E.length)return'<div class="c s4"><b>Record</b><p class=mu>Nothing saved yet. Tap a number above to add your first entry.</p></div>';
 const sum=L=>L.reduce((a,x)=>a+x.n,0),all=sum(E),K=['Cash','Slice','Not set'].map(w=>[w,sum(E.filter(x=>x.w===w))]).filter(x=>x[1]),days=[...new Set(E.map(x=>x.d))].slice(0,14).reverse(),tot=days.map(d=>sum(E.filter(x=>x.d===d))),max=Math.max(...tot);
 return`<div class="c s4"><b>Where your money is</b><div class=seg2>${K.map(([w,v])=>`<i class=${cls(w)} style="width:${v/all*100}%"></i>`).join('')}</div><div class=leg>${K.map(([w,v])=>`<span><i class=${cls(w)}></i>${w}: <b>${inr(v)}</b></span>`).join('')}</div></div>
 <div class="c s4"><b>Day by day</b><div class=chart>${days.map((d,i)=>`<div><b>${inr(tot[i])}</b>${['Not set','Slice','Cash'].map(w=>{const v=sum(E.filter(x=>x.d===d&&x.w===w));return v?`<i class=${cls(w)} style="height:${v/max*130}px"></i>`:''}).join('')}<span>${day1(d)}</span></div>`).join('')}</div></div>
 <div class="c s4"><b>Record</b><p class=mu>Tap an entry to change or remove it.</p><div class=rec>${E.map(x=>`<button onclick="svTap(${x.n})"><span>${day1(x.d)} ${x.d.slice(0,4)}</span><span><i class="${cls(x.w)}" style="display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px"></i>${x.w}</span><b>${inr(x.n)}</b></button>`).join('')}</div></div>`}
function svPick(){const left=[...Array(365)].map((_,i)=>i+1).filter(n=>!(S.sv||{})[n]);if(left.length)svTap(left[Math.random()*left.length|0])}
function tree(r){let o='';const top=196-(24+96*r),R=14+70*r,n=r?Math.max(3,Math.round(r*220)):0;
 for(let i=0;i<n;i++){const a=i*2.39996,d=R*Math.sqrt((i+.5)/n),x=150+Math.cos(a)*d*1.25,y=top+Math.sin(a)*d*.8;o+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="5" transform="rotate(${i*47%180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${['#2fbf71','#57d68d','#1f9d5c','#8ee6a8'][i%4]}"/>`}
 for(let i=0;i<Math.floor(r*10);i++){const a=i*2.2+1,d=R*(.35+(i%3)*.2);o+=`<g transform="translate(${150+Math.cos(a)*d} ${top+Math.sin(a)*d*.7})"><circle r="7" fill="#f6c453" stroke="#b9821f" stroke-width="2"/><text y="3" font-size="8" text-anchor="middle" fill="#6b4700">₹</text></g>`}
 const trunk=r?`<path d="M${146-8*r} 198Q148 ${(198+top)/2} 148 ${top}L152 ${top}Q152 ${(198+top)/2} ${154+8*r} 198Z" fill="#8a5a33"/>${r>.15?`<path d="M149 ${top+34*r+10}l${-34*r} ${-26*r}M151 ${top+22*r+6}l${32*r} ${-24*r}" stroke="#8a5a33" stroke-width="${2+4*r}" stroke-linecap="round"/>`:''}`:'<path d="M150 198v-18" stroke="#2fbf71" stroke-width="4"/><path d="M150 182q-20 -2 -20 -16q18 0 20 16q2 -16 20 -16q0 14 -20 16" fill="#57d68d"/>';
 return`<svg class=tree viewBox="0 0 300 226" role=img aria-label="Savings tree"><ellipse cx=150 cy=204 rx=120 ry=16 fill="#000" opacity=".18"/><ellipse cx=150 cy=200 rx=90 ry=11 fill="#6b4a2f"/>${trunk}<g class=leaves>${o}</g></svg>`}
views.save=()=>{const sum=svSum(),r=sum/GOAL,c=Object.keys(S.sv||{}).length,days=Math.ceil((new Date(SV0+'T00:00')-new Date(T()+'T00:00'))/864e5),today=Object.entries(S.sv||{}).filter(x=>x[1]===T()).reduce((a,x)=>a+ +x[0],0);
 return head('Savings.','One box a day, record where you keep it.',[days>0?`Starts in ${days} day${days>1?'s':''}`:`${c}/365 boxes`])+`<div class=grid>
 <div class="c s4 gold">${tree(r)}<div class=svbig>${inr(sum)}<small> of ${inr(GOAL)}</small></div><div class=pbar><i style="width:${(r*100).toFixed(1)}%"></i></div>
 <div class=stats><span><b>${(r*100).toFixed(1)}%</b>done</span><span><b>${365-c}</b>boxes left</span><span><b>${streak()}</b>day streak</span><span><b>${inr(today)}</b>today</span></div></div>
 <div class="c s4"><div class=syh><b>Pick today's amount</b><button class=b onclick="svPick()">Surprise me</button></div><p class=mu>Tap the amount you saved, then choose Cash or Slice.</p><div class=boxes>${[...Array(365)].map((_,i)=>`<button class="${(S.sv||{})[i+1]?'on':''}" onclick="svTap(${i+1})">${i+1}</button>`).join('')}</div></div>${svRecord()}</div>`};
tabs.splice(3,0,['save','Savings']);ICON.save='<path d="M5 11a7 6 0 0 1 13-2h2v5h-2l-1 2v3h-3v-2h-3v2H8v-3a6 6 0 0 1-3-5zM15 11h.01"/>';
// daily reminder
const due=()=>(S.tasks||[]).filter(t=>t.pri==='High'&&!t.done);
const nt=()=>S.nt||{on:false,time:'08:00'};
function pushNative(){if(!window.Android||!window.Android.remind)return;const[h,m]=nt().time.split(':').map(Number);window.Android.remind(!!nt().on,h,m,due().map(t=>(t.due||'')+'|'+String(t.name).replace(/[|\n]/g,' ')).join('\n'))}
async function setNt(on,time){if(on&&!window.Android){if(!('Notification'in window))return toast('This browser has no notifications');if(await Notification.requestPermission()!=='granted')return toast('Allow notifications for this site first')}
 S.nt={on,time:time||nt().time};localStorage.removeItem('liflog_nd');save();pushNative();render(1)}
async function webNotify(){const n=new Date(),hm=pad(n.getHours())+':'+pad(n.getMinutes());if(window.Android||!nt().on||hm<nt().time||localStorage.getItem('liflog_nd')===T()||!('Notification'in window)||Notification.permission!=='granted')return;
 localStorage.setItem('liflog_nd',T());const L=due().filter(t=>!t.due||t.due<=T()),body=n.getDay()===0?recapText():L.length?L.map(t=>'• '+t.name).join('\n'):'Open LIFLOG and tick today\'s savings box.',o={body,icon:'icon-192.png',badge:'icon-192.png',vibrate:[0,35,90,55],tag:'liflog-daily'};
 const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();const t=n.getDay()===0?'Your week in LIFLOG':'Today’s important tasks';reg?reg.showNotification(t,o):new Notification(t,o)}
setInterval(webNotify,30000);setTimeout(webNotify,4000);
SETS.General.push('Daily reminder');
const svRender=render;render=function(a){svRender(a);if(tab==='data'&&setS==='General'){const g=$('main .grid');if(g)g.insertAdjacentHTML('afterbegin',`<div class="c s4"><b>Daily reminder</b><p class=mu>Your unfinished High priority tasks, once a day. ${window.Android?(window.Android.remind?'Time can vary by a few minutes.':'Install the new APK to use this.'):'On laptop, LIFLOG must be open.'}</p><div class=ad><input type=time value="${nt().time}" onchange="setNt(nt().on,this.value)"><button class="b ${nt().on?'g':''}" onclick="setNt(!nt().on)">${nt().on?'Turn off':'Turn on'}</button></div></div>`)}};
const svSave=()=>{pushNative()};setInterval(svSave,60000);setTimeout(svSave,3000);document.addEventListener('visibilitychange',svSave);
render();
