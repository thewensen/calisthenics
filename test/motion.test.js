import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{MOVES,demo}from'../js/motion.js';import{S}from'../js/program.js';
const pts=d=>[...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const SS=[...Array(21).keys()].map(i=>i/20);
test('a skill with demos has one for every step',()=>{for(const k in MOVES)assert.equal(MOVES[k].length,S[k].st.length,k)});
test('limbs keep their length, the foot stays planted and everything stays in the picture',()=>{for(const k in MOVES)MOVES[k].forEach((m,i)=>{const at=s=>{const[far,body,head]=m.pose(s);return{far:pts(far),body:pts(body),head}},a=at(0);
  for(const s of SS){const b=at(s),id=`${k} ${i} at ${s}`;assert.deepEqual(b.body.slice(0,3),a.body.slice(0,3),id);
    for(const g of['far','body'])for(let j=g==='body'?3:1;j<b[g].length;j++)assert.ok(Math.abs(len(b[g][j],b[g][j-1])-len(a[g][j],a[g][j-1]))<.3,`${id} ${g} ${j}`);
    for(const[x,y]of[...b.far,...b.body])assert.ok(x>3&&x<97&&y>-19&&y<75.5,`${id}: ${x} ${y}`);assert.ok(b.head[1]>-15,id)}})});
test('every animation has one value per key time, in order from 0 to 1',()=>{for(const k in MOVES)MOVES[k].forEach((_,i)=>{const h=demo(k,i);for(const[,t,v]of h.matchAll(/keyTimes="([^"]+)" values="([^"]+)"/g)){const n=t.split(';').map(Number);assert.equal(n.length,v.split(';').length);assert.equal(n[0],0);assert.equal(n.at(-1),1);n.reduce((a,b)=>(assert.ok(b>=a),b))}
  assert.doesNotMatch(h,/NaN|undefined/);assert.doesNotMatch(demo(k,i,false),/animate/)})});
test('the demos work offline',()=>assert.match(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),/js\/motion\.js/));
