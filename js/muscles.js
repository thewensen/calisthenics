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
  handstand:fill(7,STAND,'abs|front side glutes quads'),
  muscleup:[PULL,DIP,PULL,MU,MU,MU],
  backlever:fill(6,BACK,PULL,'front biceps|chest lats fore'),
  flag:fill(6,FLAG,'lats front triceps|biceps traps abs'),
  hspu:fill(9,PIKE,PIKE,STAND),
  frontlever:fill(6,FRONT,PULL),onearm:fill(5,PULL),
  planche:fill(7,PLANCHE,PUSH)};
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
const BODY='5.5 23 6.5 30 14 35 25 38.5 34 43 38.5 52 39.5 63 42.3 74 41.8 84 46 92 47 102 47 112 49.5 120 48.5 130 44.5 131 42.5 122 42 112 36.5 99 32.5 86 28.8 76 27.5 66 26.5 74 22 89 17 101 18 110 21 122 21.5 142 17 163 17.5 180 13 200 12.5 210 16.5 217 8.5 219 6 212 6.5 200 4.5 182 5.5 164 3.5 142';
const ARM='30 64 36.5 66 40.7 75 39.2 85 33.3 82.5 29.9 72',FORE='35.5 87.5 40.5 86 45 96 45.5 110 42.8 110 38 98';
const FRONT_SHAPES=[['traps','7 30.5 14 36 23 39.5 11 40.5 4.5 38'],['front','25 40.5 33 44 37.5 53 37.2 64.5 32 61 27.5 51'],['chest','1 43.5 11 41.5 23.5 42 27 52 23.5 62 12 65.5 1 62.5'],['biceps',ARM],['fore',FORE],
  ['abs','1 65 8.5 67.5 9 76.5 1 75.5'],['abs','1 77.5 9 78.5 9 87 1 86.5'],['abs','1 88.5 9 89 8.8 97 1 97'],['abs','1 99 8.5 99 7 109 1 116'],
  ['side','11.3 68.5 23.5 65 23 77 17.5 91 14.8 101 16 107 11 107 11 88'],['hips','10 110 16.5 107.5 19 113.5 13 119.5 6 121'],
  ['quads','19.7 117.5 20 136 18 152 14.5 159 13.5 140 15.5 121.5'],['quads','13.2 122.5 11.8 140 11.5 157 8.5 149 7.5 134 9.5 123.5'],['quads','6 136 7 150 9.7 161 6.3 161 4.5 149'],
  ['calves','15 168 16 181 12.7 197 12.2 182'],['calves','6.8 168 8.2 182 8.3 197 5.6 182']];
const BACK_SHAPES=[['traps','1 26 5 32 13 36.5 24 39.5 14 48 7.5 61 1 78'],['traps','15 50.5 27 57.5 25 63.5 16.5 64 10 60.5'],['rear','26 40.5 33.5 44 37.5 53 37.2 63.5 30 57 17 48.5'],['lats','8.5 63 16.5 66 25.5 66 24.5 77 19 91 10 98 3.5 82'],['triceps',ARM],['fore',FORE],
  ['lower','1 83 6.5 96 9.5 101 7.5 108 1 108'],['glutes','1 111 9 108.5 16.5 109.5 20 119 16 128 7 129 1 123'],['hams','3.8 133 9.5 132.5 9.8 149 8.2 163 5.8 160 4.3 147'],['hams','11.8 132.5 19.3 129 20 143 16 161 12.7 159 11.7 147'],
  ['calves','6.4 167 10.1 170 9.9 185 7.4 191 5.1 180'],['calves','12 170 15.4 167 16.6 180 13.4 191 11.6 185']];
const pts=s=>{const a=s.split(' ').map(Number);return a.flatMap((x,i)=>i%2?[]:[[x,a[i+1]]])},r2=n=>+n.toFixed(2);
/* A smooth closed line through the points. t is how round it is. */
const curve=(p,t)=>{const n=p.length,at=i=>p[(i+n)%n];return`M${p[0].map(r2)}`+p.map((b,i)=>{const a=at(i-1),c=at(i+1),d=at(i+2);return`C${r2(b[0]+(c[0]-a[0])*t)} ${r2(b[1]+(c[1]-a[1])*t)} ${r2(c[0]-(d[0]-b[0])*t)} ${r2(c[1]-(d[1]-b[1])*t)} ${r2(c[0])} ${r2(c[1])}`}).join('')+'Z'};
const flip=p=>p.map(([x,y])=>[-x,y]),half=pts(BODY),OUT=curve([...half,[0,119],...flip(half).reverse()],.16);
const shapes=l=>l.map(([id,s])=>{const p=pts(s);return[id,curve(p,.13)+curve(flip(p),.13)]});
const VIEWS=[['Front',shapes(FRONT_SHAPES)],['Back',shapes(BACK_SHAPES)]];
/* sh = shades from shade(), on = the muscle picked by the person */
export const bodyMap=(sh,on)=>VIEWS.map(([n,l])=>`<figure><svg class="man" viewBox="-51 1 102 220" role="img" aria-label="${n} of the body, shaded by sets. The list below has the numbers."><g class="skin"><ellipse cx="0" cy="14.5" rx="8.6" ry="11.8"/><path d="${OUT}"/></g>${l.map(([id,d])=>`<path class="m${sh[id]}${on===id?' on':''}" data-a="muscle" data-v="${id}" d="${d}"/>`).join('')}</svg><figcaption>${n}</figcaption></figure>`).join('');
