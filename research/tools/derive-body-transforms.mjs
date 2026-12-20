import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir,hash} from './planning-capture.mjs';
import {forms} from './geometry-forms.mjs';
import {beginObservedPlan,samplePosePrefix} from '../../engine/src/aaron-plan.js';
import {exactOrders,sharedFactor} from './exact-transforms.mjs';
import {transformBody,plannedUpperBody} from '../../engine/src/aaron-body-transforms.js';

const target=dir+'body-transforms.json';
const contacts=JSON.parse(readFileSync(dir+'contact-inputs.json'));
const hands=JSON.parse(readFileSync(dir+'hand-points.json'));
const xyz=p=>[p.x,p.y,p.z];
const digest=v=>hash(JSON.stringify(v));
const list=items=>[':LIST',items,':END'];

function parse(lines,seed) {
  for (const header of ['BEGIN body-transforms',...'BUILD-FIGURE PLACE-ARM TRANS ROT XROTATE YROTATE ZROTATE'
    .split(' ').map(n=>'INSTALL '+n),'READY']) assert.equal(lines.shift(),header);
  const hand=hands.find(r=>r.seed===seed);
  const [start,preview]=forms(lines.shift().match(/^START (.+)$/)[1]);
  assert.deepEqual(start,list(['TL-POSE',1]));
  const plan=JSON.parse(readFileSync(dir+'plan-choices.json')).runs.find(r=>r.seed===seed);
  assert.deepEqual(preview,plan.following);
  const names=new Map(), state={};
  function snapshot(tag) {
    const [,label,n,body]=lines.shift().match(/^STATE (\S+) (\d+) (.+)$/);
    assert.equal(label,tag);
    const [entries,...extra]=forms(body);
    assert(!extra.length);
    const rows=entries??[];
    assert.equal(rows.length,+n);
    assert.equal(new Set(rows.map(([k])=>k)).size,+n);
    for (const [key,p] of rows) {
      if (tag==='START') {
        assert(!names.has(p.id));
        names.set(p.id,key);
      }
      assert.equal(names.get(p.id),key);
      state[key]=p;
    }
    return rows.map(([k])=>k);
  }
  const initialLine=lines[0];
  snapshot('START');
  assert.equal(names.size,659);
  assert(!/\d[dD][+-]?\d/.test(initialLine),'Initial coordinates require typed doubles');
  const initial={...state},calls=[];
  for (let id=1;id<=10;id++) {
    if (id>1) snapshot('BEFORE');
    const line=lines.shift();
    const [,index,kind,body]=line.match(/^IN (\d+) 0 (TRANS|ZROTATE) (.*)$/);
    assert.equal(+index,id);
    assert.equal(kind,id===1?'ZROTATE':'TRANS');
    const [args,words]=forms(body);
    const [points,...params]=args[1];
    assert.deepEqual(args,list([points,...params]));
    assert.deepEqual(points,list(points[1]));
    const keys=points[1].map(p=>{
      const key=names.get(p.id);
      assert.deepEqual(p,state[key]);
      return key;
    });
    assert.equal(keys.length,new Set(keys).size);
    const steps=[];
    let origin;
    if (id===1) {
      assert.equal(params.length,1);
      steps.push({axis:'Z',angle:params[0],double:false});
    } else {
      const value=params.pop();
      assert.equal(params.pop(),'NORIG');
      origin=names.get(value.id);
      assert.deepEqual(value,state[origin]);
      const tokens=[...line.matchAll(/"([ABC])ROT" "([XYZ])" "\1" ([^\s)]+)/g)];
      assert.equal(tokens.length*4,params.length);
      for (const [i,[,label,axis,token]] of tokens.entries()) {
        assert.equal(label,'ABC'[i]);
        const angle=params[4*i+3];
        assert(Number.isFinite(angle));
        steps.push({axis,angle,double:/d/i.test(token)});
      }
    }
    const input={...state};
    if (id>1) assert.deepEqual(snapshot('AFTER').sort(),[...keys].sort());
    assert.equal(lines.shift(),'OUT '+id+' 0 '+kind+' ('+words.join(' ')+')');
    calls.push({keys,steps,origin,input,output:{...state}});
    if (id===2) calls[0].output=input;
  }
  assert.deepEqual(snapshot('STOP'),[]);
  assert.deepEqual(forms(lines.shift().match(/^STOP (.*)$/)[1]),seed===456069
    ? [list(['LSIDE','LO-CLASP',1]),[97,85,11]]
    : [hand.observations[0].args,hand.observations[0].before]);
  assert.deepEqual(lines,['COMPLETE 10 0 T T 0 NIL','END body-transforms']);
  return {initial,calls,state};
}

