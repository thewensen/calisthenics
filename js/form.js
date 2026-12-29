/* Form check: turns tracked body points into reps or a hold, a score and cues. No DOM, no camera.
   A frame is {t: seconds, p: 33 points [x, y, visibility] in pixels} in MediaPipe Pose order, or p null when nobody was found.
   The limits below are general coaching judgement. They were tuned on a handful of real clips, so they are a guide, not a verdict. */
export const MOVES={
push:{n:'Push-ups',rep:true,set:'Phone on the floor or a low box, 2 to 3 m away, so your whole body fits in the picture lying across it.',fig:['push',null]},
squat:{n:'Squats',rep:true,set:'Phone at about hip height, 2 to 3 m away. Stand side-on with your head and feet in the picture.',fig:['pistol',0]},
hand:{n:'Handstand hold',rep:false,set:'Phone upright near the floor, 3 to 4 m away. Leave room above you for your feet.',fig:['handstand',null]}};
/* Which check fits an exercise in the program, by its name. */
export const checkFor=n=>/^(strict push-up|push-ups?)$/i.test(n)?'push':/^deep squat$/i.test(n)?'squat':/^(wall-facing|short|full) handstand$/i.test(n)?'hand':null;

const J={s:11,e:13,w:15,h:23,k:25,a:27,heel:29,toe:31},ang=(a,b,c)=>{const x=a[0]-b[0],y=a[1]-b[1],u=c[0]-b[0],v=c[1]-b[1];return Math.abs(Math.atan2(x*v-y*u,x*u+y*v))*180/Math.PI};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])||1,mean=l=>l.reduce((a,b)=>a+b,0)/(l.length||1),pc=(l,q)=>{const s=[...l].sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(q*s.length))]},med=l=>pc(l,.5);
/* 100 at the good end, 0 at the bad end, straight line between. */
const ramp=(v,good,bad)=>Math.round(100*Math.max(0,Math.min(1,(v-bad)/(good-bad))));
/* The side of the body nearer the camera is the one the tracker is surer of. */
const side=fr=>{const v=o=>mean(fr.flatMap(f=>Object.values(J).slice(0,6).map(j=>f.p[j+o][2])));return v(1)>v(0)?1:0};
/* How far the hip sits off the straight line from shoulder to ankle, as a share of its length. The sign says which side. */
const off=q=>{const l=dist(q.s,q.a);return((q.h[0]-q.s[0])*(q.a[1]-q.s[1])-(q.h[1]-q.s[1])*(q.a[0]-q.s[0]))/l/l};
const DOWN={push:.88,squat:.89},UP=.94;

function measure(move,f,o){const q={};for(const k in J)q[k]=f.p[J[k]+o];
  const m={t:f.t,i:f.i,q,elbow:ang(q.s,q.e,q.w),knee:ang(q.h,q.k,q.a),vis:mean(['s','h','k','a',...(move==='squat'?[]:['e','w'])].map(k=>q[k][2])),
    wide:Math.abs(f.p[11][0]-f.p[12][0])/(Math.hypot((f.p[11][0]+f.p[12][0]-f.p[23][0]-f.p[24][0])/2,(f.p[11][1]+f.p[12][1]-f.p[23][1]-f.p[24][1])/2)||1)};
  if(move==='push'){m.ok=Math.abs(q.s[0]-q.a[0])>1.3*Math.abs(q.s[1]-q.a[1])&&q.w[1]>q.s[1]&&Math.abs(q.w[0]-q.s[0])<dist(q.s,q.a)*.45&&ang(q.w,q.s,q.h)<130;m.v=q.w[1]-q.s[1];m.sag=off(q)*(q.a[0]>q.s[0]?-1:1)}
  if(move==='squat'){m.ok=q.s[1]<q.h[1]&&q.a[1]>q.h[1]&&q.a[1]>q.k[1];m.v=q.a[1]-q.h[1];m.thigh=Math.atan2(q.k[1]-q.h[1],Math.abs(q.k[0]-q.h[0]))*180/Math.PI;m.lean=Math.atan2(Math.abs(q.s[0]-q.h[0]),q.h[1]-q.s[1])*180/Math.PI}
  if(move==='hand'){const up=q.w[1]-q.a[1];m.ok=q.w[1]>q.s[1]&&q.s[1]>q.h[1]&&q.h[1]>q.k[1]&&q.h[1]>q.a[1]&&Math.abs(q.a[0]-q.w[0])<up*.45;m.open=ang(q.w,q.s,q.h);m.off=off(q);m.lean=Math.abs(q.a[0]-q.w[0])/(up||1);
    const ft=dist(q.heel,q.toe),d=q.toe[0]-q.heel[0];m.front=Math.abs(d)>ft*.35?Math.sign(d):0}
  return m}
