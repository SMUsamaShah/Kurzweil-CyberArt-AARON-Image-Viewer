import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir,hash} from './planning-capture.mjs';
import {forms} from './geometry-forms.mjs';
import {chooseLandmarks,distanceGroups,findTranslations,findOffsets,transferPoint} from './geometry-search.mjs';
import {beginObservedPlan} from '../../engine/src/aaron-plan.js';
import {sampleObservedFigure} from '../../engine/src/aaron-figure.js';

const path=dir+'contact-inputs.json';
const hands=JSON.parse(readFileSync(dir+'hand-points.json'));
const installed='BUILD-FIGURE BUILD-HAND PLACE-ARM RAN MAKE-TRIPT MAKE-ITRIPT MIDPT MID-PT DIST3 BETWEEN NEAR-PT SHIFT-WRT SHIFT-TO XYZDIST'.split(' ');
const xyz=p=>[p.x,p.y,p.z];
const list=items=>[':LIST',items,':END'];
const tolerance=1e-5;

function parse(lines,pose) {
  assert.equal(lines.shift(),'BEGIN contact-inputs');
  for (const name of installed) assert.equal(lines.shift(),'INSTALL '+name);
  assert.equal(lines.shift(),'READY');
  assert.equal(lines.pop(),'END contact-inputs');
  const complete=lines.pop();
  const calls=[], stack=[], states=new Map(), methods=new Map();
  let constants;
  while (lines.length) {
    const line=lines.shift();
    if (line.startsWith('BUTTON ')) {
      const [,tag,body]=line.match(/^BUTTON (\S+) "COMMON-GRAPHICS" (.*)$/);
      const [,key,count,data]=lines.shift().match(/^STATE (\S+) (\d+) (.*)$/);
      assert.equal(key,tag);
      const [entries,joints,state,...extra]=forms(data);
      assert.equal(extra.length,0);
      assert.equal(joints.length,20);
      const points=new Map(entries);
      assert.equal(points.size,+count);
      assert.equal(entries.length,+count);
      assert.deepEqual(forms(body),[points.get('BUTTON')]);
      assert(!states.has(tag));
      states.set(tag,{points,state});
    } else if (line.startsWith('METHOD ')) {
      assert(!stack.length);
      const [spec]=forms(line.slice(7));
      const side=spec[1][0];
      assert.deepEqual(spec,list([side,pose]));
      assert(!methods.has(side));
      constants=[];
      methods.set(side,constants);
    } else if (line.startsWith('CONST ')) {
      const [,index,value]=line.match(/^CONST (\d+) (.+)$/);
      assert.equal(+index,constants.length);
      constants.push(value);
    } else {
      assert(!constants);
      const [,dir,id,depth,name,body]=line.match(/^(IN|OUT) (\d+) (\d+) (\S+) (.*)$/);
      const parts=forms(body), state=parts.pop();
      assert(state.length===3 && state.every(Number.isSafeInteger));
      if (dir==='IN') {
        assert.equal(+id,calls.length+1);
        assert.equal(+depth,stack.length);
        assert.equal(parts.length,1);
        const call={id:+id,name,args:parts[0],before:state,parent:stack.at(-1)?.id};
        calls.push(call);
        stack.push(call);
      } else {
        const call=stack.pop();
        assert.equal(+depth,stack.length);
        assert.equal(+id,call.id);
        assert.equal(name,call.name);
        assert.equal(parts.length,2);
        assert.deepEqual(parts[1],call.args);
        call.result=parts[0];
        call.after=state;
      }
    }
  }
  assert.equal(complete,'COMPLETE '+calls.length+' 0 T T 0 NIL T');
  assert(!stack.length);
  assert.deepEqual([...states.keys()],['BUILD-FIGURE-IN','PLACE-ARM-IN','BUILD-HAND-IN','PLACE-ARM-OUT']);
  assert.deepEqual([...methods.keys()].sort(),['LSIDE','RSIDE']);
  return {states,calls,constants:methods.get('LSIDE'),right:methods.get('RSIDE')};
}

function checkLandmarks(before,after,groups,target,keys) {
  const group=groups.find(g=>[target,...keys].every(name=>g.names.includes(name)));
  assert(group,'No common distance group for '+target);
  const predicted=transferPoint(before.get(target),keys.map(k=>before.get(k)),keys.map(k=>after.get(k)));
  const error=Math.hypot(...xyz(predicted).map((n,i)=>n-xyz(after.get(target))[i]));
  assert(error<tolerance);
  return {target,keys,error};
}

