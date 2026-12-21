const f=Math.fround;
// Mask bits round inputs, differences, squares, partial sum and total.
// The second component selects the axis added last.
export function distanceFits(rows) {
  const fits=[];
  for(let mask=0;mask<32;mask++)for(let last=0;last<3;last++){
    const cast=(bit,v)=>mask&(1<<bit)?f(v):v;
    if(rows.every(({hip,ankle,distance})=>{
      const v=hip.map((x,i)=>cast(2,cast(1,cast(0,x)-cast(0,ankle[i]))**2));
      const sum=cast(4,cast(3,v[(last+1)%3]+v[(last+2)%3])+v[last]);
      return f(Math.sqrt(sum))===distance;
    })) fits.push([mask,last]);
  }
  return fits;
}

// Explore nominal lengths on a tenth-unit grid and alternative orders
// for the cosine-law numerator. Keep every exact solution.
export function bendFits(rows) {
  const fits=[];
  for(let n=150;n<=200;n++) for(const mode of ['cancel','add-first','subtract-first']) {
    const t=f(n/10), u=f(t*t);
    if(rows.every(({distance:d,knee,upper})=>{
      const v=f(d*d);
      const a=f(Math.acos(f(f(2*u-v)/(2*u))))-Math.PI;
      if(a!==knee) return false;
      const numerator=mode==='cancel'?v:mode==='add-first'?f(f(u+v)-u):f(u+f(v-u));
      const b=f(Math.acos(f(numerator/f(2*t*d))));
      return b+Math.asin((-t*Math.sin(a)-f(0.28)*Math.cos(a))/d)===upper;
    })) fits.push({length:n/10,mode});
  }
  return fits;
}

export function reachInterval(observations) {
  // The final pair repeats the accepted left and right distances.
  const accepted=observations.flatMap(o=>o.rows.slice(-2));
  const rejected=observations.flatMap(o=>o.rows.slice(0,-4));
  return [Math.max(...accepted.map(r=>r.distance)),Math.min(...rejected.map(r=>r.distance))];
}

// Test signs and rounding choices for the two roots suggested by the
// LIFT-PELVIS constants. Treat the measured lift arguments as inputs.
export function heightFits(rows) {
  if (!rows.length) throw new RangeError('Expected height observations');
  const fits=[];
  for(const hipSign of [-1,1]) for(const legSign of [-1,1]) {
    for(const hipRoot of [Number,f]) for(const reachSquare of [Number,f]) {
      for(const sum of [Number,f]) {
        if(rows.every(({radius,reach,x,ax,ay,start})=>{
          const hip=hipRoot(Math.sqrt(f(f(radius*radius)+hipSign*f(x*x))));
          const leg=Math.sqrt(reachSquare(reach*reach)+legSign*(x-ax)**2);
          return sum(hip+ay)+leg===start;
        })) fits.push({hipSign,legSign,singleHip:hipRoot===f,
          singleReachSquare:reachSquare===f,singleSubtotal:sum===f});
      }
    }
  }
  return fits;
}
