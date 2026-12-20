import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {investigate,inferSlot} from '../body-parameters.mjs';

test('two JANEDOE poses predict DIETLIND angles but fail the template transfer',()=>{
  const {runs}=JSON.parse(readFileSync(new URL('../../introspection/evidence/body-transforms.json',import.meta.url)));
  const {slots,lower,height,varying,matched,unique,transferred}=investigate(runs);
  assert.deepEqual(slots,[3,4,11,9,9,8,10].map((back,i)=>[
    {back,scale:i<2?0.5:1,transferred:true},
  ]));
  assert.deepEqual(lower,Array.from({length:7},()=>[]));
  assert.deepEqual(height,[]);
  assert.deepEqual([varying,matched,unique,transferred],[940,801,673,0]);
});

test('slot search preserves ties and rejects inconsistent examples',()=>{
  assert.deepEqual(inferSlot([[1,2],[3,6]],[1,3]),[{back:1,scale:0.5},{back:2,scale:1}]);
  assert.deepEqual(inferSlot([[1],[2]],[1,3]),[]);
  assert.throws(()=>inferSlot([],[]),RangeError);
});
