/* The training program: skills, step ladders, plans, figures and how-to cues.
   Step: [name, pass mark, pass value, unit, kind, sets, target, how to train it]
   Kind: hold = dosed from your best hold, reps = fixed sets, bal = timed practice */
export const S={
pistol:{n:'Pistol squat',ph:1,sup:'Ankle lunge stretch 2 × 30 s per side before you start. Seated straight-leg raises 3 × 10.',st:[
['Deep squat','20 reps, heels down',20,'reps','reps',3,12,'3 × 12 to 15'],
['Bulgarian split squat','8 per leg',8,'reps','reps',3,6,'3 × 6 to 8 per leg'],
['Assisted pistol squat','5 per leg, fingertip help only',5,'reps','reps',4,4,'4 × 4 per leg'],
['High box pistol squat','5 per leg',5,'reps','reps',4,4,'4 × 4 per leg'],
['Low box pistol squat','5 per leg',5,'reps','reps',4,3,'4 × 3 per leg'],
['Full pistol squat','1 clean per leg, then build to 5',1,'reps','reps',5,1,'5 × 1 to 2 per leg']]},
lsit:{n:'L-sit to V-sit',ph:1,sup:'Seated leg lifts, hands by the knees, 4 × 10. Pike stretch 3 × 45 s.',st:[
['Support hold','30 s',30,'s','hold',4,15,'4 × 15 to 20 s'],
['Tuck L-sit','30 s',30,'s','hold',4,15,'4 × 15 to 20 s'],
['One-leg L-sit','5 s per side',5,'s','hold',5,3,'5 × 3 s per side'],
['Full L-sit','10 s, then build to 30 s',10,'s','hold',6,3,'6 × 60 to 70% of best'],
['Tuck V-sit','10 s',10,'s','hold',6,3,'6 × 60 to 70% of best'],
['One-leg V-sit','5 s per side',5,'s','hold',5,3,'5 × 3 s per side'],
['Full V-sit','5 s',5,'s','hold',6,3,'6 × 3 s']]},
handstand:{n:'Handstand',ph:1,sup:'Overhead shoulder stretch 2 × 45 s.',st:[
['Plank hold','30 s, hips level',30,'s','hold',3,20,'3 × 20 to 30 s'],
['Wall walk-up','10 s',10,'s','hold',5,5,'5 walk-ups, 5 s hold each'],
['Wall-facing handstand','30 s',30,'s','hold',4,15,'4 × 15 to 20 s'],
['Cartwheel bail','On cue, both sides',0,'reps','reps',2,5,'5 per side'],
['Wall toe pull','5 in a row, 2 s of balance each',5,'reps','reps',4,3,'4 × 3 slow pulls'],
['Wall kick-up','5 in a row, heels just touch the wall',0,'min','bal',1,10,'10 minutes of single kick-ups'],
['Short handstand','10 s freestanding',0,'min','bal',1,10,'10 minutes of attempts, then 2 × 30 s at the wall'],
['Full handstand','30 s freestanding',0,'min','bal',1,10,'10 minutes of attempts, then 2 × 45 s at the wall']]},
muscleup:{n:'Muscle-up',ph:2,sup:'Straight-bar dips 3 × 6 to 8.',st:[
['Strict pull-up','5 reps',5,'reps','reps',4,3,'4 × 3 to 4'],
['Straight-bar dip','5 reps',5,'reps','reps',4,3,'4 × 3 to 5'],
['Chest-to-bar pull-up','5 reps, plus 10 strict pull-ups',5,'reps','reps',5,2,'5 × 2 to 3, pulling fast'],
['Low-bar muscle-up','3 clean',3,'reps','reps',5,3,'5 × 3'],
['Jumping muscle-up','3 clean',3,'reps','reps',5,2,'5 × 2, lowering for 5 s'],
['Band-assisted muscle-up','3 clean with a light band',3,'reps','reps',5,2,'5 × 2 to 3, with a lighter band over time'],
['Full muscle-up','1 from a still hang, then build to 3',1,'reps','reps',6,1,'6 × 1']]},
backlever:{n:'Back lever',ph:2,sup:'Slow lowers from inverted hang 3 × 3. Light biceps curls 2 × 15.',st:[
['Strict pull-up','5 reps',5,'reps','reps',4,3,'4 × 3 to 4'],
['German hang','30 s hang, no pain',30,'s','hold',3,15,'3 × 15 to 20 s, then skin the cat 3 × 3'],
['Tuck back lever','30 s',30,'s','hold',4,15,'4 × 15 to 20 s'],
['Advanced tuck back lever','10 s',10,'s','hold',6,3,'6 × 60 to 70% of best'],
['Straddle back lever','5 s',5,'s','hold',6,3,'6 × 3 s'],
['Half-lay back lever','5 s, thighs in line with your body',5,'s','hold',6,3,'6 × 3 s'],
['Full back lever','5 s, legs together',5,'s','hold',6,3,'6 × 3 s']]},
flag:{n:'Human flag',ph:2,sup:'Side plank 3 × 30 s per side. Hanging leg raises 3 × 8. One extra set on the weaker side.',st:[
['Pull-up and pike push-up','8 pull-ups and 10 pike push-ups',0,'reps','reps',3,5,'3 × 5 pull-ups, 3 × 6 to 8 pike push-ups'],
['Vertical flag','20 s per side, arms locked',20,'s','hold',4,12,'4 × 12 s per side'],
['Tuck flag negative','3 lowers of 3 s per side',3,'reps','reps',4,2,'4 × 2 per side'],
['One-leg flag','5 s per side',5,'s','hold',5,3,'5 × 3 s per side'],
['Straddle flag','5 s per side',5,'s','hold',5,3,'5 × 3 s per side'],
['Full flag','5 s per side',5,'s','hold',5,3,'5 × 3 s per side']]},
hspu:{n:'Handstand push-up',ph:2,sup:'Rows 3 × 8 to balance the pressing.',st:[
['Pike push-up','10 reps',10,'reps','reps',4,6,'4 × 6 to 8'],
['Wall-facing handstand','30 s',30,'s','hold',4,15,'4 × 15 to 20 s'],
['Raised pike push-up','10 reps, feet on box',10,'reps','reps',4,6,'4 × 6 to 8'],
['One-leg pike push-up','5 per leg',5,'reps','reps',4,3,'4 × 3 to 4 per leg'],
['Wall handstand negative','5 reps of 3 s',5,'reps','reps',4,3,'4 × 3'],
['Wall handstand push-up','3 in a row, head to floor',3,'reps','reps',5,1,'5 × 1 to 2'],
['Deep wall handstand push-up','3 in a row, shoulders to hand height',3,'reps','reps',4,2,'4 × 2 to 3, adding depth slowly'],
['Freestanding handstand push-up','3 in a row, head to floor',3,'reps','reps',6,1,'6 × 1'],
['Full handstand push-up','1 clean freestanding rep, shoulders to hand height',1,'reps','reps',6,1,'6 × 1']]},
frontlever:{n:'Front lever',ph:3,sup:'Front lever raises, one step easier, 3 × 5. Hollow body hold 3 × 30 s.',st:[
['Strict pull-up','8 strict pull-ups',8,'reps','reps',4,5,'4 × 5, plus 3 × 20 s active hang'],
['Tuck front lever','30 s',30,'s','hold',4,15,'4 × 15 to 20 s'],
['Advanced tuck front lever','10 s',10,'s','hold',6,3,'6 × 60 to 70% of best'],
['One-leg front lever','10 s per side',10,'s','hold',3,3,'3 × 60 to 70% of best per side'],
['Straddle front lever','5 s',5,'s','hold',6,3,'6 × 3 s'],
['Half-lay front lever','5 s, thighs in line with your body',5,'s','hold',6,3,'6 × 3 s'],
['Full front lever','5 s, legs together',5,'s','hold',6,3,'6 × 3 s']]},
onearm:{n:'One-arm pull-up',ph:3,sup:'One-arm hang, building to 20 to 30 s. Wrist curls and reverse curls 2 × 15.',st:[
['Strict pull-up','12 reps',12,'reps','reps',4,6,'4 × 6 to 8'],
['Archer pull-up','5 per side, plus 15 strict pull-ups and 1 pull-up with half your bodyweight added',5,'reps','reps',4,3,'4 × 3 per side'],
['Assisted one-arm pull-up','3 per side, towel hand at eye level or lower',3,'reps','reps',5,2,'5 × 2 per side'],
['One-arm pull-up negative','10 s per arm',0,'reps','reps',3,2,'3 × 2 to 3 per arm, 5 to 7 s each'],
['Full one-arm pull-up','1 per arm from a still hang',1,'reps','reps',5,1,'5 × 1 per arm']]},
planche:{n:'Planche',ph:3,sup:'Leaning push-ups, hands by the hips, 3 × 6 to 8. Rows 3 × 8.',st:[
['Strict push-up','20 strict, full lockout',20,'reps','reps',3,10,'3 × 10 to 15'],
['Planche lean','30 s, arms locked',30,'s','hold',4,15,'4 × 15 to 20 s'],
['Frog stand','20 s',20,'s','hold',5,12,'5 × 12 s'],
['Tuck planche','30 s, arms straight',30,'s','hold',5,3,'5 × 60 to 70% of best'],
['Advanced tuck planche','10 s',10,'s','hold',6,3,'6 × 60 to 70% of best'],
['Straddle planche','5 s',5,'s','hold',6,3,'6 × 3 s'],
['Half-lay planche','5 s, thighs in line with your body',5,'s','hold',6,3,'6 × 3 s'],
['Full planche','5 s, legs together',5,'s','hold',6,3,'6 × 3 s']]}};
export const F={pull:{n:'Pull-ups',goal:8,zero:[4,3,'Rows 3 × 8 first, then negatives of 5 s']},dip:{n:'Parallel bar dips',goal:15,zero:[3,5,'Slow negatives']},push:{n:'Push-ups',goal:20,zero:[3,8,'Hands raised on a bench or step']}};
/* Strength work inside the same three days. t to cap = rep range, w = added weight is tracked */
export const X={
row:{n:'Inverted rows',sets:3,t:8,cap:12,how:'Build from 8 to 12 reps, then raise your feet and start again at 8'},
ham:{n:'Hamstring slides',sets:3,t:6,cap:12,how:'Build from 6 to 12 slow reps'},
wpull:{n:'Weighted pull-ups',sets:3,t:5,cap:5,w:true,how:'Get 5 clean reps on every set and the weight goes up 2.5 kg'},
wdip:{n:'Weighted dips',sets:3,t:5,cap:5,w:true,how:'Get 5 clean reps on every set and the weight goes up 2.5 kg'}};
/* Pass marks that need more than the logged number: [exercise, best needed], or [skill] for its first step passed.
   'ask' = the log can't show it. Steps with no pass value and nothing here can only be judged by the person. */
