import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir,hash} from './planning-capture.mjs';
import {forms} from './geometry-forms.mjs';
import {beginObservedPlan} from '../../engine/src/aaron-plan.js';

import {initialModel,unposedModel,modelModifiers,scaleModel} from '../../engine/src/aaron-model.js';
const {structure,runs}=JSON.parse(readFileSync(dir+'body-transforms.json'));
const xyz=p=>[p.x,p.y,p.z];
const digest=x=>hash(JSON.stringify(x));
function modelCalls(lines,report,seed) {
  assert.equal(lines.shift(),'BEGIN '+report);
  const installed=new Set();
  while(lines[0].startsWith('INSTALL ')) installed.add(lines.shift().slice(8));
  assert.equal(lines.shift(),'READY');
  const calls=[],stack=[],state={},changes=[];
  while(lines[0].startsWith('STATE ')) {
    const [,tag,n,body]=lines.shift().match(/^STATE (IN|OUT|STOP) (\d+) (.+)$/);
    const [data,...extra]=forms(body);
    assert.equal(extra.length,0);
    const rows=data??[];
    assert.equal(rows.length,+n);
    assert.equal(new Set(rows.map(([key])=>key)).size,+n);
    const diff=rows.map(([key,p])=>[key,state[key],p]);
    changes.push({tag,diff});
    Object.assign(state,Object.fromEntries(rows));
    if(tag==='STOP') break;
    const [,type,id,depth,name,text]=lines.shift().match(/^(IN|OUT) (\d+) (\d+) (\S+) (.+)$/);
    assert.equal(tag,type);
    assert(installed.has(name));
    const [args,preview,...tail]=forms(text);
    assert.equal(tail.length,0);
    if(args) assert.deepEqual(args,[':LIST',args[1],':END']);
    if(tag==='IN') {
      assert.equal(stack.length,+depth);
      assert.equal(calls.length+1,+id);
      const call={name,id:+id,args:args?.[1]??[],preview,enter:diff,before:{...state}};
      calls.push(call);
      stack.push(call);
    } else {
      const call=stack.pop();
      assert.equal(stack.length,+depth);
      assert.equal(call.id,+id);
      assert.equal(call.name,name);
      Object.assign(call,{exit:diff,after:{...state},result:args?.[1]??[],following:preview});
    }
  }
  assert.equal(stack.length,0);
  const plan=JSON.parse(readFileSync(dir+'plan-choices.json')).runs.find(r=>r.seed===seed);
  assert.equal(lines.shift(),'STOP (:LIST ("TL-POSE" 1) :END) ('+plan.following.join(' ')+')');
  while(lines[0].startsWith('FN ')) {
    const [,name,n]=lines.shift().match(/^FN (\S+) (\d+)$/);
    const values=[];
    for(let i=0;i<+n;i++) {
      const [,index,value]=lines.shift().match(/^CONST (\d+) (.+)$/);
      assert.equal(i,+index);
      values.push(value);
    }
    if(name==='MODIFY-PART') assert.deepEqual(values.filter(x=>x!==':OTHER'),
      ['"X"','"Y"','"Z"','"XS"','"YS"','"ZS"']);
  }
  assert.deepEqual(lines,['COMPLETE '+calls.length+' 0 T T 0 NIL','END '+report]);
  return {calls,state,changes};
}
async function derive(seed,report='model-scales') {
  const basic=report==='model-steps';
  const ids=['before','observer','after'].map(role=>(basic?'model':'scales')+'-f127-'+seed+'-'+role);
  if(!basic && seed===5678) ids[0]='model-f127-5678-after';
  const {lines,probeSourceHash,reportHash}=await capture(seed,ids,report);
  const {calls,state}=modelCalls(lines,report,seed);
  const named=name=>calls.filter(c=>c.name===name);
  const {figure}=beginObservedPlan(seed);
  const parts=named('MODIFY-PART');
  const summary={seed,ids,probeSourceHash,reportHash,calls:calls.length,
    partHash:digest(parts.map(c=>c.args[0][1].map(xyz)))};
  if(basic) return {summary};
  const {model}=runs.find(r=>r.seed===seed);
  const keys=Object.keys(model);
  const init=named('INIT-BODY')[0].after;
  const names=new Map(Object.entries(init).map(([k,v])=>[v.id,k]));
  assert.equal(names.size,659);
  const template=Object.fromEntries(keys.filter(k=>!k.endsWith('BOB')).map(k=>[k,xyz(init[k])]));
  const foot=parts[0].enter.map(([k])=>k);
  const groups=parts.map(c=>c.args[0][1].map(pt=>{
    const key=names.get(pt.id);
    assert.deepEqual(pt,c.before[key]);
    return key;
  }).filter(k=>keys.includes(k)));
  const eye=named('MODIFY-EYE')[0].args[0][1].map(pt=>names.get(pt.id).slice(1));
  const layout={template,foot,groups,eye,structure};
  const base=initialModel(layout,figure);
  assert.deepEqual(base,Object.fromEntries(keys.map(k=>[k,xyz(init[k])])));
  const selected=named('MAKE-MOD').map(c=>c.result[0]);
  const modifiers=parts.map(c=>{
    const mod=c.args[1];
    assert.deepEqual(mod,selected.find(m=>m[1]===mod[1]));
    return mod[2];
  });
  assert.deepEqual(modifiers,modelModifiers(figure).map(v=>
    Array.from({length:6},(_,i)=>v[i]==null?null:Math.fround(v[i]))));
  for(let i=0;i<=parts.length;i++) {
    const stage=scaleModel({template:base,foot,groups:groups.slice(0,i)},modifiers);
    const snapshot=i?parts[i-1].after:parts[0].before;
    for(const k of keys) assert.deepEqual(stage[k],xyz(snapshot[k]),k+' after '+i);
  }
  assert.deepEqual(unposedModel(layout,figure),model);
  for(const k of keys) assert.deepEqual(xyz(state[k]),model[k]);
  return {summary,layout,modifiers,parameters:figure.parameters,room:figure.room,
    hair:Object.fromEntries(keys.filter(k=>k.endsWith('BOB')).map(k=>[k,xyz(init[k])]))};
}

