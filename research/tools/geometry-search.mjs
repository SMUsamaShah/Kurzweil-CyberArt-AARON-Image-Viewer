// Exact candidate search. All offsets refer to zero-based indices into
// supplied draws. A match describes the sample, not the original code.
const axes = ['x','y','z'];
const f = Math.fround;
const casts = {single:f,double:Number};
const triple = p=>axes.map(k=>p[k]);

export function findOffsets(points, target, draws) {
  if (![...triple(target),...draws].every(Number.isFinite)) throw new TypeError('Invalid target or draw');
  const matches = [];
  for (const [name,p] of points) {
    if (!triple(p).every(Number.isFinite)) continue;
    const offsets = {};
    for (const k of axes) {
      offsets[k] = [];
      for (const [index,v] of draws.entries()) for (const sign of [1,-1]) {
        const sum = p[k] + sign*v;
        const precision = Object.keys(casts).filter(t=>Object.is(casts[t](sum),target[k]));
        if (precision.length) offsets[k].push({index,sign,precision});
      }
      if (!offsets[k].length) break;
    }
    if (offsets.z?.length) matches.push({name,offsets});
  }
  return matches;
}

// Enumerate signed assignments of the ordered draws to distinct axes.
// Right-handed cyclic coordinates let all three rotations use one formula.
function* rotations(draws, available=[0,1,2], path=[]) {
  if (path.length===draws.length) { yield path; return; }
  for (const axis of available) for (const sign of [1,-1]) {
    const angle = sign*draws[path.length];
    const step = {axis,sign,c:f(Math.cos(angle)),s:f(Math.sin(angle))};
    yield* rotations(draws,available.filter(i=>i!==axis),[...path,step]);
  }
}

function transform(input,anchor,steps) {
  const p = input.map((v,i)=>f(v-anchor[i]));
  for (const {axis,c,s} of steps) {
    const i=(axis+1)%3, j=(axis+2)%3;
    const a=p[i], b=p[j];
    p[i]=f(f(a*c)-f(b*s));
    p[j]=f(f(a*s)+f(b*c));
  }
  return p;
}

export function findPlacement(rows,contact,draws) {
  if (!rows.length || ![1,2,3].includes(draws.length) ||
      ![...triple(contact),...draws].every(Number.isFinite)) throw new TypeError('Invalid placement inputs');
  const points = rows.map(([name,,built,placed])=>({name,input:triple(built),output:triple(placed)}));
  if (points.some(p=>![...p.input,...p.output].every(Number.isFinite))) throw new TypeError('Invalid point');
  const origin = triple(contact);
  const anchors = points.filter(p=>p.output.every((v,i)=>v===origin[i]));
  const matches = [];
  for (const anchor of anchors) for (const steps of rotations(draws)) {
    const precision=axes.map(()=>Object.keys(casts));
    for (const {input,output} of points) {
      const rotated=transform(input,anchor.input,steps);
      for (let i=0;i<3;i++) {
        const sum=rotated[i]+origin[i];
        precision[i]=precision[i].filter(t=>Object.is(casts[t](sum),output[i]));
      }
      if (precision.some(v=>!v.length)) break;
    }
    if (precision.every(v=>v.length)) matches.push({
      anchor:anchor.name, rotations:steps.map(({axis,sign})=>(sign===1?'+':'-')+axes[axis]), precision,
    });
  }
  return matches;
}
