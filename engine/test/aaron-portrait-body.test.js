import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {firstPortraitBody} from '../src/aaron-portrait-body.js';

const read=name=>JSON.parse(readFileSync(new URL(
  '../../research/introspection/evidence/'+name+'.json',import.meta.url)));
const {runs}=read('body-transforms');

for(const seed of [1234,5678,456069]) test('first figure from seed '+seed,()=>{
  const run=runs.find(r=>r.seed===seed);
  const {model,height,rotations,body,hands}=firstPortraitBody(seed);
  assert.deepEqual(model,run.model);
  assert.equal(height,run.height);
  assert.deepEqual(rotations,run.rotations);
  const rows=Object.keys(body).sort().map(key=>[key,body[key]]);
  assert.equal(rows.length,436);
  assert.equal(createHash('sha256').update(JSON.stringify(rows)).digest('hex'),run.finalHash);
  for(const [i,hand] of hands.entries()) {
    if(seed===456069 || (i===1 && seed===5678)) {
      assert.equal(hand,null);
      continue;
    }
    const {changed}=read(i?'right-hand-points':'hand-points').find(r=>r.seed===seed);
    assert.equal(Object.keys(hand).length,77);
    for(const [key,,,p] of changed) assert.deepEqual(hand[key],[p.x,p.y,p.z],key);
  }
});

test('unsupported figure does not silently reuse portrait parameters',()=>{
  assert.throws(()=>firstPortraitBody(0),RangeError);
});
