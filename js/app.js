import {ITEMS} from './gear.js';
import {EX,FOR,exOf} from './extras.js';
import {S,F,X,PLAN,HOW,AB,KEYS,nameOf,moveOf} from './program.js';
import * as L from './logic.js';
import * as R from './run.js';
import {warmup} from './warmup.js';
import {checkFor} from './form.js';
import {drawing,middle} from './figures.js';
import {demo} from './moves.js';
import {M,recent,upcoming,shade,bodyMap} from './muscles.js';
import {D,user,accounts,state,prefs,savePrefs,save,sync,boot,watch,signUp,signIn,signOut,deleteAccount,resetEmail,newPassword,message} from './store.js';

/* ---------- Small helpers ---------- */
const $=i=>document.getElementById(i),{num,clone}=L;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const I={back:'M15 5l-7 7 7 7',x:'M6 6l12 12M18 6L6 18',ok:'M5 12.5l4.5 4.5L19 7.5',go:'M9 5l7 7-7 7',run:'M12 8a6.5 6.5 0 100 13 6.5 6.5 0 000-13M12 11.5v3.2M10 3h4M12 3v5M17.5 7.5l1.5 1.5',today:'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 100 8 4 4 0 000-8',skills:'M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8',progress:'M5 20v-7M12 20V5M19 20v-11',you:'M12 4a4 4 0 100 8 4 4 0 000-8M4 21c1-4 4-6 8-6s7 2 8 6'};
const ico=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const fig=(k,i,done)=>{const f=drawing(k,i,!done&&F[k]&&num(D.p.base[k])<1);return`<svg class="fig" viewBox="0 0 100 82" aria-hidden="true"><path class="gear" d="${f[0]}"/>${f[1]?`<path class="far" d="${f[1]}"/>`:''}<path d="${f[2]}"/><circle class="head" cx="${f[3][0]}" cy="${f[3][1]}" r="7"/></svg>`};
const U={kg:'kg',s:'s',min:'min',reps:'reps'},dose=r=>r.kind==='bal'?r.t+' min':`${r.sets} × ${r.t}${r.unit==='s'?' s':''}`;
const word=(n,u)=>u==='s'||u==='kg'?n+' '+u:u==='min'?n+' min':n+(n===1?' rep':' reps');
const day=t=>new Date(t).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'});
const same=(a,b)=>new Date(a).toDateString()===new Date(b).toDateString();
const btn=(a,t,c='',v='',x='')=>`<button class="btn ${c}" data-a="${a}" data-v="${v}" id="b-${a}${v===''?'':'-'+v}" ${x}>${t}</button>`;
/* Every screen opens with this, edge to edge. */
const hero=(h1,{big,bar='',eye='',sub='',art='',foot='',cls=''}={})=>`<header class="hero ${cls}">${bar}<div class="ht">${eye?`<p class="soft">${eye}</p>`:''}<h1 tabindex="-1"${big?' class="big"':''}>${h1}</h1>${sub?`<p class="soft">${sub}</p>`:''}</div>${art?`<div class="art">${art}</div>`:''}${foot}</header>`;
let tt;function toast(m,b,fn){const t=$('toast');t.textContent='';const s=document.createElement('span');s.textContent=m;t.append(s);
  if(b){const x=document.createElement('button');x.textContent=b;x.onclick=()=>{t.hidden=true;fn()};t.append(x)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,b?7000:4000)}
const undoable=(msg,fn,...ids)=>{const p=clone(D.p),h=clone(D.h),r=clone(D.r);fn();save(...ids);draw();toast(msg,'Undo',()=>{D.p={...p,u:D.p.u};D.h=h;D.r=r;save(...ids);draw()})};

