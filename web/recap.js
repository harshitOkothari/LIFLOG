// Sunday recap + soft haptics
function weekStats(){const keys=[...Array(7)].map((_,i)=>{const x=new Date(T()+'T12:00');x.setDate(x.getDate()-i);return`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`});
 const n=f=>keys.reduce((a,k)=>a+(((S.hist||{})[k]||{})[f]||[]).length,0);
 return{tasks:n('tl'),habits:n('h'),money:Object.entries(S.sv||{}).filter(x=>keys.includes(x[1])).reduce((a,x)=>a+ +x[0],0),topics:(S.syl||[]).flatMap(s=>s.rows).filter(r=>r.done&&keys.includes(r.on)).length,pending:(S.tasks||[]).length}}
const recapText=()=>{const w=weekStats();return`${w.tasks} tasks and ${w.habits} habit ticks done. ${w.topics} syllabus topics. ${inr(w.money)} saved. ${w.pending} tasks pending.`};
function recapCard(){const w=weekStats();return`<div class="c s4 gold recap"><b>Your week</b><div class=stats><span><b>${w.tasks}</b>tasks</span><span><b>${w.habits}</b>habit ticks</span><span><b>${w.topics}</b>topics</span><span><b>${inr(w.money)}</b>saved</span></div><p class=mu>${w.pending?w.pending+' tasks still open. Pick the most important one for Monday.':'Nothing pending. Clean week.'}</p></div>`}
const baseTick=tick;tick=function(a,b){const r=S.syl.find(x=>x.id===a).rows.find(x=>x.id===b);if(!r.done)r.on=T();baseTick(a,b)};
SETS.General.push('Your week');
const rcRender=render;render=function(a){rcRender(a);const sun=new Date(T()+'T12:00').getDay()===0,g=$('main .grid');if(g&&((tab==='today'&&sun)||(tab==='data'&&setS==='General')))g.insertAdjacentHTML('afterbegin',recapCard());
 if(window.Android&&window.Android.recap)window.Android.recap(recapText())};
document.addEventListener('click',e=>{if(e.target.closest('.row,.boxes button,.syr input,nav button')&&navigator.vibrate)navigator.vibrate(12)},true);
render();
