/* Storage. Signed in, the account is the main copy and this phone keeps a cache per account, so the
   app works offline. Without an account, everything stays on this phone. */
import {ACCOUNT_URL,ACCOUNT_KEY} from './config.js';
import {blank,tidy,tidyHist} from './logic.js';
import {tidyRuns} from './run.js';
/* p = profile, h = strength sessions, r = runs. Sessions and runs share the workouts table; run ids start with r. */
export const D={p:blank(),h:[],r:[],set:false};
export let user=null;
export const accounts=!!(ACCOUNT_URL&&ACCOUNT_KEY);
export const state={saved:true,problem:false};
let sb=null,q={p:false,s:[]},tm=0,running=false,again=false,onchange=()=>{};
export const watch=f=>{onchange=f};
const GUEST='cali:guest',LAST='cali:last',key=()=>user?'cali:u:'+user.id:GUEST;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{state.problem=true}};
const cache=()=>{put(key(),{set:D.set,p:D.p,h:D.h,r:D.r,q})};
function load(k){const o=get(k);D.p=tidy(o?.p);D.p.u=Number(o?.p?.u)||0;D.h=tidyHist(o?.h);D.r=tidyRuns(o?.r);D.set=!!o?.set;q={p:!!o?.q?.p,s:Array.isArray(o?.q?.s)?o.q.s:[]};state.saved=!q.p&&!q.s.length}
export const prefs=Object.assign({theme:'auto',sound:true},get('cali:prefs'));
export const savePrefs=()=>put('cali:prefs',prefs);

/* ids: workouts added, changed or removed by this change */
export function save(...ids){D.set=true;D.p.u=Math.max(Date.now(),(D.p.u||0)+1);
  if(user){q.p=true;q.s=[...new Set([...q.s,...ids])];state.saved=false;clearTimeout(tm);tm=setTimeout(sync,ids.length?0:1200)}cache()}

async function client(){if(sb)return sb;if(!accounts)throw new Error('off');
  if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/vendor/supabase.js';s.onload=ok;s.onerror=()=>{s.remove();no(new TypeError('network'))};document.head.append(s)});
  sb=window.supabase.createClient(ACCOUNT_URL,ACCOUNT_KEY,{auth:{flowType:'pkce',storageKey:'cali:auth'}});
  sb.auth.onAuthStateChange((e,s)=>{if(e==='PASSWORD_RECOVERY')setTimeout(()=>onchange('recovery'));
    if(e==='SIGNED_OUT'&&user)setTimeout(()=>{user=null;localStorage.removeItem(LAST);load(GUEST);onchange('out')});});
  return sb}
const check=r=>{if(r.error)throw r.error;return r.data};

/* Send what changed here, then take what changed elsewhere. */
export async function sync(){if(!user)return;if(running){again=true;return}running=true;const me=user.id;let changed=false;
  try{const c=await client(),ids=[...q.s];
    if(ids.length)check(await c.from('workouts').upsert(ids.map(id=>{const s=D.h.find(x=>x.id===id)||D.r.find(x=>x.id===id);return{user_id:me,id,data:s||null,deleted:!s}})));
    if(user?.id!==me)return;q.s=q.s.filter(id=>!ids.includes(id));
    if(q.p){const u=D.p.u;check(await c.from('profiles').upsert({user_id:me,data:D.p,updated_ms:u}));if(user?.id!==me)return;if(D.p.u===u)q.p=false}
    const pr=check(await c.from('profiles').select('data,updated_ms').eq('user_id',me).maybeSingle());
    const rows=[];for(let i=0;;i+=1000){const b=check(await c.from('workouts').select('id,data').eq('user_id',me).eq('deleted',false).order('id').range(i,i+999));rows.push(...b);if(b.length<1000)break}
    if(user?.id!==me)return;
    if(pr&&Number(pr.updated_ms)>(D.p.u||0)){D.p=tidy(pr.data);D.p.u=Number(pr.updated_ms);D.set=true;q.p=false;changed=true}
    const all=[...rows.map(r=>r.data).filter(s=>!q.s.includes(s?.id)),...[...D.h,...D.r].filter(s=>q.s.includes(s.id))],h=tidyHist(all),rr=tidyRuns(all);
    if(JSON.stringify(h)!==JSON.stringify(D.h)){D.h=h;changed=true}
    if(JSON.stringify(rr)!==JSON.stringify(D.r)){D.r=rr;changed=true}
    state.saved=!q.p&&!q.s.length;state.problem=false;cache();return true
  }catch(e){state.problem=true;return false}
  finally{running=false;onchange(changed?'data':'status');if(again){again=false;clearTimeout(tm);tm=setTimeout(sync,300)}}}

