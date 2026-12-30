/* Pure training logic. D = {p: profile, h: history, newest first}. No DOM, no storage. */
import {S,F,X,PLAN,KEYS,REST,ALSO,ADDED} from './program.js';
import {tidyRun,tidyRuns} from './run.js';
import {EX,FOR,MOB,exOf} from './extras.js';
import {ITEMS,GEAR,INSTEAD,EXTRA,can,met,word} from './gear.js';
const DAY=864e5;
export const num=v=>Math.max(0,Math.min(9999,Math.round(Number(v)||0)));
export const clone=o=>JSON.parse(JSON.stringify(o));
export const blank=(now=Date.now())=>({v:2,steps:{},best:{},base:{pull:0,dip:0,push:0},phase:'1',next:0,block:now,draft:null,ms:[],w:{wpull:2.5,wdip:2.5},gear:null,auto:0,run:null,mob:Object.fromEntries(MOB.map(k=>[k,0]))});

export const kg=v=>Math.max(0,Math.min(200,Math.round((Number(v)||0)*4)/4));
const nums=a=>(Array.isArray(a)?a:[]).slice(0,60).map(v=>v==null?null:num(v));
const stamp=v=>{const n=Number(v);return Number.isFinite(n)&&n>0&&n<4e12?n:0};
/* Data saved before version 2 counts steps without the ones in ADDED. Later steps, and people already on them, move along one. */
const old=o=>!(Number(o?.v)>=2),shift=(k,i,was)=>was&&Object.hasOwn(ADDED,k)&&num(i)>=ADDED[k]?num(i)+1:num(i);
const item=(i,was)=>({k:i.k,step:shift(i.k,i.step,was),unit:['s','reps','min'].includes(i.unit)?i.unit:'reps',t:num(i.t),n:num(i.n),sets:nums(i.sets).filter(v=>v!=null),...(X[i.k]?.w?{w:kg(i.w)}:{})});
const known=(i,was)=>i&&(F[i.k]||X[i.k]||S[i.k]?.st[shift(i.k,i.step,was)]);
const items=(l,was)=>(Array.isArray(l)?l:[]).filter(i=>known(i,was)).map(i=>item(i,was));
/* Mobility and support sets, kept apart from the main exercises so steps, bests and the muscle map stay as they are. */
const tidyX=l=>(Array.isArray(l)?l:[]).filter(i=>i&&Object.hasOwn(EX,i.id)&&num(i.lv)<(EX[i.id].lv?.length||1)).map(i=>({id:i.id,lv:num(i.lv),unit:exOf(i.id,num(i.lv)).unit,t:num(i.t),n:num(i.n),sets:nums(i.sets).filter(v=>v!=null)})).filter(i=>i.sets.length);
/* Everything read from storage, a file or a code passes through here. */
export function tidy(d){const b=blank(),p=b;d=d&&typeof d==='object'?d:{};const was=old(d);
  for(const k of KEYS)p.steps[k]=Math.min(shift(k,d.steps?.[k],was),S[k].st.length);
  for(const k of KEYS)S[k].st.forEach((_,i)=>{const v=d.best?.[k+':'+i],j=shift(k,i,was);if(v!=null&&S[k].st[j])p.best[k+':'+j]=num(v)});
  for(const k in F)p.base[k]=num(d.base?.[k]);
  for(const k in p.w)if(d.w?.[k]!=null)p.w[k]=kg(d.w[k]);
  if(Array.isArray(d.gear))p.gear=Object.keys(ITEMS).filter(k=>d.gear.includes(k));
  p.run=tidyRun(d.run);for(const k of MOB)p.mob[k]=Math.min(num(d.mob?.[k]),EX[k].lv.length);
  if(Object.hasOwn(PLAN,d.phase))p.phase=d.phase;p.auto=d.auto?1:0;p.next=num(d.next)%3;p.block=stamp(d.block)||b.block;
  p.ms=(Array.isArray(d.ms)?d.ms:[]).filter(m=>m&&S[m.k]?.st[shift(m.k,m.step,was)]&&stamp(m.at)).map(m=>({k:m.k,step:shift(m.k,m.step,was),at:stamp(m.at)}));
  const r=d.draft;if(r&&Object.hasOwn(PLAN,r.ph)){const q={ph:r.ph,d:num(r.d)%3,at:stamp(r.at)||b.block,log:{},tick:{},done:items(r.done,was),x:{}};
    for(const id in EX)if(Object.hasOwn(r.x||{},id)&&nums(r.x[id]).some(v=>v!=null))q.x[id]=nums(r.x[id]);
    for(const k of new Set([...PLAN[q.ph][1][q.d],...Object.values(INSTEAD)]))if(r.log?.[k])q.log[k]=nums(r.log[k]);if(r.tick?.warm)q.tick.warm=true;for(const t of Object.keys(r.tick||{}).slice(0,60))if((/^w-[a-z-]{1,20}$/.test(t)||t.startsWith('up-')&&S[t.slice(3)])&&r.tick[t]===true)q.tick[t]=true;p.draft=q}
  return p}
