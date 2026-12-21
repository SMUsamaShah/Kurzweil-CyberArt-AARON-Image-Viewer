import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {bodyPoint,plannedUpperBody,transformBody,transformBodyPoint} from '../src/aaron-body-transforms.js';
import {plannedHeight,plannedLegs} from '../src/aaron-legs.js';
import {beginObservedPlan} from '../src/aaron-plan.js';
import {sampleObservedFigure} from '../src/aaron-figure.js';
import {aaronLeftHandPoints,aaronRightHandPoints} from '../src/aaron-hand-points.js';
import {midClaspContact,placeObservedHand,selfCuddleContact} from '../src/aaron-hand-placement.js';
import {exactOrders,sharedFactor} from '../../research/tools/exact-transforms.mjs';

const read=name=>JSON.parse(readFileSync(new URL(
  '../../research/introspection/evidence/'+name+'.json',import.meta.url)));
const {structure,runs}=read('body-transforms');
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

for (const run of runs) test('unposed body to first arm entry, seed '+run.seed,()=>{
  const {figure,random}=beginObservedPlan(run.seed);
  const {arms,prefix}=sampleObservedFigure(random);
  const height=plannedHeight(run.model,figure.parameters,prefix[0]);
  assert.equal(height,run.height);
  const rotations=[...plannedLegs(run.model,height,figure.parameters,prefix[0]),
    ...plannedUpperBody(figure.parameters,prefix)];
  assert.deepEqual(rotations,run.rotations);
  const stages=structure.map((stage,i)=>({...stage,steps:rotations[i]}));
  const body=transformBody(run.model,height,stages,(i,inputs,origin,outputs)=>{
    const values=outputs.map(p=>p.values);
    assert.equal(digest(values),run.checks[i].outputHash,'stage '+(i+1));
    assert.deepEqual(exactOrders(inputs,values,stages[i].steps,origin),run.checks[i].matches);
  });
  const names=Object.keys(body).sort();
  assert.equal(names.length,436);
  assert.equal(digest(names.map(k=>[k,body[k]])),run.finalHash);
  if (run.seed===456069) return; // LO-CLASP placement remains open.
  for (const i of run.seed===1234?[0,1]:[0]) {
    const arm=arms[i];
    const [x,y,z]=body[run.seed===5678?'BUTTON':i?'LSHDR-S':'RSHDR-S'];
    const touch=(run.seed===5678?midClaspContact:selfCuddleContact)({x,y,z},arm);
    const local=(i?aaronRightHandPoints:aaronLeftHandPoints)(arm.joints);
    const placed=placeObservedHand(local,arm,touch);
    const {changed}=read(i?'right-hand-points':'hand-points').find(r=>r.seed===run.seed);
    assert.equal(changed.length,77);
    for (const [key,,,p] of changed) assert.deepEqual(placed[key],[p.x,p.y,p.z],key);
  }
});

test('double rotation retains zero precision and rounds the leg cosine once',()=>{
  const p=transformBodyPoint(bodyPoint([0,1,0]),
    [{axis:'X',angle:0.2963635613090408,double:true}],bodyPoint([0,0,0]));
  assert.deepEqual(p.values,[0,0.956404811342532,0.2920442378148484]);
  assert.deepEqual(transformBodyPoint(bodyPoint([0,0,0]),
    [{axis:'X',angle:0,double:true}],bodyPoint([0,0,0])).doubles,[false,true,true]);
});

test('order search keeps ties and rejects a one-bit displacement',()=>{
  const origin=bodyPoint([1,2,3]);
  const args=[{axis:'Y',angle:0.75}];
  assert.deepEqual(exactOrders([bodyPoint([0,0,0])],[[1,2,3]],args,origin),[[1],[-1]]);
  assert.deepEqual(exactOrders([bodyPoint([0,0,0])],[[1+Number.EPSILON,2,3]],args,origin),[]);
});

test('shared factor search distinguishes unique, ambiguous and impossible fits',()=>{
  assert.deepEqual(sharedFactor([1,2],[-3,-6]),{count:1,first:-3,last:-3});
  assert.deepEqual(sharedFactor([1,1],[1,2]),{count:0});
  assert.ok(sharedFactor([2**-149],[2**-149]).count>1);
  assert.throws(()=>sharedFactor([0],[1]),RangeError);
});
