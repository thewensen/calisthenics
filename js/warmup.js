/* The warm-up for one session: joint drills for that day's exercises, then easy sets. No DOM, no storage. */
import {moveOf} from './program.js';
import {can} from './gear.js';
import {fit,rx,session} from './logic.js';
/* [name, amount, seconds it takes, how, YouTube search], in the order they are done */
export const DRILLS={
pulse:['Get your heart rate up','2 min',120,'Jumping jacks, skipping or marching on the spot, until you breathe a little harder.','2 minute cardio warm up no equipment'],
wrist:['Wrist circles and rocks','10 of each',90,'Circle your wrists both ways. Then kneel with your hands flat and rock gently forward and back, first with fingers forward, then with fingers towards you.','wrist warm up for handstands'],
slide:['Wall slides','10 reps',45,'Stand with your back to a wall. Slide your arms overhead and down again, keeping your ribs down.','wall slides shoulder warm up'],
scap:['Scapular pulls','2 × 8',60,'Hang with straight arms and pull only your shoulders down, then relax. Keep a foot on a chair to make it lighter.','scapular pull ups tutorial'],
raise:['Face-down Y raises','2 × 8',60,'Lie face down with your arms in a Y, thumbs up. Lift your arms by squeezing your shoulder blades, then lower slowly.','prone Y raise tutorial'],
push:['Scapular push-ups','10 reps',40,'In a push-up position with locked elbows, let your chest sink between your shoulders, then push the floor away.','scapular push ups tutorial'],
shrug:['Support shrugs','8 reps',40,'Hold yourself on straight arms between bars or sturdy chairs, feet on the floor to help. Let your shoulders rise, then push them down.','parallel bar support shrugs scapular dips'],
behind:['Behind-the-back reach','3 × 10 s',50,'Sit with your hands on the floor behind you, fingers pointing back. Slide your hips forward until you feel a mild stretch in front of your shoulders.','seated shoulder extension stretch'],
ankle:['Ankle rocks','10 per side',50,'Kneel on one knee with your front foot flat. Push that knee past your toes without lifting your heel.','knee to wall ankle mobility'],
bridge:['Glute bridges','10 reps',40,'Lie on your back with your knees bent. Lift your hips, squeeze for a second and lower.','glute bridge form'],
swing:['Leg swings','10 per leg',45,'Hold a wall and swing one straight leg forward and back. Start small and stay relaxed.','front to back leg swings warm up'],
pulses:['Easy pike pulses','10 reps',40,'Sit with straight legs. Reach towards your toes and come back up, a little further each time. No long holds yet.','seated pike pulses warm up'],
hollow:['Hollow body hold','2 × 15 s',50,'Lie on your back, press your lower back into the floor and lift your shoulders and legs. Bend your knees if your back lifts.','hollow body hold tutorial'],
side:['Side plank','15 s per side',40,'Prop yourself on one forearm in a straight line from head to feet.','side plank form']};
const PREP={handstand:['wrist','slide'],hspu:['wrist','slide','push'],planche:['wrist','push','hollow'],push:['wrist','push'],lsit:['shrug','swing','pulses','hollow'],
  dip:['shrug','behind'],wdip:['shrug','behind'],pull:['scap'],wpull:['scap'],row:['scap'],onearm:['scap'],muscleup:['scap','behind'],
  backlever:['scap','behind','hollow'],frontlever:['scap','hollow'],flag:['scap','side'],pistol:['ankle','swing'],ham:['bridge']};
/* Easy sets: [step it starts from, name, amount, how, YouTube search]. The last row at or below the person's step is used. */
const PULL=[0,'Foot-assisted pull-ups','4 reps','Keep one foot on a chair and help just enough to make every rep smooth.','foot assisted pull ups'],
  PUSH=[0,'Raised push-ups','6 reps','Hands on a table or bench that can’t slide. Move smoothly to locked elbows.','incline push up form tutorial'],
  DIP=[0,'Foot-assisted dips','4 reps','Keep your feet on the floor or a chair and take part of your weight.','foot assisted dips'],FREE='No added weight. Stop well before it gets hard.';
export const EASY={pull:[PULL],dip:[DIP],push:[PUSH],row:[[0,'Easy inverted rows','6 reps','Bend your knees and keep your feet close, so it feels light.','bent knee inverted row']],
wpull:[[0,'Pull-ups without weight','2 × 3',FREE,'strict pull up form tutorial']],wdip:[[0,'Dips without weight','2 × 3',FREE,'parallel bar dips proper form']],
pistol:[[0,'Easy squats','8 reps','Go only as deep as feels comfortable, a little lower each rep.','bodyweight squat form'],[1,'Easy split squats','5 per leg','Both feet on the floor. Lower slowly and stay tall.','split squat form'],[2,'Assisted pistol squat','3 per leg','Hold a door frame and use plenty of help.','assisted pistol squat tutorial']],
muscleup:[PULL,[1,...PUSH.slice(1)],[2,'Strict pull-up','2 × 3','Smooth reps, well short of hard.','strict pull up form tutorial']],
backlever:[PULL,[1,'Easy German hang','2 × 8 s','Keep your toes on the floor or a box to take weight off. Stop if your shoulders or elbows hurt.','german hang progression feet supported']],
flag:[PULL,[1,'Easy vertical flag','5 s per side','Keep one foot on the floor and press and pull gently.','vertical human flag progression']],
hspu:[PUSH,[1,'Pike push-up','5 reps','Hips high, easy pace.','pike push up form']],
frontlever:[PULL,[1,'Tuck front lever','2 × 5 s','Knees tight to your chest, arms straight. Let go well before it gets hard.','tuck front lever tutorial']],
onearm:[PULL,[2,'Strict pull-up','2 × 3','Smooth reps, well short of hard.','strict pull up form tutorial']],
planche:[PUSH,[1,'Easy planche lean','2 × 8 s','Lean only a little past your hands with locked elbows.','planche lean tutorial']]};
/* One easy set for each kind of movement is enough. */
const KIND={push:['push','dip','wdip','hspu','planche'],legs:['pistol']},kind=k=>Object.keys(KIND).find(x=>KIND[x].includes(k))||'pull';
/* {min, items: [{id, n, dose, how, q, use}]}. use = the exercises it gets the person ready for. */
export function warmup(D,s=session(D)){const use={},easy=[],seen=new Set();
  for(const k of fit(D,s).keys){const step=rx(D,k).step,name=moveOf(k,step);
    for(const p of PREP[k]){const id=p==='scap'&&!can(D.p.gear,'pull',0)?'raise':p;(use[id]=use[id]||[]).push(name)}
    if(EASY[k]&&!seen.has(kind(k))){seen.add(kind(k));const[,n,dose,how,q]=EASY[k].filter(e=>e[0]<=step).at(-1);easy.push({id:'easy-'+k,n,dose,how,q,use:[name]})}}
  const ids=Object.keys(DRILLS).filter(id=>id==='pulse'||use[id]),items=ids.map(id=>{const[n,dose,,how,q]=DRILLS[id];return{id,n,dose,how,q,use:use[id]||[]}});
  return{min:Math.round((ids.reduce((t,id)=>t+DRILLS[id][2],0)+easy.length*60)/60),items:[...items,...easy]}}
