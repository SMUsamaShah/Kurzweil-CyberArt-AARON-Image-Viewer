import {beginObservedPlan} from './aaron-plan.js';
import {sampleObservedFigure} from './aaron-figure.js';
import {modelLayout} from './aaron-model-layout.js';
import {unposedModel} from './aaron-model.js';
import {plannedHeight,plannedLegs} from './aaron-legs.js';
import {plannedUpperBody,transformBody} from './aaron-body-transforms.js';
import {aaronLeftHandPoints,aaronRightHandPoints} from './aaron-hand-points.js';
import {midClaspContact,selfCuddleContact,placeObservedHand} from './aaron-hand-placement.js';

// First figure in the measured portraits and WITH-PAINTING branch.
// Unsupported hand placements return null in the corresponding slot.
export function firstPortraitBody(seed) {
  const {figure,random}=beginObservedPlan(seed);
  if(!figure?.parameters) throw new RangeError('Unmeasured figure plan');
  const {prefix,arms}=sampleObservedFigure(random);
  const model=unposedModel(modelLayout,figure);
  const height=plannedHeight(model,figure.parameters,prefix[0]);
  const rotations=[...plannedLegs(model,height,figure.parameters,prefix[0]),
    ...plannedUpperBody(figure.parameters,prefix)];
  const stages=modelLayout.structure.map((s,i)=>({...s,steps:rotations[i]}));
  const body=transformBody(model,height,stages);
  const hands=arms.map((arm,i)=>{
    if(!['SELF-CUDDLE','MID-CLASP'].includes(arm.pose)) return null;
    const clasp=arm.pose==='MID-CLASP';
    const [x,y,z]=body[clasp?'BUTTON':i?'LSHDR-S':'RSHDR-S'];
    const touch=(clasp?midClaspContact:selfCuddleContact)({x,y,z},arm);
    const local=(i?aaronRightHandPoints:aaronLeftHandPoints)(arm.joints);
    return placeObservedHand(local,arm,touch);
  });
  return {model,height,rotations,body,hands};
}
