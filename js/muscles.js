/* Which muscles each exercise trains, and the front and back body map. No DOM, no storage. */
import {S,F,X} from './program.js';
import {fit,rx} from './logic.js';
export const M={chest:'Chest',front:'Front shoulders',rear:'Rear shoulders',traps:'Upper back',lats:'Lats',lower:'Lower back',biceps:'Biceps',triceps:'Triceps',fore:'Forearms',abs:'Abs',side:'Side abs',hips:'Hip flexors',glutes:'Glutes',quads:'Quads',hams:'Hamstrings',calves:'Calves'};
/* 'main muscles|helping muscles'. A skill with a list has one entry per step. */
const PULL='lats biceps|traps rear fore abs',PUSH='chest triceps|front abs',DIP='chest triceps|front',PIKE='front triceps|chest traps abs',STAND='front|traps triceps fore abs glutes',
  PISTOL='quads glutes|hams calves abs hips',LSIT='abs hips|quads triceps lats front',BACK='lats front|chest biceps rear lower glutes abs',FRONT='lats abs|rear traps triceps fore glutes',FLAG='side lats front|traps triceps fore glutes abs',PLANCHE='front abs|chest biceps traps fore glutes lower',MU='lats chest triceps|biceps front traps fore abs';
const fill=(n,v,...a)=>[...a,...Array(n-a.length).fill(v)];
export const WORKS={pull:[PULL],push:[PUSH],dip:[DIP],row:['traps lats|rear biceps fore abs'],ham:['hams glutes|lower calves abs'],wpull:[PULL],wdip:[DIP],
  pistol:fill(6,PISTOL,'quads glutes|hams calves lower'),
  lsit:fill(7,LSIT,'triceps|chest front lats traps'),
  handstand:fill(8,STAND,'abs|front side glutes quads'),
  muscleup:[PULL,DIP,PULL,MU,MU,MU,MU],
  backlever:fill(7,BACK,PULL,'front biceps|chest lats fore'),
  flag:fill(6,FLAG,'lats front triceps|biceps traps abs'),
  hspu:fill(9,PIKE,PIKE,STAND),
  frontlever:fill(7,FRONT,PULL),onearm:fill(5,PULL),
  planche:fill(8,PLANCHE,PUSH)};
export const works=(k,step=0)=>{const l=WORKS[k];return l[Math.min(step,l.length-1)].split('|').map(s=>s.split(' '))};

/* Sets per muscle. A helping muscle gets half a set. Two minutes of balance practice count as one set. */
export function load(list){const out={};for(const id in M)out[id]={n:0,by:{}};
  for(const {k,step,sets} of list)works(k,step).forEach((ids,j)=>{for(const id of ids){const v=sets*(j?.5:1);out[id].n+=v;out[id].by[k]=(out[id].by[k]||0)+v}});return out}
const sets=i=>i.unit==='min'?i.sets.reduce((a,b)=>a+b,0)/2:i.sets.filter(v=>v>0).length;
export const recent=(D,days,now=Date.now())=>load(D.h.filter(s=>s.at>now-days*864e5&&s.at<=now).flatMap(s=>s.items).map(i=>({k:i.k,step:i.step,sets:sets(i)})));
export const upcoming=(D,now=Date.now())=>load(fit(D).keys.map(k=>{const r=rx(D,k,now);return{k,step:r.step,sets:r.unit==='min'?r.sets*r.t/2:r.sets}}));
/* Shade 0 to 4, compared with the hardest-worked muscle on the same map. */
export const shade=l=>{const mx=Math.max(...Object.values(l).map(m=>m.n));return Object.fromEntries(Object.entries(l).map(([id,m])=>[id,m.n?Math.ceil(m.n/mx*4):0]))};

