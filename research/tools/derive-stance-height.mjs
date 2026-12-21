import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir} from './planning-capture.mjs';
import {forms} from './geometry-forms.mjs';
import {beginObservedPlan,samplePosePrefix} from '../../engine/src/aaron-plan.js';
import {initialHeight,stance,settleHeight} from '../../engine/src/aaron-legs.js';

const {runs}=JSON.parse(readFileSync(dir+'body-transforms.json'));
const target=dir+'stance-height.json';
const xyz=p=>[p.x,p.y,p.z];

function parse(lines,report) {
  assert.equal(lines.shift(),'BEGIN '+report);
  const installed=new Set();
  while(lines[0].startsWith('INSTALL ')) installed.add(lines.shift().slice(8));
  assert.equal(lines.shift(),'READY');
  assert.equal(lines.shift(),'START (:LIST ("TL-POSE" 1) :END) (82 89 10)');
  const calls=[],stack=[],states=new Map(),slots=[];
  while(/^(IN|OUT|HEIGHT|SLOTS) /.test(lines[0])) {
    if(lines[0].startsWith('SLOTS ')) {
      const [,n,text]=lines.shift().match(/^SLOTS (\d+) (.+)$/);
      assert.equal(+n,stack.at(-1).id);
      assert.equal(stack.at(-1).name,'POSE');
      slots.push(forms(text)[0]);
      continue;
    }
    if(lines[0].startsWith('HEIGHT ')) {
      const [,n,text]=lines.shift().match(/^HEIGHT (\d+) (.+)$/);
      assert.equal(+n,calls.length+1);
      assert(!states.has(+n));
      states.set(+n,forms(text)[0]);
    }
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
      if(['DIST3','XZDIST','MAKE-TRIPT','SET-STANDING-PELVIS'].includes(name)) assert.deepEqual(preview,call.preview);
    }
  }
  assert.equal(stack.length,0);
  assert.equal(lines.shift(),'STOP (:LIST ("LSIDE" "MID-CLASP" 1) :END) (85 92 16)');
  const methods=[];
  while(lines[0].startsWith('FN ')) {
    const [,name,count]=lines.shift().split(' ');
    assert(Number.isSafeInteger(+count));
    const constants=[];
    for(let i=0;i<Number(count);i++) {
      const [,index,value]=lines.shift().match(/^CONST (\d+) (.+)$/);
      assert.equal(+index,i);
      constants.push(value);
    }
    if(name.startsWith('SET-') || name==='LIFT-PELVIS') methods.push({name,constants});
  }
  assert.deepEqual(lines,['COMPLETE '+calls.length+' 0 T T 0 NIL','END '+report]);
  return {calls,states,methods,slots};
}

async function derive(report) {
  const seed=5678;
  const extra=report==='pelvis-height';
  const ids=['before','observer','after'].map(role=>(extra?'height-c326-':'height-b326-')+seed+'-'+role);
  if(extra) ids[0]='height-b326-5678-after';
  const {lines,probeSourceHash,reportHash}=await capture(seed,ids,report);
  const {calls,states,methods,slots}=parse(lines,report);
  const named=name=>calls.filter(c=>c.name===name);
  const run=runs.find(r=>r.seed===seed);
  const {figure,random}=beginObservedPlan(seed);
  const [roll]=samplePosePrefix(random);
  const {end,center,ankles}=stance(figure.parameters,roll);
  const [feet,pelvis]=['SET-BOTH-FEET','SET-STANDING-PELVIS'].map(name=>{
    const rows=named(name);
    assert.equal(rows.length,1);
    assert.equal(rows[0].parent,undefined);
    assert.deepEqual(rows[0].args,[1]);
    return rows[0];
  });
  const points=named('MAKE-TRIPT').filter(c=>c.parent===feet.id);
  assert.deepEqual(points.map(c=>c.args),[[0,0,0],end,center,...ankles.map(([x,,z])=>[x,0,z]),...ankles]);
  assert.deepEqual(feet.result,points[6].result);
  const distances=named('DIST3');
  const start=states.get(distances[0].id)[0].y;
  assert.equal(initialHeight(run.model,figure.parameters,roll),start);
  const {height,rows}=settleHeight(run.model,start,figure.parameters,roll);
  assert.equal(height,run.height);
  assert.equal(distances.length,rows.length+2);
  const all=[...rows,...rows.slice(-2).reverse()];
  for(const [i,c] of distances.entries()) {
    const [gravity,cg,thigh,calf]=states.get(c.id);
    assert.equal(gravity.y,Math.max(height,start-i*0.5));
    assert.deepEqual(xyz(cg),run.model.CG);
    assert.deepEqual([thigh,calf],[Math.fround(17.3),Math.fround(17.3)]);
    const {hip,ankle,distance}=all[i];
    assert.deepEqual(c.args.map(xyz),[hip,ankle]);
    assert.deepEqual(c.result,[distance]);
  }
  assert.deepEqual(pelvis.result,distances.at(-1).result);
  const f=Math.fround;
  const phases=distances.map(c=>states.get(c.id)[0].y);
  assert.equal(states.get(pelvis.id)[0].y,0);
  assert.equal(states.get(named('ZROTATE')[0].id)[0].y,0);
  assert.deepEqual(named('RAN')[0].result,[roll]);
  const method=name=>methods.find(m=>m.name===name)?.constants;
  assert(method('SET-BOTH-FEET').includes('"XZDIST"'));
  assert(method('SET-STANDING-PELVIS').includes('"LIFT-PELVIS"'));
  const result={report,ids,probeSourceHash,reportHash,events:calls.length,start,phases,ankles,
    distances:distances.map(c=>c.result[0])};
  if(extra) {
    const [lift]=named('LIFT-PELVIS');
    assert.equal(lift.parent,pelvis.id);
    assert.deepEqual(distances.map(c=>c.parent),[...Array(rows.length).fill(lift.id),pelvis.id,pelvis.id]);
    assert.deepEqual(lift.result,[null]);
    const [,,,,,,length,half,side,mid]=states.get(pelvis.id);
    assert.deepEqual(xyz(mid),run.model.MHIP);
    assert.deepEqual([length,half,side],[f(34.6),f(3.3),'RIGHT']);
    const args=figure.parameters;
    const common=[f(0.99),0.5,args.at(-7),args.at(-5),args.at(-6)];
    assert.equal(slots.length,named('POSE').length);
    for(const [i,s] of slots.entries()) assert.deepEqual(s,[...common,
      i<2?args.at(-2):f(0.85),i<3?args.at(-1):-0.25]);
    const radius=f(Math.sqrt(f(f(half*half)+f(mid.y*mid.y))));
    assert.deepEqual(lift.args,[side,radius,f(length*common[0])]);
    result.lift=lift.args;
    result.pose=slots[0];
  }
  return result;
}

const captures=await Promise.all(['stance-height','pelvis-height'].map(derive));
const [first,second]=captures;
for(const key of ['start','phases','ankles','distances']) assert.deepEqual(first[key],second[key]);
const evidence={captures};
if(process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(target)),evidence);
else writeFileSync(target,JSON.stringify(evidence,null,2)+'\n');
console.log(captures.map(c=>[c.report,c.events,c.start,c.phases.at(-1)]));
