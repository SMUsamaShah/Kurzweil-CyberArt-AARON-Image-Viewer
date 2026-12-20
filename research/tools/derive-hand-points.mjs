import {findOffsets,findPlacement} from './geometry-search.mjs';
import {beginObservedPlan} from '../../engine/src/aaron-plan.js';
import {sampleObservedFigure} from '../../engine/src/aaron-figure.js';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir,hash} from './planning-capture.mjs';
import {RAN_HAND_JOINTS} from '../../engine/src/aaron-hand.js';

const flags=process.argv.slice(2);
const right=flags.includes('--right');
const selected=flags.filter(v=>v.startsWith('--seed='));
if (selected.length>1 || (right && selected.includes('--seed=5678')) ||
    flags.some(v=>!['--right','--verify','--seed=1234','--seed=5678'].includes(v)))
  throw new Error('Usage: derive-hand-points.mjs [--right | --seed=1234 | --seed=5678] [--verify]');
const report=right?'right-hand-points':'hand-points';
const path=dir+report+'.json';
const side=right?'R':'L';

// Parse complete Lisp forms without dropping trailing input. Preserve the
// identity and coordinates printed at each observation of a mutable point.
function forms(text) {
  const tokens=text.match(/\(|\)|"(?:\\.|[^"\\])*"|[^\s()]+/g) ?? [];
  const stack=[],result=[];
  for (const token of tokens) {
    if (token==='(') stack.push([]);
    else if (token===')') {
      assert(stack.length,'unmatched close');
      let item=stack.pop();
      if (item[0]===':PT') {
        assert.equal(item.length,6);
        const [,type,id,x,y,z]=item;
        assert(['ITRIPT','TRIPT','ITWOPT','TWOPT','IVISPT','VISPT'].includes(type));
        assert(Number.isSafeInteger(id) && id>=0);
        assert(Number.isFinite(x) && Number.isFinite(y));
        assert(z===':ABSENT' || Number.isFinite(z));
        item={type,id,x,y,z:z===':ABSENT'?null:z};
      }
      (stack.at(-1) ?? result).push(item);
    } else {
      const n=/^-?(?:\d+\.?\d*|\.\d+)(?:[defsl][+-]?\d+)?$/i.test(token);
      const value=token==='NIL'?null:token.startsWith('"')?JSON.parse(token):n
        ? (/[dD]/.test(token)?Number(token.replace(/[dD]/,'e')):
          /[.fFsSlL]/.test(token)?Math.fround(Number(token.replace(/[fFsSlL]/,'e'))):Number(token)) : token;
      (stack.at(-1) ?? result).push(value);
    }
  }
  assert.equal(stack.length,0,'unclosed form');
  return result;
}

