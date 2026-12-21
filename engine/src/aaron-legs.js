import {bodyPoint,transformBodyPoint} from './aaron-body-transforms.js';

const f=Math.fround;
const square=x=>f(x*x);
const single=(axis,angle)=>({axis,angle:f(angle),double:false});
const bend=angle=>({axis:'X',angle,double:true});

// Observed TL-POSE branches. The intervening roll cutoff is unknown.
export function stance(parameters,roll) {
  if (![0,86,92].includes(roll)) throw new RangeError('Unmeasured stance roll');
  const [preference,stride,span]=parameters.slice(-7,-4);
  if (![preference,stride,span].every(Number.isFinite)) throw new TypeError('Invalid stance inputs');
  const reverse=roll===0;
  const tilt=single('Z',(reverse?-1:1)*(preference-0.5));
  const turns=reverse?[0.25,-0.85]:[0.85,-0.25];
  const angle=f(Math.atan2(stride,reverse?-span:span));
  const length=f(Math.sqrt(f(square(stride)+square(span))));
  const project=d=>[f(d*f(Math.cos(angle))),0,f(d*f(Math.sin(angle)))];
  const end=project(length), center=project(f(length*preference));
  const ankles=turns.map((turn,i)=>{
    const direction=Math.PI/2+f(turn);
    const far=reverse?i===1:i===0;
    const x=far?f(end[0]-center[0]):-center[0];
    const z=far?f(end[2]-center[2]):-center[2];
    return [x+f(2.4)*Math.cos(direction),f(3.7),z+f(2.4)*Math.sin(direction)];
  });
  return {end,center,tilt,turns,ankles};
}

export function legDistance(hip,ankle) {
  const [x,y,z]=hip.map((v,i)=>f(v-ankle[i])**2);
  return f(Math.sqrt(x+y+z));
}

// Both segments use the same measured nominal length, even for
// differently scaled knee landmarks. Preserve the single-precision sum
// before subtracting the squared length again in the hip calculation.
export function legBends(distance) {
  const length=f(17.3), u=square(length), v=square(distance);
  if (!(distance>0 && distance<=2*length)) throw new RangeError('Outside measured leg reach');
  const knee=f(Math.acos(f(f(2*u-v)/(2*u))))-Math.PI;
  const base=f(Math.acos(f(f(f(u+v)-u)/f(2*length*distance))));
  const z=-length*Math.sin(knee)-f(0.28)*Math.cos(knee);
  return [knee,base+Math.asin(z/distance)];
}

export function plannedLegs(model,height,parameters,roll) {
  const {tilt,turns,ankles}=stance(parameters,roll);
  const origin=bodyPoint([0,height,0],[false,true,false]);
  const stages=[[tilt]];
  for (const [i,side] of ['L','R'].entries()) {
    const hip=transformBodyPoint(bodyPoint(model[side+'HIP-P']),[tilt],origin);
    const [knee,upper]=legBends(legDistance(hip.values,ankles[i]));
    stages.push([bend(knee)],[bend(upper),single('Y',turns[i])]);
  }
  return stages;
}

// Measured LIFT-PELVIS argument on 5678. Round the operands first.
const reach=f(f(0.99)*f(34.6));

export function initialHeight(model,parameters,roll) {
  const {tilt,ankles}=stance(parameters,roll);
  const side=roll===0?0:1;
  const hip=bodyPoint(model['LR'[side]+'HIP-P']);
  const [x]=transformBodyPoint(hip,[tilt],bodyPoint([0,0,0])).values;
  const [ax,ay]=ankles[side];
  const radius=f(Math.sqrt(f(square(f(3.3))+square(model.MHIP[1]))));
  // The first root is single. Double ankle X promotes the second root.
  return f(Math.sqrt(f(square(radius)+square(x))))+
    Math.sqrt(square(reach)+(x-ax)**2)+ay;
}

export function plannedHeight(model,parameters,roll) {
  const start=initialHeight(model,parameters,roll);
  return settleHeight(model,start,parameters,roll).height;
}

export function settleHeight(model,start,parameters,roll,limit=reach) {
  const {tilt,ankles}=stance(parameters,roll);
  if (!Number.isFinite(start) || !Number.isFinite(limit)) throw new TypeError('Invalid height or reach');
  const rows=[];
  let height=start;
  function check(i) {
    const origin=bodyPoint([0,height,0],[false,true,false]);
    const hip=transformBodyPoint(bodyPoint(model['LR'[i]+'HIP-P']),[tilt],origin).values;
    const ankle=ankles[i], distance=legDistance(hip,ankle);
    rows.push({hip,ankle,distance});
    return distance;
  }
  for(let step=0;step<128;step++,height-=0.5) {
    if(check(1)>limit || check(0)>limit) continue;
    return {height,rows};
  }
  throw new RangeError('No observed stance within reach');
}