const prep=(move,frames)=>{const fr=frames.map((f,i)=>({...f,i})).filter(f=>f.p);if(!fr.length)return{fr,ms:[]};const o=side(fr);return{fr,ms:fr.map(f=>measure(move,f,o)).filter(m=>m.ok)}};

/* Reps: how high the shoulder or hip is, against its highest point in the seconds around it, has to drop and come back. */
function reps(move,ms){const v=ms.map((m,i)=>med(ms.slice(Math.max(0,i-1),i+2).map(x=>x.v))),out=[];let a=null,low=0,top=0,j=0;
  ms.forEach((m,i)=>{while(ms[j].t<m.t-4)j++;let mx=0;for(let n=j;n<ms.length&&ms[n].t<m.t+4;n++)mx=Math.max(mx,v[n]);const h=v[i]/mx;
    if(a!=null&&m.t-ms[i-1].t>1.5)a=null;
    if(a==null){if(h<DOWN[move]&&i&&v[i-1]>v[i]){a=i;low=i}}else{if(v[i]<v[low])low=i;if(h>UP){const len=m.t-ms[a].t;if(len>.35&&len<10)out.push({from:a,low,to:i,drop:1-v[low]/mx});a=null}}});
  for(const[n,r]of out.entries()){const cut=v[r.low]+(Math.max(v[r.from],v[r.to])-v[r.low])*.2,bt=ms.slice(r.from,r.to+1).filter((_,x)=>v[r.from+x]<=cut),tops=(a,b)=>ms.slice(Math.max(0,a),b);
    r.bottom=bt;r.after=tops(r.to,out[n+1]?.from+1||r.to+12);r.all=ms.slice(r.from,r.to+1);r.i=ms[r.low].i;r.end=ms[r.to].t}
  return out}

/* Holds: upside-down stretches with no gap over 0.4 s. */
function holds(ms){const out=[];for(const m of ms){const l=out.at(-1);if(l&&m.t-l.at(-1).t<=.4)l.push(m);else out.push([m])}return out.map(l=>({l,len:l.at(-1).t-l[0].t}))}

/* While filming: how many reps or seconds so far, and whether the set looks over. */
export function live(move,frames){const now=frames.at(-1)?.t??0,{ms}=prep(move,frames);
  if(MOVES[move].rep){const r=ms.length?reps(move,ms):[];return{n:r.length,over:r.length>0&&now-r.at(-1).end>5}}
  const h=holds(ms),l=h.at(-1),on=l&&now-l.l.at(-1).t<=.4,best=Math.max(0,...h.map(x=>x.len));return{n:on?l.len:best,on:!!on,over:best>=2&&!on&&now-Math.max(...h.filter(x=>x.len>=2).map(x=>x.l.at(-1).t))>2}}

const CUE={
push:{depth:['Go lower','Bring your chest closer to the floor before you press up.'],lock:['Finish each rep','Press all the way up until your elbows are straight.'],sag:['Lift your hips','They sag below the line from shoulders to heels. Squeeze your glutes and brace your stomach.'],pike:['Lower your hips','They sit above the line from shoulders to heels. Make one straight line.']},
squat:{depth:['Sit deeper','Aim to bring your hips down to knee height or lower, with your heels flat.'],lock:['Stand all the way up','Straighten your hips and knees at the top of each rep.'],lean:['Keep your chest up','Your upper body tips far forward at the bottom. Reach your arms in front to balance it.']},
hand:{elbow:['Straighten your elbows','Lock your arms and push the floor away.'],open:['Push taller','Open your shoulders so your arms, ears and ribs line up.'],arch:['Flatten your back','Your hips and legs bow into an arch. Pull your ribs in and squeeze your glutes.'],pike:['Open your hips','You are bent at the hips. Lift your feet up over them.'],line:['Make a straighter line','Your hips sit off the line from shoulders to feet. Squeeze your glutes and pull your ribs in.'],knee:['Straighten your legs','Lock your knees and point your toes.'],lean:['Stack over your hands','Your feet are well to one side of your hands. Bring them back over the top.']}};
const NAME={depth:'Depth',lock:'Full finish',line:'Body line',lean:'Chest up',elbow:'Straight arms',open:'Open shoulders',knee:'Straight legs',stack:'Over your hands'};
const fail=(why,d)=>({ok:false,why,d});

