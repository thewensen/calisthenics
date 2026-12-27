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
const BODY='4.5 24 5.5 32 13 37.5 24 41 31 48 32.5 62 34.5 76 39 90 41.5 106 44.5 115 43.5 125 39.5 126 37.5 117 37 107 31 94 27.5 82 23.5 67 21.5 62 21 74 17.5 90 19.5 104 23 120 22.5 142 17.5 162 18.5 180 13.5 200 13 210 17 217 9 219 6.5 212 7 200 4.5 182 6 164 3.5 142';
const FORE='30.5 83.5 35 85.5 38.5 97 40 106 38 106.5 33 95';
const FRONT_SHAPES=[['traps','6 34 12 38.5 19 41 10 41.5 4 39'],['front','21.5 42 27.5 44.5 31 52 31 62 26.5 57 22.5 50'],['chest','1 44.5 9 43 19.5 43.5 22 52 19 60 10 63 1 60.5'],['biceps','25 60 30 65 32.5 75 31 81.5 28 78 25 67'],['fore',FORE],
  ['abs','1 65 8 65.5 8.5 74 1 74'],['abs','1 76 8.5 76 8.5 84.5 1 84.5'],['abs','1 86.5 8.5 86.5 8.5 95 1 95'],['abs','1 97 8.5 97 7 107 1 114'],
  ['side','10.5 66 18.5 63.5 19 74 15.5 90 17.5 101 11 105 10.5 86'],['hips','10 108.5 18.5 103.5 20.5 111 14 116.5 6 118'],
  ['quads','21 114 21.5 134 19.5 151 15.5 158 14.5 138 17 118.5'],['quads','14.5 119.5 12.8 138 12.5 156 9 148 8 132 10.5 120.5'],['quads','6.5 134 7.5 149 10.5 160 6.8 160 4.8 148'],
  ['calves','15.8 168 17 181 13.5 197 13 182'],['calves','7 168 8.7 182 8.8 197 5.8 182']];
const BACK_SHAPES=[['traps','1 28 4.5 33 12 39 20 41.5 12 49 6.5 61 1 75'],['traps','13.5 51 23 57.5 20.5 62.5 14 63 9 60'],['rear','22 42.5 28 45 31 53 31 61.5 25 56 15 49.5'],['lats','7.5 63 14 65.5 20 65 19.5 76 15.5 89 9.5 94 3.5 79'],['triceps','25 60 30 64 32.5 75 31 81.5 28 78 25 67'],['fore',FORE],
  ['lower','1 80 6.5 93 9.5 98 7.5 105 1 106'],['glutes','1 109 9 106.5 17.5 107 21.5 117 17 126 7 127 1 121'],['hams','3.8 131 10 130.5 10.3 148 8.5 162 6 159 4.3 145'],['hams','12.5 130.5 20.5 127 21 142 17 160 13.2 158 12.3 145'],
  ['calves','6.7 167 10.7 170 10.5 185 7.8 191 5.3 180'],['calves','12.7 170 16.3 167 17.7 180 14.2 191 12.3 185']];
const pts=s=>{const a=s.split(' ').map(Number);return a.flatMap((x,i)=>i%2?[]:[[x,a[i+1]]])},r2=n=>+n.toFixed(2);
/* A smooth closed line through the points. t is how round it is. */
const curve=(p,t)=>{const n=p.length,at=i=>p[(i+n)%n];return`M${p[0].map(r2)}`+p.map((b,i)=>{const a=at(i-1),c=at(i+1),d=at(i+2);return`C${r2(b[0]+(c[0]-a[0])*t)} ${r2(b[1]+(c[1]-a[1])*t)} ${r2(c[0]-(d[0]-b[0])*t)} ${r2(c[1]-(d[1]-b[1])*t)} ${r2(c[0])} ${r2(c[1])}`}).join('')+'Z'};
const flip=p=>p.map(([x,y])=>[-x,y]),half=pts(BODY),OUT=curve([...half,[0,119],...flip(half).reverse()],.16);
const shapes=l=>l.map(([id,s])=>{const p=pts(s);return[id,curve(p,.13)+curve(flip(p),.13)]});
const VIEWS=[['Front',shapes(FRONT_SHAPES)],['Back',shapes(BACK_SHAPES)]];
/* sh = shades from shade(), on = the muscle picked by the person */
export const bodyMap=(sh,on)=>VIEWS.map(([n,l])=>`<figure><svg class="man" viewBox="-47 1 94 220" role="img" aria-label="${n} of the body, shaded by sets. The list below has the numbers."><g class="skin"><ellipse cx="0" cy="15" rx="9.5" ry="12.5"/><path d="${OUT}"/></g>${l.map(([id,d])=>`<path class="m${sh[id]}${on===id?' on':''}" data-a="muscle" data-v="${id}" d="${d}"/>`).join('')}</svg><figcaption>${n}</figcaption></figure>`).join('');
