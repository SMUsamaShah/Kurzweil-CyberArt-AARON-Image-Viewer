import {sampleObservedFigure} from '../src/aaron-figure.js';
import {beginObservedPlan} from '../src/aaron-plan.js';

const args = process.argv.slice(2).filter(arg=>arg!=='--joints');
if (!args.length || args.some(x=>!/^\d+$/.test(x) || Number(x)>0xffffffff))
  throw new Error('Usage: node engine/bin/inspect-plan.js [--joints] 1234 5678 456069');

for (const input of args) {
  const seed = Number(input);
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
  }
  result.scope = measured
    ? 'Checked against natural planning calls'
    : 'Candidate only. The subject sweep used a fixed three-draw offset.';
  console.log(JSON.stringify(result));
}
