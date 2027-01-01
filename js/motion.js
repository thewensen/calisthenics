/* Looping demos of how each exercise is done, drawn as the same stick figure as figures.js.
   A move is a list of key poses plus what stays fixed. The engine blends the poses, works out the joints so that
   limb lengths never change, and writes one looping SVG. The moves themselves are in moves.js.
   Directions are in degrees: 0 up, 90 right, 180 down, -90 left. The floor is at y 78, so hands and feet on it are at y 74. */
export const SHIN=23,THIGH=26,TORSO=25,ARM=14,NECK=13;
const rad=d=>d*Math.PI/180,pt=p=>p.map(n=>+n.toFixed(1)).join(' '),sum=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k];
export const line=(...p)=>'M'+p.map(pt).join('L');
export const dir=(deg,len=1)=>[Math.sin(rad(deg))*len,-Math.cos(rad(deg))*len];
const out=(p,deg,len)=>sum(p,dir(deg,len));
/* The knee or elbow between a and b, with bone lengths m and n. side 1 or -1 picks which way it bends. */
const bend=([ax,ay],[bx,by],m,n,side)=>{const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01,c=Math.min(d,m+n),q=(m*m-n*n+c*c)/(2*c),h=side*Math.sqrt(Math.max(0,m*m-q*q));
  return[ax+(dx*q-dy*h)/d,ay+(dy*q+dx*h)/d]};
/* A smooth path through the key values, spread evenly over s from 0 to 1. */
const curve=(v,s)=>{const n=v.length-1;if(!n)return v[0];const i=Math.min(n-1,Math.floor(s*n)),t=s*n-i,a=v[i],b=v[i+1],m=i?(b-v[i-1])/2:0,k=i<n-1?(v[i+2]-a)/2:0;
  return a+(b-a)*t*t*(3-2*t)*(n===1?0:1)+(n===1?(b-a)*t:0)+(n===1?0:m*t*(1-t)*(1-t)-k*t*t*(1-t))};
const blend=(keys,s)=>{const o={};for(const f of new Set(keys.flatMap(Object.keys))){const d=f==='e'?1:f==='g'?0:keys.find(k=>k[f]!=null)[f],v=keys.map(k=>k[f]??d);o[f]=Array.isArray(v[0])?v[0].map((_,i)=>curve(v.map(x=>x[i]),s)):curve(v,s)}return o};

/* Seen from the side: one arm, and a second leg (further away) where it does something else.
   Key pose fields: t shoulder to hip, l hip to knee, k knee to foot (l if left out), L and K the other leg,
   a hand to shoulder with e how straight the arm is (1 = straight), u shoulder to elbow and f elbow to hand for a free arm,
   h shoulder to head, g how far the chest sinks away from the shoulders in direction gd, ft a foot held in place, at a moving anchor.
   Options: hand, foot, knee, hip or sh = the fixed point; grip = a fixed hand when the anchor is elsewhere; el and kn = bend sides;
   flat = keep the body straight with the feet on the floor; wall = slide along so the feet stay at this x; toe = draw the standing foot; arm = half the arm's length. */
