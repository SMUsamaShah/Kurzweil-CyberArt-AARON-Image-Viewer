import {transformBodyPoint} from '../../engine/src/aaron-body-transforms.js';

function* orders(indices) {
  if (!indices.length) yield [];
  for (const i of indices) {
    for (const rest of orders(indices.filter(j=>j!==i))) {
      for (const sign of [1,-1]) yield [sign*i,...rest];
    }
  }
}

export function signedSteps(steps,order) {
  return order.map(index=>{
    const step=steps[Math.abs(index)-1];
    return {...step,angle:step.angle*Math.sign(index)};
  });
}

// Use signed one-based positions to retain the link to each original
// axis/angle argument. Keep ties. No error tolerance or fitted matrices.
export function exactOrders(inputs,outputs,steps,origin) {
  if (!inputs.length || inputs.length!==outputs.length || steps.length<1 || steps.length>3)
    throw new RangeError('Expected paired points and one to three rotations');
  const matches=[];
  for (const order of orders(steps.map((_,i)=>i+1))) {
    const rotations=signedSteps(steps,order);
    if (inputs.every((p,i)=>{
      const result=transformBodyPoint(p,rotations,origin);
      return result.values.every((v,j)=>Object.is(v,outputs[i][j]));
    })) matches.push(order);
  }
  return matches;
}

// For positive single draws and same-sign nonzero results, rounded products
// are monotone in the magnitude of the factor. Intersect the preimages by
// finding the first float reaching every target, then the first overshoot.
export function sharedFactor(draws,angles) {
  const sign=Math.sign(angles[0]);
  const single=x=>Number.isFinite(x) && Math.fround(x)===x;
  if (!draws.length || draws.length!==angles.length ||
      !draws.every(x=>single(x) && x>0) || !angles.every(x=>single(x) && sign*x>0))
    throw new RangeError('Expected positive single draws and same-sign nonzero single angles');
  const bits=new Uint32Array(1), floats=new Float32Array(bits.buffer);
  function magnitude(index) {
    bits[0]=index;
    return floats[0];
  }
  function boundary(overshoot) {
    let lo=0, hi=0x7f800000;
    while (lo<hi) {
      const mid=Math.floor((lo+hi)/2), x=magnitude(mid);
      const reached=overshoot
        ? draws.some((v,i)=>Math.fround(v*x)>sign*angles[i])
        : draws.every((v,i)=>Math.fround(v*x)>=sign*angles[i]);
      if (reached) hi=mid;
      else lo=mid+1;
    }
    return lo;
  }
  const start=boundary(false), end=boundary(true);
  if (end<=start) return {count:0};
  return {count:end-start,first:sign*magnitude(start),last:sign*magnitude(end-1)};
}
