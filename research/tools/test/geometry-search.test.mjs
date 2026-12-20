import assert from 'node:assert/strict';
import test from 'node:test';
import {findOffsets,findPlacement} from '../geometry-search.mjs';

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
