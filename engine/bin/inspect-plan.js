import {beginObservedPlan} from '../src/aaron-plan.js';

const args = process.argv.slice(2);
if (!args.length || args.some(x=>!/^\d+$/.test(x) || Number(x)>0xffffffff))
  throw new Error('Usage: node engine/bin/inspect-plan.js 1234 5678 456069');

for (const input of args) {
  const seed = Number(input);
  const {subject,figure} = beginObservedPlan(seed);
  const result = {seed,subject};
  if (figure) {
    const {person,roomChoice,style,length,tone,clothing} = figure;
    result.firstFigure = {person,roomChoice,style,length,tone,clothing};
  }
  result.scope = [1234,5678,456069].includes(seed)
    ? 'Checked against natural planning calls'
    : 'Candidate only. The subject sweep used a fixed three-draw offset.';
  console.log(JSON.stringify(result));
}