export const tidyHist=h=>(Array.isArray(h)?h:[]).filter(s=>s&&/^[\w-]{1,40}$/.test(s.id)&&stamp(s.at)&&Object.hasOwn(PLAN,s.ph)).map(s=>({id:s.id,at:stamp(s.at),ph:s.ph,d:num(s.d)%3,min:num(s.min),items:items(s.items,old(s)),v:2,...(x=>x.length?{x}:{})(tidyX(s.x))})).sort((a,b)=>b.at-a.at);

export const idx=(D,k)=>Math.min(num(D.p.steps[k]),S[k].st.length);
export const owned=(D,k)=>idx(D,k)>=S[k].st.length;
export const week=(D,now=Date.now())=>Math.max(0,Math.floor((now-D.p.block)/(7*DAY)))%4+1;
export const passed=D=>KEYS.reduce((n,k)=>n+idx(D,k),0);
export const TOTAL=KEYS.reduce((n,k)=>n+S[k].st.length,0);
/* Which gear list an exercise uses: the build-up version when the person can't do one rep yet. */
const gkey=(D,k)=>F[k]&&num(D.p.base[k])<1?k+'0':k;
/* The highest step at or below i that the person has equipment for, or -1. */
const reach=(D,k,i)=>{while(i>=0&&!can(D.p.gear,k,i))i--;return i};
export const usable=(D,k)=>S[k]?reach(D,k,Math.min(idx(D,k),S[k].st.length-1))>=0:can(D.p.gear,gkey(D,k),0);
export const needs=(D,k,step=0)=>GEAR[gkey(D,k)][step].map(n=>word(D.p.gear,n));
const lacking=(D,k,i)=>word(D.p.gear,GEAR[gkey(D,k)][i].find(n=>!met(D.p.gear,n))).t;
export function suggest(D){const b=D.p.base;
  if(Object.keys(F).some(k=>b[k]<F[k].goal&&usable(D,k)))return'1';
  if(!owned(D,'muscleup')||idx(D,'hspu')<6)return'2a';if(!owned(D,'backlever'))return'2b';
  if(!owned(D,'frontlever'))return'3a';return owned(D,'planche')?'3c':'3b'}
export const secs=b=>b<=5?2:Math.max(3,Math.round(b*.65));
const lastFor=(D,k,step)=>{for(const s of D.h)for(const i of s.items)if(i.k===k&&i.step===step&&i.sets.length)return i;return null};

