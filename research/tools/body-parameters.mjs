import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {beginObservedPlan} from '../../engine/src/aaron-plan.js';
const f=Math.fround;

// Search end-relative slots since planning schedules vary in length.
export function inferSlot(parameters,targets) {
  if (!parameters.length || parameters.length!==targets.length) throw new RangeError("Expected paired targets");
  const matches=[];
  for(let back=1;back<=Math.min(...parameters.map(p=>p.length));back++) {
    for(const scale of [1,-1,0.5,-0.5,2,-2]) {
      if(parameters.every((p,i)=>Object.is(f(p.at(-back)*scale),targets[i])))
        matches.push({back,scale});
    }
  }
  return matches;
}

// Limit template multipliers to a grid of thousandths and try both
// sequential rounding orders as well as rounding the scale first.
export function inferScales(parameters,models) {
  if(parameters.length<2 || parameters.length!==models.length) throw new RangeError('Expected paired models');
  const features=[];
  for(let i=0;i<50;i++) {
    if (!parameters.every(p=>p[i]>0) || parameters[0][i]===parameters[1][i]) continue;
    features.push([i]);
    for(let j=0;j<=i;j++) if(parameters.every(p=>p[j]>0) && parameters[0][j]!==parameters[1][j]) features.push([j,i]);
  }
  const rules=[];
  for(const key of Object.keys(models[0])) for(let axis=0;axis<3;axis++) {
    const targets=models.map(m=>m[key][axis]);
    if(targets.every(v=>v===targets[0])) continue;
    const matches=[];
    for(const indices of features) {
      const [i,j]=indices;
      const ratio=p=>p[i]*(j===undefined?1:p[j]);
      const base=f(Math.round(targets[0]/ratio(parameters[0])*1000)/1000);
      if(Math.abs(base)>100 || Math.abs(base*ratio(parameters[1])-targets[1])>1e-5) continue;
      const options=[[i,false]];
      if(j!==undefined) {
        if(i!==j) options.push([j,false]);
        options.push([i,true]);
      }
      for(const [first,combine] of options) {
        const rule={key,axis,base,indices:first===i?indices:[j,i],combine};
        if(parameters.every((p,n)=>predictScale(rule,p)===targets[n])) matches.push(rule);
      }
    }
    if(matches.length) rules.push({key,axis,matches});
  }
  return rules;
}

export function predictScale({base,indices:[i,j],combine},p) {
  if(j===undefined) return f(base*p[i]);
  return combine?f(base*f(p[i]*p[j])):f(f(base*p[i])*p[j]);
}

export function investigate(runs) {
  const [first,second,third]=[5678,1234,456069].map(seed=>runs.find(r=>r.seed===seed));
  const params=r=>beginObservedPlan(r.seed).figure.parameters;
  const training=[first,second], p=training.map(params), holdout=params(third);
  const targets=r=>[...r.factors,...r.rotations.slice(8).flat().map(s=>s.angle)];
  const slots=targets(first).map((_,i)=>{
    const matches=inferSlot(p,training.map(r=>targets(r)[i]));
    return matches.map(({back,scale})=>({back,scale,
      transferred:f(holdout.at(-back)*scale)===targets(third)[i]}));
  });
  const rules=inferScales(p,training.map(r=>r.model));
  const varying=Object.keys(first.model).reduce((n,key)=>n+
    first.model[key].filter((v,i)=>v!==second.model[key][i]).length,0);
  const transferred=rules.filter(({key,axis,matches})=>
    matches.some(m=>predictScale(m,holdout)===third.model[key][axis])).length;
  const lower=first.rotations.slice(0,5).flat().map((_,i)=>
    inferSlot(p,training.map(r=>r.rotations.flat()[i].angle)));
  return {slots,lower,height:inferSlot(p,training.map(r=>r.height)),
    varying,matched:rules.length,unique:rules.filter(r=>r.matches.length===1).length,
    transferred,rules};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {runs}=JSON.parse(readFileSync(new URL('../introspection/evidence/body-transforms.json',import.meta.url)));
  const {rules,...summary}=investigate(runs);
  console.log(JSON.stringify(process.argv.includes('--rules')?{...summary,rules}:summary,null,2));
}