export const ALSO={muscleup:{2:[['pull',10]]},onearm:{1:[['pull',15],['ask']]},flag:{0:[['pull',8],['hspu']]}};
/* Steps added in version 2 of the saved data, by their place in the ladder. logic.js uses this to move older saved steps along. */
export const ADDED={handstand:4,muscleup:5,backlever:5,frontlever:5,planche:6};
/* Rest after a set, in seconds: one per step for skills, one for strength work (pull0 = the build-up version).
   60 to 90 light or practice, 120 to 150 moderate, 180 hard, 240 near-maximal. */
export const REST={
pistol:[90,120,120,120,150,180],
lsit:[90,90,120,120,120,120,150],
handstand:[60,120,120,60,90,90,90,90],
muscleup:[150,150,180,120,180,180,240],
backlever:[150,90,120,180,180,240,240],
flag:[150,120,150,180,180,240],
hspu:[120,120,150,150,180,180,180,240,240],
frontlever:[150,120,180,180,180,240,240],
onearm:[150,180,180,180,240],
planche:[120,120,90,150,180,180,240,240],
pull:[150],pull0:[120],dip:[150],dip0:[120],push:[120],push0:[90],
row:[120],ham:[90],wpull:[180],wdip:[180]};
export const PLAN={
'1':['Phase 1',[['handstand','pull','dip','row','lsit'],['handstand','pistol','push','row','lsit'],['handstand','pull','dip','pistol','ham','lsit']]],
'2a':['Phase 2a: muscle-up',[['handstand','muscleup','hspu','wpull'],['handstand','pistol','wdip','ham','lsit'],['handstand','muscleup','hspu','wpull']]],
'2b':['Phase 2b: back lever',[['handstand','backlever','flag','wpull'],['handstand','pistol','wdip','ham','lsit'],['handstand','backlever','flag','wpull']]],
'3a':['Phase 3a: front lever',[['frontlever','hspu','wpull'],['handstand','pistol','wdip','ham','lsit'],['frontlever','hspu','wpull']]],
'3b':['Phase 3b: planche',[['planche','muscleup','wdip'],['handstand','pistol','wpull','ham','lsit'],['planche','muscleup','wdip']]],
'3c':['Phase 3c: one-arm pull-up',[['onearm','hspu','wpull'],['handstand','pistol','wdip','ham','lsit'],['onearm','hspu','wpull']]]};

