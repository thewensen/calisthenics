/* Every demo in the app, by exercise. See motion.js for what the fields mean. */
import {fromSide as S,fromFront as T,line,dir,draw,playDemos,REP,PULL,HOLD,SLOW,EVEN} from './motion.js';
const FLOOR='M10 78H94',WIDE='M-8 78H104',dot=(x,y)=>`M${x-2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0`,HUNG=dot(50,10)+'M50 8V-8M36 -8H64',LOW='M10 78H94M38 57H54M46 57V78',BLOCK='M10 78H94M39 66H55M47 66V78';
const ring=(x,y,r=5)=>`M${(x-r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
const plate=j=>line(j.H,[j.H[0],j.H[1]+28])+line([j.H[0]-12,j.H[1]+28],[j.H[0]+12,j.H[1]+28]);
const KICK=[1.3,2.6,1.2,.6];

/* ---------- Squats ---------- */
const TOP=[46,25.5],FREE=[152,118,87];
const squat=(gear,{foot=[46,74],hip,lean,free,rear,arm=[150,115,88],hold})=>S(gear,{toe:true,kn:-1,kn2:-1,el:hold?1:-1,grip:hold},hip.map((at,i)=>({at,ft:foot,t:180+lean[i],h:lean[i]*.6+8,...(hold?{}:{u:arm[i]}),...(rear?{f2:rear}:free?{L:free[i]}:{})})));
const PISTOL=[
  squat('M20 78H84',{hip:[TOP,[35,42],[34,62]],lean:[4,34,27]}),
  squat('M6 78H94M8 57H28M12 57V78M24 57V78',{foot:[68,74],hip:[[50,30],[48,40],[45,51]],lean:[6,12,14],rear:[19,53],arm:[150,132,118]}),
  squat('M10 78H94M66 -16V78',{hip:[TOP,[36,42],[35,60]],lean:[4,28,34],free:FREE,hold:[66,19.5]}),
  squat('M10 78H94M12 54H38V78M12 54V78',{hip:[TOP,[38,35],[32,49]],lean:[4,24,32],free:[152,126,95]}),
  squat('M10 78H94M12 65H38V78M12 65V78',{hip:[TOP,[35,41],[33,60]],lean:[4,32,30],free:[152,119,89]}),
  squat('M20 78H84',{hip:[TOP,[35,42],[34,64]],lean:[4,34,28],free:FREE})];

/* ---------- Pull-ups, from the front ---------- */
const BAR='M16 8H84',hang={n:[50,33],l:174,L:186},chin={n:[50,13],l:174,L:186};
const pullup=(o={},keys=[hang,chin],gear=BAR,beat=PULL)=>T(gear,{r:[34,10],q:[66,10],...o},keys,beat);
const strict=pullup(),weighted=pullup({extra:plate},[{...hang,l:160,L:200,k:174,K:186},{...chin,l:160,L:200,k:174,K:186}]),lower=pullup({},[chin,hang],BAR,SLOW);
const ONE={q:[56,10]},oneHang={n:[51,37.4],u:196,l:174,L:186},oneTop={n:[50,14],u:205,l:174,L:186};
/* ---------- On or under a bar, from the side. tuck(t) folds the knees to the chest. ---------- */
const H={hand:[50,10],el:1},still={a:180,t:180,l:180,k:180};
const tuck=t=>({t,l:t-130,k:t+10}),open=t=>({t,l:t-80,k:t+3}),lay=t=>({t,l:t,k:t+90}),flat=t=>({t,l:t,k:t}),apart=t=>({t,l:t-20,k:t-20,L:t+16,K:t+16}),single=t=>({...tuck(t),L:t,K:t});
const both=p=>({...p,...(p.hung?{h:p.t-165}:{}),L:p.L??p.l,K:p.K??p.k});
const hung=p=>both({...p,hung:1});
const fl=f=>S(HUNG,H,[still,{a:196,...tuck(130)},{a:204,...f(91)}].map(hung),HOLD);
const bl=(f,from=f)=>S(HUNG,H,[{a:190,...from(0)},{a:172,...f(-45)},{a:153,...f(-90)}].map(hung),HOLD);
const skin=S(HUNG,H,[still,{a:204,...tuck(95)},{a:188,...tuck(0)},{a:150,t:-130,l:-172,k:-180}].map(hung),[2.6,2,2.2,.6]);
const OVER=[{a:200,e:.42,t:172},{a:292,e:.36,t:188},{a:388,e:.44,t:206},{a:364,e:1,t:186}];
const over=(gear,hand,first,legs,o={},beat=[2,.6,2.4,.7])=>S(gear,{hand,el:1,...o},[first,...OVER].map((p,i)=>({...p,...legs[i]})),beat);
const L0=[180,176,172,168,174].map(l=>({l,k:l}));
/* Dips and supports, from the front: n is the base of the neck, above the hands. */
const RAILS=y=>`M10 78H90M24 ${y}H42M58 ${y}H76M33 ${y}V78M67 ${y}V78`,prop=(y,sides=17)=>({r:[50-sides,y-3],q:[50+sides,y-3],er:1,eq:-1}),LEGS={l:175,k:177,L:185,K:183},up=(y,o)=>({n:[50,y-25.2],...LEGS,...o}),down=(y,o)=>({n:[50,y-9],...LEGS,...o});
const barDip=T('M14 24H86M20 24V98M80 24V98M10 98H90',prop(24),[up(24),down(24)]);

/* ---------- Dips and supports between bars ---------- */
const dip=T(RAILS(8),prop(8),[up(8),down(8)]),wdip=T(RAILS(8),{...prop(8),extra:plate},[up(8,{l:162,L:198}),down(8,{l:162,L:198})]);
const dipLower=T(RAILS(20),prop(20),[up(20),down(20,{l:145,k:216,L:215,K:144})],SLOW);
const dipFeet=T(RAILS(30),prop(30),[up(30,{l:157,k:197,L:203,K:163}),down(30,{l:122,k:232,L:238,K:128})]);
const sit=(...k)=>S(LOW,{hand:[46,54],el:1,arm:16.5},k.map(both),HOLD),SIT0={a:3,t:191,l:90,k:180},TUCK={a:3,t:191,l:68,k:165},VT={a:-16,t:158,l:22,k:140};

/* ---------- Push-ups and planche ---------- */
const plank=(top,low,o,gear=FLOOR,beat=REP)=>S(gear,{el:-1,...o},[{t:top,l:top},{t:low,l:low}],beat);
const pushup=plank(112.2,97,{foot:[96,74],grip:[28,74]}),benchPush=plank(130.6,113,{foot:[84,74],grip:[27,54]},'M8 78H94M12 58H38V78M12 58V78');
const lean=a=>S(FLOOR,{hand:[38,74],flat:true,el:-1},[{a:0},{a}],HOLD);
const pl=(a,f)=>S(BLOCK,{hand:[47,62],el:-1},[both({a:4,t:66,l:196,k:150}),both({a:-22,t:84,l:214,k:80}),both({a,...f})],HOLD);

/* ---------- Upside down ---------- */
const WALL='M8 78H88V-34',wallUp=(t0,t1)=>S(WALL,{hand:[0,74],el:-1,wall:83},[{a:0,t:t0,l:t0,h:t0+190},{a:1,t:t1,l:t1,h:t1+198}],HOLD);
const KICKS=[{a:-24,t:-52,l:-215,k:-155,L:-176,K:-140,h:128},{a:-8,t:-22,l:-104,k:-112,L:-28,K:-28,h:146}];
const kick=(gear,...end)=>S(gear,{hand:[50,74],el:-1},[...KICKS,...end],KICK),line0=d=>({a:0,t:d/3,l:d,k:d,L:d,K:d,h:156});
const pike=S(FLOOR,{hand:[24,74],el:-1,kn:-1},[{a:30,t:40,ft:[76,74],h:182},{a:0,e:.58,t:46,ft:[76,74],h:214}]);
const BOX='M8 78H94M67 54H92V78M67 54V78',BOXED=[{a:8,t:12,ft:[75,50],h:190},{a:-2,e:.58,t:14,ft:[75,50],h:206}];
const boxPike=S(BOX,{hand:[26,74],el:-1,kn:-1},BOXED),legPike=S(BOX,{hand:[26,74],el:-1,kn:-1},BOXED.map((p,i)=>({a:p.a,e:p.e??1,t:p.t,h:p.h,l:[14,10][i],k:[14,10][i],f2:p.ft})));
const WP=[{a:0,t:2,l:10,k:10,h:156},{a:16,e:.57,t:-8,l:10,k:10,h:172}],wallPress=(beat)=>S('M14 78H62V-34',{hand:[48,74],el:1},WP,beat);
const DP=[{a:0,t:3,l:14,k:14,h:160},{a:50,e:.45,t:-12,l:11,k:11,h:180}];

/* ---------- Human flag: hands on a pole, body to the side ---------- */
const POLE='M14 -42V90',FLAG={r:[16,9],q:[16,45],er:1,eq:-1},flagTuck=t=>({t,l:t+50,k:t+165,L:t+50,K:t+165}),flagLine=t=>({t,l:t,k:t,L:t,K:t}),flagWide=t=>({t,l:t-22,k:t-22,L:t+20,K:t+20}),flagOne=t=>({...flagTuck(t),l:t,k:t});
const flag=(keys,beat=HOLD,gear=POLE)=>T(gear,FLAG,keys.map(p=>({n:[37.4,27],...p})),beat);

/* ---------- Rows and floor work ---------- */
const row=S('M6 78H98'+dot(34,42)+'M34 44V78',{foot:[96,74],grip:[34,42],el:1},[{t:95,l:95},{t:115,l:115}],PULL);
const easyRow=S('M6 78H94'+dot(34,42)+'M34 44V78',{foot:[76,74],grip:[34,42],el:1},[{t:82,l:62,k:180},{t:100,l:88,k:180}],PULL);
const sidePlank=S('M6 78H102',{sh:[24,59]},[{t:118,l:88,u:180,f:-90,h:-60},{t:101.7,l:101.7,u:180,f:-90,h:-78}],HOLD);
const hollow=S(WIDE,{hip:[50,72]},[{t:90,l:90,u:-90},{t:106,l:74,u:-72,h:-72}],HOLD);
const SEAT={hip:[24,74],kn:-1,el:1},reach=(t,ft,grip,beat=HOLD)=>S(FLOOR,SEAT,[{t:184,ft,grip:[43,66]},{t,ft,grip,h:t+190}],beat);
const lift=(t,x,up,one)=>S(FLOOR,{hip:[26,74],grip:[x,74],el:-1},[{t,l:90,k:90,L:90,K:90},{t,l:up,k:up,L:one?90:up,K:one?90:up}],[1.2,.9,1.4,.5]);
const toWall=(gap,bent)=>S('M8 78H78V2',{foot:[65-gap,74],grip:[73,28],el:1,toe:true},[{k:184,l:92,t:182,L:191,K:-90},{k:180+bent,l:87,t:186,L:191+bent*.9,K:-90}],HOLD);
const bell=(j)=>ring(...j.hand,4),wrist=(j,p)=>{const w=[j.hand[0]+dir(p.c,9)[0],j.hand[1]+dir(p.c,9)[1]];return line(j.hand,w)+ring(...w,4)};
const wristCurl=(from,to)=>S('M10 78H84M16 54H40V78M16 54V78',{hip:[32,50],extra:wrist},[{t:216,l:90,k:180,u:186,f:92,c:from},{t:216,l:90,k:180,u:186,f:92,c:to}],[1.1,.4,1.6,.4]);

/* ---------- Which demo belongs to what ---------- */
const PIKE_PULL=[strict,pike];
export const MOVES={pistol:PISTOL,
lsit:[
  T(RAILS(20),prop(20),[{n:[50,3],...LEGS},up(20)],HOLD),
  sit(SIT0,TUCK),sit(SIT0,TUCK,{...TUCK,L:90,K:90}),sit(SIT0,TUCK,{a:-4,t:180,l:90,k:90}),sit(SIT0,TUCK,VT),sit(SIT0,VT,{...VT,L:42,K:42}),sit(SIT0,VT,{a:-18,t:156,l:38,k:38})],
handstand:[
  S(FLOOR,{hand:[24,74],el:-1},[{a:0,t:112,l:136,k:90},{a:0,t:112.2,l:112.2,k:112.2}],HOLD),
  wallUp(112,38),wallUp(40,8),
  T('M6 78H118',{er:-1,eq:1},[{n:[46,49.5],t:0,l:-3,L:3,r:[34,74],q:[58,74]},{n:[50,49],t:22,l:-4,L:62,r:[34,70],q:[58,74]},{n:[57,49],t:58,l:62,L:135,r:[46,70],q:[58,74]}],[1.8,.7,1.5,.7]),
  S(WALL,{hand:[72,74],el:-1},[{a:1,t:2,l:10,k:10,h:204},{a:0,t:0,l:0,k:0,h:204}],[1.3,2,1,.6]),
  kick('M10 78H64V-34',line0(8)),kick('M10 78H90',line0(0),line0(6),line0(-2)),kick('M10 78H90',line0(0))],
muscleup:[strict,barDip,pullup({},[hang,{...chin,n:[50,5]}],BAR,[.8,.4,2,.7]),
  over(dot(50,18)+'M50 20V78M20 78H84',[50,18],{a:212,e:1,t:160},[[68,74],[66,74],[63,74],[61,74],[56,63]].map(ft=>({ft})),{kn:-1}),
  over(dot(50,-27)+'M50 -25V78M20 78H84',[50,-27],{a:180,e:.97,t:182},[{l:170,k:190},...L0.slice(1)],{},[1.5,.5,4,.7]),
  over(dot(50,10)+'M50 12V112',[50,10],{a:180,e:1,t:180},[{l:150,k:215},{l:148,k:215},{l:146,k:215},{l:144,k:215},{l:150,k:215}],{extra:j=>line([50,10],j.N)}),
  over(dot(50,10)+'M50 12V112',[50,10],{a:180,e:1,t:180},L0)],
backlever:[strict,skin,bl(tuck),bl(open,tuck),bl(apart),bl(lay),bl(flat)],
flag:[PIKE_PULL,
  flag([{t:112,l:158,k:178,L:146,K:190},{t:60,l:60,k:70,L:82,K:110},flagLine(16)],HOLD,POLE+'M8 90H84'),
  flag([flagTuck(18),flagTuck(92)],SLOW),flag([flagTuck(25),flagOne(91)]),flag([flagWide(20),flagWide(90)]),flag([flagLine(16),flagLine(90)])],
hspu:[pike,wallUp(40,8),boxPike,legPike,wallPress(SLOW),wallPress(REP),
  S('M14 78H66V-46M39 66H55M47 66V78',{hand:[47,62],el:1},DP),
  S('M14 78H88',{hand:[50,74],el:1},[{a:0,t:0,l:0,k:0,h:156},{a:18,e:.57,t:-16,l:-8,k:-8,h:160}]),
  S('M14 78H88M39 66H55M47 66V78',{hand:[47,62],el:1},[{a:0,t:0,l:0,k:0,h:156},{a:62,e:.45,t:-26,l:-14,k:-14,h:158}])],
frontlever:[strict,fl(tuck),fl(open),fl(single),fl(apart),fl(lay),fl(flat)],
onearm:[strict,pullup({r:[30,10],q:[70,10]},[{...hang,n:[50,29.5]},{...chin,n:[57.3,13]}]),
  pullup({r:[36,32],q:[58,10],er:-1},[{n:[50,36.8],l:174,L:186},{n:[51,13],l:174,L:186}],BAR+'M36 8V42'),
  T(BAR,ONE,[oneTop,oneHang],SLOW),T(BAR,ONE,[oneHang,oneTop],PULL)],
planche:[pushup,lean(-26),
  S(FLOOR,{hand:[40,74],el:-1},[{a:-2,e:.94,t:88,l:250,k:138},{a:-26,e:.94,t:74,l:230,k:72}],HOLD),
  pl(-30,{t:88,l:218,k:78}),pl(-33,{t:89,l:169,k:86}),pl(-36,{t:89,l:74,k:74,L:106,K:106}),pl(-37,{t:89,l:89,k:0}),pl(-40,{t:89,l:89,k:89})],
/* Strength work. A 0 at the end marks the easier version. */
pull:[strict],pull0:[[row,lower]],dip:[dip],dip0:[dipLower],push:[pushup],push0:[benchPush],row:[row],wpull:[weighted],wdip:[wdip],
ham:[S('M4 78H104',{sh:[24,72],kn:-1},[{t:55,ft:[64,74],u:96,h:-94},{t:74,ft:[95,74],u:96,h:-94}])]};
/* Mobility levels and support work, by their id in extras.js. */
export const EXTRAS={
pike:[reach(232,[66,74],[64,70]),reach(243,[73,74],[69,70]),reach(256,[73,74],[75,69])],
lift:[lift(186,34,62,true),lift(208,50,68),lift(222,58,64)],
shoulder:[
  S(FLOOR,{knee:[66,74],el:-1},[{k:90,l:180,t:93,grip:[41,74]},{k:90,l:180,t:60,grip:[20,73],h:-112}],HOLD),
  S('M6 78H94M10 52H36M14 52V78M32 52V78M10 52V26',{knee:[68,74]},[{k:90,l:180,t:92,u:-90,f:0},{k:90,l:180,t:70,u:-52,f:14,h:-100}],HOLD),
  S('M20 78H84M35 -36V78',{foot:[41,74],toe:true},[{k:180,l:180,t:180,u:172},{k:180,l:180,t:180,u:90},{k:180,l:180,t:180,u:-2}],HOLD)],
ankle:[toWall(0,22),toWall(2,28),toWall(4,34)],
bardip:[barDip],invlow:[S(HUNG,H,[{a:190,t:0,l:-4,k:-4},{a:172,t:-50,l:-54,k:-54},{a:150,t:-112,l:-120,k:-120}].map(hung),SLOW)],
curl:[S('M20 78H84',{foot:[46,74],toe:true,extra:bell},[{k:184,l:177,t:181,u:178,f:172},{k:184,l:177,t:181,u:174,f:28}],[1.2,.4,1.8,.5])],
sideplank:[sidePlank],hangraise:[S(HUNG,H,[still,{a:184,t:174,l:88,k:88}].map(hung),[1.3,.4,1.8,.6])],suprow:[row],
flraise:[S(HUNG,H,[{a:180,...tuck(180)},{a:204,...tuck(91)}].map(hung),[1.4,.6,1.8,.6])],hollow:[hollow],
onehang:[T(BAR,{q:[56,10],er:-1},[{n:[46,34],r:[36,10],l:174,L:186},{n:[46,35],r:[28,24],l:174,L:186},{n:[51,37],r:[43,62],l:174,L:186}],HOLD)],
wcurl:[wristCurl(135,40)],rcurl:[wristCurl(150,65)],
leanpush:[plank(112.2,97,{foot:[96,74],grip:[36,72.5]})]};
/* Warm-up drills by their id in warmup.js, then the easy sets by name. */
const jack={n:[50,0],u:-160,v:160,l:176,L:184};
export const WARM={
pulse:T('M14 78H86',{ground:true},[jack,{n:[50,0],u:-28,v:28,l:154,L:206}],[.5,.08,.5,.08]),
wrist:S(FLOOR,{knee:[68,74],grip:[40,74],el:-1},[{k:90,l:192,t:93},{k:90,l:158,t:91}],EVEN),
slide:T('M8 78H92M8 78V-40H92V78',{ground:true},[{n:[50,0],u:-100,f:-4,v:100,w:4,l:174,L:186},{n:[50,0],u:-22,f:-4,v:22,w:4,l:174,L:186}],[1.6,.4,1.6,.4]),
scap:pullup({},[{...hang,g:7},{...hang,g:0}],BAR,[.9,.6,.9,.4]),
raise:S(WIDE,{hip:[60,73]},[{t:90,l:90,u:-90,h:-90},{t:98,l:90,u:-60,h:-76}],[1,.8,1.3,.4]),
push:S(FLOOR,{hand:[26,74],flat:true,el:-1},[{a:0,g:6,gd:180},{a:0,g:0,gd:180}],[1,.6,1,.4]),
shrug:T(RAILS(20),prop(20),[up(20,{g:7}),up(20,{g:0})],[.9,.6,.9,.4]),
behind:S(FLOOR,{kn:-1,el:1},[{at:[40,73],t:176,ft:[86,74],grip:[28,73]},{at:[62,73],t:136,ft:[86,74],grip:[28,73]}],[1.3,1.8,1.2,.5]),
ankle:S(FLOOR,{foot:[56,74],toe:true},[{k:182,l:92,t:182,L:189,K:-90,u:150,f:110},{k:214,l:86,t:188,L:221,K:-90,u:150,f:110}],[1,.3,1,.2]),
bridge:S(FLOOR,{sh:[22,72],kn:-1},[{t:90,ft:[64,74],u:94,h:-94},{t:54,ft:[64,74],u:94,h:-94}],[1,.9,1.3,.4]),
swing:S('M10 78H94M76 -16V78',{foot:[46,74],toe:true,grip:[72,10],el:1},[{k:183,l:178,t:178,L:222,K:232},{k:183,l:178,t:183,L:118,K:116}],EVEN),
pulses:reach(238,[73,74],[67,68],[.9,.1,.9,.2]),hollow,side:sidePlank};
export const EASYMOVES={
'Foot-assisted pull-ups':S(HUNG+'M62 86H88M66 86V114M84 86V114',{...H,kn:-1},[{a:180,e:1,t:180,ft:[72,82],L:184,K:190},{a:212,e:.28,t:174,ft:[72,82],L:184,K:190}],PULL),
'Raised push-ups':benchPush,'Foot-assisted dips':dipFeet,'Easy inverted rows':easyRow,'Pull-ups without weight':strict,'Dips without weight':dip,'Strict pull-up':strict,
'Easy squats':squat('M20 78H84',{hip:[TOP,[38,34],[32,48]],lean:[4,26,32]}),
'Easy split squats':squat('M6 78H94',{foot:[66,74],hip:[[46,31],[45,40],[43,50]],lean:[3,5,6],rear:[22,74],arm:[165,150,140]}),
'Assisted pistol squat':PISTOL[2],'Pike push-up':pike,'Tuck front lever':fl(tuck),'Easy planche lean':lean(-14),
'Easy German hang':S(HUNG+'M4 88H84',{...H,kn:1},[{a:190,t:-70,ft:[20,70]},{a:154,t:-128,ft:[24,84]}],HOLD),
'Easy vertical flag':flag([{t:150,l:166,k:172,L:160,K:180},{t:140,l:180,k:182,L:84,K:84}],HOLD,'M14 -10V98M8 98H84')};
const list=m=>m?Array.isArray(m)?m:[m]:[];
/* A short name for each kind of demo: k:step, x-id:level, w-id or easy:name. */
export const movesFor=key=>{const[k,i]=key.split(':');return list(k==='easy'?EASYMOVES[i]:k.startsWith('x-')?EXTRAS[k.slice(2)]?.[i]:k.startsWith('w-')?WARM[k.slice(2)]:MOVES[k]?.[i])};
export const demo=(key,s=0)=>movesFor(key).map(m=>draw(m,s)).join('');
export const startDemos=()=>playDemos(movesFor);