async function derive(seed) {
  const ids=['before','observer','after'].map(role=>(seed===456069?'trans-b71424-':'trans-78bc23-')+seed+'-'+role);
  const {lines,probeSourceHash,reportHash}=await capture(seed,ids,'body-transforms');
  const {initial,calls,state}=parse(lines,seed);
  const reference=contacts.runs.find(r=>r.seed===seed);
  for (const [key,a,b] of reference?.examples??[]) {
    assert.deepEqual(xyz(initial[key]),xyz(a));
    assert.deepEqual(xyz(state[key]),xyz(b));
  }
  const names=[...new Set(calls.flatMap(c=>c.keys))].sort();
  const groups=reference?.groups.filter(g=>g.complete)??[];
  const covered=new Set(groups.flatMap(g=>g.names));
  if (reference) assert.equal(covered.size,contacts.stableNames);
  for (const key of covered) assert(names.includes(key));
  const height=calls[0].output.TGRAV.y;
  const model=Object.fromEntries(names.map(k=>[k,xyz(initial[k])]));
  const stages=calls.map(({keys,steps,origin})=>({keys,steps,origin}));
  const {figure,random}=beginObservedPlan(seed);
  const prefix=samplePosePrefix(random);
  const factors=[0,1,2].map(j=>{
    const {count,first}=sharedFactor([1,4,7].map(i=>prefix[i+j]),
      [5,6,7].map(i=>stages[i].steps[j].angle));
    assert.equal(count,1);
    return first;
  });
  const upper=plannedUpperBody(figure.parameters,prefix);
  assert.deepEqual(upper,stages.slice(5).map(s=>s.steps));
  const checks=[];
  const result=transformBody(model,height,stages,(i,inputs,offset,outputs)=>{
    const {keys,steps,origin,input,output}=calls[i];
    if (i) assert.deepEqual(offset.values,xyz(input[origin]));
    keys.forEach((k,j)=>assert.deepEqual(inputs[j].values,xyz(input[k]),k+' input '+i));
    const expected=keys.map(k=>xyz(output[k]));
    const matches=exactOrders(inputs,expected,steps,offset);
    console.log(seed,i+1,keys.length,matches);
    assert.deepEqual(matches,[steps.map(({axis},j)=>axis==='Y'?-(j+1):j+1)]);
    keys.forEach((k,j)=>assert.deepEqual(outputs[j].values,expected[j],k+' output '+i));
    checks.push({matches,outputHash:digest(expected)});
  });
  for (const key of names) assert.deepEqual(result[key],xyz(state[key]),key+' final');
  return {seed,ids,probeSourceHash,reportHash,height,factors,stages,checks,groups:groups.length,
    covered:covered.size,model,finalHash:digest(names.map(k=>[k,xyz(state[k])]))};
}

const runs=await Promise.all([5678,1234,456069].map(derive));
const layout=stages=>stages.map(({keys,origin})=>({keys,origin}));
const structure=layout(runs[0].stages);
for (const run of runs) {
  assert.deepEqual(layout(run.stages),structure);
  run.rotations=run.stages.map(s=>s.steps);
  delete run.stages;
}
const evidence={structure,runs};
const json=JSON.stringify(evidence,null,2).replace(/\[\s*(-?[\d.e+-]+),\s*(-?[\d.e+-]+),\s*(-?[\d.e+-]+)\s*\]/g,'[$1,$2,$3]')+'\n';
if (process.argv.includes('--verify')) assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'),json);
else writeFileSync(target,json);
