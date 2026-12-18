import {Allegro501Random} from './allegro-random.js';

// PREMIUM method only. LPREFS uses inclusive cumulative cutoffs.
// All candidates are sampled before the final selection.
export function selectPremiumSubject(random) {
  const one = random.integer(0,100);
  const three = random.integer(0,100);
  const two = random.integer(0,100);
  const plant = random.pick(['ON-FLOOR','ON-BLOX']);
  const choice = random.integer(0,100);
  if (choice<=19) return ['ONE-FIGURE',one<=30?'PORTRAIT':one<=60?'WITH-PAINTING':one<=80?'SITTING':'STANDING'];
  if (choice<=36) return ['THREE-FIGURES',three<=30?'FAMILY-GROUP':three<=60?'PLANT-ON-PLINTH':three<=90?'PLANT-ON-BLOX':'STANDING'];
  if (choice<=52) return ['TWO-FIGURES',two<=60?'PORTRAIT':'U-&-U'];
  if (choice<=62) return ['POTTED-PLANT',plant];
  if (choice<=74) return ['PLANT-&-FIGURE','ON-FLOOR'];
  if (choice<=85) return ['FIGURE-&-PLANT','ON-FLOOR'];
  if (choice<=95) return ['FIGURE-&-PLANT','ON-PLINTH'];
  return ['POTS-&-BLOX','NOTHING'];
}

// Post-INIT-RANDOM entry in the three measured runs. The first
// and third draws are aligned by state previews, their uses are unknown.
export function beginObservedPlan(seed,{onDraw,onPick}={}) {
  const random = new Allegro501Random(seed);
  const draw = (a,b) => {
    const v = random.integer(a,b);
    onDraw?.(a,b,v);
    return v;
  };
  const single = (a,b) => {
    const v = random.ranFloat(a,b,{aPrecision:'single',bPrecision:'single'});
    onDraw?.(Math.fround(a),Math.fround(b),v);
    return v;
  };
  const pick = items => {
    const v = items[draw(0,items.length-1)];
    onPick?.(items,v);
    return v;
  };
  random.nextUint32();
  const firstRoll = single(35,40);
  random.nextUint32();
  const subject = selectPremiumSubject({integer:draw,pick});
  const portrait = subject.join('/')==='TWO-FIGURES/PORTRAIT';
  const painting = subject.join('/')==='ONE-FIGURE/WITH-PAINTING';
  const figure = portrait || painting ? planFirstFigure(random,draw,single,pick,painting) : undefined;
  return {firstRoll,subject,figure,random};
}

