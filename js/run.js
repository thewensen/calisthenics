/* Running programs and the maths of a guided run. No DOM, no storage.
   Couch to 5K: the later weeks follow on from 3 x 7 min with 2 min walks and end in the same place as the NHS plan (25, 28, then 30 min or 5 km).
   5K to 10K: two shorter runs and one growing long run a week, the shape of Hal Higdon's novice 10K, given in minutes.
   The exact minutes, and all of Faster 5K and Stay at 5K, are general coaching judgement. */
const reps=(n,run,walk,fast)=>({n,run,walk,fast}),easy=m=>({m}),long=m=>({m,long:true}),dist=km=>({km}),same=s=>[s,s,s];
export const PROGRAMS={
c25k:{n:'Couch to 5K',d:'From walking to running 5 km without stopping',weeks:[
  same(reps(8,1,1.5)),same(reps(6,1.5,2)),same(reps(6,2,2)),same(reps(5,3,2)),same(reps(4,4,2)),same(reps(4,5,2)),same(reps(3,7,2)),
  [reps(3,8,2),reps(2,10,2),reps(2,12,2)],[{list:[15,2,10]},easy(20),easy(25)],[easy(25),easy(28),dist(5)]]},
to10k:{n:'5K to 10K',d:'One longer run each week until you reach 10 km',weeks:[
  [easy(25),easy(20),long(35)],[easy(25),easy(20),long(40)],[easy(30),easy(20),long(45)],[easy(25),easy(20),long(35)],[easy(30),easy(25),long(50)],
  [easy(30),easy(25),long(55)],[easy(35),easy(25),long(60)],[easy(25),easy(20),long(45)],[easy(30),easy(25),long(65)],[easy(20),easy(20),dist(10)]]},
fast5k:{n:'Faster 5K',d:'Short fast repeats to bring your 5 km time down',weeks:[
  [easy(25),reps(6,1,1.5,true),long(30)],[easy(25),reps(8,1,1.5,true),long(35)],[easy(30),reps(5,2,2,true),long(35)],[easy(25),reps(4,1,2,true),long(30)],
  [easy(30),reps(5,3,2,true),long(40)],[easy(30),reps(4,4,2,true),long(40)],[easy(30),reps(3,5,2,true),long(45)],[easy(20),reps(3,1,2,true),dist(5)]]},
stay:{n:'Stay at 5K',d:'Keep your fitness with three short runs, on repeat',loop:true,weeks:[
  [easy(25),reps(6,1,1.5,true),long(30)],[easy(25),reps(4,2,2,true),long(35)]]}};
const has=id=>Object.hasOwn(PROGRAMS,id);
export const flat=id=>PROGRAMS[id].weeks.flat();
/* Where run number i sits: week and run, both from 0. */
export const at=i=>({w:Math.floor(i/3),r:i%3});
const mins=m=>m%1?`${Math.floor(m)?Math.floor(m)+' min ':''}${m%1*60} s`:m+' min';
export const describe=s=>s.km?`${s.km} km run`:s.list?s.list.map((m,i)=>`${mins(m)} ${i%2?'walk':'run'}`).join(', '):s.n?`${s.n} × ${mins(s.run)} ${s.fast?'fast':'run'}, ${mins(s.walk)} ${s.fast?'easy':'walk'} between`:`${s.m} min ${s.long?'long run':'easy run'}`;
export const tip=s=>s.km?'Start slower than you think you need to. Walk breaks are fine.':s.fast?'Fast means hard but steady. You should finish the last one as quick as the first. Walk or jog slowly between.':'Run slowly enough to speak in full sentences.';
/* The run as timed parts: [{k, len}] in seconds. A distance run has no length until the person says they are there. */
export function parts(s,open=null){const p=[{k:'warm',len:300}],add=(k,m)=>p.push({k,len:m*60});
  if(s.km)p.push({k:'run',len:open??Infinity,km:s.km});else if(s.list)s.list.forEach((m,i)=>add(i%2?'walk':'run',m));
  else if(s.n){if(s.fast)add('run',5);for(let i=0;i<s.n;i++){add(s.fast?'fast':'run',s.run);if(i<s.n-1||s.fast)add(s.fast?'easy':'walk',s.walk)}}
  else add('run',s.m);
  p.push({k:'cool',len:300});let t=0;for(const x of p){x.from=t;t+=x.len;x.to=t}return p}
export const total=s=>s.km?null:parts(s).at(-1).to/60;
const RUNS=['run','fast'];

