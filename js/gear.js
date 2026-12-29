/* What each step needs. A need is a list of items where any one will do, plus `home`: something
   most homes have that does the same job. A need without items (only `home`) is never asked about. */
export const ITEMS={
bar:['Pull-up bar','A doorway bar is fine'],
high:['Open pull-up bar','Clear space above and around it, like at a gym or park'],
rings:['Gymnastic rings','Hung from something that can’t move'],
low:['Low bar','Between waist and chest height'],
pbars:['Dip bars','Two parallel bars, about shoulder width'],
para:['Parallettes','Small bars that sit on the floor'],
box:['Box or bench','About knee height'],
band:['Light resistance band','A long loop, for help with muscle-ups'],
weight:['Weight you can add','A belt with plates, or a dumbbell'],
pole:['Vertical pole or wall bars','Fixed firmly, for the human flag']};
const any=(...of)=>({of}),swap=(home,...of)=>({of,home});
const HANG=any('bar','high','rings'),BAR=any('bar','high'),OPEN=any('high','rings'),WALL=swap('A clear wall'),MAT=swap('A mat or folded towel for your head'),
  STEP=swap('A sturdy chair against a wall','box'),LOAD=swap('A backpack loaded with books, straps tight','weight'),
  ROW=swap('A heavy, stable table. Check it can’t tip before you hang under it','low','rings'),
  CHAIRS=swap('Two sturdy chairs that can’t slide','pbars','para'),FLOOR=swap('The floor, which is harder on your wrists','para');
const BAND=swap('A box under the bar, for light help from one foot','band');
const rep=(n,...x)=>Array(n).fill(x);
export const GEAR={
pull:[[HANG]],pull0:[[HANG]],dip:[[any('pbars','rings')]],dip0:[[any('pbars')]],push:[[]],push0:[[swap('A stair, or a table that can’t slide','box')]],
row:[[ROW]],ham:[[swap('A towel or sliders on a smooth floor')]],wpull:[[HANG,LOAD]],wdip:[[any('pbars'),LOAD]],
pistol:[[],[STEP],[swap('A door frame to hold')],[STEP],[swap('A low step or stair, about mid-shin height')],[]],
lsit:rep(7,CHAIRS),
handstand:[[],...rep(7,WALL)],
muscleup:[[HANG],[any('high')],[BAR],[any('low','rings')],[OPEN],[OPEN,BAND],[OPEN]],
backlever:[[HANG],...rep(6,OPEN)],
flag:[[HANG],...rep(5,any('pole'))],
hspu:[[],[WALL],[STEP],[STEP],[WALL,MAT],[WALL,MAT],[WALL,any('para')],[MAT],[any('para')]],
frontlever:rep(7,HANG),
onearm:[[HANG],[HANG],[BAR,swap('A towel or strong strap')],[BAR],[BAR]],
planche:[[],[],[],...rep(5,FLOOR)]};
/* Extra work at the end of a session. */
export const EXTRA={muscleup:[any('high')],backlever:[OPEN],flag:[HANG],hspu:[ROW],frontlever:[HANG],onearm:[HANG],planche:[ROW]};
/* Trained in place of an exercise when its equipment is missing. */
export const INSTEAD={pull:'row',wpull:'row',dip:'push',wdip:'push'};

/* gear = list of item ids, or null when the person hasn't said, which counts as having everything. */
export const has=(gear,id)=>!gear||gear.includes(id)||(id==='bar'&&gear.includes('high'));
export const met=(gear,n)=>!!n.home||n.of.some(id=>has(gear,id));
export const can=(gear,key,i)=>GEAR[key][i].every(n=>met(gear,n));
const low=s=>s[0].toLowerCase()+s.slice(1);
/* One need in words: {t: what to use, home: the swap, ok}. Only names what the person has, once we know. */
export function word(gear,n){const mine=gear?n.of.filter(id=>has(gear,id)):n.of,l=mine.length?mine:n.home?[]:n.of;
  if(!l.length)return{t:n.home,home:'',ok:true};
  const names=(gear&&mine.length?l.slice(0,1):l.filter(id=>id!=='high'||!l.includes('bar'))).map(id=>ITEMS[id][0]);return{t:names.map((x,i)=>i?low(x):x).join(' or '),home:gear&&mine.length?'':n.home||'',ok:met(gear,n)}}