const sideJoints=(o,p)=>{const k=p.k??p.l,g=p.g||0,gd=p.gd??180,arm=o.arm||ARM,j={};let S,B,H,N,F;
  const legs=()=>{if(p.ft){F=p.ft;N=bend(H,F,THIGH,SHIN,o.kn||-1)}else{N=out(H,p.l,THIGH);F=out(N,k,SHIN)}};
  if(o.hand||p.hand&&p.a!=null){S=out(p.hand||o.hand,p.a,arm*2*(p.e??1));B=out(S,gd,g);
    if(o.flat){const d=180-Math.acos((74-B[1])/(TORSO+THIGH+SHIN))/Math.PI*180;p.t=p.l=d;H=out(B,d,TORSO);N=out(H,d,THIGH);F=out(N,d,SHIN)}else{H=out(B,p.t,TORSO);legs()}}
  else if(o.sh){B=S=o.sh;H=out(B,p.t,TORSO);legs()}
  else{if(o.hip||p.at){H=p.at||o.hip;legs()}else{F=o.foot;N=o.knee||out(F,k,-SHIN);if(o.knee)F=out(N,k,SHIN);H=out(N,p.l,-THIGH)}B=out(H,p.t,-TORSO);S=out(B,gd,-g)}
  const hand=(o.hand||p.hand&&p.a!=null)?p.hand||o.hand:p.grip||o.grip;
  j.hand=hand||out(out(S,p.u,ARM),p.f??p.u,ARM);j.elbow=hand?bend(S,hand,arm,arm,o.el||1):out(S,p.u,ARM);
  Object.assign(j,{S,B,H,N,F,head:out(B,p.h??p.t+180,NECK)});if(p.L!=null){j.N2=out(H,p.L,THIGH);j.F2=out(j.N2,p.K??p.L,SHIN)}if(p.f2){j.F2=p.f2;j.N2=bend(H,p.f2,THIGH,SHIN,o.kn2||o.kn||-1)}
  if(o.wall!=null){const d=o.wall-F[0];for(const q in j)j[q]=[j[q][0]+d,j[q][1]]}return j};
const side=(o,p)=>{const j=sideJoints(o,p),sunk=Math.hypot(j.B[0]-j.S[0],j.B[1]-j.S[1])>.05;
  return{far:j.F2?line(j.H,j.N2,j.F2):'',body:(o.toe?line(j.F,sum(j.F,[7,0])):'')+line(j.F,j.N,j.H,j.B,...(sunk?[j.S]:[]),j.elbow,j.hand),head:j.head,extra:o.extra?o.extra(j,p):'',j}};

/* Seen from the front: both arms start at the base of the neck, at n. Hands are fixed points (r, q), or free by angle (u, f and v, w).
   r and u, f are the arm on the left of the picture. ground = move up or down so the lower foot stays on the floor. */
const front=(o,p)=>{let n=p.n;const g=p.g||0,t=p.t??180;let B=out(n,t,g);const legs=()=>{const H=out(B,t,TORSO),A=out(H,p.l,THIGH),C=out(H,p.L,THIGH);return[H,A,out(A,p.k??p.l,SHIN),C,out(C,p.K??p.L,SHIN)]};
  let q=legs();if(o.ground){const d=74-Math.max(q[2][1],q[4][1]);n=sum(n,[0,d]);B=sum(B,[0,d]);q=legs()}
  const r=p.r||o.r,w=p.q||o.q,E=r?bend(n,r,ARM,ARM,o.er||-1):out(n,p.u,ARM),G=w?bend(n,w,ARM,ARM,o.eq||1):out(n,p.v,ARM),R=r||out(E,p.f??p.u,ARM),W=w||out(G,p.w??p.v,ARM),[H,N,F,N2,F2]=q;
  const j={S:n,B,H,N,F,N2,F2,hand:R,hand2:W,elbow:E,elbow2:G,head:out(B,p.h??t+180,NECK)};
  return{far:'',body:line(R,E,n,G,W)+line(n,B,H)+line(F,N,H,N2,F2),head:j.head,extra:o.extra?o.extra(j,p):'',j}};

