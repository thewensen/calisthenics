/* The measurable design rules from the top of css/app.css. */
import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),css=read('css/app.css').replace(/\/\*[^]*?\*\//g,''),app=read('js/app.js'),cam=read('js/camera.js');
const decl=re=>[...css.matchAll(re)].map(m=>[m[1],m[2]]);
test('spacing and sizes sit on the 8 point grid, with 4 as the half step',()=>{const off=[];
  for(const[p,v]of decl(/[;{](padding(?:-\w+)?|margin(?:-\w+)?|gap|(?:min-|max-)?height|line-height|border-radius)\s*:([^;}]+)/g))for(const[,n]of v.matchAll(/(-?[\d.]+)px/g))if(Math.abs(n)>2&&n%4)off.push(p+':'+v);
  assert.deepEqual(off,[])});
test('text uses only the type scale',()=>{assert.deepEqual([...css.matchAll(/--t(\d+):(\d+)px/g)].map(m=>+m[2]),[12,14,16,20,24,32,40,56,72]);
  assert.deepEqual(decl(/[;{](font-size)\s*:([^;}]+)/g).filter(([,v])=>!/^var\(--t\d+\)$/.test(v)),[])});
test('screens set no sizes of their own',()=>{for(const s of[app,cam])assert.deepEqual([...s.matchAll(/style="[^"]*\d(?:px|vw)[^"]*"/g)].map(m=>m[0]),[])});
test('every screen opens with the full-bleed hero',()=>{for(const f of['today','skills','skill','run','playRun','runDone','progress','you','welcome','level','account','play','after','summary']){const i=app.indexOf(`function ${f}(`);assert.ok(i>=0,f);const body=app.slice(i,app.indexOf('\nfunction ',i+1));assert.match(body,/hero\(|class="hero/,f)}
  assert.ok(cam.split('hero(').length>=4)});
test('headers stay on the page background, never a solid colour block',()=>{for(const[,b]of css.matchAll(/(?:^|[}\n])[^{}]*\.hero[^{}\s,]*\s*\{([^}]*)\}/g))assert.doesNotMatch(b,/background[^;]*var\(--acc\)/)});
