/* Looping demos of how each step is done, drawn as the same stick figure as figures.js.
   A move is {gear, pose}: pose(s) gives [limb further away, body, centre of the head] for s from 0 (start) to 1 (end of the rep).
   Limb lengths never change, so build poses with bend() and out(). Canvas: 100 wide, from y -22 (head room) to the floor at 78. */
const SHIN=23,THIGH=26,TORSO=25,UPPER=14,FORE=14,LEG=SHIN+THIGH;
const rad=d=>d*Math.PI/180,pt=p=>p.map(n=>+n.toFixed(1)).join(' '),line=(...p)=>'M'+p.map(pt).join('L');
/* A point at a distance from p. 0 degrees is up, 90 is forward (right), 180 is down. */
const out=([x,y],deg,len)=>[x+Math.sin(rad(deg))*len,y-Math.cos(rad(deg))*len];
/* The knee or elbow between a and b, with bone lengths m and n. side 1 or -1 picks which way it bends. */
const bend=([ax,ay],[bx,by],m,n,side)=>{const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy),c=Math.min(d,m+n),q=(m*m-n*n+c*c)/(2*c),h=side*Math.sqrt(Math.max(0,m*m-q*q));
  return[ax+(dx*q-dy*h)/d,ay+(dy*q+dx*h)/d]};
/* A smooth path through three values: start, halfway, end. */
const via=(s,[a,b,c])=>a*(1-s)*(1-2*s)+b*4*s*(1-s)+c*s*(2*s-1),viaPt=(s,p)=>[0,1].map(i=>via(s,p.map(v=>v[i])));

/* One planted foot, the hips travelling down and back. hip, lean and free are [start, halfway, end]; free is the angle of the other leg. */
const squat=({gear,foot=[46,74],hip,lean,free,rear,arm=[150,115,88],hold})=>({gear,pose:s=>{
  const h=viaPt(s,hip),l=via(s,lean),sh=out(h,l,TORSO),knee=bend(foot,h,SHIN,THIGH,1),hand=hold||out(sh,via(s,arm),UPPER+FORE),elbow=bend(sh,hand,UPPER,FORE,hold?1:-1);
  return[rear?line(h,bend(h,rear,THIGH,SHIN,-1),rear):free?line(h,out(h,via(s,free),LEG)):'',line(foot,[foot[0]+7,foot[1]])+line(foot,knee,h,sh,elbow,hand),out(sh,l*.6+8,13)]}});
const TOP=[46,25.5],FREE=[152,118,87];
export const MOVES={pistol:[
  squat({gear:'M20 78H84',hip:[TOP,[35,42],[34,62]],lean:[4,34,27]}),
  squat({gear:'M6 78H94M8 57H28M12 57V78M24 57V78',foot:[68,74],hip:[[50,30],[48,40],[45,51]],lean:[6,12,14],rear:[19,53],arm:[150,132,118]}),
  squat({gear:'M10 78H94M66 -16V78',hip:[TOP,[36,42],[35,60]],lean:[4,28,34],free:FREE,hold:[66,19.5]}),
  squat({gear:'M10 78H94M12 54H38V78M12 54V78',hip:[TOP,[38,35],[32,49]],lean:[4,24,32],free:[152,126,95]}),
  squat({gear:'M10 78H94M12 65H38V78M12 65V78',hip:[TOP,[35,41],[33,60]],lean:[4,32,30],free:[152,119,89]}),
  squat({gear:'M20 78H84',hip:[TOP,[35,42],[34,64]],lean:[4,34,28],free:FREE})]};

/* The rhythm of a rep in seconds: lower with control, touch, drive up, stand. */
const DOWN=2,LOW=.4,UP=1.2,REST=.7,ALL=DOWN+LOW+UP+REST,N=10;
const ease=s=>Math.acos(1-2*s)/Math.PI;
const BEATS=[...Array(N+1).keys()].map(i=>i/N),FRAMES=[...BEATS.map(s=>[s,ease(s)*DOWN]),...BEATS.map(s=>[1-s,DOWN+LOW+ease(s)*UP]),[0,ALL]];
const TIMES=FRAMES.map(f=>+(f[1]/ALL).toFixed(4)).join(';');
/* The drawing as SVG. Without run it stays still at the end of the rep. */
export const demo=(k,i,run=true)=>{const m=MOVES[k]?.[i];if(!m)return'';
  const fr=FRAMES.map(([s])=>m.pose(s)),[far,body,head]=m.pose(1),an=(a,f)=>run?`<animate attributeName="${a}" dur="${ALL}s" repeatCount="indefinite" keyTimes="${TIMES}" values="${fr.map(f).join(';')}"/>`:'';
  return`<svg class="fig" viewBox="0 -22 100 104" aria-hidden="true"><path class="gear" d="${m.gear}"/>${far?`<path class="far" d="${far}">${an('d',f=>f[0])}</path>`:''}<path d="${body}">${an('d',f=>f[1])}</path><circle class="head" cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="7">${an('cx',f=>f[2][0].toFixed(1))}${an('cy',f=>f[2][1].toFixed(1))}</circle></svg>`};