/* ---------- Navigation ---------- */
let ob=null,open=null,sheet=null,W=null,G=null,C=null,first=true;
/* Full-screen parts: a workout, a run, or the form check. */
const busy=()=>!!(W||G||C);
const route=()=>{const[a,b]=location.hash.replace(/^#\/?/,'').split('/');return['today','skills','progress','you','skill','workout','account','run','running','form'].includes(a)?[a,b]:['today']};
const nav=h=>{location.hash='#/'+h};
addEventListener('hashchange',()=>{if(incoming())return;open=null;draw(true)});

/* ---------- Today ---------- */
const youtube=(q,cls,x='')=>`<a class="${cls}" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener"${x}>`;
const watchRow=q=>`<div class="vids">${youtube(q,'btn sml inv')}Watch on YouTube</a></div>`;
const cues=(k,i)=>{const key=F[k]&&num(D.p.base[k])<1?k+'0':k,x=HOW[key][S[k]?i:0],c=x[0].split('|'),bad=c.pop();
  return`<ol class="cue">${c.map(t=>`<li>${t}</li>`).join('')}</ol><p><b>Avoid:</b> ${bad}</p>${watchRow(x[1])}`};
const kit=(k,i)=>{const n=L.needs(D,k,i);return`<p><b>You need:</b> ${n.length?n.map(x=>x.t+(x.home?`. <span class="soft">At home: ${x.home[0].toLowerCase()+x.home.slice(1)}</span>`:'')).join('. '):'no equipment'}.</p>`};
const lead=(x,i)=>{const t=x.t.split('. ')[0];return i?t[0].toLowerCase()+t.slice(1):t};
const kitLine=(k,i)=>L.needs(D,k,i).map(lead).join(', ')||'No equipment';
/* Everything a session needs, each with the exercises that use it. */
const sessionKit=ks=>{const m=new Map();for(const k of ks){const i=L.rx(D,k).step;for(const x of L.needs(D,k,i)){const o=m.get(x.t)||{...x,use:[]};o.use.push(moveOf(k,i));m.set(x.t,o)}}return[...m.values()]};
const kitRow=ks=>{const l=sessionKit(ks);return`<button class="row" data-a="kit" id="kit"><span><b>What you’ll need</b><br><span class="soft sm">${l.length?l.map(lead).join(', '):'No equipment'}</span></span>${ico('go')}</button>`};
/* The warm-up, fitted to the session's exercises. */
const forUse=x=>x.use.length?`<br><span class="sm">For ${[...new Set(x.use)].join(', ')}</span>`:'';
const watchBtn=x=>`${youtube(x.q,'link',` aria-label="Watch on YouTube: ${x.n}"`)}Watch</a>`;
const warmRow=()=>{const w=warmup(D);return`<button class="row" data-a="warmup" id="warmup"><span><b>Warm-up · about ${w.min} min</b><br><span class="soft sm">${w.items.length} drills matched to this session</span></span>${ico('go')}</button>`};
const cutNote=c=>c.length?`<div class="note"><b>Changed to fit your equipment</b>${c.map(x=>`<span>${x.to?`${nameOf(x.to)} in place of ${nameOf(x.k).toLowerCase()}.`:`${nameOf(x.k)} is left out. It needs: ${x.need[0].toLowerCase()+x.need.slice(1)}.`}</span>`).join('')}</div>`:'';
const gearList=on=>`<div class="list">${Object.entries(ITEMS).map(([id,[n,d]])=>`<button class="tick" role="checkbox" aria-checked="${on.includes(id)}" data-a="own" data-v="${id}" id="own-${id}"><i>${ico('ok')}</i><span><b>${n}</b><br><span class="soft">${d}</span></span></button>`).join('')}</div>`;
/* The exercise the session card shows: the skill the phase is named after, or that day's main move. */
const LEAD={1:['pull','pistol','dip'],'2a':['muscleup','pistol','muscleup'],'2b':['backlever','pistol','backlever'],'3a':['frontlever','pistol','frontlever'],'3b':['planche','pistol','planche'],'3c':['onearm','pistol','onearm']};
const lead1=(ph,d,keys)=>keys.includes(LEAD[ph][d])?LEAD[ph][d]:keys.find(k=>S[k]&&k!=='handstand')||keys[0]||LEAD[ph][d];
/* Session cards show the finished skill, not the step being trained. */
/* The moving version of a drawing. Tap to pause or play; it starts still for people who ask for less motion. */
const calm=matchMedia('(prefers-reduced-motion: reduce)'),demoName=on=>on?'Pause the demo':'Play the demo';
const showDemo=key=>`<button class="demo${calm.matches?' off':''}" data-a="demo" data-v="${key}" id="demo-${key.replace(/\W/g,'-')}" aria-label="${demoName(!calm.matches)}">${demo(key,!calm.matches)}</button>`;
const moving=(k,i)=>showDemo(S[k]?k+':'+i:(F[k]&&num(D.p.base[k])<1?k+'0':k)+':0'),exDemo=(id,lv)=>showDemo(`x-${id}:${lv}`),warmDemo=x=>showDemo(x.id.startsWith('easy-')?'easy:'+x.n:'w-'+x.id);
const figGoal=k=>fig(k,null,true).replace('viewBox="0 0 100 82"',`viewBox="${middle(drawing(k))-50} 0 100 82"`);
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),restLine=r=>r.kind==='bal'?'':`Rest ${clock(r.rest)} between sets`;
const sub=(k,r)=>!S[k]?r.name:`${S[k].n} · Step ${r.step+1}`;
function today(){const s=L.session(D),{keys,cuts}=L.fit(D,s),live=!!D.p.draft,w=L.week(D),star=lead1(s.ph,s.d,keys),mon=L.monday(Date.now()),sg=L.suggest(D),done=live?L.countSets(s):0,rested=!live&&D.h[0]&&same(D.h[0].at,Date.now());
  const wk=[...'MTWTFSS'].map((c,i)=>{const d=new Date(mon);d.setDate(d.getDate()+i);const on=[...D.h,...D.r].some(x=>same(x.at,d)),now=same(d,Date.now());return`<li class="${on?'on ':''}${now?'now':''}"${now?' aria-current="date"':''}><span>${c}</span><i>${on?ico('ok'):d.getDate()}</i></li>`}).join('');
  const plan=`${PLAN[s.ph][0]} · Week ${w} of 4`,start=btn('go',live?`Resume · ${done} set${done===1?'':'s'} done`:'Start session',rested?'':'pri');
  return`<div class="app in-v">${hero(rested?'Good work today':`Session ${AB[s.d]}`,{big:true,eye:day(Date.now()),sub:rested?`Next up: Session ${AB[s.d]} · ${plan}`:plan,art:figGoal(star),foot:`<p>Main focus: <b>${nameOf(star)}</b></p>${start}`})}
  <ul class="week over" aria-label="This week">${wk}</ul>${runRow()}
  ${rested?'<p class="note">You already trained today. A rest day before the next session helps your joints keep up.</p>':''}
  ${w===4?'<p class="note"><span><b>Lighter week.</b> Half the sets, and stop at the number. At the end, test your best on each skill.</span></p>':''}
  ${sg>D.p.phase&&!live?`<div class="note"><span><b>You’re ready for ${PLAN[sg][0]}.</b> Your numbers meet the targets for it.</span>${btn('phase','Switch plan','sml inv',sg)}</div>`:''}
  ${D.p.gear?'':`<div class="note"><span><b>What equipment do you have?</b> Tell us and each session will fit it.</span>${btn('gear','Choose my equipment','sml inv')}</div>`}
  <section class="sec"><div class="bar"><h2>Exercises</h2>${live?'':`<div class="chips" role="group" aria-label="Choose session">${AB.map((a,i)=>`<button class="chip" data-a="day" data-v="${i}" id="day-${i}" aria-pressed="${i===s.d}" aria-label="Session ${a}">${a}</button>`).join('')}</div>`}</div>
  <div class="list">${keys.map(k=>{const r=L.rx(D,k);return`<button class="it" data-a="info" data-v="${k}" id="i-${k}"><span class="th">${fig(k,r.step)}</span><span><b>${moveOf(k,r.step)}</b><br><span class="soft sm">${sub(k,r)}</span></span><span class="dose">${dose(r)}</span></button>`}).join('')}</div>${cutNote(cuts)}</section>
  <section class="sec"><h2>Before you start</h2><div class="list">${warmRow()}${kitRow(keys)}</div></section>${exList(L.extras(D,s))}</div>`}
/* Mobility and optional support work, as listed before a session. */
const exDose=r=>`${r.sets} × ${r.t}${r.unit==='s'?' s':''}`;
const exList=({mob,sup})=>[[mob,'Mobility','After your sets'],[sup,'Support work','Optional, at the end']].filter(x=>x[0].length).map(([ids,t,s])=>`<section class="sec"><div><h2>${t}</h2><p class="soft sm">${s}</p></div><div class="list">${ids.map(id=>{const r=L.exRx(D,id);return`<button class="row" data-a="exinfo" data-v="${id}" id="x-${id}"><span><b>${r.n}</b>${EX[id].lv?`<br><span class="soft sm">${EX[id].n} · ${r.own?'Every level passed':`Level ${r.lv+1} of ${EX[id].lv.length}`}</span>`:''}</span><span class="dose">${exDose(r)}</span></button>`}).join('')}</div></section>`).join('');
const exGoal=r=>r.pv?r.own?'You passed every level. This keeps it.':`Pass mark: ${word(r.pv,r.unit)}${r.side?' '+r.side:''} in one set.`:'';

/* ---------- Skills ---------- */
const seg=k=>`<div class="seg" role="img" aria-label="${L.idx(D,k)} of ${S[k].st.length} steps passed">${S[k].st.map((_,j)=>`<i class="${j<L.idx(D,k)?'d':j===L.idx(D,k)?'c':''}"></i>`).join('')}</div>`;
let filt='all';
/* The camera check loads only when it is opened. */
function enterForm(a){const me=C={},el=$('play');el.hidden=false;el.innerHTML='<div>'+hero('Opening the form check')+'</div>';
  import('./camera.js').then(m=>{if(C===me){C=m.formCheck({el,ico,hero,fig:(k,i)=>fig(k,i,true),beep,unlock,wake,leave:()=>go(formFrom)},a);el.querySelector('h1')?.focus({preventScroll:true})}}).catch(()=>{if(C===me){go(formFrom);toast('The form check didn’t load. Check your connection and try again.')}})}
let formFrom='skills';
const formRow='<button class="card row" data-a="form" id="form"><span><b>Form check</b> <span class="tag">Trial</span><br><span class="soft sm">Film push-ups, squats or a handstand and get a score</span></span>'+ico('go')+'</button>';
function skills(){const act=new Set(PLAN[D.p.phase][1].flat()),ks=KEYS.filter(k=>filt==='all'||(filt==='plan'?act.has(k):L.owned(D,k)));
  /* The hero shows the unfinished skill closest to done. */
  const near=KEYS.filter(k=>!L.owned(D,k)).sort((a,b)=>L.idx(D,b)/S[b].st.length-L.idx(D,a)/S[a].st.length)[0],left=near&&S[near].st.length-L.idx(D,near);
  return`<div class="app in-v">${hero('Skills',{big:true,sub:`${L.passed(D)} of ${L.TOTAL} steps passed`,art:figGoal(near||'planche'),foot:`<p>${near?`Closest to done: <b>${S[near].n}</b>, ${left} step${left===1?'':'s'} to go`:'<b>You own every skill</b>'}</p>`})}
  <div class="chips">${[['all','All'],['plan','In your plan'],['own','Owned']].map(([v,t])=>`<button class="chip" data-a="filt" data-v="${v}" id="f-${v}" aria-pressed="${filt===v}">${t}</button>`).join('')}</div>
  ${ks.length?`<div class="grid">${ks.map(k=>`<button class="sk card" data-a="skill" data-v="${k}" id="k-${k}">${fig(k)}<span><h3>${S[k].n}</h3><span class="soft sm">${L.owned(D,k)?'Owned':S[k].st[L.idx(D,k)][0]}</span></span>${seg(k)}</button>`).join('')}</div>`:'<p class="note">Pass every step of a skill and it shows up here.</p>'}
  ${formRow}</div>`}
function skill(k){const s=S[k],i=L.idx(D,k),own=L.owned(D,k),c=s.st[i],b=D.p.best[k+':'+i];
  return`<div class="app in-v">${hero(s.n,{bar:`<div class="bar"><button class="ico" data-a="back" id="back" aria-label="Back to skills">${ico('back')}</button></div>`,sub:own?'You own this skill. One light session a week keeps it.':`Step ${i+1} of ${s.st.length}`,art:figGoal(k),foot:seg(k)})}
  ${own?'':`<section class="sec card"><div><p class="soft sm">You’re on</p><h2>${c[0]}</h2><p>Pass mark: ${c[1]}</p></div><div class="two">${c[4]!=='bal'&&c[2]?btn('best',b==null?'Test my best':`Best: ${word(b,c[3])}`,'',k):''}${btn('up','I passed this','pri',k)}</div></section>`}
  <section class="sec"><h2>The ladder</h2><ol class="lad">${s.st.map((x,j)=>{const on=open===null?j===i:open===j;return`<li class="${j<i?'d':j===i?'c':''}"><span class="dot">${j<i?ico('ok'):j+1}</span><div class="body"><button class="st" data-a="step" data-v="${j}" id="st-${j}" aria-expanded="${on}"><b>${x[0]}</b><br><span class="soft sm">Pass: ${x[1]}</span></button>${on?`<div class="sec"><div class="f160">${moving(k,j)}</div><p><b>Train:</b> ${x[7]}</p>${kit(k,j)}${cues(k,j)}</div>`:''}</div></li>`}).join('')}</ol></section>
  ${FOR[k].filter(id=>EX[id].lv).map(id=>`<section class="sec"><div><h2>${EX[id].n}</h2><p class="soft sm">Mobility for this skill. Tap a level to start from it.</p></div><div class="list">${EX[id].lv.map((x,j)=>`<button class="row" data-a="moblv" data-v="${id}:${j}" id="ml-${id}-${j}"${j===D.p.mob[id]?' aria-current="step"':''}><span><b>${x.n}</b><br><span class="soft sm">Pass: ${word(x.pv,x.unit)}${x.side?' '+x.side:''}</span></span>${j<D.p.mob[id]?ico('ok'):j===D.p.mob[id]?'<span class="acc dose">Now</span>':''}</button>`).join('')}</div></section>`).join('')}${FOR[k].some(id=>!EX[id].lv)?`<section class="sec"><div><h2>Support work</h2><p class="soft sm">Optional, at the end of a session.</p></div><div class="list">${FOR[k].filter(id=>!EX[id].lv).map(id=>`<button class="row" data-a="exinfo" data-v="${id}" id="x-${id}"><b>${EX[id].n}</b><span class="dose">${exDose(L.exRx(D,id))}</span></button>`).join('')}</div></section>`:''}${i?btn('down','Go back one step','',k):''}</div>`}

/* ---------- Run ---------- */
const runner='<svg class="fig" viewBox="0 0 100 82" aria-hidden="true"><path class="gear" d="M6 78H94"/><path class="far" d="M55 25L38 29L33 41"/><path d="M55 25L46 46L64 54L57 73M46 46L36 62L17 59M55 25L67 37L79 30"/><circle class="head" cx="62" cy="12" r="7"/></svg>';
const kmOf=n=>n.toLocaleString(undefined,{maximumFractionDigits:2})+' km',spot=(id,i)=>{const{w,r}=R.at(i);return`Week ${w+1}, run ${r+1}`};
const runLine=x=>[clock(x.sec)+' running',x.km?kmOf(x.km):''].filter(Boolean).join(' · ');
const runItem=x=>`<button class="row" data-a="runlog" data-v="${x.id}" id="l-${x.id}"><span><b>${day(x.at)}</b><br><span class="soft sm">Run · ${runLine(x)}</span></span>${ico('go')}</button>`;
function runRow(){const p=D.p.run,live=p?.live,ran=D.r[0]&&same(D.r[0].at,Date.now());
  const[t,s]=!p?['Running','Pick a program, from your first run to 10 km']:live?['Resume your run',R.describe(R.spec(D))]:R.finished(D)?[`${R.PROGRAMS[p.id].n} finished`,'Choose what to run next']:ran?['Run done today',`Next: ${R.describe(R.spec(D))}`]:[`Next run · Week ${R.at(p.i).w+1}`,R.describe(R.spec(D))];
  return`<button class="card it" data-a="${live?'runlive':'runtab'}" id="runrow"><span class="th">${runner}</span><span><b>${t}</b><br><span class="soft sm">${s}</span></span>${ico('go')}</button>`}
const progList=()=>`<div class="sec">${Object.entries(R.PROGRAMS).map(([id,p])=>`<button class="opt" data-a="runprog" data-v="${id}" id="rp-${id}"><b>${p.n}</b><span class="soft sm">${p.d}. ${p.loop?'No end date':p.weeks.length+' weeks'}, 3 runs a week.</span></button>`).join('')}</div>`;
let wkOpen=null;
function run(){const p=D.p.run,done=p&&R.finished(D),g=p&&R.PROGRAMS[p.id],km=D.r.reduce((n,x)=>n+x.km,0),tail=D.r.length?`<section class="sec"><h2>Your running</h2><div class="stats card"><div><b>${D.r.length}</b><span class="soft sm">run${D.r.length===1?'':'s'}</span></div><div><b>${Math.floor(R.longest(D)/60)}</b><span class="soft sm">longest, min</span></div><div><b>${km?Math.round(km*10)/10:'0'}</b><span class="soft sm">km logged</span></div></div>${[5,10].map(k=>R.best(D,k)?`<p><b>Best ${k} km:</b> ${clock(R.best(D,k))}</p>`:'').join('')}<div class="list">${D.r.slice(0,5).map(runItem).join('')}</div></section>`:'';
  if(!p||done)return`<div class="app in-v">${hero(done?`${g.n} finished`:'Run',{big:true,sub:done?'Well run. Pick what comes next.':'Pick a program. You can start at the week you’re already on.',art:runner})}${progList()}${tail}</div>`;
  const s=R.spec(D),{w,r}=R.at(p.live?p.live.i:p.i),m=R.total(s),op=wkOpen??w;
  return`<div class="app in-v">${hero(`Run ${r+1} of 3`,{big:true,sub:`${g.n} · Week ${w+1}${g.loop?'':` of ${g.weeks.length}`}`,art:runner,foot:`<p><b>${R.describe(s)}</b><br>5 min walk before and after${m?`, ${m} min in all`:''}</p>${btn(p.live?'runlive':'runstart',p.live?'Resume run':'Start run','pri')}`})}
  <div class="over"><p>${R.tip(s)}</p><p class="soft sm">Best on a day without a strength session. On the same day, do your strength session first.</p></div>
  <section class="sec"><h2>The program</h2><ol class="lad">${g.weeks.map((x,j)=>{const on=op===j;return`<li class="${j<w?'d':j===w?'c':''}"><span class="dot">${j<w?ico('ok'):j+1}</span><div class="body"><button class="st" data-a="rweek" data-v="${j}" id="rw-${j}" aria-expanded="${on}"><b>Week ${j+1}</b><br><span class="soft sm">${[...new Set(x.map(R.describe))].join('; ')}</span></button>${on?`<div class="list">${x.map((y,q)=>{const i=j*3+q;return`<button class="row" data-a="runat" data-v="${i}" id="ra-${i}"><span><b>Run ${q+1}</b><br><span class="soft sm">${R.describe(y)}</span></span>${i<p.i?ico('ok'):i===p.i?'<span class="acc dose">Next</span>':ico('go')}</button>`}).join('')}</div>`:''}</div></li>`}).join('')}</ol>${btn('runpick','Change program')}</section>${tail}</div>`}

/* The guided run. The clock is saved, so a closed or locked phone comes back to the right place. */
const PART={warm:['Warm-up walk','Walk briskly'],run:['Run','Easy pace, you can still talk'],fast:['Fast','Hard but steady'],easy:['Easy','Walk or jog slowly'],walk:['Walk','Get your breath back'],cool:['Cool-down walk','Slow down and breathe']};
const hard=k=>k==='run'||k==='fast';
function enterRun(){G={j:R.where(D).j,lock:false};wake(true)}
function playRun(){const el=$('play');el.hidden=false;if(G.rec)return void(el.innerHTML=runDone());
  const{ps,j}=R.where(D);if(j<0)return endRun();const l=D.p.run.live,p=ps[j],s=R.spec(D),nx=ps[j+1],ends=p.len===Infinity,rn=ps.filter(x=>hard(x.k)),at=rn.indexOf(p);
  el.innerHTML=`<div class="${hard(p.k)?'':'rest'}">${hero(`${PART[p.k][0]}${at>=0&&rn.length>1?` ${at+1} of ${rn.length}`:''}`,{sub:PART[p.k][1],bar:`<div class="bar"><button class="ico" data-a="runstop" id="runstop" aria-label="Pause or end run"${G.lock?' disabled':''}>${ico('x')}</button><div class="seg" role="img" aria-label="Part ${j+1} of ${ps.length}">${ps.map((_,q)=>`<i class="${q<j?'d':q===j?'c':''}"></i>`).join('')}</div></div>`})}
  <div class="mid"><div class="ring rt">${ring((hard(p.k)?'f':'g')+' t',ends?1:0)}<div class="in"><span class="soft" id="tl"></span><span class="big" id="tv" role="timer"></span><span class="soft">${ends?`of ${p.km} km`:'left'}</span></div></div><p class="effort">${nx?`Then: ${nx.len===Infinity?`run ${nx.km} km`:`${PART[nx.k][0].toLowerCase()}, ${clock(nx.len)}`}`:'Last part'}</p></div>
  ${G.lock?`<div class="sec"><button class="btn inv" id="unlock">Hold to unlock</button><p class="soft sm mid-t">Taps are ignored, so the phone is safe in a pocket.</p></div>`:`<div class="sec">${ends?btn('runskip',`I reached ${p.km} km`,'pri'):''}<div class="two">${l.t0?btn('runpause','Pause'):btn('runresume','Resume','pri')}${ends?btn('runlock','Lock taps','inv'):btn('runskip','Skip part')}</div>${ends?'':btn('runlock','Lock taps','inv')}<p class="soft sm mid-t">Keep this screen open to hear the signals.</p></div>`}</div>`;tickRun()}
function tickRun(){if(!G||G.rec||!$('tv'))return;const l=D.p.run?.live;if(!l)return;const w=R.where(D);
  if(w.j!==G.j){const late=w.j<0?0:w.into;G.j=w.j;if(late<5)signal(w.j<0?'end':w.ps[w.j].k);return play()}
  const p=w.ps[w.j],ends=p.len===Infinity;$('tv').textContent=clock(ends?Math.floor(w.into):Math.ceil(w.left));$('tl').textContent=l.t0?'':'Paused';
  if(!ends){const f=w.left/p.len;$('arc').style.strokeDashoffset=RND*(1-f);$('arc').style.opacity=1}}
/* Three beeps to run, one to walk, five at the end. */
const signal=k=>beep(hard(k)?3:k==='end'?5:1);
function endRun(){const rec=R.finish(D);if(!rec){save();G=null;wake(false);go('run');return toast('Nothing saved: less than 30 seconds of running')}
  save(rec.id);G={rec};wake(false);play();$('play').scrollTop=0;$('play').querySelector('h1')?.focus({preventScroll:true})}
function runDone(){const x=G.rec,p=D.p.run,fin=R.finished(D),km=R.flat(x.run)[x.i].km;
  return`<div>${hero(fin?`${R.PROGRAMS[x.run].n} finished`:x.ok&&km?`${km} km done`:'Run done',{big:true,art:runner})}
  <div class="stats pair over"><div><b>${clock(x.sec)}</b><span class="soft sm">running</span></div><div><b>${x.min}</b><span class="soft sm">minutes in all</span></div></div>
  <div class="sec grow"><h2>How did it feel?</h2>${pick('runfeel',[['easy','Easy'],['good','Good'],['hard','Too hard']],x.feel,'How did it feel')}
  <div class="row"><label for="runkm">Distance in km<br><span class="soft sm">Optional, from your watch or phone</span></label><input class="inp km" id="runkm" type="number" inputmode="decimal" min="0" max="200" step="0.01" value="${x.km||''}"></div>
  <p class="note" role="status"><span>${fin?'You reached the end of this program. Pick your next one on the Run tab.':p.i===x.i&&!R.PROGRAMS[p.id].loop||p.i===x.i&&(!x.ok||x.feel==='hard')?`<b>Same run again next time.</b> ${x.ok?'Repeat it until it feels manageable.':'Finish all the running parts to move on.'}`:`<b>Next: ${spot(p.id,p.i)}.</b> ${R.describe(R.spec(D))}. Rest a day first.`}</span></p></div><div class="dock">${btn('runclose','Done','pri')}</div></div>`}

/* ---------- Muscle map ---------- */
let mapOf=null,muscle=null,mapAll=false;
const setsOf=n=>`${n} set${n===1?'':'s'}`;
function muscles(){const wk=recent(D,7),any=l=>Object.values(l).some(m=>m.n),on=mapOf||(any(wk)?'7':'next'),l=on==='7'?wk:on==='30'?recent(D,30):upcoming(D),sh=shade(l),
  ids=Object.keys(M).sort((a,b)=>l[b].n-l[a].n),none=ids.filter(i=>!l[i].n).map(i=>M[i].toLowerCase()),p=muscle&&l[muscle];
  const said=!any(l)?`No sessions in the last ${on} days.`:p?`<b>${M[muscle]}: ${p.n?setsOf(p.n):on==='next'?'not in this one':'not trained'}</b>${p.n?`<br><span class="soft sm">${Object.entries(p.by).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${nameOf(k)} ${n}`).join(', ')}</span>`:''}`:'Tap a muscle to see what trains it.';
  return`<section class="card sec"><h2>Muscles</h2>${pick('map',[['7','7 days'],['30','30 days'],['next',D.p.draft?'This session':'Next session']],on,'What the map shows')}
  <div class="men">${bodyMap(sh,muscle)}</div><div class="key soft sm" aria-hidden="true"><span>Less</span>${[1,2,3,4].map(i=>`<i class="m${i}"></i>`).join('')}<span>More</span></div>
  <p class="said" role="status">${said}</p>${any(l)?`${none.length?`<p class="soft sm">${on==='next'?'Not in this one':'Not trained'}: ${none.join(', ')}.</p>`:''}<button class="link" data-a="mapall" id="mapall" aria-expanded="${mapAll}">${mapAll?'Hide the list':'See every muscle'}</button>${mapAll?`<div class="list">${ids.map(i=>`<button class="row mus" data-a="muscle" data-v="${i}" id="mu-${i}" aria-pressed="${muscle===i}"><span><i class="m${sh[i]}"></i><b>${M[i]}</b></span><span class="dose">${setsOf(l[i].n)}</span></button>`).join('')}</div><p class="soft sm">A muscle that helps gets half a set. Two minutes of balance practice count as one set.</p>`:''}`:''}</section>`}

/* ---------- Progress ---------- */
function progress(){const all=[...D.h,...D.r].sort((a,b)=>b.at-a.at),w=L.weeks(D),mx=Math.max(3,...w.map(x=>x.n)),st=L.streak(D);
  const now=w.at(-1).n,chart=`<div class="bars" role="img" aria-label="Workouts per week, last 8 weeks: ${w.map(x=>x.n).join(', ')}">${w.map((x,i)=>`<div class="${i===7?'cur':x.n?'has':''}"><i style="height:${Math.max(6,x.n/mx*100)}%">${x.n||''}</i><span>${i===7?'Now':x.from.toLocaleDateString(undefined,{day:'numeric',month:'numeric'})}</span></div>`).join('')}</div>`;
  return`<div class="app in-v">${hero('Progress',{big:true,sub:`${now} workout${now===1?'':'s'} this week`,foot:chart})}
  <div class="stats card"><div><b>${D.h.length+D.r.length}</b><span class="soft sm">workout${D.h.length+D.r.length===1?'':'s'}</span></div><div><b>${st}</b><span class="soft sm">week streak</span></div><div><b>${L.passed(D)}</b><span class="soft sm">steps passed</span></div></div>
  ${muscles()}
  ${D.h.some(s=>s.items.some(i=>i.w!=null))?`<section class="sec"><h2>Added weight</h2><div class="list">${Object.keys(X).filter(k=>X[k].w).map(k=>{const a=D.h.flatMap(s=>s.items).filter(i=>i.k===k);return a.length?`<div class="it"><span class="th">${fig(k)}</span><span><b>${X[k].n}</b><br><span class="soft sm">Started at ${a.at(-1).w} kg</span></span><span class="dose">${Math.max(...a.map(i=>i.w))} kg</span></div>`:''}).join('')}</div></section>`:''}
  ${D.p.ms.length?`<section class="sec"><h2>Steps passed</h2><div class="list">${D.p.ms.slice(0,8).map(m=>`<div class="it"><span class="th">${fig(m.k,m.step)}</span><span><b>${S[m.k].st[m.step][0]}</b><br><span class="soft sm">${S[m.k].n}</span></span><span class="soft sm">${new Date(m.at).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</span></div>`).join('')}</div></section>`:''}
  <section class="sec"><h2>History</h2>${all.length?`<div class="list">${all.slice(0,shown).map(s=>s.run?runItem(s):`<button class="row" data-a="log" data-v="${s.id}" id="l-${s.id}"><span><b>${day(s.at)}</b><br><span class="soft sm">${s.items.map(i=>moveOf(i.k,i.step)).filter((n,i,a)=>a.indexOf(n)===i).join(', ')||'Mobility and support work'}</span></span>${ico('go')}</button>`).join('')}</div>${all.length>shown?btn('more','Show more'):''}`:`<p class="note">Your finished sessions and runs show up here.</p>`}</section></div>`}
let shown=15;

/* ---------- You ---------- */
const stepper=(id,label,v,sub='')=>`<div class="row"><label for="${id}">${label}${sub?`<br><span class="soft sm">${sub}</span>`:''}</label><div class="stp"><button data-a="nud" data-v="${id}" data-d="-1" aria-label="Less ${label}">−</button><input id="${id}" type="number" inputmode="numeric" min="0" max="300" value="${v}"><button data-a="nud" data-v="${id}" data-d="1" aria-label="More ${label}">+</button></div></div>`;
const pick=(a,opts,v,l)=>`<div class="chips" role="group" aria-label="${l}">${opts.map(([x,t])=>`<button class="chip" data-a="${a}" data-v="${x}" id="${a}-${x}" aria-pressed="${String(x)===String(v)}">${t}</button>`).join('')}</div>`;
function you(){return`<div class="app in-v">${hero('You',{big:true,sub:`${PLAN[D.p.phase][0]} · Week ${L.week(D)} of 4`,art:figGoal(LEAD[D.p.phase][0])})}
  ${accounts?`<section class="card sec">${user?`<div><h2>Your account</h2><p class="soft" style="overflow-wrap:anywhere">${esc(user.email)}</p></div><p>${state.saved?'Everything is saved to your account.':state.problem?'Saved on this phone. It goes to your account when you’re back online.':'Saving'}</p><div class="two">${btn('signout','Sign out')}${btn('delacc','Delete account')}</div>`:`<div><h2>Keep your training safe</h2><p class="soft">Create an account to use the app on any phone and never lose a session.</p></div>${btn('acct','Create account or sign in','pri')}`}</section>`:''}
  <section class="sec"><div><h2>Your plan</h2><p class="soft">${D.p.phase===L.suggest(D)?'This plan fits your current level.':`Suggested for your level: ${PLAN[L.suggest(D)][0]}.`}</p></div><select class="inp" id="phsel" aria-label="Your plan">${Object.entries(PLAN).map(([p,v])=>`<option value="${p}"${p===D.p.phase?' selected':''}>${v[0]}</option>`).join('')}</select></section>
  <section class="sec"><div><h2>Foundations</h2><p class="soft">Your best strict set. Phase 2 opens when you meet every target.</p></div><div class="list">${Object.keys(F).map(k=>stepper('base-'+k,F[k].n,num(D.p.base[k]),'Target '+F[k].goal)).join('')}</div></section>
  <section class="sec"><h2>Equipment</h2><div class="list"><button class="row" data-a="gear" id="mygear"><span><b>What I have</b><br><span class="soft sm">${D.p.gear?D.p.gear.map(k=>ITEMS[k][0]).join(', ')||'No equipment':'Not set, so nothing is left out'}</span></span>${ico('go')}</button></div></section>
  <section class="sec"><h2>Appearance</h2>${pick('theme',[['auto','Match phone'],['light','Light'],['dark','Dark']],prefs.theme,'Appearance')}</section>
  <section class="sec"><h2>Timer sounds</h2>${pick('sound',[[true,'On'],[false,'Off']],prefs.sound,'Timer sounds')}</section>
  <section class="sec"><h2>Training data</h2><div class="list"><button class="row" data-a="retest" id="retest"><b>Retake the level test</b>${ico('go')}</button><button class="row" data-a="block" id="block"><span><b>Restart the 4-week block</b><br><span class="soft sm">You’re in week ${L.week(D)}</span></span>${ico('go')}</button><button class="row" data-a="export" id="export"><b>Download a backup</b>${ico('go')}</button><button class="row" data-a="import" id="import"><b>Bring in a backup or transfer code</b>${ico('go')}</button></div></section>
  <p class="soft sm">Stop and step back a level if a joint hurts, and see a doctor if it persists. This app is general training information, not medical advice.</p></div>`}

/* ---------- Welcome and level test ---------- */
function welcome(){return`<div class="app flow in-v">${hero('Learn to move your own bodyweight',{cls:'full',art:fig('planche'),foot:'<p>Ten skills from pistol squat to planche. One clear step at a time, with running programs alongside.</p>'})}
  <div class="sec">${btn('begin','Find my level','pri')}${accounts?btn('signin','I have an account'):''}${btn('import','I have a transfer code')}</div></div>`}
const guess=(k,b)=>({muscleup:b.pull>=5,backlever:b.pull>=5,frontlever:b.pull>=8,onearm:b.pull>=12,planche:b.push>=20}[k]?1:0);
function level(){const n=KEYS.length+2,i=ob.i,bar=`<div class="bar"><button class="ico" data-a="obback" id="obback" aria-label="Back">${ico('back')}</button><div class="seg" role="img" aria-label="Part ${Math.min(i+1,n)} of ${n}">${[...Array(n)].map((_,j)=>`<i class="${j<i?'d':j===i?'c':''}"></i>`).join('')}</div></div>`;
  if(i===0)return`<div class="app flow in-v">${hero('Your best strict set',{bar,sub:'Full range, no swinging. Leave 0 if you can’t do one yet.',art:fig('pull',null,true)})}<div class="card list">${Object.keys(F).map(k=>stepper('ob-'+k,F[k].n,num(ob.base[k]))).join('')}</div><div class="grow"></div><div class="dock">${btn('obnext','Continue','pri')}</div></div>`;
  if(i===n-1)return`<div class="app flow in-v">${hero('What do you have?',{bar,sub:'Tick everything you can use, at home, a park or a gym. Your sessions will fit it.'})}<div class="sec grow">${gearList(ob.gear)}</div><div class="dock">${btn('obgear',ob.gear.length?'Continue':'I have no equipment','pri')}</div></div>`;
  if(i<n){const k=KEYS[i-1],v=ob.steps[k]??guess(k,ob.base),o=(j,t,d)=>`<button class="opt${j?' pic':''}" role="radio" aria-checked="${v===j}" data-a="obpick" data-v="${j}" id="op-${j}"><span><b>${t}</b><br><span class="soft sm">${d}</span></span>${j?fig(k,j-1):''}</button>`;
    return`<div class="app flow in-v">${hero(S[k].n,{bar,sub:'Pick the hardest one you can do now.',art:figGoal(k)})}<div class="sec tight" role="radiogroup" aria-label="${S[k].n}">${o(0,'None yet','Start from the first step')}${S[k].st.map((x,j)=>o(j+1,x[0],x[1])).join('')}</div></div>`}
  const t={p:{...clone(D.p),steps:ob.steps,base:ob.base,gear:ob.gear},h:[]},sg=L.suggest(t);
  return`<div class="app flow in-v">${hero('Your starting point',{bar,sub:`Suggested plan: ${PLAN[sg][0]}`,art:figGoal(LEAD[sg][0])})}<div class="sec grow"><div class="list">${KEYS.map(k=>`<div class="it"><span class="th">${fig(k,Math.min(ob.steps[k],S[k].st.length-1))}</span><span><b>${S[k].n}</b><br><span class="soft sm">${S[k].st[ob.steps[k]]?.[0]||'Owned'}</span></span><span class="dose soft">${ob.steps[k]}/${S[k].st.length}</span></div>`).join('')}</div></div><div class="dock">${btn('obdone',ob.again?'Save my level':'Start training','pri')}</div></div>`}

/* ---------- Account ---------- */
let mode='up';
function account(){return`<div class="app flow in-v">${hero(mode==='up'?'Create your account':'Welcome back',{bar:`<div class="bar"><button class="ico" data-a="acback" id="acback" aria-label="Back">${ico('back')}</button></div>`,sub:mode==='up'?'Your workouts are private to you and follow you to any phone.':'Sign in to get your training back.'})}
  <form id="acform" class="sec"><div class="fld"><label for="email">Email</label><input class="inp" id="email" type="email" autocomplete="email" required></div><div class="fld"><label for="pw">Password</label><input class="inp" id="pw" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}" minlength="8" required aria-describedby="pwh">${mode==='up'?'<span class="soft sm" id="pwh">At least 8 characters. Check your email address, because we don’t send a confirmation.</span>':''}</div><p class="err" id="acerr" role="alert" hidden></p><button class="btn pri" id="acgo">${mode==='up'?'Create account':'Sign in'}</button></form>
  <div class="sec">${btn('mode',mode==='up'?'I already have an account':'Create a new account')}${mode==='in'?btn('forgot','Forgot password'):''}</div></div>`}

/* ---------- Workout ---------- */
let lock=null,audio=null;
const wake=async on=>{try{if(on&&!lock){lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>{lock=null}}else if(!on){await lock?.release();lock=null}}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(W||G))wake(true)});
/* Opening audio can pause the phone's music, so do it only when a timer may beep, and ask iOS to mix with other apps. */
const unlock=()=>{if(!prefs.sound)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient';audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}};
const beep=(n=1)=>{if(!prefs.sound)return;try{for(let i=0;i<n;i++){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.22;o.frequency.value=i===n-1&&n>1?1040:780;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.17)}navigator.vibrate?.(n>1?[90,60,90]:60)}catch{}};
const pages=()=>['warm',...L.keysOf(D,D.p.draft),...L.tail(D)];
const logOf=k=>D.p.draft.log[k]||[];
function enter(){if(!D.p.draft){D.p.draft={ph:D.p.phase,d:D.p.next,at:Date.now(),log:{},tick:{},done:[],x:{}};save()}
  const d=D.p.draft,ks=L.keysOf(D,d);let p=0;if(d.tick.warm||L.countSets(d)){p=ks.findIndex(k=>L.nextSet(D,k)>=0)+1||ks.length+1}
  W={p,sel:null,val:null,t:null,amt:{},asked:new Set(),end:null};wake(true)}
const RND=2*Math.PI*132;
const ring=(cls,f)=>`<svg class="r" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="132"/><circle id="arc" class="${cls}" cx="150" cy="150" r="132" stroke-dasharray="${RND}" stroke-dashoffset="${RND*(1-f)}"${f<=0?' style="opacity:0"':''}/></svg>`;
function play(){const el=$('play');if(C)return;if(G)return playRun();if(!W){el.hidden=true;return}el.hidden=false;
  if(W.end)return void(el.innerHTML=summary());
  const pg=pages(),p=pg[W.p],top=`<div class="bar"><button class="ico" data-a="pause" id="pause" aria-label="Pause or end session">${ico('x')}</button><div class="seg" role="img" aria-label="Part ${W.p+1} of ${pg.length}">${pg.map((_,j)=>`<i class="${j<W.p?'d':j===W.p?'c':''}"></i>`).join('')}</div></div>`;
  const back=W.p?btn('pg','Back','','-1'):'';
  if(p==='mob'||p==='support')return void(el.innerHTML=after(p,top,back,W.p===pg.length-1),tickT());
  if(p==='warm'){const d=D.p.draft,wu=warmup(D),tick=(id,t,s,n)=>`<button class="tick" role="checkbox" aria-checked="${!!d.tick[id]}" data-a="tick" data-v="${id}" id="t-${id}"><i>${ico('ok')}</i><span><b>${t}</b>${n?` · <span class="dose sm">${n}</span>`:''}<br><span class="soft">${s}</span></span></button>`;
    el.innerHTML=`<div>${hero('Warm up',{bar:top,sub:`About ${wu.min} minutes, matched to today’s exercises. Nothing here should feel hard.`})}<div class="list card">${kitRow(L.keysOf(D,d))}</div><div class="sec grow"><div class="list">${p==='warm'?wu.items.map(x=>`<div class="wu">${tick('w-'+x.id,x.n,x.how+forUse(x),x.dose)}<div class="show">${warmDemo(x)}${watchBtn(x)}</div></div>`).join(''):ks.map(k=>tick('sup-'+k,S[k].n,S[k].sup+(EXTRA[k]||[]).filter(n=>!met(D.p.gear,n)).map(n=>` You don’t have the equipment (${ITEMS[n.of[0]][0].toLowerCase()}), so skip this one.`).join(''))).join('')}</div></div><div class="two dock">${p==='warm'?btn('warmed','I’m warm, let’s go','pri'):back+btn('finish','Finish','pri','',n?'':'disabled')}</div></div>`;return}
  const k=p,r=L.rx(D,k),l=logOf(k),ns=L.nextSet(D,k),cur=W.sel??ns,n=Math.max(r.sets,l.length),done=l.filter(v=>v!=null).length,t=W.t,ed=W.sel!=null&&l[W.sel]!=null;
  const v=W.val??(ed?l[W.sel]:r.t);let mid,foot;
  if(t){mid=`<div class="ring">${ring('f t',t.m==='hold'?0:1)}<div class="in"><span class="big" id="tv" role="timer"></span><span class="soft" id="tl"></span></div></div>`;
    foot=t.m==='rest'?btn('plus','+30 s')+btn('skip','Skip rest','inv'):btn('stop','Stop','pri')}
  else if(cur<0){mid=`<div class="ring">${ring('g',1)}<div class="in"><span class="big">${done}</span><span class="soft">set${done===1?'':'s'} done</span></div></div>`;foot=btn('addset','Add a set')+btn('pg',W.p===pg.length-L.tail(D).length-1?'Continue':'Next','pri','1')}
  else{mid=`<div class="ring">${ring('g',done/n)}<div class="in"><span class="soft">${ed?'Edit set':'Set'} ${cur+1} of ${n}</span><span class="big">${v}</span><span class="soft">${r.unit==='s'?'seconds':r.unit==='min'?'minutes':v===1?'rep':'reps'}${r.side?' '+r.side:''}</span></div></div><div class="adj"><button data-a="adj" data-v="-1" id="adj-dn" aria-label="Less">−</button><span class="soft sm">Adjust</span><button data-a="adj" data-v="1" id="adj-up" aria-label="More">+</button></div>`;
    if(r.w!=null&&!ed)mid+=`<div class="stp" role="group" aria-label="Added weight"><button data-a="kg" data-v="-2.5" id="kg-dn" aria-label="Less weight">−</button><b class="dose">${r.w} kg added</b><button data-a="kg" data-v="2.5" id="kg-up" aria-label="More weight">+</button></div>`;
    foot=ed?btn('clr','Clear set')+btn('logset','Save','pri'):r.kind==='hold'?btn('logset',`Log ${v} s`)+btn('hold','Start hold','pri'):r.kind==='bal'?btn('logset',`Log ${v} min`)+btn('prac','Start timer','pri'):btn('logset',`Log ${word(v,r.unit)}`,'pri')}
  el.innerHTML=`<div class="${t?.m==='rest'?'rest':''}"><header class="hero pair">${top}<div class="hp"><div class="ht"><h1 tabindex="-1">${moveOf(k,r.step)}</h1><div><p>${sub(k,r)}</p><p class="soft sm">${r.kind==='bal'?r.how+'. ':''}${r.goal}</p><p class="soft sm">${[restLine(r).replace(' between sets',''),kitLine(k,r.step)].filter(Boolean).join(' · ')}</p></div></div><div class="art">${moving(k,r.step)}</div></div></header>
  <div class="mid">${r.warn?`<p class="note sm">${r.warn}</p>`:''}${L.passing(D,k)==='yes'?`<p class="note sm"><span><b>You passed this step.</b> ${S[k].st[r.step+1]?`Next time: ${S[k].st[r.step+1][0]}.`:'You own this skill.'}</span></p>`:''}${cur>=0&&!ed&&t?.m!=='rest'?`<p class="effort">${r.effort}</p>`:''}${mid}<div class="sets" aria-label="Sets">${[...Array(n)].map((_,i)=>`<button class="${l[i]!=null?'on ':''}${i===cur&&!t?'sel':''}" data-a="sel" data-v="${i}" id="s-${i}" aria-label="Set ${i+1}: ${l[i]!=null?word(l[i],r.unit)+' done':'to do'}">${l[i]??r.t}</button>`).join('')}</div></div>
  <div><div class="two">${foot}</div>${t?'':`<div class="bar">${W.p?'<button class="link soft" data-a="pg" data-v="-1" id="pgb">Previous</button>':''}<button class="link" data-a="info" data-v="${k}" id="how">How to do it</button>${cur>=0?'<button class="link soft" data-a="pg" data-v="1" id="pgn">Skip</button>':''}</div>`}</div></div>`;tickT()}
/* Mobility or support work: tap a set to log it, or let the timer log it. */
function after(p,top,back,last){const d=D.p.draft,ids=L.extras(D)[p==='mob'?'mob':'sup'],t=W.t;
  const card=id=>{const r=L.exRx(D,id),l=d.x?.[id]||[],v=W.amt[id]??r.t,on=t?.id===id,n=Math.max(r.sets,l.length);return`<div class="card ex"><div class="exh"><div><h3>${r.n}</h3><p class="soft sm">${exDose(r)}${r.side?' '+r.side:''}</p><p>${r.how}</p></div><div class="show">${exDemo(id,r.lv||0)}${watchBtn(r)}</div></div>${r.lack?`<p class="note sm">You don’t have the equipment (${r.lack.toLowerCase()}), so skip this one.</p>`:`${r.pv?`<p class="soft sm">${!r.own&&Math.max(0,...l)>=r.pv?'<b>Level passed.</b> '+(EX[id].lv[r.lv+1]?'The next one starts next time.':'That was the last one.'):exGoal(r)}</p>`:''}
    <div class="exl"><div class="sets" role="group" aria-label="Sets of ${r.n}">${[...Array(n)].map((_,i)=>`<button class="${l[i]!=null?'on':''}" data-a="tap" data-v="${id}:${i}" id="tap-${id}-${i}" aria-pressed="${l[i]!=null}" aria-label="Set ${i+1}: ${word(l[i]??v,r.unit)}${l[i]!=null?' done':''}">${l[i]??v}</button>`).join('')}</div><div class="exa"><button data-a="amt" data-v="${id}:-1" id="amt-${id}--1" aria-label="Less, ${r.n}">−</button><span class="soft sm">${r.unit==='s'?'sec':'reps'}</span><button data-a="amt" data-v="${id}:1" id="amt-${id}-1" aria-label="More, ${r.n}">+</button></div></div>
    ${r.unit!=='s'?'':on?`<div class="exh"><p class="dose" role="timer"><span id="tl"></span> <span id="tv"></span></p><button class="link" data-a="stop" id="b-stop">Stop</button></div>`:l.filter(x=>x!=null).length<r.sets?`<button class="link" data-a="extime" data-v="${id}" id="ext-${id}">Start ${v} s timer</button>`:''}`}</div>`};
  return`<div>${hero(p==='mob'?'Mobility':'Support work',{bar:top,sub:`${p==='mob'?'Part of your plan, because these skills depend on it. Stretch gently, never into pain.':'Optional. Do these if you have the energy.'} Tap a set when it’s done.`})}<div class="sec grow">${ids.map(card).join('')}</div><div class="two dock">${back}${last?btn('finish','Finish','pri','',L.countSets(d)?'':'disabled'):btn('pg','Continue','pri','1')}</div></div>`}
/* The stretch timer: 5 s to get ready, the hold, and the same again for the second side. */
function tickEx(t,e){const lap=5+t.len,side=t.two&&e>=lap?1:0,left=(side+1)*lap-e,hold=left<=t.len;
  if(e>=lap*(t.two?2:1)){W.t=null;beep(3);const l=D.p.draft.x?.[t.id]||[];let i=0;while(l[i]!=null)i++;L.tapSet(D,t.id,i,t.len);save();return play()}
  const at=side*2+(hold?1:0);if(at!==t.a){if(t.a!=null)beep(hold?1:2);t.a=at}
  $('tl').textContent=(hold?'Hold':side?'Switch sides':'Get ready')+(t.two&&hold?side?', second side':', first side':'');$('tv').textContent=Math.ceil(hold?left:left-t.len)+' s'}
function tickT(){const t=W?.t;if(!t||!$('tv'))return;if(t.m==='ex')return tickEx(t,(Date.now()-t.t0)/1000);const e=(Date.now()-t.t0)/1000,arc=f=>{$('arc').style.strokeDashoffset=RND*(1-Math.max(0,Math.min(1,f)));$('arc').style.opacity=f>0?1:0};
  if(t.m==='hold'){const s=Math.floor(e-3);if(s<0){$('tv').textContent=Math.ceil(3-e);$('tl').textContent='Get into position';arc(0)}else{if(!t.a){t.a=1;beep()}$('tv').textContent=s;$('tl').textContent=s>=t.goal?'Target reached':`Hold for ${t.goal} s`;arc((e-3)/t.goal);if(s>=t.goal&&t.a===1){t.a=2;beep(2)}}return}
  const left=Math.ceil(t.len-e);if(left<=0){W.t=null;beep(3);if(t.m==='prac')log(t.k,t.i,Math.round(t.len/60));else play();return}
  $('tv').textContent=clock(left);$('tl').textContent=t.m==='rest'?(t.next||'Rest'):'Balance practice';arc((t.len-e)/t.len)}
setInterval(()=>G?tickRun():tickT(),200);
const nameable=k=>!!(S[k]||F[k]||X[k]);
/* Save a set, start the rest, and move on by itself once the exercise has no sets left. */
function log(k,i,v){const r=L.rx(D,k),l=logOf(k).slice();while(l.length<i)l.push(null);const was=l[i];l[i]=num(v);D.p.draft.log[k]=l;W.sel=W.val=null;save();
  const to=was==null?L.nextUp(D,k):k,moved=to!==k;
  if(was==null&&nameable(to)&&(moved||r.kind!=='bal'))W.t={m:'rest',t0:Date.now(),len:r.rest,next:`Rest, then set ${L.nextSet(D,to)+1}`};
  if(moved)turn(pages().indexOf(to));else play();
  if(L.passing(D,k)==='ask'&&(r.pv>0?v>=r.pv:L.nextSet(D,k)<0)&&!W.asked.has(k)){W.asked.add(k);show('pass',k)}}
const turn=p=>{W.p=p;W.sel=W.val=null;play();$('play').scrollTop=0;$('play').querySelector('h1')?.focus({preventScroll:true})};
function summary(){const{rec,prs,mobs,ups}=W.end,sets=[...rec.items,...rec.x||[]].reduce((n,i)=>n+i.sets.length,0),star=lead1(rec.ph,rec.d,rec.items.map(i=>i.k)),late=!rec.min?'<1':rec.min;
  return`<div>${hero(`Session ${AB[rec.d]} done`,{big:true,art:figGoal(star)})}<div class="stats over"><div><b>${sets}</b><span class="soft sm">set${sets===1?'':'s'}</span></div><div><b>${late}</b><span class="soft sm">minutes</span></div><div><b>${L.streak(D)}</b><span class="soft sm">week streak</span></div></div><div class="sec grow">${ups.length+mobs.length?`<h2>Moved up</h2><div class="list">${ups.map(({k,step})=>`<div class="row"><span><b>${S[k].st[step+1]?.[0]||'You own it'}</b><br><span class="soft sm">${S[k].n} · ${S[k].st[step+1]?`Step ${step+2}`:'Every step passed'}</span></span>${ico('ok')}</div>`).join('')}${mobs.map(({id,lv})=>`<div class="row"><span><b>${EX[id].lv[lv+1]?.n||'Every level passed'}</b><br><span class="soft sm">${EX[id].n}${EX[id].lv[lv+1]?` · Level ${lv+2}`:''}</span></span>${ico('ok')}</div>`).join('')}</div>`:''}${prs.length?`<h2>New bests</h2><div class="list">${prs.map(x=>`<div class="row"><b>${moveOf(x.k,x.step)}</b><span class="dose">${word(x.v,x.unit)}</span></div>`).join('')}</div>`:''}<p class="soft">Next up is Session ${AB[D.p.next]}. Rest a day first.</p></div><div class="dock">${btn('close','Done','pri')}</div></div>`}

/* ---------- Bottom sheets ---------- */
const show=(n,v)=>{sheet=[n,v];drawSheet()},hide=()=>{sheet=null;drawSheet()};
const two=(a,b)=>`<div class="two">${a}${b}</div>`;
function drawSheet(){const d=$('dlg');if(!sheet){if(d.open)d.close();return}const[n,v]=sheet;let h='';
  if(n==='gear')h=`<div><h2>What do you have?</h2><p class="soft">Tick everything you can use, at home, a park or a gym.</p></div>${gearList(v)}`+btn('savegear','Save','pri');
  if(n==='kit'){const l=sessionKit(L.keysOf(D,L.session(D)));h=`<h2>What you’ll need</h2>${l.length?`<div class="list">${l.map(x=>`<div class="pad"><b>${x.t}</b><br><span class="soft sm">For ${[...new Set(x.use)].join(', ')}</span>${x.home?`<br><span class="sm">At home: ${x.home[0].toLowerCase()+x.home.slice(1)}</span>`:''}</div>`).join('')}</div>`:'<p>No equipment for this session.</p>'}`+btn('gear',D.p.gear?'Change my equipment':'Choose my equipment')+btn('hide','Close','inv')}
  if(n==='warmup'){const w=warmup(D);h=`<div><h2>Warm-up</h2><p class="soft">About ${w.min} minutes, at the start of this session.</p></div><div class="list">${w.items.map(x=>`<div class="wu"><div class="pad"><b>${x.n}</b> · <span class="dose sm">${x.dose}</span><br><span class="soft">${x.how}${forUse(x)}</span></div><div class="show">${warmDemo(x)}${watchBtn(x)}</div></div>`).join('')}</div>`+btn('hide','Close','inv')}
  if(n==='info'){const r=L.rx(D,v);h=`<div class="bar"><div><h2>${moveOf(v,r.step)}</h2><p class="soft">${sub(v,r)}</p></div></div><div class="f160">${moving(v,r.step)}</div><p><b>${dose(r)}${r.side?' '+r.side:''}.</b> ${r.how}.</p><p><b>How hard:</b> ${r.effort}${r.tip?' '+r.tip:''}</p><p class="soft">${r.kind==='bal'?'':'If you can’t reach the number with clean form, stop there. Log what you actually did. '}Back off if a joint gets sore.</p>${restLine(r)?`<p>${restLine(r)}.</p>`:''}<p class="soft">${r.goal}</p>${r.warn?`<p class="note">${r.warn}</p>`:''}${kit(v,r.step)}${cues(v,r.step)}${!W&&checkFor(moveOf(v,r.step))?btn('form','Check my form with the camera','',checkFor(moveOf(v,r.step))):''}${S[v]&&!W?btn('skill','See the full ladder','',v):''}`+btn('hide','Close','inv')}
  if(n==='ex'){const r=L.exRx(D,v);h=`<div><h2>${r.n}</h2><p class="soft">${exDose(r)}${r.side?' '+r.side:''}</p></div><div class="f160">${exDemo(v,r.lv||0)}</div><p>${r.how}</p>${r.pv?`<p class="soft">${exGoal(r)}</p>`:''}${r.lack?`<p class="note">You don’t have the equipment (${r.lack.toLowerCase()}), so skip this one.</p>`:''}${watchRow(r.q)}`+btn('hide','Close','inv')}
  if(n==='pass'){const x=S[v].st[L.idx(D,v)];h=`<div class="f160">${fig(v,L.idx(D,v))}</div><div><h2>Did you pass this step?</h2><p>To pass ${x[0]}: ${x[1]}. Your log can’t show all of that, so tell us.</p></div>`+two(btn('hide','Not yet'),btn(W?'passed':'up','Yes, move up','pri',v))}
  if(n==='best'){const x=S[v].st[L.idx(D,v)];h=`<div><h2>Test your best</h2><p class="soft">${x[0]}. One all-out try with clean form, after a warm-up.</p></div><div class="card">${stepper('bestv',x[3]==='s'?'Seconds':'Reps',num(D.p.best[v+':'+L.idx(D,v)]))}</div>`+two(btn('hide','Cancel'),btn('savebest','Save','pri',v))}
  if(n==='pause'){const c=L.countSets(D.p.draft);h=`<div><h2>Leave this session?</h2><p class="soft">${c?`${c} set${c===1?'':'s'} logged. You can come back to it later.`:'Nothing is logged yet.'}</p></div><div class="sec">${btn('hide','Keep training','pri')}${btn('later','Continue later')}${c?btn('finish','Finish now'):''}${btn('discard','Discard session')}</div>`}
  if(n==='log'){const s=D.h.find(x=>x.id===v);if(!s)return hide();h=`<div><h2>${day(s.at)}</h2><p class="soft">Session ${AB[s.d]} · ${PLAN[s.ph][0]}${s.min?` · ${s.min} min`:''}</p></div><div class="list">${s.items.map(i=>`<div class="row"><span><b>${moveOf(i.k,i.step)}</b><br><span class="soft sm">${S[i.k]?`${S[i.k].n} · Step ${i.step+1}`:i.w!=null?i.w+' kg added':''}</span></span><span class="dose">${i.sets.join(' · ')} ${U[i.unit]}</span></div>`).join('')}${(s.x||[]).map(i=>`<div class="row"><span><b>${exOf(i.id,i.lv).n}</b><br><span class="soft sm">${EX[i.id].lv?'Mobility':'Support work'}</span></span><span class="dose">${i.sets.join(' · ')} ${U[i.unit]}</span></div>`).join('')}</div>`+two(btn('dellog','Delete','',v),btn('hide','Close','inv'))}
  if(n==='runprog'){const g=R.PROGRAMS[v.id],k=g.weeks[v.w];h=`<div><h2>${g.n}</h2><p class="soft">${g.d}.</p></div>${g.loop?'':`<h3>Which week are you on?</h3><div class="wks" role="group" aria-label="Week">${g.weeks.map((_,j)=>`<button class="chip" data-a="runwk" data-v="${j}" id="wk-${j}" aria-pressed="${j===v.w}" aria-label="Week ${j+1}">${j+1}</button>`).join('')}</div>`}<div class="card list">${k.map((y,q)=>`<div class="pad"><b>Run ${q+1}</b><br><span class="soft">${R.describe(y)}</span></div>`).join('')}</div><p class="soft sm">Every run also has a 5 min walk before and after.</p>`+two(btn('hide','Cancel'),btn('runset',g.loop?'Start':`Start at week ${v.w+1}`,'pri'))}
  if(n==='runpick')h=`<h2>Change program</h2>${progList()}`+btn('hide','Cancel');
  if(n==='runat'){const y=R.spec(D,+v),m=R.total(y);h=`<div><h2>${spot(D.p.run.id,+v)}</h2><p>${R.describe(y)}${m?`. ${m} min in all, with the walks before and after`:''}.</p></div><p class="soft">${R.tip(y)}</p>`+(+v===D.p.run.i||D.p.run.live?btn('hide','Close','inv'):two(btn('hide','Close'),btn('runjump','Make this next','pri',v)))}
  if(n==='runstop')h=`<div><h2>Run paused</h2><p class="soft">${clock(R.tally(D).sec)} of running so far.</p></div><div class="sec">${btn('runback','Keep going','pri')}${btn('runlater','Continue later')}${btn('runend','Finish now')}${btn('rundrop','Discard run')}</div>`;
  if(n==='runlog'){const x=D.r.find(y=>y.id===v);if(!x)return hide();h=`<div><h2>${day(x.at)}</h2><p class="soft">${R.PROGRAMS[x.run].n} · ${spot(x.run,x.i)}</p></div><div class="list">${[['Planned',R.describe(R.flat(x.run)[x.i])],['Time running',clock(x.sec)],['Time in all',x.min+' min'],x.km?['Distance',kmOf(x.km)]:0,x.feel?['Felt',{easy:'Easy',good:'Good',hard:'Too hard'}[x.feel]]:0].filter(Boolean).map(([a,b])=>`<div class="row"><b>${a}</b><span>${b}</span></div>`).join('')}</div>`+two(btn('rundel','Delete','',v),btn('hide','Close','inv'))}
  if(n==='import')h=`<div><h2>Bring in your training</h2><p class="soft">Paste a transfer code, or choose a backup file.</p></div><textarea class="inp" id="code" rows="4" aria-label="Transfer code" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><p class="err" id="imerr" role="alert" hidden></p>${btn('usecode','Continue','pri')}<label class="btn" for="file">Choose a backup file</label><input id="file" type="file" accept=".json,application/json" class="hid">`+btn('hide','Cancel');
  if(n==='confirm'){const x=v;h=`<div><h2>Use this training?</h2><p>${x.h.length} session${x.h.length===1?'':'s'}, ${x.r.length?x.r.length+` run${x.r.length===1?'':'s'}, `:''}${L.passed(x)} steps passed, ${PLAN[x.p.phase][0]}.</p>${D.set?'<p class="soft">Your current level is replaced. Your logged sessions are kept.</p>':''}</div>`+two(btn('hide','Cancel'),btn('doimport','Use it','pri'))}
  if(n==='delacc')h=`<div><h2>Delete your account?</h2><p>This removes your sign-in and every saved session for good. Download a backup first if you want a copy.</p></div>`+two(btn('hide','Keep it'),btn('reallydel','Delete','pri'));
  if(n==='newpw')h=`<div><h2>Choose a new password</h2></div><div class="fld"><label for="npw">New password</label><input class="inp" id="npw" type="password" autocomplete="new-password" minlength="8"></div><p class="err" id="nperr" role="alert" hidden></p>${btn('setpw','Save password','pri')}`;
  $('sheet').innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
$('dlg').addEventListener('close',()=>{sheet=null});$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))hide()});

/* ---------- Drawing ---------- */
const TABS=[['today','Today'],['skills','Skills'],['run','Run'],['progress','Progress'],['you','You']];
function draw(moved=false){const[r,a]=route(),f=document.activeElement?.id,y=scrollY;let h,tabs=true;
  if(r==='workout'&&D.set&&!ob){if(!W)enter()}else if(W){W=null;wake(false)}
  if(r==='running'&&D.set&&!ob&&(D.p.run?.live||G?.rec)){if(!G)enterRun()}else if(G){G=null;wake(false)}
  if(r==='form'&&D.set&&!ob){if(!C)enterForm(a)}else if(C){C.close?.();C=null}
  if(r==='account'&&accounts&&!user){if($('acform')&&!moved)return;h=account();tabs=false}
  else if(ob){h=level();tabs=false}else if(!D.set){h=welcome();tabs=false}
  else h=r==='skills'?skills():r==='skill'&&S[a]?skill(a):r==='progress'?progress():r==='you'?you():r==='run'||r==='running'?run():today();
  $('app').innerHTML=h;$('app').inert=busy();if(!moved)$('app').firstElementChild.classList.remove('in-v');
  $('nav').hidden=!tabs||busy();$('nav').innerHTML=`<div>${TABS.map(([v,t])=>`<a href="#/${v}"${r===v||v==='skills'&&r==='skill'?' aria-current="page"':''}>${ico(v)}${t}</a>`).join('')}</div>`;
  play();tone();document.body.style.overflow=busy()?'hidden':'';
  if(moved){scrollTo(0,0);if(!first)(busy()?$('play'):$('app')).querySelector('h1')?.focus({preventScroll:true})}else{scrollTo(0,y);if(f)$(f)?.focus({preventScroll:true})}first=false}
/* The phone's status bar takes the page background, also when the theme is set in the app. */
const tone=()=>{const c=getComputedStyle(document.documentElement).backgroundColor;for(const m of document.querySelectorAll('meta[name=theme-color]'))m.content=c};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>tone());
const theme=()=>{if(prefs.theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=prefs.theme};
const go=(h)=>{if(location.hash==='#/'+h)draw(true);else nav(h)};
const wipe=()=>{D.p.draft=null;W=null;wake(false)};

/* ---------- Actions ---------- */
const readBase=(pre,o)=>{for(const k in F)if($(pre+k))o[k]=Math.min(300,num($(pre+k).value))};
const A={
go(){nav('workout')},
demo(v,b){const on=b.classList.toggle('off')===false;if(!b.querySelector('animate'))b.innerHTML=demo(v);else for(const s of b.querySelectorAll('svg'))on?s.unpauseAnimations():s.pauseAnimations();b.setAttribute('aria-label',demoName(on))},
day(v){D.p.next=+v;save();draw()},info(v){show('info',v)},exinfo(v){show('ex',v)},hide,
phase(v){undoable('Plan changed',()=>{D.p.phase=v;D.p.next=0;D.p.block=Date.now()})},
filt(v){filt=v;draw()},form(v){formFrom=route()[0]==='today'?'today':'skills';hide();nav('form'+(v?'/'+v:''))},skill(v){hide();nav('skill/'+v)},back(){nav('skills')},step(v){const i=L.idx(D,route()[1]),on=open===null?i===+v:open===+v;open=on?-1:+v;draw()},
best(v){show('best',v)},savebest(v){const i=L.idx(D,v),b=num($('bestv').value),x=S[v].st[i];D.p.best[v+':'+i]=b;save();hide();draw();const y=L.verdict(D,v,i,b);if(y==='yes')A.up(v);else if(y==='ask')show('pass',v);else toast('Best saved. Your sets are updated.')},
up(v){hide();const o=L.idx(D,v);if(W&&pages()[W.p]===v){W.sel=W.val=W.t=null}undoable(o+1>=S[v].st.length?`${S[v].n}: you own it`:`Step ${o+2}: ${S[v].st[o+1][0]}`,()=>L.moveUp(D,v));open=null;draw()},
down(v){undoable('Moved back one step',()=>L.moveDown(D,v));open=null;draw()},
moblv(v){const[id,j]=v.split(':');if(D.p.mob[id]===+j)return;undoable(`${EX[id].n}: level ${+j+1}`,()=>{D.p.mob[id]=+j;if(D.p.draft?.x)delete D.p.draft.x[id]})},
more(){shown+=30;draw()},map(v){mapOf=v;draw()},muscle(v){muscle=muscle===v?null:v;draw()},mapall(){mapAll=!mapAll;draw()},log(v){show('log',v)},dellog(v){hide();undoable('Session deleted',()=>{D.h=D.h.filter(s=>s.id!==v)},v)},
nud(v,b){const i=$(v);i.value=Math.max(0,Math.min(300,num(i.value)+ +b.dataset.d));i.dispatchEvent(new Event('change',{bubbles:true}))},
theme(v){prefs.theme=v;savePrefs();theme();draw()},sound(v){prefs.sound=v==='true';savePrefs();draw();unlock();beep(2)},
retest(){ob={i:0,steps:clone(D.p.steps),base:clone(D.p.base),gear:[...D.p.gear||[]],again:true};draw(true)},block(){undoable('Back to week 1',()=>{D.p.block=Date.now()})},
export(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(L.pull(D))],{type:'application/json'}));const d=new Date();a.download=`calisthenics-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)},
import(){show('import')},usecode(){take($('code').value)},doimport(){const x=sheet[1];hide();Object.assign(D,L.merge(D,x));ob=null;save(...[...D.h,...D.r].map(s=>s.id));go('today');draw(true);toast('Your training is in');if(!user)catchUp()},
begin(){ob={i:0,steps:{},base:{pull:0,dip:0,push:0},gear:[]};draw(true)},
obgear(){ob.i++;draw(true)},gear(){show('gear',[...D.p.gear||[]])},kit(){show('kit')},warmup(){show('warmup')},savegear(){D.p.gear=Object.keys(ITEMS).filter(k=>sheet[1].includes(k));save();hide();draw();play();toast('Your sessions now fit your equipment')},
own(v){const l=ob?ob.gear:sheet[1],i=l.indexOf(v);i<0?l.push(v):l.splice(i,1);const on=i<0;$('own-'+v).setAttribute('aria-checked',on);if(ob)$('b-obgear').textContent=l.length?'Continue':'I have no equipment'},
obback(){if(ob.i)ob.i--;else ob=null;draw(true)},obnext(){readBase('ob-',ob.base);ob.i=1;draw(true)},
obpick(v){ob.steps[KEYS[ob.i-1]]=+v;ob.i++;draw(true)},
obdone(){const o=ob;ob=null;for(const k of KEYS)if(D.p.steps[k]!==o.steps[k]&&D.p.draft)delete D.p.draft.log[k];D.p.steps=o.steps;D.p.base=o.base;D.p.gear=o.gear;if(!o.again){D.p.phase=L.suggest(D);D.p.block=Date.now()}save();navigator.storage?.persist?.();go('today');draw(true)},
acct(){mode='up';nav('account')},signin(){mode='in';nav('account')},mode(){mode=mode==='up'?'in':'up';draw(true)},acback(){go(D.set?'you':'today')},
async forgot(){const e=$('email').value.trim();if(!e)return fail('acerr','Enter your email first.');try{await resetEmail(e);toast('Check your email for a reset link')}catch(x){fail('acerr',message(x))}},
async setpw(v,b){const p=$('npw').value;if(p.length<8)return fail('nperr','Use at least 8 characters.');b.disabled=true;try{await newPassword(p);hide();draw(true);toast('Password changed')}catch(x){fail('nperr',message(x));b.disabled=false}},
async signout(v,b){b.disabled=true;try{await signOut();go('today');draw(true)}catch(x){b.disabled=false;toast(message(x))}},
delacc(){show('delacc')},async reallydel(v,b){b.disabled=true;try{await deleteAccount();hide();go('today');draw(true);toast('Account deleted')}catch(x){b.disabled=false;toast(message(x));hide()}},
/* run */
runtab(){nav('run')},runlive(){nav('running')},runprog(v){show('runprog',{id:v,w:0})},runwk(v){sheet[1].w=+v;drawSheet();$('wk-'+v)?.focus()},runpick(){show('runpick')},
runset(){const{id,w}=sheet[1];hide();wkOpen=null;const f=()=>R.pick(D,id,w*3);if(D.p.run)undoable('Program changed',f);else{f();save();draw()}scrollTo(0,0)},
rweek(v){const w=R.at(D.p.run.live?.i??D.p.run.i).w;wkOpen=(wkOpen??w)===+v?-1:+v;draw()},runat(v){show('runat',v)},runjump(v){hide();wkOpen=null;undoable('Next run changed',()=>{D.p.run.i=+v})},
runstart(){$('toast').hidden=true;R.start(D);save();nav('running')},runpause(){R.pause(D);save();play()},runresume(){R.resume(D);save();play()},
runskip(){R.skip(D);save();tickRun()},runlock(){G.lock=true;play();$('unlock').focus()},
runstop(){R.pause(D);save();play();show('runstop')},runback(){hide();R.resume(D);save();play()},runlater(){hide();go('run')},runend(){hide();endRun()},
rundrop(){hide();undoable('Run discarded',()=>{D.p.run.live=null;G=null;wake(false)});go('run')},
runfeel(v){keepKm();R.feel(D,G.rec,v);save(G.rec.id);play();$('runfeel-'+v)?.focus()},runclose(){keepKm();save(G.rec.id);go('run')},
runlog(v){show('runlog',v)},rundel(v){hide();undoable('Run deleted',()=>{D.r=D.r.filter(s=>s.id!==v)},v)},
/* workout */
pause(){show('pause')},later(){hide();go('today')},discard(){hide();undoable('Session discarded',wipe);go('today')},
passed(v){hide();D.p.draft.tick['up-'+v]=true;save();play()},
warmed(){D.p.draft.tick.warm=true;save();A.pg('1')},pg(v){W.t=null;turn(Math.max(0,Math.min(pages().length-1,W.p+ +v)))},
tick(v){const t=D.p.draft.tick;t[v]=!t[v];save();play();$('t-'+v)?.focus()},
tap(v){const[id,i]=v.split(':');L.tapSet(D,id,+i,W.amt[id]??L.exRx(D,id).t);save();play();$('tap-'+id+'-'+i)?.focus()},
amt(v){const[id,s]=v.split(':'),r=L.exRx(D,id);W.amt[id]=Math.max(1,(W.amt[id]??r.t)+s*(r.unit==='s'?5:1));play();$('amt-'+id+'-'+s)?.focus()},
extime(id){const r=L.exRx(D,id);W.t={m:'ex',id,t0:Date.now(),len:W.amt[id]??r.t,two:!!r.side};play();$('b-stop')?.focus()},
sel(v){const k=pages()[W.p];W.t=null;W.sel=+v;W.val=null;if(logOf(k)[+v]==null&&+v===L.nextSet(D,k))W.sel=null;play()},
adj(v){const k=pages()[W.p],l=logOf(k);W.val=Math.max(0,(W.val??l[W.sel]??L.rx(D,k).t)+ +v);play();$(v>0?'adj-up':'adj-dn')?.focus()},
kg(v){const k=pages()[W.p];D.p.w[k]=L.kg(D.p.w[k]+ +v);save();play();$(v>0?'kg-up':'kg-dn')?.focus()},
logset(){const k=pages()[W.p],r=L.rx(D,k),i=W.sel??L.nextSet(D,k);log(k,i,W.val??logOf(k)[i]??r.t)},
clr(){const l=D.p.draft.log[pages()[W.p]];l[W.sel]=null;while(l.length&&l.at(-1)==null)l.pop();W.sel=W.val=null;save();play()},
addset(){W.sel=logOf(pages()[W.p]).length;play()},
hold(){const k=pages()[W.p],r=L.rx(D,k);W.t={m:'hold',k,i:W.sel??L.nextSet(D,k),t0:Date.now(),goal:W.val??r.t};play()},
prac(){const k=pages()[W.p],r=L.rx(D,k);W.t={m:'prac',k,i:W.sel??L.nextSet(D,k),t0:Date.now(),len:60*Math.max(1,W.val??r.t)};play()},
stop(){const t=W.t,e=(Date.now()-t.t0)/1000;W.t=null;if(t.m==='hold'&&e>=4)log(t.k,t.i,Math.floor(e-3));else if(t.m==='prac'&&e>=30)log(t.k,t.i,Math.max(1,Math.round(e/60)));else play()},
skip(){W.t=null;play()},plus(){W.t.len+=30;play()},
finish(){hide();const r=L.finish(D);if(!r)return;save(r.rec.id);W.t=null;W.end=r;play();$('play').scrollTop=0},close(){go('today')}};
/* Read from the live list: a sync can replace it while the summary is open. */
const keepKm=()=>{const x=D.r.find(y=>y.id===G.rec.id);if(x)G.rec=x;G.rec.km=Math.round(Math.max(0,Math.min(200,Number(String($('runkm').value).replace(',','.'))||0))*100)/100};
let holdT;const letGo=()=>{clearTimeout(holdT);$('unlock')?.classList.remove('held')},free=()=>{if(G?.lock){G.lock=false;play()}};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('#unlock');if(b){b.classList.add('held');holdT=setTimeout(free,900)}});
for(const t of['pointerup','pointercancel'])document.addEventListener(t,letGo);
document.addEventListener('contextmenu',e=>{if(e.target.closest('#unlock'))e.preventDefault()});
document.addEventListener('click',e=>{if(e.target.closest('#unlock')&&e.detail===0)free()});
const fail=(id,m)=>{const e=$(id);if(e){e.textContent=m;e.hidden=false}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(W||G||b.dataset.a==='runstart')unlock();A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='phsel')undoable('Plan changed',()=>{D.p.phase=t.value;D.p.next=0;D.p.draft=null;D.p.block=Date.now()});
  else if(t.id.startsWith('base-')){readBase('base-',D.p.base);save()}else if(t.id.startsWith('ob-'))readBase('ob-',ob.base);else if(t.id==='file'&&t.files[0])t.files[0].text().then(take)});