/* ---------- The profile: D.p.run = {id, i: next run, live: the open run} ---------- */
const int=(v,mx)=>Math.max(0,Math.min(mx,Math.round(Number(v)||0))),stamp=v=>{const n=Number(v);return Number.isFinite(n)&&n>0&&n<4e12?n:0};
export function tidyRun(r){if(!r||!has(r.id))return null;const n=flat(r.id).length,o={id:r.id,i:int(r.i,PROGRAMS[r.id].loop?n-1:n),live:null},l=r.live;
  if(l&&stamp(l.at)){o.live={i:int(l.i,n-1),at:stamp(l.at),acc:Math.max(0,Math.min(1e5,Number(l.acc)||0)),t0:stamp(l.t0)||null,open:l.open==null?null:int(l.open,86400),skip:{}};
    for(const k of Object.keys(l.skip||{}).slice(0,60))if(/^\d{1,2}$/.test(k))o.live.skip[k]=int(l.skip[k],86400)}
  return o}
export const tidyRuns=h=>(Array.isArray(h)?h:[]).filter(s=>s&&/^r[\w-]{1,39}$/.test(s.id)&&stamp(s.at)&&has(s.run)).map(s=>({id:s.id,at:stamp(s.at),run:s.run,i:int(s.i,flat(s.run).length-1),sec:int(s.sec,86400),min:int(s.min,1440),ok:!!s.ok,km:Math.round(Math.max(0,Math.min(200,Number(s.km)||0))*100)/100,feel:['easy','good','hard'].includes(s.feel)?s.feel:null})).sort((a,b)=>b.at-a.at);

export const finished=D=>!!D.p.run&&D.p.run.i>=flat(D.p.run.id).length;
export const spec=(D,i=D.p.run.live?.i??D.p.run.i)=>flat(D.p.run.id)[i];
export function pick(D,id,i=0){D.p.run={id,i,live:null}}
export function start(D,now=Date.now()){const r=D.p.run;r.live={i:r.i,at:now,acc:0,t0:now,open:null,skip:{}}}
export function pause(D,now=Date.now()){const l=D.p.run.live;if(l.t0){l.acc+=Math.max(0,(now-l.t0)/1000);l.t0=null}}
export const resume=(D,now=Date.now())=>{D.p.run.live.t0=now};
/* Where the clock is: {pos, ps, j: current part or -1 when all are over, left}. */
export function where(D,now=Date.now()){const l=D.p.run.live,ps=parts(spec(D),l.open),end=ps.at(-1).to,pos=Math.min(end,l.acc+(l.t0?Math.max(0,(now-l.t0)/1000):0)),j=ps.findIndex(p=>pos<p.to);
  return{pos,ps,j,left:j<0?0:ps[j].to-pos,into:j<0?0:pos-ps[j].from}}
/* Go to the next part. Time skipped is not counted as time run. */
export function skip(D,now=Date.now()){const l=D.p.run.live,{ps,j,left,into}=where(D,now);if(j<0)return;
  if(ps[j].len===Infinity){l.open=Math.max(1,Math.floor(into));const go=!!l.t0;l.acc=ps[j].from+l.open;l.t0=go?now:null;return}
  l.skip[j]=Math.ceil(left);l.acc+=left}
/* Seconds really run so far, and whether the whole plan was run. */
export function tally(D,now=Date.now()){const l=D.p.run.live,{pos,ps}=where(D,now),on=ps.map((p,j)=>({...p,j})).filter(p=>RUNS.includes(p.k));
  const sec=Math.round(on.reduce((n,p)=>n+Math.max(0,Math.min(pos,p.to)-p.from-(l.skip[p.j]||0)),0)),want=on.reduce((n,p)=>n+p.len,0);
  return{sec,ok:pos>=on.at(-1).to-1&&sec>=want*.9}}
const next=(id,i)=>PROGRAMS[id].loop?(i+1)%flat(id).length:i+1;
/* Close the run. It moves the program on when the running was done. Returns the record, or null under half a minute of running. */
export function finish(D,now=Date.now()){const r=D.p.run,l=r.live,{sec,ok}=tally(D,now),{pos,j}=where(D,now),cut=Object.values(l.skip).reduce((a,b)=>a+b,0);
  r.live=null;if(sec<30)return null;
  const rec={id:'r'+now.toString(36),at:now,run:r.id,i:l.i,sec,min:Math.round(Math.max(sec,pos-cut)/60),ok,km:ok&&spec(D,l.i).km||0,feel:null};
  D.r=[rec,...D.r];if(ok)r.i=next(r.id,l.i);return rec}
/* A run that felt too hard is repeated. */
export function feel(D,rec,f){rec.feel=f;const r=D.p.run;if(rec.ok&&r.id===rec.run)r.i=f==='hard'?rec.i:next(rec.run,rec.i)}
export const longest=D=>Math.max(0,...D.r.map(x=>x.sec));
/* Best time for a finished distance run of this many km. */
export const best=(D,km)=>{const l=D.r.filter(x=>x.ok&&flat(x.run)[x.i].km===km).map(x=>x.sec);return l.length?Math.min(...l):0};
