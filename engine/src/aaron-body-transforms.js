// Coordinate triples and angles are supplied in the observed Lisp precision.
// Carry precision separately: a double zero still promotes later arithmetic.
const f = Math.fround;
const axes = ['X','Y','Z'];

export function bodyPoint(values, doubles = [false,false,false]) {
  if (values.length !== 3 || doubles.length !== 3 ||
      !values.every(Number.isFinite) || !doubles.every(v=>typeof v==='boolean'))
    throw new TypeError('Invalid body point');
  return {values:values.map((x,i)=>doubles[i]?x:f(x)), doubles:[...doubles]};
}

export function translateBodyPoint(p, offset, sign = 1) {
  return bodyPoint(p.values.map((x,i)=>x+sign*offset.values[i]),
    p.doubles.map((d,i)=>d || offset.doubles[i]));
}

// For the observed double leg angles, evaluate the series with 128
// fractional bits before rounding to binary64. Math.cos can differ by
// one unit in the last place. No range reduction outside this interval.
function legTrig(angle) {
  if (Math.abs(angle)>1) throw new RangeError('Unmeasured double angle');
  if (Math.abs(angle)<2**-30) return [1,angle];
  const scale=1n<<128n;
  const x=BigInt(angle*Number(scale));
  let cosine=scale, sine=x, c=scale, s=x;
  for (let n=2n; n<=36n; n+=2n) {
    c=-c*x*x/(scale*scale*n*(n-1n));
    s=-s*x*x/(scale*scale*n*(n+1n));
    cosine+=c;
    sine+=s;
  }
  return [Number(cosine)/Number(scale),Number(sine)/Number(scale)];
}

// Signed right-handed rotations. Each product is rounded at the precision
// of its own operands before the two products are combined.
export function transformBodyPoint(p, rotations, origin) {
  const {values:v, doubles:d} = bodyPoint(p.values,p.doubles);
  for (const {axis,angle,double=false} of rotations) {
    const i=axes.indexOf(axis);
    if (i<0 || !Number.isFinite(angle)) throw new TypeError('Invalid rotation');
    const j=(i+1)%3, k=(i+2)%3;
    const cast=double?Number:f;
    const [c,s]=double ? legTrig(angle) : [f(Math.cos(f(angle))),f(Math.sin(f(angle)))];
    const a=v[j], b=v[k], left=d[j]?Number:cast, right=d[k]?Number:cast;
    d[j]=d[k]=d[j] || d[k] || double;
    const sum=d[j]?Number:f;
    v[j]=sum(left(a*c)-right(b*s));
    v[k]=sum(left(a*s)+right(b*c));
  }
  return translateBodyPoint({values:v,doubles:d},origin);
}

// Foot offsets are relative to the ball first, then to the ankle.
// The separate ankle reference also subtracts the positioned hip.
export function prepareFoot(points,side) {
  if (!['L','R'].includes(side)) throw new RangeError('Unknown foot side');
  const ankle=points[side+'ANKLE-C'], ball=points[side+'FBALL-F'];
  const result={};
  for (const suffix of ['FBALL-T','ATOE','ATARS','BTOE','BTARS','CTOE','CTARS','DTOE','DTARS','ETOE','ETARS']) {
    const key=side+suffix;
    result[key]=translateBodyPoint(translateBodyPoint(points[key],ball),ankle);
  }
  for (const suffix of ['FBALL-F','HEEL','IACH']) {
    const key=side+suffix;
    result[key]=translateBodyPoint(points[key],ankle);
  }
  result[side+'ANKLE-F']=translateBodyPoint(ankle,points[side+'HIP-P'],-1);
  return result;
}

// First TL-POSE figure through the first PLACE-ARM entry. The trace supplies
// the unposed model, height and call arguments. No positioned points needed.
export function transformBody(initial, height, stages, inspect) {
  if (stages.length !== 10) throw new RangeError('Expected ten body stages');
  const points = Object.fromEntries(Object.entries(initial).map(([key,v])=>[key,bodyPoint(v)]));
  for (const [i,{keys,steps,origin}] of stages.entries()) {
    if (i===1 || i===3) Object.assign(points,prepareFoot(points,i===1?'L':'R'));
    const offset = i===0 ? bodyPoint([0,height,0],[false,true,false]) : points[origin];
    const rotations = steps.map(step=>step.axis==='Y' ? {...step,angle:-step.angle} : step);
    const inputs = keys.map(key=>points[key]);
    const outputs = inputs.map(p=>transformBodyPoint(p,rotations,offset));
    inspect?.(i,inputs,offset,outputs);
    keys.forEach((key,j)=>{ points[key]=outputs[j]; });
  }
  return Object.fromEntries(Object.entries(points).map(([key,p])=>[key,p.values]));
}

// Three supplied pose factors in Z,X,Y order, repeated for waist, upper
// torso and shoulders with separate draws from samplePosePrefix.
export function torsoRotations(prefix,factors) {
  if (factors.length!==3 || !factors.every(Number.isFinite) ||
      prefix.length<10 || !prefix.slice(1,10).every(Number.isFinite))
    throw new TypeError('Expected three factors and nine pose draws');
  return [1,4,7].map(start=>['Z','X','Y'].map((axis,i)=>({
    axis,angle:f(f(factors[i])*f(prefix[start+i])),double:false,
  })));
}

// The tail is aligned from the end because DIETLIND adds planning draws.
export function plannedUpperBody(parameters,prefix) {
  if (![64,78].includes(parameters.length) || !parameters.every(Number.isFinite))
    throw new RangeError('Expected measured figure parameters');
  const factors=[f(parameters.at(-3)/2),f(parameters.at(-4)/2),parameters.at(-11)];
  const y={axis:'Y',angle:parameters.at(-9),double:false};
  const head=[{...y},{axis:'Z',angle:parameters.at(-8),double:false},
    {axis:'X',angle:parameters.at(-10),double:false}];
  return [...torsoRotations(prefix,factors),[y],head];
}