// Candidate schedules for the measured branches.
// Preserve the stream while leaving the meanings of untraced draws open.
function planFirstFigure(random, draw, single, pick, painting) {
  const skip = n => { for (let i=0;i<n;i++) random.nextUint32(); };
  const f = Math.fround;
  const ranges = pairs => pairs.map(([a,b])=>single(a,b));
  const repeats = (n,a,b)=>Array.from({length:n},()=>single(a,b));
  let setup;
  if (painting) {
    const canvasRolls = [draw(0,2)];
    skip(1);
    const position = pick([0,single(0.5,0.75)]);
    const scale = single(0.75,0.85);
    skip(1);
    const values = ranges([[0.75,0.85],[0.1,0.9],[0.3,0.4],[-2.5,-2]]);
    // Only the index is known. PP-SPACE objects have no captured fields.
    const spaceIndex = draw(0,2);
    values.push(...ranges([[0.05,0.16],[0.95,1.2],[0.1,0.15]]));
    skip(1);
    setup = {canvasRolls,position,scale,values,spaceIndex};
  } else {
    const canvasRolls = [draw(0,2),draw(0,2)];
    skip(1);
    const sizeRoll = draw(60,70);
    const roomChoice = pick(['W+F','W+F+P','P-ONLY','W+P']);
    const x = single(0.2,0.7);
    const y = f(x + f(single(0.3,0.7)*f(1-x)));
    const pair = pick([[x,y],[y,x]]);
    const options = ranges([[-7,-6],[-0.6,-0.2],[0,0.15],[0.2,0.35]]);
    const left = pick(options.slice(0,2));
    const right = pick(options.slice(options.indexOf(left)+1));
    const scales = [single(0.9,0.95)];
    skip(1);
    scales.push(single(0.9,0.95));
    skip(1);
    setup = {canvasRolls,sizeRoll,roomChoice,pair,left,right,scales};
  }
  const room = [draw(160,180),draw(120,135),single(0.8,1.2),single(-0.1,0.1)];
  skip(7);
  room.push(...ranges([[-4,-2],[4,5],[1,3],[0,2],[3,4],[4.5,6],[4,5],[2,3]]));
  room.push(pick([single(-0.5,-0.3),single(0.3,0.5)]));
  skip(3);
  const person = pick(['JANEDOE','JANEDOE','JANEDOE','JANEDOE','JANEDOE','DIETLIND']);
  const plan = {...setup,room,person};
  if (person!==(painting?'DIETLIND':'JANEDOE')) return plan;
  skip(1);
  const parameters = ranges([[0.8,1],[0.6,0.8]]);
  skip(1);
  parameters.push(...repeats(4,0.7,1.1),...repeats(2,1,1.2),...repeats(2,0.7,1.2),
    single(0.8,1.1),single(0.85,1.1),...repeats(6,0.9,1.1));
  skip(1);
  parameters.push(...ranges([[0.75,0.95],[0.95,1.1],[0.8,0.9],[0.75,0.85],[0.75,0.95],[0.7,0.9]]));
  skip(1);
  parameters.push(...ranges([[1,1.4],[1.1,1.4],[-0.2,0.2],[-0.3,0.2],[-0.18,-0.12],[-0.25,-0.15],[1,1.2],[0.95,1.05]]));
  skip(1);
  parameters.push(...ranges([[0.6,0.85],[0.5,1.25],[0.65,0.75],[-0.2,0.2]]));
  parameters.push(pick([f(0.02),single(0.05,0.25)]));
  skip(1);
  parameters.push(...ranges([[-0.3,0.3],[-0.25,0.15],[-0.2,0.2],[-0.3,0.5],[0,2],[-0.5,0.5],[0.9,1],[0.8,0.9],[-0.5,0]]));
  skip(1);
  const style = pick(['A','B','C','D','E','F','RASTRA','ADAMS','BDAMS','CDAMS','SUB']);
  const length = pick(['LONG','MEDIUM','SHORT','RASTRA']);
  const tone = pick(['DARK','BLONDE']);
  parameters.push(single(0.8,0.9),draw(10,25),single(2.5,2.8),single(1.2,1.4));
  if (person==='DIETLIND') {
    parameters.push(...ranges([[0.5,0.6],[-0.05,0.05],[0.1,0.2],[-0.1,0.2],[1.1,1.4],
      [-0.2,0.2],[-0.18,-0.12],[-0.25,-0.15],[-0.1,0.1],[-0.15,0.25],[-0.1,0.1],[-0.2,0.5]]));
    skip(1);
    parameters.push(single(0,1.2),single(1,1.1));
    skip(4);
  } else skip(5);
  parameters.push(single(-0.1,0.1));
  const clothing = [pick(['PANTS','SKIRT']),pick(['SHORT','KNEE','CALF','FULL']),pick(['SHORT','CALF','LONG'])];
  parameters.push(clothing[0]==='PANTS'?single(0.3,0.5):single(0,0.05),draw(0,2),...ranges([[-0.2,0.2],[-0.1,0.1],[-0.1,0.1],[-0.3,0.3]]));
  const a = single(0.4,0.5), b = single(0.2,0.3);
  const preference = draw(0,100)<=70?a:b;
  parameters.push(preference,single(0,10),pick([single(0,8),single(12,14)]));
  parameters.push(...ranges([[-0.5,0.3],[-0.4,0.4],[0.1,0.2],[-0.2,-0.1]]));
  return {...plan,parameters,style,length,tone,clothing,preference};
}

// The three TL-POSE traces share these calls before the next branch.
// Return the values in order until their geometric roles are established.
export function samplePosePrefix(random) {
  const values = [random.integer(0,100)];
  for (const [a,b] of [[0.8,1.4],[1,1.6],[0.1,0.4],[1.3,1.8],[1.4,1.7],
    [0.4,0.7],[1.3,1.8],[1.2,1.5],[0.7,1]]) {
    values.push(random.ranFloat(a,b,{aPrecision:'single',bPrecision:'single'}));
  }
  values.push(random.integer(0,17),random.integer(0,100));
  return values;
}