/* The whole check. ok:false says why there is no score, instead of guessing one. */
export function check(move,frames){const{fr,ms}=prep(move,frames),rep=MOVES[move].rep;
  if(fr.length<Math.max(5,frames.length*.25))return fail('We couldn’t see you','Make sure your whole body is in the picture and the room is bright.');
  let used,parts,n,shot;
  const none=rep?fail('No full reps found','Film side-on with your whole body in the picture, and do each rep all the way down and up.'):fail('No handstand found','Film side-on, and leave enough room above you for your feet.');
  if(!ms.length)return none;
  if(rep){const rs=reps(move,ms);if(!rs.length)return none;used=rs.flatMap(r=>r.all);n=rs.length;
    const per=rs.map(r=>{const b=r.bottom,top=r.after.length?r.after:[r.all.at(-1)];
      if(move==='push'){const sag=med(r.all.map(m=>m.sag));return{depth:[ramp(med(b.map(m=>m.elbow)),95,135),'depth'],lock:[ramp(pc(top.map(m=>m.elbow),.8),152,120),'lock'],line:[ramp(Math.abs(sag),.05,.17),sag>0?'sag':'pike'],r}}
      return{depth:[ramp(med(b.map(m=>m.thigh)),12,50),'depth'],lock:[ramp(pc(top.map(m=>m.knee),.8),160,130),'lock'],lean:[ramp(med(b.map(m=>m.lean)),45,75),'lean'],r}});
    parts=Object.keys(per[0]).filter(k=>k!=='r').map(k=>{const bad=per.filter(p=>p[k][0]<70),w=per.reduce((a,b)=>b[k][0]<a[k][0]?b:a);return{k,v:Math.round(mean(per.map(p=>p[k][0]))),cue:w[k][1],bad:bad.length,i:k==='lock'?(w.r.after[0]?.i??w.r.i):w.r.i}});
    shot=per[0].r.i}
  else{const h=holds(ms).sort((a,b)=>b.len-a.len)[0];if(h.len<1)return none;n=h.len;const l=h.l.filter(m=>m.t>=h.l[0].t+h.len*.15&&m.t<=h.l[0].t+h.len*.9),g=k=>med(l.map(m=>m[k]));used=l.length?l:h.l;
    const d=g('off'),fw=mean(l.map(m=>m.front)),mid=l[Math.floor(l.length/2)].i,/* off is positive when the hip is left of the line */hip=-Math.sign(d)*(Math.abs(fw)>.6?Math.sign(fw):0);
    parts=[['elbow',ramp(g('elbow'),152,120),'elbow'],['open',ramp(g('open'),165,135),'open'],['line',ramp(Math.abs(d),.05,.2),hip>0?'arch':hip<0?'pike':'line'],['knee',ramp(g('knee'),162,125),'knee'],['stack',ramp(g('lean'),.1,.32),'lean']].map(([k,v,cue])=>({k,v,cue,i:mid}));shot=mid}
  if(mean(used.map(m=>m.vis))<.5)return fail('The picture wasn’t clear enough','Try brighter light, plain clothes that stand out, and a spot with nothing in front of you.');
  if(move!=='push'&&med(used.map(m=>m.wide))>.65)return fail('Turn side-on','The check only works from the side. Turn a quarter turn and film again.');
  const low=parts.filter(p=>p.v<80).sort((a,b)=>a.v-b.v).slice(0,2),vs=parts.map(p=>p.v);
  return{ok:true,move,n:rep?n:Math.round(n*10)/10,score:Math.round(mean(vs)*.6+Math.min(...vs)*.4),shaky:mean(used.map(m=>m.vis))<.75,
    parts:parts.map(p=>({n:NAME[p.k],v:p.v})),cues:low.map(p=>({t:CUE[move][p.cue][0],d:CUE[move][p.cue][1],in:rep&&n>1?p.bad:0})),shot:low[0]?.i??shot}}
export const BONES=[[11,13],[13,15],[11,23],[23,25],[25,27],[12,14],[14,16],[12,24],[24,26],[26,28],[11,12],[23,24]];