async function derive(seed) {
  // The no-probe run immediately preceding the second 5678 observer
  // was also the closing control for the narrower exploratory probe.
  const ids=['before','observer','after'].map(role=>seed===5678 && role==='before'
    ? 'contact-d7aa22-5678-after' : 'inputs-4e21cb-'+seed+'-'+role);
  const {lines,probeSourceHash,reportHash}=await capture(seed,ids,'contact-inputs');
  const hand=hands.find(row=>row.seed===seed);
  const arm=sampleObservedFigure(beginObservedPlan(seed).random).arms[0];
  const {states,calls,constants,right}=parse(lines,arm.pose);
  const before=states.get('BUILD-FIGURE-IN').points;
  const after=states.get('PLACE-ARM-IN').points;
  const inputs=states.get('BUILD-HAND-IN').points;
  const touch=inputs.get('LTOUCHPT');
  assert.deepEqual(xyz(touch),xyz(hand.touch));
  assert.deepEqual(xyz(after.get('RSHDR-S')),xyz(hand.shoulder));
  assert.deepEqual(after.get('BUTTON'),inputs.get('BUTTON'));
  assert.deepEqual(states.get('PLACE-ARM-OUT').points.get('LTOUCHPT'),touch);
  for (const previous of hand.observations.filter(c=>['PLACE-ARM','BUILD-HAND'].includes(c.name))) {
    const call=calls.find(c=>c.name===previous.name);
    assert.deepEqual(call.args,previous.args);
    assert.deepEqual(call.result,previous.values);
    assert.deepEqual(call.before,previous.before);
    assert.deepEqual(call.after,previous.after);
    assert.deepEqual(call.before,states.get(call.name+'-IN').state);
  }
  assert.equal(calls[0].name,'PLACE-ARM');
  assert.deepEqual(states.get('PLACE-ARM-OUT').state,calls[0].after);
  const translations=findTranslations(after,touch);
  const offsets=findOffsets(after,touch,arm.before);
  assert.deepEqual(offsets,hand.offsets);
  const constructor=calls.find(c=>c.name==='MAKE-TRIPT');
  assert.deepEqual(constructor.args,list(xyz(touch)));
  assert.deepEqual(constructor.result,list([touch]));
  assert.deepEqual(constructor.before,constructor.after);
  for (const [i,call] of calls.entries()) if (i) {
    assert.equal(call.parent,1);
    assert.deepEqual(call.before,i===1?calls[0].before:calls[i-1].after);
  }
  const references=[...constants,...right].filter(v=>/^"(?:[LR]MJ[23]-[ABC]|[LR]SHDR-S|BUTTON)"$/.test(v)).map(v=>JSON.parse(v));
  if (seed===1234) {
    assert.deepEqual(references,['RSHDR-S','LMJ3-C','LSHDR-S','RMJ3-C']);
    assert.deepEqual(calls.map(c=>c.name),['PLACE-ARM',...Array(5).fill('RAN'),'MAKE-TRIPT','RAN','BUILD-HAND']);
    assert.deepEqual(calls.filter(c=>c.name==='RAN').map(c=>c.result),[0,...arm.before,1].map(v=>list([v])));
  } else {
    assert.deepEqual(calls.map(c=>c.name),['PLACE-ARM','RAN','MAKE-TRIPT','BUILD-HAND']);
    assert.deepEqual(calls[1].result,list(arm.before));
    assert.deepEqual(constants.slice(5,10),['"BUTTON"','"X"','"Y"','"Z"','"MAKE-TRIPT"']);
    assert.deepEqual(translations.map(h=>[h.name,h.axis,h.offset]),[['BUTTON','z',-3]]);
  }
  const groups=distanceGroups(before,after,tolerance);
  for (const group of groups) {
    let maxResidual=0, tested=0;
    const base=chooseLandmarks(before,group.names);
    for (const name of group.names) {
      const keys=base?.includes(name)?chooseLandmarks(before,group.names,name):base;
      if (!keys) continue;
      const v=transferPoint(before.get(name),keys.map(k=>before.get(k)),keys.map(k=>after.get(k)));
      const residual=Math.hypot(...xyz(v).map((x,i)=>x-xyz(after.get(name))[i]));
      maxResidual=Math.max(maxResidual,residual);
      tested++;
    }
    group.landmarks=base;
    group.tested=tested;
    group.maxResidual=tested?maxResidual:null;
    group.complete=tested===group.names.length && maxResidual<tolerance;
  }
  const checks=[
    checkLandmarks(before,after,groups,'BUTTON',['LOBELT','ROBELT','PBELT']),
    ...['LSHDR-S','RSHDR-S'].map(k=>checkLandmarks(before,after,groups,k,['LCSCAP','RCSCAP','SHDRS-S'])),
  ];
  const covered=new Set(groups.flatMap(g=>g.names)).size;
  const supported=new Set(groups.filter(g=>g.complete).flatMap(g=>g.names)).size;
  const examples=['BUTTON','LOBELT','ROBELT','PBELT','LCSCAP','RCSCAP','SHDRS-S','LSHDR-S','RSHDR-S']
    .map(name=>[name,before.get(name),after.get(name)]);
  console.log({seed,translations,covered,groups:groups.length,errors:checks.map(c=>c.error)});
  return {seed,ids,probeSourceHash,reportHash,pose:arm.pose,references,button:after.get('BUTTON'),touch,
    translations,offsets,checks,examples,covered,supported,groups,callNames:calls.map(c=>c.name),traceHash:hash(JSON.stringify(calls))};
}
const runs=[];
for (const seed of [5678,1234]) runs.push(await derive(seed));
const stable=runs[0].groups.filter(g=>g.complete && runs[1].groups.some(h=>
  h.complete && JSON.stringify(h.names)===JSON.stringify(g.names)));
const stableNames=new Set(stable.flatMap(g=>g.names)).size;
const evidence={tolerance,stableGroups:stable.length,stableNames,runs};
console.log({stableGroups:stable.length,stableNames});
if (process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(path)),evidence);
else writeFileSync(path,JSON.stringify(evidence,null,2)+'\n');