/* How hard to push: where to stop relative to the number. General coaching judgement. */
function effort(r,light){const n=r.t+(r.unit==='s'?' s':''),x=X[r.k];
  if(r.kind==='bal')return'Use the time for clean tries. Rest when they get sloppy.';
  if(light)return`Lighter week: stop at ${n}.`;
  if(r.own)return`Keep it easy: stop at ${n}.`;
  if(x?.w)return`Stop at ${n}, even if you have more.`;
  if(x)return r.t<x.cap?`Do ${n} or more, up to ${x.cap}. Stop with 1 rep left.`:`Do ${n}, no more. Stop with 1 rep left.`;
  if(F[r.k])return r.zero?`Do ${n} clean reps. Stop with 1 rep left.`:`Do ${n} or more. Stop with 1 to 2 reps left.`;
  if(r.pv>1&&r.t>=r.pv)return`${n} is the pass mark. One clean set of it is enough.`;
  if(r.kind==='hold')return`Stay close to ${n}. Stop 2 to 3 s before form slips.`;
  return r.t===1?'Do 1 clean rep. Add another only if it stays clean.':`Stay close to ${n}. Stop with 1 clean rep left.`}

/* Today's prescription for one exercise. */
export function rx(D,k,now=Date.now()){const light=week(D,now)===4;let r;
  if(X[k]){const x=X[k],l=lastFor(D,k,0);let t=x.t;
    if(!x.w&&l){const m=Math.min(...l.sets);t=m>=x.cap?x.t:m>=l.t&&l.sets.length>=l.n&&!light?Math.min(x.cap,m+1):Math.max(x.t,Math.min(m,l.t))}
    r={k,step:0,unit:'reps',kind:'reps',pv:0,sets:x.sets,t,how:x.how,name:x.w?`Strength · ${D.p.w[k]} kg added`:`Strength · ${x.t} to ${x.cap} reps`,goal:x.w?`Get ${x.cap} on every set to add 2.5 kg.`:`Work up to ${x.cap} reps on every set.`,side:'',warn:'',w:x.w?D.p.w[k]:undefined};
    if(!x.w&&l&&Math.min(...l.sets)>=x.cap)r.warn=k==='row'?'You reached 12. Raise your feet to make it harder.':'You reached 12. Slow each lower to 4 seconds.';
  }else if(F[k]){const f=F[k],b=num(D.p.base[k]);
    r=b<1?{sets:f.zero[0],t:f.zero[1],how:f.zero[2],name:'Strength · Build-up',zero:true}:{sets:k==='pull'?4:3,t:Math.max(1,Math.round(b*.65)),how:'Full range, no swinging',name:'Strength · Full range'};
    r={...r,k,step:0,unit:'reps',kind:'reps',pv:0,goal:`Target ${f.goal} strict reps. Your best is ${b}.`,side:'',warn:''};
  }else{const s=S[k],own=owned(D,k);let i=own?s.st.length-1:idx(D,k),warn='';
    const b0=D.p.best[k+':'+i];
    if(!own&&i>0&&s.st[i][4]==='hold'&&b0!=null&&b0<3){warn=`Your best on “${s.st[i][0]}” is under 3 s, so train this step and test that one once a week.`;i--}
    const g=reach(D,k,i);if(g>=0&&g<i){const l=lacking(D,k,i);warn=`“${s.st[i][0]}” needs equipment you don’t have (${l[0].toLowerCase()+l.slice(1)}), so train this step for now.`;i=g}
    const [name,pass,pv,unit,kind,sets,t,how]=s.st[i],b=D.p.best[k+':'+i];
    r={k,step:i,name,unit,kind,sets,t,how,pv:own||warn?0:pv,goal:own?'You own this. One light session a week keeps it.':'Pass mark: '+pass,side:/per (side|leg|arm)/.test(pass+how)?'each '+/per (side|leg|arm)/.exec(pass+how)[1]:'',warn,own};
    if(kind==='hold'&&b==null&&/best/.test(how)&&!own)r.warn=r.warn||'Test your best hold first, so your times fit you.';
    if(kind==='hold'&&b>=3)r.t=Math.min(secs(b),pv||99);
    if(!own){const l=lastFor(D,k,i);
      if(l&&kind!=='bal'){const m=Math.min(...l.sets);if(m>=l.t&&l.sets.length>=l.n&&!light)r.t=Math.max(r.t,m+1);else if(kind==='reps')r.t=Math.max(r.t,Math.min(m,l.t))}
      if(pv>1&&kind!=='bal')r.t=Math.max(t,Math.min(r.t,pv))}
    if(own)r.sets=Math.min(3,sets);
    if(k==='hspu'&&i>=7&&!owned(D,'handstand'))r.warn='This step needs a 30 s freestanding handstand. Finish the handstand ladder first.'}
  if(light&&r.kind!=='bal')r.sets=Math.ceil(r.sets/2);
  r.rest=REST[gkey(D,k)][r.step];r.effort=effort(r,light);
  r.tip=F[k]&&!r.zero&&!light?'About every 2 weeks, push the last set harder to try for a new best. Your number only goes up when your best does.':'';
  return r}
