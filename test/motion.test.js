import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{MOVES,EXTRAS,WARM,EASYMOVES,movesFor,demo}from'../js/moves.js';import{SHIN,THIGH,TORSO}from'../js/motion.js';import{S,F,X}from'../js/program.js';import{EX}from'../js/extras.js';import{DRILLS,EASY}from'../js/warmup.js';
const KEYS=[...Object.keys(S).flatMap(k=>S[k].st.map((_,i)=>k+':'+i)),...Object.keys(F).flatMap(k=>[k+':0',k+'0:0']),...Object.keys(X).map(k=>k+':0'),...Object.keys(EX).flatMap(k=>(EX[k].lv||[0]).map((_,i)=>`x-${k}:${i}`)),...Object.keys(DRILLS).map(k=>'w-'+k),...new Set(Object.values(EASY).flat().map(e=>'easy:'+e[1]))];
const ALL=Object.entries({...MOVES,...EXTRAS,...WARM,...EASYMOVES}).flatMap(([k,v])=>[v].flat(2).map((m,i)=>[k+' '+i,m]));
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),SS=[...Array(21).keys()].map(i=>i/20);
test('every exercise in the app has a demo',()=>{assert.deepEqual(KEYS.filter(k=>!movesFor(k).length),[])});
test('limbs keep their length all the way through',()=>{const off=new Set();for(const[id,m]of ALL)for(const s of SS){const{j}=m.pose(s),arm=Math.max(len(j.S,j.elbow),14);
  for(const[a,b,l]of[['H','N',THIGH],['N','F',SHIN],['H','N2',THIGH],['N2','F2',SHIN],['B','H',TORSO],['elbow','hand',arm],['S','elbow',arm]])if(j[b]&&!(Math.abs(len(j[a],j[b])-l)<.6))off.add(`${id} ${a}-${b} ${len(j[a],j[b]).toFixed(1)} at ${s}`)}
  assert.deepEqual([...off],[])});
test('nobody sinks through the floor',()=>{const off=new Set();for(const[id,m]of ALL){const y=Math.max(...[...m.gear.matchAll(/M(-?[\d.]+) ([\d.]+)H(\d+)/g)].filter(x=>x[3]-x[1]>40).map(x=>+x[2]),0);if(y<70)continue;for(const s of SS){const{j}=m.pose(s);for(const q in j)if(!(j[q][1]<y-1))off.add(`${id} ${q} ${j[q][1].toFixed(1)} at ${s}`)}}
  assert.deepEqual([...off],[])});
test('every animation has one value per key time, in order from 0 to 1',()=>{for(const k of KEYS){const h=demo(k);for(const[,t,v]of h.matchAll(/keyTimes="([^"]+)" values="([^"]+)"/g)){const n=t.split(';').map(Number);assert.equal(n.length,v.split(';').length,k);assert.equal(n[0],0);assert.equal(n.at(-1),1);n.reduce((a,b)=>(assert.ok(b>=a),b))}
  assert.doesNotMatch(h,/NaN|undefined/,k);assert.doesNotMatch(demo(k,false),/animate/)}});
test('the demos work offline',()=>{const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');assert.match(sw,/js\/motion\.js/);assert.match(sw,/js\/moves\.js/)});
