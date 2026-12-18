import {handSpecs} from './aaron-hand.js';
import {samplePosePrefix} from './aaron-plan.js';

// Only the first TL-POSE in the three measured plans. The dispatch keys
// identify observed paths. The general reroll rule is still unknown.
// As with samplePosePrefix, this consumes the supplied random stream.
export function sampleObservedFigure(random,{onDraw,onPick}={}) {
  const rng = {
    integer(a,b) {
      const v = random.integer(a,b);
      onDraw?.(a,b,v);
      return v;
    },
    ranFloat(a,b,options) {
      const v = random.ranFloat(a,b,options);
      onDraw?.(Math.fround(a),Math.fround(b),v);
      return v;
    },
  };
  const single = (a,b)=>rng.ranFloat(a,b,{aPrecision:'single',bPrecision:'single'});
  const pick = items=>{
    const v = items[rng.integer(0,items.length-1)];
    onPick?.(items,v);
    return v;
  };
  const hand = (side,shape)=>handSpecs(shape,side,rng);
  const prefix = samplePosePrefix(rng);
  const [index,roll] = prefix.slice(-2);
  const arms = [];
  if (index===9 && roll===86) {
    for (const side of ['LSIDE','RSIDE']) {
      const direction = pick(['UP','DOWN']);
      if (direction!=='UP') throw new RangeError('Unmeasured SELF-CUDDLE direction');
      const before = [single(1,1.25),single(1,2),single(3,5),single(-2,-1)];
      const spec = hand(side,pick(['ACURL-HAND','CCURL-HAND','BCURL-HAND']));
      const after = [single(1.4,1.8),...(side==='LSIDE'
        ? [single(-1.5,-1.3),single(-0.6,-0.4)]
        : [single(1.3,1.5),single(0.4,0.6)])];
      arms.push({pose:'SELF-CUDDLE',direction,before,...spec,after});
    }
    return {prefix,arms};
  }
  if (index===7 && roll===17) {
    const reroll = rng.integer(0,17);
    if (reroll===1) {
      arms.push({pose:'MID-CLASP',before:[single(0.6,1)],...hand('LSIDE','BCURL-HAND'),
        after:[single(2,2.5),single(-1,-0.7)]});
      arms.push({pose:'HAND-ON-WAIST',before:[single(0.5,0.9)],
        ...hand('RSIDE',pick(['ACURL-HAND','BCURL-HAND','CCURL-HAND','CLENCH-HAND'])),after:[]});
      return {prefix,reroll,arms};
    }
  }
  if (index===6 && roll===18) {
    const reroll = rng.integer(0,17);
    if (reroll===2) {
      arms.push({pose:'LO-CLASP',before:[single(0.4,0.8)],...hand('LSIDE','BCURL-HAND'),
        after:[single(0.9,1.3),single(-1,-0.7)]});
      const before = [single(0.3,0.7)];
      const spec = hand('RSIDE',pick(['ACURL-HAND','BCURL-HAND','CCURL-HAND','FLAT-HAND','SPREAD-HAND']));
      // Only the index and type of this point are known.
      const pointTypes = ['ITRIPT','ITRIPT','ITRIPT'];
      const pointIndex = rng.integer(0,pointTypes.length-1);
      onPick?.(pointTypes,pointTypes[pointIndex]);
      arms.push({pose:'HAND-ON-HIP',before,...spec,pointIndex,after:[single(1.3,1.6),single(0.55,0.85)]});
      return {prefix,reroll,arms};
    }
  }
  throw new RangeError('Unmeasured TL-POSE branch');
}