export const session=D=>D.p.draft||{ph:D.p.phase,d:D.p.next,log:{},tick:{},done:[]};
/* The session's exercises, fitted to the person's equipment. cuts = [{k, to, need}] says what changed. */
export function fit(D,s=session(D)){const keys=[],cuts=[],plan=PLAN[s.ph][1][s.d],add=k=>{if(!keys.includes(k))keys.push(k)};
  for(const k of plan){if(usable(D,k)||s.log[k]?.some(v=>v!=null)){add(k);continue}
    const to=INSTEAD[k]&&usable(D,INSTEAD[k])?INSTEAD[k]:null,i=S[k]?Math.min(idx(D,k),S[k].st.length-1):0;cuts.push({k,to,need:lacking(D,k,i)});if(to)add(to)}
  for(const k in s.log)if(s.log[k]?.some(v=>v!=null))add(k);
  return{keys,cuts}}
export const keysOf=(D,s)=>fit(D,s).keys;
/* The first set of an exercise still to do, or -1. */
export function nextSet(D,k,now=Date.now()){const l=D.p.draft.log[k]||[],n=Math.max(rx(D,k,now).sets,l.length);for(let i=0;i<n;i++)if(l[i]==null)return i;return-1}
/* Where to go after logging a set of k: k itself while it has sets left, then the next unfinished exercise, then the work after the exercises. */
export function nextUp(D,k,now=Date.now()){const ks=keysOf(D,D.p.draft);return ks.slice(ks.indexOf(k)).find(x=>nextSet(D,x,now)>=0)||tail(D)[0]}
export const countSets=s=>[...Object.values(s.log),...Object.values(s.x||{}),...(s.done||[]).map(i=>i.sets)].flat().filter(v=>v!=null).length;
/* The work after the exercises: mobility for the skills that depend on it, then optional support work. */
export function extras(D,s=session(D)){const ids=[...new Set(keysOf(D,s).flatMap(k=>FOR[k]||[]))];return{mob:ids.filter(k=>EX[k].lv),sup:ids.filter(k=>!EX[k].lv)}}
export function tail(D){const{mob,sup}=extras(D),t=[];if(mob.length)t.push('mob');if(sup.length||!mob.length)t.push('support');return t}
/* Today's target. Mobility rises by 5 s or 1 rep after every set is met, up to its pass value. Support work remembers the last number. */
export function exRx(D,id,now=Date.now()){const lvs=EX[id].lv,at=num(D.p.mob[id]),own=!!lvs&&at>=lvs.length,lv=lvs?Math.min(at,lvs.length-1):0,x=exOf(id,lv),light=week(D,now)===4;
  const l=D.h.flatMap(s=>s.x||[]).find(i=>i.id===id&&i.lv===lv),m=l?Math.min(...l.sets):0;let t=x.t;
  if(own)t=x.pv;else if(lvs&&l)t=Math.min(x.pv,m>=l.t&&l.sets.length>=l.n&&!light?m+(x.unit==='s'?5:1):Math.max(x.t,Math.min(m,l.t)));else if(m)t=m;
  const miss=(EXTRA[id]||[]).find(n=>!met(D.p.gear,n));
  return{...x,id,lv,own,t,sets:Math.ceil((own?Math.min(2,x.sets):x.sets)/(light?2:1)),lack:miss?word(D.p.gear,miss).t:''}}
