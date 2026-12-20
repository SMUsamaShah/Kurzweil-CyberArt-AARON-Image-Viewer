import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {chooseLandmarks,distanceGroups,findOffsets,findPlacement,findTranslations,transferPoint} from '../geometry-search.mjs';

test('offset search keeps aliases, ambiguous precision and no-match results',()=>{
  const p={x:1,y:2,z:3};
  const sources=new Map([['A',p],['B',p],['C',{...p,z:9}]]);
  const hits=findOffsets(sources,{x:1.5,y:1,z:3.25},[1,0.25,0.5]);
  assert.deepEqual(hits.map(h=>h.name),['A','B']);
  assert.deepEqual(hits[0].offsets.x,[{index:2,sign:1,precision:['single','double']}]);
  assert.equal(hits[0].offsets.y[0].sign,-1);
  assert.deepEqual(findOffsets(sources,{x:1.5,y:1,z:7},[1,0.25,0.5]),[]);
});

test('placement search checks every point and rejects a corrupted coordinate',()=>{
  const origin={x:0,y:0,z:0};
  const rows=[
    ['pivot',null,origin,origin],
    ['second',null,{x:1,y:0,z:0},{x:Math.fround(Math.cos(1)),y:Math.fround(Math.sin(1)),z:0}],
    ['third',null,{x:0,y:0,z:1},{x:0,y:0,z:1}],
  ];
  assert.deepEqual(findPlacement(rows,origin,[1]).map(m=>m.rotations),[['+z']]);
  rows[2][3].z+=1e-10;
  assert.deepEqual(findPlacement(rows,origin,[1]),[]);
  assert.throws(()=>findPlacement(rows,origin,[NaN]),TypeError);
});

test('translation search keeps aliases and only accepts grid offsets on one axis',()=>{
  const a={x:0.2,y:4,z:0.1};
  const sources=new Map([['a',a],['alias',a]]);
  const target={...a,z:Math.fround(a.z-3)};
  const hits=findTranslations(sources,target);
  assert.deepEqual(hits.map(h=>h.name),['a','alias']);
  assert.deepEqual(hits[0].precision,['single']);
  assert.equal(hits[0].offset,-3);
  assert.deepEqual(findTranslations(sources,{...target,x:1}),[]);
  assert.deepEqual(findTranslations(sources,target,{limit:2}),[]);
  assert.throws(()=>findTranslations(sources,target,{step:0}),RangeError);
});

test('distance groups keep mutually consistent points and ignore an outlier',()=>{
  const points=new Map([[0,0,0],[1,0,0],[0,2,0],[0,0,3],[8,9,7]]
    .map(([x,y,z],i)=>[String(i),{x,y,z}]));
  const next=new Map([...points].map(([id,{x,y,z}])=>[id,{x:10-y,y:7+x,z:z+2}]));
  next.get('4').z+=3;
  const groups=distanceGroups(points,next);
  assert.equal(groups.length,1);
  assert.equal(groups[0].pairs,6);
  assert.deepEqual(groups[0].names,['0','1','2','3']);
  const ids=chooseLandmarks(points,groups[0].names,'3');
  assert(!ids.includes('3'));
  const predicted=transferPoint(points.get('3'),ids.map(n=>points.get(n)),ids.map(n=>next.get(n)));
  assert(Math.hypot(predicted.x-10,predicted.y-7,predicted.z-5)<1e-12);
  const line=[0,1,2].map(x=>({x,y:0,z:0}));
  assert.throws(()=>transferPoint(line[0],line,line),RangeError);
  assert.equal(chooseLandmarks(new Map(line.entries()),[0,1,2]),null);
});

test('belt and shoulder landmarks predict independent targets in both captured poses',()=>{
  const {runs,tolerance}=JSON.parse(readFileSync(new URL(
    '../../introspection/evidence/contact-inputs.json',import.meta.url)));
  assert.deepEqual(runs.map(r=>r.seed),[5678,1234]);
  for (const {examples,checks} of runs) {
    const byName=new Map(examples.map(([name,p,q])=>[name,[p,q]]));
    assert.equal(checks.length,3);
    for (const {target,keys} of checks) {
      assert(!keys.includes(target));
      const [initial,expected]=byName.get(target);
      const predicted=transferPoint(initial,...[0,1].map(i=>keys.map(k=>byName.get(k)[i])));
      const residual=Math.hypot(...['x','y','z'].map(k=>predicted[k]-expected[k]));
      assert(residual<tolerance,target);
    }
  }
});
