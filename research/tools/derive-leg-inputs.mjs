import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir} from './planning-capture.mjs';
import {forms} from './geometry-forms.mjs';
import {beginObservedPlan,samplePosePrefix} from '../../engine/src/aaron-plan.js';
import {stance,legDistance,plannedLegs} from '../../engine/src/aaron-legs.js';
import {bodyPoint,transformBodyPoint} from '../../engine/src/aaron-body-transforms.js';
import {bendFits,distanceFits} from './leg-search.mjs';

const {runs}=JSON.parse(readFileSync(dir+'body-transforms.json'));
const target=dir+'leg-inputs.json';
const xyz=p=>[p.x,p.y,p.z];

function parse(lines,seed) {
  assert.equal(lines.shift(),'BEGIN leg-inputs');
  const installed=new Set();
  while(lines[0].startsWith('INSTALL ')) installed.add(lines.shift().slice(8));
  assert.equal(lines.shift(),'READY');
  assert.equal(lines.shift(),'START (:LIST ("TL-POSE" 1) :END) '+(seed===1234?'(50 15 36)':'(33 97 13)'));
  const calls=[],stack=[];
  while(/^(IN|OUT) /.test(lines[0])) {
    const [,tag,id,depth,name,body]=lines.shift().match(/^(IN|OUT) (\d+) (\d+) (\S+) (.+)$/);
    const [list,preview,...extra]=forms(body);
    assert(installed.has(name) && !extra.length);
    assert.deepEqual(list,[':LIST',list[1],':END']);
    if(tag==='IN') {
      assert.equal(+depth,stack.length);
      assert.equal(+id,calls.length+1);
      const call={id:+id,name,args:list[1],preview,parent:stack.at(-1)?.id};
      calls.push(call);
      stack.push(call);
    } else {
      const call=stack.pop();
      assert.equal(+depth,stack.length);
      assert.equal(call.id,+id);
      assert.equal(call.name,name);
      call.result=list[1];
      if(['DIST3','XYZDIST','MAKE-TRIPT','ATTACH-LEG'].includes(name)) assert.deepEqual(preview,call.preview);
    }
  }
  assert.equal(stack.length,0);
  assert.equal(lines.shift(),seed===1234?'STOP (:LIST ("LSIDE" "SELF-CUDDLE" 1) :END) (28 57 9)':
    'STOP (:LIST ("LSIDE" "LO-CLASP" 1) :END) (97 85 11)');
  const methods=[];
  while(lines[0].startsWith('FN ')) {
    const [,name,count]=lines.shift().split(' ');
    const constants=[];
    for(let i=0;i<Number(count);i++) {
      const [,index,value]=lines.shift().match(/^CONST (\d+) (.+)$/);
      assert.equal(+index,i);
      constants.push(value);
    }
    if(name==='ATTACH-LEG' && constants.length===33) methods.push(constants);
  }
  assert.deepEqual(lines,['COMPLETE '+calls.length+' 0 T T 0 NIL','END leg-inputs']);
  assert.equal(methods.length,2);
  for(const method of methods) assert.deepEqual([10,11,14,24].map(i=>method[i]),
    ['"THIGH-LEN"','"CALF-LEN"','"ACOS"','"ASIN"']);
  return calls;
}

async function derive(seed) {
  const ids=['before','observer','after'].map(role=>'legs-d125-'+seed+'-'+role);
  if(seed===456069) ids[0]='trans-b71424-456069-after';
  const {lines,probeSourceHash,reportHash}=await capture(seed,ids,'leg-inputs');
  const calls=parse(lines,seed);
  const named=name=>calls.filter(c=>c.name===name);
  const run=runs.find(r=>r.seed===seed);
  const {figure,random}=beginObservedPlan(seed);
  const [roll]=samplePosePrefix(random);
  const {end,center,ankles,tilt}=stance(figure.parameters,roll);
  const points=named('MAKE-TRIPT').filter(c=>!c.parent);
  assert.deepEqual(points.map(c=>c.args),[[0,0,0],end,center,...ankles.map(([x,,z])=>[x,0,z]),...ankles]);
  for(const c of points) assert.deepEqual(xyz(c.result[0]),c.args);
  assert.deepEqual(plannedLegs(run.model,run.height,figure.parameters,roll),run.rotations.slice(0,5));
  const legs=named('ATTACH-LEG');
  assert.deepEqual(legs.map(c=>c.args),[['LSIDE',1],['RSIDE',1]]);
  for(const [i,c] of legs.entries()) {
    const steps=named('TRANS').filter(t=>t.parent===c.id);
    assert.equal(steps.length,2);
    for(const [j,t] of steps.entries()) {
      const args=t.args.slice(1,-2);
      const expected=run.rotations[1+2*i+j].flatMap(({axis,angle},k)=>['AB'[k]+'ROT',axis,'AB'[k],angle]);
      assert.deepEqual(args,expected);
    }
  }
  const dist=named('DIST3');
  assert.equal(named('XYZDIST').length,dist.length);
  const rows=dist.map(({id,args,result},j)=>{
    const nested=calls[id];
    assert.equal(nested.name,'XYZDIST');
    assert.equal(nested.parent,id);
    assert.deepEqual(nested.args,args.flatMap(xyz));
    assert.deepEqual(nested.result,result);
    const [hip,ankle]=args.map(xyz);
    const side=j===dist.length-2 || j===dist.length-3?0:1;
    assert.deepEqual(args[1],points[5+side].result[0]);
    const height=run.height+Math.max(0,dist.length-4-j)*0.5;
    const origin=bodyPoint([0,height,0],[false,true,false]);
    assert.deepEqual(hip,transformBodyPoint(bodyPoint(run.model['LR'[side]+'HIP-P']),[tilt],origin).values);
    assert.deepEqual(result,[legDistance(hip,ankle)]);
    return {hip,ankle,distance:result[0]};
  });
  return {seed,ids,probeSourceHash,reportHash,events:calls.length,end,center,rows};
}

const observations=await Promise.all([456069,1234].map(derive));
const distances=distanceFits(observations.flatMap(r=>r.rows));
const bends=bendFits(observations.flatMap(({seed,rows})=>{
  const {rotations}=runs.find(r=>r.seed===seed);
  return rows.slice(-2).map(({distance},i)=>({distance,knee:rotations[1+2*i][0].angle,
    upper:rotations[2+2*i][0].angle}));
}));
assert.deepEqual(bends,[{length:17.3,mode:'add-first'}]);
assert(distances.length);
const evidence={observations,distances,bends};
if(process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(target)),evidence);
else writeFileSync(target,JSON.stringify(evidence,null,2)+'\n');
console.log({bends,distanceFits:distances.length,events:observations.map(o=>o.events)});