/* One tap logs a set, another tap clears it. */
export function tapSet(D,id,i,v){const d=D.p.draft,l=(d.x=d.x||{})[id]||[];while(l.length<i)l.push(null);l[i]=l[i]==null?num(v):null;while(l.length&&l.at(-1)==null)l.pop();if(l.length)d.x[id]=l;else delete d.x[id]}
const pack=(D,k,l,now)=>{const r=rx(D,k,now);return{k,step:r.step,unit:r.unit,t:r.t,n:r.sets,sets:l.filter(v=>v!=null),...(r.w!=null?{w:r.w}:{})}};

/* Move up one step. Sets already logged on the old step are kept with the session. */
export function moveUp(D,k,now=Date.now()){const o=idx(D,k),d=D.p.draft,l=d?.log[k];if(o>=S[k].st.length)return;
  if(l?.some(v=>v!=null)){(d.done=d.done||[]).push(pack(D,k,l,now));delete d.log[k]}
  if(d)delete d.tick['up-'+k];D.p.steps[k]=o+1;D.p.ms.unshift({k,step:o,at:now})}
export function moveDown(D,k){const o=idx(D,k);if(!o)return;D.p.steps[k]=o-1;const m=D.p.ms.findIndex(x=>x.k===k&&x.step===o-1);if(m>=0)D.p.ms.splice(m,1);if(D.p.draft){delete D.p.draft.log[k];delete D.p.draft.tick['up-'+k]}}

/* The same exercise can be a step in several ladders, so one good set can pass it in all of them. */
const AS={pull:'Strict pull-up',push:'Strict push-up'};
const same=(D,k,step)=>S[k]?S[k].st[step][0]:num(D.p.base[k])<1?'':AS[k]||'';
const top=(D,k)=>Math.max(num(D.p.base[k]),...KEYS.flatMap(s=>S[s].st.map((x,i)=>x[0]===AS[k]?num(D.p.best[s+':'+i]):0)));
/* Does a best of v pass this step? 'yes', 'no', or 'ask' when the numbers can't tell. */
export function verdict(D,k,step,v){const pv=S[k].st[step][2],also=ALSO[k]?.[step];if(pv&&num(v)<pv)return'no';
  if(!pv&&!also)return'ask';return(also||[]).every(([x,n])=>x==='ask'?false:n?top(D,x)>=n:idx(D,x)>0)?'yes':'ask'}
/* Where the open session stands on passing k: 'yes' moves it up when the session is closed. */
export function passing(D,k){const d=D.p.draft,l=(d?.log[k]||[]).filter(v=>v!=null);if(!S[k]||!l.length||owned(D,k)||rx(D,k).step!==idx(D,k))return'no';
  return d.tick['up-'+k]?'yes':verdict(D,k,idx(D,k),Math.max(...l))}
/* Move up every skill whose current step these logged sets pass. Returns [{k, step}], the steps passed. */
function promote(D,items,said,now){const at=Object.fromEntries(KEYS.map(k=>[k,idx(D,k)])),won=[];
  for(const k of KEYS){const i=at[k];if(i>=S[k].st.length)continue;
    if(items.some(x=>{if(!x.sets.length||X[x.k])return false;const v=Math.max(...x.sets);
      if(x.k===k)return x.step===i&&(said(k)||verdict(D,k,i,v)==='yes');
      return S[k].st[i][2]>0&&same(D,x.k,x.step)===S[k].st[i][0]&&verdict(D,k,i,v)==='yes'}))won.push({k,step:i})}
  for(const w of won)moveUp(D,w.k,now);return won}
/* Once per profile: count passes logged before the app moved people up by itself. Looks at the latest session of each exercise. */
export function catchUp(D){const seen=new Set(),items=[];D.p.auto=1;
  for(const s of D.h){for(const i of s.items)if(!seen.has(i.k))items.push(i);for(const i of s.items)seen.add(i.k)}
  return promote(D,items,()=>false,Date.now())}