function check(lines) {
  assert.equal(lines.shift(),'BEGIN '+report);
  assert.equal(lines.pop(),'END '+report);
  const complete=lines.pop();
  const stack=[],calls=[],states=[],installed=[];
  const names=['BUILD-HAND','HAND-SPECS','RAN-HAND','XROTATE','YROTATE','ZROTATE','PLACE-ARM'];
  const types=new Map();
  function snapshot(v) {
    if (v===null || typeof v==='number' || typeof v==='string') return;
    if (!Array.isArray(v)) {
      assert(v && typeof v.type==='string' && Number.isSafeInteger(v.id));
      if (types.has(v.id)) assert.equal(types.get(v.id),v.type);
      else types.set(v.id,v.type);
    } else if (v[0]===':LIST') {
      assert.equal(v.length,3); assert(Array.isArray(v[1])); assert.equal(v[2],':END');
      assert(v[1].length<=96); v[1].forEach(snapshot);
    } else if (v[0]===':VECTOR') {
      assert.equal(v.length,3); assert(Number.isSafeInteger(v[1]) && v[1]>=0);
      assert(Array.isArray(v[2]) && v[2].length===v[1] && v[1]<=96); v[2].forEach(snapshot);
    } else if (v[0]===':TYPE') assert.equal(v.length,2);
    else assert.fail('Unexpected snapshot '+JSON.stringify(v));
  }
  let pending;
  let ready=false;
  for (const line of lines) {
    if (line.startsWith('INSTALL ')) { assert(!ready); installed.push(line.slice(8)); continue; }
    if (line==='READY') { assert(!ready); assert.deepEqual(installed,names); ready=true; continue; }
    assert(ready,'event before READY');
    if (line.startsWith('STATE ')) {
      assert(pending,'unexpected state');
      const [,tag,n,body]=line.match(/^STATE (\S+) (\d+) (.*)$/);
      assert.equal(tag,pending.tag);
      const [points,joints,state,...extra]=forms(body);
      assert.equal(extra.length,0);
      assert(Array.isArray(points) && points.length===+n && +n<=2048);
      assert(Array.isArray(joints) && joints.length===20);
      assert.deepEqual(joints.map(([name])=>name),RAN_HAND_JOINTS);
      assert.deepEqual(state,pending.state);
      for (const [name,point] of points) { assert.equal(typeof name,'string'); assert(point && Number.isSafeInteger(point.id)); snapshot(point); }
      assert.deepEqual(points.map(([name])=>name),points.map(([name])=>name).sort());
      assert.equal(new Set(points.map(([name])=>name)).size,points.length);
      for (const [,value] of joints) assert(value=== ':UNBOUND' || Number.isFinite(value));
      states.push({tag,points,joints,state});
      pending=null;
      continue;
    }
    assert(!pending,'missing state');
    const match=line.match(/^(IN|OUT) (\d+) (\d+) (\S+) (.*)$/);
    assert(match,line);
    const [,direction,idText,depthText,name,body]=match;
    assert(names.includes(name));
    const id=Number(idText),depth=Number(depthText),values=forms(body);
    const state=values.pop();
    assert(Array.isArray(state) && state.length===3 && state.every(Number.isSafeInteger));
    if (direction==='IN') {
      assert.equal(values.length,1);
      assert(values[0]===null || Array.isArray(values[0]));
      snapshot(values[0]);
      assert.equal(id,calls.length+1);
      assert.equal(depth,stack.length);
      const call={id,name,args:values[0],before:state,parent:stack.at(-1)?.id??null,children:[]};
      if (stack.length) stack.at(-1).children.push(id);
      calls.push(call);
      stack.push(call);
      if (['BUILD-HAND','HAND-SPECS','PLACE-ARM'].includes(name)) pending={tag:name+'-IN',state};
    } else {
      assert.equal(values.length,2);
      values.forEach(snapshot);
      const call=stack.pop();
      assert(call,'OUT without IN');
      assert.equal(id,call.id);
      assert.equal(name,call.name);
      assert.equal(depth,stack.length);
      [call.values,call.argsAfter]=values;
      call.after=state;
      if (['BUILD-HAND','HAND-SPECS','PLACE-ARM'].includes(name)) pending={tag:name+'-OUT',state};
    }
  }
  assert(ready && !pending && !stack.length && calls.length);
  assert.equal(complete,'COMPLETE '+calls.length+' 0 T T 0 NIL T');
  const roots=calls.filter(c=>c.parent===null);
  assert.equal(roots[0].name,'PLACE-ARM');
  assert.equal(calls.filter(c=>c.name==='BUILD-HAND').length,1);
  assert.equal(calls.filter(c=>c.name==='PLACE-ARM').length,1);
  assert.equal(calls.filter(c=>c.name==='HAND-SPECS').length,1);
  assert.equal(roots.length,1);
  const build=calls.find(c=>c.name==='BUILD-HAND');
  assert.equal(build.parent,roots[0].id);
  const spec=calls.find(c=>c.name==='HAND-SPECS');
  assert.equal(spec.parent,build.id);
  const ran=calls.find(c=>c.name==='RAN-HAND');
  assert(ran && ran.parent===spec.id);
  assert.equal(calls.filter(c=>c.name==='RAN-HAND').length,1);
  assert.deepEqual(ran.values,spec.values);
  assert.deepEqual(build.values,[':LIST',[null],':END']);
  assert.deepEqual(roots[0].values,[':LIST',[null],':END']);
  for (const c of calls.filter(c=>['XROTATE','YROTATE','ZROTATE'].includes(c.name))) {
    assert(c.parent!==null,'rotation must be nested');
  }
  assert.equal(states.length,6);
  return {calls,states};
}