/* A move: {gear, pose(s), beat, view}. beat = seconds to go, stay, come back and stay. */
export const REP=[2,.4,1.2,.7],PULL=[1.1,.4,2,.7],HOLD=[1.5,2.8,1.3,.6],SLOW=[3.4,.4,1,.5],EVEN=[.9,.1,.9,.1];
const nums=d=>{const xs=[],ys=[];let m;const re=/([MLHV])(-?[\d.]+)(?: (-?[\d.]+))?|L?(-?[\d.]+) (-?[\d.]+)/g;while(m=re.exec(d)){if(m[1]==='H')xs.push(+m[2]);else if(m[1]==='V')ys.push(+m[2]);else if(m[1]){xs.push(+m[2]);ys.push(+m[3])}}return[xs,ys]};
const build=draw=>(gear,o,keys,beat=REP)=>{const pose=s=>draw(o,blend(keys,s));let view;
  return{gear,pose,beat,get view(){if(view)return view;const[xs,ys]=nums(gear);for(let i=0;i<=12;i++){const p=pose(i/12);for(const d of[p.far,p.body,p.extra]){const[x,y]=nums(d);xs.push(...x);ys.push(...y)}xs.push(p.head[0]-4,p.head[0]+4);ys.push(p.head[1]-4,p.head[1]+4)}
    const x0=Math.min(...xs)-4,x1=Math.max(...xs)+4,y0=Math.min(...ys)-4,y1=Math.max(...ys)+4,z=Math.max(104,x1-x0,y1-y0),h=Math.max(64,y1-y0);return view=[(x0+x1-z)/2,y1-h,z,h].map(n=>+n.toFixed(1)).join(' ')}}};
export const fromSide=build(side),fromFront=build(front);

/* Where a rep is, from 0 to 1, a number of seconds after it began. */
export const length=m=>m.beat.reduce((a,b)=>a+b,0);
export const at=(m,sec)=>{const[go,stay,back]=m.beat,t=sec%length(m),smooth=x=>(1-Math.cos(Math.PI*x))/2;return t<go?smooth(t/go):t<go+stay?1:t<go+stay+back?1-smooth((t-go-stay)/back):0};
/* The drawing as SVG at one moment, and the same drawing moved on to another. */
const fix=n=>n.toFixed(1);
export const draw=(m,s)=>{const e=m.pose(s);
  return`<svg class="fig" viewBox="${m.view}" aria-hidden="true"><path class="gear" d="${m.gear}"/>${e.far?`<path class="far" data-p="far" d="${e.far}"/>`:''}${e.extra?`<path class="gear" data-p="extra" d="${e.extra}"/>`:''}<path data-p="body" d="${e.body}"/><circle class="head" cx="${fix(e.head[0])}" cy="${fix(e.head[1])}" r="7"/></svg>`};
const redraw=(svg,m,s)=>{const e=m.pose(s);for(const p of svg.querySelectorAll('[data-p]'))p.setAttribute('d',e[p.dataset.p]);const c=svg.querySelector('.head');c.setAttribute('cx',fix(e.head[0]));c.setAttribute('cy',fix(e.head[1]))};
/* Plays every .demo on the page from the moment it appears. SVG's own <animate> is not used: on iPhone it stayed stopped
   when added to a page that was already open. Each demo keeps its place when the screen around it is drawn again. */
export const playDemos=movesOf=>{const clock=new Map();let on=0,last=0;
  const tick=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;
    const box=new Map([...document.querySelectorAll('.demo')].map(e=>[e,e.getBoundingClientRect()]).filter(([,r])=>r.width)),els=[...box.keys()],seen=new Set(els.map(e=>e.dataset.v));for(const k of clock.keys())if(!seen.has(k))clock.delete(k);
    const live=els.filter(e=>!e.classList.contains('off')&&!e.closest('[inert]')),near=live.filter(e=>box.get(e).bottom>0&&box.get(e).top<innerHeight);
    for(const k of new Set(near.map(e=>e.dataset.v)))clock.set(k,(clock.get(k)??-dt)+dt);
    for(const e of near){const ms=movesOf(e.dataset.v);e.querySelectorAll('svg').forEach((g,i)=>redraw(g,ms[i],at(ms[i],clock.get(e.dataset.v))))}
    on=live.length?requestAnimationFrame(tick):0};
  const wake=()=>{if(!on){last=performance.now();on=requestAnimationFrame(tick)}};
  new MutationObserver(wake).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','inert','open']});wake()};
