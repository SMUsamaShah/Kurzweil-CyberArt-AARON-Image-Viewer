import {aaronLeftHandPoints,aaronRightHandPoints} from '../src/aaron-hand-points.js';
import {sampleObservedFigure} from '../src/aaron-figure.js';
import {beginObservedPlan} from '../src/aaron-plan.js';

const flags = ['--joints','--points'];
const args = process.argv.slice(2).filter(arg=>!flags.includes(arg));
if (!args.length || args.some(x=>!/^\d+$/.test(x) || Number(x)>0xffffffff))
  throw new Error('Usage: node engine/bin/inspect-plan.js [--joints] [--points] 1234 5678 456069');

for (const input of args) {
  const seed = Number(input);
  const points = process.argv.includes('--points');
  if (points && seed!==1234 && seed!==5678)
    throw new Error('Local left hand points have been checked only for seeds 1234 and 5678');
  const {subject,figure,random} = beginObservedPlan(seed);
  const result = {seed,subject};
  if (figure) {
    const {person,roomChoice,style,length,tone,clothing} = figure;
    result.firstFigure = {person,roomChoice,style,length,tone,clothing};
  }
  const measured = [1234,5678,456069].includes(seed);
  if (measured) {
    const {arms} = sampleObservedFigure(random);
    result.firstFigure.arms = arms.map(({side,pose,direction,shape,joints})=>
      ({side,pose,direction,shape,...(process.argv.includes('--joints') ? {joints} : {})}));
    if (points) {
      result.firstFigure.arms[0].localPoints = aaronLeftHandPoints(arms[0].joints);
      if (seed===1234) result.firstFigure.arms[1].localPoints = aaronRightHandPoints(arms[1].joints);
    }
  }
  result.scope = measured
    ? 'Checked against natural planning calls'
    : 'Candidate only. The subject sweep used a fixed three-draw offset.';
  console.log(JSON.stringify(result));
}