async function derive(seed) {
  const ids=['before','observer','after'].map(role=>(right?'right-c3b421-':'hand-33aa20-')+seed+'-'+role);
  const {lines,probeSourceHash,reportHash}=await capture(seed,ids,report);
  const {calls,states}=check(lines);
  const counts={};
  for (const {name} of calls) counts[name]=(counts[name]??0)+1;
  assert.deepEqual(calls.map(c=>c.name),['PLACE-ARM','BUILD-HAND','HAND-SPECS','RAN-HAND']);
  const observations=calls;
  const byTag=Object.fromEntries(states.map(s=>[s.tag,new Map(s.points)]));
  const initial=byTag['BUILD-HAND-IN'],built=byTag['BUILD-HAND-OUT'],placed=byTag['PLACE-ARM-OUT'];
  assert.deepEqual(initial,byTag['HAND-SPECS-IN']);
  assert.deepEqual(initial,byTag['HAND-SPECS-OUT']);
  assert.deepEqual([...initial.keys()],[...built.keys()]);
  assert.deepEqual([...built.keys()],[...placed.keys()]);
  const touch=initial.get(side+'TOUCHPT');
  assert(touch);
  assert.deepEqual(touch,built.get(side+'TOUCHPT'));
  assert.deepEqual(touch,placed.get(side+'TOUCHPT'));
  const xyz=({x,y,z})=>[x,y,z];
  const previous=JSON.parse(readFileSync(dir+'figure-hands.json')).find(r=>r.seed===seed).hands[Number(right)];
  const arg=name=>calls.find(c=>c.name===name).args?.[1];
  assert.deepEqual(arg('PLACE-ARM'),[previous.side,previous.pose,1]);
  assert.deepEqual(arg('BUILD-HAND'),[previous.side,previous.shape]);
  assert.deepEqual(arg('HAND-SPECS'),[previous.shape,previous.side]);
  assert.deepEqual(states.find(s=>s.tag==='BUILD-HAND-OUT').joints.map(([,v])=>v),previous.joints);
  const changed=[];
  for (const [name,p] of initial) {
    const b=built.get(name),q=placed.get(name);
    if (b && q && (JSON.stringify(p)!==JSON.stringify(b) || JSON.stringify(b)!==JSON.stringify(q)))
      changed.push([name,p,b,q]);
  }
  assert.equal(changed.length,77);
  assert.equal(changed.filter(([,p,b])=>!isDeepStrictEqual(xyz(p),xyz(b))).length,75);
  assert.equal(changed.filter(([,p,b,q])=>!isDeepStrictEqual(xyz(b),xyz(q))).length,77);
  const arm=sampleObservedFigure(beginObservedPlan(seed).random).arms[Number(right)];
  const sources=byTag['PLACE-ARM-IN'];
  const offsets=findOffsets(sources,touch,arm.before);
  const placements=findPlacement(changed,touch,arm.after);
  console.log(JSON.stringify({seed,side,points:sources.size,offsets,placements}));
  assert(placements.length,'No exact placement recovered');
  const shoulderName=(right?'L':'R')+'SHDR-S';
  const shoulder=sources.get(shoulderName);
  assert(shoulder);
  if (arm.pose==='SELF-CUDDLE') assert(offsets.some(m=>m.name===shoulderName));
  const palm=side+'MJ1-P';
  assert(changed.some(([name])=>name===palm));
  return {seed,ids,probeSourceHash,reportHash,counts,
    observations,changed,palm,touch,shoulder,offsets,placements,states:states.map(({tag,points,joints,state})=>({tag,pointCount:points.length,
      pointHash:hash(JSON.stringify(points)),jointHash:hash(JSON.stringify(joints)),state})),traceHash:hash(JSON.stringify(calls))};
}

const seeds=selected.length?[Number(selected[0].slice(7))]:right?[1234]:[1234,5678];
const evidence=[];
for (const seed of seeds) evidence.push(await derive(seed));
if (evidence.length===2) {
  assert.equal(evidence[0].changed.length,77);
  assert.deepEqual(evidence[0].changed.map(([name])=>name),evidence[1].changed.map(([name])=>name));
}
if (process.argv.includes('--verify')) {
  const saved=JSON.parse(readFileSync(path));
  assert.deepEqual(selected.length?saved.filter(r=>r.seed===seeds[0]):saved,evidence);
} else if (right || seeds.length===2) {
  const stringify=(v,space)=>JSON.stringify(v,(_,n)=>Object.is(n,-0)?'__NEGATIVE_ZERO__':n,space)
    .replaceAll('"__NEGATIVE_ZERO__"','-0');
  let formatted=stringify(evidence,2);
  let index=0;
  formatted=formatted.replace(/    "changed": \[\n[\s\S]*?\n    \],/g,()=>{
    const row=evidence[index++];
    return '    "changed": [\n'+row.changed.map(p=>'      '+stringify(p)).join(',\n')+'\n    ],';
  });
  writeFileSync(path,formatted+'\n');
}
console.log(evidence.map(({seed,counts,changed})=>({seed,counts,changed:changed.length})));