/* The drawing. Points are for one half, x measured from the middle of the body; the other half is mirrored. */
const BODY='5.5 26 6.5 32.1 12.9 36.5 21 39.6 28.6 43.6 32.3 51.5 33.2 61.2 35.5 72.4 35.1 82.6 38.6 90.8 39.5 101 39.5 111.2 41.6 119.4 40.7 129.6 37.4 130.6 35.7 121.4 35.3 111.2 30.7 97.9 27.3 84.7 24.2 74.5 23.1 64.3 22.3 70.8 18.5 83.9 15.8 94.5 17.8 102.4 22.1 113.2 22.6 137.2 17.9 162.4 18.4 182.8 13.7 206.8 13.1 218.8 17.3 227.2 8.9 229.6 6.3 221.2 6.8 206.8 4.7 185.2 5.8 163.6 3.7 137.2';
const ARM='25.2 62.2 30.7 64.3 34.2 73.5 32.9 83.7 28 81.1 25.1 70.4',FORE='29.8 86.2 34 84.7 37.8 94.9 38.2 109.2 36 109.2 31.9 96.9';
const FRONT_SHAPES=[['traps','7 32.6 12.5 37.4 19.3 40.5 9.2 41.4 3.8 39.2'],['front','21 41.4 27.7 44.4 31.5 52.3 31.2 62.8 26.9 59.4 23.1 50.6'],['chest','0.8 44 9.2 42.2 19.7 42.7 22.7 51.5 19.7 60.2 10.1 63.3 0.8 60.7'],['biceps',ARM],['fore',FORE],
  ['abs','0.8 62.9 7.1 65.1 7.6 73 0.8 72.1'],['abs','0.8 73.9 7.6 74.7 7.6 82.2 0.8 81.8'],['abs','0.8 83.5 7.6 83.9 7.9 91 0.9 91'],['abs','0.9 92.7 7.8 92.7 6.9 101.5 1 107.7'],
  ['side','9.5 65.9 19.7 62.9 19.3 73.4 14.8 85.7 13.8 94.5 15.5 99.8 10.7 99.8 9.2 83.1'],['hips','9.9 102.4 16.1 100.2 19.3 105.5 13.7 110.7 6.3 112'],
  ['quads','20.5 109 21 130 18.9 149.2 15.2 157.6 14.2 134.8 16.3 112.6'],['quads','13.9 113.8 12.4 134.8 12.1 155.2 8.9 145.6 7.9 127.6 10 115'],['quads','6.3 130 7.4 146.8 10.2 160 6.6 160 4.7 145.6'],
  ['calves','15.8 168.4 16.8 184 13.3 203.2 12.8 185.2'],['calves','7.1 168.4 8.6 185.2 8.7 203.2 5.9 185.2']];
const BACK_SHAPES=[['traps','1 28.6 5 33.9 11.4 37.9 20.2 40.5 11.8 48 6.3 59.4 0.8 74.3'],['traps','12.6 50.1 22.7 56.3 21 61.6 13.9 62 8.4 58.9'],['rear','21.8 41.4 28.1 44.4 31.5 52.3 31.2 61.7 25.2 55.9 14.3 48.4'],['lats','7.1 61.1 13.9 63.8 21.4 63.8 20.6 73.4 16.1 85.7 9.1 91.8 2.9 77.8'],['triceps',ARM],['fore',FORE],
  ['lower','0.8 78.7 5.8 90.1 8.8 94.5 7.3 100.6 1 100.6'],['glutes','1 103.3 8.8 101.1 16.3 101.9 21 110.3 16.8 120.4 7.4 121.6 1.1 114.4'],['hams','4 126.4 10 125.8 10.3 145.6 8.6 162.4 6.1 158.8 4.5 143.2'],['hams','12.4 125.8 20.3 121.6 21 138.4 16.8 160 13.3 157.6 12.3 143.2'],
  ['calves','6.7 167.2 10.6 170.8 10.4 188.8 7.8 196 5.4 182.8'],['calves','12.6 170.8 16.2 167.2 17.4 182.8 14.1 196 12.2 188.8']];
const pts=s=>{const a=s.split(' ').map(Number);return a.flatMap((x,i)=>i%2?[]:[[x,a[i+1]]])},r2=n=>+n.toFixed(2);
/* A smooth closed line through the points. t is how round it is. */
const curve=(p,t)=>{const n=p.length,at=i=>p[(i+n)%n];return`M${p[0].map(r2)}`+p.map((b,i)=>{const a=at(i-1),c=at(i+1),d=at(i+2);return`C${r2(b[0]+(c[0]-a[0])*t)} ${r2(b[1]+(c[1]-a[1])*t)} ${r2(c[0]-(d[0]-b[0])*t)} ${r2(c[1]-(d[1]-b[1])*t)} ${r2(c[0])} ${r2(c[1])}`}).join('')+'Z'};
const flip=p=>p.map(([x,y])=>[-x,y]),half=pts(BODY),OUT=curve([...half,[0,111],...flip(half).reverse()],.16);
const shapes=l=>l.map(([id,s])=>{const p=pts(s);return[id,curve(p,.13)+curve(flip(p),.13)]});
const VIEWS=[['Front',shapes(FRONT_SHAPES)],['Back',shapes(BACK_SHAPES)]];
/* sh = shades from shade(), on = the muscle picked by the person */
export const bodyMap=(sh,on)=>VIEWS.map(([n,l])=>`<figure><svg class="man" viewBox="-45 1 90 231" role="img" aria-label="${n} of the body, shaded by sets. The list below has the numbers."><g class="skin"><ellipse cx="0" cy="15.5" rx="9.3" ry="12.8"/><path d="${OUT}"/></g>${l.map(([id,d])=>`<path class="m${sh[id]}${on===id?' on':''}" data-a="muscle" data-v="${id}" d="${d}"/>`).join('')}</svg><figcaption>${n}</figcaption></figure>`).join('');
