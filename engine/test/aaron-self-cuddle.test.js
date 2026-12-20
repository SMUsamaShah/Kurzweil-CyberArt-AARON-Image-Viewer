import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {beginObservedPlan} from '../src/aaron-plan.js';
import {sampleObservedFigure} from '../src/aaron-figure.js';
import {aaronLeftHandPoints,aaronRightHandPoints} from '../src/aaron-hand-points.js';
import {placeObservedHand,selfCuddleContact} from '../src/aaron-hand-placement.js';

const read=name=>JSON.parse(readFileSync(new URL(
  '../../research/introspection/evidence/'+name+'.json',import.meta.url)));
const xyz=({x,y,z})=>[x,y,z];
const runs=[read('hand-points')[0],read('right-hand-points')[0]];

for (const [i,run] of runs.entries()) test('SELF-CUDDLE from opposite shoulder '+(i?'right':'left'),()=>{
  const arm=sampleObservedFigure(beginObservedPlan(run.seed).random).arms[i];
  const touch=selfCuddleContact(run.shoulder,arm);
  assert.deepEqual(xyz(touch),xyz(run.touch));
  const local=(i?aaronRightHandPoints:aaronLeftHandPoints)(arm.joints);
  const placed=placeObservedHand(local,arm,touch);
  assert.equal(run.changed.length,77);
  assert.equal(Object.keys(placed).length,77);
  const template=new Map(runs[0].changed.map(([name,p])=>[name,xyz(p)]));
  for (const [name,initial,built,world] of run.changed) {
    if (i) {
      const [x,y,z]=template.get('L'+name.slice(1));
      assert.deepEqual(xyz(initial),[x===0?0:-x,y,z],name+' mirrored input');
    }
    assert.deepEqual(local[name],xyz(built),name+' local');
    assert.deepEqual(placed[name],xyz(world),name+' placed');
  }
});

test('the clasp is outside the shoulder offset rule',()=>{
  const arm=sampleObservedFigure(beginObservedPlan(5678).random).arms[0];
  assert.throws(()=>selfCuddleContact(runs[0].shoulder,arm),RangeError);
  assert.deepEqual(read('hand-points')[1].offsets,[]);
});