/* ---------- How to do each step: do | do | do | avoid, then the YouTube search ---------- */
export const HOW={
row:[['Lie under a sturdy bar or rings, hands just wider than your shoulders.|Make one line from heels to head and pull your chest to the bar.|Lower until your arms are straight. Bend your knees to make it easier.|Sagging hips or reaching with your chin.','inverted row form tutorial']],
ham:[['Lie on your back with your heels on a towel or sliders, on a smooth floor.|Lift your hips, then slide your heels away slowly until your legs are nearly straight.|Pull your heels back in with your hips still high. Lower only, if that is too hard.|Letting your hips drop as you slide.','sliding leg curl hamstring tutorial']],
wpull:[['Hang the weight from a belt, or hold a dumbbell between your feet.|Start from a still hang and pull until your chin clears the bar.|Lower fully and under control before the next rep.|Adding weight before every rep is clean.','weighted pull ups form tutorial']],
wdip:[['Hang the weight from a belt and start on locked arms.|Lean slightly forward and lower until your shoulders reach elbow height.|Press back up to locked arms.|Bouncing at the bottom or going deeper than your shoulders allow.','weighted dips form tutorial']],
pull:[['Hang with straight arms, hands just wider than your shoulders.|Pull your shoulders down first, then drive your elbows to your ribs.|Finish with your chin over the bar, then lower until your arms are straight.|Swinging, kicking or stopping short at the bottom.','strict pull up form tutorial']],
pull0:[['For rows, hang under a low bar with your body straight and pull your chest to it.|For negatives, step or jump up so your chin is over the bar.|Lower for 5 seconds until your arms are straight, then step back up.|Dropping through the last part of the lower.','pull up negatives and inverted rows beginner tutorial']],
dip:[['Start on straight arms with your shoulders pushed down.|Lean slightly forward and bend until your shoulders reach elbow height.|Press back up until your elbows lock.|Shrugging, flaring your elbows or going deeper than your shoulders allow.','parallel bar dips proper form']],
dip0:[['Step or jump up to straight arms on the bars.|Lower slowly for 3 to 5 seconds, elbows pointing back.|Put your feet down at the bottom and step up again.|Dropping into the bottom position.','negative dips beginner tutorial']],
push:[['Set your hands under your shoulders and make one line from head to heels.|Lower until your chest is just off the floor, elbows about 45 degrees out.|Press up to locked elbows.|Sagging hips or half reps.','perfect push up form']],
push0:[['Put your hands on a sturdy bench, step or table edge.|Keep your body straight and lower your chest to the edge.|Press up to locked elbows, and use a lower surface as you get stronger.|Letting your hips sag or pike up.','incline push up form tutorial']],
pistol:[
['Stand with your feet about shoulder width, toes slightly out.|Sit down between your hips with your heels flat and chest up.|Go as deep as you can, then stand by pushing through your whole foot.|Heels lifting or knees falling inward.','deep bodyweight squat form'],
['Rest the top of your back foot on a bench, front foot well forward.|Lower straight down until your front thigh is level.|Push through your front foot to stand.|Pushing off the back leg.','bulgarian split squat form'],
['Hold a pole, door frame or strap lightly at chest height.|Reach one leg forward and sit down slowly on the other.|Stand up using as little help from your hands as you can.|Pulling yourself up with your arms.','assisted pistol squat tutorial'],
['Stand on one leg in front of a knee-height box, arms forward.|Lower slowly until you touch the box lightly.|Stand back up on the same leg without rocking.|Dropping onto the box.','box pistol squat progression'],
['Use a step at about mid-shin height.|Keep your free leg straight in front and lower with control.|Touch, stay tight and stand up on one leg.|Relaxing at the bottom or lifting your heel.','low box pistol squat tutorial'],
['Reach your arms and free leg forward for balance.|Sit all the way down with your heel flat and knee over your toes.|Stay tight at the bottom, then drive straight up.|Bouncing out of the bottom or your knee caving in.','pistol squat tutorial']],
lsit:[
['Put your hands on parallel bars or two sturdy chairs.|Lift yourself onto straight arms.|Push your shoulders down, away from your ears, and hold.|Bent elbows or shrugged shoulders.','straight arm support hold parallel bars'],
['Push up onto straight arms with your shoulders down.|Lift both feet with your knees bent and thighs level with the floor.|Hold with your back tall and keep breathing.|Letting your knees sink below your hips.','tuck L-sit tutorial'],
['Start in a tuck L-sit.|Straighten one leg in front at hip height and point your toes.|Hold, return to the tuck, then switch legs.|Leaning back to lift the leg.','one leg L-sit progression'],
['Start in a tuck, then straighten both legs in front.|Squeeze your thighs and point your toes, legs level with the floor.|Keep pushing the bars down the whole time.|Bent knees or sinking shoulders.','L-sit tutorial calisthenics'],
['From a tuck L-sit, push down hard and lean your shoulders back a little.|Pull your knees up as close to your chest as you can.|Hold with your hips forward and arms straight.|Using a swing to get your knees up.','tucked V-sit progression'],
['Start in the tuck V-sit.|Straighten one leg up and forward while the other stays tucked.|Lock that knee, hold, then switch.|Letting your hips drop back as the leg opens.','one leg V-sit progression'],
['From the tuck V-sit, push down and bring your hips forward.|Straighten both legs up into a V, well above hip height.|Hold with your knees locked and arms straight.|Forcing range your hamstrings do not have yet.','V-sit tutorial calisthenics']],
handstand:[
['Set your elbows or hands under your shoulders.|Squeeze your glutes and pull your ribs down.|Hold one straight line from head to heels.|Hips sagging or lifted high.','plank proper form'],
['Start in a push-up position with your feet against the wall.|Walk your feet up as you walk your hands in, only as close as you can control.|Hold with your stomach facing the wall, then walk back out.|Going so close that you cannot walk out safely.','wall walk handstand tutorial'],
['Walk up until your hands are about a hand length or two from the wall.|Push tall through your shoulders and squeeze legs and glutes.|Let only your toes touch the wall and look between your hands.|An arched back or bent elbows.','chest to wall handstand tutorial'],
['Practise a basic cartwheel on open floor first.|From a chest-to-wall handstand, shift your weight to one hand.|Turn your hips and step down one foot at a time. Learn both sides.|Practising near furniture or on a slippery floor.','handstand cartwheel bail tutorial'],
['Walk up into a chest-to-wall handstand, hands a hand length or two from the wall.|Press your fingertips into the floor until your toes drift off the wall.|Balance for 2 seconds, then let your toes touch the wall again.|Pushing off with your feet or bending your elbows.','handstand toe pulls wall drill'],
['Face the wall with your hands about a hand length from it, arms straight.|Kick one leg up gently and let the other follow.|Tap the wall softly with your heels, then come down with control.|Kicking hard and crashing into the wall.','handstand kick up tutorial'],
['Kick up near a wall, or in open space once you can bail.|Press with your fingertips when you tip over, and with your palms when you fall back.|Stay tight and save each hold with your hands, not your back.|Holding your breath or bending your elbows to balance.','first freestanding handstand balance tutorial'],
['Kick up to a stacked line: hands, shoulders, hips, feet.|Push tall and keep your legs glued together.|Make small finger corrections, and step down while still in control.|Walking on your hands to stay up.','freestanding handstand 30 seconds tutorial']],
muscleup:[
['Hang with straight arms, hands just wider than your shoulders.|Pull your elbows to your ribs until your chin clears the bar.|Lower all the way under control.|Kicking or half reps.','strict pull up form tutorial'],
['Support yourself on top of one straight bar with locked elbows.|Lean forward and lower until your lower chest touches the bar.|Press back up, keeping your legs slightly in front.|Elbows flaring wide.','straight bar dips tutorial'],
['Start from a still hang with your body tight.|Pull hard and fast, leaning back slightly.|Touch the bar with your chest, then lower with control.|Reaching with your chin instead of your chest.','chest to bar pull up strict tutorial'],
['Use a bar at about chest height with your feet on the floor.|Pull your chest to the bar, then roll your elbows and chest over the top.|Finish in the bottom of a straight-bar dip and press up.|One elbow going over before the other.','low bar muscle up transition drill'],
['Use a bar you can reach from a box or the floor.|Jump and pull at once, get your chest over the bar and press up.|Lower slowly for 5 seconds back through the transition to a hang.|Dropping through the transition.','jumping muscle up negative tutorial'],
['Loop a light band over the bar and put your knees or feet in it.|Pull fast towards your lower chest, then roll both elbows over the bar together.|Press to locked arms, then lower slowly the same way.|A band so strong that it throws you over the bar.','band assisted muscle up tutorial'],
['Start from a still hang. A false grip makes the turnover easier.|Pull explosively towards your lower chest, keeping the bar close.|Turn both elbows over together, then press to locked arms.|Kicking, or one arm going over first.','strict bar muscle up tutorial']],
backlever:[
['Hang with straight arms, hands just wider than your shoulders.|Pull your elbows to your ribs until your chin clears the bar.|Lower all the way under control.|Kicking or half reps.','strict pull up form tutorial'],
['From a hang, tuck your knees and pass your feet back between your arms.|Lower slowly until your shoulders reach a comfortable stretch, elbows straight.|Hold there for a German hang, then pull back through the same way.|Dropping into the stretch or pushing into pain.','skin the cat german hang tutorial'],
['Go upside down with your knees tucked to your chest.|Lower slowly behind the bar until your back is level with the floor.|Hold with locked elbows, knees tight to your chest.|Bent elbows.','tuck back lever tutorial'],
['Start in a tuck back lever.|Move your knees away from your chest until your back is flat.|Hold your hips level with your shoulders, elbows locked.|A rounded back or dropping hips.','advanced tuck back lever tutorial'],
['From upside down, open your straight legs wide.|Lower slowly until your body is level.|Squeeze your glutes, point your toes and hold.|Arching your lower back.','straddle back lever tutorial'],
['From upside down, keep your thighs together and in line with your body, knees bent.|Lower slowly until your back and thighs are level.|Squeeze your glutes and keep your elbows locked.|Bending at the hips instead of the knees.','half lay back lever tutorial'],
['From upside down, keep your legs together and body straight.|Lower slowly until you are level with the floor, face down.|Squeeze glutes and abs, with elbows locked.|Dropping in fast, which loads the biceps and shoulders.','full back lever tutorial']],
flag:[
['Do strict pull-ups from a full hang.|For pike push-ups, lift your hips high and lower your head towards the floor.|Press back up until your arms lock.|Rushing either move.','pike push up and pull up strength for human flag'],
['Grip the pole with your top arm pulling and your bottom arm pushing, both straight.|Kick or lift your hips up until your body is close to vertical.|Hold, pushing hard through the bottom arm.|Bending the bottom elbow.','vertical human flag tutorial'],
['Start in the vertical flag with your knees tucked.|Lower your hips sideways for 3 seconds towards level.|Step down at the bottom and reset.|Letting your hips turn towards the floor.','tuck human flag negatives'],
['Set your straight-arm grip and lift to level.|Keep one knee tucked and stretch the other leg out.|Hold with your hips stacked and chest facing forward.|Rotating your body or bending the bottom arm.','one leg tuck human flag tutorial'],
['Lift to level with both legs straight and wide apart.|Push with the bottom arm and pull with the top arm.|Keep your hips in line with your shoulders.|Letting your hips sag.','straddle human flag tutorial'],
['Lower from vertical, or lift to level, with legs together.|Squeeze your glutes and side, and point your toes.|Hold a straight line from hands to feet.|Training only your stronger side.','full human flag tutorial']],
hspu:[
['From a push-up position, walk your feet in and lift your hips high.|Lower your head to a point slightly in front of your hands.|Press back up and away until your arms lock.|Turning it into a normal push-up by dropping your hips.','pike push up tutorial'],
['Walk up the wall until your stomach faces it, hands close in.|Push tall through your shoulders and squeeze your whole body.|Let only your toes touch, then walk down before you tire.|An arched back.','chest to wall handstand tutorial'],
['Put your feet on a sturdy box and walk your hands in until your hips are over your shoulders.|Lower the top of your head towards the floor, in front of your hands.|Press up until your elbows lock.|Elbows flaring straight out to the sides.','elevated pike push up tutorial'],
['Set up as for the raised pike push-up.|Lift one leg straight up towards the ceiling.|Lower and press with your hips over your shoulders, then switch legs.|Pushing off the box with the lower leg.','one leg elevated pike push up'],
['Get into a wall handstand with a mat under your head.|Lower for at least 3 seconds until your head just touches.|Come down, reset and repeat.|Landing on your head. Stop if your neck hurts.','handstand push up negatives tutorial'],
['Start in a wall handstand with your body tight.|Lower with control until your head taps the floor, slightly in front of your hands.|Press straight up to locked elbows.|Kicking your legs or bouncing off your head.','wall handstand push up strict tutorial'],
['Put your hands on parallettes or stable blocks by the wall.|Lower past the head-to-floor depth towards shoulders at hand height.|Press up to locked arms, adding depth a little at a time.|Using blocks that can slide or tip.','deficit handstand push up tutorial'],
['Hold a steady freestanding handstand first.|Lean your shoulders forward slightly as you lower your head to the floor.|Press up and back to a straight handstand.|Trying it without a safe way to bail.','freestanding handstand push up tutorial'],
['Set up a freestanding handstand on parallettes.|Lower with a forward lean until your shoulders reach your hands.|Press up while bringing your body back over your hands.|Losing body tension at the bottom.','full range freestanding handstand push up parallettes']],
frontlever:[
['Do strict pull-ups from a full hang.|For active hangs, keep your arms straight and pull your shoulders down and back.|Hold that shoulder position without bending your elbows.|Hanging loose from your joints.','active hang scapula pull ups tutorial'],
['Hang, tuck your knees to your chest and lean back.|Push the bar towards your hips with straight arms until your back is level.|Hold with your shoulders pulled down.|Bent elbows.','tuck front lever tutorial'],
['Start in a tuck front lever.|Move your knees away from your chest until your back is flat.|Keep your hips level with your shoulders and arms locked.|A rounded back or dropping hips.','advanced tuck front lever tutorial'],
['Start in an advanced tuck.|Straighten one leg in line with your body, keep the other tucked.|Hold with level hips, then switch legs.|Letting your hips drop as the leg goes out.','one leg front lever tutorial'],
['From a tuck or upside down, open straight legs wide.|Bring your body level, pushing the bar towards your hips.|Squeeze your glutes and abs, and hold.|Bending at the hips.','straddle front lever tutorial'],
['Open your hips until your thighs are in line with your body, knees together and bent.|Push the bar towards your hips with straight arms.|Squeeze your glutes and hold your back and thighs level.|Letting your hips bend or drop.','half lay front lever tutorial'],
['Bring your legs together in one line with your body.|Push down on the bar with straight arms, shoulders pulled down and back.|Keep glutes and abs tight and look at the ceiling.|Swinging into the hold.','full front lever tutorial']],
onearm:[
['Hang with straight arms and a tight body.|Pull your chin over the bar without swinging.|Lower fully before each rep.|Shortening the last reps to reach the number.','strict pull up form tutorial'],
['Take a very wide grip.|Pull towards one hand while the other arm straightens along the bar.|Lower with control and switch sides.|Pulling evenly with both arms.','archer pull up tutorial'],
['Hang a towel or strap over the bar.|Hold the bar with one hand and the towel lower down with the other.|Pull mostly with the bar arm, and hold the towel lower as you get stronger.|Pulling hard on the towel.','towel assisted one arm pull up tutorial'],
['Pull up with two hands until your chin is over the bar.|Let go with one hand and keep your body tight.|Lower as slowly as you can to a straight arm.|Dropping at the bottom, which strains the elbow.','one arm pull up negatives tutorial'],
['Start from a still one-arm hang with your shoulder pulled down.|Drive your elbow to your side, and let your body turn slightly.|Finish with your chin over the bar, then lower with control.|Kicking, or training through elbow pain.','one arm pull up tutorial']],
planche:[
['Set your hands under your shoulders, body in one line.|Lower your chest to just off the floor.|Press to locked elbows and push your upper back round at the top.|Loose hips or soft elbows.','perfect push up form protraction'],
['Start in a push-up position with fingers forward or turned slightly out.|Lean your shoulders forward past your hands, elbows locked.|Round your upper back, keep your hips level and hold.|Bending your elbows to lean further.','planche lean tutorial'],
['Squat with your hands on the floor and knees on the backs of your upper arms.|Lean forward until your feet lift.|Balance with your fingertips and look slightly ahead.|Jumping into it. Put a cushion in front of you.','frog stand crow pose tutorial'],
['Put your hands on the floor or parallettes with straight arms.|Lean forward, tuck your knees to your chest and lift your feet.|Push the floor away and hold with your hips at shoulder height.|Bent elbows or knees resting on your arms.','tuck planche tutorial'],
['Start in a tuck planche.|Move your knees back until your back is flat, and lean further forward.|Keep your elbows locked and your hips at shoulder height.|Hips dropping or rising above your shoulders.','advanced tuck planche tutorial'],
['From an advanced tuck, open your legs straight back and wide.|Lean further forward to balance the longer body.|Squeeze your glutes, point your toes and hold.|Arching your back or bending your elbows.','straddle planche tutorial'],
['Lean as far forward as for a straddle planche, elbows locked.|Bring your thighs together in line with your body, knees bent.|Squeeze your glutes and push the floor away.|Letting your hips bend or drop.','half lay planche tutorial'],
['From a straddle, bring your straight legs together.|Lean far forward with locked elbows and pushed-out shoulders.|Hold your whole body level.|Training it when your wrists or elbows hurt.','full planche tutorial']]};