document.addEventListener('submit',async e=>{e.preventDefault();const b=$('acgo'),email=$('email').value.trim(),pw=$('pw').value;$('acerr').hidden=true;b.disabled=true;b.textContent='One moment';
  try{await(mode==='up'?signUp:signIn)(email,pw);ob=null;go('today');toast(mode==='up'?'Account created':'Signed in')}catch(x){fail('acerr',message(x));b.disabled=false;b.textContent=mode==='up'?'Create account':'Sign in'}});
function take(text){try{show('confirm',L.parse(text))}catch{fail('imerr','That isn’t a transfer code or backup from this app.')}}
/* A transfer link opens the app with the training in the part of the address that is never sent to a server. */
function incoming(){if(!location.hash.startsWith('#import='))return false;const h=location.hash;history.replaceState(null,'',location.pathname+'#/today');draw(true);try{show('confirm',L.parse(h))}catch{toast('That transfer link is damaged. Copy it again.')}return true}

/* Count passes from before the app moved people up by itself. Signed in, wait for a clean sync so newer training is never overwritten. */
function catchUp(){if(!D.set||ob||busy()||D.p.draft||D.p.auto||user&&(state.problem||!state.saved))return;D.p.auto=1;let n;const p=clone(D);n=L.catchUp(p);if(!n.length)return save();
  undoable(n.length===1?`You passed ${S[n[0].k].st[n[0].step][0]}. Moved up.`:`Moved up in ${n.length} skills: ${n.map(x=>S[x.k].n).join(', ')}`,()=>{D.p=p.p})}

/* ---------- Start ---------- */
theme();watch(w=>{if(w==='recovery')return show('newpw');if(w==='expired'){mode='in';return toast('Please sign in again to keep saving','Sign in',async()=>{try{await signOut()}catch{}go('account')})}
  if(w==='status'){catchUp();if(route()[0]==='you'&&!ob&&!sheet)draw();return}if(W?.end||G?.rec||document.activeElement?.closest?.('form'))return;if(W&&!D.p.draft)return go('today');if(G&&!D.p.run?.live)return go('run');draw();if(w==='data')catchUp()});
await boot();if(!incoming())draw(true);if(!user)catchUp();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
