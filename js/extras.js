/* Work after the main exercises. Mobility has levels (lv) with a pass value (pv) and is part of the plan.
   Everything else is optional support work with one fixed target. Doses and marks are general coaching judgement;
   the last ankle mark, about 12 cm or 5 inches, is Squat University's knee-to-wall test.
   {n: name, sets, t: target, unit, side, how, q: YouTube search}. No DOM, no storage. */
const hold=(n,t,pv,how,q,side='')=>({n,sets:side?2:3,t,pv,unit:'s',side,how,q}),lift=(n,t,pv,how,q,side='')=>({n,sets:3,t,pv,unit:'reps',side,how,q});
const s=(n,sets,t,how,q,o={})=>({n,sets,t,unit:'reps',side:'',how,q,...o});
export const EX={
pike:{n:'Pike flexibility',lv:[
hold('Bent-knee pike stretch',30,45,'Sit with your legs in front and knees a little bent. Hold your ankles and bring your chest towards your thighs, back long.','bent knee seated pike stretch'),
hold('Straight-leg pike stretch',30,45,'Lock your knees and hold your toes. Fold from your hips and keep breathing. Don’t bounce.','seated pike stretch tutorial'),
hold('Full pike stretch',30,45,'Knees locked, stomach on your thighs and hands past your feet. Pull yourself down with your own leg and stomach muscles.','active pike compression stretch')]},
lift:{n:'Leg lifts',lv:[
lift('One-leg seated leg lift',8,12,'Sit tall with straight legs and your hands by your hips. Lift one locked leg, pause, then lower.','seated single leg lifts compression','per leg'),
lift('Two-leg seated leg lift',8,12,'Hands on the floor by your knees. Lift both straight legs together without leaning back.','seated pike leg lifts compression'),
lift('Full seated leg lift',8,12,'Hands on the floor by your shins, chest forward. Lift both straight legs and pause for a second at the top.','pike compression leg lifts V-sit')]},
shoulder:{n:'Overhead shoulders',lv:[
hold('Kneeling shoulder stretch',30,45,'Kneel with your hips over your knees and slide your hands forward. Sink your chest towards the floor with straight arms, ribs in.','puppy pose shoulder stretch'),
hold('Chair shoulder stretch',30,45,'Kneel with your elbows on a sturdy chair, hands together. Sink your chest below your elbows without arching your lower back.','bench shoulder flexion stretch elbows'),
hold('Full overhead wall hold',30,45,'Stand with your heels, hips and lower back against a wall. Hold straight arms overhead with your thumbs touching the wall, ribs down.','overhead shoulder flexion wall test')]},
ankle:{n:'Ankle bend',lv:[
hold('Short knee-to-wall stretch',30,45,'Put your big toe 5 cm from a wall. Hold your knee against the wall with your heel flat and your knee over your toes.','knee to wall ankle stretch','per side'),
hold('Medium knee-to-wall stretch',30,45,'Big toe 9 cm from the wall. Knee touches, heel stays flat. Move closer if your ankle pinches in front.','knee to wall ankle mobility','per side'),
hold('Full knee-to-wall stretch',30,45,'Big toe 12 cm from the wall, about a hand’s width. Knee touches and heel stays flat.','knee to wall test ankle dorsiflexion','per side')]},
bardip:s('Straight-bar dips',3,6,'Lower until your chest touches the bar, then press to locked arms.','straight bar dips tutorial'),
invlow:s('Slow inverted hang lowers',3,3,'From an upside-down hang, lower slowly behind you with locked elbows. Stop where it stays comfortable.','skin the cat slow negatives'),
curl:s('Light biceps curls',2,15,'Use a light weight and straighten your arms fully each rep. This prepares your elbows.','light biceps curls elbow prep back lever'),
sideplank:s('Side plank',3,30,'One straight line from head to feet. Add a set on your weaker side.','side plank form',{unit:'s',side:'per side'}),
hangraise:s('Hanging leg raises',3,8,'Hang still and lift your legs without swinging. Bend your knees to make it easier.','hanging leg raises strict form'),
suprow:s('Inverted rows',3,8,'Pull your chest to the bar in one straight line. This balances the pressing.','inverted row form tutorial'),
flraise:s('Front lever raises',3,5,'Use a shape one step easier than your current one. Raise from a hang to level with straight arms.','front lever raises tuck tutorial'),
hollow:s('Hollow body hold',3,30,'Press your lower back into the floor and lift your shoulders and legs. Bend your knees if your back lifts.','hollow body hold tutorial',{unit:'s'}),
onehang:s('One-arm hang',2,15,'Hang from one hand with your shoulder pulled down. Build to 20 to 30 s, with a foot on a chair if you need it.','one arm hang progression',{unit:'s',side:'per arm'}),
wcurl:s('Wrist curls',2,15,'Rest your forearm on your thigh, palm up, with a light weight. Curl slowly.','wrist curls form'),
rcurl:s('Reverse wrist curls',2,15,'The same with your palm down. Go lighter and lower slowly.','reverse wrist curls form'),
leanpush:s('Leaning push-ups',3,6,'Hands by your hips. Lean forward and keep the lean as you lower and press.','pseudo planche push up tutorial')};
export const MOB=Object.keys(EX).filter(k=>EX[k].lv);
/* What each skill adds after the session. */
export const FOR={lsit:['pike','lift'],handstand:['shoulder'],pistol:['ankle'],muscleup:['bardip'],backlever:['invlow','curl'],flag:['sideplank','hangraise'],hspu:['suprow'],frontlever:['flraise','hollow'],onearm:['onehang','wcurl','rcurl'],planche:['leanpush','suprow']};
export const exOf=(id,lv=0)=>EX[id].lv?EX[id].lv[Math.min(lv,EX[id].lv.length-1)]:EX[id];