/* Figures: equipment, far limb, body, head position */
export const FIG={
row:['M34 20H64M4 78H96','','M50 22L40 38L30 50L58 62L90 74',[19,43]],
ham:['M6 78H96','M30 74L46 76','M28 72L52 52L70 44L86 73',[14,69]],
wpull:['M20 8H80M50 64V68M40 74H60','','M34 10L32 26L50 30L68 26L66 10M50 30V52L46 62',[50,17]],
wdip:['M24 40H44M58 40H78M50 66V70M40 75H60','','M36 38L32 26L50 22L70 26L66 38M50 22V50L46 64',[50,9]],
handstand:['M30 78H72','','M50 74V50L49 28L50 5',[58,59]],
hspu:['M26 78H72','','M42 74L32 62L47 53L48 30L49 6',[57,64]],
pistol:['M20 78H84','M34 52L60 54L84 50','M46 74H52M46 74L60 56L34 52L46 30L74 32',[52,18]],
lsit:['M20 78H94M36 74H54','','M45 71V36L44 60L68 60L92 59',[46,22]],
muscleup:['M20 44H86','','M60 42L64 28L48 22L46 50L38 76',[56,10]],
backlever:['M30 10H74','','M52 12L66 42L42 43L10 42',[78,46]],
flag:['M14 4V78','','M16 14L42 36L16 58M42 36L64 36L95 34',[32,37]],
frontlever:['M26 10H70','','M48 12L34 42L58 43L92 42',[22,39]],
onearm:['M26 8H76','M48 30L36 44L42 54','M56 10L64 24L48 31L47 54L52 76',[45,18]],
planche:['M10 78H94','','M42 74L28 44L56 44L92 42',[17,38]],
pull:['M20 8H80','','M34 10L32 26L50 30L68 26L66 10M50 30V54L46 76',[50,17]],
dip:['M24 46H44M58 46H78','','M36 44L32 30L50 26L70 30L66 44M50 26V54L46 74',[50,13]],
push:['M8 74H94','','M30 71V48L58 57L90 70',[20,41]]};
export const AB=['A','B','C'];
export const KEYS=Object.keys(S);
export const nameOf=k=>(F[k]||X[k]||S[k]).n;
/* What the person actually does: the step of a skill, or the strength exercise. Session lists use this as the title. */
export const moveOf=(k,step=0)=>S[k]?S[k].st[step][0]:nameOf(k);
