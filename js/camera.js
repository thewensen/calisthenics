/* Form check screen: films with the phone's camera or reads a chosen video, tracks the body on the phone, and shows the result.
   Nothing is uploaded or stored: the pictures live in memory until the screen closes.
   MediaPipe tries to send usage counts to Google; the page's Content-Security-Policy (connect-src) blocks that. Keep it that way. */
import {MOVES,BONES,check,live} from './form.js';
const LIMIT=90,GAP=80;
let model=null;
const loadModel=()=>model??=(async()=>{const{FilesetResolver,PoseLandmarker}=await import('./vendor/pose/vision.js'),at=f=>new URL('vendor/pose/'+f,import.meta.url).href;
  const files=await FilesetResolver.forVisionTasks(at('').slice(0,-1));
  return PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:at('pose_landmarker_lite.task'),delegate:'CPU'},runningMode:'VIDEO',numPoses:1})})().catch(e=>{model=null;throw e});
/* The tracker wants times that only go up, across every film of this visit. */
let clock=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const once=(el,ev,ms=8000)=>new Promise((ok,no)=>{const done=f=>()=>{clearTimeout(t);el.removeEventListener(ev,a);el.removeEventListener('error',b);f(new Error(ev))},a=done(ok),b=done(no),t=setTimeout(b,ms);el.addEventListener(ev,a);el.addEventListener('error',b)});