const [basic,first,second,third]=await Promise.all([derive(5678,'model-steps'),derive(5678),derive(1234),derive(456069)]);
assert.equal(basic.summary.partHash,first.summary.partHash);
assert.deepEqual(first.layout,second.layout);
assert.deepEqual(first.layout,third.layout);
const slots=first.modifiers.map((mod,i)=>mod.map((v,j)=>{
  if(v===null) return null;
  const matches=first.parameters.flatMap((x,k)=>
    x===v && second.parameters[k]===second.modifiers[i][j]?[k]:[]);
  if(!matches.length) {
    assert.equal(v,second.modifiers[i][j]);
    return {constant:v};
  }
  assert.equal(matches.length,1);
  return matches[0];
}));
// Search individual draws and signed sums for the seven varying initial points.
const samples=[first,second,third];
const hairSlots={};
for(const [key,point] of Object.entries(first.hair)) {
  hairSlots[key]=point.map((x,axis)=>{
    if(x===0) {
      assert(samples.every(s=>s.hair[key][axis]===0));
      return null;
    }
    const matches=[];
    for(const sign of [-1,1]) for(let i=0;i<first.room.length;i++) {
      for(let j=-1;j<first.room.length;j++) {
        if(j>=0 && j<=i) continue;
        if(samples.every(s=>Math.fround(sign*(s.room[i]+(s.room[j]??0)))===s.hair[key][axis]))
          matches.push({sign,slots:j<0?[i]:[i,j]});
      }
    }
    assert.equal(matches.length,1);
    return matches[0];
  });
}
const evidence={hairSlots,captures:[basic.summary,first.summary,second.summary,third.summary],janeSlots:slots,
  dietlindModifiers:third.modifiers};
const layout=first.layout;
const source='// Generated by research/tools/derive-model.mjs from shared INIT-BODY geometry.\n'+
  'export const modelLayout = {\n  template: {\n'+Object.entries(layout.template).map(([k,v])=>
    '    '+JSON.stringify(k)+': '+JSON.stringify(v.map(x=>Math.round(x*1e5)/1e5))+',').join('\n')+
  '\n  },\n'+Object.entries(layout).slice(1).map(([key,value])=>
    '  '+key+': [\n'+value.map(item=>'    '+JSON.stringify(item)+',').join('\n')+'\n  ],').join('\n')+'\n};\n';
const module=await import('data:text/javascript,'+encodeURIComponent(source));
for(const r of runs) assert.deepEqual(unposedModel(module.modelLayout,beginObservedPlan(r.seed).figure),r.model);
for(const [path,data] of [['engine/src/aaron-model-layout.js',source],
  [dir+'model-steps.json',JSON.stringify(evidence,null,2)+'\n']]) {
  if(process.argv.includes('--verify')) assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),data);
  else writeFileSync(path,data);
}
console.log('Verified shared template, ordered modifiers and all three models');