/* Close the session. Returns {rec, prs, mobs, ups} or null when nothing was logged. */
export function finish(D,now=Date.now()){const d=D.p.draft;if(!d)return null;
  const items=[...(d.done||[])];for(const k of keysOf(D,d)){const l=d.log[k];if(l?.some(v=>v!=null))items.push(pack(D,k,l,now))}
  const x=Object.keys(d.x||{}).filter(id=>d.x[id].some(v=>v!=null)).map(id=>{const r=exRx(D,id,now);return{id,lv:r.lv,unit:r.unit,t:r.t,n:r.sets,sets:d.x[id].filter(v=>v!=null)}}),mobs=[];
  if(!items.length&&!x.length)return null;const prs=[];
  for(const i of items){const m=Math.max(...i.sets);
    if(X[i.k]){if(i.w==null)continue;const top=Math.max(-1,...D.h.flatMap(s=>s.items).filter(x=>x.k===i.k).map(x=>x.w));
      if(top>=0&&i.w>top&&Math.max(...i.sets)>=X[i.k].t)prs.push({k:i.k,v:i.w,unit:'kg'});
      if(i.sets.length>=i.n&&Math.min(...i.sets)>=X[i.k].t&&week(D,now)!==4)D.p.w[i.k]=kg(i.w+2.5);else if(Math.max(...i.sets)<3)D.p.w[i.k]=kg(i.w-2.5)}
    else if(F[i.k]){const b=num(D.p.base[i.k]);if(b>0&&m>b){D.p.base[i.k]=m;prs.push({k:i.k,v:m,unit:i.unit})}}
    else if(i.unit!=='min'){const b=i.k+':'+i.step,was=D.p.best[b];if(m>i.t&&m>num(was)){D.p.best[b]=m;prs.push({k:i.k,step:i.step,v:m,unit:i.unit})}}}
  const rec={id:'s'+now.toString(36),at:now,ph:d.ph,d:d.d,min:Math.min(600,Math.round((now-d.at)/6e4)),items,v:2,...(x.length?{x}:{})};
  for(const i of x)if(EX[i.id].lv&&num(D.p.mob[i.id])===i.lv&&Math.max(...i.sets)>=exOf(i.id,i.lv).pv){D.p.mob[i.id]=i.lv+1;mobs.push({id:i.id,lv:i.lv})}
  D.h=[rec,...D.h];D.p.next=(d.d+1)%3;D.p.draft=null;return{rec,prs,mobs,ups:promote(D,items,k=>d.tick['up-'+k],now)}}

export const monday=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
/* Sessions and runs both count. */
export function weeks(D,n=8,now=Date.now()){const m=monday(now),all=[...D.h,...(D.r||[])];return[...Array(n)].map((_,i)=>{const a=new Date(m);a.setDate(a.getDate()-7*(n-1-i));return{from:a,n:all.filter(s=>monday(s.at).getTime()===a.getTime()).length}})}
/* Weeks in a row with a session. The current week only counts once you train. */
export function streak(D,now=Date.now()){const w=weeks(D,104,now).reverse();let i=w[0].n?0:1,c=0;while(w[i++]?.n)c++;return c}

/* Backup and transfer code: base64url JSON. */
export const pull=D=>({app:'calisthenics-trainer',v:1,p:D.p,h:D.h,r:D.r||[]});
export const encode=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function parse(text){let t=String(text).trim();const m=t.match(/#import=([\w-]+)/);if(m)t=m[1];
  const o=JSON.parse(t.startsWith('{')?t:new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  if(o?.app!=='calisthenics-trainer'||!o.p)throw new Error('Not a Calisthenics trainer backup');
  return{p:tidy(o.p),h:tidyHist(o.h),r:tidyRuns(o.r)}}
const join=(a,b)=>[...a,...b.filter(s=>!a.some(y=>y.id===s.id))].sort((x,y)=>y.at-x.at);
export const merge=(D,x)=>({p:{...x.p,gear:x.p.gear||D.p?.gear||null,run:x.p.run||D.p?.run||null},h:join(x.h,D.h),r:join(x.r||[],D.r||[])});