/* ui: {el, ico, btn, fig, beep, leave, wake}. */
export function formCheck(ui,first){
  let move=MOVES[first]?first:'push',mode='set',err='',face='user',stream=null,run=0,frames=[],res=null,tall=1,prog=0,left=0,t0=0,url=null;
  const $=i=>document.getElementById(i),el=ui.el,video=document.createElement('video'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  video.muted=true;video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('muted','');
  const stopCam=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null},drop=()=>{if(url){URL.revokeObjectURL(url);url=null}video.removeAttribute('src')};
  const reset=(e='')=>{run++;stopCam();drop();ui.wake(false);mode='set';err=e;draw()};
  const top=t=>`<div class="bar"><button class="ico" data-c="close" id="c-close" aria-label="Close form check">${ui.ico('x')}</button><b>${t}</b><span class="tag">Trial</span></div>`;
  const B=(a,t,c='')=>`<button class="btn ${c}" data-c="${a}" id="c-${a}">${t}</button>`;

  function draw(){const m=MOVES[move];
    if(mode==='set')el.innerHTML=`<div class="fset">${top('Form check')}<header><h1 tabindex="-1">Check your form</h1><p class="soft">Film one set from the side. You get a score and one or two things to work on.</p></header>
      <div class="chips" role="group" aria-label="Exercise">${Object.entries(MOVES).map(([k,x])=>`<button class="chip" data-c="move" data-v="${k}" id="c-${k}" aria-pressed="${k===move}">${x.n}</button>`).join('')}</div>
      <div class="sec" style="align-content:center"><div style="width:150px;margin:auto">${ui.fig(...m.fig)}</div>${err?`<p class="note" role="alert"><span>${err}</span></p>`:''}<ol class="cue"><li>${m.set}</li><li>Tap Film now. You have 10 seconds to get into position.</li><li>${m.rep?'Do your set. Filming ends by itself about 5 seconds after your last rep.':'Kick up and hold. Filming ends by itself after you come down.'}</li></ol>
      <p class="soft sm">Your video stays on this phone and isn’t saved. The first check downloads about 20 MB.</p></div>
      <div class="sec">${B('film','Film now','pri')}<label class="btn" for="c-file">Use a video from my phone</label><input id="c-file" type="file" accept="video/*" class="hid"></div></div>`;
    if(mode==='live'){el.innerHTML=`<div class="fmid">${top(m.n)}<div class="cam" id="cam"></div><div class="two">${B('flip','Switch camera')}${B('stop','Stop','pri')}</div></div>`;
      const c=$('cam');c.append(video);const o=document.createElement('canvas');o.id='bones';c.append(o);c.insertAdjacentHTML('beforeend','<div class="camt"><b class="big" id="camn"></b><span id="caml" role="status"></span></div>');c.classList.toggle('mir',face==='user')}
    if(mode==='file')el.innerHTML=`<div class="fmid">${top(m.n)}<div class="sec" style="align-content:center;text-align:center"><h1 tabindex="-1" style="font-size:28px" role="status">Checking your video</h1><div class="load"><i id="loadb" style="width:${prog}%"></i></div><p class="soft">Keep this screen open.</p></div>${B('cancel','Cancel')}</div>`;
    if(mode==='done')el.innerHTML=result();
    el.scrollTop=0}

  function result(){const r=res,m=MOVES[move];if(!r.ok)return`<div class="fmid">${top(m.n)}<div class="sec" style="align-content:center"><h1 tabindex="-1">${r.why}</h1><p>${r.d}</p></div>${B('again','Try again','pri')}</div>`;
    const lab=r.score>=85?'Clean set':r.score>=65?'Good base':'Work to do';
    return`<div class="fmid">${top(m.n)}<div class="sec" style="align-content:start;gap:20px"><div class="score"><div><h1 class="big" tabindex="-1"><span class="acc">${r.score}</span><span class="soft"> / 100</span></h1><p><b>${lab}</b><br><span class="soft">${m.rep?`${r.n} rep${r.n===1?'':'s'} counted`:`${r.n} s hold`}</span></p></div><canvas id="shot" role="img" aria-label="A frame of your set with your body line drawn on it"></canvas></div>
      <section class="sec"><h2>${r.cues.length?'Work on this':'Nothing stood out'}</h2>${r.cues.length?`<ol class="lad2">${r.cues.map(c=>`<li><b>${c.t}</b>${c.in?` <span class="soft sm">${c.in} of ${r.n} reps</span>`:''}<br>${c.d}</li>`).join('')}</ol>`:'<p>Every check passed. Keep your reps like this as you add more.</p>'}</section>
      <div class="list">${r.parts.map(p=>`<div class="part"><span>${p.n}</span><i><b style="width:${Math.max(3,p.v)}%"></b></i><span class="dose">${p.v}</span></div>`).join('')}</div>
      ${r.shaky?'<p class="note sm">Tracking was shaky, so treat this score loosely. Brighter light and plain clothes help.</p>':''}
      <p class="soft sm">This is a trial. It judges angles from one side only and can be wrong, so go by how it feels too. Stop if a joint hurts.</p></div>
      <div class="two">${B('again','Check another')}${B('close2','Done','pri')}</div></div>`}

  const lines=(g,p,w,h,s)=>{const css=getComputedStyle(document.documentElement);g.lineWidth=s;g.lineCap='round';g.strokeStyle=css.getPropertyValue('--bone')||'#ff5436';for(const[a,b]of BONES){if(p[a][2]<.3||p[b][2]<.3)continue;g.beginPath();g.moveTo(p[a][0]*w,p[a][1]*h);g.lineTo(p[b][0]*w,p[b][1]*h);g.stroke()}};
  function shot(){const f=res.ok&&frames[res.shot],c=$('shot');if(!f?.pic||!f.p||!c)return;const im=new Image();im.onload=()=>{if(!c.isConnected)return;const k=im.width/f.w,on=f.p.filter(q=>q[2]>.3),xs=on.map(q=>q[0]*k),ys=on.map(q=>q[1]*k),pad=30,x=Math.max(0,Math.min(...xs)-pad),y=Math.max(0,Math.min(...ys)-pad),w=Math.min(im.width,Math.max(...xs)+pad)-x,h=Math.min(im.height,Math.max(...ys)+pad)-y;
    /* Cut the picture down to the person. */c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);g.translate(-x,-y);g.drawImage(im,0,0);lines(g,f.p,k,im.height/f.h,3)};im.src=f.pic}

  /* One picture: find the body, keep its points and a small copy of the picture. */
  function look(lm,t,keep=true){const vw=video.videoWidth,vh=video.videoHeight;if(!vw)return null;const k=Math.min(1,640/Math.max(vw,vh));cv.width=Math.round(vw*k);cv.height=Math.round(vh*k);cx.drawImage(video,0,0,cv.width,cv.height);
    const l=lm.detectForVideo(cv,clock+=GAP).landmarks[0],f={t,w:cv.width,h:cv.height,p:l?l.map(q=>[q.x*cv.width,q.y*cv.height,q.visibility??1]):null};
    if(keep){f.pic=small();frames.push(f)}return f}
  const sm=document.createElement('canvas');
  const small=()=>{const k=Math.min(1,480/Math.max(cv.width,cv.height));sm.width=Math.round(cv.width*k);sm.height=Math.round(cv.height*k);sm.getContext('2d').drawImage(cv,0,0,sm.width,sm.height);return sm.toDataURL('image/jpeg',.6)};
  const finish=()=>{run++;stopCam();drop();ui.wake(false);res=check(move,frames);mode='done';draw();shot();el.querySelector('h1')?.focus({preventScroll:true})};

  async function openCam(){stopCam();stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:face,width:{ideal:1280},height:{ideal:720}}});video.srcObject=stream;await video.play()}
  async function film(){if(!navigator.mediaDevices?.getUserMedia)return reset('This browser can’t open the camera. Use a video from your phone instead.');
    const me=++run;frames=[];err='';mode='live';draw();ui.wake(true);say('','Opening the camera');
    try{await openCam()}catch(e){if(me!==run)return stopCam();return reset(e.name==='NotAllowedError'?'The camera is blocked. Allow it for this site in your browser or phone settings, or use a video from your phone.':'The camera didn’t open. Close other apps that use it and try again, or use a video from your phone.')}
    if(me!==run)return stopCam();say('','Getting ready');let lm;try{lm=await loadModel()}catch{return me===run&&reset('The form check didn’t load. Check your connection and try again.')}
    if(me!==run)return;t0=performance.now()+10000;let last=11,over=0;
    while(me===run){const s=performance.now(),t=(s-t0)/1000;
      if(video.readyState>=2){let f;try{f=look(lm,t,t>=0)}catch{return reset('Tracking stopped working. Close the app, open it again and retry.')}
        overlay(f)}
      if(t<0){const c=Math.ceil(-t);say(c,'Get into position');if(c<last&&c<=3)ui.beep(1);last=c}
      else{if(last){last=0;ui.beep(3)}const x=frames.length?live(move,frames):{n:0};over=MOVES[move].rep?Math.max(over,x.n):x.n;
        say(MOVES[move].rep?over:Math.floor(over),MOVES[move].rep?(over===1?'rep':'reps'):'seconds');
        if(x.over||t>LIMIT){ui.beep(5);return finish()}}
      await wait(Math.max(15,GAP-(performance.now()-s)))}}
  const say=(n,t)=>{if($('camn')&&$('camn').textContent!==String(n))$('camn').textContent=n;if($('caml')&&$('caml').textContent!==t)$('caml').textContent=t};
  function overlay(f){const o=$('bones');if(!o||!f)return;if(o.width!==f.w||o.height!==f.h){o.width=f.w;o.height=f.h}const g=o.getContext('2d');g.clearRect(0,0,o.width,o.height);if(f.p)lines(g,f.p,1,1,6)}

  async function file(b){const me=++run;frames=[];err='';prog=0;mode='file';draw();ui.wake(true);
    try{url=URL.createObjectURL(b);video.preload='auto';const ready=once(video,'loadeddata',15000);video.src=url;video.load();/* iPhones only decode pictures after a play. */video.play().then(()=>video.pause()).catch(()=>{});await ready;await wait(50);video.pause()}catch{return me===run&&reset('This video can’t be opened here. Try a different one, or film with the app.')}
    if(me!==run)return;let lm;try{lm=await loadModel()}catch{return me===run&&reset('The form check didn’t load. Check your connection and try again.')}
    const len=Math.min(LIMIT,Number.isFinite(video.duration)?video.duration:0);if(!len)return me===run&&reset('This video can’t be read. Try a different one.');
    try{for(let t=0;t<len&&me===run;t+=.1){const s=once(video,'seeked',5000);video.currentTime=Math.max(.001,t);await s;if(me!==run)return;look(lm,t);prog=Math.round(t/len*100);const x=$('loadb');if(x)x.style.width=prog+'%';await wait(0)}}catch{return me===run&&reset('This video stopped playing part way. Try a shorter one.')}
    if(me===run)finish()}

  const act={close:()=>ui.leave(),close2:()=>ui.leave(),move(v){move=v;err='';draw();$('c-'+v)?.focus()},film,cancel:()=>reset(),again:()=>{reset();el.querySelector('h1')?.focus({preventScroll:true})},
    stop(){if(frames.length)finish();else reset()},async flip(){const me=run;face=face==='user'?'environment':'user';$('cam')?.classList.toggle('mir',face==='user');try{await openCam();if(me!==run)stopCam()}catch{if(me===run)reset('The other camera didn’t open. Try again, or use a video from your phone.')}}};
  const click=e=>{const b=e.target.closest('[data-c]');if(b){ui.unlock();act[b.dataset.c](b.dataset.v)}},change=e=>{if(e.target.id==='c-file'){e.stopPropagation();if(e.target.files[0])file(e.target.files[0])}};
  const hidden=()=>{if(document.hidden&&(mode==='live'||mode==='file'))reset('Stopped because you left the app. Start again when you’re ready.')};
  el.addEventListener('click',click);el.addEventListener('change',change);document.addEventListener('visibilitychange',hidden);draw();
  return{close(){run++;stopCam();drop();ui.wake(false);frames=[];el.removeEventListener('click',click);el.removeEventListener('change',change);document.removeEventListener('visibilitychange',hidden);el.innerHTML=''}}}