/* First time this account is used here. Work done without an account moves into it. */
async function enter(u){const g=get(GUEST);user={id:u.id,email:u.email};put(LAST,user);load(key());
  const ok=await sync();
  if(g?.set){const gp=tidy(g.p),gh=tidyHist(g.h),gr=tidyRuns(g.r);
    if(!D.set&&ok){D.p=gp;D.h=gh;D.r=gr;save(...[...gh,...gr].map(s=>s.id));localStorage.removeItem(GUEST)}
    else if(ok){const add=gh.filter(s=>!D.h.some(x=>x.id===s.id));const ar=gr.filter(s=>!D.r.some(x=>x.id===s.id));if(add.length||ar.length){D.h=tidyHist([...D.h,...add]);D.r=tidyRuns([...D.r,...ar]);if(!D.p.run&&gp.run)D.p.run=gp.run;save(...[...add,...ar].map(s=>s.id))}localStorage.removeItem(GUEST)}}
  return ok}
export async function signUp(email,password){const r=check(await(await client()).auth.signUp({email,password}));if(!r.session)throw{code:'needs_confirm'};return enter(r.user)}
export async function signIn(email,password){return enter(check(await(await client()).auth.signInWithPassword({email,password})).user)}
export async function signOut(){clearTimeout(tm);if(q.p||q.s.length)await sync();if(q.p||q.s.length)throw{code:'unsaved'};
  const k=key();user=null;localStorage.removeItem(k);localStorage.removeItem(LAST);load(GUEST);try{await sb?.auth.signOut({scope:'local'})}catch{}localStorage.removeItem('cali:auth')}
export async function deleteAccount(){const c=await client();check(await c.rpc('delete_me'));const k=key();user=null;for(const x of[k,LAST])localStorage.removeItem(x);load(GUEST);try{await c.auth.signOut({scope:'local'})}catch{}localStorage.removeItem('cali:auth')}
export async function resetEmail(email){check(await(await client()).auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname}))}
export async function newPassword(password){const u=check(await(await client()).auth.updateUser({password})).user;if(user?.id!==u.id)await enter(u)}

export async function boot(){const l=accounts?get(LAST):null;if(l?.id)user={id:String(l.id),email:String(l.email||'')};load(key());
  if(!accounts||!(user||new URLSearchParams(location.search).has('code')))return;
  addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(user)sync()});
  (async()=>{try{const c=await client(),{data,error}=await c.auth.getSession();history.replaceState(null,'',location.pathname+location.hash);
    if(user&&!data.session&&!error&&navigator.onLine){onchange('expired');return}if(data.session&&!user)await enter(data.session.user);else if(user)await sync()}catch{state.problem=true;onchange('status')}})()}
addEventListener('storage',e=>{if(e.key===key()&&e.newValue){load(key());onchange('data')}});

export function message(e){const c=e?.code;if(e?.name==='AuthRetryableFetchError'||e?.name==='TypeError'||e?.status===0||/fetch|network|load failed/i.test(e?.message||''))return'No connection. Check your internet and try again.';
  return{invalid_credentials:'That email and password don’t match.',user_already_exists:'There is already an account with that email. Sign in instead.',email_exists:'There is already an account with that email. Sign in instead.',weak_password:'Choose a stronger password with at least 8 characters.',over_request_rate_limit:'Too many tries. Wait a few minutes.',over_email_send_rate_limit:'Too many emails sent. Try again later.',signup_disabled:'New accounts are closed right now.',email_address_invalid:'That email address isn’t accepted.',validation_failed:'That email address isn’t accepted.',email_address_not_authorized:'Reset emails aren’t available for this address yet. Contact whoever runs the app.',same_password:'Choose a password different from your old one.',needs_confirm:'New accounts aren’t switched on yet. Try again later.',unsaved:'Your latest changes aren’t saved to your account yet. Connect to the internet, then sign out.'}[c]||'Something went wrong. Try again in a moment.'}
