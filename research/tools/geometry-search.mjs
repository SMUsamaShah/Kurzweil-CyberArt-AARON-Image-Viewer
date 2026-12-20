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

// Search exact copies and axis-aligned translations on a fixed grid.
// Enumerate the grid independently of the observed differences.
export function findTranslations(points,target,{step=0.5,limit=10}={}) {
  if (!(step>0 && limit>=0 && Number.isFinite(step) && Number.isFinite(limit)) ||
      limit/step>10000 || !triple(target).every(Number.isFinite)) throw new RangeError('Invalid translation search');
  const hits=[];
  for (const [name,p] of points) {
    if (!triple(p).every(Number.isFinite)) continue;
    const changes=axes.filter(k=>p[k]!==target[k]);
    if (!changes.length) hits.push({name,axis:null,offset:0});
    if (changes.length!==1) continue;
    const [axis]=changes;
    for (let i=-Math.floor(limit/step);i<=Math.floor(limit/step);i++) {
      const offset=i*step;
      const precision=Object.keys(casts).filter(t=>casts[t](p[axis]+offset)===target[axis]);
      if (precision.length) hits.push({name,axis,offset,precision});
    }
  }
  return hits;
}

// Each seed point nominates its neighbours by preserved distance. Keep
// only complete neighbourhoods where *every* pair passes. This deliberately
// skips ambiguous overlaps rather than forcing points into one body part.
export function distanceGroups(before,after,tolerance=1e-5) {
  if (!Number.isFinite(tolerance) || tolerance<0) throw new RangeError('Invalid tolerance');
  const rows=[];
  for (const [name,p] of before) {
    const q=after.get(name);
    if (q && [...triple(p),...triple(q)].every(Number.isFinite) &&
        axes.some(k=>p[k]!==q[k])) rows.push({name,p,q});
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  const neighbours=rows.map((_,i)=>new Map([[i,0]]));
  for (let i=0;i<rows.length;i++) for (let j=0;j<i;j++) {
    const a=rows[i], b=rows[j];
    const delta=Math.abs(distance(a.p,b.p)-distance(a.q,b.q));
    if (delta<=tolerance) {
      neighbours[i].set(j,delta);
      neighbours[j].set(i,delta);
    }
  }
  const groups=new Map();
  for (const candidates of neighbours) {
    if (candidates.size<4) continue;
    const ids=[...candidates.keys()].sort((a,b)=>a-b);
    const key=ids.join(',');
    if (groups.has(key)) continue;
    let maxError=0;
    for (const i of ids) for (const j of ids) if (i<j)
      maxError=Math.max(maxError,neighbours[i].get(j)??Infinity);
    if (maxError>tolerance) continue;
    const names=ids.map(i=>rows[i].name).sort();
    groups.set(key,{names,pairs:ids.length*(ids.length-1)/2,maxError});
  }
  return [...groups.values()].sort((a,b)=>b.names.length-a.names.length);
}

// Construct a right-handed frame from three corresponding landmarks.
// Tests on points outside the frame can distinguish a reflection.
export function transferPoint(point,from,to) {
  const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  const sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const unit=a=>{
    const length=Math.hypot(...a);
    if (!(length>1e-9)) throw new RangeError('Degenerate landmarks');
    return a.map(x=>x/length);
  };
  function basis(landmarks) {
    if (landmarks.length!==3 || !landmarks.flatMap(triple).every(Number.isFinite))
      throw new TypeError('Expected three finite landmarks');
    const [a,b,c]=landmarks.map(triple);
    const x=unit(sub(b,a)), v=sub(c,a);
    const y=unit(sub(v,x.map(n=>n*dot(v,x))));
    const z=x.map((_,i)=>x[(i+1)%3]*y[(i+2)%3]-x[(i+2)%3]*y[(i+1)%3]);
    return [x,y,z];
  }
  if (!triple(point).every(Number.isFinite)) throw new TypeError('Invalid point');
  const local=sub(triple(point),triple(from[0]));
  const components=basis(from).map(axis=>dot(axis,local));
  const target=basis(to);
  return Object.fromEntries(axes.map((k,i)=>[k,to[0][k]+dot(components,target.map(axis=>axis[i]))]));
}

// Choose a well-spaced triangle using only the initial coordinates.
// Excluding the target prevents it being used to predict itself.
export function chooseLandmarks(before,names,target) {
  const candidates=names.filter(n=>n!==target).sort();
  const vector=(a,b)=>axes.map(k=>before.get(b)[k]-before.get(a)[k]);
  let pair, longest=0;
  for (let i=0;i<candidates.length;i++) for (let j=0;j<i;j++) {
    const length=Math.hypot(...vector(candidates[j],candidates[i]));
    if (length>longest) {
      longest=length;
      pair=[candidates[j],candidates[i]];
    }
  }
  if (!pair) return null;
  const v=vector(...pair);
  let third, height=1e-9;
  for (const name of candidates) {
    if (pair.includes(name)) continue;
    const w=vector(pair[0],name);
    const h=Math.hypot(...v.map((_,i)=>v[(i+1)%3]*w[(i+2)%3]-v[(i+2)%3]*w[(i+1)%3]))/longest;
    if (h>height) { height=h; third=name; }
  }
  return third?[...pair,third]:null;
}
