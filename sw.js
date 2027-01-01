/* Offline support. Raise VERSION with every release so phones pick up the new files. */
const VERSION='cali-27',FILES=['./','index.html','css/app.css','js/app.js','js/logic.js','js/program.js','js/gear.js','js/figures.js','js/motion.js','js/moves.js','js/muscles.js','js/warmup.js','js/extras.js','js/run.js','js/form.js','js/camera.js','js/store.js','js/config.js','fonts/archivo.woff2','manifest.webmanifest','icons/192.png'];
/* The body tracker is 20 MB, so it is kept apart, fetched on first use and not again with each release. Rename POSE when js/vendor/pose changes. */
const POSE='pose-1.5.0';
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cali-')&&x!==VERSION||x.startsWith('pose-')&&x!==POSE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(u.pathname.includes('/vendor/pose/')?POSE:VERSION).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
    try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){if(e.request.mode==='navigate')return c.match('./');throw x}}))});
