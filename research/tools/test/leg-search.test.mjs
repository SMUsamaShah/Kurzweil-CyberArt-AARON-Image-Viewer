import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {beginObservedPlan,samplePosePrefix} from '../../../engine/src/aaron-plan.js';
import {legBends,settleHeight,stance} from '../../../engine/src/aaron-legs.js';
import {bendFits,distanceFits,reachInterval} from '../leg-search.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../../introspection/evidence/'+name+'.json',import.meta.url)));
const {runs}=read('body-transforms');
const {observations,distances,bends}=read('leg-inputs');

test('search retains distance ties and selects one sampled leg length and order',()=>{
  const rows=observations.flatMap(o=>o.rows);
  assert.equal(rows.length,15);
  assert.deepEqual(distanceFits(rows),distances);
  assert.equal(distances.length,24);
  assert.deepEqual(distanceFits([...rows,{...rows[0],distance:0}]),[]);
  const examples=observations.flatMap(({seed,rows})=>{
    const {rotations}=runs.find(r=>r.seed===seed);
    return rows.slice(-2).map(({distance},i)=>({distance,knee:rotations[1+2*i][0].angle,
      upper:rotations[2+2*i][0].angle}));
  });
  assert.deepEqual(bendFits(examples),bends);
  assert.deepEqual(bends,[{length:17.3,mode:'add-first'}]);
  assert.throws(()=>legBends(35),RangeError);
  assert.throws(()=>stance([],50),RangeError);
});

test('candidate height loop matches the exact right-first distance sequence',()=>{
  const [lo,hi]=reachInterval(observations);
  assert.deepEqual([lo,hi],[34.20038604736328,34.30609130859375]);
  for(const {seed,rows,end,center} of observations) {
    const {model,height}=runs.find(r=>r.seed===seed);
    const {figure,random}=beginObservedPlan(seed);
    const [roll]=samplePosePrefix(random);
    const pose=stance(figure.parameters,roll);
    assert.deepEqual(pose.end,end);
    assert.deepEqual(pose.center,center);
    const start=height+(rows.length-4)*0.5;
    const result=settleHeight(model,start,figure.parameters,roll);
    assert.equal(result.height,height);
    assert.deepEqual(result.rows,rows.slice(0,-2));
    assert.equal(settleHeight(model,start,figure.parameters,roll,lo).height,height);
  }
});
